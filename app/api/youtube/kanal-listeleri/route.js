// Kanalın GERÇEK YouTube oynatma listeleri. Anahtar yalnızca sunucuda okunur;
// tarayıcıya yalnızca liste adı, kimliği ve video kimlikleri döner.

import { YOUTUBE_KANAL_ID } from '@/lib/constants';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const TEMEL = 'https://www.googleapis.com/youtube/v3';
const EŞ_ZAMANLI = 8;

function hataMesajı(durum, gövde) {
  const sebep = Array.isArray(gövde?.error?.errors) ? gövde.error.errors[0]?.reason : '';
  if (durum === 403 && sebep === 'quotaExceeded') return 'YouTube API günlük kotası doldu; biraz sonra tekrar dene.';
  if (durum === 400 && sebep === 'keyInvalid') return 'YouTube API anahtarı geçersiz.';
  if (durum === 403) return 'YouTube API erişimi reddedildi veya kotası doldu.';
  return `YouTube isteği başarısız (HTTP ${durum}).`;
}

async function istek(yol, anahtar) {
  const cevap = await fetch(`${TEMEL}/${yol}${yol.includes('?') ? '&' : '?'}key=${encodeURIComponent(anahtar)}`, {
    cache: 'no-store',
    signal: AbortSignal.timeout(20000),
  });
  const gövde = await cevap.json().catch(() => ({}));
  if (!cevap.ok) {
    throw new Error(hataMesajı(cevap.status, gövde));
  }
  return gövde;
}

export async function GET(request) {
  const anahtar = process.env.YOUTUBE_API_KEY;
  if (!anahtar) {
    return Response.json({ ok: false, mesaj: 'YouTube API anahtarı tanımlı değil.' }, { status: 503 });
  }
  const girdi = String(new URL(request.url).searchParams.get('kanal') || '').trim();
  const kanalId = /^[A-Za-z0-9_-]{10,}$/.test(girdi) ? girdi : YOUTUBE_KANAL_ID;

  try {
    const özetler = [];
    let sayfa = '';
    for (let sayfaNo = 0; sayfaNo < 20; sayfaNo += 1) {
      const parça = await istek(
        `playlists?part=snippet,contentDetails&channelId=${encodeURIComponent(kanalId)}&maxResults=50${sayfa ? `&pageToken=${encodeURIComponent(sayfa)}` : ''}`,
        anahtar,
      );
      (parça.items || []).forEach((kayıt) => özetler.push({
        id: String(kayıt.id || ''),
        ad: String(kayıt.snippet?.title || '').trim(),
        kapak: String(kayıt.snippet?.thumbnails?.medium?.url || kayıt.snippet?.thumbnails?.high?.url || ''),
        videoSayisi: Number(kayıt.contentDetails?.itemCount || 0),
      }));
      sayfa = parça.nextPageToken || '';
      if (!sayfa) break;
    }

    const listeler = [];
    for (let başlangıç = 0; başlangıç < özetler.length; başlangıç += EŞ_ZAMANLI) {
      const grup = özetler.slice(başlangıç, başlangıç + EŞ_ZAMANLI);
      // eslint-disable-next-line no-await-in-loop
      const sonuçlar = await Promise.all(grup.map(async (özet) => {
        const videoIds = [];
        let belirteci = '';
        for (let sayfaNo = 0; sayfaNo < 20; sayfaNo += 1) {
          // eslint-disable-next-line no-await-in-loop
          const parça = await istek(
            `playlistItems?part=contentDetails&playlistId=${encodeURIComponent(özet.id)}&maxResults=50${belirteci ? `&pageToken=${encodeURIComponent(belirteci)}` : ''}`,
            anahtar,
          );
          (parça.items || []).forEach((kayıt) => {
            const videoId = String(kayıt.contentDetails?.videoId || '');
            if (videoId) videoIds.push(videoId);
          });
          belirteci = parça.nextPageToken || '';
          if (!belirteci) break;
        }
        return { ...özet, videoIds };
      }));
      listeler.push(...sonuçlar);
    }
    listeler.sort((a, b) => a.ad.localeCompare(b.ad, 'tr'));

    return Response.json({
      ok: true,
      mesaj: `${listeler.length} gerçek YouTube oynatma listesi alındı.`,
      kaynak: 'YouTube',
      kanalId,
      listeler,
    });
  } catch (hata) {
    // Kota gibi beklenen üst akış hatalarında 502 yerine ok:false JSON döner;
    // istemci mesajı gösterir, tarayıcı konsolunda ağ hatası oluşmaz.
    return Response.json({ ok: false, mesaj: hata.message || 'YouTube isteği başarısız.' });
  }
}
