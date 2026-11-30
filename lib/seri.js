// YouTube video başlıklarından gerçek oyun serisi, oyun adı ve çıkış yılı çıkarır.
// Tahmin yalnızca başlıktaki gerçek metne dayanır; örnek/uydurma veri üretmez.
// Aynı başlıkta birden fazla seri adı geçerse EN UZUN eşleşme kazanır; böylece
// "Dying Light ... God Of War Baltası" videosu God of War olarak etiketlenmez.

const SERİ_TANIMLARI = [
  { ad: 'Uncharted', kalıp: /\buncharted\b/i },
  { ad: 'Call of Duty', kalıp: /\bcall of duty\b|\bcod\b/i },
  { ad: "Assassin's Creed", kalıp: /assassin'?s?\s*creed/i },
  { ad: 'Grand Theft Auto', kalıp: /\bgrand theft auto\b|\bgta\b/i },
  { ad: 'Resident Evil', kalıp: /\bresident evil\b|\bbiohazard\b/i },
  { ad: 'God of War', kalıp: /\bgod of war\b/i },
  { ad: 'Far Cry', kalıp: /\bfar cry\b/i },
  { ad: 'Red Dead', kalıp: /\bred dead\b/i },
  { ad: 'The Witcher', kalıp: /\bthe witcher\b|\bwitcher\b/i },
  { ad: 'Tomb Raider', kalıp: /\btomb raider\b/i },
  { ad: 'Halo', kalıp: /\bhalo\b/i },
  { ad: 'Gears of War', kalıp: /\bgears of war\b/i },
  { ad: 'Battlefield', kalıp: /\bbattlefield\b/i },
  { ad: 'Need for Speed', kalıp: /\bneed for speed\b/i },
  { ad: 'Final Fantasy', kalıp: /\bfinal fantasy\b/i },
  { ad: 'Metal Gear', kalıp: /\bmetal gear\b/i },
  { ad: 'Dark Souls', kalıp: /\bdark souls\b/i },
  { ad: 'Super Mario', kalıp: /\bsuper mario\b|\bmario\b/i },
  { ad: 'The Legend of Zelda', kalıp: /\bzelda\b/i },
  { ad: 'Pokémon', kalıp: /\bpokemon\b|\bpokémon\b/i },
  { ad: 'Star Wars', kalıp: /\bstar wars\b/i },
  { ad: 'Spider-Man', kalıp: /\bspider-?man\b/i },
  { ad: 'Batman', kalıp: /\bbatman\b/i },
  { ad: 'Minecraft', kalıp: /\bminecraft\b/i },
  { ad: 'Fortnite', kalıp: /\bfortnite\b/i },
  { ad: 'Overwatch', kalıp: /\boverwatch\b/i },
  { ad: 'FIFA', kalıp: /\bfifa\b/i },
  { ad: 'NBA 2K', kalıp: /\bnba 2k\b/i },
  // Kanalda gerçekten oynanan ve YouTube listelerinde bulunan seriler.
  { ad: 'Dying Light', kalıp: /\bdying light\b/i },
  { ad: 'Serious Sam', kalıp: /\bserious sam\b/i },
  { ad: 'Outlast', kalıp: /\boutlast\b/i },
  { ad: 'Dead Island', kalıp: /\bdead\s*[iıİ]sland\b/i },
  { ad: 'Half-Life', kalıp: /\bhalf[-\s]?life\b/i },
  { ad: 'Prince of Persia', kalıp: /\bprince\s+of\s+persia\b/i },
  { ad: 'Silent Hill', kalıp: /\bsilent hill\b/i },
  { ad: 'The Last of Us', kalıp: /\bthe last of us\b/i },
  { ad: 'A Plague Tale', kalıp: /\ba plague tale\b/i },
  { ad: 'It Takes Two', kalıp: /\bit takes two\b/i },
  { ad: 'A Way Out', kalıp: /\ba way out\b/i },
  { ad: 'The Dark Pictures', kalıp: /\bthe dark pictures\b/i },
  { ad: 'Crysis', kalıp: /\bcrysis\b/i },
  { ad: 'Dead Space', kalıp: /\bdead space\b/i },
  { ad: 'Mass Effect', kalıp: /\bmass effect\b/i },
  { ad: 'Mafia', kalıp: /\bmafia\b/i },
  { ad: 'Astroneer', kalıp: /\bastroneer\b/i },
  { ad: 'F.E.A.R.', kalıp: /\bf\.?e\.?a\.?r\.?\b/i },
  { ad: 'Call of the Sea', kalıp: /\bcall of the sea\b/i },
];

const ROMAN = { I: 1, II: 2, III: 3, IV: 4, V: 5, VI: 6, VII: 7, VIII: 8, IX: 9, X: 10 };
const ÇAPRAZ_REFERANS = /\b(easter\s*egg|sürpriz\s*yumurta)\b/i;

function temizle(değer) {
  return String(değer ?? '').replace(/\s+/g, ' ').trim();
}

// "It Takes Two || A Way Out Easter Egg Odası" gibi başlıklarda Easter Egg bir
// referanstır; ana oyun ayraçtan önceki gerçek seridir. Referans tek parçaysa
// ayıklanır, böylece "A Way Out Easter Egg Odası" yine A Way Out olarak kalır.
export function anaOyunAdı(başlık) {
  const ham = temizle(başlık);
  const parçalar = ham.split('||').map(temizle).filter(Boolean);
  const son = parçalar[parçalar.length - 1] || ham;
  if (parçalar.length > 1 && ÇAPRAZ_REFERANS.test(son)) {
    return temizle(
      parçalar.find((parça) => !ÇAPRAZ_REFERANS.test(parça) && SERİ_TANIMLARI.some((seri) => seri.kalıp.test(parça)))
      || parçalar.find((parça) => !ÇAPRAZ_REFERANS.test(parça))
      || son,
    );
  }
  const sade = son
    .replace(/\s*[-–—|]\s*[^|]*\b(?:easter\s*egg|sürpriz\s*yumurta)\b.*$/i, '')
    .replace(/\s*\b(?:easter\s*egg|sürpriz\s*yumurta)\b.*$/i, '')
    .replace(/^[\s\-|•]+|[\s\-|•]+$/g, '')
    .trim();
  return sade || ham;
}

// Başlıktaki "||" sonrası oyun adıdır; bölüm/dublaj/katılımcı ekleri kaldırılır.
export function oyunAdıÇıkar(başlık) {
  const ham = temizle(başlık);
  const parçalar = ham.split('||');
  let ad = temizle(parçalar[parçalar.length - 1] || ham);
  ad = ad
    .replace(/\s+w\/\s*@\S+.*$/i, '')
    .replace(/\s+-\s*(?:son\s*bölüm|\d{1,3}\.\s*bölüm|bölüm\s*\d*).*$/i, '')
    .replace(/\s+-\s*türkçe\s+(?:dublaj|altyazılı).*$/i, '')
    .replace(/^[\s\-|•]+|[\s\-|•]+$/g, '')
    .trim();
  return ad || temizle(başlık);
}

export function yılÇıkar(değer) {
  const eşleşme = temizle(değer).match(/\b(?:19|20)\d{2}\b/);
  return eşleşme ? eşleşme[0] : '';
}

export function seriTahmini(başlık) {
  const oyunAdı = anaOyunAdı(başlık);
  // Türkçe büyük İ (U+0130) JavaScript'in case-insensitive 'i' bayrağıyla
  // eşleşmez; eşleştirme için İ→I normalizasyonu uygulanır. Çıktı adı
  // SERİ_TANIMLARI'daki sabit etiketten gelir, başlık değiştirilmez.
  const eşleşmeMetni = oyunAdı.replace(/İ/g, 'I');
  const eşleşmeler = [];
  SERİ_TANIMLARI.forEach((seri) => {
    const bulunan = eşleşmeMetni.match(seri.kalıp);
    if (bulunan) eşleşmeler.push({ seri, metin: bulunan[0], konum: bulunan.index });
  });
  // Uzun ve spesifik ad kazanır: "Spider-Man" > "Marvel", "Dying Light" > "God of War".
  eşleşmeler.sort((a, b) => b.metin.length - a.metin.length || a.konum - b.konum);
  const seçilen = eşleşmeler[0];
  const tanım = seçilen?.seri;
  const kuyruk = seçilen ? oyunAdı.slice(seçilen.konum + seçilen.metin.length) : oyunAdı;
  const sıraEşleşmesi = kuyruk.match(/^[\s\-:]*([IVX]+|\d{1,2})\b/i);
  const sıraMetni = sıraEşleşmesi ? sıraEşleşmesi[1] : '';
  const rakam = /^\d{1,2}$/.test(sıraMetni) ? Number(sıraMetni) : 0;
  const roman = ROMAN[sıraMetni.toLocaleUpperCase('tr')] || 0;
  return {
    oyunAdı,
    seriAdı: tanım ? tanım.ad : '',
    yıl: yılÇıkar(oyunAdı),
    sıraNo: rakam || roman || 0,
  };
}

// YouTube yayın tarihi her sıralamanın birincil kaynağıdır; çıkış yılı yalnızca yedek.
export function youtubeTarihi(video) {
  return String(video?.youtubePublishedAt || video?.yayinTarihi || '').slice(0, 19);
}

// yön='yeni' → en son yayınlanan ilk sırada; yön='eski' → ilk yayın ilk sırada.
export function youtubeSırala(videolar = [], yön = 'yeni') {
  const çarpan = yön === 'eski' ? 1 : -1;
  return [...videolar].sort((a, b) => {
    const at = youtubeTarihi(a);
    const bt = youtubeTarihi(b);
    if (at !== bt) return at.localeCompare(bt) * çarpan;
    return String(a.title || '').localeCompare(String(b.title || ''), 'tr');
  });
}

// Bir seriye ait kayıtları ilk oyundan son oyuna doğru sıralar.
// YouTube videolarında gerçek yayın tarihi, başlıktan üretilen yıldan önce gelir.
export function seriyeGöreSırala(videolar = []) {
  const tarih = (video) => {
    const youtube = youtubeTarihi(video).slice(0, 10);
    if (youtube) return youtube;
    const çıkış = String(video.releaseDate || '').slice(0, 10);
    if (çıkış) return çıkış;
    const başlıkYılı = yılÇıkar(video.title);
    return başlıkYılı || '9999';
  };
  const sıra = (video) => Number(video.seriesOrder || 0) || Number(video.sıraNo || 0) || 0;
  return [...videolar].sort((a, b) => {
    const at = tarih(a);
    const bt = tarih(b);
    if (at !== bt) return at.localeCompare(bt);
    const as = sıra(a);
    const bs = sıra(b);
    if (as !== bs) return (as || 9999) - (bs || 9999);
    return String(a.title || '').localeCompare(String(b.title || ''), 'tr');
  });
}
