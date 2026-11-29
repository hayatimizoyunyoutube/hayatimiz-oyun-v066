// Genel yardımcılar. Veriyi temizler, yüzde hesaplar ve YouTube bağlantısını çözümler.

import { EMPTY_VIDEO_FORM, HAZIR_ETIKETLER } from './constants';

export function uid(önEk = 'vid') {
  return `${önEk}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function metin(değer) {
  return String(değer ?? '').trim();
}

export function videoNormallaştır(girdi = {}) {
  return {
    ...EMPTY_VIDEO_FORM,
    ...girdi,
    id: metin(girdi.id) || uid(),
    title: metin(girdi.title),
    status: metin(girdi.status) || 'Planlandı',
    genre: metin(girdi.genre),
    seriesName: metin(girdi.seriesName),
    seriesOrder: metin(girdi.seriesOrder),
    sezonAdı: metin(girdi.sezonAdı),
    sezonNo: Math.max(0, Number(girdi.sezonNo || 0)),
    platforms: metin(girdi.platforms),
    cover: metin(girdi.cover),
    releaseDate: metin(girdi.releaseDate),
    playlistUrl: metin(girdi.playlistUrl),
    rawgId: metin(girdi.rawgId),
    rawgSlug: metin(girdi.rawgSlug),
    steamAppId: metin(girdi.steamAppId),
    score: metin(girdi.score),
    metaSource: metin(girdi.metaSource),
    story: metin(girdi.story),
    characters: metin(girdi.characters),
    description: metin(girdi.description),
    tags: metin(girdi.tags),
    episodes: Math.max(0, Number(girdi.episodes || 0)),
    watched: Math.max(0, Number(girdi.watched || 0)),
  };
}

export function yüzde(izlenen, toplam) {
  if (!Number(toplam)) return 0;
  return Math.min(100, Math.round((Number(izlenen) / Number(toplam)) * 100));
}

// Yalnızca gerçek RAWG türü ve gerçek YouTube başlıklarından aday üretir.
// Öneri hiçbir zaman forma veya depolamaya kendiliğinden yazılmaz; kullanıcı onaylar.
const ETİKET_KALIPLARI = [
  ['Türkçe Altyazılı', /altyaz|türkçe altyaz|tr\s*\/\s*en/i],
  ['Türkçe Dublajlı', /dublaj/i],
  ['DLC', /\bdlc\b|indirilebilir içerik/i],
  ['%100', /%100|100\s*%|tamamlama/i],
  ['Co-op', /co-?op|birlikte oyna/i],
  ['Multiplayer', /multiplayer|çok oyunculu/i],
  ['Singleplayer', /singleplayer|tek oyunculu/i],
  ['Hikaye Odaklı', /hikaye|hikâye|story|plot/i],
  ['Korku', /korku|horror/i],
  ['Aksiyon', /aksiyon|action/i],
  ['Macera', /macera|adventure/i],
].filter(([etiket]) => HAZIR_ETIKETLER.includes(etiket));

export function etiketÖnerileriÜret({ genre = '', başlıklar = [], mevcut = '' } = {}) {
  const kaynak = [genre, ...(Array.isArray(başlıklar) ? başlıklar : [])]
    .map((değer) => String(değer || '').trim())
    .filter(Boolean)
    .join(' ');
  if (!kaynak) return [];
  const seçili = new Set(String(mevcut || '').split(',').map((etiket) => etiket.trim()).filter(Boolean));
  return ETİKET_KALIPLARI
    .filter(([etiket, kalıp]) => !seçili.has(etiket) && kalıp.test(kaynak))
    .map(([etiket]) => etiket);
}

export function youtubeGömme(bağlantı) {
  const url = metin(bağlantı);
  if (!url) return '';
  const liste = url.match(/[?&]list=([^&]+)/);
  if (liste) {
    return `https://www.youtube.com/embed?listType=playlist&list=${encodeURIComponent(liste[1])}`;
  }
  const video = url.match(/(?:v=|youtu\.be\/|embed\/)([^&?/]+)/);
  if (video) return `https://www.youtube.com/embed/${video[1]}`;
  return '';
}

const UZUN_TARİH = new Intl.DateTimeFormat('tr-TR', {
  day: 'numeric', month: 'long', year: 'numeric',
});
const HAFTA_GÜNÜ = new Intl.DateTimeFormat('tr-TR', { weekday: 'long' });

function tarihİso(değer) {
  const ham = metin(değer);
  if (/^\d{4}-\d{2}-\d{2}$/.test(ham)) return ham;
  const parçalar = ham.match(/^(\d{1,2})[.\-/ ]+(\d{1,2})[.\-/ ]+(\d{4})$/);
  if (!parçalar) return '';
  return `${parçalar[3]}-${parçalar[2].padStart(2, '0')}-${parçalar[1].padStart(2, '0')}`;
}

export function tarih(değer) {
  const ham = metin(değer);
  if (!ham) return 'Tarih yok';
  const iso = tarihİso(ham);
  if (!iso) return ham;
  const [yıl, ay, gün] = iso.split('-').map(Number);
  const nesne = new Date(Date.UTC(yıl, ay - 1, gün));
  if (Number.isNaN(nesne.getTime())) return ham;
  return `${HAFTA_GÜNÜ.format(nesne)}, ${UZUN_TARİH.format(nesne)}`;
}

export function tarihGirdi(değer) {
  return tarihİso(değer);
}

function csvAlan(değer) {
  return `"${String(değer ?? '').replace(/"/g, '""')}"`;
}

export function videoCSV(videolar = []) {
  const başlıklar = ['Video', 'Durum', 'Tür', 'Seri', 'Bölüm', 'İzlenen', 'Çıkış Tarihi', 'Etiketler', 'Açıklama'];
  const satırlar = videolar.map((video) => [
    video.title,
    video.status,
    video.genre,
    video.seriesName,
    video.episodes,
    video.watched,
    video.releaseDate,
    video.tags,
    video.description,
  ]);
  return [başlıklar, ...satırlar]
    .map((satır) => satır.map(csvAlan).join(';'))
    .join('\r\n');
}

// videoCSV çıktısını geri okur. Tırnak içindeki ; ve satır sonları korunur.
// Boş satırlar atlanır; başlık satırı ayrıştırılmaz.
export function csvSatırlarıOku(metin) {
  const kaynak = String(metin || '').replace(/^\uFEFF/, '');
  const satırlar = [];
  let satır = [];
  let alan = '';
  let tırnak = false;
  for (let indis = 0; indis < kaynak.length; indis += 1) {
    const karakter = kaynak[indis];
    if (tırnak) {
      if (karakter === '"' && kaynak[indis + 1] === '"') {
        alan += '"';
        indis += 1;
      } else if (karakter === '"') {
        tırnak = false;
      } else {
        alan += karakter;
      }
    } else if (karakter === '"') {
      tırnak = true;
    } else if (karakter === ';') {
      satır.push(alan);
      alan = '';
    } else if (karakter === '\n' || karakter === '\r') {
      if (karakter === '\r' && kaynak[indis + 1] === '\n') indis += 1;
      satır.push(alan);
      alan = '';
      if (satır.some((hücre) => String(hücre).trim())) satırlar.push(satır);
      satır = [];
    } else {
      alan += karakter;
    }
  }
  satır.push(alan);
  if (satır.some((hücre) => String(hücre).trim())) satırlar.push(satır);
  return satırlar;
}

// CSV başlıklarını video alanlarına eşler; kimlik yoksa mevcut kayıttan başlığa göre devralınır.
export function csvVideoYap(satır, başlıklar = [], mevcut = []) {
  const alan = {};
  başlıklar.forEach((başlık, indis) => { alan[başlık] = String(satır[indis] ?? '').trim(); });
  const eşleşen = mevcut.find((video) => String(video.title || '').trim() === alan.Video);
  const girdi = {
    ...(eşleşen || {}),
    title: alan.Video || '',
    status: alan.Durum || 'Planlandı',
    genre: alan.Tür || '',
    seriesName: alan.Seri || '',
    episodes: Number(alan.Bölüm || 0),
    watched: Number(alan.İzlenen || 0),
    releaseDate: alan['Çıkış Tarihi'] || '',
    tags: alan.Etiketler || '',
    description: alan.Açıklama || '',
  };
  if (!eşleşen) delete girdi.id;
  return videoNormallaştır(girdi);
}

export function dosyaİndir(ad, içerik, tip = 'text/plain;charset=utf-8') {
  if (typeof document === 'undefined') return;
  const blob = new Blob([içerik], { type: tip });
  const bağlantı = document.createElement('a');
  bağlantı.href = URL.createObjectURL(blob);
  bağlantı.download = ad;
  bağlantı.click();
  URL.revokeObjectURL(bağlantı.href);
}
