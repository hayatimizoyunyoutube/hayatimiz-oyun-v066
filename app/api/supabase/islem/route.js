// Yönetimde yapılan video ve düzenleme değişikliklerini ilgili Türkçe tablolara yansıtır.
// Tüm yazma işlemleri oturum kontrolünden geçer; anahtarlar tarayıcıya gönderilmez.

import { ayarlarDurumu, supabaseEsitle, supabaseOku, supabaseSil, supabaseYaz } from '@/lib/supabase/istemci';
import { KISISEL_ONEK } from '@/lib/constants';
import { siteAyarlariTablosu, TABLO_ANAHTARLARI, yereldenTablolara } from '@/lib/supabase/donusum';
import { yazmaYetkili } from '@/lib/supabase/yetki';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const VIDEO_TABLOLARI = ['videolar', 'seriler', 'oynatma_listeleri'];
const KULLANICI_TABLOLARI = ['roller', 'kullanicilar'];
const DÜZENLEME_ÖNEKİ = 'duzenleme:';

export async function POST(request) {
  if (!yazmaYetkili(request)) {
    return Response.json({ ok: false, mesaj: 'Bu işlem yönetim oturumu gerektirir.' }, { status: 403 });
  }
  const ayarlar = ayarlarDurumu();
  if (!ayarlar.hazir) {
    return Response.json({ ok: false, mesaj: `Eksik ortam değişkeni: ${ayarlar.eksik.join(', ')}` }, { status: 503 });
  }
  let payload;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ ok: false, mesaj: 'Geçersiz veri gönderildi.' }, { status: 400 });
  }
  try {
    if (payload.tur === 'videolar') {
      if (!Array.isArray(payload.videolar)) {
        return Response.json({ ok: false, mesaj: 'videolar dizisi gönderilmedi.' }, { status: 400 });
      }
      const tablolar = yereldenTablolara({
        videolar: payload.videolar,
        oynatmaListeleri: payload.oynatmaListeleri,
      });
      const sonuclar = [];
      for (const tablo of VIDEO_TABLOLARI) {
        sonuclar.push(await supabaseEsitle(tablo, tablolar[tablo], TABLO_ANAHTARLARI[tablo]));
      }
      const kaldırılan = Array.isArray(payload.kaldırılanDüzenlemeler)
        ? payload.kaldırılanDüzenlemeler.map((id) => `${DÜZENLEME_ÖNEKİ}${String(id).trim()}`).filter((k) => k.length > DÜZENLEME_ÖNEKİ.length)
        : [];
      const mevcutAyarlar = await supabaseOku('site_ayarlari', { kolonlar: 'anahtar,deger' });
      const korunanİşaretler = mevcutAyarlar.filter((satir) => (
        String(satir.anahtar || '').startsWith(KISISEL_ONEK)
        || (String(satir.anahtar || '').startsWith(DÜZENLEME_ÖNEKİ) && !kaldırılan.includes(String(satir.anahtar)))
      ));
      const ayarSatırları = [...new Map([
        ...korunanİşaretler.map((satir) => [String(satir.anahtar), { anahtar: String(satir.anahtar), deger: String(satir.deger || '') }]),
        ...siteAyarlariTablosu().map((satir) => [satir.anahtar, satir]),
      ]).values()];
      sonuclar.push(await supabaseEsitle('site_ayarlari', ayarSatırları, TABLO_ANAHTARLARI.site_ayarlari));
      return Response.json({
        ok: true,
        mesaj: `${tablolar.videolar.length} video, ${tablolar.seriler.length} seri ve ${tablolar.oynatma_listeleri.length} oynatma listesi Supabase'e yansıtıldı.`,
        sonuclar,
        silinenİşaret: kaldırılan.length,
      });
    }
    if (payload.tur === 'kullanicilar') {
      if (!Array.isArray(payload.kullanicilar)) {
        return Response.json({ ok: false, mesaj: 'kullanicilar dizisi gönderilmedi.' }, { status: 400 });
      }
      const tablolar = yereldenTablolara({ kullanicilar: payload.kullanicilar });
      const sonuclar = [];
      for (const tablo of KULLANICI_TABLOLARI) {
        sonuclar.push(await supabaseEsitle(tablo, tablolar[tablo], TABLO_ANAHTARLARI[tablo]));
      }
      return Response.json({
        ok: true,
        mesaj: `${tablolar.kullanicilar.length} kullanıcı ve ${tablolar.roller.length} rol Supabase'e yansıtıldı.`,
        sonuclar,
      });
    }
    if (payload.tur === 'duzenleme') {
      const id = String(payload.kayit?.id || '').trim();
      if (!id || id.length > 200) {
        return Response.json({ ok: false, mesaj: 'Geçerli bir video kimliği gönderilmedi.' }, { status: 400 });
      }
      const anahtar = `${DÜZENLEME_ÖNEKİ}${id}`;
      const yazildi = payload.kayit.duzenlendi
        ? await supabaseYaz('site_ayarlari', [{ anahtar, deger: '1' }], 'anahtar')
        : 0;
      const silindi = payload.kayit.duzenlendi
        ? 0
        : await supabaseSil('site_ayarlari', 'anahtar', [anahtar]);
      return Response.json({
        ok: true,
        mesaj: payload.kayit.duzenlendi ? 'Düzenlenen işareti Supabase tablosuna yazıldı.' : 'Düzenlenen işareti Supabase tablosundan silindi.',
        yazilan: yazildi,
        silinen: silindi,
      });
    }
    return Response.json({ ok: false, mesaj: 'Desteklenmeyen işlem türü.' }, { status: 400 });
  } catch (hata) {
    return Response.json({ ok: false, mesaj: String(hata?.message || hata) }, { status: 500 });
  }
}
