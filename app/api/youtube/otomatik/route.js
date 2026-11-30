// Kanalın son yüklemelerini Supabase 'videolar' tablosuna otomatik ekler.
// Yalnızca daha önce kayıtlı olmayan (youtube_id bazında) videolar yazılır;
// mevcut kayıtlara dokunulmaz, hiçbir video silinmez. Shorts atlanır.
// Vercel Cron ile günlük tetiklenir; CRON_SECRET tanımlıysa istek doğrulanır.
// API anahtarı sunucu ortamındadır, istemciye veya yanıta asla eklenmez.

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

import { seriTahmini, anaOyunAdı } from '@/lib/seri';
import { sezonAdıBul } from '@/lib/youtubeListeler';
import { ayarlarDurumu, supabaseOku, supabaseYaz } from '@/lib/supabase/istemci';

const TEMEL = 'https://www.googleapis.com/youtube/v3';
const LİMİT_SAYFA = 50;
const MAX_ICE_AKTARIM = 50;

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

function shortsMu(baslik, aciklama) {
  const metin = `${baslik || ''} ${aciklama || ''}`.toLocaleLowerCase('tr');
  return /#shorts\b|\bshorts\b/i.test(metin);
}

function temizleMetin(deger) {
  return String(deger ?? '').replace(/\s+/g, ' ').trim();
}

async function kanalYüklemeleriniÇek(anahtar, kanalGirdi) {
  const girdi = String(kanalGirdi || process.env.YOUTUBE_KANAL_URL || 'https://youtube.com/@hayatimizoyunn').trim().slice(0, 300);
  const dogrudan = girdi.match(/(?:youtube\.com\/channel\/)?(UC[A-Za-z0-9_-]{22})/);
  let kanalId = dogrudan?.[1] || '';
  if (!kanalId) {
    const handle = girdi.match(/@([A-Za-z0-9._-]{3,30})/);
    if (handle) {
      const sonuç = await istek(`channels?part=id&forHandle=${encodeURIComponent(`@${handle[1]}`)}`, anahtar);
      kanalId = String(sonuç?.items?.[0]?.id || '');
    }
  }
  if (!kanalId) throw new Error('Kanal bulunamadı.');
  const kanalBilgisi = await istek(`channels?part=contentDetails&id=${encodeURIComponent(kanalId)}`, anahtar);
  const uploads = kanalBilgisi?.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;
  if (!uploads) throw new Error('Kanalın video listesine erişilemedi.');

  const videolar = [];
  let sayfaBelirteci = '';
  while (videolar.length < LİMİT_SAYFA) {
    const yol = `playlistItems?part=snippet,contentDetails&playlistId=${encodeURIComponent(uploads)}&maxResults=50${sayfaBelirteci ? `&pageToken=${encodeURIComponent(sayfaBelirteci)}` : ''}`;
    const parça = await istek(yol, anahtar);
    const kayıtlar = Array.isArray(parça?.items) ? parça.items : [];
    for (const kayıt of kayıtlar) {
      const kimlik = String(kayıt?.contentDetails?.videoId || '').trim();
      if (!kimlik) continue;
      const snippet = kayıt?.snippet || {};
      const baslik = String(snippet.title || '');
      const aciklama = String(snippet.description || '');
      if (shortsMu(baslik, aciklama)) continue;
      const küçükResim = String(
        snippet.thumbnails?.medium?.url
        || snippet.thumbnails?.high?.url
        || snippet.thumbnails?.default?.url
        || `https://i.ytimg.com/vi/${kimlik}/hqdefault.jpg`,
      );
      videolar.push({
        videoId: kimlik,
        baslik,
        aciklama,
        yayinTarihi: String(snippet.publishedAt || ''),
        thumbnail: küçükResim,
      });
      if (videolar.length >= LİMİT_SAYFA) break;
    }
    sayfaBelirteci = String(parça?.nextPageToken || '');
    if (!sayfaBelirteci || kayıtlar.length === 0) break;
  }
  return { kanalId, videolar };
}

function videoKaydıÜret(video) {
  const title = temizleMetin(video.baslik);
  const tahmin = seriTahmini(title);
  const seriAdı = tahmin.seriAdı || '';
  const sezonAdı = sezonAdıBul({ title, seriesName: seriAdı }, []) || seriAdı || title;
  const id = `yt-${video.videoId}`;
  return {
    id,
    title,
    status: 'Planlandı',
    genre: '',
    seriesName: seriAdı,
    seriesOrder: 0,
    sezonAdı,
    sezonNo: Number(tahmin.sıraNo || 0),
    seriElle: false,
    platforms: '',
    cover: video.thumbnail,
    releaseDate: '',
    episodes: 1,
    watched: 0,
    playlistUrl: '',
    youtubeId: video.videoId,
    youtubeUrl: `https://www.youtube.com/watch?v=${video.videoId}`,
    youtubePublishedAt: video.yayinTarihi,
    canliYayin: false,
    kaynak: 'YouTube',
    rawgId: '',
    rawgSlug: '',
    steamAppId: '',
    score: '',
    metaSource: '',
    story: '',
    characters: '',
    description: temizleMetin(video.aciklama).slice(0, 2000),
    tags: '',
  };
}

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
    const { kanalId, videolar } = await kanalYüklemeleriniÇek(anahtar, new URL(request.url).searchParams.get('kanal'));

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
      atlanan,
      yeniVideolar: yeniKayitlar.map((k) => ({ id: k.id, title: k.title, seriesName: k.seriesName })),
    });
  } catch (hata) {
    return Response.json({ ok: false, mesaj: hata.message || 'Otomatik içe aktarma başarısız.' }, { status: 500 });
  }
}

export async function POST(request) {
  return GET(request);
}