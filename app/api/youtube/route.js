// YouTube playlist proxy. API anahtarı yalnızca sunucuda okunur; tarayıcıya gönderilmez.

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const TEMEL = 'https://www.googleapis.com/youtube/v3';

function playlistId(girdi) {
  const ham = String(girdi ?? '').trim();
  const bağlantı = ham.match(/[?&]list=([^&#]+)/);
  const aday = bağlantı ? decodeURIComponent(bağlantı[1]) : ham;
  return /^[A-Za-z0-9_-]{10,}$/.test(aday) ? aday : '';
}

function hataMesajı(durum, gövde) {
  const sebep = Array.isArray(gövde?.error?.errors) ? gövde.error.errors[0]?.reason : '';
  if (durum === 403 && sebep === 'quotaExceeded') return 'YouTube API günlük kotası doldu; biraz sonra tekrar dene.';
  if (durum === 400 && sebep === 'keyInvalid') return 'YouTube API anahtarı geçersiz.';
  if (durum === 403) return 'YouTube API erişimi reddedildi veya kotası doldu.';
  if (durum === 404) return 'Playlist bulunamadı.';
  return `YouTube isteği başarısız (HTTP ${durum}).`;
}

async function youtubeIsteği(yol, anahtar) {
  const cevap = await fetch(`${TEMEL}/${yol}${yol.includes('?') ? '&' : '?'}key=${encodeURIComponent(anahtar)}`, {
    cache: 'no-store',
    signal: AbortSignal.timeout(15000),
  });
  const gövde = await cevap.json().catch(() => ({}));
  if (!cevap.ok) {
    const hata = new Error(hataMesajı(cevap.status, gövde));
    hata.durum = cevap.status === 404 ? 404 : 502;
    throw hata;
  }
  return gövde;
}

export async function GET(request) {
  const anahtar = process.env.YOUTUBE_API_KEY;
  if (!anahtar) {
    return Response.json({ ok: false, mesaj: 'YouTube API anahtarı tanımlı değil.' }, { status: 503 });
  }

  const parametreler = new URL(request.url).searchParams;
  const girdi = String(parametreler.get('playlist') || parametreler.get('list') || '').slice(0, 300);
  const id = playlistId(girdi);
  if (!id) {
    return Response.json({ ok: false, mesaj: 'Geçerli bir YouTube playlist bağlantısı veya ID gerekli.' }, { status: 400 });
  }

  try {
    const bilgi = await youtubeIsteği(`playlists?part=snippet,contentDetails&id=${encodeURIComponent(id)}`, anahtar);
    const liste = bilgi?.items?.[0];
    if (!liste) {
      return Response.json({ ok: false, mesaj: 'Playlist bulunamadı veya erişilemez.' }, { status: 404 });
    }

    const bolumler = [];
    let sayfa = '';
    for (let sayfaNo = 0; sayfaNo < 2; sayfaNo += 1) {
      const parça = await youtubeIsteği(
        `playlistItems?part=snippet,contentDetails&playlistId=${encodeURIComponent(id)}&maxResults=50${sayfa ? `&pageToken=${encodeURIComponent(sayfa)}` : ''}`,
        anahtar,
      );
      (parça?.items || []).forEach((kayıt) => {
        const videoId = String(kayıt?.contentDetails?.videoId || '');
        bolumler.push({
          baslik: String(kayıt?.snippet?.title || '').trim(),
          videoId,
          url: `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`,
          thumbnail: String(
            kayıt?.snippet?.thumbnails?.medium?.url
            || kayıt?.snippet?.thumbnails?.high?.url
            || (videoId ? `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg` : ''),
          ),
        });
      });
      sayfa = parça?.nextPageToken || '';
      if (!sayfa) break;
    }

    const toplam = Number(liste?.contentDetails?.itemCount || 0);
    return Response.json({
      ok: true,
      mesaj: 'Playlist bilgileri alındı.',
      kaynak: 'YouTube',
      playlistId: id,
      baslik: String(liste?.snippet?.title || '').trim(),
      videoSayisi: Number.isFinite(toplam) ? toplam : bolumler.length,
      bolumler,
      kesik: toplam > bolumler.length,
    });
  } catch (hata) {
    // Kota gibi beklenen üst akış hataları 502 üretmesin; istemci ok:false ile net mesaj göstersin.
    return Response.json({ ok: false, mesaj: hata.message || 'YouTube isteği başarısız.' });
  }
}
