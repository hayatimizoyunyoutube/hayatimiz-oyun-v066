// YouTube kanal proxy. Kanalın canlı yayın arşivleri ve uzun videoları çekilir;
// Shorts atlanır. Sonuç yalnızca Düzenleme Takibi'ne yazılır, site arşivine dokunmaz.

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const TEMEL = 'https://www.googleapis.com/youtube/v3';
const SAYFA_SINIRI = 60;

function hataMesajı(durum, gövde) {
  const sebep = Array.isArray(gövde?.error?.errors) ? gövde.error.errors[0]?.reason : '';
  if (durum === 403 && sebep === 'quotaExceeded') return 'YouTube API günlük kotası doldu; biraz sonra tekrar dene.';
  if (durum === 400 && sebep === 'keyInvalid') return 'YouTube API anahtarı geçersiz.';
  if (durum === 403) return 'YouTube API erişimi reddedildi veya kotası doldu.';
  if (durum === 404) return 'YouTube kaydı bulunamadı.';
  return `YouTube isteği başarısız (HTTP ${durum}).`;
}

async function istek(yol, anahtar) {
  const cevap = await fetch(`${TEMEL}/${yol}${yol.includes('?') ? '&' : '?'}key=${encodeURIComponent(anahtar)}`, {
    cache: 'no-store',
    signal: AbortSignal.timeout(20000),
  });
  const gövde = await cevap.json().catch(() => ({}));
  if (!cevap.ok) {
    const hata = new Error(hataMesajı(cevap.status, gövde));
    hata.durum = cevap.status === 404 ? 404 : 502;
    throw hata;
  }
  return gövde;
}

function süreSaniye(iso) {
  const ham = String(iso || '');
  const saat = Number(ham.match(/(\d+)H/)?.[1] || 0);
  const dakika = Number(ham.match(/(\d+)M/)?.[1] || 0);
  const saniye = Number(ham.match(/(\d+)S/)?.[1] || 0);
  return saat * 3600 + dakika * 60 + saniye;
}

function shortsMu(video) {
  const süre = süreSaniye(video?.contentDetails?.duration);
  const metin = `${video?.snippet?.title || ''} ${video?.snippet?.description || ''}`.toLocaleLowerCase('tr');
  return (süre > 0 && süre <= 60) || /#shorts\b|\bshorts\b/i.test(metin);
}

async function kanalIdBul(girdi, anahtar) {
  const dogrudan = girdi.match(/(?:youtube\.com\/channel\/)?(UC[A-Za-z0-9_-]{22})/);
  if (dogrudan) return dogrudan[1];

  const handle = girdi.match(/@([A-Za-z0-9._-]{3,30})/);
  if (handle) {
    const sonuç = await istek(`channels?part=id&forHandle=${encodeURIComponent(`@${handle[1]}`)}`, anahtar);
    return String(sonuç?.items?.[0]?.id || '');
  }

  const kullanıcı = girdi.match(/youtube\.com\/(?:c|user)\/([^/?#]+)/);
  if (kullanıcı) {
    const sonuç = await istek(`channels?part=id&forUsername=${encodeURIComponent(decodeURIComponent(kullanıcı[1]))}`, anahtar);
    return String(sonuç?.items?.[0]?.id || '');
  }
  return '';
}

export async function GET(request) {
  const anahtar = process.env.YOUTUBE_API_KEY;
  if (!anahtar) {
    return Response.json({ ok: false, mesaj: 'YouTube API anahtarı tanımlı değil.' }, { status: 503 });
  }

  const parametreler = new URL(request.url).searchParams;
  const girdi = String(
    parametreler.get('kanal')
    || process.env.YOUTUBE_KANAL_URL
    || 'https://youtube.com/@hayatimizoyunn',
  ).trim().slice(0, 300);

  try {
    const kanalId = await kanalIdBul(girdi, anahtar);
    if (!kanalId) {
      return Response.json({ ok: false, mesaj: 'Kanal bulunamadı. Geçerli bir kanal bağlantısı veya @handle gir.' }, { status: 400 });
    }

    const kanalBilgisi = await istek(`channels?part=snippet,contentDetails&id=${encodeURIComponent(kanalId)}`, anahtar);
    const kanal = kanalBilgisi?.items?.[0];
    const uploads = kanal?.contentDetails?.relatedPlaylists?.uploads;
    if (!uploads) {
      return Response.json({ ok: false, mesaj: 'Kanalın video listesine erişilemedi.' }, { status: 404 });
    }

    const hamVideolar = [];
    let sayfa = '';
    for (let sayfaNo = 0; sayfaNo < SAYFA_SINIRI; sayfaNo += 1) {
      const parça = await istek(
        `playlistItems?part=snippet,contentDetails&playlistId=${encodeURIComponent(uploads)}&maxResults=50${sayfa ? `&pageToken=${encodeURIComponent(sayfa)}` : ''}`,
        anahtar,
      );
      (parça?.items || []).forEach((kayıt) => {
        const videoId = String(kayıt?.contentDetails?.videoId || '');
        if (!videoId) return;
        hamVideolar.push({
          videoId,
          baslik: String(kayıt?.snippet?.title || ''),
          yayin: String(kayıt?.snippet?.publishedAt || ''),
        });
      });
      sayfa = parça?.nextPageToken || '';
      if (!sayfa) break;
    }

    const detaylar = [];
    for (let indis = 0; indis < hamVideolar.length; indis += 300) {
      const istekler = [];
      for (let parçaIndis = indis; parçaIndis < Math.min(indis + 300, hamVideolar.length); parçaIndis += 50) {
        const kimlikler = hamVideolar.slice(parçaIndis, parçaIndis + 50).map((kayıt) => kayıt.videoId).join(',');
        istekler.push(istek(`videos?part=snippet,contentDetails,liveStreamingDetails&id=${encodeURIComponent(kimlikler)}`, anahtar));
      }
      const sonuçlar = await Promise.all(istekler);
      sonuçlar.forEach((sonuç) => detaylar.push(...(sonuç?.items || [])));
    }

    const detayHaritası = new Map(detaylar.map((video) => [video.id, video]));
    const videolar = [];
    for (const ham of hamVideolar) {
      const video = detayHaritası.get(ham.videoId);
      if (!video || shortsMu(video)) continue;
      const canlı = Boolean(video.liveStreamingDetails);
      const yayinTarihi = String(
        video.liveStreamingDetails?.actualStartTime
        || video.liveStreamingDetails?.scheduledStartTime
        || video.snippet?.publishedAt
        || ham.yayin
        || '',
      );
      videolar.push({
        id: video.id,
        baslik: String(video.snippet?.title || ham.baslik || ''),
        url: `https://www.youtube.com/watch?v=${video.id}`,
        thumbnail: String(
          video.snippet?.thumbnails?.maxres?.url
          || video.snippet?.thumbnails?.high?.url
          || video.snippet?.thumbnails?.medium?.url
          || `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`,
        ),
        yayinTarihi,
        canli: canlı,
        sureSaniye: süreSaniye(video.contentDetails?.duration),
        duzenlendi: false,
      });
    }

    return Response.json({
      ok: true,
      mesaj: 'Kanal videoları alındı.',
      kaynak: 'YouTube',
      kanal: {
        id: kanalId,
        baslik: String(kanal?.snippet?.title || ''),
        url: `https://www.youtube.com/channel/${kanalId}`,
        uploads,
      },
      videolar,
      toplam: videolar.length,
      atlanan: hamVideolar.length - videolar.length,
      kesik: hamVideolar.length >= 50 * SAYFA_SINIRI,
    });
  } catch (hata) {
    // Kota gibi beklenen üst akış hataları 502 üretmesin; istemci ok:false ile net mesaj göstersin.
    return Response.json({ ok: false, mesaj: hata.message || 'Kanal çekimi başarısız.' });
  }
}
