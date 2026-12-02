// YouTube kanalındaki videoları okuyup site kaydına dönüştüren ortak yardımcılar.
// Hem günlük otomatik içe aktarma hem de "sıfırla + yeniden getir" işlemi buradan beslenir.
// API anahtarı yalnızca sunucuda okunur; istemciye veya yanıta asla eklenmez.

import { seriTahmini } from '@/lib/seri';
import { sezonAdıBul } from '@/lib/youtubeListeler';

const TEMEL = 'https://www.googleapis.com/youtube/v3';
const SAYFA_BAŞINA = 50;
const EN_FAZLA_SAYFA = 100;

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

function videoKaydıEkle(liste, kimlik, snippet, küçükResim) {
  const baslik = String(snippet?.title || '');
  const aciklama = String(snippet?.description || '');
  if (shortsMu(baslik, aciklama)) return;
  if (liste.some((v) => v.videoId === kimlik)) return;
  liste.push({
    videoId: kimlik,
    baslik,
    aciklama,
    yayinTarihi: String(snippet?.publishedAt || ''),
    thumbnail: küçükResim,
  });
}

function küçükResimAdresi(snippet, kimlik) {
  return String(
    snippet?.thumbnails?.medium?.url
    || snippet?.thumbnails?.high?.url
    || snippet?.thumbnails?.default?.url
    || `https://i.ytimg.com/vi/${kimlik}/hqdefault.jpg`,
  );
}

async function kanalKimliği(anahtar, kanalGirdi) {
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
  return kanalId;
}

/**
 * Kanalın yüklemelerini (normal video + tamamlanmış canlı yayın) döndürür.
 * limit = Infinity ise kanalın tamamı sayfa sayfa çekilir.
 */
export async function kanalYüklemeleriniÇek(anahtar, { kanal = '', limit = 50, canliGun = 14 } = {}) {
  const kanalId = await kanalKimliği(anahtar, kanal);
  const kanalBilgisi = await istek(`channels?part=contentDetails&id=${encodeURIComponent(kanalId)}`, anahtar);
  const uploads = kanalBilgisi?.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;
  if (!uploads) throw new Error('Kanalın video listesine erişilemedi.');

  const videolar = [];
  const üstSınır = Number.isFinite(limit) && limit > 0 ? limit : Infinity;

  // 1) Normal yüklemeler (uploads playlist) — tamamlanan canlı yayınlar da buraya düşer.
  let sayfaBelirteci = '';
  for (let sayfaNo = 0; sayfaNo < EN_FAZLA_SAYFA; sayfaNo += 1) {
    const yol = `playlistItems?part=snippet,contentDetails&playlistId=${encodeURIComponent(uploads)}&maxResults=${SAYFA_BAŞINA}${sayfaBelirteci ? `&pageToken=${encodeURIComponent(sayfaBelirteci)}` : ''}`;
    // eslint-disable-next-line no-await-in-loop
    const parça = await istek(yol, anahtar);
    const kayıtlar = Array.isArray(parça?.items) ? parça.items : [];
    for (const kayıt of kayıtlar) {
      const kimlik = String(kayıt?.contentDetails?.videoId || '').trim();
      if (!kimlik) continue;
      const snippet = kayıt?.snippet || {};
      videoKaydıEkle(videolar, kimlik, snippet, küçükResimAdresi(snippet, kimlik));
      if (videolar.length >= üstSınır) break;
    }
    if (videolar.length >= üstSınır) break;
    sayfaBelirteci = String(parça?.nextPageToken || '');
    if (!sayfaBelirteci || kayıtlar.length === 0) break;
  }

  // 2) Tamamlanmış canlı yayınlar — uploads listesine henüz düşmemiş olabilir.
  if (canliGun > 0) {
    try {
      const başlangıç = new Date(Date.now() - canliGun * 24 * 60 * 60 * 1000).toISOString();
      const arama = await istek(
        `search?part=snippet&channelId=${encodeURIComponent(kanalId)}&type=video&eventType=completed&order=date&publishedAfter=${encodeURIComponent(başlangıç)}&maxResults=25`,
        anahtar,
      );
      const aramaKayıtları = Array.isArray(arama?.items) ? arama.items : [];
      for (const kayıt of aramaKayıtları) {
        const kimlik = String(kayıt?.id?.videoId || '').trim();
        if (!kimlik) continue;
        const snippet = kayıt?.snippet || {};
        videoKaydıEkle(videolar, kimlik, snippet, küçükResimAdresi(snippet, kimlik));
        if (videolar.length >= üstSınır) break;
      }
    } catch {
      // Search API hatası uploads playlist sonuçlarını etkilemez.
    }
  }

  return { kanalId, videolar };
}

// Kanalın GERÇEK oynatma listelerini ve içlerindeki video kimliklerini döndürür.
// Hiç liste yoksa boş dizi döner; sahte liste üretilmez.
export async function kanalListeleriniÇek(anahtar, kanalId) {
  const özetler = [];
  let sayfa = '';
  for (let sayfaNo = 0; sayfaNo < 20; sayfaNo += 1) {
    // eslint-disable-next-line no-await-in-loop
    const parça = await istek(
      `playlists?part=snippet,contentDetails&channelId=${encodeURIComponent(kanalId)}&maxResults=${SAYFA_BAŞINA}${sayfa ? `&pageToken=${encodeURIComponent(sayfa)}` : ''}`,
      anahtar,
    );
    (parça?.items || []).forEach((kayıt) => {
      const id = String(kayıt?.id || '').trim();
      const ad = temizleMetin(kayıt?.snippet?.title);
      if (!id || !ad) return;
      özetler.push({
        id,
        ad,
        kapak: String(kayıt?.snippet?.thumbnails?.medium?.url || kayıt?.snippet?.thumbnails?.high?.url || ''),
        videoSayisi: Number(kayıt?.contentDetails?.itemCount || 0),
      });
    });
    sayfa = String(parça?.nextPageToken || '');
    if (!sayfa) break;
  }

  const listeler = [];
  for (let başlangıç = 0; başlangıç < özetler.length; başlangıç += 8) {
    const grup = özetler.slice(başlangıç, başlangıç + 8);
    // eslint-disable-next-line no-await-in-loop
    const sonuçlar = await Promise.all(grup.map(async (özet) => {
      const videoIds = [];
      let belirteci = '';
      for (let sayfaNo = 0; sayfaNo < 20; sayfaNo += 1) {
        // eslint-disable-next-line no-await-in-loop
        const parça = await istek(
          `playlistItems?part=contentDetails&playlistId=${encodeURIComponent(özet.id)}&maxResults=${SAYFA_BAŞINA}${belirteci ? `&pageToken=${encodeURIComponent(belirteci)}` : ''}`,
          anahtar,
        );
        (parça?.items || []).forEach((kayıt) => {
          const videoId = String(kayıt?.contentDetails?.videoId || '').trim();
          if (videoId && !videoIds.includes(videoId)) videoIds.push(videoId);
        });
        belirteci = String(parça?.nextPageToken || '');
        if (!belirteci) break;
      }
      return {
        ...özet,
        videoIds,
        videoSayisi: videoIds.length || özet.videoSayisi,
        kaynak: 'YouTube',
        youtubeUrl: `https://www.youtube.com/playlist?list=${özet.id}`,
      };
    }));
    listeler.push(...sonuçlar);
  }
  listeler.sort((a, b) => a.ad.localeCompare(b.ad, 'tr'));
  return listeler;
}

export function videoKaydıÜret(video) {
  const title = temizleMetin(video.baslik);
  const tahmin = seriTahmini(title);
  const seriAdı = tahmin.seriAdı || '';
  const sezonAdı = sezonAdıBul({ title, seriesName: seriAdı }, []) || seriAdı || title;
  return {
    id: `yt-${video.videoId}`,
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
