// Yerel localStorage modeli ile Türkçe Supabase tabloları arasındaki birebir dönüşüm.
// Hiçbir örnek veri üretilmez; boş diziler boş tablo demektir.

import { ADMIN_EMAIL, ADMIN_ROLES, ALL_ROLES, KISISEL_ALANLAR, KISISEL_ONEK, MANAGEABLE_ROLES, REFERANS_SURUM, ROLE_LABELS, STORAGE, VERSION } from '@/lib/constants';
import { videoNormallaştır } from '@/lib/utils';

const ROL_GRUPLARI = {
  kurucu: 'tam-yetki',
  yetkili: 'yonetim',
  moderator: 'yonetim',
  editor: 'icerik',
  notlar: 'icerik',
  yayinci: 'yayin',
  medya: 'medya',
  uye: 'public',
  denetci: 'public',
  banned: 'kisitli',
};

function metin(deger) {
  return String(deger ?? '').trim();
}

function seriKimliği(ad) {
  return `seri:${metin(ad)}`;
}

// Aynı birincil anahtara sahip kayıtlar upsert'te hata verir; ilk kayıt korunur.
function tekille(kayitlar, anahtar) {
  const harita = new Map();
  kayitlar.forEach((kayit) => {
    const deger = String(kayit[anahtar] ?? '');
    if (deger && !harita.has(deger)) harita.set(deger, kayit);
  });
  return [...harita.values()];
}

export function rollerTablosu() {
  return ALL_ROLES.map((rol) => ({
    anahtar: rol,
    etiket: ROLE_LABELS[rol] || rol,
    grup: ROL_GRUPLARI[rol] || 'diger',
    aciklama: ROLE_LABELS[rol] || rol,
    yonetim_erisimi: ADMIN_ROLES.includes(rol),
    atanabilir: MANAGEABLE_ROLES.includes(rol),
  }));
}

export function siteAyarlariTablosu(duzenlemeTakibi = []) {
  const isaretler = (Array.isArray(duzenlemeTakibi) ? duzenlemeTakibi : [])
    .filter((kayit) => kayit?.duzenlendi && metin(kayit?.id))
    .map((kayit) => ({ anahtar: `duzenleme:${metin(kayit.id)}`, deger: '1' }));
  return [
    { anahtar: 'surum', deger: VERSION },
    { anahtar: 'referans_surum', deger: REFERANS_SURUM },
    { anahtar: 'kurucu', deger: ADMIN_EMAIL },
    ...isaretler,
  ];
}

// Kişisel veriler site_ayarlari içinde "kisi:<e-posta>:<alan>" anahtarıyla
// JSON metin olarak tutulur. E-posta her istekte oturumdan gelir; tarayıcı
// başka bir kullanıcının anahtarını yazamaz.
function epostaAnahtari(email) {
  return metin(email).toLocaleLowerCase('tr');
}

export function kisiSatirAnahtari(email, alan) {
  const eposta = epostaAnahtari(email);
  const kod = KISISEL_ALANLAR[alan];
  return eposta && kod ? `${KISISEL_ONEK}${eposta}:${kod}` : '';
}

export function kisiselSatirlar(email, veri = {}) {
  const kaynak = veri && typeof veri === 'object' && !Array.isArray(veri) ? veri : {};
  const eposta = epostaAnahtari(email);
  const satirlar = Object.entries(kaynak).flatMap(([alan, deger]) => {
    const anahtar = kisiSatirAnahtari(email, alan);
    if (!anahtar || deger === undefined || deger === null) return [];
    let yazilacak = deger;
    // Profil fotoğrafı tek kullanıcıya aittir; e-posta haritası gelirse yalnızca
    // oturumun kendi değeri alınır, başka hesabın görseli buluta gönderilmez.
    if (alan === STORAGE.profilFotografi) {
      if (yazilacak && typeof yazilacak === 'object' && !Array.isArray(yazilacak)) {
        yazilacak = yazilacak[eposta];
      }
      if (!yazilacak) return [];
    }
    return [{ anahtar, deger: JSON.stringify(yazilacak) }];
  });
  return tekille(satirlar, 'anahtar');
}

export function kisiselVeri(satirlar, email) {
  const eposta = epostaAnahtari(email);
  const onek = eposta ? `${KISISEL_ONEK}${eposta}:` : '';
  const alanlar = new Map(Object.entries(KISISEL_ALANLAR).map(([alan, kod]) => [kod, alan]));
  const veri = {};
  (Array.isArray(satirlar) ? satirlar : []).forEach((satir) => {
    const anahtar = metin(satir?.anahtar);
    if (!onek || !anahtar.startsWith(onek)) return;
    const alan = alanlar.get(anahtar.slice(onek.length));
    if (!alan) return;
    try {
      veri[alan] = JSON.parse(String(satir.deger ?? ''));
    } catch {
      // Bozuk kayıt yerel veriyi bozmasın; alan atlanır.
    }
  });
  return veri;
}

export function sadeceKisisel(satirlar = []) {
  return (Array.isArray(satirlar) ? satirlar : [])
    .filter((satir) => metin(satir?.anahtar).startsWith(KISISEL_ONEK))
    .map((satir) => ({ anahtar: metin(satir.anahtar), deger: String(satir.deger ?? '') }));
}

// site_ayarlari tam eşitlemede kişisel satırlar kaybolmasın diye birleştirir.
export function kisiselSatirlariBirlestir(mevcut = [], yeniSatirlar = []) {
  return tekille([...sadeceKisisel(mevcut), ...yeniSatirlar], 'anahtar');
}

// Gerçek YouTube listeleri varsa onlar saklanır; yoksa videolardan türetilen
// seri / tür / genel grupları kaynak='Yerel' olarak yazılır. Hiçbiri uydurulmaz.
export function oynatmaListeleriTablosu(videolar, youtubeListeleri = []) {
  const gercek = (Array.isArray(youtubeListeleri) ? youtubeListeleri : [])
    .filter((liste) => metin(liste?.id) && metin(liste?.ad))
    .map((liste) => {
      const videoIds = (Array.isArray(liste.videoIds) ? liste.videoIds : []).map(metin).filter(Boolean);
      return {
        id: metin(liste.id),
        ad: metin(liste.ad),
        tur: 'youtube',
        video_ids: videoIds,
        video_sayisi: Number(liste.videoSayisi || videoIds.length),
        kapak_url: metin(liste.kapak || liste.kapakUrl),
        kaynak: 'YouTube',
        youtube_url: metin(liste.youtubeUrl),
      };
    });
  if (gercek.length) return tekille(gercek, 'id');

  const listeler = new Map();
  const ekle = (tur, ad, video) => {
    const kimlik = `liste:${tur}:${metin(ad).toLocaleLowerCase('tr')}`;
    if (!listeler.has(kimlik)) {
      listeler.set(kimlik, {
        id: kimlik,
        ad: metin(ad),
        tur,
        video_ids: [],
        video_sayisi: 0,
        kapak_url: '',
        kaynak: 'Yerel',
        youtube_url: '',
      });
    }
    const liste = listeler.get(kimlik);
    const videoId = metin(video.id);
    if (videoId && !liste.video_ids.includes(videoId)) {
      liste.video_ids.push(videoId);
      liste.video_sayisi = liste.video_ids.length;
      if (!liste.kapak_url) liste.kapak_url = metin(video.cover);
    }
  };

  videolar.forEach((video) => {
    if (video.seriesName) ekle('seri', video.seriesName, video);
    if (video.genre) ekle('tur', video.genre, video);
    if (!video.seriesName && !video.genre) ekle('genel', 'Genel Oynatma Listesi', video);
  });
  return [...listeler.values()];
}

export function yereldenTablolara(payload = {}) {
  const videolar = Array.isArray(payload.videolar) ? payload.videolar.map(videoNormallaştır) : [];
  const kullanicilar = Array.isArray(payload.kullanicilar) ? payload.kullanicilar : [];
  const etkinlikler = Array.isArray(payload.etkinlikler) ? payload.etkinlikler : [];
  const notlar = Array.isArray(payload.notlar) ? payload.notlar : [];
  const aktiviteler = Array.isArray(payload.aktiviteler) ? payload.aktiviteler : [];
  const bakim = Boolean(payload.bakim);
  const yapilandirma = payload.bakimYapilandirma && typeof payload.bakimYapilandirma === 'object'
    ? payload.bakimYapilandirma
    : {};

  const seriHarita = new Map();
  videolar.filter((video) => video.seriesName).forEach((video) => {
    if (!seriHarita.has(video.seriesName)) {
      seriHarita.set(video.seriesName, {
        id: seriKimliği(video.seriesName),
        ad: video.seriesName,
        aciklama: '',
        kapak_url: video.cover || '',
      });
    }
  });

  return {
    roller: rollerTablosu(),
    videolar: tekille(videolar.map((video) => ({
      id: metin(video.id),
      baslik: metin(video.title),
      durum: metin(video.status) || 'Planlandı',
      tur: metin(video.genre),
      seri_adi: metin(video.seriesName),
      seri_sira: Number(video.seriesOrder || 0),
      sezon_adi: metin(video.sezonAdı),
      sezon_no: Math.max(0, Number(video.sezonNo || 0)),
      seri_elle: Boolean(video.seriElle),
      platformlar: metin(video.platforms),
      kapak_url: metin(video.cover),
      cikis_tarihi: metin(video.releaseDate),
      bolum_sayisi: Number(video.episodes || 0),
      izlenen_bolum: Number(video.watched || 0),
      playlist_url: metin(video.playlistUrl),
      youtube_id: metin(video.youtubeId),
      youtube_url: metin(video.youtubeUrl),
      youtube_yayin_tarihi: metin(video.youtubePublishedAt),
      canli_yayin: Boolean(video.canliYayin),
      kaynak: metin(video.kaynak),
      rawg_id: metin(video.rawgId),
      rawg_slug: metin(video.rawgSlug),
      steam_app_id: metin(video.steamAppId),
      puan: metin(video.score),
      meta_kaynagi: metin(video.metaSource),
      hikaye: metin(video.story),
      karakter_mekan: metin(video.characters),
      aciklama: metin(video.description),
      etiketler: metin(video.tags),
    })), 'id'),
    seriler: [...seriHarita.values()],
    oynatma_listeleri: oynatmaListeleriTablosu(videolar, payload.oynatmaListeleri),
    yayin_takvimi: tekille(etkinlikler.map((etkinlik) => ({
      id: metin(etkinlik.id),
      baslik: metin(etkinlik.title),
      tarih: metin(etkinlik.date),
      saat: metin(etkinlik.time) || '20:00',
      tur: metin(etkinlik.type) || 'Yayın',
      oyun_basligi: metin(etkinlik.gameTitle),
      bolum_no: metin(etkinlik.episodeNumber),
      video_url: metin(etkinlik.videoUrl),
    })), 'id'),
    kullanicilar: tekille(kullanicilar.map((kullanici) => ({
      e_posta: metin(kullanici.email).toLocaleLowerCase('tr'),
      ad: metin(kullanici.displayName),
      sifre: metin(kullanici.password),
      rol: metin(kullanici.role) || 'uye',
    })), 'e_posta'),
    guncelleme_notlari: tekille(notlar.map((not) => ({
      id: metin(not.id),
      surum: metin(not.version),
      durum: metin(not.status) || 'Tamamlandı',
      baslik: metin(not.title),
      ozet: metin(not.summary),
    })), 'id'),
    bakim_ayarlari: [{
      id: 'ana',
      etkin: bakim,
      yuzde: Number(yapilandirma.percent || 0),
      mesaj: metin(yapilandirma.message),
      tahmini_acilis: metin(yapilandirma.eta),
      bitis_tarihi: metin(payload.bitisTarihi),
    }],
    aktiviteler: tekille(aktiviteler.map((kayıt) => ({
      id: metin(kayıt.id),
      olay: metin(kayıt.olay),
      detay: metin(kayıt.detay),
      aktor: metin(kayıt.aktör),
      tarih: metin(kayıt.tarih),
    })), 'id'),
    site_ayarlari: siteAyarlariTablosu(payload.duzenlemeTakibi),
  };
}

export function tablolaraYerel(tablolar = {}) {
  const videolar = Array.isArray(tablolar.videolar) ? tablolar.videolar : [];
  const listeler = Array.isArray(tablolar.oynatma_listeleri) ? tablolar.oynatma_listeleri : [];
  const kullanicilar = Array.isArray(tablolar.kullanicilar) ? tablolar.kullanicilar : [];
  const etkinlikler = Array.isArray(tablolar.yayin_takvimi) ? tablolar.yayin_takvimi : [];
  const notlar = Array.isArray(tablolar.guncelleme_notlari) ? tablolar.guncelleme_notlari : [];
  const aktiviteler = Array.isArray(tablolar.aktiviteler) ? tablolar.aktiviteler : [];
  const bakimAyarlari = Array.isArray(tablolar.bakim_ayarlari) ? tablolar.bakim_ayarlari : [];
  const ayar = bakimAyarlari[0] || {};
  const ayarSatirlari = Array.isArray(tablolar.site_ayarlari) ? tablolar.site_ayarlari : [];
  const duzenlemeTakibi = ayarSatirlari
    .filter((satir) => metin(satir.anahtar).startsWith('duzenleme:'))
    .map((satir) => ({ id: metin(satir.anahtar).slice('duzenleme:'.length), baslik: '', duzenlendi: true }));

  return {
    videolar: videolar.map((satir) => videoNormallaştır({
      id: satir.id,
      title: satir.baslik,
      status: satir.durum,
      genre: satir.tur,
      seriesName: satir.seri_adi,
      seriesOrder: satir.seri_sira,
      sezonAdı: metin(satir.sezon_adi),
      sezonNo: Number(satir.sezon_no || 0),
      seriElle: Boolean(satir.seri_elle),
      platforms: satir.platformlar,
      cover: satir.kapak_url,
      releaseDate: satir.cikis_tarihi,
      episodes: satir.bolum_sayisi,
      watched: satir.izlenen_bolum,
      playlistUrl: satir.playlist_url,
      youtubeId: metin(satir.youtube_id),
      youtubeUrl: metin(satir.youtube_url),
      youtubePublishedAt: metin(satir.youtube_yayin_tarihi),
      canliYayin: Boolean(satir.canli_yayin),
      kaynak: metin(satir.kaynak),
      rawgId: satir.rawg_id,
      rawgSlug: satir.rawg_slug,
      steamAppId: satir.steam_app_id,
      score: satir.puan,
      metaSource: satir.meta_kaynagi,
      story: satir.hikaye,
      characters: satir.karakter_mekan,
      description: satir.aciklama,
      tags: satir.etiketler,
    })),
    kullanicilar: kullanicilar.map((satir) => ({
      email: metin(satir.e_posta),
      displayName: metin(satir.ad),
      password: metin(satir.sifre),
      role: metin(satir.rol) || 'uye',
    })),
    etkinlikler: etkinlikler.map((satir) => ({
      id: metin(satir.id),
      title: metin(satir.baslik),
      date: metin(satir.tarih),
      time: metin(satir.saat) || '20:00',
      type: metin(satir.tur) || 'Yayın',
      gameTitle: metin(satir.oyun_basligi),
      episodeNumber: metin(satir.bolum_no),
      videoUrl: metin(satir.video_url),
    })),
    notlar: notlar.map((satir) => ({
      id: metin(satir.id),
      version: metin(satir.surum),
      status: metin(satir.durum),
      title: metin(satir.baslik),
      summary: metin(satir.ozet),
    })),
    bakim: Boolean(ayar.etkin),
    bakimYapilandirma: {
      enabled: Boolean(ayar.etkin),
      percent: Number(ayar.yuzde || 0),
      message: metin(ayar.mesaj),
      eta: metin(ayar.tahmini_acilis),
    },
    aktiviteler: aktiviteler.map((satir) => ({
      id: metin(satir.id),
      olay: metin(satir.olay),
      detay: metin(satir.detay),
      aktör: metin(satir.aktor),
      tarih: satir.tarih,
    })),
    // Yalnızca gerçek YouTube listeleri yerel listeye geri yazılır. Videolardan
    // türetilen 'Yerel' satırları /koleksiyonlar zaten videolardan üretir.
    oynatmaListeleri: listeler
      .filter((satir) => metin(satir.kaynak) === 'YouTube')
      .map((satir) => ({
        id: metin(satir.id),
        ad: metin(satir.ad),
        videoIds: Array.isArray(satir.video_ids) ? satir.video_ids.map(metin) : [],
        videoSayisi: Number(satir.video_sayisi || 0),
        kapak: metin(satir.kapak_url),
        kapakUrl: metin(satir.kapak_url),
        kaynak: 'YouTube',
        youtubeUrl: metin(satir.youtube_url),
      })),
    duzenlemeTakibi,
  };
}

export const TABLO_ANAHTARLARI = Object.freeze({
  roller: 'anahtar',
  videolar: 'id',
  seriler: 'id',
  oynatma_listeleri: 'id',
  yayin_takvimi: 'id',
  kullanicilar: 'e_posta',
  guncelleme_notlari: 'id',
  bakim_ayarlari: 'id',
  aktiviteler: 'id',
  site_ayarlari: 'anahtar',
});
