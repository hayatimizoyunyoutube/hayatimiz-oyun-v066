// Gerçek YouTube video süreleri. API anahtarı yalnızca sunucuda okunur;
// tarayıcıya yalnızca video ID → saniye eşlemesi döner. Yeni tablo/anahtar yok.

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const TEMEL = 'https://www.googleapis.com/youtube/v3';

function kimlik(girdi) {
  const aday = String(girdi ?? '').trim();
  return /^[\w-]{11}$/.test(aday) ? aday : '';
}

function isoSureToSaniye(deger) {
  const eslesme = String(deger ?? '').match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);
  if (!eslesme) return 0;
  const saat = Number(eslesme[1] || 0);
  const dakika = Number(eslesme[2] || 0);
  const saniye = Number(eslesme[3] || 0);
  return saat * 3600 + dakika * 60 + saniye;
}

export async function GET(request) {
  const anahtar = process.env.YOUTUBE_API_KEY;
  if (!anahtar) {
    return Response.json({ ok: false, mesaj: 'YouTube API anahtarı tanımlı değil.' }, { status: 503 });
  }
  const kimlikler = [...new Set(
    String(new URL(request.url).searchParams.get('ids') || '')
      .split(',')
      .map(kimlik)
      .filter(Boolean),
  )].slice(0, 50);
  if (!kimlikler.length) {
    return Response.json({ ok: false, mesaj: 'Geçerli bir YouTube video ID gerekli.' }, { status: 400 });
  }

  try {
    const cevap = await fetch(
      `${TEMEL}/videos?part=contentDetails&maxResults=50&id=${encodeURIComponent(kimlikler.join(','))}&key=${encodeURIComponent(anahtar)}`,
      { cache: 'no-store', signal: AbortSignal.timeout(15000) },
    );
    const gömme = await cevap.json().catch(() => ({}));
    if (!cevap.ok) {
      const sebep = Array.isArray(gömme?.error?.errors) ? gömme.error.errors[0]?.reason : '';
      const mesaj = cevap.status === 403 && sebep === 'quotaExceeded'
        ? 'YouTube API günlük kotası doldu.'
        : `YouTube isteği başarısız (HTTP ${cevap.status}).`;
      return Response.json({ ok: false, mesaj });
    }
    const sureler = {};
    (Array.isArray(gömme?.items) ? gömme.items : []).forEach((video) => {
      const id = kimlik(video?.id);
      const saniye = isoSureToSaniye(video?.contentDetails?.duration);
      if (id && saniye > 0) sureler[id] = saniye;
    });
    return Response.json({
      ok: true,
      mesaj: `${Object.keys(sureler).length} gerçek video süresi okundu.`,
      kaynak: 'YouTube',
      sureler,
    }, { headers: { 'Cache-Control': 'public, max-age=3600' } });
  } catch {
    return Response.json({ ok: false, mesaj: 'YouTube süre isteği tamamlanamadı.' });
  }
}
