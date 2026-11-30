// Kanalın GERÇEK YouTube oynatma listelerini site modeline çevirir.
// Seri adları listeden gelir; başlıktaki yan etiketler (ör. "God Of War Baltası")
// listeye göre düzeltilir. Hiçbir örnek veri üretilmez.

import { anaOyunAdı, seriTahmini } from '@/lib/seri';

const SERİ_EKİ = /\s*serisi\s*$/i;

function normalize(değer) {
  return String(değer || '')
    .toLocaleLowerCase('tr')
    .replace(/[’'`]/g, '')
    .replace(/[^a-z0-9çğıöşü]+/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Yalnızca adı "… Serisi" ile biten listeler seri kaynağıdır.
export function listeSerisi(ad) {
  const temiz = String(ad || '').replace(/\s+/g, ' ').trim();
  if (!SERİ_EKİ.test(temiz)) return '';
  return temiz.replace(SERİ_EKİ, '').trim();
}

export function seriAdıBul(ad) {
  const ham = listeSerisi(ad);
  if (!ham) return '';
  return seriTahmini(ham).seriAdı || ham;
}

// Ham liste adı ("The Outlast Trials") ile otomatik etiket ("Outlast") arasındaki köprü.
export function kanonikSeriAdı(ad) {
  const ham = String(ad || '').replace(/\s+/g, ' ').trim();
  if (!ham) return '';
  return seriTahmini(ham).seriAdı || ham;
}

// Bir video birden fazla seri listesindeyse oyun adıyla en çok örtüşen ad seçilir.
// Aynı youtubeId için tüm adaylar ve hangi gerçek listelerde geçtiği de saklanır;
// böylece yönetici çakışmayı elle onaylayabilir.
function seriAdayHaritası(listeler = []) {
  const adaylar = new Map();
  (Array.isArray(listeler) ? listeler : []).forEach((liste) => {
    // Ham liste adı korunur; "Outlast" ve "The Outlast Trials" ayrı adaydır.
    const seriAdı = listeSerisi(liste?.ad);
    if (!seriAdı) return;
    (Array.isArray(liste?.videoIds) ? liste.videoIds : []).forEach((kimlik) => {
      const youtubeId = String(kimlik || '');
      if (!youtubeId) return;
      if (!adaylar.has(youtubeId)) adaylar.set(youtubeId, new Map());
      const harita = adaylar.get(youtubeId);
      const oyun = normalize(seriAdı);
      const skor = oyun.length + 100;
      if (!harita.has(seriAdı)) {
        harita.set(seriAdı, { skor, listeler: new Set() });
      } else if (harita.get(seriAdı).skor < skor) {
        harita.get(seriAdı).skor = skor;
      }
      const ad = String(liste?.ad || '').replace(/\s+/g, ' ').trim();
      if (ad) harita.get(seriAdı).listeler.add(ad);
    });
  });
  return adaylar;
}

function sıralıAdaylar(adayHaritası, video) {
  const oyun = normalize(anaOyunAdı(video?.title || video?.baslik || ''));
  return [...adayHaritası.entries()].map(([ad, kayıt]) => {
    const adNorm = normalize(ad);
    let skor = kayıt.skor;
    if (oyun && adNorm && oyun.includes(adNorm)) skor += 1000 + adNorm.length;
    else if (oyun && adNorm && adNorm.includes(oyun)) skor += 500 + oyun.length;
    return {
      ad,
      skor,
      listeler: [...kayıt.listeler].sort((a, b) => a.localeCompare(b, 'tr')),
    };
  }).sort((a, b) => b.skor - a.skor || a.ad.localeCompare(b.ad, 'tr'));
}

function enUygunSeri(adayHaritası, video) {
  return sıralıAdaylar(adayHaritası, video)[0]?.ad || '';
}

/**
 * YouTube listelerindeki video kimliklerine göre yerel videoların seri adını düzeltir.
 * Listede olmayan videolar için başlıktan gelen (artık daha spesifik) tahmin kullanılır.
 * Elle eklenmiş ve kaynağı YouTube olmayan kayıtlara dokunulmaz.
 * kararlar[youtubeId] varsa yönetici onayı otomatik eşleşmenin önüne geçer.
 */
export function serileriYouTubeListelerindenDüzelt(videolar = [], listeler = [], { temizle = false, kararlar = {} } = {}) {
  const adaylar = seriAdayHaritası(listeler);
  return (Array.isArray(videolar) ? videolar : []).map((video) => {
    if (video?.seriElle) return video;
    const youtubeId = String(video?.youtubeId || '');
    const harita = youtubeId ? adaylar.get(youtubeId) : null;
    if (harita) {
      const onaylı = String(kararlar?.[youtubeId] || '').trim();
      const ad = onaylı || kanonikSeriAdı(enUygunSeri(harita, video));
      return ad && ad !== video.seriesName ? { ...video, seriesName: ad } : video;
    }
    if (video?.kaynak === 'YouTube' || !video?.seriesName) {
      const tahmin = seriTahmini(video?.title || '');
      // temizle=true yalnızca tek seferlik düzeltmede kullanılır; yanlış "Marvel" gibi
      // etiketler silinir. Otomatik senkronizasyonda elle düzeltilmiş adlar korunur.
      const ad = tahmin.seriAdı || (temizle && video?.kaynak === 'YouTube' ? '' : video?.seriesName || '');
      if (ad !== video.seriesName) return { ...video, seriesName: ad };
    }
    return video;
  });
}

// Bir video birden fazla "… Serisi" listesindeyse yönetici onayına sunulacak satırlar.
// Tüm veri gerçek liste adları ve yerel kayıtlardan gelir; örnek çakışma üretilmez.
export function seriCakismalari(videolar = [], listeler = [], kararlar = {}, tarihler = {}) {
  const adaylar = seriAdayHaritası(listeler);
  const satırlar = [];
  (Array.isArray(videolar) ? videolar : []).forEach((video) => {
    const youtubeId = String(video?.youtubeId || '');
    const harita = youtubeId ? adaylar.get(youtubeId) : null;
    if (!harita || harita.size < 2) return;
    const sıralı = sıralıAdaylar(harita, video);
    if (sıralı.length < 2) return;
    const otomatik = sıralı[0].ad;
    const onaylı = String(kararlar?.[youtubeId] || '').trim();
    satırlar.push({
      videoId: String(video?.id || ''),
      youtubeId,
      baslik: String(video?.title || '').trim(),
      mevcut: String(video?.seriesName || '').trim(),
      otomatik,
      otomatikSeri: kanonikSeriAdı(otomatik),
      secili: onaylı || otomatik,
      onayli: Boolean(onaylı),
      yayinTarihi: String(tarihler?.[youtubeId] || video?.youtubePublishedAt || '').slice(0, 10),
      adaylar: sıralı.map(({ ad, skor, listeler: adListeleri }) => ({
        ad,
        skor,
        listeler: adListeleri,
        otomatik: ad === otomatik,
      })),
    });
  });
  return satırlar.sort((a, b) => a.baslik.localeCompare(b.baslik, 'tr'));
}

// Listedeki YouTube sırasını koruyarak yerel video kayıtlarını döndürür.
export function listedekiVideolar(liste, videolar = []) {
  const harita = new Map();
  (Array.isArray(videolar) ? videolar : []).forEach((video) => {
    const kimlik = String(video?.youtubeId || '');
    if (kimlik) harita.set(kimlik, video);
  });
  return (Array.isArray(liste?.videoIds) ? liste.videoIds : [])
    .map((kimlik) => harita.get(String(kimlik)))
    .filter(Boolean);
}

// Gerçek kayıttan kapak üretir: önce kayıtlı kapak URL'si, yoksa 11 haneli
// YouTube kimliğinden thumbnail. Sahte/örnek kapak üretilmez.
const YOUTUBE_KAPAK_KALITELERI = ['maxresdefault', 'sddefault', 'hqdefault', 'mqdefault'];
const YOUTUBE_KAPAK_URL = /^https?:\/\/i\.ytimg\.com\/vi\/([\w-]{11})\/[\w-]+\.jpg(?:[?#].*)?$/i;

function youtubeKimliği(video) {
  return String(video?.youtubeId || '').match(/^[\w-]{11}$/)?.[0]
    || String(video?.youtubeUrl || video?.playlistUrl || '').match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/)?.[1]
    || '';
}

function youtubeKaliteAdaylari(kimlik) {
  return YOUTUBE_KAPAK_KALITELERI.map((kalite) => `https://i.ytimg.com/vi/${kimlik}/${kalite}.jpg`);
}

export function videoKapağı(video) {
  const kapak = String(video?.cover || '').trim();
  const kimlik = kapak.match(YOUTUBE_KAPAK_URL)?.[1] || youtubeKimliği(video);
  // Küçük kapaklarda her zaman var olan hqdefault kullanılır; büyük banner
  // için youtubeKapakAdaylari() yüksek çözünürlükten başlayıp geri düşer.
  return kimlik ? `https://i.ytimg.com/vi/${kimlik}/hqdefault.jpg` : kapak;
}

// Büyük seri kapakları için gerçek YouTube görselinden kalite basamakları.
// maxresdefault her videoda bulunmaz; sırayla daha düşük çözünürlüğe düşülür.
// Kayıtlı kapak YouTube thumbnail'i ise aynı kimlikten basamaklar üretilir;
// özel/harici kapak yalnızca olduğu gibi kullanılır. Sahte kapak üretilmez.
export function youtubeKapakAdaylari(video) {
  const kapak = String(video?.cover || '').trim();
  const youtubeKapak = kapak.match(YOUTUBE_KAPAK_URL)?.[1];
  if (youtubeKapak) return youtubeKaliteAdaylari(youtubeKapak);
  if (kapak) return [kapak];
  const kimlik = youtubeKimliği(video);
  return kimlik ? youtubeKaliteAdaylari(kimlik) : [];
}

// Seri kartındaki kapak, seriye ait ilk gerçek kayıttan seçilir.
export function seriKapakAdaylari(videolar = []) {
  for (const video of Array.isArray(videolar) ? videolar : []) {
    const adaylar = youtubeKapakAdaylari(video);
    if (adaylar.length) return adaylar;
  }
  return [];
}

export function listeKapağı(liste, videolar = []) {
  const kapak = String(liste?.kapak || '').trim();
  if (kapak) return kapak;
  return listedekiVideolar(liste, videolar).map(videoKapağı).find(Boolean) || '';
}

export function youtubeListeUrl(id) {
  const kimlik = String(id || '').trim();
  return kimlik ? `https://www.youtube.com/playlist?list=${encodeURIComponent(kimlik)}` : '';
}

// "… Serisi" ile biten listeler FRANŞİZ, diğer gerçek listeler OYUN/SEZON adıdır.
// Örn. "Uncharted Serisi" → seri; "Uncharted 2: Among Thieves" → sezon.
export function sezonAdıBul(video = {}, listeler = []) {
  // Yönetimde elle atanan sezon adı otomatik türetmenin önüne geçer.
  const elle = String(video?.sezonAdı || '').trim();
  if (elle && video?.seriElle) return elle;
  // Çapraz referans “Easter Egg … Odası” odaları ayrı bir sezon/oda oluşturmamalı;
  // Easter egg'in bulunduğu oyun (seriTahmini'nin ilk/uzun eşleşmesi) sezon adı olur.
  // Bu kontrol YouTube listelerinden önce gelir, çünkü video ilgili oyunun listesinde
  // yer alsa bile oda adı o listeyi ezmemeli.
  const başlıkErken = String(video?.title || video?.baslik || '');
  if (/easter\s*egg/i.test(başlıkErken) && /odas[ıi]/i.test(başlıkErken)) {
    const seri = String(video?.seriesName || video?.seriAdı || '').trim();
    if (seri) return seri;
  }
  const youtubeId = String(video?.youtubeId || video?.id || '').trim();
  const oyunListeleri = (Array.isArray(listeler) ? listeler : []).filter((liste) => {
    if (!youtubeId || listeSerisi(liste?.ad)) return false;
    return (Array.isArray(liste?.videoIds) ? liste.videoIds : []).some((kimlik) => String(kimlik) === youtubeId);
  });
  const gerçekAd = oyunListeleri
    .map((liste) => String(liste?.ad || '').replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .map((ad) => ({ ad, skor: sezonEşleşmeSkoru(ad, video) }))
    .sort((a, b) => b.skor - a.skor || a.ad.localeCompare(b.ad, 'tr'))[0]?.ad;
  if (gerçekAd) return gerçekAd;
  // Liste yoksa sezon adı gerçek başlıktan türetilir; "1.Bölüm", live/emoji ve
  // emulator ekleri ayıklanır. Bölüm başlığı sezon adı olarak bırakılmaz.
  const başlık = String(video?.title || video?.baslik || '');
  const tahmin = seriTahmini(başlık);
  const sezon = anaOyunAdı(başlık)
    .replace(/^[🔴📺🎬\s]+/u, '')
    .replace(/\s*\d{1,3}\.?\s*(?:bölüm|bolum|bölümü|bolumu)\b.*$/iu, '')
    .replace(/\s*[\[(].*(?:emulator|ps\d|türkçe|altyazılı|dublaj).*[\])]\s*$/iu, '')
    .replace(/\s*\|\|.*$/, '')
    .trim();
  // Diğer “Odası” adlı oyunlar (ör. Harry Potter ve Sırlar Odası) etkilenmez.
  if (sezon && sezon !== başlık) return sezon;
  return tahmin.seriAdı
    ? `${tahmin.seriAdı}${tahmin.sıraNo ? ` ${tahmin.sıraNo}` : ''}`
    : String(tahmin.oyunAdı || başlık).trim();
}

const ROMAN_SAYILAR = { I: 1, II: 2, III: 3, IV: 4, V: 5, VI: 6, VII: 7, VIII: 8, IX: 9, X: 10 };

function rakamOku(değer) {
  const metin = String(değer || '');
  const rakam = metin.match(/\b(\d{1,2})\b/);
  if (rakam) return Number(rakam[1]);
  const roman = metin.match(/\b([IVX]{1,4})\b/i);
  return roman ? (ROMAN_SAYILAR[roman[1].toLocaleUpperCase('tr')] || 0) : 0;
}

// Bölüm numarasını oyun numarası sanmamak için önce "1.Bölüm" kuyruğunu atar.
function videoOyunNo(video) {
  const başlık = String(video?.title || video?.baslik || '');
  const oyunAdı = anaOyunAdı(başlık);
  const sıraNo = seriTahmini(oyunAdı).sıraNo;
  if (sıraNo) return sıraNo;
  const oyunKökü = oyunAdı
    .replace(/\s*\d{1,3}\.?\s*(?:bölüm|bolum|bölümü|bolumu)\b.*$/iu, '')
    .trim();
  return rakamOku(oyunKökü) || 0;
}

// Aynı video birden fazla oyun listesindeyse alfabetik adı değil,
// videonun kendi başlığıyla örtüşen gerçek oyun adını seçer.
function sezonEşleşmeSkoru(ad, video) {
  const liste = normalize(ad);
  const başlık = normalize(anaOyunAdı(video?.title || video?.baslik || ''));
  const seri = normalize(video?.seriesName || seriTahmini(video?.title || '').seriAdı);
  let skor = 0;
  if (liste && başlık) {
    if (başlık === liste) skor += 1000;
    else if (başlık.startsWith(liste)) skor += 700;
    else if (başlık.includes(liste)) skor += 500;
    else if (liste.includes(başlık)) skor += 400;
  }
  const videoNo = videoOyunNo(video);
  if (videoNo) {
    const listeNo = seriTahmini(ad).sıraNo || rakamOku(ad);
    if (listeNo === videoNo) skor += 300;
  }
  if (seri && liste.includes(seri)) skor += 50;
  return skor;
}

// Başlıktaki gerçek bölüm numarası. "1.Bölüm", "Bölüm 12" ve "son bölüm" desteklenir.
// Numara yoksa yayın tarihine düşülür; 0 değeri sıralamada en sona alınır.
export function bölümNoBul(video = {}) {
  const başlık = String(video?.title || video?.baslik || '');
  if (/\b(?:son|final)\s*bölüm\b/i.test(başlık)) return 9999;
  const adaylar = [
    başlık.match(/(?:^|\D)(\d{1,3})\s*(?:\.|\s)?\s*(?:bölüm|bolum|bölümü|bolumu)\b/i)?.[1],
    başlık.match(/\bbölüm\s*(?:no\.?\s*)?(\d{1,3})\b/i)?.[1],
    String(video?.episodeNo ?? '').match(/(\d{1,3})/)?.[1],
  ];
  const bulunan = adaylar.find((değer) => değer !== undefined && değer !== '');
  return bulunan ? Number(bulunan) : 0;
}

// Oyun/sezon sırası önce sezon adından, sonra o sezondaki GERÇEK videoların
// başlıklarından (Uncharted 2 → 2) türetilir. Numara yoksa liste sırası,
// o da yoksa ilk yayın tarihi devreye girer. "1.Bölüm" oyun numarası sayılmaz.
function oyunSıraNo(sezonAdı = '', listeSırası = 9999, videolar = []) {
  const tahmin = seriTahmini(sezonAdı);
  const kayıtlar = Array.isArray(videolar) ? videolar : [];
  const elleNo = kayıtlar
    .map((video) => (video?.seriElle && Number(video.sezonNo) > 0 ? Number(video.sezonNo) : 0))
    .find((no) => no > 0);
  const videoSırası = kayıtlar
    .map(videoOyunNo)
    .find((no) => no > 0);
  return elleNo || tahmin.sıraNo || rakamOku(sezonAdı) || videoSırası || (listeSırası ?? 9999);
}

const videoTarihi = (video) => String(video?.youtubePublishedAt || video?.releaseDate || '').slice(0, 10);

// Bölüm sıralaması için GERÇEK çıkış tarihi: önce kayıtlı oyun çıkış tarihi,
// yoksa gerçek YouTube yayın tarihi. İkisi de yoksa boş döner ve kayıt en sona
// gider; tahmini tarih üretilmez. Sezon sıralaması mevcut videoTarihi'ni kullanır.
export const videoÇıkışTarihi = (video) => String(video?.releaseDate || video?.youtubePublishedAt || '').slice(0, 10);

function kanonikBölümleriSırala(videolar = []) {
  return [...videolar].sort((a, b) => {
    const aNo = bölümNoBul(a) || 9999;
    const bNo = bölümNoBul(b) || 9999;
    if (aNo !== bNo) return aNo - bNo;
    const aTarih = videoTarihi(a) || '9999-12-31';
    const bTarih = videoTarihi(b) || '9999-12-31';
    return aTarih.localeCompare(bTarih)
      || (Number(a?.seriesOrder || 0) - Number(b?.seriesOrder || 0))
      || String(a?.title || '').localeCompare(String(b?.title || ''), 'tr');
  });
}

export const BOLUM_SIRALAMA_MODLARI = ['kayıt', 'tarih', 'az'];

// Seri kartındaki bölüm sıralama tercihi. "kayıt" kanonik dizilimi korur;
// "tarih" yalnızca gerçek çıkış/yayın tarihine bakar. Sezon sırası ayrıdır.
export function bölümleriSırala(videolar = [], mod = 'kayıt') {
  const kaynak = Array.isArray(videolar) ? videolar : [];
  if (mod === 'tarih') {
    return [...kaynak].sort((a, b) => {
      const aTarih = videoÇıkışTarihi(a) || '9999-12-31';
      const bTarih = videoÇıkışTarihi(b) || '9999-12-31';
      return aTarih.localeCompare(bTarih)
        || (Number(a?.seriesOrder || 0) - Number(b?.seriesOrder || 0))
        || String(a?.title || '').localeCompare(String(b?.title || ''), 'tr');
    });
  }
  if (mod === 'az') {
    return [...kaynak].sort((a, b) => String(a?.title || '').localeCompare(String(b?.title || ''), 'tr'));
  }
  return kanonikBölümleriSırala(kaynak);
}

/**
 * Kanal videolarını dizi/sezon mantığıyla gruplar: seri = franchise
 * (Uncharted, Call of Duty, Assassin's Creed…), sezon = oyun başlığı
 * (Uncharted 1, Uncharted 2: Among Thieves…), videolar = bölümler.
 * Oynatma listelerinden yalnızca gerçek sezon adı alınır; seri yine videoların
 * kendi verisinden türetilir. Örnek/demo kayıt üretilmez.
 */
export function sezonluSeriler(videolar = [], listeler = []) {
  const gruplar = new Map();
  (Array.isArray(videolar) ? videolar : []).forEach((video) => {
    const seri = String(video?.seriesName || seriTahmini(video?.title || '').seriAdı || '').trim();
    if (!seri) return;
    if (!gruplar.has(seri)) gruplar.set(seri, new Map());
    const sezonHaritası = gruplar.get(seri);
    const sezonAdı = sezonAdıBul(video, listeler) || seri;
    const anahtar = normalize(sezonAdı) || normalize(seri);
    if (!sezonHaritası.has(anahtar)) sezonHaritası.set(anahtar, { ad: sezonAdı, videolar: [] });
    sezonHaritası.get(anahtar).videolar.push(video);
  });
  const listeSırası = new Map();
  (Array.isArray(listeler) ? listeler : []).forEach((liste, indis) => {
    if (listeSerisi(liste?.ad)) return;
    const anahtar = normalize(liste?.ad);
    if (anahtar && !listeSırası.has(anahtar)) listeSırası.set(anahtar, indis);
  });
  return [...gruplar.entries()].map(([ad, harita]) => {
    const sezonlar = [...harita.values()]
      .map((sezon) => ({ ...sezon, videolar: bölümleriSırala(sezon.videolar) }))
      .map((sezon) => ({
        ...sezon,
        sıra: oyunSıraNo(sezon.ad, listeSırası.get(normalize(sezon.ad)) ?? 9999, sezon.videolar),
        ilkTarih: sezon.videolar.reduce((son, video) => {
          const değer = videoTarihi(video);
          return değer && (!son || değer < son) ? değer : son;
        }, ''),
      }))
      .sort((a, b) => (a.sıra || 9999) - (b.sıra || 9999)
        || (a.ilkTarih || '9999-12-31').localeCompare(b.ilkTarih || '9999-12-31')
        || a.ad.localeCompare(b.ad, 'tr'))
      .map((sezon, indis) => ({ ...sezon, no: indis + 1 }));
    return { ad, videolar: sezonlar.flatMap((sezon) => sezon.videolar), sezonlar };
  }).sort((a, b) => a.ad.localeCompare(b.ad, 'tr'));
}

export const SEZON_SIRALAMA_MODLARI = ['oyun', 'tarih', 'az'];

// Seri kartındaki sezon sıralama tercihi. Varsayılan oyun sırasıdır; kullanıcı
// kart içinde ilk yayın tarihine veya A-Z'ye geçebilir. /seriler üst filtresi
// ve /izle oynatma sırası bu tercihten etkilenmez.
export function sezonlarıSırala(sezonlar = [], mod = 'oyun') {
  const kaynak = Array.isArray(sezonlar) ? [...sezonlar] : [];
  const sezonTarihi = (sezon) => {
    const kayıtlı = String(sezon?.ilkTarih || '').slice(0, 10);
    if (kayıtlı) return kayıtlı;
    return (Array.isArray(sezon?.videolar) ? sezon.videolar : [])
      .map(videoTarihi)
      .filter(Boolean)
      .sort()[0] || '9999-12-31';
  };
  const karşılaştırıcılar = {
    oyun: (a, b) => (Number(a?.sıra) || 9999) - (Number(b?.sıra) || 9999)
      || sezonTarihi(a).localeCompare(sezonTarihi(b))
      || String(a?.ad || '').localeCompare(String(b?.ad || ''), 'tr'),
    tarih: (a, b) => sezonTarihi(a).localeCompare(sezonTarihi(b))
      || (Number(a?.sıra) || 9999) - (Number(b?.sıra) || 9999)
      || String(a?.ad || '').localeCompare(String(b?.ad || ''), 'tr'),
    az: (a, b) => String(a?.ad || '').localeCompare(String(b?.ad || ''), 'tr'),
  };
  const karşılaştır = karşılaştırıcılar[mod] || karşılaştırıcılar.oyun;
  return kaynak.sort(karşılaştır).map((sezon, indis) => ({ ...sezon, no: indis + 1 }));
}

/**
 * /izle sayfasının gerçek oynatma sırası: oyun 1'in 1.Bölüm'den son bölümüne,
 * ardından oyun 2'nin 1.Bölüm'den son bölümüne geçilir. Sezon adı gerçek
 * YouTube listesinden veya başlıktan türetilir; hiçbir örnek bölüm eklenmez.
 */
export function izlemeSırası(videolar = [], listeler = [], seriAdı = '') {
  const hedef = normalize(seriAdı);
  const kayıtlar = (Array.isArray(videolar) ? videolar : []).filter((video) => {
    if (!hedef) return true;
    if (normalize(video?.seriesName) === hedef) return true;
    if (normalize(seriTahmini(video?.title || '').seriAdı) === hedef) return true;
    return normalize(sezonAdıBul(video, listeler)).includes(hedef);
  });
  const listeSırası = new Map();
  (Array.isArray(listeler) ? listeler : []).forEach((liste, indis) => {
    if (listeSerisi(liste?.ad)) return;
    const anahtar = normalize(liste?.ad);
    if (anahtar && !listeSırası.has(anahtar)) listeSırası.set(anahtar, indis);
  });
  const harita = new Map();
  kayıtlar.forEach((video) => {
    const oyun = sezonAdıBul(video, listeler) || seriAdı || String(video?.seriesName || '');
    const anahtar = normalize(oyun) || normalize(seriAdı) || 'seri';
    if (!harita.has(anahtar)) harita.set(anahtar, { ad: oyun, videolar: [] });
    harita.get(anahtar).videolar.push(video);
  });
  return [...harita.values()]
    .map((grup) => {
      const sıra = listeSırası.get(normalize(grup.ad));
      return {
        ...grup,
        sıra: oyunSıraNo(grup.ad, sıra, grup.videolar),
        ilkTarih: grup.videolar.reduce((son, video) => {
          const değer = videoTarihi(video);
          return değer && (!son || değer < son) ? değer : son;
        }, ''),
      };
    })
    .sort((a, b) => (a.sıra || 9999) - (b.sıra || 9999)
      || (a.ilkTarih || '9999-12-31').localeCompare(b.ilkTarih || '9999-12-31')
      || a.ad.localeCompare(b.ad, 'tr'))
    .flatMap((grup) => bölümleriSırala(grup.videolar)
      .map((kayıt, indis) => ({ kayıt, oyun: grup.ad, no: indis + 1 })));
}
