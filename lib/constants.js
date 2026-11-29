// Proje sabitleri. Tüm sayfalar ve bileşenler buradan beslenir.
// Sürümün tek kaynağı package.json'dır; artırma kuralı scripts/surum.mjs içindedir.
import paket from '../package.json';

export const VERSION = `v${paket.version}`;
export const REFERANS_SURUM = 'v4.0.1';
export const ADMIN_EMAIL = 'mertdundaroyunda@gmail.com';

// Gerçek kanal kimliği: YouTube API rotaları ve kanal taraması bu sabitleri kullanır.
export const YOUTUBE_KANAL_URL = 'https://youtube.com/@hayatimizoyunn';
export const YOUTUBE_KANAL_ID = 'UCkzOmlfOsJDvOjAStzjy1pg';

export const STORAGE = {
  videos: 'hyo_videos_v1',
  session: 'hyo_session_v1',
  users: 'hyo_users_v1',
  events: 'hyo_events_v1',
  notes: 'hyo_notes_v1',
  maintenance: 'hyo_maintenance_v1',
  maintenanceConfig: 'hyo_maintenance_config_v1',
  activity: 'hyo_activity_v1',
  youtubeDurum: 'hyo_youtube_durum_v1',
  duzenlemeTakibi: 'hyo_duzenleme_takibi_v1',
  youtubeSync: 'hyo_youtube_sync_v1',
  oynatmaListeleri: 'hyo_oynatma_listeleri_v1',
  oynatmaListeleriGorunumu: 'hyo_oynatma_listeleri_gorunumu_v1',
  seriDuzeltme: 'hyo_seri_duzeltme_v3',
  seriCakismalari: 'hyo_seri_cakisma_kararlari_v1',
  bildirimTercihi: 'hyo_bildirim_tercihi_v1',
  oneriler: 'hyo_icerik_onerileri_v1',
  favoriler: 'hyo_favoriler_v1',
  izlemeListesi: 'hyo_izleme_listesi_v1',
  listeTasima: 'hyo_liste_tasima_v1',
  videoNotlari: 'hyo_video_notlari_v1',
  aramaProfilleri: 'hyo_arama_profilleri_v1',
  izlemeKonumu: 'hyo_izleme_konumu_v1',
  profilFotografi: 'hyo_profil_fotografi_v1',
  degisiklikGecmisi: 'hyo_degisiklik_gecmisi_v1',
  temizlikBayragi: 'hyo_temizlik_surumu_v1',
};

// Tek seferlik yerel temizliğin işareti sürümden bağımsızdır; sonraki sürüm
// artışları kullanıcının yeni kayıtlarını yeniden silmesin.
export const TEMIZLIK_SURUMU = 'v0.6.8';
export const KISISEL_ONEK = 'kisi:';

// localStorage alanları → Supabase site_ayarlari anahtarları. Bu alanlar
// e-posta bazlı saklanır; hiçbiri örnek veri üretmez.
export const KISISEL_ALANLAR = Object.freeze({
  [STORAGE.profilFotografi]: 'profil_foto',
  [STORAGE.favoriler]: 'favoriler',
  [STORAGE.izlemeListesi]: 'izleme_listesi',
  [STORAGE.videoNotlari]: 'video_notlari',
  [STORAGE.aramaProfilleri]: 'arama_profilleri',
  [STORAGE.izlemeKonumu]: 'izleme_konumu',
  [STORAGE.bildirimTercihi]: 'bildirim_tercihi',
  [STORAGE.listeTasima]: 'liste_tasima',
  [STORAGE.oynatmaListeleriGorunumu]: 'liste_gorunumu',
  [STORAGE.oneriler]: 'oneriler',
  [STORAGE.degisiklikGecmisi]: 'degisiklik_gecmisi',
  [STORAGE.youtubeDurum]: 'youtube_durum',
  [STORAGE.youtubeSync]: 'youtube_sync',
  [STORAGE.seriCakismalari]: 'seri_kararlari',
});

export const NAV = [
  { href: '/ana-sayfa', label: '🏠 Ana Sayfa' },
  { href: '/oyun-arsivi?sort=newest', label: '🎬 Videolar' },
  { href: '/koleksiyonlar', label: '📺 Oynatma Listeleri' },
  { href: '/seriler', label: '🎬 Seriler' },
  { href: '/seri-zaman-cizelgesi', label: '🕰️ Seri Zaman Çizelgesi' },
  { href: '/yayin-takvimi', label: '📅 Yayın Takvimi' },
  { href: '/status', label: '📡 Site Durumu' },
  { href: '/site-rehberi', label: '📘 Site Rehberi' },
];

export const ADMIN_NAV = [
  { href: '/yonetim', label: '🛡️ Panel' },
  { href: '/yonetim/onay-merkezi', label: '✅ Onay Merkezi' },
  { href: '/yonetim/youtube-yeni', label: '🆕 YouTube Yeni' },
  { href: '/yonetim/oyun-ekle', label: '➕ Video Ekle' },
  { href: '/yonetim/mevcut-oyunlar', label: '🎬 Videolar' },
  { href: '/yonetim/seriler', label: '🎬 Seriler' },
  { href: '/yonetim/seri-cakisma', label: '⚖️ Seri Çakışması' },
  { href: '/yonetim/icerik-onerileri', label: '📨 İçerik Önerileri' },
  { href: '/yonetim/istatistikler', label: '📊 İstatistikler' },
  { href: '/yonetim/haftalik-ozet', label: '🗓️ Haftalık Özet' },
  { href: '/yonetim/oynatma-listeleri', label: '📺 Oynatma Listeleri' },
  { href: '/yonetim/bolum-takibi', label: '▶️ Bölüm Takibi' },
  { href: '/yonetim/duzenleme-takibi', label: '✂️ Düzenleme Takibi' },
  { href: '/yonetim/yayin-takvimi', label: '📅 Takvim' },
  { href: '/yonetim/guncelleme-notlari', label: '📝 Güncellemeler' },
  { href: '/yonetim/bakim-modu', label: '🛠️ Bakım' },
  { href: '/yonetim/kullanicilar', label: '👥 Kullanıcılar' },
  { href: '/yonetim/veri-sagligi', label: '💾 Veri Sağlığı' },
  { href: '/yonetim/supabase', label: '🗄️ Supabase' },
  { href: '/yetkili-rehberi', label: '👑 Yetkili Rehberi' },
];

// Yönetim sekmeleri tek satırda 20 bağlantı yerine 6 gruptan oluşur.
// Rotalar ve ADMIN_NAV etiketleri değişmez; yalnızca menüdeki sunum gruplanır.
export const ADMIN_NAV_GRUPLARI = [
  { id: 'panel', label: 'Panel', hrefs: ['/yonetim', '/yonetim/istatistikler', '/yonetim/haftalik-ozet', '/yonetim/veri-sagligi'] },
  { id: 'onay', label: 'Onay', hrefs: ['/yonetim/onay-merkezi', '/yonetim/icerik-onerileri', '/yonetim/seri-cakisma'] },
  { id: 'icerik', label: 'İçerik', hrefs: ['/yonetim/oyun-ekle', '/yonetim/mevcut-oyunlar', '/yonetim/seriler', '/yonetim/oynatma-listeleri', '/yonetim/guncelleme-notlari'] },
  { id: 'youtube', label: 'YouTube', hrefs: ['/yonetim/youtube-yeni', '/yonetim/duzenleme-takibi', '/yonetim/bolum-takibi'] },
  { id: 'takvim', label: 'Takvim', hrefs: ['/yonetim/yayin-takvimi'] },
  { id: 'sistem', label: 'Sistem', hrefs: ['/yonetim/bakim-modu', '/yonetim/kullanicilar', '/yonetim/supabase', '/yetkili-rehberi'] },
];

export const STATUSES = ['Devam Eden', 'Tamamlanan', 'Yakında', 'Planlandı', 'Ara Verildi'];

export const STATUS_EMOJİ = {
  'Devam Eden': '🟢',
  'Tamamlanan': '✅',
  'Yakında': '🟡',
  'Planlandı': '📌',
  'Ara Verildi': '⏸️',
};

export const GENRES = [
  'Aksiyon', 'Macera', 'RPG', 'FPS', 'TPS', 'Korku', 'Hayatta Kalma',
  'Simülasyon', 'Strateji', 'Yarış', 'Spor', 'Açık Dünya', 'Soulslike',
  'Metroidvania', 'Platform', 'Bulmaca', 'Gizlilik', 'Hikaye', 'Bilim Kurgu', 'Fantastik',
];

export const GENRE_EMOJİ = {
  Aksiyon: '💥', Macera: '🧭', RPG: '🎲', FPS: '🔫', TPS: '🎯', Korku: '👻',
  'Hayatta Kalma': '🏕️', Simülasyon: '🧪', Strateji: '♟️', Yarış: '🏎️', Spor: '⚽',
  'Açık Dünya': '🌍', Soulslike: '⚔️', Metroidvania: '🏰', Platform: '🪜', Bulmaca: '🧩',
  Gizlilik: '🕶️', Hikaye: '📖', 'Bilim Kurgu': '🚀', Fantastik: '🐉',
};

export const HAZIR_ETIKETLER = [
  'Türkçe Altyazılı', 'Türkçe Dublajlı', 'DLC', '%100', 'Co-op',
  'Multiplayer', 'Singleplayer', 'Hikaye Odaklı', 'Korku', 'Aksiyon', 'Macera',
];

export const ROLE_LABELS = {
  kurucu: '👑 Kurucu',
  yetkili: '👑 Yetkili',
  moderator: '🛡️ Moderatör',
  editor: '✍️ İçerik Editörü',
  yayinci: '🎬 Yayın Yöneticisi',
  medya: '🖼️ Medya Editörü',
  notlar: '📝 Sürüm Notları Editörü',
  uye: '👤 Üye',
  user: '👤 Üye',
  denetci: '🔍 Denetçi',
  banned: '🚫 Banlı',
};

// Tüm roller; atanabilir roller ve yönetim erişimi veren roller ayrı tutulur.
export const ALL_ROLES = ['kurucu', 'yetkili', 'moderator', 'editor', 'yayinci', 'medya', 'notlar', 'uye', 'denetci', 'banned'];
export const MANAGEABLE_ROLES = ['uye', 'editor', 'moderator', 'yetkili', 'yayinci', 'medya', 'notlar', 'denetci'];
export const ADMIN_ROLES = ['kurucu', 'yetkili', 'moderator', 'editor', 'yayinci', 'medya', 'notlar'];

export const EMPTY_VIDEO_FORM = {
  id: '',
  title: '',
  status: 'Planlandı',
  genre: '',
  seriesName: '',
  seriesOrder: '',
  sezonAdı: '',
  sezonNo: 0,
  platforms: '',
  cover: '',
  releaseDate: '',
  episodes: 0,
  watched: 0,
  playlistUrl: '',
  rawgId: '',
  rawgSlug: '',
  steamAppId: '',
  score: '',
  metaSource: '',
  story: '',
  characters: '',
  description: '',
  tags: '',
};
