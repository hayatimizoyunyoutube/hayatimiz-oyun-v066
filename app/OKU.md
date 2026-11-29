# OKU.md — app

## Amaç
Next.js App Router kökü. Yerleşim, stiller, ikon, API hazırlığı ve sayfa giriş noktaları burada.

## İçindeki dosyalar
- `layout.js` — kök yerleşim, metadata ve `data-scroll-behavior="smooth"`.
- `globals.css` — tasarım token'ları, bileşen stilleri, Aşama 3 yönetim araçları ve responsive kırılımlar.
- `page.js` — ana sayfa girişi.
- `icon.png` — 64×64 gerçek logo favicon'u; yer tutucu `icon.svg` kaldırıldı.
- `apple-icon.png` — 180×180 gerçek logo, iOS ana ekran ikonu.
- `../public/hayatimiz-logo.png` — 512×512 şeffaf zeminli kaynak logo; üst barda `next/image` ile kullanılır.
- `api/` — Supabase durum/veri/temizleme route'ları, gerçek kapak doğrulama (`kapak/route.js`); RAWG ve YouTube için ayrılmış alanlar.
- `(site)/` — public rotalar.
- `yonetim/` — yönetim rotaları.

## Görevler
- Rota adlarını korur; yalnızca görünen etiketler değişir.
- Stil değişiklikleri token'lar üzerinden yapılır.
- Next.js 16 dokümanlarına uygun API kullanılır.
- Değişiklikler MASTER OKU.md ve PROJE-MANIFESTO.md'ye işlenir.

## Güncelleme Geçmişi
- v0.7.8 — `globals.css` içindeki mini/PiP stilleri (`.playerSentinel`, `.playerYerTutucu`, `.watchLayout.miniOynatici` kuralları) kaldırıldı; `.playerKutu` ve `.izlemeOzeti` stilleri korundu. Canlı `/izle` panel `position: static`, iframe **1**, mini **0**, konsol hatası **0**; üst bar sabitlemesi, kapak oranları, korunan seçiciler ve 9/7/3 seçenek sayıları değişmedi.
- v0.7.7 (mini/PiP `v0.7.8`'de kaldırıldı) — `globals.css` içine aynı iframe'i taşıyan mini/PiP kutusu (`.watchLayout.miniOynatici`, `position: fixed`, **420×287**), yer tutucu (`.playerYerTutucu`), liste kapak hover önizlemesi (`.playlistOnizleme`), gerçek süre satırı (`.listeSure`) ve gerçek oynatıcı bitişinden açılan özet paneli (`.izlemeOzeti`) stilleri eklendi. Üst bar sabitlemesi, kapak oranları, korunan seçiciler ve 9/7/3 seçenek sayıları değişmedi; canlıda konsol hatası **0**.
- v0.7.6 — `globals.css` içinde `.topbar` `sticky` yerine `fixed` yapıldı; `:root` `--ust-bar-yuksekligi` (masaüstü 150px, ≤860px 116px) ve `.appBody` `padding-top` içeriği barın altına aldı. `.seriesSortPanel` sticky üst değeri de değişkene bağlandı. Canlıda `scrollY=0/1200/6000/17536` için üst bar **x=14, y=14, 963×134** sabit, konsol hatası **0**; kapaklar ve korunan seçiciler değişmedi.
- v0.7.5 — `globals.css` içinde `@keyframes giriş` yalnızca opacity değiştirecek şekilde düzenlendi; `.appShell` artık transform katmanı bırakmıyor. Böylece `⌘ K` fixed butonu sayfa sonuna değil gerçek viewport'a sabitleniyor. Canlıda `scrollY=0` ve `1200` için buton aynı yerde (**x=922, y=646**), konsol hatası **0**; kapaklar ve korunan seçiciler değişmedi.
- v0.7.4 — `globals.css` kapakları kart genişliğine yaydı: `.playlistKapak` ve `.premiumSeriesBanner` `width: 100%`, `height: auto`, `aspect-ratio: 16 / 9`, `object-fit: contain`; mobilde de **100%**, küçük seri kapak **160px / 16:9**. `v0.7.3`'teki 320px sınırı kaldırıldı. Korunan seçiciler ve 9/7/3 seçenek sayıları değişmedi; canlı kutu ölçümü liste **429×241**, seri banner **427×240**, kırık **0**, konsol hatası **0**.
- v0.7.3 — `globals.css` kapak kutularını gerçek 16:9 orana eşitledi: `.premiumSeriesBanner` ve `.playlistKapak` `width: min(100%, 320px)`, `height: auto`, `aspect-ratio: 16 / 9`, `object-fit: contain`; `.premiumCover` `112px / 16:9`, mobil banner `280px`. Önceki 104px banner dikey %58 kırpıyor, 150px liste kutusu 81px yan boşluk bırakıyordu. Korunan seçiciler ve 9/7/3 seçenek sayıları değişmedi; canlı kutu ölçümü **320×180**, kırık **0**, konsol hatası **0**.
- v0.7.2 — `app/api/kapak/route.js` eklendi: gerçek YouTube kimlikleri için `maxresdefault → sddefault → hqdefault → mqdefault` adaylarını sunucuda `HEAD` ile doğrular, 20'şer gruplarla en fazla 400 kimliği tarar; tarayıcı 404 placeholder isteği yapmaz. `globals.css` içinde `.premiumSeriesBanner` `104px` (mobil `92px`), `.premiumCover` `64px`, `.playlistKapak` `150px` / `object-fit: contain`; seri kartı arka plan kapak katmanı kaldırıldı. Korunan seçiciler ve 9/7/3 seçenek sayıları değişmedi.
- v0.7.0 — `globals.css` içine `.premiumSeriesBanner` ve büyütülmüş `.premiumCover` stilleri eklendi; `.seasonGorunumSecici`, `.seasonDetailPanel`, `.seasonDetailRows .seasonDetailRow` yönetim sezon panelini biçimlendiriyor. Mevcut `.videoCard`, `.premiumSeriesCard`, yönetim menüsü ve korunan seçiciler değişmedi.
- v0.6.2 — `globals.css` içine `.adminKapak`, `.adminKapakYok`, `.adminVideoSatir`, `.listeKapakSatir`, `.listeAd`, `.seriesItem .adminVideoSatir` ve `.playlistKapakYok` stilleri eklendi. Mevcut `.playlistKapak`, `.videoCard`, premium seri ve yönetim menüsü stilleri korundu; yeni kapaklar yalnızca gerçek YouTube URL’lerini gösteriyor.
- v0.6.1 — `globals.css` içinde `.homeVitrin` tek kolonlu ana sayfa vitrini ve `.adminNavGroups` / `.adminNavGroup` / `.adminNavLinks` yönetim grubu stilleri eklendi. `.adminNav` kaydırmada sabit konumunu korudu; `.homeGrid` ve diğer korunan stiller değişmedi.
- v0.3.5 — `globals.css` içinde istatistik kartları ve dağılım çubukları stilleri eklendi; `/yonetim/istatistikler` sayfa girişi oluşturuldu.
- v0.3.4 — `globals.css` içinde tiyatro modu/oynatıcı kontrolleri, etiket önerileri, seri çakışması, hatırlatma tercihi ve içerik önerisi stilleri eklendi; `/yonetim/seri-cakisma` ve `/yonetim/icerik-onerileri` sayfa girişleri oluşturuldu.
- v0.2.5 — `globals.css` içinde yönetim sezon paneli stilleri (`.seriesKapsam`, `.seriesSeasonPanel`, `.seasonOrderRow`) eklendi.
- v0.2.4 — `globals.css` içinde `.premiumSeriesHead h3 a:hover` ve `.seasonSortRow` marjı eklendi; sezon kontrolleri kart başlığına taşındı.
- v0.2.3 — `globals.css` içinde seri kartı sezon sıralama seçicisi stilleri eklendi: `.seasonSortRow`, `.seasonSortLabel`, `.seasonSortSelect` (hover/focus dahil). Mevcut `.seasonTitle b` ve `.seasonRows .premiumLine` stilleri korundu.
- v0.2.1 — `layout.js` metadata başlığı sabit metin yerine `VERSION` sabitini kullanıyor; sürüm `package.json` tek kaynağından geliyor.
- v0.2.0 — `globals.css` içinde gömülü izleme bölüm listesi stilleri: `.episodeGroupTitle` oyun başlığı ayırıcısı, `button.episodeRow` tam genişlik/vurgu geçişi ve aktif satırın tıklanabilir hâli. `/seriler` filtre paneli (`.seriesSortPanel`) kaydırmada sabit; masaüstü `top:126px`, ≤860px `top:108px`. ≤860px üst bar da sticky, marka metni gizli ve kategoriler yatay kaydırmalı. Sezon kartlarına açık durum vurgusu, chevron ve toplu aç/kapat stilleri eklendi.
- v0.2.0 — Gerçek logodan şeffaf `icon.png` / `apple-icon.png` / `public/hayatimiz-logo.png` üretildi; `icon.svg` yer tutucusu kaldırıldı. `globals.css` gerçek logo için arka plansız `.brandMark` ve kaydırmada sabit `.adminNav` stillerini aldı (1180px altı `top:160px`, 760px altı `top:190px`).
- v0.1.0 — Aşama 2: klasör ve OKU.md oluşturuldu.
- v0.2.0 — Aşama 3: yönetim araçları stilleri eklendi; kaydırma Next.js 16 yaklaşımına uyarlandı; referans palet ve tek üst menü düzeni uygulandı.
- v0.2.0 — Ana sayfa hero'su geniş ekranda iki kolon (metin solda, vitrin sağda), arama formu 760px, `.homeHeroWrap` ve `.homeCalendarCard` stilleri eklendi.
- v0.2.0 — `.homeGrid`, `.homeGridRail`, `.homePanel` ve `.statusBar` alt ızgara stilleri eklendi.
- v0.2.0 — `.calendarStats`, `.todayClockCard`, `.publicMonthCalendar`, `.publicMonthCell`, `.publicTinyEvent` ve `.coverEvent` takvim stilleri eklendi; 1180/720/560px kırılımları tanımlandı.
- v0.2.0 — `.statusHero`, `.statusStats`, `.publicStatusGrid`, `.statusCheckCard`, `.publishChecklist`, `.roadList`, `.note` ve `.activityItem` durum sayfası stilleri eklendi.
- v0.2.0 — `.guideHero` iki kolonlu düzeni, `.guideTimeline` ve `.guideNote` stilleri eklendi; 900/560px kırılımları tanımlandı.
- v0.2.0 — `.fieldNote`, `.statusButtons` ve `.statusChoice` stilleri eklendi; emojili durum butonları ve tüm tür listesi Video Ekle formunda.
- v0.2.0 — `.formSection`, `.formStep`, `.formSectionTitle`, `.formSectionNote` stilleri eklendi; `01 Temel Bilgiler`, `02 Görseller`, `03 Etiketler ve Kaynaklar` başlıkları formda sırayla görünüyor; `.tagChoices` / `.tagChoice` buton stilleri, `.youtubePanel`, `.metaPanel` ve `.storyPanel` düzenleri, video adı yanındaki `.inputRow` satırı eklendi. Yönetim `Videolar` başlığındaki beş buton mevcut `.sectionHead .actions` / `.btn` stillerini kullanıyor. `/yonetim/seriler` için `.seriesStats`, `.seriesWorkGrid`, `.seriesItems`, `.seriesItem.active`, `.seriesSaveForm`, `.seriesSortActions`, `.seriesTableWrap`, `.seriesOrderInput` ve `.previewList` stilleri eklendi.
- v0.2.0 — `/yonetim/supabase` rotası ve `api/supabase` route'ları eklendi; `.supabaseStats`, `.supabaseLayout`, `.supabaseTable`, `.supabaseActions`, `.supabaseMessage`, `.supabaseSetup` ve `.supabaseNote` stilleri tanımlandı.
- v0.2.0 — `.authShell`, `.authCard`, `.authAside`, `.authList`, `.authAsideNote`, `.authMain`, `.authForm`, `.authField`, `.authInputWrap`, `.authToggle`, `.authRemember`, `.authError`, `.authHint`, `.authSubmit`, `.authSwitch` stilleriyle giriş/kayıt formları profesyonel düzenle kuruldu; 860px'de tek kolon.

## Son Değişiklik Tarihi
- 28.11.2026
