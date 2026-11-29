// Kanalın en yeni gerçek yüklemelerini düşük kotayla çeker.
// Yalnızca kanal bilgisi ve uploads listesinin ilk sayfası okunur; arşive yazmaz.
// API anahtarı sunucu ortamındadır, istemciye veya yanıta asla eklenmez.

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

const TEMEL = 'https://www.googleapis.com/youtube/v3';
const LİMİT = 12;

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
  if (!cevap.ok) throw new Error(hataMesajı(cevap.status, gövde));
  return gövde;
}

function shortsMu(kayıt) {
  const metin = `${kayıt?.baslik || ''} ${kayıt?.aciklama || ''}`.toLocaleLowerCase('tr');
  return /#shorts\b|\bshorts\b/i.test(metin);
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
    const dogrudan = girdi.match(/(?:youtube\.com\/channel\/)?(UC[A-Za-z0-9_-]{22})/);
    let kanalId = dogrudan?.[1] || '';
    if (!kanalId) {
      const handle = girdi.match(/@([A-Za-z0-9._-]{3,30})/);
      if (handle) {
        const sonuç = await istek(`channels?part=id&forHandle=${encodeURIComponent(`@${handle[1]}`)}`, anahtar);
        kanalId = String(sonuç?.items?.[0]?.id || '');
      }
    }
    if (!kanalId) {
      return Response.json({ ok: false, mesaj: 'Kanal bulunamadı. Geçerli bir kanal bağlantısı veya @handle gir.' }, { status: 400 });
    }

    const kanalBilgisi = await istek(`channels?part=snippet,contentDetails&id=${encodeURIComponent(kanalId)}`, anahtar);
    const kanal = kanalBilgisi?.items?.[0];
    const uploads = kanal?.contentDetails?.relatedPlaylists?.uploads;
    if (!uploads) {
      return Response.json({ ok: false, mesaj: 'Kanalın video listesine erişilemedi.' }, { status: 404 });
    }

    const parça = await istek(
      `playlistItems?part=snippet,contentDetails&playlistId=${encodeURIComponent(uploads)}&maxResults=${LİMİT}`,
      anahtar,
    );
    const videolar = (Array.isArray(parça?.items) ? parça.items : []).reduce((liste, kayıt) => {
      const kimlik = String(kayıt?.contentDetails?.videoId || '').trim();
      if (!kimlik) return liste;
      const snippet = kayıt?.snippet || {};
      const baslik = String(snippet.title || '');
      const aciklama = String(snippet.description || '');
      if (shortsMu({ baslik, aciklama })) return liste;
      const küçükResim = String(
        snippet.thumbnails?.medium?.url
        || snippet.thumbnails?.high?.url
        || snippet.thumbnails?.default?.url
        || `https://i.ytimg.com/vi/${kimlik}/hqdefault.jpg`,
      );
      liste.push({
        id: kimlik,
        videoId: kimlik,
        baslik,
        url: `https://www.youtube.com/watch?v=${kimlik}`,
        thumbnail: küçükResim,
        yayinTarihi: String(snippet.publishedAt || ''),
      });
      return liste;
    }, []).sort((a, b) => String(b.yayinTarihi).localeCompare(String(a.yayinTarihi)));

    return Response.json({
      ok: true,
      mesaj: 'Kanalın en yeni yayınları alındı.',
      kaynak: 'YouTube',
      kanal: {
        id: kanalId,
        baslik: String(kanal?.snippet?.title || ''),
        url: `https://www.youtube.com/channel/${kanalId}`,
      },
      videolar,
      toplam: videolar.length,
      kesik: Boolean(parça?.nextPageToken),
      sinir: LİMİT,
    });
  } catch (hata) {
    return Response.json({ ok: false, mesaj: hata.message || 'YouTube çekimi başarısız.' });
  }
}
