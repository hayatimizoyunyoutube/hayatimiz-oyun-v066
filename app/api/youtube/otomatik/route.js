// Kanalın son yüklemelerini (normal video + tamamlanmış canlı yayın) Supabase 'videolar'
// tablosuna otomatik ekler. Yalnızca daha önce kayıtlı olmayan (youtube_id bazında)
// videolar yazılır; mevcut kayıtlara dokunulmaz, hiçbir video silinmez.
// Vercel Cron ile günlük tetiklenir; CRON_SECRET tanımlıysa istek doğrulanır.
// API anahtarı sunucu ortamındadır, istemciye veya yanıta asla eklenmez.

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

import { kanalYüklemeleriniÇek, videoKaydıÜret } from '@/lib/youtubeIceAktarma';
import { ayarlarDurumu, supabaseOku, supabaseYaz } from '@/lib/supabase/istemci';

const MAX_ICE_AKTARIM = 50;

function yetkiliMi(request) {
  const gizli = String(process.env.CRON_SECRET || '').trim();
  if (!gizli) return true;
  const baslik = String(request.headers.get('authorization') || '').trim();
  if (baslik.toLowerCase().startsWith('bearer ')) {
    return baslik.slice(7).trim() === gizli;
  }
  const parametre = new URL(request.url).searchParams.get('secret');
  return String(parametre || '').trim() === gizli;
}

export async function GET(request) {
  if (!yetkiliMi(request)) {
    return Response.json({ ok: false, mesaj: 'Yetkisiz istek.' }, { status: 401 });
  }
  const anahtar = process.env.YOUTUBE_API_KEY;
  if (!anahtar) {
    return Response.json({ ok: false, mesaj: 'YouTube API anahtarı tanımlı değil.' }, { status: 503 });
  }
  if (!ayarlarDurumu().hazir) {
    return Response.json({ ok: false, mesaj: 'Supabase ayarları eksik.' }, { status: 503 });
  }

  try {
    const { kanalId, videolar } = await kanalYüklemeleriniÇek(anahtar, {
      kanal: new URL(request.url).searchParams.get('kanal') || '',
      limit: MAX_ICE_AKTARIM,
    });

    const mevcut = await supabaseOku('videolar', { kolonlar: 'id,youtube_id' });
    const mevcutYoutubeIdler = new Set(mevcut.map((satir) => String(satir.youtube_id || '').trim()).filter(Boolean));
    const mevcutIdler = new Set(mevcut.map((satir) => String(satir.id || '').trim()).filter(Boolean));

    const yeniKayitlar = [];
    let atlanan = 0;
    for (const video of videolar) {
      if (mevcutYoutubeIdler.has(video.videoId) || mevcutIdler.has(`yt-${video.videoId}`)) {
        atlanan += 1;
        continue;
      }
      yeniKayitlar.push(videoKaydıÜret(video));
      if (yeniKayitlar.length >= MAX_ICE_AKTARIM) break;
    }

    let yazilan = 0;
    if (yeniKayitlar.length > 0) {
      yazilan = await supabaseYaz('videolar', yeniKayitlar, 'id');
    }

    return Response.json({
      ok: true,
      mesaj: `${yazilan} yeni video eklendi, ${atlanan} zaten kayıtlı.`,
      kanalId,
      toplamKontrol: videolar.length,
      eklenen: yazilan,
      eklenenVideolar: yeniKayitlar.map((k) => ({ id: k.id, title: k.title })),
      atlanan,
    });
  } catch (hata) {
    return Response.json({ ok: false, mesaj: hata.message || 'Otomatik içe aktarma başarısız.' }, { status: 500 });
  }
}

export async function POST(request) {
  return GET(request);
}
