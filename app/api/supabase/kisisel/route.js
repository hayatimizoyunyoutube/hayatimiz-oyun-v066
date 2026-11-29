// Kişisel tarayıcı verileri (profil fotoğrafı, favoriler, notlar vb.) için
// oturum bazlı Supabase eşitleme. service_role anahtarı tarayıcıya gönderilmez.
// Yeni tablo gerektirmez; site_ayarlari içinde "kisi:<e-posta>:<alan>" satırları kullanılır.

import { ayarlarDurumu, supabaseOku, supabaseSil, supabaseYaz } from '@/lib/supabase/istemci';
import { KISISEL_ALANLAR } from '@/lib/constants';
import { kisiSatirAnahtari, kisiselSatirlar, kisiselVeri } from '@/lib/supabase/donusum';
import { oturumBilgisi } from '@/lib/supabase/yetki';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function oturumPostasi(request) {
  const oturum = oturumBilgisi(request);
  return String(oturum?.email || '').trim().toLocaleLowerCase('tr');
}

export async function GET(request) {
  const eposta = oturumPostasi(request);
  if (!eposta) {
    return Response.json({ ok: false, mesaj: 'Kişisel veriler için giriş yapmış oturum gerektirir.' }, { status: 403 });
  }
  const ayarlar = ayarlarDurumu();
  if (!ayarlar.hazir) {
    return Response.json({ ok: false, mesaj: `Eksik ortam değişkeni: ${ayarlar.eksik.join(', ')}` }, { status: 503 });
  }
  try {
    const satirlar = await supabaseOku('site_ayarlari', { kolonlar: 'anahtar,deger' });
    const veri = kisiselVeri(satirlar, eposta);
    return Response.json({
      ok: true,
      mesaj: 'Kişisel veriler okundu.',
      veri,
      alanSayisi: Object.keys(veri).length,
    });
  } catch (hata) {
    return Response.json({ ok: false, mesaj: String(hata?.message || hata) }, { status: 500 });
  }
}

export async function POST(request) {
  const eposta = oturumPostasi(request);
  if (!eposta) {
    return Response.json({ ok: false, mesaj: 'Kişisel veriler için giriş yapmış oturum gerektirir.' }, { status: 403 });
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
  const ham = payload?.veri && typeof payload.veri === 'object' && !Array.isArray(payload.veri) ? payload.veri : {};
  const veri = {};
  Object.keys(ham).forEach((alan) => {
    if (Object.prototype.hasOwnProperty.call(KISISEL_ALANLAR, alan)) veri[alan] = ham[alan];
  });
  if (!Object.keys(veri).length) {
    return Response.json({ ok: false, mesaj: 'Geçerli bir kişisel alan gönderilmedi.' }, { status: 400 });
  }
  try {
    let silinen = 0;
    for (const [alan, deger] of Object.entries(veri)) {
      if (deger !== null) continue;
      const anahtar = kisiSatirAnahtari(eposta, alan);
      if (anahtar) silinen += await supabaseSil('site_ayarlari', 'anahtar', [anahtar]);
    }
    const satirlar = kisiselSatirlar(eposta, veri);
    const yazilan = await supabaseYaz('site_ayarlari', satirlar, 'anahtar');
    return Response.json({
      ok: true,
      mesaj: `${satirlar.length} kişisel alan Supabase'e yazıldı.`,
      yazilan,
      silinen,
    });
  } catch (hata) {
    return Response.json({ ok: false, mesaj: String(hata?.message || hata) }, { status: 500 });
  }
}
