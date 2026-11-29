// Yerel veriyi Türkçe tablolara eşitler veya tabloları yerel modele geri çevirir.

import { ayarlarDurumu, supabaseEsitle, supabaseOku, SUPABASE_TABLARI } from '@/lib/supabase/istemci';
import { kisiselSatirlariBirlestir, sadeceKisisel, TABLO_ANAHTARLARI, tablolaraYerel, yereldenTablolara } from '@/lib/supabase/donusum';
import { yazmaYetkili } from '@/lib/supabase/yetki';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const ayarlar = ayarlarDurumu();
  if (!ayarlar.hazir) {
    return Response.json({ ok: false, mesaj: `Eksik ortam değişkeni: ${ayarlar.eksik.join(', ')}` }, { status: 503 });
  }
  try {
    const tablolar = {};
    for (const tablo of SUPABASE_TABLARI) tablolar[tablo] = await supabaseOku(tablo);
    return Response.json({
      ok: true,
      mesaj: 'Supabase verisi okundu.',
      veri: tablolaraYerel(tablolar),
      sayilar: Object.fromEntries(SUPABASE_TABLARI.map((tablo) => [tablo, tablolar[tablo].length])),
    });
  } catch (hata) {
    return Response.json({ ok: false, mesaj: String(hata?.message || hata) }, { status: 500 });
  }
}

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
    const tablolar = yereldenTablolara(payload);
    // Tam eşitleme kişisel satırları silmesin; onlar yalnızca /kisisel rotasıyla değişir.
    const mevcutAyarlar = await supabaseOku('site_ayarlari', { kolonlar: 'anahtar,deger' });
    tablolar.site_ayarlari = kisiselSatirlariBirlestir(sadeceKisisel(mevcutAyarlar), tablolar.site_ayarlari);
    const sonuclar = [];
    for (const tablo of SUPABASE_TABLARI) {
      sonuclar.push(await supabaseEsitle(tablo, tablolar[tablo], TABLO_ANAHTARLARI[tablo]));
    }
    return Response.json({
      ok: true,
      mesaj: `${tablolar.videolar.length} video, ${tablolar.oynatma_listeleri.length} oynatma listesi ve diğer kayıtlar Supabase'e yüklendi.`,
      sonuclar,
    });
  } catch (hata) {
    return Response.json({ ok: false, mesaj: String(hata?.message || hata) }, { status: 500 });
  }
}
