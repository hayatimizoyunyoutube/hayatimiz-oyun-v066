// RAWG meta proxy. API anahtarı yalnızca sunucuda okunur; tarayıcıya gönderilmez.

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const TÜR_ÇEVİRİ = {
  action: 'Aksiyon',
  adventure: 'Macera',
  rpg: 'RPG',
  shooter: 'FPS',
  horror: 'Korku',
  survival: 'Hayatta Kalma',
  simulation: 'Simülasyon',
  strategy: 'Strateji',
  racing: 'Yarış',
  sports: 'Spor',
  puzzle: 'Bulmaca',
  platformer: 'Platform',
  fantasy: 'Fantastik',
  'science-fiction': 'Bilim Kurgu',
};

function temiz(değer) {
  return String(değer ?? '').trim();
}

function düzMetin(değer) {
  return temiz(değer)
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function seriAdı(ad) {
  const parçalar = temiz(ad).split(/\s+/).filter(Boolean);
  const son = parçalar[parçalar.length - 1] || '';
  if (parçalar.length > 1 && /^(?:[IVX]+|\d{1,3})$/.test(son)) {
    return parçalar.slice(0, -1).join(' ');
  }
  return parçalar.join(' ');
}

function hataMesajı(durum) {
  if (durum === 401 || durum === 403) return 'RAWG API anahtarı geçersiz veya erişim reddedildi.';
  if (durum === 404) return 'RAWG kaydı bulunamadı.';
  if (durum === 429) return 'RAWG API kotası doldu; biraz sonra tekrar dene.';
  return `RAWG isteği başarısız (HTTP ${durum}).`;
}

export async function GET(request) {
  const anahtar = process.env.RAWG_API_KEY;
  if (!anahtar) {
    return Response.json({ ok: false, mesaj: 'RAWG API anahtarı tanımlı değil.' }, { status: 503 });
  }

  const parametreler = new URL(request.url).searchParams;
  const ad = temiz(parametreler.get('ad')).slice(0, 120);
  const id = temiz(parametreler.get('id')).slice(0, 40);
  const slug = temiz(parametreler.get('slug')).slice(0, 120);

  let yol = '';
  if (/^\d+$/.test(id)) yol = `games/${id}`;
  else if (/^[a-z0-9-]{1,120}$/i.test(slug)) yol = `games/${slug}`;
  else if (ad) yol = `games?search=${encodeURIComponent(ad)}&page_size=1`;

  if (!yol) {
    return Response.json({ ok: false, mesaj: 'Oyun adı, RAWG ID veya slug gerekli.' }, { status: 400 });
  }

  const ayırıcı = yol.includes('?') ? '&' : '?';
  const hedef = `https://api.rawg.io/api/${yol}${ayırıcı}key=${encodeURIComponent(anahtar)}`;

  let cevap;
  try {
    cevap = await fetch(hedef, { cache: 'no-store', signal: AbortSignal.timeout(15000) });
  } catch {
    return Response.json({ ok: false, mesaj: 'RAWG API\'ye ulaşılamadı.' }, { status: 502 });
  }
  if (!cevap.ok) {
    return Response.json({ ok: false, mesaj: hataMesajı(cevap.status) }, { status: cevap.status === 404 ? 404 : 502 });
  }

  let gövde;
  try {
    gövde = await cevap.json();
  } catch {
    return Response.json({ ok: false, mesaj: 'RAWG yanıtı okunamadı.' }, { status: 502 });
  }

  const oyun = Array.isArray(gövde?.results) ? gövde.results[0] : gövde;
  if (!oyun || !oyun.name) {
    return Response.json({ ok: false, mesaj: 'Bu oyun RAWG\'de bulunamadı.' }, { status: 404 });
  }

  const türler = Array.isArray(oyun.genres) ? oyun.genres : [];
  const tür = türler.map((tür) => TÜR_ÇEVİRİ[tür?.slug] || temiz(tür?.name)).find(Boolean) || '';
  const platformlar = Array.isArray(oyun.platforms)
    ? [...new Set(oyun.platforms.map((kayıt) => temiz(kayıt?.platform?.name)).filter(Boolean))].slice(0, 6).join(', ')
    : '';
  const magaza = Array.isArray(oyun.stores)
    ? oyun.stores.find((kayıt) => /steam/i.test(`${temiz(kayıt?.store?.name)} ${temiz(kayıt?.store?.slug)}`))
    : null;
  const steam = temiz(magaza?.url).match(/\/app\/(\d+)/);
  const puan = Number(oyun.rating);

  return Response.json({
    ok: true,
    mesaj: 'RAWG bilgileri alındı.',
    kaynak: 'RAWG',
    oyun: {
      title: temiz(oyun.name),
      seriesName: seriAdı(oyun.name),
      rawgId: temiz(oyun.id),
      rawgSlug: temiz(oyun.slug),
      cover: temiz(oyun.background_image),
      releaseDate: temiz(oyun.released).slice(0, 10),
      genre: tür,
      platforms: platformlar,
      score: Number.isFinite(puan) && puan > 0 ? (Math.round(puan * 20) / 10).toFixed(1) : '',
      steamAppId: steam ? steam[1] : '',
      aciklama: düzMetin(oyun.description).slice(0, 600),
    },
  });
}
