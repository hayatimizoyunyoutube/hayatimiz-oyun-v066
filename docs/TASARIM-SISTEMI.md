# Tasarım Sistemi

Kaynak: `https://hayatimiz-oyun-youtube-arsivi.vercel.app` CSS paleti. Değerler birebir eşitlendi; örnek içerik kopyalanmadı.

## Renk Token'ları

| Token | Değer | Kullanım |
|---|---|---|
| `--bg` | `#05070d` | Ana zemin |
| `--panel` | `#0b1220` | Kart ve panel |
| `--panel-2` | `#111827` | İkinci katman |
| `--border` | `rgba(255,255,255,.11)` | Ayırıcı çizgi |
| `--text` | `#f8fafc` | Ana metin |
| `--muted` | `#9ca3af` | İkincil metin |
| `--red` | `#ef4444` | Vurgu başlangıcı |
| `--purple` | `#7c3aed` | Vurgu bitişi |
| `--blue` | `#38bdf8` | Bilgi |
| `--green` | `#22c55e` | Hazır durum |
| `--amber` | `#f59e0b` | Boş / uyarı |

Zemin gradyanı: `rgba(239,68,68,.21)` ve `rgba(59,130,246,.18)` radyal katmanları + `#070a12 → #0b101c → #05070d` dikey geçiş.

Birincil düğme: `linear-gradient(135deg, #ef4444, #be123c)`.
İlerleme çubuğu: `linear-gradient(90deg, #ef4444, #7c3aed, #06b6d4)`.
Rozet: yeşil `rgba(34,197,94,.13)` zemin, `rgba(34,197,94,.35)` kenar, `#bbf7d0` metin.

## Tipografi

- Arayüz dili: Türkçe.
- Yazı tipi: `Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif`.
- Hero başlığı: `clamp(38px, 6vw, 74px)`, `line-height: .92`, `letter-spacing: -.07em`.
- Bölüm başlığı: `27px`.
- Gövde: `14px / 1.5`.
- Vurgulu etiketler: `font-weight: 900`.

## Ölçüler

- Üst bar: `24px` köşe, `13px 16px` iç boşluk, `top: 18px` yapışkan kart.
- Hero: `34px` köşe, `32px` iç boşluk.
- Kart ve panel: `22px` köşe, `0 18px 70px rgba(0,0,0,.22)` gölge.
- Filtre paneli: `24px` köşe, `rgba(2,6,23,.62)` zemin.
- Düğme ve menü maddesi: `14px` köşe, `font-weight: 900`.

## Bileşenler

- `Badge`, `Pill`, `Hero`, `StatCard`, `SectionHead`, `EmptyState`, `SearchForm`, `Progress`.
- `TopBar`, `AdminNav` — yerleşim; kategori menüsü yalnızca üst barda.
- `AdminShell`, `AdminVideoTable` — yönetim yüzeyi.
- Tüm bileşenler aynı token'ları kullanır.

## Yerleşim

- Sol menü kaldırıldı; kategoriler `TopBar` içinde tek kez listelenir.
- Üst bar üç kolonlu grid kullanır: marka solda, kategoriler ortada, oturum aksiyonları sağda.
- Arama alanı üst barda değildir; sayfalar kendi arama formunu kullanır.
- Ana sayfa hero'su geniş ekranda iki kolondur: metin `minmax(0,1.35fr)`, boş arşiv vitrini `minmax(320px,.65fr)`, `20px` boşluk; 1180px altında tek kolon. Arama formu `min(760px, 100%)` genişliğinde, buton yatayda `18px` dolguludur (referans: 760px form / 578px input).
- Ana sayfa bölümleri: takvim, öne çıkan videolar, devam eden seriler, arşiv özeti ve son güncelleme; tümü gerçek veri veya güvenli boş durum kullanır.
- Takvim kartı (`homeCalendarCard`): 26px köşe, 18px dolgu, `rgba(15,23,42,.82) → rgba(30,41,59,.6)` gradyan, `rgba(255,255,255,.13)` kenar; `Takvimi Aç` butonu `#ef4444 → #be123c` gradyan ve tam genişlikte.
- Alt ızgara (`homeGrid`): 18px boşluk; geniş ekranda sol ana kolon `minmax(0,1fr)`, sağ panel rayı `360px` ve `align-items:start`. 1180px altında tek kolon + ray iki eşit kolon; 720px altında ray tek kolon.
- Paneller (`homePanel`): 26px köşe, 18px dolgu, `rgba(15,23,42,.72)` zemin; durum oran çubukları `#ef4444 → #7c3aed` gradyan.
- Filtre durum rozetleri: 🌐 Tümü, 🟢 Devam Eden, ✅ Tamamlanan, 🟡 Yakında, 📌 Planlandı, ⏸️ Ara Verildi. Boş sonuç kutusu `.filterEmpty` referans mesajını kullanır.
- Yönetim sekmeleri panel içinde ayrı araç menüsüdür.
- İçerik tek kolonda, `26px` yatay boşlukla açılır.
- Kimlik ekranları (`/giris-yap`, `/kayit-ol`) `980px` genişliğinde iki kolonlu `.authCard` kullanır: sol `.authAside` tanıtım/bilgi, sağ `.authMain` form. `.authField` etiketli alan, `.authInputWrap` içinde `.authToggle` şifre göster/gizle, `.authRemember` onay kutusu, `.authError` satır içi hata, `.authSubmit` tam genişlikte birincil buton ve `.authSwitch` geçiş bağlantısı. 860px altında kart tek kolona iner; `.authAside` alt kenar çizgisiyle ayrılır.

## Hareket

- `giriş`: sayfa açılışında 300 ms yumuşak yükselme.
- `yüksel`: içerik blokları ve toast için 200–260 ms.
- Kart hover: `translateY(-2px)` ve kırmızı kenar vurgusu.
- Referans `/oyun-arsivi` paleti (v4.0.1, 27.11.2026 canlı okuma): zemin `#050816 → #071022 → #030712`, ışık huzmeleri `rgba(255,49,88,.24)` / `rgba(56,189,248,.18)` / `rgba(139,92,246,.16)`; üst bar 30px köşe ve `rgba(8,13,28,.92) → rgba(23,20,63,.82) → rgba(74,17,45,.72)`; hero 34px köşe ve `rgba(3,7,18,.95) → rgba(10,18,38,.84) → rgba(49,17,59,.62)`; panel `rgba(2,6,23,.62)` / kenar `rgba(255,255,255,.12)` / 24px; input `rgba(2,6,23,.76)` / kenar `rgba(148,163,184,.22)` / 18px; kart `rgba(15,23,42,.72)` / kenar `rgba(255,255,255,.11)` / 22–26px. Bu değerler tüm alt sayfalarda ortak uygulanır.
- Premium seri kartı: 26px köşe, `72px` kapak, durum rozeti, `progressMini` çubuğu (`#ff3158 → #8b5cf6 → #38bdf8`), sıradaki bölüm satırı ve en fazla beş oyun satırı. Kartlar iki kolonlu `seriesGrid` içinde; 720px altında tek kolon.
- Takvim özet şeridi: bugün kartı `rgba(14,165,233,.18) → rgba(168,85,247,.14)` zemin, `rgba(56,189,248,.35)` kenar, 18px köşe; saat `#bbf7d0`, `20px`, tabular rakam. Ay hücresi 18px köşe, `min-height:132px`, bugün `rgba(34,197,94,.85)` çerçeve, etkinlikli hücre yeşil gradyan. 720px'de 2 sütun, 560px'de tek sütun.
- Durum sayfası: hero `rgba(14,165,233,.20) → rgba(124,58,237,.18) → rgba(15,23,42,.88)`; durum kartı 22px köşe, `rgba(255,255,255,.12)` kenar, `17px` iç boşluk; kontrol listesi `rgba(34,197,94,.10)` zeminli `done` satırları. 1100px'de 2 sütun, 640px'de tek sütun.
- Rehber sayfası: hero 34px köşe ve koyu gradyan, sağda 320px `guideScore` paneli (3 hücre); rehber kartı 24px köşe, `18px` iç boşluk; zaman çizelgesi notu 24px köşe, `rgba(255,255,255,.12)` kenar, `18px` iç boşluk. 900px'de tek kolon, 560px'de skor tek sütun.
- Video Ekle formu: tüm alan etiketleri emojili; `📌 Durum` beş tıklanabilir `statusChoice` butonu (aktif `rgba(34,197,94,.16)` zemin, `rgba(34,197,94,.45)` kenar), `🏷️ Tür / Kategori` yazılabilir input ve altında 20 türlü `fieldNote` listesi (`#93c5fd`, 10px, 700).
- `📅 Çıkış Tarihi`: `type="date"` takvim alanı, altında `🗓️ Cuma, 27 Kasım 2026` biçiminde uzun Türkçe önizleme; video kartı ve yönetim tablosu aynı biçimi kullanıyor.
- `01 Temel Bilgiler` / `02 Görseller` / `03 Etiketler ve Kaynaklar`: formun tam genişlik bölüm satırları, 34px gradyan daire içinde `01` / `02` / `03`, 16px 900 başlık ve 11px `#94a3b8` açıklama; 18px köşe, `rgba(2,6,23,.5)` zemin. `🎮 Platformlar` alanı `01` bölümünün sonunda, tam genişlik input olarak duruyor. `🏷️ Etiketler` 11 adet `tagChoice` butonu (aktif `rgba(124,58,237,.22)` zemin, `rgba(124,58,237,.55)` kenar); seçili etiketler `fieldNote` satırında listeleniyor. Etiketlerden sonra `📺 YouTube Playlist URL` input'u ve `.youtubePanel` paneli geliyor; panelde iki işlem butonu ve API yoksa net hata mesajı gösteriliyor. Ardından RAWG ID / Slug, Steam App ID, Puan, Meta Kaynağı input'ları ve `.metaPanel` paneli (üç buton, `Meta bekleniyor.` durumu) yer alıyor. `04 Hikaye ve Karakter/Mekan` bölümü iki tam genişlik textarea ve `.storyPanel` paneliyle kapanıyor; `📝 Açıklama` alanı yok. `🎬 Video Adı` `.inputRow` içinde input + `🔍 Çek` butonu; 560px altında dikey dizilim. Yönetim `Videolar` başlığındaki `.sectionHead .actions` altı `.btn` ile sarılır: birincil `Yeni Video`, gerçek yerel okuma yapan `Yerel Veriden Çek`, üç rota bağlantısı (`Oynatma Listeleri`, `Serileri Yönet`, `Bölüm Takibi`) ve uyarı veren `Örnekleri Geri Yükle`. `/yonetim/seriler` için `.seriesStats` dört kart, `.seriesWorkGrid` üç kolon (liste / editör / önizleme); `.seriesItem.active` kırmızı kenar `rgba(239,68,68,.55)` ve `rgba(239,68,68,.14)` zemin; `.previewList` seçili videoları sırayla gösterir. 1100px'de önizleme alt satıra, 760px'de üç kolon tek kolona iner. `/yonetim/bolum-takibi` mevcut `.episodeGrid` üç kolonunu kullanır; `.episodeTrackerCard` kart içi ızgara, `.episodeTrackList` 210px kaydırmalı liste, `.episodeTrackRow` tıklanabilir bölüm satırı ve `.watched` durumu yeşil kenar `rgba(34,197,94,.3)` / zemin `rgba(34,197,94,.08)` ile gösterilir. `/yonetim/yayin-takvimi` için `.adminCalendarLayout` form + kutu paneli, `.adminCalendarGrid` 7 kolon, `.adminMonthCell` gün kutusu; `.adminCalendarBoard .todayCell` yeşil kenar/zemin ve `.todayCell > strong` yeşil gün numarası kullanır. 1100px'de tek kolon, 760px'de kutu boşlukları küçülür. `/yonetim/guncelleme-notlari` için `.adminUpdatesLayout` form + kart paneli, `.updateNotes` iki kolonlu kart ızgarası, `.updateNote` başlık/özet/sil düzeni; durum rozeti `pill-green` (Tamamlandı) / `pill-amber` (Planlandı). 1100px'de tek kolon, 760px'de kartlar tek kolona iner. `/yonetim/bakim-modu` `.adminMaintenanceLayout` form + önizleme paneli, `.adminMaintenanceStats` dört `.statCard`, `.maintenancePreviewCard` merkezî bakım önizlemesi; kapalıda yeşil, açıkta `.isOpen` ile amber zemin/kenar. İlerleme mevcut `.progress` bileşeniyle gösterilir. 1100px'de tek kolon, 760px'de özet kartları iki kolona iner. `/yonetim/kullanicilar` `.adminUserStats` altı kart, `.adminUsersLayout` form + yetki tanımları, `.roleInfoGrid` iki kolonlu rol kartları, `.userRows` / `.userRow` kullanıcı satırları; banlı satır `.bannedRow` ile amber kenar alır. Roller `ROLE_LABELS` emoji etiketleriyle gösterilir; 10 rol `ALL_ROLES` listesinden gelir ve her `.roleInfo` kartında `.roleGroup` üst etiketi (Tam yetki / Yönetim / İçerik / Yayın / Medya / Public / Kısıtlı) bulunur. 1400px'de üç, 1100px'de tek kolon, 760px'de kartlar ve satırlar iki/tek kolona iner. `/yonetim/veri-sagligi` `.dataHealthScore` skor kartı (yeşil/amber/kırmızı thematic), `.dataHealthStats` beş kart, `.dataHealthLayout` kontroller + yan paneller, `.dataHealthRow` durum rozetli satırlar; `.pill-red` kritik bulguları ayırır. 1400px'de üç, 1100px'de tek kolon, 760px'de iki karta iner. `/yetkili-rehberi` `.roleGuideHero` iki kolonlu başlık, `.roleGuideStats` dört kart, `.roleGuideLayout` katalog + yan paneller, `.roleGuideCard` grup rozetli rol kartları, `.roleGuideScaleList`, `.roleGuideRuleList` ve `.roleGuideChips` kullanır. Kurucu kartı kırmızı, kısıtlı kartı amber vurgu alır; 1100px'de tek kolon, 760px'de rol kartları tek kolona iner. `/yonetim/supabase` `.supabaseStats` dört kart, `.supabaseLayout` tablo eşlemesi + işlem panelleri, `.supabaseTable` ad/anahtar/sayı kartları, `.supabaseActions` iki kolonlu buton ızgarası, `.supabaseMessage.is-error / is-ok` durum kutusu ve `.supabaseSetup` kurulum listesi kullanır. 1400px'de istatistikler iki, 1100px'de düzen tek kolon, 760px'de tablo ve butonlar tek kolona iner.
- `prefers-reduced-motion` için tüm hareketler kapatılır.
- Sayfa kaydırması Next.js 16 `data-scroll-behavior="smooth"` özniteliğiyle yönetilir; CSS'te manuel kural yoktur.

## Erişilebilirlik

- Görünür odak halkası.
- Arama alanı, tablo seçim kutuları ve rol seçimleri için `aria-label`.
- `role="status"` bildirimleri.
- Kontrast oranları koyu tema üzerinde korunur.
