'use client';

// Ana uygulama. Tüm public ve yönetim sayfaları tek oturum/veri modeliyle çalışır.
// Aşama 2: arayüz, etkileşim, responsive ve animasyonlar. Veri henüz yereldir.

import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Fragment, useEffect, useMemo, useRef, useState } from 'react';

import { ADMIN_EMAIL, ADMIN_NAV, ADMIN_ROLES, EMPTY_VIDEO_FORM, GENRES, GENRE_EMOJİ, HAZIR_ETIKETLER, KISISEL_ALANLAR, NAV, STATUSES, STATUS_EMOJİ, STORAGE, TEMIZLIK_SURUMU, VERSION, YOUTUBE_KANAL_ID, YOUTUBE_KANAL_URL } from '@/lib/constants';
import { oku, yaz as yazStore } from '@/lib/store';
import { rolEtiketi, yetkiliMi, oturumOluştur, onayYetkili, editorMu } from '@/lib/auth';
import { dosyaİndir, etiketÖnerileriÜret, tarih, tarihGirdi, uid, videoCSV, videoNormallaştır, youtubeGömme } from '@/lib/utils';
import { seriTahmini } from '@/lib/seri';
import { izlemeSırası, kanonikSeriAdı, listedekiVideolar, listeKapağı, listeSerisi, sezonAdıBul, sezonluSeriler, seriAdıBul, seriCakismalari, serileriYouTubeListelerindenDüzelt, videoKapağı, youtubeListeUrl } from '@/lib/youtubeListeler';
import { supabaseApi } from '@/lib/supabase/api';

import TopBar from '@/components/layout/TopBar';
import Badge from '@/components/ui/Badge';
import Pill from '@/components/ui/Pill';
import Hero from '@/components/ui/Hero';
import StatCard from '@/components/ui/StatCard';
import SectionHead from '@/components/ui/SectionHead';
import EmptyState from '@/components/ui/EmptyState';
import SearchForm from '@/components/ui/SearchForm';
import Progress from '@/components/ui/Progress';
import VideoCard from '@/components/site/VideoCard';
import FilterPanel from '@/components/site/FilterPanel';
import PlaylistCard from '@/components/site/PlaylistCard';
import SeriesPanel from '@/components/site/SeriesPanel';
import CalendarGrid from '@/components/site/CalendarGrid';
import AdminShell from '@/components/admin/AdminShell';
import AdminVideoTable from '@/components/admin/AdminVideoTable';
import AdminSeriesManager from '@/components/admin/AdminSeriesManager';
import AdminPlaylistManager from '@/components/admin/AdminPlaylistManager';
import AdminEpisodeTracker from '@/components/admin/AdminEpisodeTracker';
import AdminCalendarManager from '@/components/admin/AdminCalendarManager';
import AdminUpdatesManager from '@/components/admin/AdminUpdatesManager';
import AdminMaintenanceManager from '@/components/admin/AdminMaintenanceManager';
import AdminUsersManager from '@/components/admin/AdminUsersManager';
import AdminDataHealthManager from '@/components/admin/AdminDataHealthManager';
import AdminGeriYukleme from '@/components/admin/AdminGeriYukleme';
import AdminTekrarTespiti from '@/components/admin/AdminTekrarTespiti';
import AdminRawgToplu from '@/components/admin/AdminRawgToplu';
import AdminApiSagligi from '@/components/admin/AdminApiSagligi';
import AdminDegisiklikGecmisi from '@/components/admin/AdminDegisiklikGecmisi';
import AdminRoleGuideManager from '@/components/admin/AdminRoleGuideManager';
import AdminSupabaseManager from '@/components/admin/AdminSupabaseManager';
import AdminDuzenlemeTakibi from '@/components/admin/AdminDuzenlemeTakibi';
import AdminSeriCakisma from '@/components/admin/AdminSeriCakisma';
import AdminIcerikOnerileri from '@/components/admin/AdminIcerikOnerileri';
import AdminIstatistikler from '@/components/admin/AdminIstatistikler';
import AdminRawgKarsilastirma from '@/components/admin/AdminRawgKarsilastirma';
import AdminHaftalikOzet from '@/components/admin/AdminHaftalikOzet';
import IzlemeListesi from '@/components/site/IzlemeListesi';
import VideoNotlari from '@/components/site/VideoNotlari';
import SeriZamanCizelgesi from '@/components/site/SeriZamanCizelgesi';
import DevamEtPaneli from '@/components/site/DevamEtPaneli';
import AciklamaTaslagi from '@/components/site/AciklamaTaslagi';
import ProfilKarti from '@/components/site/ProfilKarti';
import NotDefteri from '@/components/site/NotDefteri';
import IzlemeIstatistikleri from '@/components/site/IzlemeIstatistikleri';
import SonrakiBolumKuyrugu from '@/components/site/SonrakiBolumKuyrugu';
import AdminYoutubeYeni from '@/components/admin/AdminYoutubeYeni';
import AdminOnayMerkezi from '@/components/admin/AdminOnayMerkezi';

// Kullanıcının gördüğü "bugün" yerel tarihtir; UTC günü baz alan kota bayrağı yanlışlıkla ertesi güne taşınmasın.
function yerelGun(tarih = new Date()) {
  const yıl = tarih.getFullYear();
  const ay = String(tarih.getMonth() + 1).padStart(2, '0');
  const gün = String(tarih.getDate()).padStart(2, '0');
  return `${yıl}-${ay}-${gün}`;
}

// Gerçek oynatıcı saniyesini not/özet etiketine çevirir; tahmini süre üretmez.
function saniyeEtiketi(girdi) {
  const toplam = Math.max(0, Math.floor(Number(girdi) || 0));
  const saat = Math.floor(toplam / 3600);
  const dakika = Math.floor((toplam % 3600) / 60);
  const saniye = toplam % 60;
  const iki = (değer) => String(değer).padStart(2, '0');
  return saat ? `${iki(saat)}:${iki(dakika)}:${iki(saniye)}` : `${iki(dakika)}:${iki(saniye)}`;
}

// Arşiv filtre + sıralama mantığı. Filtre tıklamasında sonucu önceden bilmek için bileşen dışında tutulur.
function videolarıFiltrele(videolar, params, oynatmaListeleri = []) {
  const arama = (params.get('q') || '').toLocaleLowerCase('tr');
  const durum = params.get('status') || '';
  const tür = params.get('genre') || '';
  const seri = params.get('series') || '';
  const listeKimliği = params.get('playlist') || '';
  // Menüdeki “Videolar” doğrudan son yayınları açar; 9 sıralama seçeneği aynen korunur.
  const sıralama = params.get('sort') || 'newest';
  // Gerçek YouTube listesindeki video kimlikleri yerel kaydın youtubeId alanıyla eşleşir.
  const liste = listeKimliği ? oynatmaListeleri.find((kayıt) => kayıt.id === listeKimliği) : null;
  const izinliKimlikler = liste ? new Set((liste.videoIds || []).map(String)) : null;
  const satırlar = videolar.filter((video) => {
    if (durum && video.status !== durum) return false;
    if (tür && video.genre !== tür) return false;
    if (seri && video.seriesName !== seri) return false;
    if (izinliKimlikler && !izinliKimlikler.has(String(video.youtubeId || '')) && !izinliKimlikler.has(String(video.id || ''))) return false;
    if (!arama) return true;
    return [video.title, video.genre, video.seriesName, video.tags, video.description]
      .join(' ').toLocaleLowerCase('tr').includes(arama);
  });
  const az = (a, b) => (a.title || '').localeCompare(b.title || '', 'tr');
  const rakamlaBaşlayan = (video) => /^\s*\d/.test(video.title || '');
  const akıllıPuan = (video) => ['Devam Eden', 'Yakında', 'Planlandı', 'Ara Verildi', 'Tamamlanan'].indexOf(video.status);
  // YouTube canlı yayınlar ve videolar aynı gerçek yayın tarihiyle sıralanır.
  // Tarihi olmayan eski kayıtlar en sona, yeni sıralamada en başa itilir.
  const ytTarih = (video) => String(video?.youtubePublishedAt || video?.releaseDate || '').slice(0, 10);
  const eskiTarih = (video) => ytTarih(video) || '9999-12-31';
  const yeniTarih = (video) => ytTarih(video) || '0000-00-00';
  const canlıÖnce = (a, b) => Number(Boolean(b.canliYayin)) - Number(Boolean(a.canliYayin));
  if (sıralama === 'za') satırlar.sort((a, b) => -az(a, b));
  else if (sıralama === 'numeric') satırlar.sort((a, b) => Number(rakamlaBaşlayan(b)) - Number(rakamlaBaşlayan(a)) || az(a, b));
  else if (sıralama === 'series') satırlar.sort((a, b) => (a.seriesName || 'zzz').localeCompare(b.seriesName || 'zzz', 'tr') || az(a, b));
  else if (sıralama === 'status') satırlar.sort((a, b) => STATUSES.indexOf(a.status) - STATUSES.indexOf(b.status) || az(a, b));
  else if (sıralama === 'old') satırlar.sort((a, b) => eskiTarih(a).localeCompare(eskiTarih(b)) || canlıÖnce(a, b) || az(a, b));
  else if (sıralama === 'newest') satırlar.sort((a, b) => canlıÖnce(a, b) || yeniTarih(b).localeCompare(yeniTarih(a)) || az(a, b));
  else if (sıralama === 'new') satırlar.sort((a, b) => yeniTarih(b).localeCompare(yeniTarih(a)) || az(a, b));
  else if (sıralama === 'akilli') satırlar.sort((a, b) => akıllıPuan(a) - akıllıPuan(b) || az(a, b));
  else satırlar.sort(az);
  return satırlar;
}

// Seri merkezi: durum kovası, seri araması ve yedi sıralama modu gerçek video kayıtlarından türetilir.
function seriKovası(videolar) {
  const durumlar = videolar.map((video) => video.status);
  if (durumlar.includes('Devam Eden')) return 'Devam Eden';
  if (durumlar.some((durum) => ['Yakında', 'Planlandı', 'Ara Verildi'].includes(durum))) return 'Yakında';
  if (durumlar.every((durum) => durum === 'Tamamlanan')) return 'Tamamlanan';
  return 'Diğer';
}

function serileriSırala(videolar, params, youtubeListeleri = []) {
  const sıralama = params.get('sort') || 'az';
  const arama = (params.get('q') || '').toLocaleLowerCase('tr');
  const harita = new Map();
  videolar.filter((video) => video.seriesName).forEach((video) => {
    const ad = String(video.seriesName).trim();
    if (!ad) return;
    if (!harita.has(ad)) harita.set(ad, []);
    harita.get(ad).push(video);
  });
  const gruplar = [...harita.entries()].map(([ad, satırlar]) => [ad, satırlar, {}]);
  // Kanal videoları dizi/sezon mantığıyla gruplanır: Uncharted, Call of Duty,
  // Assassin's Creed gibi franchise'lar sezonlara, sezonlar videolara ayrılır.
  // Oynatma listeleri yalnızca gerçek sezon adı için kullanılır; liste kartları ayrıdır.
  sezonluSeriler(videolar, youtubeListeleri).forEach((grup) => {
    const mevcut = gruplar.find(([ad]) => ad === grup.ad);
    const meta = { sezonlar: grup.sezonlar };
    if (mevcut) mevcut[2] = { ...mevcut[2], ...meta };
    else gruplar.push([grup.ad, grup.videolar, meta]);
  });
  const az = (a, b) => a[0].localeCompare(b[0], 'tr');
  const rakamla = (grup) => /^\s*\d/.test(grup[0]);
  const kovaPuanı = (grup) => ['Devam Eden', 'Yakında', 'Tamamlanan', 'Diğer'].indexOf(seriKovası(grup[1]));
  const çıkış = (grup) => grup[1].reduce((son, video) => (video.releaseDate || '') > son ? video.releaseDate : son, '');
  // "Seri sırasına göre": franchise'leri sezon/oyun sırasına, sonra ilk gerçek
  // yayın tarihine göre dizer. Alfabetik ad yalnızca eşitlik bozucudur.
  const sezonSırası = (grup) => (grup[2]?.sezonlar || []).reduce(
    (son, sezon) => Math.min(son, Number(sezon?.sıra) || 9999), 9999,
  );
  const ilkYayın = (grup) => {
    const sezonTarihleri = (grup[2]?.sezonlar || [])
      .map((sezon) => String(sezon?.ilkTarih || '').slice(0, 10))
      .filter(Boolean)
      .sort();
    if (sezonTarihleri.length) return sezonTarihleri[0];
    return grup[1].reduce((son, video) => {
      const tarih = String(video.releaseDate || video.youtubePublishedAt || '').slice(0, 10);
      return tarih && (!son || tarih < son) ? tarih : son;
    }, '') || '9999-12-31';
  };
  if (sıralama === 'za') gruplar.sort((a, b) => -az(a, b));
  else if (sıralama === 'numeric') gruplar.sort((a, b) => Number(rakamla(b)) - Number(rakamla(a)) || az(a, b));
  else if (sıralama === 'series') gruplar.sort((a, b) => sezonSırası(a) - sezonSırası(b) || ilkYayın(a).localeCompare(ilkYayın(b)) || az(a, b));
  else if (sıralama === 'new') gruplar.sort((a, b) => çıkış(b).localeCompare(çıkış(a)) || az(a, b));
  else if (sıralama === 'akilli' || sıralama === 'status') gruplar.sort((a, b) => kovaPuanı(a) - kovaPuanı(b) || az(a, b));
  else gruplar.sort(az);
  return arama ? gruplar.filter(([ad]) => ad.toLocaleLowerCase('tr').includes(arama)) : gruplar;
}

// Önce kanalın gerçek YouTube listeleri kullanılır; hiç çekilmediyse yerel grupların
// türetilmiş görünümü gösterilir. Hiçbir örnek liste üretilmez. Yönetimdeki silme/düzenleme
// yalnızca yerel görünümü etkiler; YouTube'daki liste değiştirilmez.
function oynatmaListeleriniTüret(videolar = [], youtubeListeleri = [], görünüm = {}) {
  const gizli = new Set((Array.isArray(görünüm?.gizli) ? görünüm.gizli : []).map(String));
  const adlar = görünüm?.adlar && typeof görünüm.adlar === 'object' ? görünüm.adlar : {};
  const gercek = (Array.isArray(youtubeListeleri) ? youtubeListeleri : [])
    .filter((liste) => !gizli.has(String(liste?.id || '')))
    .map((liste) => {
      const kayıtlar = listedekiVideolar(liste, videolar);
      const id = String(liste?.id || '');
      const kaynak = String(liste?.kaynak || 'YouTube') === 'Yerel' ? 'Yerel' : 'YouTube';
      return {
        id,
        ad: String(adlar[id] || liste?.ad || '').trim(),
        videolar: kayıtlar,
        videoIds: (Array.isArray(liste?.videoIds) ? liste.videoIds : []).map(String),
        kapak: listeKapağı(liste, videolar),
        videoSayisi: Number(liste?.videoSayisi || kayıtlar.length),
        youtubeUrl: kaynak === 'YouTube' ? youtubeListeUrl(id) : '',
        seri: Boolean(listeSerisi(liste?.ad)),
        seriAdı: seriAdıBul(liste?.ad),
        kaynak,
      };
    })
    .filter((liste) => liste.id && liste.ad);
  // Yönetimde sürükle-bırak ile kaydedilen sıra korunur; listeler alfabetik yeniden dizilmez.
  if (gercek.length) return gercek;

  const harita = new Map();
  (Array.isArray(videolar) ? videolar : []).forEach((video) => {
    const anahtar = video.seriesName || video.genre || 'Genel Oynatma Listesi';
    if (!harita.has(anahtar)) harita.set(anahtar, []);
    harita.get(anahtar).push(video);
  });
  return [...harita.entries()]
    .filter(([ad]) => !gizli.has(ad))
    .map(([ad, satırlar]) => ({
      id: ad,
      ad: String(adlar[ad] || ad),
      videolar: satırlar,
      videoIds: satırlar.map((video) => String(video.youtubeId || video.id || '')).filter(Boolean),
      kapak: satırlar.map(videoKapağı).find(Boolean) || '',
      videoSayisi: satırlar.length,
      youtubeUrl: '',
      seri: Boolean(listeSerisi(ad)),
      seriAdı: seriAdıBul(ad),
      kaynak: 'Yerel',
    })).sort((a, b) => a.ad.localeCompare(b.ad, 'tr'));
}

export default function SiteApp() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryKey = searchParams.toString();

  const [videolar, setVideolar] = useState([]);
  const [oturum, setOturum] = useState(null);
  const [kullanicilar, setKullanicilar] = useState([]);
  const [etkinlikler, setEtkinlikler] = useState([]);
  const [notlar, setNotlar] = useState([]);
  const [aktiviteler, setAktiviteler] = useState([]);
  const [bakim, setBakim] = useState(false);
  const [bakımSürümü, setBakımSürümü] = useState(0);
  const [şimdi, setŞimdi] = useState(null);
  const [bildirim, setBildirim] = useState('');
  const [girisFormu, setGirisFormu] = useState({ email: '', password: '', hatirla: false });
  const [kayitFormu, setKayitFormu] = useState({ displayName: '', email: '', password: '', role: 'uye' });
  const [girisHata, setGirisHata] = useState('');
  const [kayitHata, setKayitHata] = useState('');
  const [sifreGoster, setSifreGoster] = useState(false);
  const [videoTaslak, setVideoTaslak] = useState({ ...EMPTY_VIDEO_FORM });
  const [aktifIzlemeId, setAktifIzlemeId] = useState('');
  // Tiyatro modunda hız komutu yalnızca gerçek oynatıcı hazır olduğunda gönderilir.
  const [oynaticiHazir, setOynaticiHazir] = useState(false);
  const [dışApiDurum, setDışApiDurum] = useState('');
  const [bölümÖnerileri, setBölümÖnerileri] = useState([]);
  const [youtubeDurum, setYoutubeDurum] = useState({ gun: '', istek: 0, kotaDolu: false });
  const [youtubeYeni, setYoutubeYeni] = useState(null);
  const [youtubeYeniDurum, setYoutubeYeniDurum] = useState('');
  const [düzenleme, setDüzenleme] = useState({ kanal: null, videolar: [], sonCekim: '' });
  const [youtubeListeleri, setYoutubeListeleri] = useState([]);
  const [listeGörünümü, setListeGörünümü] = useState({ gizli: [], adlar: {} });
  // Liste kapakları sunucuda doğrulanır; tarayıcı yalnızca gerçekten var olan
  // görseli yükler. Böylece YouTube'un 404 placeholder'ı konsol hatası olmaz.
  const [kapakÇözümleri, setKapakÇözümleri] = useState({});
  const [listeDurum, setListeDurum] = useState('');
  const [seriKararlari, setSeriKararlari] = useState({});
  const [bildirimIzni, setBildirimIzni] = useState(false);
  const [oneriler, setOneriler] = useState([]);
  const [kanalVideolar, setKanalVideolar] = useState([]);
  const [kanalDurum, setKanalDurum] = useState('');
  const [komutAcik, setKomutAcik] = useState(false);
  const [komutArama, setKomutArama] = useState('');
  const [komutSonuc, setKomutSonuc] = useState(null);
  const [komutIndis, setKomutIndis] = useState(0);
  const [favoriler, setFavoriler] = useState([]);
  const [izlemeListesi, setIzlemeListesi] = useState([]);
  const [videoNotlari, setVideoNotlari] = useState([]);
  const [aramaProfilleri, setAramaProfilleri] = useState([]);
  const [oynaticiZaman, setOynaticiZaman] = useState(0);
  const [izlemeKonumlari, setIzlemeKonumlari] = useState({});
  const [profilFotograflari, setProfilFotograflari] = useState({});
  const [degisiklikGecmisi, setDegisiklikGecmisi] = useState([]);
  const [videoSureleri, setVideoSureleri] = useState({});
  const [izlemeOzeti, setIzlemeOzeti] = useState(null);
  const [oturumSaniye, setOturumSaniye] = useState(0);
  const konumRef = useRef({});
  const sonKonumKaydi = useRef({ videoId: '', saniye: 0 });
  const oturumRef = useRef({ videoId: '', sonZaman: 0, saniye: 0, sonDurum: -1 });
  const izlemeKimligiRef = useRef('');
  const devamKomutuRef = useRef('');
  const kisiselHidrasyonRef = useRef(false);
  const kisiselHidrasyonIcin = useRef('');
  const kisiselHataRef = useRef('');

  // Favoriler ve izleme listesi giriş yapmış kullanıcıya bağlıdır. Misafir
  // oturumunda eski anahtarlar korunur; ilk girişte mevcut liste kullanıcıya
  // taşınır ve sonraki yazımlar yalnızca o e-postanın anahtarına yapılır.
  function kisiAnahtari(anahtar) {
    const eposta = String(oturum?.email || '').trim().toLocaleLowerCase('tr');
    return eposta ? `${anahtar}:${eposta}` : anahtar;
  }
  function kisiListesiOku(anahtar) {
    const kisiyeOzel = kisiAnahtari(anahtar);
    const kayitli = oku(kisiyeOzel, null);
    if (Array.isArray(kayitli)) return kayitli.map(String);
    const eski = oku(anahtar, []);
    const değer = (Array.isArray(eski) ? eski : []).map(String);
    if (!değer.length || kisiyeOzel === anahtar) return değer;
    // Eski global liste yalnızca ilk girişte taşınır; sonraki hesaplar boş başlar.
    const eposta = String(oturum?.email || '').trim().toLocaleLowerCase('tr');
    const tasima = String(oku(STORAGE.listeTasima, '') || '').trim().toLocaleLowerCase('tr');
    if (tasima && tasima !== eposta) return [];
    const yazımlar = tasima ? [[kisiyeOzel, değer]] : [[kisiyeOzel, değer], [STORAGE.listeTasima, eposta]];
    if (!cokluKaydet(yazımlar)) return [];
    return değer;
  }

  // Oturum mount sonrası okunduğu için listeleri e-posta değişiminde yeniden oku.
  // Bu efekt ilk girişte global listeyi kullanıcıya taşır; sonraki yazımlar zaten özel anahtara gider.
  useEffect(() => {
    setFavoriler(kisiListesiOku(STORAGE.favoriler));
    setIzlemeListesi(kisiListesiOku(STORAGE.izlemeListesi));
  }, [oturum?.email]);

  // Giriş sonrası kişisel verileri Supabase'den bir kez geri yükle. Yerel veri
  // varsa korunur; boşsa (tek seferlik temizlik sonrası gibi) bulut verisi yazılır.
  useEffect(() => {
    const eposta = String(oturum?.email || '').trim().toLocaleLowerCase('tr');
    if (!eposta || kisiselHidrasyonIcin.current === eposta) return;
    kisiselHidrasyonIcin.current = eposta;
    let iptal = false;
    void (async () => {
      try {
        const sonuç = await supabaseApi('kisisel');
        if (iptal || !sonuç?.veri || typeof sonuç.veri !== 'object') return;
        kisiselHidrasyonRef.current = true;
        try {
          Object.entries(sonuç.veri).forEach(([alan, değer]) => {
            if (değer === undefined || değer === null) return;
            const anahtar = (alan === STORAGE.favoriler || alan === STORAGE.izlemeListesi)
              ? `${alan}:${eposta}` : alan;
            const mevcut = oku(anahtar, undefined);
            // İzleme konumu cihazlar arasında en yeni gerçek kayıtla birleştirilir.
            // Bulut boşsa yerel korunur; aynı video için daha yeni tarih kazanır.
            if (alan === STORAGE.izlemeKonumu) {
              const bulut = değer && typeof değer === 'object' && !Array.isArray(değer) ? değer : {};
              const yerel = mevcut && typeof mevcut === 'object' && !Array.isArray(mevcut) ? mevcut : {};
              const birleşik = { ...bulut };
              Object.entries(yerel).forEach(([videoId, kayıt]) => {
                const eski = birleşik[videoId];
                const eskiZaman = Date.parse(eski?.tarih || '') || 0;
                const yeniZaman = Date.parse(kayıt?.tarih || '') || 0;
                if (!eski || yeniZaman >= eskiZaman) birleşik[videoId] = kayıt;
              });
              if (yazStore(anahtar, birleşik)) {
                konumRef.current = birleşik;
                setIzlemeKonumlari(birleşik);
              }
              return;
            }
            const boş = mevcut === undefined || mevcut === null
              || (Array.isArray(mevcut) && mevcut.length === 0)
              || (mevcut && typeof mevcut === 'object' && !Array.isArray(mevcut) && Object.keys(mevcut).length === 0);
            if (!boş) return;
            let sonraki = değer;
            if (alan === STORAGE.profilFotografi) {
              const map = mevcut && typeof mevcut === 'object' && !Array.isArray(mevcut) ? mevcut : {};
              const bulut = typeof değer === 'string'
                ? { [eposta]: değer }
                : (değer && typeof değer === 'object' ? değer : {});
              sonraki = { ...map, ...bulut };
            }
            if (!yazStore(anahtar, sonraki)) return;
            if (alan === STORAGE.favoriler) setFavoriler(Array.isArray(sonraki) ? sonraki.map(String) : []);
            else if (alan === STORAGE.izlemeListesi) setIzlemeListesi(Array.isArray(sonraki) ? sonraki.map(String) : []);
            else if (alan === STORAGE.videoNotlari) setVideoNotlari(Array.isArray(sonraki) ? sonraki : []);
            else if (alan === STORAGE.aramaProfilleri) setAramaProfilleri(Array.isArray(sonraki) ? sonraki : []);
            else if (alan === STORAGE.oneriler) setOneriler(Array.isArray(sonraki) ? sonraki : []);
            else if (alan === STORAGE.degisiklikGecmisi) setDegisiklikGecmisi(Array.isArray(sonraki) ? sonraki : []);
            else if (alan === STORAGE.profilFotografi) setProfilFotograflari(sonraki);
            else if (alan === STORAGE.bildirimTercihi) setBildirimIzni(Boolean(sonraki));
            else if (alan === STORAGE.oynatmaListeleriGorunumu) {
              setListeGörünümü({
                gizli: Array.isArray(sonraki?.gizli) ? sonraki.gizli.map(String) : [],
                adlar: sonraki?.adlar && typeof sonraki.adlar === 'object' ? sonraki.adlar : {},
              });
            } else if (alan === STORAGE.seriCakismalari) setSeriKararlari(sonraki && typeof sonraki === 'object' ? sonraki : {});
            else if (alan === STORAGE.youtubeDurum) setYoutubeDurum(sonraki && typeof sonraki === 'object' ? sonraki : { gun: '', istek: 0, kotaDolu: false });
          });
        } finally {
          kisiselHidrasyonRef.current = false;
        }
      } catch {
        // Supabase erişilemezse yerel veriyle devam edilir.
      }
    })();
    return () => { iptal = true; };
  }, [oturum?.email]);

  useEffect(() => {
    // Canlıya geçişten sonra eski tarayıcılarda kalan hyo_* içerikleri bir kez temizlenir.
    // Oturum korunur; böylece kurucu yeniden giriş yapmak zorunda kalmaz.
    try {
      const bayrak = window.localStorage.getItem(STORAGE.temizlikBayragi);
      if (bayrak !== TEMIZLIK_SURUMU) {
        Object.keys(window.localStorage)
          .filter((anahtar) => anahtar.startsWith('hyo_')
            && anahtar !== STORAGE.session
            && anahtar !== STORAGE.temizlikBayragi)
          .forEach((anahtar) => window.localStorage.removeItem(anahtar));
        window.localStorage.setItem(STORAGE.temizlikBayragi, TEMIZLIK_SURUMU);
      }
    } catch { /* depolama kapalıysa yerel veri zaten okunamıyor */ }
    const kayıtlar = oku(STORAGE.videos, []);
    const listeler = oku(STORAGE.oynatmaListeleri, []);
    const kararlar = oku(STORAGE.seriCakismalari, {});
    // Easter Egg gibi çapraz referanslar artık ana oyun sanılmıyor. Düzeltme
    // her açılışta yerel kayıtlardan yeniden hesaplanır; "tamamlandı" işareti
    // localStorage'a yazılmaz. Elle düzeltilen (seriElle) kayıtlar korunur.
    // Eski sürümlerden kalan bayrak varsa açılışta tek seferde temizlenir.
    try { window.localStorage.removeItem(STORAGE.seriDuzeltme); } catch { /* depolama kapalıysa anahtar zaten yok */ }
    const düzeltilen = serileriYouTubeListelerindenDüzelt(kayıtlar, listeler, { kararlar });
    const değişti = düzeltilen.some((video, indis) => video.seriesName !== kayıtlar[indis]?.seriesName);
    // Yazım başarısızsa eski kayıtlar korunur; sonuç state'e güvenli yansır.
    setVideolar(değişti && !yaz(STORAGE.videos, düzeltilen) ? kayıtlar : düzeltilen);
    setOturum(oturumuOku());
    setKullanicilar(oku(STORAGE.users, []));
    setEtkinlikler(oku(STORAGE.events, []));
    setNotlar(oku(STORAGE.notes, []));
    setAktiviteler(oku(STORAGE.activity, []));
    setDüzenleme(oku(STORAGE.duzenlemeTakibi, { kanal: null, videolar: [], sonCekim: '' }));
    setYoutubeListeleri(listeler);
    const listeGörünümüKaydı = oku(STORAGE.oynatmaListeleriGorunumu, { gizli: [], adlar: {} });
    setListeGörünümü({
      gizli: Array.isArray(listeGörünümüKaydı?.gizli) ? listeGörünümüKaydı.gizli.map(String) : [],
      adlar: listeGörünümüKaydı?.adlar && typeof listeGörünümüKaydı.adlar === 'object' ? listeGörünümüKaydı.adlar : {},
    });
    setSeriKararlari(kararlar);
    setBildirimIzni(Boolean(oku(STORAGE.bildirimTercihi, false)));
    setOneriler(oku(STORAGE.oneriler, []));
    setFavoriler(kisiListesiOku(STORAGE.favoriler));
    setIzlemeListesi(kisiListesiOku(STORAGE.izlemeListesi));
    setVideoNotlari(oku(STORAGE.videoNotlari, []));
    setAramaProfilleri(oku(STORAGE.aramaProfilleri, []));
    const fotoğraflar = oku(STORAGE.profilFotografi, {});
    setProfilFotograflari(fotoğraflar && typeof fotoğraflar === 'object' && !Array.isArray(fotoğraflar) ? fotoğraflar : {});
    const hamGecmis = oku(STORAGE.degisiklikGecmisi, []);
    const temizGecmis = gecmisTemizle(hamGecmis);
    // Eski sürümlerin şişirdiği anlık görüntüler ilk açılışta temizlenir;
    // böylece depolama kotası YouTube çekimini engellemez.
    if (temizGecmis.length !== (Array.isArray(hamGecmis) ? hamGecmis.length : 0)) {
      yazStore(STORAGE.degisiklikGecmisi, temizGecmis);
    }
    setDegisiklikGecmisi(temizGecmis);
    const konumlar = oku(STORAGE.izlemeKonumu, {});
    konumRef.current = konumlar && typeof konumlar === 'object' && !Array.isArray(konumlar) ? konumlar : {};
    setIzlemeKonumlari(konumRef.current);
    setBakim(Boolean(oku(STORAGE.maintenance, false)));
    setGirisHata('');
    setKayitHata('');
    setSifreGoster(false);
  }, [pathname]);

  // YouTube istek sayısı ve kota durumu gerçek çağrılardan üretilir; tarayıcıda saklanır.
  useEffect(() => {
    const bugün = yerelGun();
    const kayıt = oku(STORAGE.youtubeDurum, { gun: '', istek: 0, kotaDolu: false });
    // Eski günün "kota doldu" bayrağı kalıcı olarak butonu kilitlemesin.
    setYoutubeDurum(kayıt?.gun === bugün
      ? { gun: bugün, istek: Number(kayıt.istek || 0), kotaDolu: Boolean(kayıt.kotaDolu) }
      : { gun: bugün, istek: 0, kotaDolu: false });
    // Yeni içerikler yalnızca bellekte tutulur; yeni bir kalıcı anahtar eklenmez.
  }, []);

  // Ctrl+K / Cmd+K global arama paleti; Escape ile kapanır.
  useEffect(() => {
    function tusDinle(olay) {
      if ((olay.ctrlKey || olay.metaKey) && String(olay.key).toLowerCase() === 'k') {
        olay.preventDefault();
        setKomutAcik((acik) => !acik);
        setKomutArama('');
        setKomutSonuc(null);
        setKomutIndis(0);
      } else if (olay.key === 'Escape') {
        setKomutAcik(false);
      }
    }
    window.addEventListener('keydown', tusDinle);
    return () => window.removeEventListener('keydown', tusDinle);
  }, []);

  // Yayın takvimindeki canlı saat her saniye yenilenir; sunucu çıktısı sabit kalır.
  useEffect(() => {
    setŞimdi(new Date());
    const zamanlayıcı = setInterval(() => setŞimdi(new Date()), 1000);
    return () => clearInterval(zamanlayıcı);
  }, []);

  useEffect(() => {
    if (!bildirim) return undefined;
    const zamanlayıcı = setTimeout(() => setBildirim(''), 3200);
    return () => clearTimeout(zamanlayıcı);
  }, [bildirim]);

  // Yalnızca kullanıcı izin verdiyse gerçek takvim kayıtları için 15 dakika önce
  // masaüstü hatırlatması kurulur. Etkinlik silinince zamanlayıcı kaldırılır.
  useEffect(() => {
    if (!bildirimIzni || typeof window === 'undefined' || !('Notification' in window)) return undefined;
    if (Notification.permission !== 'granted') return undefined;
    const şimdiZaman = Date.now();
    const zamanlayıcılar = etkinlikler.map((etkinlik) => {
      const başlangıç = new Date(`${String(etkinlik.date || '').slice(0, 10)}T${String(etkinlik.time || '20:00')}:00`).getTime();
      const hedef = başlangıç - 15 * 60 * 1000;
      const gecikme = hedef - şimdiZaman;
      if (!Number.isFinite(gecikme) || gecikme <= 0 || gecikme > 2147483647) return null;
      return setTimeout(() => {
        const oyun = String(etkinlik.gameTitle || '').trim();
        const ad = oyun
          ? `${oyun}${etkinlik.episodeNumber ? ` • ${etkinlik.episodeNumber}` : ''}`
          : String(etkinlik.title || etkinlik.type || 'Yayın');
        try {
          new Notification('⏰ Yayın hatırlatması', {
            body: `${ad} • ${etkinlik.date} ${etkinlik.time || '20:00'}`,
            tag: `hyo-yayin-${etkinlik.id || etkinlik.date}`,
          });
        } catch {
          // İzin sonradan kaldırılmış olabilir; sayfa akışı etkilenmez.
        }
      }, gecikme);
    }).filter(Boolean);
    return () => zamanlayıcılar.forEach((zamanlayıcı) => clearTimeout(zamanlayıcı));
  }, [bildirimIzni, etkinlikler]);

  // /izle içinde sonraki/bölüm seçimi aynı gömülü oynatıcıda kalır; URL değişimi
  // sayfa yenilemesi değil, client-side replace ile yapılır.
  useEffect(() => {
    if (!pathname.startsWith('/izle')) return;
    const kimlik = new URLSearchParams(queryKey).get('id') || '';
    if (izlemeKimligiRef.current !== kimlik) {
      izlemeKimligiRef.current = kimlik;
      setIzlemeOzeti(null);
      setOturumSaniye(0);
      oturumRef.current = { videoId: '', sonZaman: 0, saniye: 0, sonDurum: -1 };
    }
    setAktifIzlemeId(kimlik);
  }, [pathname, queryKey]);

  // YouTube gömülü oynatıcı hazır olduğunu bildirir; hız kontrolü gerçek iframe'e
  // postMessage ile gönderilir. Gerçek currentTime hem konum kaydı hem oturum
  // özeti için kullanılır; video bitişi yalnızca oynatıcının durumundan gelir.
  useEffect(() => {
    if (!pathname.startsWith('/izle')) return undefined;
    function oynaticiMesaji(olay) {
      if (olay.origin !== 'https://www.youtube.com') return;
      let veri;
      try {
        veri = typeof olay.data === 'string' ? JSON.parse(olay.data) : olay.data;
      } catch {
        return;
      }
      if (veri?.event === 'onReady' || veri?.event === 'infoDelivery') setOynaticiHazir(true);
      const videoId = new URLSearchParams(window.location.search).get('id') || '';
      if (veri?.event === 'infoDelivery') {
        const zaman = Number(veri?.info?.currentTime);
        if (Number.isFinite(zaman) && zaman >= 0) {
          setOynaticiZaman(zaman);
          // Yalnızca gerçek video kimliği ve 5 saniyelik değişimde yerel konum yazılır.
          const önceki = sonKonumKaydi.current;
          if (videoId && (önceki.videoId !== videoId || Math.abs(zaman - önceki.saniye) >= 5)) {
            sonKonumKaydi.current = { videoId, saniye: Math.floor(zaman) };
            const sonraki = {
              ...konumRef.current,
              [videoId]: { saniye: Math.floor(zaman), tarih: new Date().toISOString() },
            };
            if (yaz(STORAGE.izlemeKonumu, sonraki)) {
              konumRef.current = sonraki;
              setIzlemeKonumlari(sonraki);
            }
          }
          // Süre, yalnızca oynatıcı gerçekten ilerlediğinde toplanır; atlamalar sayılmaz.
          const oturum = oturumRef.current;
          if (oturum.videoId !== videoId) {
            oturum.videoId = videoId;
            oturum.sonZaman = zaman;
            oturum.saniye = 0;
          } else {
            const fark = zaman - oturum.sonZaman;
            if (fark > 0 && fark < 5) oturum.saniye += fark;
            oturum.sonZaman = zaman;
          }
          setOturumSaniye(Math.floor(oturum.saniye));
        }
      }
      if (veri?.event === 'infoDelivery' || veri?.event === 'onStateChange') {
        const hamDurum = veri?.event === 'onStateChange' ? veri?.info : veri?.info?.playerState;
        const durum = Number(hamDurum);
        if (Number.isFinite(durum) && durum >= -1 && durum <= 3 && videoId) {
          const oturum = oturumRef.current;
          const önceDurum = oturum.sonDurum;
          oturum.sonDurum = durum;
          // 1 = oynatılıyor, 0 = bitti. Yalnızca gerçek oynatıcı bitişinde özet açılır.
          if (önceDurum === 1 && durum === 0) {
            setIzlemeOzeti({
              videoId,
              saniye: Math.floor(oturum.sonZaman || konumRef.current[videoId]?.saniye || 0),
              oturumSaniye: Math.floor(oturum.saniye),
              tarih: new Date().toISOString(),
            });
          }
        }
      }
    }
    window.addEventListener('message', oynaticiMesaji);
    return () => window.removeEventListener('message', oynaticiMesaji);
  }, [pathname]);

  // ?speed= parametresi gerçek oynatıcıya uygulanır; altyazı ve theater parametreleri
  // iframe adresinin parçasıdır ve aynıOynatıcıdaAç() tarafından korunur.
  useEffect(() => {
    if (!pathname.startsWith('/izle') || !oynaticiHazir) return;
    const hız = Number(new URLSearchParams(queryKey).get('speed') || 1);
    const iframe = window.document.querySelector('.playerPanel iframe');
    // Gerçek oynatıcı bitiş olayını almak için IFrame API dinleyicisi kaydedilir.
    iframe?.contentWindow?.postMessage(
      JSON.stringify({ event: 'listening', id: 'hyo-oynatici' }),
      'https://www.youtube.com',
    );
    iframe?.contentWindow?.postMessage(
      JSON.stringify({ event: 'command', func: 'addEventListener', args: ['onStateChange'] }),
      'https://www.youtube.com',
    );
    iframe?.contentWindow?.postMessage(
      JSON.stringify({ event: 'command', func: 'setPlaybackRate', args: [hız] }),
      'https://www.youtube.com',
    );
  }, [pathname, queryKey, oynaticiHazir]);

  // ?devam=1 ile açılan kart, yalnızca gerçek konum kaydı varsa oynatıcıya seekTo gönderir.
  useEffect(() => {
    if (!pathname.startsWith('/izle') || !oynaticiHazir) return;
    const sorgu = new URLSearchParams(queryKey);
    if (sorgu.get('devam') !== '1') return;
    const kimlik = sorgu.get('id') || '';
    const saniye = Number(izlemeKonumlari[kimlik]?.saniye || 0);
    if (!kimlik || saniye <= 0) return;
    if (devamKomutuRef.current === kimlik) return;
    devamKomutuRef.current = kimlik;
    oynatıcıKomutu('seekTo', [saniye, true]);
  }, [pathname, queryKey, oynaticiHazir, izlemeKonumlari]);

  useEffect(() => {
    const duzenlemeYolu = pathname === '/yonetim/oyun-ekle' || pathname === '/yonetim/oyun-duzenle';
    if (!duzenlemeYolu) return;
    const sorgu = new URLSearchParams(queryKey);
    const id = sorgu.get('id') || '';
    const kaynak = id ? videolar.find((video) => video.id === id) : null;
    const taslak = kaynak ? { ...kaynak } : { ...EMPTY_VIDEO_FORM };
    // Seri/sezon yönetiminden gelen form, kaydın ham sezonNo'su 0 olsa bile
    // görüntülenen sezonu korur; aksi halde kaydetme videoyu o sezondan çıkarır.
    const seri = sorgu.get('seri') || '';
    const sezonAdı = sorgu.get('sezon') || '';
    const sezonNo = Math.max(0, Number(sorgu.get('sezonNo') || 0) || 0);
    const seriBaglamı = sorgu.get('donus') === 'seriler' && Boolean(seri);
    if (!kaynak || seriBaglamı) {
      if (seri) taslak.seriesName = seri;
      if (sezonAdı) taslak.sezonAdı = sezonAdı;
      if (sezonNo) taslak.sezonNo = sezonNo;
      if (seri || sezonAdı || sezonNo) taslak.seriElle = true;
    }
    setVideoTaslak(taslak);
    setBölümÖnerileri([]);
    setDışApiDurum('');
  }, [pathname, queryKey, videolar]);

  const params = useMemo(() => new URLSearchParams(queryKey), [queryKey]);
  const admin = yetkiliMi(oturum);

  const filtreliVideolar = useMemo(
    () => videolarıFiltrele(videolar, params, oynatmaListeleriniTüret(videolar, youtubeListeleri, listeGörünümü)),
    [videolar, params, youtubeListeleri, listeGörünümü],
  );
  const filtreUyari = params.get('uyari') === '1' && !filtreliVideolar.length;

  const seriAdları = useMemo(
    () => [...new Set(videolar.map((v) => v.seriesName).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'tr')),
    [videolar],
  );

  // Komut paleti sonuçları gerçek video, seri ve rota verisinden üretilir.
  const komutSonuçları = useMemo(() => {
    const sorgu = komutArama.trim().toLocaleLowerCase('tr');
    const eşleşir = (metin) => !sorgu || String(metin || '').toLocaleLowerCase('tr').includes(sorgu);
    const videoSonuçlar = videolar
      .filter((video) => eşleşir(`${video.title} ${video.seriesName || ''} ${video.genre || ''}`))
      .slice(0, 5)
      .map((video) => ({
        anahtar: `video-${video.id}`,
        ikon: '🎬',
        ad: video.title,
        detay: video.seriesName || video.genre || 'Video kaydı',
        href: `/oyun-detay?id=${encodeURIComponent(video.id)}`,
      }));
    const seriSonuçlar = seriAdları
      .filter(eşleşir)
      .slice(0, 3)
      .map((ad) => ({ anahtar: `seri-${ad}`, ikon: '🎞️', ad, detay: 'Seri', href: `/oyun-arsivi?series=${encodeURIComponent(ad)}` }));
    const rotaSonuçlar = [...NAV, ...(admin ? ADMIN_NAV : [])]
      .filter((rota) => eşleşir(`${rota.label} ${rota.href}`))
      .slice(0, 5)
      .map((rota) => ({ anahtar: `rota-${rota.href}`, ikon: '🧭', ad: rota.label, detay: rota.href, href: rota.href }));
    // Aksiyonlar yalnızca gerçek arşiv kayıtlarına bağlıdır; yazım sonucu palet içinde gösterilir.
    const aksiyonSonuçlar = videolar
      .filter((video) => eşleşir(`${video.title} ${video.seriesName || ''}`))
      .slice(0, 3)
      .flatMap((video) => [
        {
          anahtar: `favori-${video.id}`,
          ikon: favoriler.includes(video.id) ? '💔' : '🤍',
          ad: `${favoriler.includes(video.id) ? 'Favorilerden çıkar' : 'Favorilere ekle'}: ${video.title}`,
          detay: 'Aksiyon • kişisel listeyi günceller',
          videoId: video.id,
          islem: 'favori',
        },
        {
          anahtar: `izleme-${video.id}`,
          ikon: izlemeListesi.includes(video.id) ? '📌' : '➕',
          ad: `${izlemeListesi.includes(video.id) ? 'İzleme listesinden çıkar' : 'İzleme listesine ekle'}: ${video.title}`,
          detay: 'Aksiyon • kişisel listeyi günceller',
          videoId: video.id,
          islem: 'izleme',
        },
      ]);
    return [...videoSonuçlar, ...seriSonuçlar, ...rotaSonuçlar, ...aksiyonSonuçlar];
  }, [komutArama, videolar, seriAdları, admin, favoriler, izlemeListesi]);

  const türAdları = useMemo(
    () => [...new Set(videolar.map((v) => v.genre).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'tr')),
    [videolar],
  );
  const oynatmaListeleri = useMemo(
    () => oynatmaListeleriniTüret(videolar, youtubeListeleri, listeGörünümü),
    [videolar, youtubeListeleri, listeGörünümü],
  );
  // Kanal taramasındaki gerçek yayın tarihleri youtubeId ile eşleşir; örnek tarih üretilmez.
  const seriCakismaSatirlari = useMemo(() => {
    const tarihler = Object.fromEntries((düzenleme.videolar || [])
      .map((video) => [String(video.id || ''), String(video.yayinTarihi || '').slice(0, 10)])
      .filter(([kimlik, tarihçe]) => kimlik && tarihçe));
    return seriCakismalari(videolar, youtubeListeleri, seriKararlari, tarihler);
  }, [videolar, youtubeListeleri, seriKararlari, düzenleme.videolar]);
  const türListeleri = useMemo(
    () => türAdları.map((tür) => {
      const satırlar = videolar.filter((video) => video.genre === tür);
      return [tür, satırlar, satırlar.map(videoKapağı).find(Boolean) || ''];
    }),
    [türAdları, videolar],
  );
  useEffect(() => {
    const kimlikler = [...new Set([
      ...oynatmaListeleri.map((liste) => String(liste.videoIds?.[0] || '')),
      ...türListeleri.map(([, satırlar]) => String(satırlar[0]?.youtubeId || '')),
    ].filter((kimlik) => /^[\w-]{11}$/.test(kimlik)))];
    if (!kimlikler.length) return undefined;
    let iptal = false;
    (async () => {
      try {
        const yanıt = await fetch(`/api/kapak?ids=${encodeURIComponent(kimlikler.join(','))}`);
        const json = await yanıt.json();
        if (!iptal && json?.ok && json.kapaklar) setKapakÇözümleri(json.kapaklar);
      } catch {
        // Kapak doğrulama başarısızsa kayıtlı mqdefault kapakları kalır.
      }
    })();
    return () => { iptal = true; };
  }, [oynatmaListeleri, türListeleri]);
  // Liste kartlarındaki toplam süre, YouTube'un gerçek contentDetails.duration
  // değerlerinden gelir. Süre okunamayan videolar toplama katılmaz; tahmin yok.
  useEffect(() => {
    const kimlikler = [...new Set([
      ...oynatmaListeleri.flatMap((liste) => (liste.videoIds || []).slice(0, 50).map(String)),
      ...türListeleri.flatMap(([, satırlar]) => satırlar.slice(0, 50).map((video) => String(video.youtubeId || ''))),
    ].filter((kimlik) => /^[\w-]{11}$/.test(kimlik)))];
    if (!kimlikler.length) return undefined;
    let iptal = false;
    void (async () => {
      const bulunan = {};
      for (let indis = 0; indis < kimlikler.length; indis += 50) {
        if (iptal) return;
        const parça = kimlikler.slice(indis, indis + 50);
        try {
          const yanıt = await fetch(`/api/youtube/sureler?ids=${encodeURIComponent(parça.join(','))}`, { cache: 'force-cache' });
          const json = await yanıt.json();
          if (json?.ok && json.sureler && typeof json.sureler === 'object') Object.assign(bulunan, json.sureler);
        } catch {
          // Süre alınamazsa kartta süre satırı gösterilmez; akış etkilenmez.
        }
      }
      if (!iptal && Object.keys(bulunan).length) {
        setVideoSureleri((önceki) => ({ ...önceki, ...bulunan }));
      }
    })();
    return () => { iptal = true; };
  }, [oynatmaListeleri, türListeleri]);
  const seriGrupları = useMemo(() => {
    const harita = new Map();
    videolar.filter((v) => v.seriesName).forEach((video) => {
      if (!harita.has(video.seriesName)) harita.set(video.seriesName, []);
      harita.get(video.seriesName).push(video);
    });
    return [...harita.entries()].sort((a, b) => a[0].localeCompare(b[0], 'tr'));
  }, [videolar]);
  const sıralıSeriGrupları = useMemo(
    () => serileriSırala(videolar, params, oynatmaListeleri),
    [videolar, params, oynatmaListeleri],
  );
  const bölümToplamı = videolar.reduce((toplam, v) => toplam + Number(v.episodes || 0), 0);
  const izlenenToplam = videolar.reduce((toplam, v) => toplam + Number(v.watched || 0), 0);

  const YAZIM_HATASI = '⚠️ Kayıt yerel depolamaya yazılamadı; değişiklik uygulanmadı. Tarayıcı depolama ayarlarını kontrol et.';
  const GECmis_IZLENEN = new Set([
    STORAGE.videos, STORAGE.users, STORAGE.events, STORAGE.notes,
    STORAGE.oynatmaListeleri, STORAGE.favoriler, STORAGE.izlemeListesi,
    STORAGE.videoNotlari, STORAGE.aramaProfilleri, STORAGE.oneriler,
    STORAGE.seriCakismalari, STORAGE.maintenance,
  ]);
  // Kullanıcıya özel anahtarlar (örn. hyo_favoriler_v1:eposta) de aynı geçmiş kapsamındadır.
  function izlenenAnahtar(anahtar) {
    return [...GECmis_IZLENEN].some((kök) => anahtar === kök || String(anahtar).startsWith(`${kök}:`));
  }
  // Geçmiş anlık görüntüleri sınırlı tutulur: videolar/listeler gibi büyük
  // koleksiyonların tamamı her yazımda kopyalanırsa localStorage kotası dolar
  // ve sonraki kayıtlar (ör. YouTube çekimi) sessizce başarısız olur.
  // Büyük alanlar geçmişe alınmaz; olay yine Aktivite Kaydı'nda görünür.
  const GECMIS_EN_FAZLA = 30;
  const GECMIS_ANAHTAR_SINIRI = 60000;
  const GECMIS_TOPLAM_SINIRI = 600000;
  function gecmisBoyut(değer) {
    try {
      return JSON.stringify(değer ?? null).length;
    } catch {
      return Number.POSITIVE_INFINITY;
    }
  }
  // Eski sürümlerde birikmiş dev anlık görüntüleri de temizler.
  function gecmisTemizle(kayıtlar) {
    const sonuç = [];
    let toplam = 0;
    for (const kayıt of (Array.isArray(kayıtlar) ? kayıtlar : [])) {
      if (sonuç.length >= GECMIS_EN_FAZLA) break;
      if (!kayıt || typeof kayıt !== 'object') continue;
      const boyut = gecmisBoyut(kayıt);
      if (!Number.isFinite(boyut) || boyut > GECMIS_ANAHTAR_SINIRI * 2) continue;
      if (toplam + boyut > GECMIS_TOPLAM_SINIRI) continue;
      sonuç.push(kayıt);
      toplam += boyut;
    }
    return sonuç;
  }
  // Yalnızca gerçekleşen yazımlardan önce/sonra görüntüsü alınır; geçmiş kendisi izlenmez.
  function gecmisKaydet(olay, detay, değişimler) {
    const geçerli = (Array.isArray(değişimler) ? değişimler : [])
      .filter(({ anahtar }) => izlenenAnahtar(anahtar))
      .filter(({ once, son }) => gecmisBoyut(once) <= GECMIS_ANAHTAR_SINIRI && gecmisBoyut(son) <= GECMIS_ANAHTAR_SINIRI)
      .map(({ anahtar, once, son }) => ({ anahtar, once: once ?? null, son: son ?? null }));
    if (!geçerli.length) return;
    const kayıt = {
      id: uid('gec'),
      tarih: new Date().toISOString(),
      aktör: oturum?.email || 'Sistem',
      olay: String(olay || 'Yerel kayıt güncellendi'),
      detay: String(detay || ''),
      değişimler: geçerli,
      once: Object.fromEntries(geçerli.map(({ anahtar, once: eski }) => [anahtar, eski])),
      son: Object.fromEntries(geçerli.map(({ anahtar, son: yeni }) => [anahtar, yeni])),
    };
    const sonraki = gecmisTemizle([kayıt, ...oku(STORAGE.degisiklikGecmisi, [])]);
    if (!sonraki.length) return;
    if (yaz(STORAGE.degisiklikGecmisi, sonraki)) setDegisiklikGecmisi(sonraki);
  }
  function aktiviteKaydet(olay, detay = '') {
    const kayıt = {
      id: uid('akt'),
      olay,
      detay,
      aktör: oturum?.email || 'Sistem',
      tarih: new Date().toISOString(),
    };
    const sonraki = [kayıt, ...oku(STORAGE.activity, [])].slice(0, 200);
    if (!yaz(STORAGE.activity, sonraki)) return false;
    setAktiviteler(sonraki);
    return true;
  }
  // Yönetici tarafından yapılan video değişiklikleri ilgili Supabase tablolarına yansır.
  async function supabeseYansit(videolar, kaldırılan = [], listeler = null) {
    if (!yetkiliMi(oturum)) return;
    try {
      await supabaseApi('islem', {
        method: 'POST',
        body: {
          tur: 'videolar',
          videolar,
          kaldırılanDüzenlemeler: kaldırılan,
          oynatmaListeleri: listeler || youtubeListeleri,
        },
      });
    } catch (hata) {
      bildir(`⚠️ Supabase güncellenemedi: ${hata.message || 'Bilinmeyen hata'}`);
    }
  }
  // Kullanıcı ve rol değişiklikleri roller + kullanicilar tablolarına yazılır.
  // Kurucu oturumdan türetilir; yerel kullanıcı kaydı oluşturulmaz.
  function supabaseKullaniciListesi(kayitlar) {
    const liste = Array.isArray(kayitlar) ? [...kayitlar] : [];
    const kurucuMu = String(oturum?.email || '').toLocaleLowerCase('tr') === ADMIN_EMAIL.toLocaleLowerCase('tr');
    const kayitVar = liste.some((k) => String(k?.email || '').toLocaleLowerCase('tr') === ADMIN_EMAIL.toLocaleLowerCase('tr'));
    if (kurucuMu && !kayitVar) {
      liste.unshift({
        email: ADMIN_EMAIL,
        displayName: oturum?.displayName || 'Hayatımız Oyun Kurucu',
        role: 'kurucu',
      });
    }
    return liste;
  }
  async function kullanicilariSupabeseYansit(kayitlar) {
    if (!yetkiliMi(oturum)) return;
    try {
      const sonuç = await supabaseApi('islem', {
        method: 'POST',
        body: { tur: 'kullanicilar', kullanicilar: supabaseKullaniciListesi(kayitlar) },
      });
      bildir(`☁️ Supabase: ${sonuç?.mesaj || 'Kullanıcılar güncellendi.'}`);
    } catch (hata) {
      bildir(`⚠️ Supabase kullanıcıları güncellenemedi: ${hata.message || 'Bilinmeyen hata'}`);
    }
  }
  // Video + liste yazımı tek adımda ve geri alınabilir şekilde yapılır.
  // Böylece video kaydı başarısızken geride yalnızca oynatma listelerinin kalması
  // (arşivin boş görünmesi) engellenir; kotaysa şişmiş geçmiş temizlenip yeniden denenir.
  function videolarıKaydet(sonraki, olay = '', detay = '', listeler = null) {
    const yazımlar = [[STORAGE.videos, sonraki]];
    if (listeler) yazımlar.push([STORAGE.oynatmaListeleri, listeler]);
    const öncekiler = yazımlar.map(([anahtar]) => [anahtar, oku(anahtar, null)]);
    const uygula = () => yazımlar.every(([anahtar, değer]) => yaz(anahtar, değer));
    const geriAl = () => öncekiler.forEach(([anahtar, değer]) => {
      if (değer === null) {
        try { window.localStorage.removeItem(anahtar); } catch { /* depolama kapalı */ }
      } else {
        yazStore(anahtar, değer);
      }
    });
    if (!uygula()) {
      geriAl();
      const hamGecmis = oku(STORAGE.degisiklikGecmisi, []);
      const temizGecmis = gecmisTemizle(hamGecmis).slice(0, 3);
      const kazanç = (Array.isArray(hamGecmis) ? hamGecmis.length : 0) - temizGecmis.length;
      if (kazanç > 0 && yazStore(STORAGE.degisiklikGecmisi, temizGecmis)) {
        setDegisiklikGecmisi(temizGecmis);
      }
      if (!uygula()) {
        geriAl();
        bildir(YAZIM_HATASI);
        return false;
      }
    }
    const kaldırılan = videolar
      .filter((kayıt) => !sonraki.some((video) => video.id === kayıt.id))
      .map((kayıt) => kayıt.youtubeId || kayıt.id)
      .filter(Boolean);
    gecmisKaydet(olay || 'Video kaydı güncellendi', detay, [
      { anahtar: STORAGE.videos, once: videolar, son: sonraki },
      ...(listeler && listeler !== youtubeListeleri
        ? [{ anahtar: STORAGE.oynatmaListeleri, once: youtubeListeleri, son: listeler }]
        : []),
    ]);
    setVideolar(sonraki);
    if (listeler) setYoutubeListeleri(listeler);
    if (olay) aktiviteKaydet(olay, detay);
    if (olay) supabeseYansit(sonraki, kaldırılan, listeler);
    return true;
  }
  function youtubeDurumKaydet(sonraki) {
    if (!yaz(STORAGE.youtubeDurum, sonraki)) return false;
    setYoutubeDurum(sonraki);
    return true;
  }
  function youtubeIstekKaydet(başarılı, mesaj = '') {
    const bugün = yerelGun();
    // Aynı çekimde iki uç paralel çağrıldığı için sayaç state'ten değil depodan okunur.
    const önceki = oku(STORAGE.youtubeDurum, { gun: '', istek: 0, kotaDolu: false });
    const aynıGün = önceki.gun === bugün;
    youtubeDurumKaydet({
      gun: bugün,
      istek: (aynıGün ? Number(önceki.istek || 0) : 0) + 1,
      kotaDolu: (aynıGün && Boolean(önceki.kotaDolu))
        || (!başarılı && /kotasi doldu|kotası doldu|quota/i.test(String(mesaj))),
    });
  }
  function kotaRozeti() {
    const dolu = Boolean(youtubeDurum.kotaDolu);
    const yüksek = Number(youtubeDurum.istek) >= 30;
    return (
      <span className={`kotaRozet${dolu ? ' dolu' : yüksek ? ' uyari' : ''}`}>
        🔋 YouTube: {dolu ? 'Kota doldu' : `Bugün ${youtubeDurum.istek} istek`}
      </span>
    );
  }
  function jsonYedekle() {
    const veriler = Object.fromEntries(Object.entries(STORAGE).map(([ad, anahtar]) => [ad, oku(anahtar, null)]));
    const dosya = {
      surum: VERSION,
      tarih: new Date().toISOString(),
      veriler,
    };
    dosyaİndir(`hyo-yedek-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(dosya, null, 2), 'application/json;charset=utf-8');
    aktiviteKaydet('JSON yedek indirildi', `${videolar.length} video`);
    bildir('💾 JSON yedeği indirildi; API anahtarları dosyaya yazılmadı.');
  }
  // "Beni hatırla" kapalıysa oturum yalnızca açık tarayıcı oturumunda geçerli olur.
  function oturumuOku() {
    if (typeof window === 'undefined') return null;
    const kayit = oku(STORAGE.session, null);
    if (!kayit) return null;
    if (kayit.hatirla === false && !window.sessionStorage.getItem(STORAGE.session)) {
      window.localStorage.removeItem(STORAGE.session);
      return null;
    }
    return kayit;
  }
  function oturumuKaydet(sonraki, hatirla = true) {
    if (typeof window !== 'undefined') {
      if (!sonraki) {
        window.localStorage.removeItem(STORAGE.session);
        window.sessionStorage.removeItem(STORAGE.session);
      } else if (hatirla) {
        window.sessionStorage.removeItem(STORAGE.session);
      } else {
        window.sessionStorage.setItem(STORAGE.session, JSON.stringify({ ...sonraki, hatirla: false }));
      }
    }
    const kayit = sonraki ? { ...sonraki, hatirla: Boolean(hatirla) } : null;
    if (sonraki && !yaz(STORAGE.session, kayit)) {
      bildir(YAZIM_HATASI);
      return false;
    }
    setOturum(kayit);
    return true;
  }
  // Yerel yazım başarılıysa kişisel alanlar arka planda Supabase'e de yazılır.
  // Giriş yapılmamışsa bulut yazımı yapılmaz; misafir verisi hesaplara karışmaz.
  function yaz(anahtar, değer) {
    const sonuç = yazStore(anahtar, değer);
    if (sonuç && !kisiselHidrasyonRef.current) void kisiselSupabeseYansit(anahtar, değer);
    return sonuç;
  }
  function kisiselAlanAdi(anahtar) {
    if (Object.prototype.hasOwnProperty.call(KISISEL_ALANLAR, anahtar)) return anahtar;
    const eposta = String(oturum?.email || '').trim().toLocaleLowerCase('tr');
    const sonEk = eposta ? `:${eposta}` : '';
    if (!sonEk || !String(anahtar).endsWith(sonEk)) return '';
    const temel = String(anahtar).slice(0, -sonEk.length);
    return Object.prototype.hasOwnProperty.call(KISISEL_ALANLAR, temel) ? temel : '';
  }
  async function kisiselSupabeseYansit(anahtar, değer) {
    const alan = kisiselAlanAdi(anahtar);
    const eposta = String(oturum?.email || '').trim().toLocaleLowerCase('tr');
    if (!alan || !eposta || typeof window === 'undefined') return;
    let gonderilecek = değer;
    if (alan === STORAGE.profilFotografi) {
      const foto = değer && typeof değer === 'object' && !Array.isArray(değer) ? değer[eposta] : değer;
      gonderilecek = foto || null;
    }
    // Sunucunun gövde sınırına (HTTP 413) takılmamak için çok büyük kişisel
    // değerler buluta yansıtılmaz; yerel kayıt korunur ve işlem devam eder.
    if (gecmisBoyut({ [alan]: gonderilecek }) > 300000) return;
    try {
      await supabaseApi('kisisel', { method: 'POST', body: { veri: { [alan]: gonderilecek } } });
      kisiselHataRef.current = '';
    } catch (hata) {
      const mesaj = String(hata?.message || 'bilinmeyen hata');
      if (kisiselHataRef.current !== mesaj) {
        kisiselHataRef.current = mesaj;
        bildir(`⚠️ Kişisel veri Supabase'e yazılamadı: ${mesaj}`);
      }
    }
  }
  // Tüm kaydet akışları aynı sözleşmeyi kullanır: yazım başarısızsa state ve
  // başarı mesajı güncellenmez; yalnızca uyarı gösterilir ve false döndürülür.
  function kaydet(anahtar, değer, başarı = '', olay = '', detay = '') {
    const önce = izlenenAnahtar(anahtar) ? oku(anahtar, null) : undefined;
    if (!yaz(anahtar, değer)) {
      bildir(YAZIM_HATASI);
      return false;
    }
    if (önce !== undefined) gecmisKaydet(olay || 'Yerel kayıt güncellendi', detay || anahtar, [{ anahtar, once: önce, son: değer }]);
    if (olay) aktiviteKaydet(olay, detay);
    if (başarı) bildir(başarı);
    return true;
  }
  // Birden çok anahtar yazılırken kısmi kayıt bırakmamak için eski değerler geri yazılır.
  function cokluKaydet(yazımlar) {
    const öncekiler = yazımlar.map(([anahtar]) => [anahtar, oku(anahtar, undefined)]);
    if (yazımlar.every(([anahtar, değer]) => yaz(anahtar, değer))) {
      gecmisKaydet('Çoklu kayıt güncellendi', yazımlar.map(([anahtar]) => anahtar).join(', '),
        yazımlar.map(([anahtar, değer], indis) => ({ anahtar, once: öncekiler[indis][1] ?? null, son: değer })));
      return true;
    }
    öncekiler.forEach(([anahtar, değer]) => {
      if (değer === undefined) {
        try {
          window.localStorage.removeItem(anahtar);
        } catch {
          // Depolama kapalıysa geri alma yapılamaz; uyarı zaten gösterildi.
        }
      } else {
        yaz(anahtar, değer);
      }
    });
    bildir(YAZIM_HATASI);
    return false;
  }
  // Geri alma yalnızca şema doğrulanmış girdilerle çalışır; açık onay olmadan çağrılmaz.
  function degisiklikGeriAl(girdi) {
    const bilinen = new Set(Object.values(STORAGE));
    const once = girdi?.once;
    const geçerli = girdi && typeof girdi === 'object'
      && once && typeof once === 'object' && !Array.isArray(once)
      && Object.keys(once).length > 0
      && Object.keys(once).every((anahtar) => bilinen.has(anahtar));
    if (!geçerli) {
      bildir('⚠️ Geçersiz geçmiş kaydı; geri alma yapılmadı.');
      return false;
    }
    const çiftler = Object.entries(once);
    const yedekler = çiftler.map(([anahtar]) => [anahtar, oku(anahtar, null)]);
    let başarılı = true;
    çiftler.forEach(([anahtar, değer]) => {
      if (!başarılı) return;
      if (değer === null) {
        try { window.localStorage.removeItem(anahtar); } catch { başarılı = false; }
      } else if (!yaz(anahtar, değer)) başarılı = false;
    });
    if (!başarılı) {
      yedekler.forEach(([anahtar, değer]) => {
        if (değer === null) {
          try { window.localStorage.removeItem(anahtar); } catch { /* depolama kapalı */ }
        } else yaz(anahtar, değer);
      });
      bildir(YAZIM_HATASI);
      return false;
    }
    const anahtarKümesi = new Set(çiftler.map(([anahtar]) => anahtar));
    const güncel = (anahtar, varsayılan) => (anahtarKümesi.has(anahtar) ? oku(anahtar, varsayılan) : undefined);
    let değer;
    if ((değer = güncel(STORAGE.videos, [])) !== undefined) setVideolar(değer);
    if ((değer = güncel(STORAGE.users, [])) !== undefined) setKullanicilar(değer);
    if ((değer = güncel(STORAGE.events, [])) !== undefined) setEtkinlikler(değer);
    if ((değer = güncel(STORAGE.notes, [])) !== undefined) setNotlar(değer);
    if ((değer = güncel(STORAGE.oynatmaListeleri, [])) !== undefined) setYoutubeListeleri(değer);
    if ((değer = güncel(kisiAnahtari(STORAGE.favoriler), [])) !== undefined) setFavoriler(değer.map(String));
    if ((değer = güncel(kisiAnahtari(STORAGE.izlemeListesi), [])) !== undefined) setIzlemeListesi(değer.map(String));
    if ((değer = güncel(STORAGE.videoNotlari, [])) !== undefined) setVideoNotlari(değer);
    if ((değer = güncel(STORAGE.aramaProfilleri, [])) !== undefined) setAramaProfilleri(değer);
    if ((değer = güncel(STORAGE.oneriler, [])) !== undefined) setOneriler(değer);
    if ((değer = güncel(STORAGE.seriCakismalari, {})) !== undefined) setSeriKararlari(değer);
    if ((değer = güncel(STORAGE.maintenance, false)) !== undefined) setBakim(Boolean(değer));
    gecmisKaydet('Değişiklik geri alındı', girdi.olay,
      çiftler.map(([anahtar, son], indis) => ({ anahtar, once: yedekler[indis][1] ?? null, son })));
    aktiviteKaydet('Değişiklik geri alındı', `${girdi.olay} • ${çiftler.length} anahtar`);
    bildir(`↩️ "${girdi.olay}" geri alındı; yerel kayıtlar eski hâline döndü.`);
    return true;
  }
  function bildir(mesaj) { setBildirim(mesaj); }
  function git(href) { router.push(href); }
  // Palet sonuçları iki türlüdür: rota sonucu sayfaya gider, aksiyon sonucu
  // gerçek kayda yazar ve yazım sonucunu palet içinde bildirir.
  function komutCalistir(sonuç) {
    if (!sonuç) return;
    if (sonuç.href) {
      git(sonuç.href);
      setKomutAcik(false);
      return;
    }
    const video = videolar.find((kayıt) => kayıt.id === sonuç.videoId);
    if (!video) {
      setKomutSonuc({ ikon: '⚠️', metin: 'Kayıt artık arşivde yok; hiçbir değişiklik yapılmadı.' });
      return;
    }
    if (sonuç.islem === 'favori' || sonuç.islem === 'izleme') {
      const değişim = sonuç.islem === 'favori' ? favoriDegistir(video.id) : izlemeListesiDegistir(video.id);
      if (değişim === null) {
        setKomutSonuc({ ikon: '⚠️', metin: 'Yerel yazım başarısız; liste değişmedi.' });
        return;
      }
      const eklendi = Boolean(değişim);
      const hedef = sonuç.islem === 'favori' ? 'favoriler' : 'izleme listesi';
      setKomutSonuc({ ikon: eklendi ? '✅' : '↩️', metin: `${video.title} • ${hedef} ${eklendi ? 'güncellendi' : 'eski durumuna döndü'}.` });
      return;
    }
    setKomutSonuc({ ikon: '⚠️', metin: 'Bilinmeyen komut; hiçbir değişiklik yapılmadı.' });
  }
  // Favori ve izleme listesi yalnızca gerçek video kimliklerini saklar; yazım
  // başarısızsa state değişmez ve başarı mesajı gösterilmez (B-1 sözleşmesi).
  function favoriDegistir(id) {
    if (!videolar.some((video) => video.id === id)) return null;
    const ekli = favoriler.includes(id);
    const sonraki = ekli ? favoriler.filter((kimlik) => kimlik !== id) : [...favoriler, id];
    if (!kaydet(kisiAnahtari(STORAGE.favoriler), sonraki, ekli ? '🤍 Favorilerden çıkarıldı.' : '💚 Favorilere eklendi.')) return null;
    setFavoriler(sonraki);
    return !ekli;
  }
  function izlemeListesiDegistir(id) {
    if (!videolar.some((video) => video.id === id)) return null;
    const ekli = izlemeListesi.includes(id);
    const sonraki = ekli ? izlemeListesi.filter((kimlik) => kimlik !== id) : [...izlemeListesi, id];
    if (!kaydet(kisiAnahtari(STORAGE.izlemeListesi), sonraki, ekli ? '📌 İzleme listesinden çıkarıldı.' : '📌 İzleme listesine eklendi.')) return null;
    setIzlemeListesi(sonraki);
    return !ekli;
  }
  // Notlar gerçek video kimliğine bağlanır; yazım başarısızsa state değişmez.
  function videoNotuKaydet(kayıt) {
    if (!kayıt?.videoId || !videolar.some((video) => video.id === kayıt.videoId)) return;
    const sonraki = [...videoNotlari, kayıt];
    if (kaydet(STORAGE.videoNotlari, sonraki, '🕒 Not kaydedildi.', 'Video notu eklendi', kayıt.videoId)) setVideoNotlari(sonraki);
  }
  function videoNotuSil(id) {
    const sonraki = videoNotlari.filter((not) => not.id !== id);
    if (kaydet(STORAGE.videoNotlari, sonraki, '🕒 Not silindi.', 'Video notu silindi', id)) setVideoNotlari(sonraki);
  }
  // Profil fotoğrafı e-postaya göre ayrı saklanır; yazım başarısızsa state değişmez.
  function profilFotoAnahtarı() {
    return String(oturum?.email || '').trim().toLocaleLowerCase('tr');
  }
  function profilFotoKaydet(veri) {
    const eposta = profilFotoAnahtarı();
    if (!eposta || typeof veri !== 'string' || !veri.startsWith('data:image/')) {
      bildir('⚠️ Fotoğraf kaydedilemedi; giriş yapmış olman gerekiyor.');
      return;
    }
    const sonraki = { ...profilFotograflari, [eposta]: veri };
    if (!kaydet(STORAGE.profilFotografi, sonraki, '📷 Profil fotoğrafı güncellendi.', 'Profil fotoğrafı güncellendi')) return;
    setProfilFotograflari(sonraki);
  }
  function profilFotoSil() {
    const eposta = profilFotoAnahtarı();
    if (!eposta || !profilFotograflari[eposta]) return;
    const sonraki = { ...profilFotograflari };
    delete sonraki[eposta];
    if (!kaydet(STORAGE.profilFotografi, sonraki, '🗑️ Profil fotoğrafı kaldırıldı.', 'Profil fotoğrafı kaldırıldı')) return;
    setProfilFotograflari(sonraki);
  }
  // Yalnızca gerçek gömülü oynatıcıya komut gönderilir; yeni sekme açılmaz.
  function oynatıcıKomutu(func, args) {
    const iframe = window.document.querySelector('.playerPanel iframe');
    iframe?.contentWindow?.postMessage(
      JSON.stringify({ event: 'command', func, args }),
      'https://www.youtube.com',
    );
  }
  function notaAtla(saniye) {
    oynatıcıKomutu('seekTo', [Math.max(0, Number(saniye) || 0), true]);
  }
  async function dışApiGet(yol) {
    let cevap;
    try {
      cevap = await fetch(yol, { cache: 'no-store' });
    } catch {
      throw new Error('API\'ye ulaşılamadı; sunucunun açık olduğundan emin ol.');
    }
    const sonuç = await cevap.json().catch(() => ({}));
    if (yol.startsWith('/api/youtube')) youtubeIstekKaydet(cevap.ok && sonuç.ok !== false, sonuç.mesaj || '');
    if (!cevap.ok || sonuç.ok === false) throw new Error(sonuç.mesaj || `HTTP ${cevap.status}`);
    return sonuç;
  }
  // Kanalın gerçek oynatma listelerini çeker; seri adları bu listelerden düzeltilir.
  async function youtubeListeleriYenile({ sessiz = false } = {}) {
    if (listeDurum) return oku(STORAGE.oynatmaListeleri, []);
    setListeDurum('⏳ YouTube listeleri alınıyor');
    try {
      const sonuç = await dışApiGet(`/api/youtube/kanal-listeleri?kanal=${encodeURIComponent(YOUTUBE_KANAL_ID)}`);
      const gelen = Array.isArray(sonuç.listeler) ? sonuç.listeler : [];
      if (!yaz(STORAGE.oynatmaListeleri, gelen)) {
        if (!sessiz) bildir(YAZIM_HATASI);
        return oku(STORAGE.oynatmaListeleri, []);
      }
      setYoutubeListeleri(gelen);
      if (!sessiz) bildir(`📺 ${gelen.length} gerçek YouTube oynatma listesi güncellendi.`);
      return gelen;
    } catch (hata) {
      if (!sessiz) bildir(`⚠️ YouTube listeleri alınamadı: ${hata.message || 'Bilinmeyen hata'}`);
      return oku(STORAGE.oynatmaListeleri, []);
    } finally {
      setListeDurum('');
    }
  }
  // Yeni içerikler yalnızca kullanıcı "çek" dediğinde okunur; arşive yazılmaz.
  // Hafif uç kanalın ilk sayfasını okur, kotayı korumak için otomatik çağrılmaz.
  async function youtubeYeniÇek() {
    if (youtubeYeniDurum || youtubeDurum.kotaDolu) return;
    setYoutubeYeniDurum('⏳ Kanalın son yayınları alınıyor');
    try {
      const sonuç = await dışApiGet(`/api/youtube/yeni?kanal=${encodeURIComponent(YOUTUBE_KANAL_ID)}`);
      if (sonuç?.ok === false) throw new Error(sonuç.mesaj || 'Kanal yayınları alınamadı.');
      const kayıt = {
        kanal: sonuç.kanal || null,
        videolar: Array.isArray(sonuç.videolar) ? sonuç.videolar : [],
        alindi: new Date().toISOString(),
        kesik: Boolean(sonuç.kesik),
      };
      // Sonuç yalnızca bu oturumda gösterilir; depolamaya yazılmaz.
      setYoutubeYeni(kayıt);
      bildir(`🆕 ${kayıt.videolar.length} gerçek YouTube yayını alındı.`);
    } catch (hata) {
      bildir(`⚠️ YouTube yeni içerikleri alınamadı: ${hata.message || 'Bilinmeyen hata'}`);
    } finally {
      setYoutubeYeniDurum('');
    }
  }
  // "YouTube Kanalını Çek" önce TÜM canlı yayınları ve videoları alır ve arşive yazar.
  // Oynatma listeleri ayrı bir uçtur; başarısız olursa videolar yine eklenir, yalnızca
  // liste/sezon adı için kayıtlı listeler kullanılır ve uyarı gösterilir.
  async function kanalÇek({ mod = 'takip' } = {}) {
    if (kanalDurum) return false;
    const öncekiMeta = oku(STORAGE.youtubeSync, {});
    if (!yaz(STORAGE.youtubeSync, { ...öncekiMeta, sonDeneme: new Date().toISOString() })) {
      bildir(YAZIM_HATASI);
      return false;
    }
    setKanalDurum(mod === 'senkronize'
      ? '⏳ YouTube senkronizasyonu sürüyor'
      : '⏳ Canlı yayınlar ve videolar çekiliyor');
    try {
      const [kanalİsteği, listeİsteği] = await Promise.allSettled([
        dışApiGet(`/api/youtube/kanal?kanal=${encodeURIComponent(YOUTUBE_KANAL_URL)}`),
        dışApiGet(`/api/youtube/kanal-listeleri?kanal=${encodeURIComponent(YOUTUBE_KANAL_ID)}`),
      ]);
      // Kanal ucu zorunludur: o olmadan video eklemek mümkün değildir.
      if (kanalİsteği.status === 'rejected') throw kanalİsteği.reason;
      const sonuç = kanalİsteği.value;
      if (sonuç?.ok === false) throw new Error(sonuç.mesaj || 'Kanal videoları alınamadı.');
      const kanalVideoları = Array.isArray(sonuç.videolar) ? sonuç.videolar : [];
      const listeBaşarılı = listeİsteği.status === 'fulfilled' && listeİsteği.value?.ok !== false;
      const listeler = listeBaşarılı
        ? (Array.isArray(listeİsteği.value.listeler) ? listeİsteği.value.listeler : [])
        : oku(STORAGE.oynatmaListeleri, []);
      const listeUyarısı = listeBaşarılı
        ? ''
        : (listeİsteği.status === 'rejected'
          ? listeİsteği.reason?.message
          : listeİsteği.value?.mesaj) || 'Listeler alınamadı.';
      const yerel = oku(STORAGE.videos, []);
      const bilinen = new Set(yerel.map((video) => String(video.youtubeId || '').trim()).filter(Boolean));
      const yeniler = kanalVideoları
        .filter((video) => video?.id && !bilinen.has(String(video.id)))
        .map((video) => {
          const tahmin = seriTahmini(video.baslik);
          return videoNormallaştır({
            id: uid('yt'),
            title: String(video.baslik || ''),
            status: 'Tamamlanan',
            genre: '',
            seriesName: tahmin.seriAdı,
            seriesOrder: tahmin.sıraNo ? String(tahmin.sıraNo) : '',
            cover: String(video.thumbnail || ''),
            releaseDate: tahmin.yıl ? `${tahmin.yıl}-01-01` : '',
            playlistUrl: String(video.url || ''),
            youtubeId: String(video.id || ''),
            youtubeUrl: String(video.url || ''),
            youtubePublishedAt: String(video.yayinTarihi || ''),
            canliYayin: Boolean(video.canli),
            kaynak: 'YouTube',
            metaSource: 'YouTube',
            description: tahmin.oyunAdı || String(video.baslik || ''),
            tags: tahmin.seriAdı,
            sezonAdı: sezonAdıBul(video, listeler),
            sezonNo: tahmin.sıraNo || 0,
            episodes: 1,
            watched: 0,
          });
        });
      // Seri adları kanalın gerçek listelerinden gelir; elle verilmiş onaylar korunur.
      const güncelVideolar = serileriYouTubeListelerindenDüzelt([...yerel, ...yeniler], listeler, { kararlar: seriKararlari });
      const eskiSeriler = new Map(yerel.map((video) => [video.id, video.seriesName]));
      const düzeltilen = güncelVideolar.filter((video) => eskiSeriler.has(video.id) && eskiSeriler.get(video.id) !== video.seriesName).length;

      // Videolar ve listeler birlikte yazılır: biri başarısız olursa ikisi de geri alınır,
      // böylece "yalnızca listeler geldi, videolar gelmedi" durumu oluşmaz.
      if (!videolarıKaydet(
        güncelVideolar,
        mod === 'senkronize' ? 'YouTube senkronizasyonu' : 'YouTube kanalı çekildi',
        `${yeniler.length} yeni yayın, ${düzeltilen} seri düzeltmesi`,
        listeBaşarılı ? listeler : null,
      )) return false;

      // Düzenleme işaretleri korunur; çekim takibi de gerçek yayınlarla yenilenir.
      const eskiTakip = oku(STORAGE.duzenlemeTakibi, { kanal: null, videolar: [], sonCekim: '' });
      const işaretler = new Map((eskiTakip.videolar || []).map((video) => [video.id, Boolean(video.duzenlendi)]));
      const takip = {
        kanal: sonuç.kanal || eskiTakip.kanal || null,
        videolar: kanalVideoları.map((video) => ({ ...video, duzenlendi: işaretler.get(video.id) || false })),
        sonCekim: new Date().toISOString(),
        atlanan: Number(sonuç.atlanan || 0),
        kesik: Boolean(sonuç.kesik),
      };
      if (!cokluKaydet([
        [STORAGE.duzenlemeTakibi, takip],
        [STORAGE.youtubeSync, {
          ...öncekiMeta,
          sonDeneme: new Date().toISOString(),
          sonSenkron: new Date().toISOString(),
          eklenen: yeniler.length,
          toplam: kanalVideoları.length,
          listeSayisi: listeBaşarılı ? listeler.length : Number(öncekiMeta.listeSayisi || 0),
          listeUyarisi: listeUyarısı,
        }],
      ])) return false;
      setDüzenleme(takip);

      const canlı = kanalVideoları.filter((video) => video.canli).length;
      const özet = mod === 'senkronize'
        ? `🔄 Senkronize edildi: ${yeniler.length} yeni yayın, ${düzeltilen} seri düzeltmesi.`
        : `📥 ${canlı} canlı yayın + ${kanalVideoları.length - canlı} video çekildi; ${yeniler.length} yayın videolara eklendi, ${düzeltilen} seri düzeltildi.`;
      bildir(`${özet}${listeUyarısı ? ` • Listeler eklenmedi: ${listeUyarısı}` : ` • ${listeler.length} gerçek liste.`}`);
      return true;
    } catch (hata) {
      bildir(`⚠️ ${hata.message || 'YouTube çekimi başarısız.'}`);
      return false;
    } finally {
      setKanalDurum('');
    }
  }
  async function panelKanalÇek() {
    const başarılı = await kanalÇek({ mod: 'panel' });
    // Başarısız çekimde hata mesajı panelde kalır; takip sayfasına boş listeyi göstermek için gidilmez.
    if (başarılı) git('/yonetim/duzenleme-takibi');
  }
  async function youtubeSenkronize() {
    await kanalÇek({ mod: 'senkronize' });
  }
  async function düzenlemeDurumDegistir(id, değer) {
    const durum = Boolean(değer);
    const kayıt = (düzenleme.videolar || []).find((video) => video.id === id);
    const sonraki = {
      ...düzenleme,
      videolar: (düzenleme.videolar || []).map((video) => (
        video.id === id ? { ...video, duzenlendi: durum } : video
      )),
    };
    if (!yaz(STORAGE.duzenlemeTakibi, sonraki)) {
      bildir(YAZIM_HATASI);
      return;
    }
    setDüzenleme(sonraki);
    if (!yetkiliMi(oturum)) return;
    try {
      await supabaseApi('islem', {
        method: 'POST',
        body: { tur: 'duzenleme', kayit: { id, baslik: kayıt?.baslik || '', duzenlendi: durum } },
      });
    } catch (hata) {
      bildir(`⚠️ Düzenleme işareti Supabase'e yazılamadı: ${hata.message || 'Bilinmeyen hata'}`);
    }
  }
  function ara(terim) { git(`/oyun-arsivi${terim ? `?q=${encodeURIComponent(terim)}` : ''}`); }
  function çıkış() { oturumuKaydet(null); bildir('Çıkış yapıldı.'); git('/ana-sayfa'); }
  function filtrele(veri) {
    const sorgu = new URLSearchParams();
    ['q', 'status', 'genre', 'series', 'playlist', 'sort', 'uyari'].forEach((anahtar) => {
      const değer = String(veri.get(anahtar) || '').trim();
      if (değer) sorgu.set(anahtar, değer);
    });
    if (!videolarıFiltrele(videolar, sorgu, oynatmaListeleri).length) bildir('⚠️ Bu filtreyle oyun bulunamadı.');
    git(`/oyun-arsivi${sorgu.toString() ? `?${sorgu}` : ''}`);
  }
  const PROFIL_ALANLARI = ['q', 'status', 'genre', 'series', 'playlist', 'sort'];
  function profilKaydet(ad, veri) {
    const profilAd = String(ad || '').trim();
    if (!profilAd) {
      bildir('⚠️ Profil adı gerekli; boş adla kayıt yapılmadı.');
      return false;
    }
    const sorgu = {};
    PROFIL_ALANLARI.forEach((anahtar) => {
      const değer = String(veri.get(anahtar) || '').trim();
      if (değer) sorgu[anahtar] = değer;
    });
    if (!Object.keys(sorgu).length) {
      bildir('⚠️ Kaydedilecek filtre yok; hayalet profil oluşturulmadı.');
      return false;
    }
    const sonraki = [{ id: uid('prf'), ad: profilAd, sorgu, tarih: new Date().toISOString() }, ...aramaProfilleri].slice(0, 30);
    if (!yaz(STORAGE.aramaProfilleri, sonraki)) {
      bildir(YAZIM_HATASI);
      return false;
    }
    setAramaProfilleri(sonraki);
    aktiviteKaydet('Arama profili kaydedildi', profilAd);
    bildir(`✅ "${profilAd}" profili kaydedildi.`);
    return true;
  }
  function profilSil(id) {
    const sonraki = aramaProfilleri.filter((profil) => profil.id !== id);
    if (!yaz(STORAGE.aramaProfilleri, sonraki)) {
      bildir(YAZIM_HATASI);
      return;
    }
    setAramaProfilleri(sonraki);
    bildir('Arama profili silindi.');
  }
  function profilUygula(id) {
    const profil = aramaProfilleri.find((kayıt) => kayıt.id === id);
    if (!profil) return;
    const sorgu = new URLSearchParams();
    Object.entries(profil.sorgu || {}).forEach(([anahtar, değer]) => {
      if (PROFIL_ALANLARI.includes(anahtar) && String(değer || '').trim()) sorgu.set(anahtar, String(değer));
    });
    if (!videolarıFiltrele(videolar, sorgu, oynatmaListeleri).length) bildir('⚠️ Bu profille oyun bulunamadı.');
    git(`/oyun-arsivi${sorgu.toString() ? `?${sorgu}` : ''}`);
  }
  function anaSayfa() {
    const öneÇıkan = videolar[0];
    return (
      <>
        <div className="homeHeroWrap">
          <Hero
            badge={`🛠️ ${VERSION} • Video Arşivi`}
            title="Hayatımız Oyun — tüm yayınlar tek yerde."
            text="Gerçek yayınları seri, bölüm ve izleme durumuna göre takip et."
            aside={öneÇıkan ? (
              <>
                <Pill tone="green">{öneÇıkan.status}</Pill>
                <h2>{öneÇıkan.title}</h2>
                <p>{öneÇıkan.description || 'Açıklama eklenmedi.'}</p>
                <Progress izlenen={öneÇıkan.watched} toplam={öneÇıkan.episodes} gösterEtiket={false} />
                <div className="actions">
                  <Link className="miniBtn primary" href={`/izle?id=${encodeURIComponent(öneÇıkan.id)}`}>▶️ İzle</Link>
                  <Link className="miniBtn" href={`/oyun-detay?id=${encodeURIComponent(öneÇıkan.id)}`}>📖 Detay</Link>
                </div>
              </>
            ) : (
              <>
                <span className="emptyIllustration">🎮</span>
                <Pill tone="amber">Arşiv boş</Pill>
                <h2>Henüz oyun eklenmedi</h2>
                <p>Arşivde henüz video yok. İlk videoyu yönetim panelinden eklediğinde bu alan gerçek arşiv kartına dönüşür.</p>
                <div className="actions">
                  {admin ? <Link className="miniBtn primary" href="/yonetim/oyun-ekle">➕ İlk Videoyu Ekle</Link> : null}
                  <Link className="miniBtn" href="/oyun-arsivi">🎬 Videoları Gör</Link>
                </div>
              </>
            )}
          >
            <SearchForm onSubmit={ara} />
          </Hero>
        </div>

        <section className="statsGrid four">
          <StatCard value={videolar.length} label="🎬 Video" note="Kalıcı video arşivi" />
          <StatCard value={seriAdları.length} label="🎬 Seri" note="Seri adı" />
          <StatCard value={bölümToplamı} label="▶️ Bölüm" note={`${izlenenToplam} izlendi`} />
          <StatCard value={notlar.length} label="📝 Not" note="Zaman damgalı notlar" />
        </section>

        <DevamEtPaneli
          videolar={videolar}
          konumlar={izlemeKonumlari}
          kapakURL={videoKapağı}
          limit={4}
        />

        <section className="homeVitrin">
          <SectionHead title="Öne Çıkan Videolar" text="Arşivdeki son yayınlar.">
            <Link className="btn secondary" href="/oyun-arsivi">Tümünü Gör</Link>
          </SectionHead>
          <div className="homeCards">
            {videolar.length ? (
              <div className="videoGrid">
                {videolar.slice(0, 3).map((video) => (
                  <VideoCard
                    key={video.id}
                    video={video}
                    favoriMi={favoriler.includes(video.id)}
                    listedeMi={izlemeListesi.includes(video.id)}
                    onFavori={() => favoriDegistir(video.id)}
                    onListe={() => izlemeListesiDegistir(video.id)}
                  />
                ))}
              </div>
            ) : (
              <div className="empty">🎬 Henüz video yok. İlk video eklendiğinde bu alan dolacak.</div>
            )}
          </div>

          <SectionHead title="Seriler" text="Seri ve bölüm sırasını buradan takip et.">
            <Link className="btn secondary" href="/seriler">Serileri Aç</Link>
          </SectionHead>
          <div className="homeSeries">
            {seriAdları.length ? (
              <div className="quickGrid">
                {seriAdları.slice(0, 6).map((ad) => (
                  <Link key={ad} className="quickCard" href={`/oyun-arsivi?series=${encodeURIComponent(ad)}`}><b>🎬 {ad}</b><span>Seri içi video sırası</span></Link>
                ))}
              </div>
            ) : (
              <div className="empty">🎬 Henüz seri yok. Seri eklenince burada görünecek.</div>
            )}
          </div>
        </section>
      </>
    );
  }

  function videolarSayfa() {
    return (
      <>
        <Hero
          badge={`🎬 ${VERSION} • Premium Video Merkezi`}
          title="🎬 Son Videolar"
          text="En yeni YouTube yayınları varsayılan olarak üstte açılır. Arama, filtre ve 9 sıralama seçeneğiyle arşivi istediğin gibi gezebilirsin."
        >
          <div className="actions">
            {admin ? <Link className="btn primary" href="/yonetim/oyun-ekle">➕ Video Ekle</Link> : null}
            <Link className="btn" href="/seriler">🎬 Seriler</Link>
            <Link className="btn" href="/koleksiyonlar">📺 Oynatma Listeleri</Link>
          </div>
        </Hero>
        <section className="statsGrid four">
          <StatCard value={videolar.length} label="🎬 Toplam Video" />
          <StatCard value={filtreliVideolar.length} label="🔎 Filtre Sonucu" />
          <StatCard value={seriAdları.length} label="🎬 Seri" />
          <StatCard value={bölümToplamı} label="▶️ Bölüm" />
        </section>
        <FilterPanel
          params={params}
          seriesNames={seriAdları}
          genreNames={türAdları}
          playlistler={oynatmaListeleri}
          profiller={aramaProfilleri}
          onFiltrele={filtrele}
          onProfilKaydet={profilKaydet}
          onProfilUygula={profilUygula}
          onProfilSil={profilSil}
        />
        {filtreliVideolar.length ? (
          <section className="videoGrid">{filtreliVideolar.map((video) => (
            <VideoCard
              key={video.id}
              video={video}
              favoriMi={favoriler.includes(video.id)}
              listedeMi={izlemeListesi.includes(video.id)}
              onFavori={() => favoriDegistir(video.id)}
              onListe={() => izlemeListesiDegistir(video.id)}
            />
          ))}</section>
        ) : (
          <div className="filterEmpty">⚠️ Bu filtreyle oyun bulunamadı.</div>
        )}
      </>
    );
  }

  function listelerSayfa() {
    const gerçekListe = oynatmaListeleri.some((liste) => liste.kaynak === 'YouTube');
    return (
      <>
        <Hero badge={`${VERSION} • 📺 Oynatma Listeleri Merkezi`} title="📺 Oynatma Listeleri" text={gerçekListe
          ? 'Kanalın gerçek YouTube oynatma listeleri seri adlarını ve video eşleşmelerini belirler. Listeye tıklayarak filtreleyebilir veya YouTube için açabilirsin.'
          : 'Henüz gerçek liste çekilmedi. 📥 YouTube Kanalını Çek ile kanal listeleri alınır; şimdilik yerel seri/tür grupları gösteriliyor.'}>
          <div className="actions">
            {admin ? (
              <button className="btn primary" type="button" disabled={Boolean(listeDurum)} onClick={() => youtubeListeleriYenile()}>
                {listeDurum || '🔄 YouTube Listelerini Çek'}
              </button>
            ) : null}
            {admin ? <Link className="btn" href="/yonetim/mevcut-oyunlar">Sıralamayı Yönet</Link> : null}
            <Link className="btn" href="/oyun-arsivi">Videolara Dön</Link>
          </div>
        </Hero>
        <section className="statsGrid four">
          <StatCard value={oynatmaListeleri.length} label="Oynatma Listesi" />
          <StatCard value={oynatmaListeleri.filter((liste) => liste.seri).length} label="Seri Listesi" />
          <StatCard value={videolar.length} label="Oyun" />
          <StatCard value={bölümToplamı} label="Bölüm" />
        </section>
        <section className="homeSection">
          <SectionHead
            title={gerçekListe ? 'Kanalın Gerçek YouTube Listeleri' : 'Seri / Oynatma Listesi Grupları'}
            text={`${oynatmaListeleri.length} liste • ${gerçekListe ? 'YouTube kaynağı' : 'Yerel kaynak'}`}
          />
          {oynatmaListeleri.length ? (
            <section className="playlistGrid">
              {oynatmaListeleri.map((liste) => (
                <PlaylistCard
                  key={liste.id}
                  ad={liste.ad}
                  videolar={liste.videolar}
                  id={liste.id}
                  videoIds={liste.videoIds}
                  kapak={kapakÇözümleri[String(liste.videoIds?.[0] || '')] || liste.kapak}
                  youtubeUrl={liste.youtubeUrl}
                  videoSayisi={liste.videoSayisi}
                  seri={liste.seri}
                  seriAdı={liste.seriAdı}
                  sureler={videoSureleri}
                />
              ))}
            </section>
          ) : (
            <div className="filterEmpty">YouTube listesi çekilmedi; kanal çekildiğinde gerçek listeler burada görünür.</div>
          )}
        </section>
        <section className="homeSection">
          <SectionHead title="Tür Oynatma Listeleri" text="Kategori bazlı hızlı oynatma listesi özetleri." />
          {türListeleri.length ? (
            <section className="playlistGrid">
              {türListeleri.map(([ad, satırlar, kapak]) => (
                <PlaylistCard key={ad} ad={ad} videolar={satırlar} kapak={kapakÇözümleri[String(satırlar[0]?.youtubeId || '')] || kapak} param="genre" sureler={videoSureleri} />
              ))}
            </section>
          ) : (
            <div className="filterEmpty">Henüz tür bazlı oynatma listesi yok.</div>
          )}
        </section>
      </>
    );
  }

  function serilerSayfa() {
    const kovaSayısı = (kova) => sıralıSeriGrupları.filter(([, satırlar]) => seriKovası(satırlar) === kova).length;
    const kovalar = [
      ['🟢 Devam Eden Seriler', 'Aktif yayınlanan seriler ana sayfada ve seri merkezinde daha belirgin gösterilir.', 'Devam Eden'],
      ['✅ Tamamlanan Seriler', 'Bitmiş seriler arşiv rozeti ve toplam bölüm bilgisiyle ayrı listelenir.', 'Tamamlanan'],
      ['⏳ Yakında Gelecek / Planlanan Seriler', 'Planlanan ve ara verilen seriler sıradaki yayın hazırlığı olarak ayrılır.', 'Yakında'],
      ['🎬 Diğer Seriler', 'Durumu netleşmemiş seriler kompakt kartlarla listelenir.', 'Diğer'],
    ];
    return (
      <>
        <Hero badge={`🎬 ${VERSION} • Dizi / Sezon Oyun Merkezi`} title="🎬 Seriler" text="Kanaldan çekilen canlı yayınlar ve videolar dizi mantığıyla gruplanır: Uncharted, Call of Duty, Assassin's Creed gibi seriler sezonlara, sezonlar oyun/video bölümlerine ayrılır. Gerçek YouTube oynatma listeleri Oynatma Listeleri sayfasındadır; serilerden ayrıdır.">
          <div className="actions">
            <Link className="btn secondary" href="/koleksiyonlar">🗂️ Koleksiyon Merkezi</Link>
            {admin ? <Link className="btn primary" href="/yonetim/mevcut-oyunlar">🛠️ Serileri Yönet</Link> : null}
          </div>
        </Hero>
        <section className="statsGrid four premiumSeriesStats">
          <StatCard value={sıralıSeriGrupları.length} label="🎬 Toplam Seri" />
          <StatCard value={kovaSayısı('Devam Eden')} label="🟢 Devam Eden" />
          <StatCard value={kovaSayısı('Tamamlanan')} label="✅ Tamamlanan" />
          <StatCard value={kovaSayısı('Yakında')} label="⏳ Yakında" />
        </section>
        <form
          className="filterPanel seriesSortPanel"
          action="/seriler"
          method="get"
          onSubmit={(olay) => {
            olay.preventDefault();
            const veri = new FormData(olay.currentTarget);
            const sıra = String(veri.get('sort') || 'az');
            const q = String(veri.get('q') || '').trim();
            git(`/seriler?sort=${encodeURIComponent(sıra)}${q ? `&q=${encodeURIComponent(q)}` : ''}`);
          }}
        >
          <label>🔎 Seri ara
            <input className="input" name="q" defaultValue={params.get('q') || ''} placeholder="Seri adı (ör. It Takes Two)" />
          </label>
          <label>🔤 Seri / oyun sıralaması
            <select className="input" name="sort" defaultValue={params.get('sort') || 'az'}>
              <option value="akilli">🎯 Akıllı sıra</option>
              <option value="az">🔤 A’dan Z’ye</option>
              <option value="za">🔡 Z’den A’ya</option>
              <option value="numeric">🔢 0-9 önce</option>
              <option value="series">🎬 Seri sırasına göre</option>
              <option value="status">📌 Duruma göre</option>
              <option value="new">🗓️ Yeni çıkış önce</option>
            </select>
          </label>
          <div className="filterActions">
            <button className="btn primary" type="submit">🔤 Sırala</button>
            <Link className="btn secondary" href="/seriler?sort=az">🧹 A-Z Varsayılan</Link>
          </div>
        </form>
        {sıralıSeriGrupları.length ? (
          <>
            {kovalar.map(([başlık, açıklama, kova]) => {
              const satırlar = sıralıSeriGrupları.filter(([, videolar]) => seriKovası(videolar) === kova);
              if (!satırlar.length) return null;
              return (
                <section className="seriesBucket" key={kova}>
                  <SectionHead title={başlık} text={açıklama} />
                  <section className="seriesGrid proSeriesGrid premiumSeriesGrid">
                    {satırlar.map(([ad, videolar, meta]) => (
                      <SeriesPanel
                        key={ad}
                        ad={ad}
                        videolar={videolar}
                        sezonlar={meta?.sezonlar}
                        durum={kova}
                        admin={admin}
                      />
                    ))}
                  </section>
                </section>
              );
            })}
          </>
        ) : (
          <div className="empty">⚠️ Seri oluşturmak için önce oyun ekle.</div>
        )}
      </>
    );
  }

  function takvimSayfa() {
    return (
      <>
        <Hero
          badge={`📅 ${VERSION} • Public Yayın Takvimi`}
          badgeClass="green"
          className="calendarPublicHero"
          title="📅 Yayın Takvimi"
          text="Normal kullanıcılar ve ziyaretçiler yayınları artık liste gibi değil, ay bazlı gerçek takvim kutuları içinde takip eder."
        >
          <div className="actions">
            <Link className="btn primary" href="/ana-sayfa">🏠 Ana Sayfa</Link>
            <Link className="btn secondary" href="/oyun-arsivi">🎬 Videolar</Link>
            {admin ? <Link className="btn secondary" href="/yonetim/yayin-takvimi">🛠️ Takvimi Yönet</Link> : null}
          </div>
        </Hero>
        <CalendarGrid etkinlikler={etkinlikler} videolar={videolar} şimdi={şimdi} admin={admin} />
      </>
    );
  }

  function durumSayfa() {
    const kontroller = [
      ['🏠 Ana Sayfa', 'Hazır', 'Profesyonel vitrin, hızlı menü ve güncelleme paneli çalışıyor.'],
      ['🎬 Videolar', 'Hazır', 'Arama, durum, tür, seri filtresi ve dokuz sıralama modu (canlı yayın + video, en eski/en yeni dahil) arşivde.'],
      ['🎬 Seriler', 'Hazır', 'Premium seri kartları, kapak, ilerleme ve sıradaki bölüm bilgisi korunuyor.'],
      ['▶️ Siteden İzle', 'Hazır', 'YouTube video/playlist oynatıcı site içinde açılıyor.'],
      ['📘 Rehberler', 'Hazır', 'Site rehberi ve durum sayfası public kullanıcıya açık.'],
      ['🛠️ Bakım Modu', bakim ? 'Açık' : 'Kapalı', bakim ? 'Ziyaretçiler bakım ekranını görür; yetkili giriş bypass korunur.' : 'Site public kullanıma açık görünüyor.'],
      ['💾 Veri Durumu', 'Yerel mod', `${videolar.length} video tarayıcı yerel deposundan okundu.`],
      ['🛡️ Boş Ekran Koruması', 'Aktif', 'Veri boş olsa da güvenli boş durum mesajları gösterilir.'],
    ];
    const kontrolTonu = (durum) => (durum === 'Hazır' || durum === 'Kapalı' || durum === 'Aktif' ? 'green' : 'amber');
    const kontrolListesi = [
      'Ana sayfa boş ekrana düşmez',
      'Mobil/tablet/masaüstü buton taşmaları azaltıldı',
      'Kayıt ol / giriş yap / profil / çıkış bağlantıları korunuyor',
      'Yönetim bağlantıları yetkisiz kullanıcıya gizli',
      'Bakım modu açıkken yetkili giriş bypass korunuyor',
      `Güncelleme notları, status ve sürüm etiketi ${VERSION} olarak güncel`,
    ];
    const yaklaşanYayınlar = [...etkinlikler].sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')));
    return (
      <>
        <Hero
          badge={`🛠️ ${VERSION} • Site Durumu`}
          badgeClass="green"
          className="statusHero"
          title="📡 Site Durumu"
          text="Bu sayfa yerel veri durumu, yönetim yetkileri, video kayıtları, seri yönetimi, bakım modu ve güvenli yerel mod durumunu tek ekranda takip eder."
        >
          <div className="actions">
            <Link className="btn primary" href="/ana-sayfa">🏠 Ana Sayfa</Link>
            <Link className="btn secondary" href="/oyun-arsivi">🎬 Videolar</Link>
            <Link className="btn secondary" href="/site-rehberi">📘 Rehber</Link>
          </div>
        </Hero>
        <section className="archiveStats statusStats">
          <article><b>{videolar.length}</b><span>🎬 Video</span></article>
          <article><b>{seriAdları.length}</b><span>🎬 Seri</span></article>
          <article><b>{bölümToplamı}</b><span>▶️ Bölüm</span></article>
          <article><b>{notlar.length}</b><span>📝 Not</span></article>
        </section>
        <section className="publicStatusGrid">
          {kontroller.map(([başlık, durum, metin]) => (
            <article className="statusCheckCard" key={başlık}>
              <Pill tone={kontrolTonu(durum)}>{durum}</Pill>
              <h3>{başlık}</h3>
              <p>{metin}</p>
            </article>
          ))}
        </section>
        <section className="panel publishChecklist">
          <h2>✅ Yayın Öncesi Kontrol Listesi</h2>
          <div className="roadList">
            {kontrolListesi.map((madde) => <span className="done" key={madde}>{madde}</span>)}
          </div>
        </section>
        <section className="panel">
          <h2>📝 Son Güncellemeler</h2>
          <div className="miniList">
            {notlar.length
              ? notlar.slice(0, 6).map((not) => (
                  <article className="note" key={not.id}>
                    <Pill tone={String(not.status || '').includes('Plan') ? 'amber' : 'green'}>
                      {not.version || VERSION} • {not.status || 'Tamamlandı'}
                    </Pill>
                    <h3>{not.title}</h3>
                    <p>{not.summary || ''}</p>
                  </article>
                ))
              : <p className="muted">Henüz güncelleme notu yok. Yönetim panelinden not eklenebilir.</p>}
          </div>
        </section>
        <section className="panel">
          <h2>📅 Takvim Özeti</h2>
          {yaklaşanYayınlar.length
            ? yaklaşanYayınlar.slice(0, 4).map((etkinlik) => (
                <p className="activityItem" key={etkinlik.id}>
                  📅 {etkinlik.title || 'Yayın'} • {etkinlik.date || 'Tarih yok'} {etkinlik.time || ''}
                </p>
              ))
            : <p className="muted">Henüz yayın kaydı yok. Yönetimden takvim eklenebilir.</p>}
        </section>
      </>
    );
  }

  function rehberSayfa() {
    const bakımKartı = admin
      ? ['🛠️ Bakım ve Güvenlik', '🧰 Bakım modu açıldığında ziyaretçi bakım ekranını görür; yetkili giriş bypass korunur.', '/yonetim/bakim-modu', '🛠️ Aç']
      : ['🛠️ Bakım ve Güvenlik', '🧰 Bakım modu ve yetki durumu public durum sayfasından takip edilir.', '/status', '📡 Aç'];
    const kartlar = [
      ['🏠 Ana Sayfa', '✨ Büyük vitrin, hızlı arama, öne çıkan videolar, devam eden seriler ve son güncelleme burada görünür.', '/ana-sayfa', '🏠 Aç'],
      ['🎬 Videolar', '🔎 Arama, durum, tür, seri filtresi ve 🔤 A-Z / Z-A / 0-9 önce sıralama burada çalışır.', '/oyun-arsivi', '🎬 Aç'],
      ['🎬 Seriler', '▶️ Premium seri kartı, kapak, ilerleme, sıradaki bölüm ve yedi sıralama seçeneği burada bulunur.', '/seriler', '🎬 Aç'],
      ['🕰️ Seri Zaman Çizelgesi', '📅 Sezonlar gerçek oyun sırası ve kayıtlı yayın tarihleriyle dizilir; tarihsiz sezonlar işaretlenir.', '/seri-zaman-cizelgesi', '🕰️ Aç'],
      ['▶️ Siteden İzle', '📺 YouTube video veya oynatma listesi site içinde açılır.', '/izle', '▶️ Aç'],
      ['📺 Oynatma Listeleri', '📦 Seri, tür ve liste grupları aynı video verisinden hesaplanır; sayaçlar anında güncellenir.', '/koleksiyonlar', '📺 Aç'],
      bakımKartı,
    ];
    const notKartları = notlar.length
      ? notlar.slice(0, 6).map((not) => ({
          rozet: `${not.version || VERSION} • ${not.status || 'Tamamlandı'}`,
          ton: String(not.status || '').includes('Plan') ? 'amber' : 'green',
          başlık: not.title,
          metin: not.summary || '',
        }))
      : [{
          rozet: '📝 Beklemede',
          ton: 'amber',
          başlık: '📝 Henüz güncelleme notu yok',
          metin: 'Yönetim panelinden eklenecek ilk not burada görünür.',
        }];
    return (
      <>
        <Hero
          badge={`📘 Site Rehberi • ${VERSION}`}
          badgeClass="green"
          className="guideHero"
          title="📘 Hayatımız Oyun artık ne hale geldi?"
          text="🎬 Site; video arşivi, seri takibi, site içi izleme, oynatma listeleri, yayın takvimi, yerel veri modu ve güncelleme notlarını tek profesyonel panelde toplar."
          aside={(
            <div className="guideScore">
              <b>✅ {videolar.length}</b><span>🎬 video kaydı</span>
              <b>🎬 {seriAdları.length}</b><span>seri grubu</span>
              <b>▶️ {bölümToplamı}</b><span>bölüm kapasitesi</span>
            </div>
          )}
        />
        <section className="guideGrid">
          {kartlar.map(([başlık, metin, href, aksiyon]) => (
            <article className="guideCard" key={başlık}>
              <h2>{başlık}</h2><p>{metin}</p><Link className="miniBtn primary" href={href}>{aksiyon}</Link>
            </article>
          ))}
        </section>
        <section className="guideTimeline">
          <div className="sectionHead">
            <div>
              <h2>📝 Son durum özeti</h2>
              <p>📌 Güncelleme notları ve durum sayfası gerçek yerel kayıtlarla güncel tutulur.</p>
            </div>
          </div>
          {notKartları.map((not) => (
            <article className="guideNote" key={`${not.rozet}-${not.başlık}`}>
              <Pill tone={not.ton}>{not.rozet}</Pill>
              <h3>{not.başlık}</h3>
              <p>{not.metin}</p>
            </article>
          ))}
          <article className="guideNote">
            <Pill tone="amber">📅 Takvim</Pill>
            <h3>📅 {etkinlikler.length} yayın kaydı</h3>
            <p>Yayın takvimi şu an tarayıcı yerel deposunda saklanıyor; yönetimden eklenen planlar anında görünür.</p>
          </article>
        </section>
      </>
    );
  }

  function profilSayfa() {
    if (!oturum) {
      return (
        <EmptyState icon="👤" title="Giriş yapılmadı" text="Profilini görmek için giriş yap veya kayıt ol.">
          <Link className="btn primary" href="/giris-yap">🔐 Giriş Yap</Link>
          <Link className="btn" href="/kayit-ol">➕ Kayıt Ol</Link>
        </EmptyState>
      );
    }
    return (
      <>
        <Hero badge={`👤 ${VERSION} • Kişisel Profil`} title={`👤 ${oturum.displayName || oturum.email}`} text={`Rolün ${rolEtiketi(oturum.role, oturum.email)}. Fotoğrafın, favorilerin, izleme listen ve son izleme konumların yalnızca bu hesaba bağlı olarak bu tarayıcıda tutulur.`}>
          <div className="actions">
            {admin ? <Link className="btn primary" href="/yonetim">🛡️ Yönetim Paneli</Link> : null}
            <Link className="btn" href="/oyun-arsivi">🎬 Videolara Git</Link>
            <button className="btn danger" type="button" onClick={çıkış}>🚪 Çıkış Yap</button>
          </div>
        </Hero>
        <ProfilKarti
          oturum={oturum}
          foto={profilFotograflari[profilFotoAnahtarı()] || ''}
          onFoto={profilFotoKaydet}
          onFotoSil={profilFotoSil}
        />
        <section className="statsGrid four">
          <StatCard value={`${izlenenToplam}/${bölümToplamı}`} label="▶️ Bölüm İlerlemesi" />
          <StatCard value={videolar.filter((v) => v.watched > 0).length} label="🎬 İzlenen Video" />
          <StatCard value={rolEtiketi(oturum.role, oturum.email)} label="👑 Yetki" />
          <StatCard value={oturum.email || '—'} label="👤 E-posta" />
        </section>
        <section className="statsGrid four">
          <StatCard value={izlemeListesi.length} label="📌 İzleme Listem" />
          <StatCard value={favoriler.length} label="💚 Favorilerim" />
          <StatCard value={videoNotlari.filter((not) => izlemeListesi.includes(not.videoId)).length} label="🕒 Listemdeki Not" />
          <StatCard value={Object.keys(izlemeKonumlari).filter((kimlik) => izlemeListesi.includes(kimlik)).length} label="⏱️ Kaldığım Yer" />
        </section>
        <IzlemeIstatistikleri
          videolar={videolar}
          notlar={videoNotlari}
          favoriler={favoriler}
          izlemeListesi={izlemeListesi}
          konumlar={izlemeKonumlari}
        />
        <DevamEtPaneli
          videolar={videolar}
          konumlar={izlemeKonumlari}
          kapakURL={videoKapağı}
          profil
        />
        <IzlemeListesi
          videolar={videolar}
          favoriler={favoriler}
          izlemeListesi={izlemeListesi}
          onFavori={favoriDegistir}
          onListe={izlemeListesiDegistir}
          oturum={oturum}
        />
        <NotDefteri
          videolar={videolar}
          notlar={videoNotlari}
          konumlar={izlemeKonumlari}
        />
      </>
    );
  }

  function girişSayfa() {
    const { email, password, hatirla } = girisFormu;
    return (
      <section className="authShell">
        <div className="panel authCard">
          <aside className="authAside">
            <Badge>🔐 Hesap Erişimi</Badge>
            <h1>Hesabına giriş yap</h1>
            <p>Arşiv, seriler ve yayın takvimindeki ilerlemeni tek hesaptan yönet.</p>
            <ul className="authList">
              <li>🎬 Oyun arşivi ve bölüm ilerlemesi</li>
              <li>📅 Yayın takvimi ve güncellemeler</li>
              <li>🛡️ Rolüne göre yönetim paneli</li>
            </ul>
            <p className="authAsideNote">Veriler bu tarayıcıda yerel olarak tutulur; oturumun yalnızca senin seçtiğin süre boyunca saklanır.</p>
          </aside>
          <div className="authMain">
            <form
              className="authForm"
              onSubmit={(olay) => {
                olay.preventDefault();
                const eposta = email.trim().toLocaleLowerCase('tr');
                const hata = (mesaj) => { setGirisHata(mesaj); bildir(`⚠️ ${mesaj}`); };
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(eposta)) return hata('Geçerli bir e-posta adresi girin.');
                if (password.length < 3) return hata('Şifre en az 3 karakter olmalı.');
                const bulanan = kullanicilar.find((k) => String(k.email || '').toLocaleLowerCase('tr') === eposta) || null;
                const kurucuMu = eposta === ADMIN_EMAIL.toLocaleLowerCase('tr');
                if (!bulanan && !kurucuMu) return hata('Bu e-posta ile kayıtlı bir hesap bulunamadı.');
                if (bulanan && bulanan.password !== password) return hata('E-posta veya şifre hatalı.');
                const rol = kurucuMu ? 'kurucu' : (bulanan?.role || 'uye');
                if (!oturumuKaydet(oturumOluştur({
                  eposta,
                  ad: bulanan?.displayName || (kurucuMu ? 'Hayatımız Oyun Kurucu' : 'Hayatımız Oyun Üyesi'),
                  rol,
                }), hatirla)) return undefined;
                setGirisHata('');
                bildir('Giriş başarılı.');
                git(ADMIN_ROLES.includes(rol) ? '/yonetim' : '/ana-sayfa');
                return undefined;
              }}
            >
              <label className="authField">
                <span>E-posta</span>
                <input
                  className="input"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => { setGirisHata(''); setGirisFormu({ ...girisFormu, email: e.target.value }); }}
                  placeholder="ornek@eposta.com"
                />
              </label>
              <label className="authField">
                <span>Şifre</span>
                <span className="authInputWrap">
                  <input
                    className="input"
                    type={sifreGoster ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => { setGirisHata(''); setGirisFormu({ ...girisFormu, password: e.target.value }); }}
                    placeholder="En az 3 karakter"
                  />
                  <button className="authToggle" type="button" aria-label={sifreGoster ? 'Şifreyi gizle' : 'Şifreyi göster'} onClick={() => setSifreGoster(!sifreGoster)}>{sifreGoster ? '🙈' : '👁️'}</button>
                </span>
              </label>
              <label className="authRemember">
                <input type="checkbox" checked={hatirla} onChange={(e) => setGirisFormu({ ...girisFormu, hatirla: e.target.checked })} />
                <span><b>Beni hatırla</b><small>Tarayıcıyı yeniden açtığında da girişli kal.</small></span>
              </label>
              {girisHata ? <p className="authError" role="alert">{girisHata}</p> : null}
              <button className="btn primary authSubmit" type="submit">🔐 Giriş Yap</button>
              <p className="authSwitch">Henüz hesabın yok mu? <Link href="/kayit-ol">Kayıt Ol</Link></p>
            </form>
          </div>
        </div>
      </section>
    );
  }

  function kayıtSayfa() {
    const form = kayitFormu;
    const setForm = setKayitFormu;
    return (
      <section className="authShell">
        <div className="panel authCard">
          <aside className="authAside">
            <Badge>➕ Yeni Hesap</Badge>
            <h1>Kayıt Ol</h1>
            <p>Hesabını oluştur, arşivdeki yerini ve yönetim erişimini rolüne göre kazan.</p>
            <ul className="authList">
              <li>👤 Adını ve kanal adını kullan</li>
              <li>🔐 Şifren yerel olarak saklansın</li>
              <li>🎬 Hemen videolara göz at</li>
            </ul>
            <p className="authAsideNote">Kurucu rolü yalnızca ana kurucu e-postasına verilir; diğer hesaplar üye olarak açılır.</p>
          </aside>
          <div className="authMain">
            <form
              className="authForm"
              onSubmit={(olay) => {
                olay.preventDefault();
                const ad = form.displayName.trim();
                const eposta = form.email.trim().toLocaleLowerCase('tr');
                const hata = (mesaj) => { setKayitHata(mesaj); bildir(`⚠️ ${mesaj}`); };
                if (!ad) return hata('Ad / Kanal Adı gerekli.');
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(eposta)) return hata('Geçerli bir e-posta adresi girin.');
                if (form.password.length < 3) return hata('Şifre en az 3 karakter olmalı.');
                if (kullanicilar.some((k) => String(k.email || '').toLocaleLowerCase('tr') === eposta)) return hata('Bu e-posta zaten kayıtlı. Giriş yapabilirsin.');
                const rol = eposta === ADMIN_EMAIL.toLocaleLowerCase('tr') ? 'kurucu' : 'uye';
                const kullanici = { ...form, displayName: ad, email: eposta, role: rol, createdAt: new Date().toISOString() };
                const sonraki = [...kullanicilar, kullanici];
                if (!kaydet(STORAGE.users, sonraki)) return undefined;
                if (!oturumuKaydet(oturumOluştur({ eposta: kullanici.email, ad: kullanici.displayName, rol }), true)) return undefined;
                setKullanicilar(sonraki);
                setKayitHata('');
                bildir('Kayıt oluşturuldu.');
                git(ADMIN_ROLES.includes(rol) ? '/yonetim' : '/ana-sayfa');
                return undefined;
              }}
            >
              <label className="authField">
                <span>Ad / Kanal Adı</span>
                <input
                  className="input"
                  required
                  autoComplete="name"
                  value={form.displayName}
                  onChange={(e) => { setKayitHata(''); setForm({ ...form, displayName: e.target.value }); }}
                  placeholder="Kanal adın"
                />
              </label>
              <label className="authField">
                <span>E-posta</span>
                <input
                  className="input"
                  type="email"
                  required
                  autoComplete="email"
                  value={form.email}
                  onChange={(e) => { setKayitHata(''); setForm({ ...form, email: e.target.value }); }}
                  placeholder="ornek@eposta.com"
                />
              </label>
              <label className="authField">
                <span>Şifre</span>
                <span className="authInputWrap">
                  <input
                    className="input"
                    type={sifreGoster ? 'text' : 'password'}
                    required
                    autoComplete="new-password"
                    value={form.password}
                    onChange={(e) => { setKayitHata(''); setForm({ ...form, password: e.target.value }); }}
                    placeholder="En az 3 karakter"
                  />
                  <button className="authToggle" type="button" aria-label={sifreGoster ? 'Şifreyi gizle' : 'Şifreyi göster'} onClick={() => setSifreGoster(!sifreGoster)}>{sifreGoster ? '🙈' : '👁️'}</button>
                </span>
                <small className="authHint">En az 3 karakter kullan.</small>
              </label>
              {kayitHata ? <p className="authError" role="alert">{kayitHata}</p> : null}
              <button className="btn primary authSubmit" type="submit">➕ Kayıt Ol</button>
              <p className="authSwitch">Zaten hesabın var mı? <Link href="/giris-yap">Giriş Yap</Link></p>
            </form>
          </div>
        </div>
      </section>
    );
  }

  function izleSayfa() {
    const seriAdı = params.get('series') || '';
    const listeId = params.get('liste') || '';
    const listeKaydı = listeId
      ? (oynatmaListeleri.find((liste) => liste.id === listeId) || null)
      : null;
    // Oyun 1'in 1.Bölüm'den son bölümüne, ardından oyun 2'nin ilk bölümünden
    // son bölümüne geçen gerçek sıra; karışık alfabetik/tarih sırası kullanılmaz.
    const sıralıKayıtlar = seriAdı ? izlemeSırası(videolar, youtubeListeleri, seriAdı) : [];
    // Oynatma listesinden gelenler YouTube listesindeki gerçek sırayı korur.
    const listeSırası = listeKaydı ? listeKaydı.videolar : [];
    const sıralı = seriAdı ? sıralıKayıtlar.map(({ kayıt }) => kayıt) : listeSırası;
    const istenenId = params.get('id') || '';
    const seçiliId = aktifIzlemeId || istenenId;
    const video = (seriAdı || listeId)
      ? (sıralı.find((v) => v.id === seçiliId) || sıralı[0] || null)
      : (videolar.find((v) => v.id === seçiliId) || null);
    if (!video) {
      return <EmptyState icon="▶️" title="Video bulunamadı" text="Videolar arasında kayıtlı video yok."><Link className="btn primary" href="/oyun-arsivi">🎬 Videolara Dön</Link></EmptyState>;
    }
    // Kuyruk, URL'de seri parametresi olmasa bile videonun kendi gerçek seri adından türetilir.
    const kuyrukAdı = String(seriAdı || video.seriesName || '').trim();
    const kuyruk = listeKaydı
      ? listeSırası.map((kayıt, indis) => ({ no: indis + 1, kayıt, oyun: '' }))
      : (kuyrukAdı ? izlemeSırası(videolar, youtubeListeleri, kuyrukAdı) : []);
    const sıra = sıralı.findIndex((v) => v.id === video.id);
    const sonraki = sıra >= 0 ? sıralı[sıra + 1] : null;
    const kimlik = String(video.youtubeId || '').match(/^[\w-]{11}$/)?.[0] || '';
    // Tiyatro modu, hız ve altyazı URL'de tutulur; sonraki bölüme geçildiğinde
    // aynıOynatıcıdaAç() diğer parametreleri koruduğu için tercihler kaybolmaz.
    const tiyatro = params.get('theater') === '1';
    const altyazı = ['tr', 'en'].includes(params.get('subtitle') || '') ? params.get('subtitle') : '';
    const hızSeçenekleri = [0.75, 1, 1.25, 1.5, 2];
    const hızAdayı = Number(params.get('speed') || 1);
    const hız = hızSeçenekleri.includes(hızAdayı) ? hızAdayı : 1;
    const gömmeTemel = youtubeGömme(video.youtubeUrl || video.playlistUrl || '')
      || (kimlik ? `https://www.youtube.com/embed/${kimlik}` : '');
    const gömme = gömmeTemel
      ? `${gömmeTemel}${gömmeTemel.includes('?') ? '&' : '?'}enablejsapi=1&cc_load_policy=${altyazı ? 1 : 0}${altyazı ? `&cc_lang_pref=${encodeURIComponent(altyazı)}` : ''}`
      : '';
    const bölümler = seriAdı && sıralıKayıtlar.length
      ? sıralıKayıtlar
      : (listeKaydı && listeSırası.length
        ? listeSırası.map((kayıt, indis) => ({ no: indis + 1, kayıt, oyun: '' }))
        : Array.from({ length: Number(video.episodes || 0) }, (_, indis) => ({ no: indis + 1, kayıt: null, oyun: '' })));
    // Jenerik/bitiş atlaması yalnızca bu videonun gerçek zaman damgalı notlarından üretilir.
    const buVideoNotlari = videoNotlari.filter((not) => not.videoId === video.id);
    const jenerikNot = buVideoNotlari
      .filter((not) => /jenerik|intro|açılış|acilis|opening/i.test(String(not.metin || '')))
      .sort((a, b) => Number(a.saniye || 0) - Number(b.saniye || 0))[0] || null;
    const bitisNot = buVideoNotlari
      .filter((not) => /outro|bitiş|bitis|jenerik son|final/i.test(String(not.metin || '')))
      .sort((a, b) => Number(b.saniye || 0) - Number(a.saniye || 0))[0] || null;
    function izlemeParametresi(değişken, değer) {
      const hedef = new URLSearchParams(queryKey);
      if (değer) hedef.set(değişken, değer);
      else hedef.delete(değişken);
      router.replace(`/izle?${hedef.toString()}`, { scroll: false });
    }
    function aynıOynatıcıdaAç(id, devamEt = false) {
      if (!id || id === video.id) return;
      setAktifIzlemeId(id);
      setOynaticiZaman(0);
      // Yeni iframe hazır olmadan seekTo gönderilmemesi için durum sıfırlanır.
      setOynaticiHazir(false);
      devamKomutuRef.current = '';
      sonKonumKaydi.current = { videoId: '', saniye: 0 };
      const hedef = new URLSearchParams(queryKey);
      hedef.set('id', id);
      if (devamEt && Number(izlemeKonumlari[id]?.saniye || 0) > 0) hedef.set('devam', '1');
      else hedef.delete('devam');
      router.replace(`/izle?${hedef.toString()}`, { scroll: false });
    }
    return (
      <>
        <Hero
          badge={`▶️ ${tiyatro ? 'Tiyatro Modu' : 'Gömülü Oynatıcı'} • ${VERSION}`}
          title={listeKaydı ? listeKaydı.ad : (seriAdı || video.seriesName || video.title)}
          text={listeKaydı
            ? `${listeSırası.length} gerçek video YouTube listesi sırasıyla oynatılır. "${video.title}" şu an açık.`
            : (seriAdı ? `${sıralı.length} gerçek bölüm oyun sırasıyla oynatılır: oyun 1'in 1.Bölüm'den son bölümüne, sonra oyun 2. "${video.title}" şu an açık.` : (video.description || 'Bu video için açıklama eklenmedi.'))}
        >
          <div className="actions">
            {sonraki ? (
              <button className="btn primary" type="button" onClick={() => aynıOynatıcıdaAç(sonraki.id)}>⏭️ Sonraki: {sonraki.title}</button>
            ) : null}
            <button className={`btn${tiyatro ? ' primary' : ''}`} type="button" onClick={() => izlemeParametresi('theater', tiyatro ? '' : '1')}>
              {tiyatro ? '↩️ Normal Görünüm' : '🎭 Tiyatro Modu'}
            </button>
            <Link className="btn" href={`/oyun-detay?id=${encodeURIComponent(video.id)}`}>📖 Video Detayı</Link>
            {listeKaydı ? <Link className="btn" href="/koleksiyonlar">📺 Listelere Dön</Link> : null}
            {listeKaydı?.youtubeUrl ? <a className="btn" href={listeKaydı.youtubeUrl} target="_blank" rel="noreferrer">📺 YouTube Listesi</a> : null}
            <Link className="btn" href="/seriler">🎬 Serilere Dön</Link>
            <Link className="btn" href="/oyun-arsivi">🎬 Videolara Dön</Link>
          </div>
        </Hero>
        <section className={`watchLayout${tiyatro ? ' tiyatroModu' : ''}`}>
          <div className="playerKutu">
            <article className="panel playerPanel">
            {gömme
              ? <iframe key={gömme} title={video.title} src={gömme} allow="accelerometer; autoplay; clipboard-write; encrypted-media" allowFullScreen />
              : <EmptyState icon="▶️" title="Video bağlantısı yok" text="Yönetimden gerçek YouTube bağlantısı ekleyebilirsin." />}
            {gömme ? (
              <div className="playerKontroller" role="group" aria-label="Oynatıcı kontrolleri">
                <span className="playerKontrolEtiket">⚡ Hız</span>
                {hızSeçenekleri.map((değer) => (
                  <button
                    className={`miniBtn${hız === değer ? ' active' : ''}`}
                    key={değer}
                    type="button"
                    aria-label={`Oynatma hızı ${değer} kat`}
                    aria-pressed={hız === değer}
                    onClick={() => izlemeParametresi('speed', değer === 1 ? '' : String(değer))}
                  >
                    {değer}×
                  </button>
                ))}
                <label className="playerKontrolEtiket">
                  💬 Altyazı
                  <select name="subtitle" aria-label="Altyazı dili" value={altyazı} onChange={(olay) => izlemeParametresi('subtitle', olay.target.value)}>
                    <option value="">Kapalı</option>
                    <option value="tr">Türkçe</option>
                    <option value="en">İngilizce</option>
                  </select>
                </label>
                {jenerikNot ? (
                  <button
                    className="miniBtn"
                    type="button"
                    aria-label={`Jeneriği atla, ${saniyeEtiketi(jenerikNot.saniye)} anına git`}
                    onClick={() => notaAtla(Number(jenerikNot.saniye || 0))}
                  >
                    ⏭️ Jeneriği Atla · {saniyeEtiketi(jenerikNot.saniye)}
                  </button>
                ) : null}
                {bitisNot ? (
                  <button
                    className="miniBtn"
                    type="button"
                    aria-label={`Bitiş bölümüne atla, ${saniyeEtiketi(bitisNot.saniye)} anına git`}
                    onClick={() => notaAtla(Number(bitisNot.saniye || 0))}
                  >
                    ⏭️ Bitişe Atla · {saniyeEtiketi(bitisNot.saniye)}
                  </button>
                ) : null}
              </div>
            ) : null}
            </article>
          </div>
          <aside className="panel episodeSidebar">
            <h2>▶️ {listeKaydı ? listeKaydı.ad : (seriAdı || 'Bölümler')}</h2>
            {bölümler.map(({ no, kayıt, oyun }, indis) => {
              const yeniOyun = Boolean(oyun && bölümler[indis - 1]?.oyun !== oyun);
              const içerik = kayıt ? (
                <button
                  className={`episodeRow${kayıt.id === video.id ? ' active' : ''}${Number(kayıt.watched || 0) >= Number(kayıt.episodes || 0) && Number(kayıt.episodes || 0) > 0 ? ' watched' : ''}`}
                  type="button"
                  onClick={() => aynıOynatıcıdaAç(kayıt.id)}
                  aria-label={`${oyun || 'Video'} ${no}. bölüm: ${kayıt.title}`}
                >
                  <b>{no}</b><span>{kayıt.title}</span>
                </button>
              ) : (
                <div className={no <= video.watched ? 'episodeRow watched' : 'episodeRow'} key={`bos-${no}`}>
                  <b>{no}</b><span>{no}. Bölüm</span>
                </div>
              );
              return (
                <Fragment key={kayıt?.id || `bos-${no}`}>
                  {yeniOyun ? <h3 className="episodeGroupTitle">🎞️ {oyun}</h3> : null}
                  {içerik}
                </Fragment>
              );
            })}
            {!bölümler.length ? <p className="muted">Bölüm eklenmedi.</p> : null}
          </aside>
        </section>
        <SonrakiBolumKuyrugu
          kayıtlar={kuyruk}
          aktifId={video.id}
          konumlar={izlemeKonumlari}
          onAç={aynıOynatıcıdaAç}
        />
        <VideoNotlari
          videolar={videolar}
          notlar={videoNotlari}
          aktifVideoId={video.id}
          oynaticiZaman={oynaticiZaman}
          sonKonum={izlemeKonumlari[video.id] || null}
          onDevam={notaAtla}
          hazir={oynaticiHazir}
          onKaydet={videoNotuKaydet}
          onSil={videoNotuSil}
          onAtla={notaAtla}
        />
        {izlemeOzeti?.videoId === video.id ? (
          <section className="panel izlemeOzeti" aria-label="İzleme özeti">
            <div className="sectionHead compact">
              <div>
                <h2>📊 İzleme Özeti</h2>
                <p>Oynatıcı gerçek olarak bittiğinde bu oturumun verilerinden oluşturuldu; tahmin veya örnek içerik yok.</p>
              </div>
              <span className="badge">GERÇEK VERİ</span>
            </div>
            <div className="ozetSatirlari">
              <span><b>🎬 Video</b> {video.title}</span>
              {kuyrukAdı ? <span><b>🎞️ Seri / Liste</b> {kuyrukAdı}</span> : null}
              <span><b>⏱️ Bu oturum</b> {saniyeEtiketi(izlemeOzeti.oturumSaniye)}</span>
              <span><b>📍 Son oynatma konumu</b> {saniyeEtiketi(izlemeOzeti.saniye)}</span>
              <span><b>🕒 Kayıtlı not</b> {buVideoNotlari.length}</span>
            </div>
            <div className="actions">
              {sonraki ? <button className="btn primary" type="button" onClick={() => aynıOynatıcıdaAç(sonraki.id)}>⏭️ Sonraki: {sonraki.title}</button> : null}
              <button className="btn" type="button" onClick={() => setIzlemeOzeti(null)}>✖️ Özeti Kapat</button>
            </div>
          </section>
        ) : null}
        <AciklamaTaslagi video={video} notlar={videoNotlari} />
      </>
    );
  }

  function detaySayfa() {
    const video = videolar.find((v) => v.id === (params.get('id') || ''));
    if (!video) {
      return (
        <EmptyState icon="📖" title="Video bulunamadı" text="Videolar arasında kayıtlı video yok.">
          <Link className="btn primary" href="/oyun-arsivi">🎬 Videolara Dön</Link>
          {admin ? <Link className="btn" href="/yonetim/oyun-ekle">➕ Video Ekle</Link> : null}
        </EmptyState>
      );
    }
    return (
      <>
        <Hero badge={`📖 ${VERSION} • Video Detayı`} title={video.title} text={video.description || 'Açıklama eklenmedi.'}>
          <div className="actions">
            <Link className="btn primary" href={`/izle?id=${encodeURIComponent(video.id)}`}>▶️ Siteden İzle</Link>
            {video.playlistUrl ? <a className="btn" href={video.playlistUrl} target="_blank" rel="noreferrer">YouTube Aç</a> : null}
            {admin ? <Link className="btn" href={`/yonetim/oyun-duzenle?id=${encodeURIComponent(video.id)}`}>Videoyu Düzenle</Link> : null}
          </div>
        </Hero>
        <section className="statsGrid four">
          <StatCard value={`${video.watched}/${video.episodes}`} label="▶️ Bölüm Takibi" />
          <StatCard value={video.seriesName || 'Serisiz'} label="🎬 Seri" />
          <StatCard value={video.genre || '—'} label="🎭 Tür" />
          <StatCard value={video.releaseDate ? tarih(video.releaseDate) : '—'} label="📅 Tarih" />
        </section>
        <section className="panel">
          <h2>🎭 Açıklama</h2>
          <p>{video.description || 'Açıklama eklenmedi.'}</p>
          {video.tags ? <div className="tags">{video.tags.split(',').map((etiket) => <span key={etiket}>{etiket.trim()}</span>)}</div> : null}
        </section>
      </>
    );
  }

  function yonetimPaneli() {
    const kartlar = [
      ['/yonetim/onay-merkezi', '✅', 'Onay Merkezi', 'Bekleyen öneri, seri kararı ve tekrar kayıtlarının salt okunur özeti.'],
      ['/yonetim/youtube-yeni', '🆕', 'YouTube Yeni İçerikler', 'Kanalın son yayınlarını salt okunur çeker; arşive otomatik yazmaz.'],
      ['/yonetim/oyun-ekle', '➕', 'Video Ekle', 'Kartlı form, tür, seri ve YouTube oynatma listesi alanları.'],
      ['/yonetim/mevcut-oyunlar', '🎬', 'Videolar', 'Kayıtlı videoları kontrol et, düzenle veya sil.'],
      ['/koleksiyonlar', '📺', 'Oynatma Listeleri', 'Seri, tür ve liste sayaçlarını kontrol et.'],
      ['/yonetim/seri-cakisma', '⚖️', 'Seri Çakışması', 'Gerçek liste adaylarını incele ve seri kararını onayla.'],
      ['/yonetim/icerik-onerileri', '📨', 'İçerik Önerileri', 'Editör önerilerini onayla veya reddet.'],
      ['/yonetim/istatistikler', '📊', 'İstatistikler', 'Gerçek kayıtlardan tür, seri ve yayın dağılımı.'],
      ['/yonetim/bolum-takibi', '▶️', 'Bölüm Takibi', 'Bölüm ilerlemesini takip et.'],
      ['/yonetim/duzenleme-takibi', '✂️', 'Düzenleme Takibi', 'Canlı yayınları, videoları ve gerçek listeleri çek; serilere uygula.'],
      ['/yonetim/yayin-takvimi', '📅', 'Takvim', 'Manuel yayın tarihleri ve video linkleri.'],
      ['/yonetim/guncelleme-notlari', '📝', 'Güncellemeler', 'Sürüm kayıtlarını ve durumlarını düzenle.'],
      ['/yonetim/bakim-modu', '🛠️', 'Bakım', 'Ziyaretçi bakım ekranına al.'],
      ['/yonetim/kullanicilar', '👥', 'Kullanıcılar', 'Kayıtlı kullanıcılar ve yetkiler.'],
      ['/yonetim/veri-sagligi', '💾', 'Veri Sağlığı', 'Yerel veri durumu ve yedek.'],
      ['/yonetim/supabase', '🗄️', 'Supabase', 'Türkçe tablolar, yükleme, çekme ve bağlantı testi.'],
      ['/yetkili-rehberi', '👑', 'Yetkili Rehberi', 'Roller, erişim sınıfları ve güvenlik kuralları.'],
    ];
    return (
      <AdminShell title="🛡️ Yönetim Merkezi" pathname={pathname} admin={admin} oturum={oturum} maintenance={bakim}>
        <div className="actions adminActions">
          <Link className="btn primary" href="/yonetim/oyun-ekle">Yeni Video Ekle</Link>
          <button className="btn" type="button" disabled={Boolean(kanalDurum)} onClick={panelKanalÇek}>
            {kanalDurum ? '⏳ Kanal taranıyor' : '📥 YouTube Kanalını Çek'}
          </button>
          <Link className="btn primary" href="/yonetim/youtube-yeni">🆕 Yeni İçerikleri Çek</Link>
          <Link className="btn" href="/yonetim/duzenleme-takibi">✂️ Düzenleme Takibi</Link>
          <Link className="btn" href="/yonetim/mevcut-oyunlar">Videolar</Link>
          <Link className="btn" href="/yonetim/kullanicilar">Kullanıcıları Yönet</Link>
          <button className="btn" type="button" onClick={jsonYedekle}>💾 JSON Yedekle</button>
        </div>
        <section className="statsGrid">
          <StatCard value={videolar.length} label="Toplam Video" />
          <StatCard value={videolar.filter((v) => v.status === 'Devam Eden').length} label="Devam Eden" />
          <StatCard value={videolar.filter((v) => v.status === 'Tamamlanan').length} label="Tamamlanan" />
          <StatCard value={oynatmaListeleri.length} label="Oynatma Listesi" />
          <StatCard value={bölümToplamı} label="Bölüm" />
          <StatCard value={etkinlikler.length} label="Takvim" />
          <StatCard value={notlar.length} label="Not" />
          <StatCard value={bakim ? 'Açık' : 'Kapalı'} label="Bakım" />
        </section>
        <SectionHead title="Hızlı İşlemler" text="Tüm yönetim araçları tek panel içinden açılır." />
        <section className="adminCards">
          {kartlar.map(([href, ikon, başlık, metin]) => (
            <Link className="adminCard" href={href} key={href}><b>{ikon} {başlık}</b><span>{metin}</span></Link>
          ))}
        </section>
      </AdminShell>
    );
  }

  function yonetimVideolar() {
    function kopyala(video) {
      const kopya = videoNormallaştır({ ...video, id: '', title: `${video.title} (Kopya)` });
      if (videolarıKaydet([...videolar, kopya], 'Video kopyalandı', kopya.title)) bildir('Video kopyalandı.');
    }
    function sil(video) {
      if (!window.confirm(`"${video.title}" videosunu silmek istediğine emin misin?`)) return;
      if (videolarıKaydet(videolar.filter((v) => v.id !== video.id), 'Video silindi', video.title)) bildir('Video silindi.');
    }
    function topluDurum(ids, durum) {
      if (videolarıKaydet(
        videolar.map((v) => (ids.includes(v.id) ? { ...v, status: durum } : v)),
        'Toplu durum güncellendi',
        `${ids.length} video → ${durum}`,
      )) bildir(`${ids.length} video "${durum}" olarak işaretlendi.`);
    }
    function topluSil(ids) {
      if (!window.confirm(`${ids.length} video kalıcı olarak silinecek. Devam edilsin mi?`)) return;
      if (videolarıKaydet(videolar.filter((v) => !ids.includes(v.id)), 'Toplu silme', `${ids.length} video`)) bildir(`${ids.length} video silindi.`);
    }
    // Sihirbaz yalnızca seçili kimliklere dokunur; tek yazım ve tek aktivite kaydı üretir.
    function topluAlan(ids, patch, alanEtiketi) {
      const anahtar = Object.keys(patch)[0];
      if (!anahtar || !ids.length) return;
      const sonraki = videolar.map((video) => (ids.includes(video.id) ? { ...video, [anahtar]: patch[anahtar] } : video));
      if (videolarıKaydet(sonraki, 'Toplu alan güncellendi', `${ids.length} video • ${alanEtiketi || anahtar}`)) {
        bildir(`${ids.length} video için ${alanEtiketi || anahtar} güncellendi.`);
      }
    }
    function yerelVeridenÇek() {
      const kayıtlar = oku(STORAGE.videos, []);
      setVideolar(kayıtlar);
      bildir(`Yerel kayıtlar yeniden okundu: ${kayıtlar.length} video.`);
    }
    return (
      <AdminShell title="🎬 Videolar" pathname={pathname} admin={admin} oturum={oturum} maintenance={bakim}>
        <SectionHead
          title="Mevcut Videolar"
          text={`${videolar.length} kayıt listeleniyor. Veri durumu: yerel depolama aktif; kayıtlar bu tarayıcıda tutulur. Sayfa açılınca ve “Yerel Veriden Çek” butonuna basınca kayıtlar yeniden okunur.`}
        >
          <Link className="btn primary" href="/yonetim/oyun-ekle">Yeni Video</Link>
          <button className="btn" type="button" onClick={yerelVeridenÇek}>Yerel Veriden Çek</button>
          <Link className="btn" href="/koleksiyonlar">Oynatma Listeleri</Link>
          <Link className="btn" href="/yonetim/oynatma-listeleri">Oynatma Listelerini Yönet</Link>
          <Link className="btn" href="/yonetim/seriler">Serileri Yönet</Link>
          <Link className="btn" href="/yonetim/bolum-takibi">Bölüm Takibi</Link>
        </SectionHead>
        {videolar.length ? (
          <AdminVideoTable
            videolar={videolar}
            onTopluDurum={topluDurum}
            onTopluSil={topluSil}
            onTopluAlan={topluAlan}
            onKopyala={kopyala}
            onSil={sil}
            onSırala={(ids) => {
              const sıra = new Map(ids.map((id, indis) => [id, indis]));
              const sonraki = [...videolar].sort((a, b) => (sıra.get(a.id) ?? 9999) - (sıra.get(b.id) ?? 9999));
              videolarıKaydet(sonraki, 'Video sırası kaydedildi', `${sonraki.length} video`);
              // Başarı mesajı videolarıKaydet içinde gerçek yazıma bağlıdır.
            }}
          />
        ) : (
          <EmptyState icon="🎬" title="Henüz video yok" text="Kayıtlı video yok. Bu durum korunur; sayfa yenilenince demo videolar geri gelmez.">
            <Link className="btn primary" href="/yonetim/oyun-ekle">➕ Video Ekle</Link>
          </EmptyState>
        )}
      </AdminShell>
    );
  }

  // Onay, youtubeId birincil anahtarıyla kalıcı hale gelir; sonraki senkronizasyonlarda korunur.
  function seriKarariVer(kayit, ad) {
    // Karar, otomatik eşleşmeyle aynı kanonik adla saklanır; sonraki senkronizasyon korur.
    const seçilen = kanonikSeriAdı(String(ad || '').trim());
    if (!kayit?.youtubeId || !seçilen) return false;
    const sonKararlar = { ...seriKararlari, [kayit.youtubeId]: seçilen };
    const sonraki = videolar.map((video) => (
      video.id === kayit.videoId ? { ...video, seriesName: seçilen, seriElle: false } : video
    ));
    if (!yaz(STORAGE.seriCakismalari, sonKararlar)) {
      bildir(YAZIM_HATASI);
      return false;
    }
    if (!videolarıKaydet(sonraki, 'Seri çakışması onaylandı', `${kayit.baslik || kayit.youtubeId} → ${seçilen}`)) {
      yaz(STORAGE.seriCakismalari, seriKararlari);
      return false;
    }
    setSeriKararlari(sonKararlar);
    bildir(`✅ "${kayit.baslik || kayit.youtubeId}" → ${seçilen}`);
    return true;
  }
  function seriKarariKaldir(kayit) {
    if (!kayit?.youtubeId) return false;
    const sonKararlar = { ...seriKararlari };
    delete sonKararlar[kayit.youtubeId];
    const geri = kayit.otomatikSeri || kayit.otomatik;
    const sonraki = videolar.map((video) => (
      video.id === kayit.videoId ? { ...video, seriesName: geri, seriElle: false } : video
    ));
    if (!yaz(STORAGE.seriCakismalari, sonKararlar)) {
      bildir(YAZIM_HATASI);
      return false;
    }
    if (!videolarıKaydet(sonraki, 'Seri çakışması kararı kaldırıldı', `${kayit.baslik || kayit.youtubeId} → ${geri}`)) {
      yaz(STORAGE.seriCakismalari, seriKararlari);
      return false;
    }
    setSeriKararlari(sonKararlar);
    bildir(`↩️ Otomatik eşleşme geri alındı: ${geri}`);
    return true;
  }

  function yonetimSeriler() {
    function seriyiKaydet({ eskiAd, yeniAd, sıralıIdler, sezonHaritası = {} }) {
      if (!sıralıIdler.length) {
        bildir('⚠️ Kaydedilecek video seçili değil; değişiklik yapılmadı.');
        return false;
      }
      const sıraHaritası = Object.fromEntries(sıralıIdler.map(({ id, order }) => [id, order]));
      const sonraki = videolar.map((video) => {
        if (sıraHaritası[video.id] !== undefined) {
          const sezon = sezonHaritası[video.id] || {};
          return {
            ...video,
            seriesName: yeniAd,
            seriesOrder: String(sıraHaritası[video.id]),
            sezonAdı: String(sezon.ad || '').trim(),
            sezonNo: Math.max(0, Number(sezon.no || 0)),
            seriElle: true,
          };
        }
        // Seçimi kaldırılan videolar eski seride kalmasın; ad değiştiyse de
        // eski seriye ait kalan kayıtlar serisiz hale gelsin. Video silinmez.
        if (eskiAd && video.seriesName === eskiAd) {
          return { ...video, seriesName: '', seriesOrder: '', seriElle: true };
        }
        return video;
      });
      return videolarıKaydet(sonraki, 'Seri kaydedildi', `${yeniAd} • ${sıralıIdler.length} video`);
    }
    function seriyiSil(ad) {
      const hedef = String(ad || '').trim();
      if (!hedef) return;
      const etkilenen = videolar.filter((video) => video.seriesName === hedef).length;
      if (videolarıKaydet(
        videolar.map((video) => (
          video.seriesName === hedef
            ? { ...video, seriesName: '', seriesOrder: '', seriElle: true }
            : video
        )),
        'Seri silindi',
        `${hedef} • ${etkilenen} video seriden çıkarıldı`,
      )) bildir(`🗑️ "${hedef}" serisi silindi; ${etkilenen} video serisiz kaldı.`);
    }
    function videoyuSeridenÇıkar(id) {
      const video = videolar.find((kayıt) => kayıt.id === id);
      if (!video) return;
      if (videolarıKaydet(
        videolar.map((kayıt) => (
          kayıt.id === id ? { ...kayıt, seriesName: '', seriesOrder: '', seriElle: true } : kayıt
        )),
        'Video seriden çıkarıldı',
        video.title,
      )) bildir(`➖ "${video.title}" seriden çıkarıldı.`);
    }
    function videoyuKalıcıSil(id) {
      const video = videolar.find((kayıt) => kayıt.id === id);
      if (!video) return false;
      return videolarıKaydet(
        videolar.filter((kayıt) => kayıt.id !== id),
        'Video silindi',
        video.title,
      );
    }
    return (
      <AdminShell title="🎬 Seriler" pathname={pathname} admin={admin} oturum={oturum} maintenance={bakim}>
        <AdminSeriesManager
          videolar={videolar}
          baslangicSeri={params.get('seri') || ''}
          baslangicSezonNo={Math.max(0, Number(params.get('sezonNo') || params.get('sezon') || 0) || 0)}
          onKaydet={seriyiKaydet}
          onSil={seriyiSil}
          onVideoÇıkar={videoyuSeridenÇıkar}
          onVideoSil={videoyuKalıcıSil}
          onBildir={bildir}
        />
      </AdminShell>
    );
  }

  function yonetimOynatmaListeleri() {
    function listeleriSırala(ids) {
      const sıra = new Map(ids.map((id, indis) => [String(id), indis]));
      const sonraki = [...oynatmaListeleri]
        .sort((a, b) => (sıra.get(String(a.id)) ?? 9999) - (sıra.get(String(b.id)) ?? 9999));
      if (!kaydet(STORAGE.oynatmaListeleri, sonraki, `📺 ${sonraki.length} oynatma listesinin sırası kaydedildi.`)) return false;
      setYoutubeListeleri(sonraki);
      return true;
    }
    function görünümüKaydet(sonraki, başarı = '') {
      if (!kaydet(STORAGE.oynatmaListeleriGorunumu, sonraki, başarı)) return false;
      setListeGörünümü(sonraki);
      return true;
    }
    function listeyiDüzenle(id, yeniAd) {
      const anahtar = String(id || '');
      const ad = String(yeniAd || '').trim();
      if (!anahtar || !ad) return bildir('⚠️ Liste adı gerekli.');
      return görünümüKaydet(
        { ...listeGörünümü, adlar: { ...listeGörünümü.adlar, [anahtar]: ad } },
        `✏️ Liste adı "${ad}" olarak kaydedildi.`,
      );
    }
    function listeyiSil(id) {
      const anahtar = String(id || '');
      if (!anahtar) return;
      return görünümüKaydet(
        {
          ...listeGörünümü,
          gizli: [...new Set([...(listeGörünümü.gizli || []), anahtar])],
        },
        '🗑️ liste yerel görünümden kaldırıldı; YouTube kaynağı değişmedi.',
      );
    }
    return (
      <AdminShell title="📺 Oynatma Listeleri" pathname={pathname} admin={admin} oturum={oturum} maintenance={bakim}>
        <AdminPlaylistManager
          listeler={oynatmaListeleri}
          onSırala={listeleriSırala}
          onDüzenle={listeyiDüzenle}
          onSil={listeyiSil}
          onYenile={() => youtubeListeleriYenile()}
          listeDurum={listeDurum}
        />
      </AdminShell>
    );
  }

  function videoFormu() {
    const düzenleniyor = Boolean(params.get('id') || '');
    const form = videoTaslak;
    const setForm = setVideoTaslak;
    const durumuNormallaştır = (değer) => {
      const ham = String(değer || '').trim();
      const eşleşen = STATUSES.find((durum) => durum.toLocaleLowerCase('tr') === ham.toLocaleLowerCase('tr') || ham.includes(durum));
      return eşleşen || ham || 'Planlandı';
    };
    const etiketler = String(form.tags || '').split(',').map((etiket) => etiket.trim()).filter(Boolean);
    // Öneriler gerçek RAWG türü + gerçek YouTube başlıklarından türetilir.
    // form.tags'a yalnızca kullanıcı onayladığında yazılır.
    const etiketÖnerileri = etiketÖnerileriÜret({
      genre: form.genre,
      başlıklar: [form.title, ...bölümÖnerileri.map((bölüm) => bölüm.baslik), ...kanalVideolar.map((video) => video.baslik)],
      mevcut: form.tags,
    });
    const etiketiDeğiştir = (etiket) => {
      setForm((güncel) => {
        const seçiliEtiketler = String(güncel.tags || '').split(',').map((secili) => secili.trim()).filter(Boolean);
        const sonraki = seçiliEtiketler.includes(etiket)
          ? seçiliEtiketler.filter((secili) => secili !== etiket)
          : [...seçiliEtiketler, etiket];
        return { ...güncel, tags: sonraki.join(', ') };
      });
    };
    async function rawgÇek() {
      const ad = String(form.title || '').trim();
      if (!ad) {
        bildir('🔍 RAWG için önce video adını yaz.');
        return false;
      }
      setDışApiDurum('rawg');
      try {
        // "🔍 Çek" her zaman yazılan video adını arar. Önceki çekimden kalan
        // rawgId/rawgSlug, yeni bir aramada eski oyunu döndürmesin diye kullanılmaz.
        const sonuç = await dışApiGet(`/api/rawg?ad=${encodeURIComponent(ad)}`);
        const oyun = sonuç.oyun || {};
        setForm((güncel) => ({
          ...güncel,
          title: oyun.title || güncel.title,
          seriesName: oyun.seriesName || güncel.seriesName,
          cover: oyun.cover || güncel.cover,
          releaseDate: oyun.releaseDate || güncel.releaseDate,
          genre: oyun.genre || güncel.genre,
          platforms: oyun.platforms || güncel.platforms,
          rawgId: oyun.rawgId || güncel.rawgId,
          rawgSlug: oyun.rawgSlug || güncel.rawgSlug,
          steamAppId: oyun.steamAppId || güncel.steamAppId,
          score: oyun.score || güncel.score,
          description: güncel.description || oyun.aciklama || '',
          metaSource: oyun.title ? 'RAWG' : güncel.metaSource,
        }));
        bildir(oyun.title
          ? `✅ RAWG: ${oyun.title} bilgileri dolduruldu.`
          : `⚠️ RAWG'de "${ad}" için kayıt bulunamadı; alanlar değiştirilmedi.`);
        return Boolean(oyun.title);
      } catch (hata) {
        bildir(`⚠️ ${hata.message || 'RAWG çekimi başarısız.'}`);
        return false;
      } finally {
        setDışApiDurum('');
      }
    }
    // Karşılaştırma paneli yalnızca okur; dönen oyun formu değiştirmez.
    async function rawgKarsilastirmaÇek(ad) {
      const sonuç = await dışApiGet(`/api/rawg?ad=${encodeURIComponent(ad)}`);
      return sonuç?.oyun || {};
    }
    function rawgFarklariUygula(patch, farkSayisi) {
      setForm((güncel) => ({ ...güncel, ...patch, metaSource: 'RAWG' }));
      bildir(`✅ ${farkSayisi} RAWG farkı forma uygulandı; kaydı elle onaylayabilirsin.`);
    }
    async function youtubeÇek(sadeceSayi = false) {
      const bağlantı = String(form.playlistUrl || '').trim();
      if (!bağlantı) {
        bildir('📺 Önce YouTube playlist bağlantısını yaz.');
        return false;
      }
      setDışApiDurum(sadeceSayi ? 'youtubeSayi' : 'youtube');
      try {
        const sonuç = await dışApiGet(`/api/youtube?playlist=${encodeURIComponent(bağlantı)}`);
        const sayı = Number(sonuç.videoSayisi || 0);
        const bölümler = Array.isArray(sonuç.bolumler) ? sonuç.bolumler : [];
        if (!sadeceSayi) setBölümÖnerileri(bölümler);
        if (sayı) setForm((güncel) => ({ ...güncel, episodes: sayı }));
        bildir(`📺 ${sonuç.baslik || 'Playlist'}: ${sayı} bölüm bulundu.${sonuç.kesik ? ` İlk ${bölümler.length} başlık listelendi.` : ''}`);
        return true;
      } catch (hata) {
        bildir(`⚠️ ${hata.message || 'YouTube çekimi başarısız.'}`);
        return false;
      } finally {
        setDışApiDurum('');
      }
    }
    async function birleşikÇek() {
      if (!String(form.title || '').trim()) return bildir('⚡ Birleşik çekim için önce video adını yaz.');
      if (!String(form.playlistUrl || '').trim()) return bildir('⚡ Birleşik çekim için playlist bağlantısını da yaz.');
      setDışApiDurum('birlesik');
      const rawgTamam = await rawgÇek();
      setDışApiDurum('birlesik');
      const youtubeTamam = await youtubeÇek(false);
      setDışApiDurum('');
      if (rawgTamam && youtubeTamam) {
        bildir('⚡ RAWG ve YouTube çekimleri tamamlandı; alanları kontrol edebilirsin.');
      } else {
        bildir(`⚡ Birleşik çekim kısmen tamamlandı: RAWG ${rawgTamam ? '✅' : '❌'}, YouTube ${youtubeTamam ? '✅' : '❌'}. Kota doluysa biraz sonra tekrar dene.`);
      }
      return undefined;
    }
    async function kanalTara() {
      setKanalDurum('tara');
      try {
        const sonuç = await dışApiGet(`/api/youtube/kanal?kanal=${encodeURIComponent(YOUTUBE_KANAL_URL)}`);
        const videolarGelen = Array.isArray(sonuç.videolar) ? sonuç.videolar : [];
        setKanalVideolar(videolarGelen);
        bildir(videolarGelen.length
          ? `📥 ${sonuç.toplam || videolarGelen.length} gerçek kanal videosu bulundu; birini forma alabilirsin.`
          : '📥 Kanalda aktarılabilir video bulunamadı.');
      } catch (hata) {
        // Kanal kotaya takılırsa daha önce çekilen gerçek playlist bölümleri aktarım listesine girer.
        const yedekBölümler = Array.isArray(bölümÖnerileri) ? bölümÖnerileri : [];
        const yedekVideolar = yedekBölümler.map((bölüm) => ({
          id: bölüm.videoId,
          baslik: bölüm.baslik,
          thumbnail: bölüm.thumbnail,
          url: bölüm.url,
          yayinTarihi: '',
          canli: false,
          kaynak: 'Playlist',
        }));
        setKanalVideolar(yedekVideolar);
        const mesaj = hata.message || 'Kanal taraması başarısız.';
        bildir(yedekVideolar.length
          ? `⚠️ ${mesaj} Kotaya takıldığı için gerçek playlist bölümleri listelendi.`
          : `⚠️ ${mesaj}`);
      } finally {
        setKanalDurum('');
      }
      return undefined;
    }
    function kanaldanAktar(video) {
      setForm((güncel) => ({
        ...güncel,
        title: String(video.baslik || güncel.title || '').trim(),
        cover: video.thumbnail || güncel.cover,
        releaseDate: tarihGirdi(video.yayinTarihi) || güncel.releaseDate,
        metaSource: video.kaynak === 'Playlist' ? 'YouTube Playlist' : 'YouTube Kanal',
        rawgId: '',
        rawgSlug: '',
        steamAppId: '',
      }));
      bildir(`📥 "${video.baslik}" formu dolduruldu. RAWG meta'sı için 🔍 Çek'e basabilirsin.`);
    }
    return (
      <AdminShell title={düzenleniyor ? '✏️ Videoyu Düzenle' : '➕ Video Ekle'} pathname={pathname} admin={admin} oturum={oturum} maintenance={bakim}>
        <form
          className="panel formGrid proForm"
          onSubmit={(olay) => {
            olay.preventDefault();
            if (!form.title.trim()) return bildir('🎬 Video adı gerekli.');
            const kayıtlı = düzenleniyor ? videolar.find((v) => v.id === form.id) : null;
            const seriDeğişti = kayıtlı
              ? String(kayıtlı.seriesName || '').trim() !== String(form.seriesName || '').trim()
                || String(kayıtlı.seriesOrder || '').trim() !== String(form.seriesOrder || '').trim()
                || String(kayıtlı.sezonAdı || '').trim() !== String(form.sezonAdı || '').trim()
                || Math.max(0, Number(kayıtlı.sezonNo || 0)) !== Math.max(0, Number(form.sezonNo || 0))
              : Boolean(String(form.seriesName || '').trim() || String(form.sezonAdı || '').trim() || Number(form.sezonNo || 0));
            // Formda seri alanı elle düzenlendiğinde otomatik YouTube eşleşmesinin
            // kaydı geri almasını engelle; seriElle yalnızca bu durumda işaretlenir.
            const video = videoNormallaştır({
              ...form,
              status: durumuNormallaştır(form.status),
              id: form.id || uid(),
              ...(seriDeğişti ? { seriElle: true } : {}),
            });
            const sonraki = düzenleniyor
              ? videolar.map((v) => (v.id === video.id ? video : v))
              : [...videolar, video];
            // Editör arşive doğrudan yazmaz; önerisi onay kuyruğuna gider.
            if (editorMu(oturum)) {
              const öneri = {
                id: uid('oner'),
                video,
                yeni: !düzenleniyor,
                öneren: oturum?.email || 'Bilinmeyen',
                tarih: new Date().toISOString(),
              };
              const bekleyen = [öneri, ...oneriler];
              if (!kaydet(STORAGE.oneriler, bekleyen, '📨 Önerin onaya gönderildi; arşiv değişmedi.', 'İçerik önerisi gönderildi', video.title)) return undefined;
              setOneriler(bekleyen);
              git('/yonetim/icerik-onerileri');
              return undefined;
            }
            if (!videolarıKaydet(sonraki, düzenleniyor ? 'Video güncellendi' : 'Video eklendi', form.title.trim())) return undefined;
            bildir(düzenleniyor ? 'Video güncellendi.' : 'Video eklendi.');
            const geriSorgu = new URLSearchParams(queryKey);
            const donusSerisi = String(geriSorgu.get('seri') || '').trim();
            const donusSezonu = Math.max(0, Number(geriSorgu.get('sezonNo') || 0) || 0);
            const donus = geriSorgu.get('donus') === 'seriler' && donusSerisi
              ? `/yonetim/seriler?seri=${encodeURIComponent(donusSerisi)}${donusSezonu ? `&sezon=${donusSezonu}` : ''}`
              : '/yonetim/mevcut-oyunlar';
            git(donus);
            return undefined;
          }}
        >
          <input type="hidden" name="id" value={form.id} />
          <div className="formSection full">
            <span className="formStep">01</span>
            <div>
              <h2 className="formSectionTitle">Temel Bilgiler</h2>
              <p className="formSectionNote">Video adı, durum, tür ve seri alanları ayrı tutulur.</p>
            </div>
          </div>
          <div className="field full">
            <label htmlFor="video-adi">🎬 Video Adı</label>
            <div className="inputRow">
              <input
                id="video-adi"
                className="input"
                required
                value={form.title}
                onChange={(e) => {
                  const yeniAd = e.target.value;
                  setForm((güncel) => ({
                    ...güncel,
                    title: yeniAd,
                    ...(String(yeniAd).trim() !== String(güncel.title || '').trim()
                      ? { rawgId: '', rawgSlug: '', steamAppId: '' }
                      : {}),
                  }));
                }}
                placeholder="Örn: Alan Wake"
              />
              <button
                className="btn"
                type="button"
                disabled={Boolean(dışApiDurum)}
                onClick={rawgÇek}
              >
                {dışApiDurum === 'rawg' || dışApiDurum === 'birlesik' ? '⏳ Çekiliyor' : '🔍 Çek'}
              </button>
              <button
                className="btn primary"
                type="button"
                disabled={Boolean(dışApiDurum)}
                onClick={birleşikÇek}
              >
                {dışApiDurum === 'birlesik' ? '⏳ İkisi çekiliyor' : '⚡ Birleşik Çek'}
              </button>
            </div>
          </div>
          <div className="field">
            <span>📌 Durum</span>
            <input type="hidden" value={form.status} />
            <div className="statusButtons" role="group" aria-label="Durum">
              {STATUSES.map((durum) => (
                <button
                  className={`statusChoice${form.status === durum ? ' active' : ''}`}
                  key={durum}
                  type="button"
                  onClick={() => setForm({ ...form, status: durum })}
                >
                  {STATUS_EMOJİ[durum]} {durum}
                </button>
              ))}
            </div>
          </div>
          <label className="field">🏷️ Tür / Kategori
            <input className="input" value={form.genre} onChange={(e) => setForm({ ...form, genre: e.target.value })} placeholder="Korku, Aksiyon, Macera" />
            <small className="fieldNote">{GENRES.map((tür) => `${GENRE_EMOJİ[tür]} ${tür}`).join(' • ')}</small>
          </label>
          <label className="field">🎞️ Seri Adı<input id="video-seri-adi" name="seriesName" className="input" value={form.seriesName || ''} onChange={(e) => setForm({ ...form, seriesName: e.target.value })} placeholder="Seri adı" /></label>
          <label className="field">🔢 Sezon No<input name="sezonNo" className="input" type="number" min="0" value={Math.max(0, Number(form.sezonNo || 0))} onChange={(e) => setForm({ ...form, sezonNo: Math.max(0, Number(e.target.value) || 0) })} placeholder="Örn: 4" /></label>
          <label className="field">🎞️ Sezon Adı<input name="sezonAdı" className="input" value={form.sezonAdı || ''} onChange={(e) => setForm({ ...form, sezonAdı: e.target.value })} placeholder="Örn: Uncharted 4: A Thief's End" /></label>
          <label className="field">📅 Çıkış Tarihi
            <input
              className="input"
              type="date"
              lang="tr"
              value={tarihGirdi(form.releaseDate)}
              onChange={(e) => setForm({ ...form, releaseDate: e.target.value })}
            />
            <small className="fieldNote">🗓️ {form.releaseDate ? tarih(form.releaseDate) : 'Gün - Ay - Yıl seç'}</small>
          </label>
          <label className="field">🔢 Toplam Bölüm<input className="input" type="number" min="0" value={form.episodes} onChange={(e) => setForm({ ...form, episodes: Number(e.target.value) })} /></label>
          <label className="field">▶️ Kaldığımız Bölüm<input className="input" type="number" min="0" value={form.watched} onChange={(e) => setForm({ ...form, watched: Number(e.target.value) })} /></label>
          <label className="field full">🎮 Platformlar<input className="input" value={form.platforms} onChange={(e) => setForm({ ...form, platforms: e.target.value })} placeholder="PC, PlayStation 5, Xbox" /></label>
          <div className="formSection full">
            <span className="formStep">02</span>
            <div>
              <h2 className="formSectionTitle">Görseller</h2>
              <p className="formSectionNote">Kapak görseli ayrı alanda yönetilir.</p>
            </div>
          </div>
          <label className="field full">🖼️ Kapak URL<input className="input" value={form.cover} onChange={(e) => setForm({ ...form, cover: e.target.value })} placeholder="https://.../kapak.jpg" /></label>
          <div className="formSection full">
            <span className="formStep">03</span>
            <div>
              <h2 className="formSectionTitle">Etiketler ve Kaynaklar</h2>
              <p className="formSectionNote">Etiketler otomatik kaydedilmez. Önerileri görüp onayladıkların eklenir.</p>
            </div>
          </div>
          <div className="field full">
            <span>🏷️ Etiketler</span>
            <div className="tagChoices" role="group" aria-label="Etiketler">
              {HAZIR_ETIKETLER.map((etiket) => {
                const seçili = etiketler.includes(etiket);
                return (
                  <button
                    className={`tagChoice${seçili ? ' active' : ''}`}
                    key={etiket}
                    type="button"
                    onClick={() => etiketiDeğiştir(etiket)}
                  >
                    {seçili ? '✓ ' : '+ '}{etiket}
                  </button>
                );
              })}
            </div>
            <small className="fieldNote">Seçili etiketler: {etiketler.length ? etiketler.join(', ') : 'Henüz etiket seçilmedi.'}</small>
            {etiketÖnerileri.length ? (
              <div className="etiketOnerileri" role="group" aria-label="Önerilen etiketler">
                <b>✨ Önerilen etiketler ({etiketÖnerileri.length})</b>
                <p className="fieldNote">Gerçek RAWG türü ve YouTube başlıklarından türetildi. Onaylamadan forma veya kayda eklenmez.</p>
                <div className="tagChoices">
                  {etiketÖnerileri.map((etiket) => (
                    <button className="tagChoice" key={etiket} type="button" onClick={() => etiketiDeğiştir(etiket)}>+ {etiket}</button>
                  ))}
                </div>
                <button className="miniBtn" type="button" onClick={() => etiketÖnerileri.forEach((etiket) => etiketiDeğiştir(etiket))}>✅ Tümünü onayla</button>
              </div>
            ) : null}
          </div>
          <label className="field full">📺 YouTube Playlist URL
            <input className="input" value={form.playlistUrl} onChange={(e) => setForm({ ...form, playlistUrl: e.target.value })} placeholder="https://youtube.com/playlist?list=..." />
            <small className="fieldNote">🔗 Bağlantı kayda eklenir; bölüm listesi sunucudaki YouTube API ile çekilir.</small>
          </label>
          <div className="panel kanalPanel full">
            <h2>📥 Kanal Taramasından Aktar</h2>
            <p>Kanalın gerçek videoları taranır; birini seçtiğinde başlık, kapak ve yayın tarihi forma aktarılır. Shorts videoları atlanır. Kanal kotaya takılırsa son çekilen gerçek playlist bölümleri yedek liste olarak kullanılır.</p>
            <div className="actions">
              <button
                className="btn"
                type="button"
                disabled={kanalDurum === 'tara' || Boolean(dışApiDurum)}
                onClick={kanalTara}
              >
                {kanalDurum === 'tara' ? '⏳ Kanal taranıyor' : '🔄 Kanalı Tara'}
              </button>
              {kotaRozeti()}
            </div>
            {kanalVideolar.length ? (
              <div className="kanalVideolar">
                {kanalVideolar.slice(0, 20).map((video) => (
                  <div className="kanalVideo" key={video.id}>
                    {video.thumbnail ? <img src={video.thumbnail} alt="" loading="lazy" referrerPolicy="no-referrer" /> : null}
                    <div className="kanalVideoMetin">
                      <b>{video.baslik}</b>
                      <small>{tarihGirdi(video.yayinTarihi) || 'Tarih yok'}{video.canli ? ' • Canlı yayın' : ''}</small>
                    </div>
                    <button className="miniBtn" type="button" onClick={() => kanaldanAktar(video)}>Forma Al</button>
                  </div>
                ))}
              </div>
            ) : (
              <small className="fieldNote">Henüz kanal taraması yapılmadı. Kanal taranınca gerçek video listesi burada görünür.</small>
            )}
          </div>
          <div className="panel youtubePanel full">
            <h2>📺 YouTube Playlist Paneli</h2>
            <p>Playlist bağlantısından gerçek bölüm başlıkları ve toplam bölüm sayısı çekilir. API anahtarı yalnızca sunucuda tutulur; tarayıcıya gönderilmez.</p>
            <div className="actions">
              <button
                className="btn primary"
                type="button"
                disabled={Boolean(dışApiDurum)}
                onClick={() => youtubeÇek(false)}
              >
                {dışApiDurum === 'youtube' || dışApiDurum === 'birlesik' ? '⏳ Bölümler çekiliyor' : '📥 Oynatma Listesi Bölümlerini Çek'}
              </button>
              <button
                className="btn"
                type="button"
                disabled={Boolean(dışApiDurum)}
                onClick={() => youtubeÇek(true)}
              >
                {dışApiDurum === 'youtubeSayi' ? '⏳ Sorgulanıyor' : '🔢 Sadece Bölüm Sayısını Doldur'}
              </button>
              {kotaRozeti()}
            </div>
            {youtubeDurum.istek >= 30 && !youtubeDurum.kotaDolu ? (
              <small className="fieldNote kotaUyari">⚠️ Bugün {youtubeDurum.istek} YouTube isteği yapıldı; günlük kota dolabilir.</small>
            ) : null}
            {youtubeDurum.kotaDolu ? (
              <small className="fieldNote kotaUyari">🔋 YouTube günlük kotası doldu. Kanal/playlist çekimleri kota yenilenince çalışır.</small>
            ) : null}
            <small className="fieldNote">{form.playlistUrl ? '🔗 Playlist bağlantısı hazır.' : 'Playlist bekleniyor.'}</small>
            {bölümÖnerileri.length ? (
              <div className="bolumOnerileri">
                <b>📑 Çekilen bölümler ({bölümÖnerileri.length})</b>
                <ol>
                  {bölümÖnerileri.slice(0, 10).map((bölüm, sıra) => (
                    <li key={`${bölüm.videoId || 'bolum'}-${sıra}`}>
                      {bölüm.thumbnail ? <img className="bolumThumb" src={bölüm.thumbnail} alt="" loading="lazy" referrerPolicy="no-referrer" /> : null}
                      <a href={bölüm.url} target="_blank" rel="noreferrer">{bölüm.baslik || 'Başlıksız bölüm'}</a>
                    </li>
                  ))}
                </ol>
                <small className="fieldNote">Toplam bölüm sayısı formdaki alanlara yazıldı; başlıklar yalnızca önizleme için gösterilir.</small>
              </div>
            ) : (
              <p className="fieldNote">Henüz bölüm listesi yok. Oynatma listesi bağlantısı ekleyip bölümleri çekebilirsin.</p>
            )}
          </div>
          <label className="field">🆔 RAWG ID<input className="input" value={form.rawgId} onChange={(e) => setForm({ ...form, rawgId: e.target.value })} placeholder="RAWG ID" /></label>
          <label className="field">🔗 RAWG Slug<input className="input" value={form.rawgSlug} onChange={(e) => setForm({ ...form, rawgSlug: e.target.value })} placeholder="rawg-slug" /></label>
          <label className="field">🎮 Steam App ID<input className="input" value={form.steamAppId} onChange={(e) => setForm({ ...form, steamAppId: e.target.value })} placeholder="Steam ID" /></label>
          <label className="field">⭐ Puan<input className="input" type="number" min="0" max="10" step="0.1" value={form.score} onChange={(e) => setForm({ ...form, score: e.target.value })} placeholder="0 - 10" /></label>
          <label className="field full">📚 Meta Kaynağı<input className="input" value={form.metaSource} onChange={(e) => setForm({ ...form, metaSource: e.target.value })} placeholder="RAWG / Steam / Yerel meta" /></label>
          <div className="panel metaPanel full">
            <h2>📚 Meta Paneli</h2>
            <p>Oyun adından kapak, çıkış tarihi, tür, seri, platform ve puan önerisi RAWG'den alınır. Anahtar yalnızca sunucuda tutulur; kayıt bulunamazsa alanlar değiştirilmez.</p>
            <div className="actions">
              <button
                className="btn"
                type="button"
                disabled={dışApiDurum === 'rawg'}
                onClick={rawgÇek}
              >
                {dışApiDurum === 'rawg' ? '⏳ RAWG sorgulanıyor' : '🔍 RAWG / Meta Çek'}
              </button>
              <button
                className="btn"
                type="button"
                onClick={() => bildir('⚠️ Steam API anahtarı tanımlı değil; kontrol yapılamadı.')}
              >
                🎮 Steam Kontrol
              </button>
              <button
                className="btn"
                type="button"
                onClick={() => {
                  setForm({ ...form, metaSource: form.metaSource || 'Yerel' });
                  bildir('🛡️ Yerel meta kaynağı seçildi; dış veri çekilmedi.');
                }}
              >
                🛡️ Yerel Güvenli Doldur
              </button>
            </div>
            <small className="fieldNote">{form.metaSource ? `📚 Meta kaynağı: ${form.metaSource}.` : 'Meta bekleniyor.'}</small>
          </div>
          <AdminRawgKarsilastirma
            form={form}
            onCek={rawgKarsilastirmaÇek}
            onUygula={rawgFarklariUygula}
            onBildir={bildir}
          />
          <div className="formSection full">
            <span className="formStep">04</span>
            <div>
              <h2 className="formSectionTitle">Hikaye ve Karakter/Mekan</h2>
              <p className="formSectionNote">İlk kutu oyunun gerçek hikayesi, ikinci kutu karakterler, mekanlar ve atmosfer için kullanılır.</p>
            </div>
          </div>
          <label className="field full">📖 Oyun Hikayesi
            <textarea className="input textarea" rows="5" value={form.story} onChange={(e) => setForm({ ...form, story: e.target.value })} placeholder="Oyunun ana hikayesini gerçekçi şekilde yaz" />
          </label>
          <label className="field full">🎭 Karakterler / Mekanlar / Atmosfer
            <textarea className="input textarea" rows="5" value={form.characters} onChange={(e) => setForm({ ...form, characters: e.target.value })} placeholder="Ana karakterler, önemli mekanlar, atmosfer ve bölüm yapısı" />
          </label>
          <div className="panel storyPanel full">
            <h2>✨ Hikaye Atölyesi</h2>
            <p>Tür ve platform saymak yerine karakter, görev, atmosfer ve bölüm takibi odaklı Türkçe metin üretilir. Bu kurulumda otomatik üretim yoktur; metni sen yazarsın.</p>
            <div className="actions">
              <button
                className="btn primary"
                type="button"
                onClick={() => bildir('⚠️ Otomatik hikaye üretimi için API anahtarı tanımlı değil; metni elle yazabilirsin.')}
              >
                ✨ Profesyonel Hikaye Oluştur
              </button>
              <button
                className="btn"
                type="button"
                onClick={() => bildir('⚠️ Düzen oluşturma için API anahtarı tanımlı değil; mevcut metni düzenleyebilirsin.')}
              >
                ✍️ Hikayeyi Düzen Oluştur
              </button>
            </div>
            <small className="fieldNote">{form.story || form.characters ? '📝 Metin alanların hazır; kaydetmeye devam edebilirsin.' : 'Hikaye bekleniyor.'}</small>
          </div>
          <div className="full actions">
            <button className="btn primary" type="submit">💾 Videoyu Kaydet</button>
            <Link className="btn" href="/yonetim/mevcut-oyunlar">↩️ Vazgeç</Link>
          </div>
        </form>
      </AdminShell>
    );
  }

  function yonetimGenel(rota) {
    if (rota === '/yonetim/youtube-yeni') {
      return (
        <AdminShell title="🆕 YouTube Yeni İçerikler" pathname={pathname} admin={admin} oturum={oturum} maintenance={bakim}>
          <AdminYoutubeYeni
            videolar={videolar}
            kayıt={youtubeYeni}
            durum={youtubeYeniDurum}
            istekSayisi={youtubeDurum.istek}
            kotaDolu={youtubeDurum.kotaDolu}
            onCek={youtubeYeniÇek}
            limit={12}
          />
        </AdminShell>
      );
    }
    if (rota === '/yonetim/onay-merkezi') {
      return (
        <AdminShell title="✅ Onay Merkezi" pathname={pathname} admin={admin} oturum={oturum} maintenance={bakim}>
          <AdminOnayMerkezi
            oneriler={oneriler}
            cakismaSatirlari={seriCakismaSatirlari}
            videolar={videolar}
          />
        </AdminShell>
      );
    }
    if (rota === '/yonetim/bolum-takibi') {
      return (
        <AdminShell title="▶️ Bölüm Takibi" pathname={pathname} admin={admin} oturum={oturum} maintenance={bakim}>
          <AdminEpisodeTracker
            videolar={videolar}
            onKaydet={videolarıKaydet}
          />
        </AdminShell>
      );
    }
    if (rota === '/yonetim/duzenleme-takibi') {
      return (
        <AdminShell title="✂️ Düzenleme Takibi" pathname={pathname} admin={admin} oturum={oturum} maintenance={bakim}>
          <AdminDuzenlemeTakibi
            kayit={düzenleme}
            kanalUrl={YOUTUBE_KANAL_URL}
            kanalDurum={kanalDurum}
            onCek={() => kanalÇek()}
            onSenkronize={() => youtubeSenkronize()}
            onDurumDegistir={düzenlemeDurumDegistir}
          />
        </AdminShell>
      );
    }
    function öneriyiOnayla(id) {
      if (!onayYetkili(oturum)) return bildir('⚠️ Bu işlem için kurucu veya yönetici onayı gerekli.');
      const öneri = oneriler.find((kayıt) => kayıt.id === id);
      if (!öneri?.video?.id) return false;
      const varMi = videolar.some((video) => video.id === öneri.video.id);
      const sonraki = varMi
        ? videolar.map((video) => (video.id === öneri.video.id ? öneri.video : video))
        : [...videolar, öneri.video];
      const kalan = oneriler.filter((kayıt) => kayıt.id !== id);
      if (!yaz(STORAGE.oneriler, kalan)) return bildir(YAZIM_HATASI);
      if (!videolarıKaydet(sonraki, 'İçerik önerisi onaylandı', `${öneri.video.title} • ${öneri.öneren}`)) {
        yaz(STORAGE.oneriler, oneriler);
        return false;
      }
      setOneriler(kalan);
      bildir(`✅ "${öneri.video.title}" arşive kaydedildi.`);
      return true;
    }
    function öneriyiReddet(id) {
      if (!onayYetkili(oturum)) return bildir('⚠️ Bu işlem için kurucu veya yönetici onayı gerekli.');
      const kalan = oneriler.filter((kayıt) => kayıt.id !== id);
      if (!kaydet(STORAGE.oneriler, kalan, '🗑️ Öneri reddedildi; arşiv değişmedi.', 'İçerik önerisi reddedildi', id)) return false;
      setOneriler(kalan);
      return true;
    }
    if (rota === '/yonetim/icerik-onerileri') {
      return (
        <AdminShell title="📨 İçerik Önerileri" pathname={pathname} admin={admin} oturum={oturum} maintenance={bakim}>
          <AdminIcerikOnerileri
            oneriler={oneriler}
            onayYetkili={onayYetkili(oturum)}
            onOnayla={öneriyiOnayla}
            onReddet={öneriyiReddet}
          />
        </AdminShell>
      );
    }
    if (rota === '/yonetim/seri-cakisma') {
      return (
        <AdminShell title="⚖️ Seri Çakışması" pathname={pathname} admin={admin} oturum={oturum} maintenance={bakim}>
          <AdminSeriCakisma
            satirlar={seriCakismaSatirlari}
            listeSayisi={youtubeListeleri.length}
            onKarar={seriKarariVer}
            onKaldir={seriKarariKaldir}
            onBildir={bildir}
          />
        </AdminShell>
      );
    }
    if (rota === '/yonetim/istatistikler') {
      return (
        <AdminShell title="📊 İstatistikler" pathname={pathname} admin={admin} oturum={oturum} maintenance={bakim}>
          <AdminIstatistikler
            videolar={videolar}
            etkinlikler={etkinlikler}
            listeler={youtubeListeleri}
            cakismaSayisi={seriCakismaSatirlari.length}
            bekleyenOneri={oneriler.length}
          />
        </AdminShell>
      );
    }
    if (rota === '/yonetim/haftalik-ozet') {
      return (
        <AdminShell title="🗓️ Haftalık Özet" pathname={pathname} admin={admin} oturum={oturum} maintenance={bakim}>
          <AdminHaftalikOzet
            aktiviteler={aktiviteler}
            etkinlikler={etkinlikler}
            videolar={videolar}
            videoNotlari={videoNotlari}
            favoriler={favoriler}
            izlemeListesi={izlemeListesi}
            oneriler={oneriler}
            onBildir={bildir}
          />
        </AdminShell>
      );
    }
    if (rota === '/yonetim/yayin-takvimi') {
      async function bildirimleriAc() {
        if (typeof window === 'undefined' || !('Notification' in window)) {
          return bildir('⚠️ Bu tarayıcı masaüstü bildirimlerini desteklemiyor.');
        }
        const izin = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
        if (izin !== 'granted') return bildir('⚠️ Bildirim izni verilmedi; hatırlatma kurulmadı.');
        if (!yaz(STORAGE.bildirimTercihi, true)) return bildir(YAZIM_HATASI);
        setBildirimIzni(true);
        return bildir('🔔 Gerçek yayınlardan 15 dakika önce hatırlatma açıldı.');
      }
      function bildirimleriKapat() {
        if (!yaz(STORAGE.bildirimTercihi, false)) return bildir(YAZIM_HATASI);
        setBildirimIzni(false);
        return bildir('🔕 Yayın hatırlatmaları kapatıldı; zamanlayıcılar kaldırıldı.');
      }
      function yayınıKaydet(etkinlik) {
        const sonraki = [...etkinlikler, etkinlik];
        if (!kaydet(STORAGE.events, sonraki, 'Yayın eklendi.', 'Yayın eklendi', etkinlik.title)) return false;
        setEtkinlikler(sonraki);
        return true;
      }
      function yayınıSil(id) {
        const sonraki = etkinlikler.filter((etkinlik) => etkinlik.id !== id);
        if (!kaydet(STORAGE.events, sonraki, 'Yayın silindi.', 'Yayın silindi', id)) return false;
        setEtkinlikler(sonraki);
        return true;
      }
      function yerelTakvimiÇek() {
        const kayıtlar = oku(STORAGE.events, []);
        setEtkinlikler(kayıtlar);
        bildir(`Yerel takvim yeniden okundu: ${kayıtlar.length} yayın.`);
      }
      return (
        <AdminShell title="📅 Takvim" pathname={pathname} admin={admin} oturum={oturum} maintenance={bakim}>
          <AdminCalendarManager
            etkinlikler={etkinlikler}
            şimdi={şimdi}
            bildirimIzni={bildirimIzni}
            onBildirimAc={bildirimleriAc}
            onBildirimKapat={bildirimleriKapat}
            onKaydet={yayınıKaydet}
            onSil={yayınıSil}
            onYenile={yerelTakvimiÇek}
            onBildir={bildir}
          />
        </AdminShell>
      );
    }
    if (rota === '/yonetim/guncelleme-notlari') {
      function güncellemeKaydet(not) {
        const sonraki = [not, ...notlar];
        if (!kaydet(STORAGE.notes, sonraki, 'Güncelleme eklendi.', 'Güncelleme eklendi', `${not.version} • ${not.title}`)) return false;
        setNotlar(sonraki);
        return true;
      }
      function güncellemeSil(id) {
        const sonraki = notlar.filter((not) => not.id !== id);
        if (!kaydet(STORAGE.notes, sonraki, 'Güncelleme silindi.', 'Güncelleme silindi', id)) return false;
        setNotlar(sonraki);
        return true;
      }
      function yerelNotlarıÇek() {
        const kayıtlar = oku(STORAGE.notes, []);
        setNotlar(kayıtlar);
        bildir(`Yerel güncellemeler yeniden okundu: ${kayıtlar.length} kayıt.`);
      }
      return (
        <AdminShell title="📝 Güncellemeler" pathname={pathname} admin={admin} oturum={oturum} maintenance={bakim}>
          <AdminUpdatesManager
            notlar={notlar}
            sürüm={VERSION}
            onKaydet={güncellemeKaydet}
            onSil={güncellemeSil}
            onYenile={yerelNotlarıÇek}
            onBildir={bildir}
          />
        </AdminShell>
      );
    }
    if (rota === '/yonetim/bakim-modu') {
      function bakımKaydet(yapılandırma) {
        if (!cokluKaydet([
          [STORAGE.maintenance, Boolean(yapılandırma.enabled)],
          [STORAGE.maintenanceConfig, yapılandırma],
        ])) return false;
        setBakim(Boolean(yapılandırma.enabled));
        aktiviteKaydet('Bakım güncellendi', `${yapılandırma.enabled ? 'Açık' : 'Kapalı'} • %${yapılandırma.percent} • ${yapılandırma.message}`);
        bildir('Bakım ayarları kaydedildi.');
        return true;
      }
      function bakımKapat() {
        if (!bakim) return bildir('Bakım zaten kapalı.');
        if (!cokluKaydet([
          [STORAGE.maintenance, false],
          [STORAGE.maintenanceConfig, { enabled: false, percent: 0, message: '', eta: '' }],
        ])) return false;
        setBakim(false);
        setBakımSürümü((sürüm) => sürüm + 1);
        aktiviteKaydet('Bakım kapatıldı', 'Site yeniden yayında.');
        return bildir('Bakım kapatıldı.');
      }
      function yerelBakımÇek() {
        setBakim(Boolean(oku(STORAGE.maintenance, false)));
        setBakımSürümü((sürüm) => sürüm + 1);
        bildir('Yerel bakım ayarları yeniden okundu.');
      }
      return (
        <AdminShell title="🛠️ Bakım Modu" pathname={pathname} admin={admin} oturum={oturum} maintenance={bakim}>
          <AdminMaintenanceManager
            bakim={bakim}
            yenileme={bakımSürümü}
            onKaydet={bakımKaydet}
            onKapat={bakımKapat}
            onYenile={yerelBakımÇek}
            onBildir={bildir}
          />
        </AdminShell>
      );
    }
    if (rota === '/yonetim/kullanicilar') {
      function kullanıcıKaydet(kullanıcı, olay) {
        const anahtar = String(kullanıcı.email || '').toLowerCase();
        const varMi = kullanicilar.some((k) => String(k.email || '').toLowerCase() === anahtar);
        const sonraki = varMi
          ? kullanicilar.map((k) => (String(k.email || '').toLowerCase() === anahtar ? { ...k, ...kullanıcı } : k))
          : [...kullanicilar, kullanıcı];
        if (!kaydet(STORAGE.users, sonraki, `${olay}.`, olay, `${kullanıcı.email} → ${rolEtiketi(kullanıcı.role, kullanıcı.email)}`)) return false;
        setKullanicilar(sonraki);
        void kullanicilariSupabeseYansit(sonraki);
        return true;
      }
      function kullanıcıSil(email) {
        const sonraki = kullanicilar.filter((k) => k.email !== email);
        if (!kaydet(STORAGE.users, sonraki, 'Kullanıcı silindi.', 'Kullanıcı silindi', email)) return false;
        setKullanicilar(sonraki);
        void kullanicilariSupabeseYansit(sonraki);
        return true;
      }
      function yerelKullanıcıÇek() {
        const kayıtlar = oku(STORAGE.users, []);
        setKullanicilar(kayıtlar);
        bildir(`Yerel kullanıcılar yeniden okundu: ${kayıtlar.length} kayıt.`);
      }
      const kurucuOturumu = String(oturum?.email || '').toLocaleLowerCase('tr') === ADMIN_EMAIL.toLocaleLowerCase('tr');
      const kurucuKaydiVar = kullanicilar.some((k) => String(k?.email || '').toLocaleLowerCase('tr') === ADMIN_EMAIL.toLocaleLowerCase('tr'));
      const görünenKullanicilar = kurucuOturumu && !kurucuKaydiVar
        ? [{ email: ADMIN_EMAIL, displayName: oturum?.displayName || 'Hayatımız Oyun Kurucu', role: 'kurucu' }, ...kullanicilar]
        : kullanicilar;
      return (
        <AdminShell title="👥 Kullanıcılar ve Yetkiler" pathname={pathname} admin={admin} oturum={oturum} maintenance={bakim}>
          <AdminUsersManager
            kullanıcılar={görünenKullanicilar}
            oturum={oturum}
            onKaydet={kullanıcıKaydet}
            onSil={kullanıcıSil}
            onYenile={yerelKullanıcıÇek}
            onSupabaseYaz={() => kullanicilariSupabeseYansit(kullanicilar)}
            onBildir={bildir}
          />
        </AdminShell>
      );
    }
    if (rota === '/yonetim/supabase') {
      const supabasePayload = {
        sürüm: VERSION,
        tarih: new Date().toISOString(),
        videolar,
        oynatmaListeleri: youtubeListeleri,
        kullanicilar,
        etkinlikler,
        notlar,
        bakim,
        bakimYapilandirma: oku(STORAGE.maintenanceConfig, { enabled: bakim, percent: 0, message: '', eta: '' }),
        bitisTarihi: '',
        aktiviteler,
        duzenlemeTakibi: (düzenleme.videolar || []).map((video) => ({
          id: video.id,
          baslik: video.baslik || '',
          duzenlendi: Boolean(video.duzenlendi),
        })),
      };
      function supabaseVeriUygula(veri) {
        const gelenVideolar = Array.isArray(veri?.videolar) ? veri.videolar : [];
        const gelenListeler = Array.isArray(veri?.oynatmaListeleri) ? veri.oynatmaListeleri : [];
        const gelenKullanicilar = Array.isArray(veri?.kullanicilar) ? veri.kullanicilar : [];
        const gelenEtkinlikler = Array.isArray(veri?.etkinlikler) ? veri.etkinlikler : [];
        const gelenNotlar = Array.isArray(veri?.notlar) ? veri.notlar : [];
        const gelenAktiviteler = Array.isArray(veri?.aktiviteler) ? veri.aktiviteler : [];
        const gelenBakim = Boolean(veri?.bakim);
        const gelenYapilandirma = veri?.bakimYapilandirma || { enabled: gelenBakim, percent: 0, message: '', eta: '' };
        const yazımlar = [
          [STORAGE.videos, gelenVideolar],
          [STORAGE.oynatmaListeleri, gelenListeler],
          [STORAGE.users, gelenKullanicilar],
          [STORAGE.events, gelenEtkinlikler],
          [STORAGE.notes, gelenNotlar],
          [STORAGE.activity, gelenAktiviteler],
          [STORAGE.maintenance, gelenBakim],
          [STORAGE.maintenanceConfig, gelenYapilandirma],
        ];
        const gelenİşaretler = Array.isArray(veri?.duzenlemeTakibi) ? veri.duzenlemeTakibi : [];
        let sonrakiTakip = null;
        if (gelenİşaretler.length) {
          const işaretler = new Map(gelenİşaretler.map((kayıt) => [String(kayıt.id), Boolean(kayıt.duzenlendi)]));
          const mevcutTakip = oku(STORAGE.duzenlemeTakibi, { kanal: null, videolar: [], sonCekim: '' });
          sonrakiTakip = {
            ...mevcutTakip,
            videolar: (mevcutTakip.videolar || []).map((video) => (
              işaretler.has(video.id) ? { ...video, duzenlendi: işaretler.get(video.id) } : video
            )),
          };
          yazımlar.push([STORAGE.duzenlemeTakibi, sonrakiTakip]);
        }
        // Tüm anahtarlar yazılamazsa hiçbiri uygulanmaz; "çekildi" mesajı basılmaz.
        if (!cokluKaydet(yazımlar)) return false;
        setVideolar(gelenVideolar);
        setYoutubeListeleri(gelenListeler);
        setKullanicilar(gelenKullanicilar);
        setEtkinlikler(gelenEtkinlikler);
        setNotlar(gelenNotlar);
        setAktiviteler(gelenAktiviteler);
        setBakim(gelenBakim);
        setBakımSürümü((sürüm) => sürüm + 1);
        if (sonrakiTakip) setDüzenleme(sonrakiTakip);
        aktiviteKaydet('Supabase verisi çekildi', `${gelenVideolar.length} oyun • ${gelenKullanicilar.length} kullanıcı`);
        return true;
      }
      // Videolar, listeler ve seriler yalnızca bu tarayıcıdan silinir; kullanıcılar,
      // oturum ve site ayarları korunur. Supabase tarafı aynı işlemde boşaltılır.
      function supabaseIcerikBosalt() {
        const takip = oku(STORAGE.duzenlemeTakibi, { kanal: null, videolar: [], sonCekim: '' });
        const sonrakiTakip = { ...takip, videolar: [] };
        const yazimlar = [
          [STORAGE.videos, []],
          [STORAGE.oynatmaListeleri, []],
          [STORAGE.duzenlemeTakibi, sonrakiTakip],
        ];
        if (!cokluKaydet(yazimlar)) return false;
        setVideolar([]);
        setYoutubeListeleri([]);
        setDüzenleme(sonrakiTakip);
        aktiviteKaydet('İçerik boşaltıldı', 'Videolar, oynatma listeleri ve seriler bu tarayıcıdan silindi');
        return true;
      }
      return (
        <AdminShell title="🗄️ Supabase" pathname={pathname} admin={admin} oturum={oturum} maintenance={bakim}>
          <AdminSupabaseManager payload={supabasePayload} onVeri={supabaseVeriUygula} onBildir={bildir} onIcerikBosalt={supabaseIcerikBosalt} />
        </AdminShell>
      );
    }
    if (rota === '/yonetim/aktivite') {
      return (
        <AdminShell title="📜 Aktivite Kaydı" pathname={pathname} admin={admin} oturum={oturum} maintenance={bakim}>
          <SectionHead title="İşlem Geçmişi" text={`${aktiviteler.length} kayıt. En yeni işlem en üstte görünür.`} />
          <section className="panel activityList">
            {aktiviteler.length
              ? aktiviteler.map((kayıt) => (
                <div className="activityRow" key={kayıt.id}>
                  <span className="activityTime">{new Date(kayıt.tarih).toLocaleString('tr-TR')}</span>
                  <b>{kayıt.olay}</b>
                  <span className="activityDetail">{kayıt.detay || '—'}</span>
                  <small>{kayıt.aktör}</small>
                </div>
              ))
              : <p className="muted">Henüz işlem kaydı yok. Yaptığın yönetim işlemleri burada görünür.</p>}
          </section>
          <AdminDegisiklikGecmisi
            girdiler={degisiklikGecmisi}
            onGeriAl={degisiklikGeriAl}
            onBildir={bildir}
          />
        </AdminShell>
      );
    }
    if (rota === '/yonetim/veri-sagligi') {
      const yedek = {
        sürüm: VERSION,
        tarih: new Date().toISOString(),
        videolar,
        kullanicilar,
        etkinlikler,
        notlar,
        bakim,
        bakimYapilandirma: oku(STORAGE.maintenanceConfig, { enabled: bakim, percent: 0, message: '', eta: '' }),
        aktiviteler,
      };
      function yerelVeriYenile() {
        setVideolar(oku(STORAGE.videos, []));
        setKullanicilar(oku(STORAGE.users, []));
        setEtkinlikler(oku(STORAGE.events, []));
        setNotlar(oku(STORAGE.notes, []));
        setAktiviteler(oku(STORAGE.activity, []));
        setFavoriler(kisiListesiOku(STORAGE.favoriler));
        setIzlemeListesi(kisiListesiOku(STORAGE.izlemeListesi));
        setVideoNotlari(oku(STORAGE.videoNotlari, []));
        setBakim(Boolean(oku(STORAGE.maintenance, false)));
        setBakımSürümü((sürüm) => sürüm + 1);
        bildir('Yerel veriler yeniden okundu.');
      }
      function jsonYedek() {
        dosyaİndir('hayatimiz-oyun-yedek.json', JSON.stringify(yedek, null, 2), 'application/json;charset=utf-8');
        aktiviteKaydet('Yedek indirildi', 'JSON • tüm veri');
        bildir('JSON yedek indirildi.');
      }
      function csvYedek() {
        dosyaİndir('hayatimiz-oyun-videolar.csv', `\uFEFF${videoCSV(videolar)}`, 'text/csv;charset=utf-8');
        aktiviteKaydet('Yedek indirildi', 'CSV • videolar');
        bildir('CSV yedek indirildi.');
      }
      // Onaylı JSON geri yükleme. Tüm anahtarlar yazılamazsa hiçbiri uygulanmaz.
      function yerelYedekUygula(veri) {
        const gelenVideolar = (Array.isArray(veri?.videolar) ? veri.videolar : []).map(videoNormallaştır);
        const gelenKullanicilar = Array.isArray(veri?.kullanicilar) ? veri.kullanicilar : [];
        const gelenEtkinlikler = Array.isArray(veri?.etkinlikler) ? veri.etkinlikler : [];
        const gelenNotlar = Array.isArray(veri?.notlar) ? veri.notlar : [];
        const gelenAktiviteler = Array.isArray(veri?.aktiviteler) ? veri.aktiviteler : [];
        const gelenBakim = Boolean(veri?.bakim);
        const gelenYapilandirma = veri?.bakimYapilandirma || { enabled: gelenBakim, percent: 0, message: '', eta: '' };
        if (!cokluKaydet([
          [STORAGE.videos, gelenVideolar],
          [STORAGE.users, gelenKullanicilar],
          [STORAGE.events, gelenEtkinlikler],
          [STORAGE.notes, gelenNotlar],
          [STORAGE.activity, gelenAktiviteler],
          [STORAGE.maintenance, gelenBakim],
          [STORAGE.maintenanceConfig, gelenYapilandirma],
        ])) return false;
        setVideolar(gelenVideolar);
        setKullanicilar(gelenKullanicilar);
        setEtkinlikler(gelenEtkinlikler);
        setNotlar(gelenNotlar);
        setAktiviteler(gelenAktiviteler);
        setBakim(gelenBakim);
        setBakımSürümü((sürüm) => sürüm + 1);
        aktiviteKaydet('JSON yedeği geri yüklendi', `${gelenVideolar.length} oyun • ${gelenAktiviteler.length} işlem`);
        return true;
      }
      // Onaylı CSV içe aktarma. Başlıksız ve geçersiz satırlar bileşende elenir.
      function csvIcerikUygula(kayıtlar) {
        const sonraki = (Array.isArray(kayıtlar) ? kayıtlar : []).map(videoNormallaştır);
        if (!yaz(STORAGE.videos, sonraki)) return false;
        setVideolar(sonraki);
        aktiviteKaydet('CSV içe aktarıldı', `${sonraki.length} oyun kaydı`);
        return true;
      }
      // Arşiv geneli RAWG doğrulaması yalnızca okur; yazım kullanıcı onayı sonrası tek seferdedir.
      async function rawgTopluÇek(ad) {
        const sonuç = await dışApiGet(`/api/rawg?ad=${encodeURIComponent(ad)}`);
        return sonuç?.oyun || {};
      }
      function rawgTopluUygula(patches) {
        const sonraki = videolar.map((video) => (patches[video.id] ? { ...video, ...patches[video.id] } : video));
        if (!yaz(STORAGE.videos, sonraki)) {
          bildir(YAZIM_HATASI);
          return false;
        }
        setVideolar(sonraki);
        aktiviteKaydet('RAWG meta doğrulaması uygulandı', `${Object.keys(patches).length} kayıt`);
        bildir(`✅ ${Object.keys(patches).length} kaydın RAWG farkları uygulandı.`);
        return true;
      }
      // Elle seçilen yinelenen kayıtları birleştirir; kaldırılan kimlikler tüm listelerde yeniden yönlendirilir.
      function tekrarBirlestir(korunanId, kaldırılacakKimlikler) {
        const korunan = videolar.find((video) => video.id === korunanId);
        const kaldırılacak = new Set((Array.isArray(kaldırılacakKimlikler) ? kaldırılacakKimlikler : []).map(String));
        const kaynaklar = videolar.filter((video) => kaldırılacak.has(String(video.id)));
        if (!korunan || !kaynaklar.length) return false;
        const birleşik = { ...korunan };
        Object.keys(EMPTY_VIDEO_FORM).forEach((alan) => {
          if (String(birleşik[alan] ?? '').trim()) return;
          const aday = kaynaklar.map((kayıt) => kayıt[alan]).find((değer) => String(değer ?? '').trim());
          if (aday !== undefined) birleşik[alan] = aday;
        });
        birleşik.episodes = Math.max(Number(korunan.episodes || 0), ...kaynaklar.map((kayıt) => Number(kayıt.episodes || 0)));
        birleşik.watched = Math.max(Number(korunan.watched || 0), ...kaynaklar.map((kayıt) => Number(kayıt.watched || 0)));
        const etiketler = new Set([korunan, ...kaynaklar]
          .flatMap((kayıt) => String(kayıt.tags || '').split(',').map((etiket) => etiket.trim()).filter(Boolean)));
        birleşik.tags = [...etiketler].join(', ');
        const sonrakiVideolar = videolar
          .filter((video) => !kaldırılacak.has(String(video.id)))
          .map((video) => (video.id === korunanId ? birleşik : video));
        const yönlendir = (kimlik) => (kaldırılacak.has(String(kimlik)) ? String(korunanId) : String(kimlik));
        const sonrakiListeler = youtubeListeleri.map((liste) => ({
          ...liste,
          videoIds: [...new Set((Array.isArray(liste.videoIds) ? liste.videoIds : []).map(yönlendir))],
        }));
        const sonrakiFavoriler = [...new Set(favoriler.map(yönlendir))];
        const sonrakiIzleme = [...new Set(izlemeListesi.map(yönlendir))];
        if (!cokluKaydet([
          [STORAGE.videos, sonrakiVideolar],
          [STORAGE.oynatmaListeleri, sonrakiListeler],
          [kisiAnahtari(STORAGE.favoriler), sonrakiFavoriler],
          [kisiAnahtari(STORAGE.izlemeListesi), sonrakiIzleme],
        ])) return false;
        setVideolar(sonrakiVideolar);
        setYoutubeListeleri(sonrakiListeler);
        setFavoriler(sonrakiFavoriler);
        setIzlemeListesi(sonrakiIzleme);
        aktiviteKaydet('Yinelenen kayıtlar birleştirildi', `${kaynaklar.length} kayıt → ${korunanId}`);
        return true;
      }
      return (
        <AdminShell title="💾 Veri Sağlığı" pathname={pathname} admin={admin} oturum={oturum} maintenance={bakim}>
          <AdminDataHealthManager
            videolar={videolar}
            oynatmaListeleri={oynatmaListeleri}
            etkinlikler={etkinlikler}
            kullanicilar={kullanicilar}
            notlar={notlar}
            aktiviteler={aktiviteler}
            bakim={bakim}
            yedek={yedek}
            videoNotlari={videoNotlari}
            favoriler={favoriler}
            izlemeListesi={izlemeListesi}
            onYenile={yerelVeriYenile}
            onYedekJSON={jsonYedek}
            onYedekCSV={csvYedek}
          />
          <AdminGeriYukleme
            videolar={videolar}
            onJSONUygula={yerelYedekUygula}
            onCSVUygula={csvIcerikUygula}
            onBildir={bildir}
          />
          <AdminTekrarTespiti
            videolar={videolar}
            oynatmaListeleri={youtubeListeleri}
            favoriler={favoriler}
            izlemeListesi={izlemeListesi}
            onBirlestir={tekrarBirlestir}
            onBildir={bildir}
          />
          <AdminRawgToplu
            videolar={videolar}
            onCek={rawgTopluÇek}
            onUygula={rawgTopluUygula}
            onBildir={bildir}
          />
          <AdminApiSagligi videolar={videolar} onBildir={bildir} />
        </AdminShell>
      );
    }
    return (
      <AdminShell title="Sayfa bulunamadı" pathname={pathname} admin={admin} oturum={oturum} maintenance={bakim}>
        <EmptyState icon="🧭" title="Yönetim sayfası bulunamadı" text="Menüdeki araçlardan birini seçerek devam et.">
          <Link className="btn primary" href="/yonetim">🛡️ Yönetim Paneli</Link>
        </EmptyState>
      </AdminShell>
    );
  }

  function yetkiliRehberiSayfa() {
    return <AdminRoleGuideManager />;
  }

  function bakımSayfa() {
    return <EmptyState icon="🛠️" title="Bakım modu açık" text="Site şu anda bakımda. Lütfen daha sonra tekrar dene."><Link className="btn primary" href="/giris-yap">🔐 Giriş Yap</Link></EmptyState>;
  }

  function bulunamadı() {
    return (
      <EmptyState icon="🧭" title="Sayfa bulunamadı" text="Aradığın sayfa kaldırılmış veya taşınmış olabilir.">
        <Link className="btn primary" href="/ana-sayfa">🏠 Ana Sayfa</Link>
        <Link className="btn" href="/site-rehberi">📘 Site Rehberi</Link>
      </EmptyState>
    );
  }

  function seriZamanCizelgesiSayfa() {
    return (
      <>
        <Hero badge={`🕰️ Zaman Çizelgesi • ${VERSION}`} title="🕰️ Seri Zaman Çizelgesi" text="Sezonlar gerçek oyun sırası ve kayıtlı yayın tarihleriyle dizilir. Tarihi olmayan sezonlar açıkça işaretlenir; tahmini tarih üretilmez.">
          <div className="actions">
            <Link className="btn primary" href="/seriler">🎬 Serilere Dön</Link>
            <Link className="btn" href="/oyun-arsivi">🎬 Videolara Git</Link>
          </div>
        </Hero>
        <SeriZamanCizelgesi videolar={videolar} listeler={youtubeListeleri} />
      </>
    );
  }

  let içerik;
  if (bakim && !admin && !['/giris-yap', '/kayit-ol'].includes(pathname)) {
    içerik = bakımSayfa();
  } else if (pathname === '/' || pathname === '/ana-sayfa') {
    içerik = anaSayfa();
  } else if (pathname.startsWith('/oyun-arsivi')) {
    içerik = videolarSayfa();
  } else if (pathname.startsWith('/koleksiyonlar')) {
    içerik = listelerSayfa();
  } else if (pathname.startsWith('/seriler')) {
    içerik = serilerSayfa();
  } else if (pathname.startsWith('/seri-zaman-cizelgesi')) {
    içerik = seriZamanCizelgesiSayfa();
  } else if (pathname.startsWith('/yayin-takvimi')) {
    içerik = takvimSayfa();
  } else if (pathname === '/status' || pathname === '/durum') {
    içerik = durumSayfa();
  } else if (pathname.startsWith('/site-rehberi')) {
    içerik = rehberSayfa();
  } else if (pathname.startsWith('/yetkili-rehberi')) {
    içerik = yetkiliRehberiSayfa();
  } else if (pathname.startsWith('/profil')) {
    içerik = profilSayfa();
  } else if (pathname.startsWith('/giris-yap')) {
    içerik = girişSayfa();
  } else if (pathname.startsWith('/kayit-ol')) {
    içerik = kayıtSayfa();
  } else if (pathname.startsWith('/izle')) {
    içerik = izleSayfa();
  } else if (pathname.startsWith('/oyun-detay')) {
    içerik = detaySayfa();
  } else if (pathname.startsWith('/yonetim')) {
    if (pathname === '/yonetim' || pathname === '/yonetim/') içerik = yonetimPaneli();
    else if (['/yonetim/oyun-ekle', '/yonetim/oyun-duzenle'].includes(pathname)) içerik = videoFormu();
    else if (pathname === '/yonetim/mevcut-oyunlar') içerik = yonetimVideolar();
    else if (pathname === '/yonetim/seriler') içerik = yonetimSeriler();
    else if (pathname === '/yonetim/oynatma-listeleri') içerik = yonetimOynatmaListeleri();
    else içerik = yonetimGenel(pathname);
  } else {
    içerik = bulunamadı();
  }

  return (
    <div className="appShell">
      <a className="atkLink" href="#main-icerik">İçeriğe geç</a>
      <TopBar
        pathname={pathname}
        admin={admin}
        oturum={oturum}
        foto={oturum ? profilFotograflari[profilFotoAnahtarı()] || '' : ''}
        onCikis={çıkış}
      />
      <div className="appBody">
        <main className="mainContent" id="main-icerik" tabIndex={-1}>{içerik}</main>
      </div>
      {bildirim || filtreUyari ? <div className="toast" role="status">{bildirim || '⚠️ Bu filtreyle oyun bulunamadı.'}</div> : null}
      <button className="komutAcici" type="button" onClick={() => { setKomutAcik(true); setKomutIndis(0); }} aria-label="Global aramayı aç">⌘ K</button>
      {komutAcik ? (
        <div className="komutPerde" role="presentation" onMouseDown={() => setKomutAcik(false)}>
          <div className="komutKutu" role="dialog" aria-modal="true" aria-label="Global arama" onMouseDown={(olay) => olay.stopPropagation()}>
            <div className="komutBaslik">
              <span>🔎 Global Arama</span>
              <button className="miniBtn" type="button" onClick={() => setKomutAcik(false)}>Kapat</button>
            </div>
            <input
              className="input komutGirdi"
              autoFocus
              value={komutArama}
              onChange={(olay) => { setKomutArama(olay.target.value); setKomutSonuc(null); setKomutIndis(0); }}
              placeholder="Oyun, seri, sayfa veya aksiyon ara…"
              aria-controls="komut-sonuclar"
              aria-activedescendant={komutSonuçları.length ? `komut-sonuc-${Math.min(komutIndis, komutSonuçları.length - 1)}` : undefined}
              onKeyDown={(olay) => {
                if (olay.key === 'ArrowDown') {
                  olay.preventDefault();
                  setKomutIndis((indis) => Math.min(indis + 1, komutSonuçları.length - 1));
                } else if (olay.key === 'ArrowUp') {
                  olay.preventDefault();
                  setKomutIndis((indis) => Math.max(indis - 1, 0));
                } else if (olay.key === 'Enter') {
                  const seçili = komutSonuçları[komutIndis] || komutSonuçları[0];
                  if (seçili) komutCalistir(seçili);
                }
              }}
            />
            {komutSonuc ? <div className="komutSonuc" role="status">{komutSonuc.ikon} {komutSonuc.metin}</div> : null}
            <div className="komutSonuclar" id="komut-sonuclar" role="listbox">
              {komutSonuçları.length ? komutSonuçları.map((sonuç, indis) => (
                <button
                  className={`komutSatir${indis === komutIndis ? ' secili' : ''}`}
                  type="button"
                  role="option"
                  aria-selected={indis === komutIndis}
                  id={`komut-sonuc-${indis}`}
                  data-komut-indis={indis}
                  key={sonuç.anahtar}
                  onMouseEnter={() => setKomutIndis(indis)}
                  onClick={() => komutCalistir(sonuç)}
                >
                  <b>{sonuç.ikon} {sonuç.ad}</b>
                  <small>{sonuç.detay}</small>
                </button>
              )) : <p className="fieldNote">Gerçek arşivde bu aramayla eşleşen kayıt yok.</p>}
            </div>
            <small className="fieldNote">↑↓ sonuç gez • ↵ seçili sonuç • Esc kapatır • Aksiyonlar yalnızca gerçek kayıtlara yazar</small>
          </div>
        </div>
      ) : null}
    </div>
  );
}
