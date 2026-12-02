# PROJE-MANIFESTO.md

## v0.8.3 — “YouTube Kanalını Çek” videoları ve canlı yayınları geri getiriyor

- Kullanıcı, kanal çekiminde yalnızca oynatma listelerinin geldiğini; videoların, tamamlanmış canlı yayınların ve serilerin gelmediğini bildirdi.
- Kök neden `gecmisKaydet()`: her çekimde videoların ve listelerin **tam kopyası** `hyo_degisiklik_gecmisi_v1` içine yazılıyordu. Birkaç çekimde bu anahtar **4,4 MB**'a, toplam depolama **14,21 MB**'a çıktı; `localStorage` kotası dolunca video yazımı başarısız oluyor, oynatma listeleri videolardan **önce** yazıldığı için geriye yalnızca listeler kalıyordu.
- Düzeltmeler: (1) değişiklik geçmişi 60 KB'den büyük alanları anlık görüntüye almıyor, toplam **600 KB / 30 kayıt** ile sınırlı; eski şişmiş kayıtlar ilk açılışta otomatik temizleniyor. (2) `videolarıKaydet()` video + oynatma listelerini **tek adımda ve geri alınabilir** yazıyor; kota hatasında geçmiş temizlenip bir kez yeniden deniyor, yine olmazsa ikisi de eski hâline dönüyor. (3) `kanalÇek()` önce videoları yazıyor, listeleri sonra ekliyor. (4) Büyük kişisel değerler **HTTP 413** üretmesin diye buluta yansıtılmıyor.
- Canlı doğrulama (`hayatimiz-oyun-five.vercel.app`, v0.8.3): temiz yerel depoda **📥 YouTube Kanalını Çek** → **1322** video / **241** liste / **1075** canlı yayın; arşiv **1322** `.videoCard h3` (sort **9**), `/seriler` **34** kart / **661** `.seasonRows .premiumLine` / **195** `.seasonTitle b` (form sort **7**, `sezon-siralama` **3**), `/koleksiyonlar` **241** `.playlistCard`; yönetim panelindeki aynı buton da başarılı oldu ve `/yonetim/duzenleme-takibi` sayfasına yönlendirdi.
- Depolama **14,21 MB → 1,49 MB**; değişiklik geçmişi **0** dev kayıt; Supabase **1322** video / **34** seri / **241** liste / **1** kullanıcı / **10** rol; konsol hatası **0**.
- Yedekler: kod öncesi `yedek/hayatimiz-oyun-yedek-2026-12-02-v0.8.2-1.zip` (**1.190.377 bayt / 203 giriş**), `yedek/supabase-veri-2026-12-02-v0.8.2-kanal-oncesi.json` (**1.184.581 bayt**). Vercel `hayatimiz-oyun-jxagnf5yn` **Ready**, canlı başlık `v0.8.3`.

## v0.8.2 — Yerel + Supabase içeriğini tamamen boşaltma

- Kullanıcı “Tabloları Boşalt” sonrası sitenin hâlâ dolu görünmesini bildirdi; Supabase boşalsa da site `localStorage`’dan okuduğu için 1352 video kalıyordu.
- Eski “🧹 Tabloları Boşalt” kaldırıldı; yerine `/yonetim/supabase` → İşlemler içinde **“🧨 İçerikleri Tamamen Boşalt (Yerel + Supabase)”** eklendi. Videolar, oynatma listeleri ve seriler hem Supabase’den hem bu tarayıcıdan silinir; kullanıcı hesapları ve site ayarları korunur, site anında boşalır.
- “🔄 Sıfırla ve Yeniden Getir” artık arşivde oynatma listesi yoksa kanalın **gerçek** YouTube listelerini `lib/youtubeIceAktarma.js` → `kanalListeleriniÇek()` ile çeker; tam boşaltma sonrasında listeler videolardan türetilmez.
- Canlı doğrulama: boşaltma sonrası `videolar 0`, `seriler 0`, `oynatma_listeleri 0`, `kullanicilar 1`, `roller 10`, `site_ayarlari 3`; arşiv **0** kart, `/seriler` **0** kart, `/koleksiyonlar` **0**, konsol hatası **0**. Yeniden getirme testi: **1352** video / **26** seri / **241** gerçek liste.
- Yedekler: `yedek/hayatimiz-oyun-yedek-2026-12-02-v0.8.1-1.zip` (**1.187.431 bayt / 203 giriş**), `yedek/hayatimiz-oyun-yedek-2026-12-02-v0.8.2.zip` (**1.188.584 bayt / 203 giriş**), `yedek/supabase-veri-2026-12-02-v0.8.2.json` (**551 bayt**). Vercel `hayatimiz-oyun-8e9smoc4c` **Ready**, canlı başlık `v0.8.2`.

## v0.8.1 — İçerikleri sıfırla ve YouTube'dan yeniden getir

- Yönetim ekranına (`/yonetim/supabase` → İşlemler) **“🔄 İçerikleri Sıfırla ve Yeniden Getir”** butonu eklendi. Buton önce `GET /api/supabase/yenile` ile kanal video sayısını gösterir ve onay ister; onaydan sonra `POST` aynı rotada tam sıfırlama yapar.
- Rota sırası: kanalın **tüm** yüklemelerini çek (normal video + tamamlanmış canlı yayın) → hiç video yoksa hiçbir şey silme → mevcut satırları belleğe yedekle → videolar → seriler → oynatma listeleri sil → YouTube'dan gelen videoları, serileri ve listeleri yeniden yaz. Yazma hatasında eski satırlar geri yüklenir; oturum `x-hyo-oturum` ile doğrulanır, API anahtarı istemciye gitmez.
- `youtube_id` bazında kullanıcı emeği korunur: `watched`, `releaseDate`, `status`, `genre`, `platforms`, `rawgId`/`rawgSlug`/`steamAppId`/`score`/`metaSource`/`story`/`characters`/`tags`, `canliYayin` ve `seriElle` + `seriesName`/`sezonAdı`/`sezonNo`. İsteğe bağlı `yedek` gövdesiyle JSON dökümündeki seri kararları `youtube_id` üzerinden taşınabilir.
- Ortak YouTube mantığı `lib/youtubeIceAktarma.js` içine alındı (`kanalYüklemeleriniÇek`, `videoKaydıÜret`, `shortsMu`, `temizleMetin`); günlük `/api/youtube/otomatik` cron'u da bunu kullanır.
- Canlı doğrulama: kanalda **1352** video; **1319** eski video / **34** seri / **240** liste silinip **1352** video / **34** seri / **240** liste yazıldı. Yedek dökümüyle `seriesName` farkı **0**, Easter Egg `A Way Out`; arşiv **1352** kart, `/seriler` **34** kart / **667** satır / **199** başlık, arşiv sıralaması **9**, seri formu **7**, `sezon-siralama` **3**, konsol hatası **0**.
- Yedekler: `yedek/hayatimiz-oyun-yedek-2026-12-02-v0.8.1.zip` (**1.184.627 bayt / 203 giriş**, `.env.local` dahil, hariç giriş **0**) ve `yedek/supabase-veri-2026-12-02-v0.8.1.json` (**2.511.744 bayt**).

## v0.8.0 — YouTube otomatik içe aktarma

- Yeni `/api/youtube/otomatik` rotası: kanalın son 50 yüklemesini okur, youtube_id bazında daha önce kayıtlı olmayan videoları `videolar` tablosuna yazar. Shorts atlanır; seri/sezon adı `seriTahmini` + `sezonAdıBul` ile türetilir; mevcut kayıtlara dokunulmaz, hiçbir video silinmez. `vercel.json` ile günlük cron (03:00 UTC) eklendi; `CRON_SECRET` tanımlıysa istek doğrulanır. Easter Egg “Odası” çapraz referans videoları artık ayrı bir sezon/oda oluşturmaz, ait olduğu oyunun (seriesName) sezonuna bağlanır (İt Takes Two'tan A Way Out Easter Egg Odası → A Way Out). Kod öncesi yedek `yedek/hayatimiz-oyun-yedek-2026-11-30-v0.7.9-1.zip` (**1.175.248 bayt / 202 giriş / 0.7.9**). `npm run test:surum` → `v0.8.0`, `npm run build` hatasız (**40** statik sayfa, **12** API rotası + `/api/youtube/otomatik`). Vercel production **Ready**, canlı başlık `Hayatımız Oyun - v0.8.0`, endpoint testi **50 kontrol / 0 yeni / 50 kayıtlı**, sayaçlar değişmedi, konsol hatası **0**.

## v0.7.9 — Sezon ve bölüm sıralaması ayrıldı

- Kullanıcı şikâyeti: "sezonlar içinde de ayrı çıkış tarihine göre sırala getir; sezonları sıralıyoruz, içindeki bölümleri de sırala; güncelle deyince 175 bölümü sıralıyor." **Sezon sırası ile sezon içi bölüm sırası artık bağımsız.**
- `/seriler`: her kartta `name="bolum-siralama"` (`🎬 Kayıt sırası` varsayılan, `📅 Çıkış tarihi`, `🔤 A-Z`). Tarih modu gerçek `releaseDate || youtubePublishedAt`; eksik tarih en sona, tahmini tarih yok. Mevcut `sezon-siralama` (3 seçenek) ve arşiv `sort` (9) / seri formu (7) korundu. Kart içi tercih kalıcı kayda yazılmaz, açık sezonları kapatmaz.
- `/yonetim/seriler`: "📅 Sezonları Çıkış Tarihine Göre Güncelle" yalnızca `sezonNo` yazar ve bölüm sıralarını korur; "📅 Bu Sezondaki Bölümleri Çıkış Tarihine Göre Sırala" yalnızca Sezon Görünümü'nde seçili sezonun `seriesOrder` değerlerini yazar. Genel `sırala('tarih')` yolu kaldırıldı; hiçbir eylem 175 bölümü tek seferde sıralamaz.
- Korunanlar: `.videoCard h3`, `.videoCard .metaLine span:last-child`, `.premiumSeriesCard h3`, `.seasonTitle b`, `.seasonRows .premiumLine`, `Videolar` / `Oynatma Listeleri`, `sezonAdı` / `sezonNo` / `seriElle` / `sezonluSeriler()`, `seriyiKaydet` yazıları. Yeni kalıcı `hyo_*` anahtarı, tablo, DDL veya sahte içerik yok.
- Yedekler: `yedek/hayatimiz-oyun-yedek-2026-11-30-v0.7.8.zip` (**1.170.916 bayt / 202 giriş / 0.7.8**) ve `yedek/hayatimiz-oyun-yedek-2026-11-30-v0.7.9.zip` (**1.171.970 bayt / 202 giriş / 0.7.9**). `npm run test:surum` → `v0.7.9`, `npm run build` hatasız (**40** statik sayfa, **12** API rotası). GitHub kod commit `444c490`; Vercel deploy sonrası canlı ölçümler eklenecek.

## v0.7.8 — Mini/PiP geri alındı

- Kullanıcı `3` (PiP/mini oynatıcı) ve `7` (`/izle` mini oynatıcı) özelliklerini beğenmedi; **tamamen kaldırıldı**. `SiteApp.js` içindeki `miniOynatici` / `pipOynatici` state’leri, scroll/resize tabanlı sentinel etkisi, `🪟 Mini (PiP)` butonu, iframe `allow` içindeki `picture-in-picture`, `.playerSentinel` ve `.playerYerTutucu` öğeleri ile `globals.css` içindeki `.watchLayout.miniOynatici` kuralları silindi.
- Kalan gerçek özellikler korundu: `6` Supabase `izleme_konumu` tarih bazlı birleştirme, `12` gerçek oynatıcı bitişinden özet paneli, `25` doğrulanmış kapak hover önizlemesi, `26` YouTube `contentDetails.duration` kaynaklı toplam süre. `10` intro/outro için gerçek zaman damgası hâlâ yok; butonlar gizli. `?liste=`, `?devam=1`, tiyatro/hız/altyazı, aynı iframe ve router sözleşmeleri değişmedi; yeni tablo/DDL/`hyo_*` anahtarı yok.
- Canlı doğrulama: `/izle?id=yt-mx173yfd-ay2cx` iframe **1**, `allow` içinde picture-in-picture **yok**, mini buton **0**, sentinel/yer tutucu **0**, `.watchLayout.miniOynatici` **false**, panel `position: static`, `scrollY=1091` sonrası mini **false**, konsol hatası **0**. `/koleksiyonlar` **240** kart / **240** kapak / **239** süre satırı; `/seriler` **34** kart / **659** sezon satırı / **194** başlık; arşiv **1319** video; arşiv **9**, seri formu **7**, sezon sıralaması **3**. Yedekler `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.7-1.zip` (**1.168.725 bayt / 202 giriş / 0.7.7**) ve `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.8.zip` (**1.168.025 bayt / 202 giriş / 0.7.8**). `npm run test:surum` → `v0.7.8`, `npm run build` hatasız (**40 statik sayfa, 12 API rotası**). GitHub `1598d84`, Vercel production `dpl_AkLNrFYBFVgkweiKawvyT6avC8LC` **Ready**, canlı başlık `Hayatımız Oyun - v0.7.8`.

## v0.7.7 — Gerçek izleme ve liste özellikleri (mini/PiP `v0.7.8`'de kaldırıldı)

- Kullanıcı 7 özellik seçti: **3** (PiP/mini oynatıcı), **6** (cihazlar arası izleme ilerlemesi), **7** (`/izle` mini oynatıcı), **10** (intro/outro atla), **12** (izleme sonu özeti), **25** (kapak hover önizlemesi), **26** (toplam süre). Bunlardan **3/6/7/12/25/26** gerçek veri ve gerçek oynatıcı olaylarıyla tamamlandı; **10** için gerçek zaman damgası bulunamadı, bu yüzden ilgili butonlar gizli kaldı ve rastgele saniye uydurulmadı.
- Oynatıcı akışında tek iframe korundu: `🪟 Mini (PiP)` butonu mevcut iframe'i `position: fixed` küçük kutuya taşıyor, scroll ile aynı davranış otomatik tetikleniyor; `?liste=`, `?devam=1`, tiyatro/hız/altyazı ve `router.replace` sözleşmeleri değişmedi. Supabase `izleme_konumu` birleştirmesi `tarih` alanına göre **en yeni kaydı** seçiyor; yeni `hyo_*` anahtarı, tablo veya DDL yok.
- Süreler YouTube `contentDetails.duration` alanından sunucuda okunuyor; API anahtarı tarayıcıya gönderilmiyor. Kapak hover önizlemesi `/api/kapak` ile doğrulanmış aynı gerçek thumbnail'ı kullanıyor. Özet paneli yalnızca gerçek `currentTime` ilerlemesi ve oynatıcı `1→0` durum geçişiyle açılıyor.
- Canlı doğrulama: `/koleksiyonlar` **240** kart / **240** kapak / **239** gerçek süre satırı; `/izle` **1** iframe, mini kutu **420×287**, gerçek `currentTime=9276.021` ve bitiş özeti; `/seriler` **34** kart / **659** sezon satırı / **194** başlık, arşiv **9**, seri formu **7**, sezon sıralaması **3**, konsol hatası **0**. Yedekler `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.6-1.zip` (**1.159.567 bayt / 201 giriş / 0.7.6**) ve `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.7.zip` (**1.164.088 bayt / 202 giriş / 0.7.7**). `npm run test:surum` → `v0.7.7`, `npm run build` hatasız (**40 statik sayfa, 12 API rotası**). GitHub `4fcd0c4`, Vercel production `dpl_Hv1HdVa4WL7PNucAczaKoth6cq3e` **Ready**, canlı başlık `Hayatımız Oyun - v0.7.7`.

## v0.7.6 — Üst kategori menüsünü viewport'a sabitle

- Kullanıcı şikâyetini netleştirdi: mavi çerçeveli öğe `⌘ K` değil, **üst kategori menüsü** (`Ana Sayfa`, `Oyun Arşivi`, `Seriler`, vb.) ve istenen davranış üst barın yapışmasıydı. `v0.7.5` üst barı `sticky; top: 14px` bırakmıştı; yarı saydam cam yüzey ve üstteki boşluk, aşağı kaydırırken içeriğin arkadan geçmesine ve barın sanki sonradan gelmesine yol açıyordu.
- `app/globals.css` içinde `.topbar` artık `position: fixed; top: 14px; left/right: 26px` (dar ekranlarda 14px). `:root` üzerinde `--ust-bar-yuksekligi: 150px`, `≤860px` kırılımında **116px**; `.appBody { padding-top: calc(var(--ust-bar-yuksekligi) + 20px) }` içeriği barın altına alıyor. `.seriesSortPanel` sticky üst değeri de aynı değişkene bağlandı. Kapak oranları, `/api/kapak`, `PlaylistCard` / `SeriesPanel` veri akışı, `izleSayfa()` kuyruğu, korunan seçiciler ve Supabase sayaçları aynen duruyor; sahte/demo içerik veya yeni `hyo_*` anahtarı yok.
- Canlı doğrulama: **1000×700** viewport ve gerçek **34** seri kartıyla `scrollY=0`, `1200`, `6000` ve en alt **17536** için bar aynı yerde: **x=14, y=14, 963×134**, `position: fixed`, `.appBody` üst boşluğu **170px**, konsol hatası **0**. **659** sezon satırı, **194** başlık, arşiv **9** / seri formu **7** / sezon sıralaması **3** korundu.
- Öncesinde `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.5-1.zip` (**1.156.702 bayt**, **201 giriş**, sürüm `0.7.5`), kod sonrası doküman öncesi `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.6.zip` (**1.156.822 bayt**, **201 giriş**, sürüm `0.7.6`, `.env.local` dahil, hariç giriş **0**) alındı. `npm run test:surum` → `v0.7.6`, `npm run build` hatasız (40 statik sayfa, 11 API rotası). GitHub `44ead83`, onaylı Vercel production `dpl_9GGJpsomw7qvDYGk7fL8vBYdgm78` **Ready**, canlı başlık `Hayatımız Oyun - v0.7.6`.

## v0.7.5 — Global arama butonunu viewport'a sabitle

- Kullanıcı “şu üst buton aşağı kaydırınca geliyor sabit kalsın” diye bildirdi. Canlı DOM incelemesinde `⌘ K` butonunun CSS'te `position: fixed` olduğu, ancak `.appShell` üzerindeki `giriş` animasyonunun `transform: translateY(6px) → transform: none` bitiş değeriyle kimlik matrisi bıraktığı görüldü. Bu yüzden `fixed` buton viewport yerine yaklaşık **18.200px**'lik `.appShell` kabına sabitleniyor ve sayfa aşağı kaydırıldığında görünüyordu.
- `app/globals.css` içinde `@keyframes giriş` artık yalnızca `opacity` değiştiriyor. `.appShell` computed `transform` değeri **`none`** oldu; `⌘ K` butonu sayfa uzunluğundan bağımsız olarak viewport'ta kalıyor. `TopBar` `sticky` yapısı, kapak oranları, `/api/kapak`, `PlaylistCard` / `SeriesPanel` veri akışı, `izleSayfa()` kuyruğu, korunan seçiciler ve Supabase sayaçları aynen duruyor; sahte/demo içerik veya yeni `hyo_*` anahtarı yok.
- Canlı doğrulama: **1000×700** viewport'ta `scrollY=0` ve `scrollY=1200` için buton aynı yerde: **x=922, y=646, 51×37**, `bottom: 18px`, `position: fixed`, `.appShell` transform `none`. Uzun `/seriler` sayfasında **34** seri kartı yüklüyken de aynı sonuç; **659** sezon satırı, **194** başlık, arşiv **9** / seri formu **7** / sezon sıralaması **3**, konsol hatası **0**.
- Öncesinde `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.4-1.zip` (**1.153.692 bayt**, **201 giriş**, sürüm `0.7.4`), kod sonrası doküman öncesi `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.5.zip` (**1.153.692 bayt**, **201 giriş**, sürüm `0.7.5`, `.env.local` dahil, hariç giriş **0**) alındı. `npm run test:surum` → `v0.7.5`, `npm run build` hatasız (40 statik sayfa, 11 API rotası). GitHub `36ba811`, onaylı Vercel production `dpl_CW9hKdk1qAkdFvKUZEDVFcTGoUu8` **Ready**, canlı başlık `Hayatımız Oyun - v0.7.5`.

## v0.7.4 — Kapakları kart genişliğinde büyüt

- Kullanıcı `v0.7.3` sonrası “şimdi de kapaklar küçük oldu” diye bildirdi. Canlı ölçümde liste kartının iç genişliği **429px**, seri kartının iç genişliği **427px** iken kapaklar `min(100%, 320px)` kuralıyla 320px'te kalmıştı.
- `globals.css` yalnızca sunum katmanında değişti: `.playlistKapak` ve `.premiumSeriesBanner` için `width: 100%`, `height: auto`, `aspect-ratio: 16 / 9`, `object-fit: contain`; gereksiz `max-width`/otomatik yatay boşluk kaldırıldı, mobil genişlik de **100%**. Küçük seri kapak **112px → 160px** (canlı **158×89**). Gerçek YouTube görselleri, `/api/kapak` doğrulaması, `PlaylistCard` bağlantıları, `SeriesPanel` aday seçimi ve `izleSayfa()` kuyruğu aynen duruyor; sahte/demo görsel veya yeni `hyo_*` anahtarı yok.
- Canlı doğrulama: `/koleksiyonlar` **240** kart / **240** kapak, kutu **429×241**, oran **1.78**, yan boşluk **1px**, kırık **0**, natural örnek **1280×720**; `/seriler` **34** kart, banner **427×240**, img **425×238**, küçük kapak **158×89**, kırık **0**, **659** sezon satırı, **194** başlık. Arşiv **9** / seri formu **7** / sezon sıralaması **3**, korunan seçiciler, `Videolar` / `Oynatma Listeleri` etiketleri ve Supabase sayaçları değişmedi; konsol hatası **0**.
- Öncesinde `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.3-1.zip` (**1.152.150 bayt**, **201 giriş**, sürüm `0.7.3`), kod sonrası doküman öncesi `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.4.zip` (**1.152.119 bayt**, **201 giriş**, sürüm `0.7.4`, `.env.local` dahil, hariç giriş **0**) alındı. `npm run test:surum` → `v0.7.4`, `npm run build` hatasız (40 statik sayfa, 11 API rotası). GitHub `8490160`, onaylı Vercel production `dpl_GqCJY4wGBMTwgrX8ZQafH1xAC1Pn` **Ready**, canlı başlık `Hayatımız Oyun - v0.7.4`.

## v0.7.3 — Kapakları 16:9 oranda kırpma/boşluksuz göster

- Kullanıcı seri ve oynatma listesi kapaklarının “berbat”, YouTube'dan çekilen görsel yüzünden tam belli olmadığını bildirdi. Canlı ölçüm iki somut hatayı gösterdi: `.premiumSeriesBanner` **429×102** kutuya 1280×720 görseli `object-fit: cover` ile sığdırıp dikey yaklaşık **%58** kırpıyordu; `.playlistKapak` **429×150** kutuda `contain` ile gösterilip **81 px** yan boşluk bırakıyordu.
- `globals.css` yalnızca sunum katmanında değişti: `.premiumSeriesBanner` ve `.playlistKapak` için `width: min(100%, 320px)`, `height: auto`, `aspect-ratio: 16 / 9`, `object-fit: contain`; küçük seri kapak `.premiumCover` **112px / 16:9**, mobilde banner en fazla **280px**. Gerçek YouTube kapakları, `/api/kapak` sunucu doğrulaması, `SeriesPanel` aday seçimi, `PlaylistCard` bağlantıları ve `izleSayfa()` kuyruğu aynen duruyor; sahte/demo görsel veya yeni `hyo_*` anahtarı yok.
- Canlı doğrulama: `/koleksiyonlar` **240** kart / **240** kapak, kutu **320×180**, yan boşluk **0**, kırık **0**, natural örnek **1280×720**; `/seriler` **34** kart, banner **320×180**, küçük kapak **110×62**, yüklenen banner örneklerinde kırık **0**, **659** sezon satırı, **194** başlık. Arşiv **9** / seri formu **7** / sezon sıralaması **3**, korunan seçiciler, `Videolar` / `Oynatma Listeleri` etiketleri ve Supabase sayaçları değişmedi; konsol hatası **0**.
- Öncesinde `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.2-1.zip` (**1.148.968 bayt**, **201 giriş**, sürüm `0.7.2`), kod sonrası doküman öncesi `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.3.zip` (**1.148.996 bayt**, **201 giriş**, sürüm `0.7.3`, `.env.local` dahil, hariç giriş **0**) alındı. `npm run test:surum` → `v0.7.3`, `npm run build` hatasız (40 statik sayfa, 11 API rotası). GitHub `592d438`, onaylı Vercel production `dpl_63H7GXTwp4mNFNZAXDZJ9tiQySJj` **Ready**, canlı başlık `Hayatımız Oyun - v0.7.3`.

## v0.7.2 — Ölçülü seri kapakları, tam liste kapakları ve sitede oynatma

- Kullanıcı public seri kapaklarının çok büyük olmadan net görünmesini, oynatma listesi kapaklarının tam/net görünmesini ve listelerin siteden izlenebilmesini istedi.
- `SeriesPanel` banner yüksekliği `184px → 104px` (mobil `92px`), küçük kapak `88px → 64px`; kart arka planına kapak katmanı kaldırıldı, overlay gradyanı hafifletildi. Gerçek `maxresdefault` kapak korundu; canlıda **34/34** banner yüklendi, kırık **0**, kutu ölçümü **104px / 62px**.
- `PlaylistCard` kapak kutusu `120px → 150px` ve `object-fit: contain`; kaynak artık çoğunlukla **1280×720**. Canlıda **240/240** kapak yüklendi, kırık **0**, kutu **457×150**. Birincil aksiyon `▶️ Sitede İzle` → `/izle?liste=<id>&id=<videoId>`, ikincil `📺 YouTube'da Aç` korundu. `izleSayfa()` `?liste=` kaydındaki gerçek video sırasını kuyruk ve bölüm listesi olarak kullanıyor; 1 ve 5 videolu listelerle oynatma doğrulandı.
- `/api/kapak/route.js` eklendi: 11 haneli gerçek YouTube kimlikleri için `maxresdefault → sddefault → hqdefault → mqdefault` adaylarını sunucuda `HEAD` ile doğrular, 20'şer gruplarla en fazla 400 kimliği tarar. Tarayıcı yalnızca var olan görseli ister; önceki tek konsol hatası (`QK5mWU3qZpc/maxresdefault.jpg` 404) bu yolla `sddefault.jpg`'e çevrildi ve canlı konsol hatası **0** oldu. Özel kapaklara dokunulmaz, sahte/demo görsel üretilmez; API anahtarı gerekmez.
- Korunanlar: `sezonAdı`, `sezonNo`, `seriElle`, `sezonluSeriler()`, `select[name=sort]` 9, `/seriler` formu 7, `select[name=sezon-siralama]` 3, `.videoCard h3`, `.videoCard .metaLine span:last-child`, `.premiumSeriesCard h3`, `.seasonTitle b`, `.seasonRows .premiumLine`, `Videolar` / `Oynatma Listeleri`. Yeni tablo, DDL veya kalıcı `hyo_*` anahtarı yok; Supabase sayaçları değişmedi.
- Öncesinde `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.2.zip` alındı: **1.143.966 bayt**, **201 giriş**, sürüm `0.7.2`, `.env.local` dahil, hariç giriş **0**. `npm run test:surum` → `v0.7.2`, `npm run build` hatasız (40 statik sayfa, 11 API rotası). GitHub `8dc5a01`, onaylı Vercel production `dpl_7h4qa51wRHBCuhPXkUMCzLvrbgvD` **Ready**, canlı başlık `v0.7.2`, konsol hatası **0**.

## v0.7.1 — 404 placeholder kapaklarında gerçek fallback

- Canlı doğrulamada YouTube'un bazı videolarda `maxresdefault` / `sddefault` için HTTP 404 döndürüp 120×90 placeholder JPEG gönderdiği, tarayıcının `load` ürettiği için `onError` fallback'inin çalışmadığı görüldü.
- `SeriesPanel` artık `youtubeKapakAdaylari()` listesini sırayla gerçekten yüklüyor, `naturalWidth >= 200` olan ilk adayı seçiyor; YouTube dışı özel kapaklar yalnızca yüklenip yüklenebilirlik açısından kontrol ediliyor ve değiştirilmiyor. Olay tabanlı `onError` yedek olarak kaldı.
- Gerçek kayıt (`oHg5SJYRHA0`, Rick Astley — Never Gonna Give You Up) ile doğrulama: `maxresdefault` ve `sddefault` 120×90 placeholder, `hqdefault` 480×360 yüklendi. Normal 34 seride 34/34 banner `maxresdefault`, kırık **0**, konsol hatası **0**; 9/7/3 seçenek ve 4. sezon akışı değişmedi. Yeni tablo/DDL/`hyo_*` anahtarı yok. GitHub `3e6df91`, Vercel production `dpl_FAbA3mHyfo5AwUc72zXsVb8gWser` **Ready**.

## v0.7.0 — Büyük seri kapakları ve yönetimde sezon derinliği

- Kullanıcı iki talebi iletti: public seri kapakları büyük/profesyonel görünsün; admin seri düzenlemede sezon seçilince (ör. 4. sezon) o sezonun videoları görünüp ekleme/silme/düzenleme yapılabilsin.
- Public kapak `youtubeKapakAdaylari()` ile gerçek kayıttan türetiliyor: `cover` YouTube thumbnail ise aynı kimlikten `maxresdefault` → `sddefault` → `hqdefault` → `mqdefault`; elle girilen özel kapak olduğu gibi kalıyor. `videoKapağı()` küçük kartlarda her zaman var olan `hqdefault` kullanıyor. `.premiumSeriesBanner` ve büyütülmüş `.premiumCover` eklendi; görsel yüklenemezse sıradaki adaya geçiliyor. Sahte kapak/örnek veri yok.
- Admin `aktifSezonNo` yerel görünüm durumu; `select[name=yonetim-sezon]` ile `?seri=...&sezon=4` doğrudan sezon açıyor. Tablo/önizleme filtreleniyor; `secilenler`, `sıralar`, `sezonHaritası` tüm sezonları koruyor, `⬇️ Kaydet` diğer sezonları temizlemiyor. Sezon panelinde `➕ Bu Sezona Bölüm Ekle`, satırda `✏️ Düzenle`, `🗑️ Sil`, `➖ Seriden Çıkar` var. Silme `onVideoSil` → `videoyuKalıcıSil` → `videolarıKaydet()` ile localStorage, geçmiş, aktivite ve Supabase yazımını kullanıyor.
- Video formuna `sezonNo` / `sezonAdı` eklendi; `EMPTY_VIDEO_FORM` güncellendi. Bağlam `seri`, `sezon`, `sezonNo`, `donus=seriler` query parametreleriyle taşınıyor; düzenlemede ham `sezonNo=0` olsa bile görünen sezon numarası forma yazılıyor. Kayıt sonrası aynı seri/sezona dönülüyor.
- Korunanlar: `sezonAdı`, `sezonNo`, `seriElle`, `sezonluSeriler()` türetimi, `select[name=sort]` 9, `/seriler` formu 7, `select[name=sezon-siralama]` 3, `.videoCard h3`, `.videoCard .metaLine span:last-child`, `.premiumSeriesCard h3`, `.seasonTitle b`, `.seasonRows .premiumLine`, `Videolar` / `Oynatma Listeleri` etiketleri. Yeni kalıcı `hyo_*` anahtarı, yeni tablo veya DDL yok. Doğrulama: build temiz, konsol hatası **0**; GitHub `af46bfd`, onaylı Vercel production `dpl_5NBZEya8NYpSDgPxYzAtvwAT6My5` **Ready**, canlı 34 kart / 34 banner / 659 sezon satırı / 9+7+3 seçenek / 4. sezon 2 satır, başlık `v0.7.0`, Supabase sayaçları korundu.

## v0.6.9 — Kişisel verilerin Supabase'e eşitlenmesi

- Kullanıcı “profil fotoğrafı kayıt edilmiyor, edilmeyen başka şeyler varsa Supabase'e kontrol et” bildirdi. Denetimde profil fotoğrafının `hyo_profil_fotografi_v1` anahtarına yazıldığı ama hiçbir tabloya eşlenmediği görüldü. Aynı durum favoriler, izleme listesi, video notları, arama profilleri, izleme konumu, bildirim tercihi, liste görünümü, içerik önerileri, değişiklik geçmişi, YouTube durum/meta ve seri kararları için de geçerliydi.
- Yeni tablo/DDL gerektirmedi: `KISISEL_ALANLAR` eşlemesi ve `kisi:<e-posta>:<alan>` anahtarlarıyla 14 kişisel alan `site_ayarlari` tablosuna JSON metin olarak yazılıyor. `SiteApp.js` içindeki `yaz()` sarmalayıcı yerel yazım başarılı olur olmaz arka planda `/api/supabase/kisisel` çağırıyor; giriş yoksa bulut yazımı yapılmıyor.
- Giriş sonrası kişisel veriler bir kez Supabase'den geri yükleniyor; yerel veri varsa korunuyor, boşsa bulut verisi yazılıyor. Profil fotoğrafı silme işlemi Supabase satırını da siliyor. Tam eşitleme (`veri` POST) ve video eşitleme (`islem` → `videolar`) rotaları `kisi:` satırlarını koruyor.
- Tek seferlik yerel temizlik işareti `TEMIZLIK_SURUMU = 'v0.6.8'` ile donduruldu; sürüm artışlarında kullanıcının yeni kayıtları yeniden silinmiyor.
- Doğrulama: fotoğraf yükleme → Supabase'de string değer, sayfa yenileme ve yerel veri temizleme sonrası fotoğraf geri geldi, fotoğraf kaldırma → Supabase satırı silindi, video eşitlemesi sonrası kişisel satır korundu; konsol hatası **0**. `npm run test:surum` → `v0.6.9`, `npm run build` hatasız (40 statik sayfa + 10 API rotası). Korunan seçiciler ve 9/7/3 seçenek sayıları değişmedi.
- Öncesinde `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.6.8-2.zip` alındı: **1.125.443 bayt**, **196 giriş**, sürüm `0.6.8`, `.env.local` dahil, hariç giriş **0**.

## v0.6.8 — Yerel temizlik, rol atama ve Supabase kullanıcı yazımı

- Kullanıcı “canlıya aldıktan sonra yerel içerikler hâlâ duruyor, rol verme yok, Supabase’e yazılsın” bildirdi. Deploy tarayıcı depolarını silemediği için `SiteApp.js` içinde `hyo_temizlik_surumu_v1` bayraklı tek seferlik temizlik eklendi: eski `hyo_*` anahtarları silinir, `hyo_session_v1` korunur, bayrak sürümü yazar. Testte 3 eski anahtar temizlendi, oturum kaldı, konsol hatası **0**.
- Kullanıcı ekleme, rol değiştirme, ban ve silme artık `yetkiliMi(oturum)` kontrolünden geçip `/api/supabase/islem` üzerinden `roller` + `kullanicilar` tablolarına yazılıyor. Kurucu oturumdan türetilip listeye ekleniyor; yerel kullanıcı kaydı oluşturulmuyor. `AdminUsersManager` üzerinde açık `☁️ Supabase'e Yaz` düğmesi var.
- Doğrulama: eklenen kullanıcı `moderator` olarak Supabase’de göründü, `editor → denetci` değişikliği anında yansıdı, silme sonrası Supabase’de yalnızca **1 kurucu**, **10 rol**, diğer 8 tabloda **0 satır** kaldı. `npm run test:surum` → `v0.6.8`, `npm run build` hatasız (40 statik sayfa + 9 API rotası). Korunan seçiciler ve 9/7/3 seçenek sayıları değişmedi.
- Öncesinde `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.6.7.zip` alındı: **1.122.963 bayt**, **196 giriş**, sürüm `0.6.7`, `.env.local` dahil, hariç giriş **0**.

## v0.6.7 — Kurucu kullanıcı listesi ve Supabase yükleme durumu

- Kullanıcı canlıda `/yonetim/kullanicilar` ekranında kendisini görmediğini bildirdi. Sebep: yerel depolama temizlenince `hy_users_v1` boşaldı; kurucu girişi oturumdan çalışsa da liste yalnızca kayıtlı kullanıcıları okuyordu.
- `components/site/SiteApp.js`: kurucu oturumu varken ve kayıtlı kurucu yoksa listeye oturumdan türetilen, kilitli bir kurucu satırı ekleniyor. Yeni `hy_users_v1` kaydı yazılmıyor; ban/sil düğmeleri bu satırda kapalı.
- `components/admin/AdminSupabaseManager.js`: durum isteği bitene kadar “Kontrol ediliyor / Sunucuya soruluyor” gösteriliyor; sonuç gelince “Bağlı”, istek hatalanınca “Hata”. Tablo sayaçları yükleme sırasında `…`.
- Doğrulama: temiz profilde kurucu girişi sonrası kullanıcı sayısı **1**, saklı kullanıcı **0**, tek anahtar `hyo_session_v1`; Supabase kartı “Kontrol ediliyor” → “Bağlı / 10 tablo / 0 satır”; konsol hatası **0**. `npm run test:surum` → `v0.6.7`, `npm run build` hatasız (40 statik sayfa + 9 API rotası).
- Öncesinde `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.6.6-4.zip` alındı: **1.121.193 bayt**, **196 giriş**, sürüm `0.6.6`, `.env.local` dahil, hariç giriş **0**. Korunan seçiciler ve 9/7/3 seçenek sayıları değişmedi.

## v0.6.6 — Türkçe şema yeni site modeliyle güncellendi

- Kullanıcı önce DROP SQL'ini kendi çalıştırdı; `/api/supabase/durum` HTTP 500 ve `public.roller` bulunamadı hatasıyla tabloların kalktığını doğruladık. Ardından "yeni siteye göre güncelle, tabloları Türkçe oluştur" ve "localdeki herşeyi sil" dedi.
- `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.6.5.zip` alındı: **1.116.352 bayt**, **196 giriş**, sürüm `0.6.5`, `.env.local` dahil, hariç tutulan giriş 0. Yerel depolama için ayrıca `yedek/localstorage-temizlik-2026-11-29-v0.6.5.json` metadata kaydı yazıldı; oturum değerleri güvenlik için kaydedilmedi.
- 3100 ve 3000 origin'lerinde `localStorage.clear()` + `sessionStorage.clear()` çalıştırıldı; yenileme sonrası anahtar 0, video kartı 0, misafir görünümü, konsol hatası 0. Bu, kullanıcının kendi tarayıcı profilini kapsamaz; orası için manuel site verisi temizlemesi gerekir.
- `public/sql/hayatimiz-oyun-turkce-tablolar.sql` artık yalnızca 10 uygulama tablosunu DROP edip boş kuruyor; public şemasındaki başka tablolara, `auth.users` ve `storage`'a dokunmuyor. `videolar` tablosuna sezon (`sezon_adi`, `sezon_no`, `seri_elle`) ve gerçek YouTube (`youtube_id`, `youtube_url`, `youtube_yayin_tarihi`, `canli_yayin`, `kaynak`) alanları; `oynatma_listeleri`'ne `kaynak` ve `youtube_url` eklendi. 7 indeks, 6 okuma politikası, 6 tetikleyici; örnek veri yok.
- `lib/supabase/donusum.js` alanları iki yönlü eşliyor. Gerçek YouTube listeleri varsa `kaynak='YouTube'` ile saklanıyor; yoksa videolardan türetilen seri/tür/genel grupları `kaynak='Yerel'` oluyor. Supabase'den çekerken yalnızca gerçek YouTube listeleri yerel listeye geri yazılıyor; türetilenler `/koleksiyonlar` tarafından videolardan yeniden üretiliyor.
- v0.6.6 SQL'i çalıştırıldı. Supabase Management API read-only sorgusu ve `/api/supabase/durum` ile 10 tablonun tamamı ve 0 satır doğrulandı; yeni alanlar, 6 okuma politikası, 6 tetikleyici ve 7 indeks mevcut. Kullanıcı tarafından `.env.local` içine konan okuma token'ı yalnızca doğrulama için kullanıldı; değeri gösterilmedi. Uzak DDL'yi ben çalıştırmadım. GitHub: `hayatimizoyunyoutube/hayatimiz-oyun-v066` public reposuna `main` dalı push edildi; `.env.local`, `yedek/` ve `_anahtarlar/` repodan hariç tutuldu. Vercel production: `https://hayatimiz-oyun-five.vercel.app` deploy edildi; canlı `/api/supabase/durum` HTTP 200, `/giris-yap` → `/yonetim` girişi ve konsol hatası 0 doğrulandı. Korunan seçiciler ve 9/7/3 seçenek sayıları değişmedi.

## v0.6.5 — DROP-only SQL hazır, uzakta çalıştırılmadı

- Kullanıcı Supabase için "Sadece DROP, geri oluşturma yok" seçti; amaç 10 Türkçe tabloyu kalıcı kaldırmak, siteyi Supabase'siz bırakmak.
- Mevcut `SUPABASE_SERVICE_ROLE_KEY` yalnızca PostgREST veri işlemleri yapar; `DROP TABLE` DDL olduğu için bu anahtarla REST'ten çalıştırılamaz. Supabase SQL Editor oturumu gerekiyor. Açılan dashboard sekmesi GitHub giriş ekranına düştüğü için o anda çalıştırılmadı; kullanıcı daha sonra kendi SQL Editor'unda çalıştırdı.
- `public/sql/hayatimiz-oyun-turkce-tablolari-sil.sql` eklendi: `roller`, `videolar`, `seriler`, `oynatma_listeleri`, `yayin_takvimi`, `kullanicilar`, `guncelleme_notlari`, `bakim_ayarlari`, `aktiviteler`, `site_ayarlari` tablolarını `CASCADE` ile siler, yeniden kurmaz. `auth.users`, `storage` ve diğer şemalara dokunmaz.
- Değişiklik öncesi yedek `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.6.4-2.zip` alındı ve doğrulandı. Dışa aktarma `yedek/supabase-veri-2026-11-29.json` hâlâ duruyor. Hiçbir DROP yapılmadı. Son doğrulamada tablolar yeniden doldu görüldü: `videolar` 1311, `seriler` 35, `oynatma_listeleri` 36, `site_ayarlari` 3; diğer 6 tablo 0. Bu tablo kümesi uygulamanın `/api/supabase/islem` yazma rotasıyla tutarlı; kaynak kesinleştirilemedi. DROP çalıştırılırsa bu kayıtlar da silinecek.
- Korunan seçiciler, 9/7/3 seçenek sayıları, rotalar, etiketler ve `hyo_*` anahtar durumu değişmedi. Commit, push ve deploy yok.

## v0.6.4 — Yerel depolama sıfırlandı

- Kullanıcı “tüm local içerikleri sil” dedi; 3100 ve 3000 origin’lerindeki tüm `hyo_*` localStorage anahtarları silindi. `hyo_seri_duzeltme_v3` dahil hiçbir anahtar kalmadı ve `sessionStorage` de temiz.
- `hyo_seri_duzeltme_v3` her açılışta yeniden yazılıyordu. Bu tek seferlik göç işareti kaldırıldı: düzeltme artık her açılışta mevcut yerel kayıtlardan yeniden hesaplanıyor, eski bayrak varsa siliniyor, yazım başarısızsa eski kayıtlar korunuyor. Böylece anahtar kalıcı olarak boş kalıyor.
- `STORAGE.seriDuzeltme` yalnızca eski bayrağı temizlemek için kullanılıyor; yeni kalıcı anahtar eklenmedi. Korunan tüm seçiciler, seçenek sayıları, rotalar ve etiketler değişmedi.
- Supabase’in 10 tablosu `yedek/supabase-veri-2026-11-29.json` içine dışa aktarıldı: 1.319 video, 35 seri, 36 oynatma listesi ve 5 site ayarı. Sıfırlama kullanıcının gerçek yönetici oturumuyla yapıldı: toplam 1.395 satır silindi, 10 tablonun tamamı 0 satır, şema ve tablolar korundu.

## v0.6.3 — Üst barda gerçek profil kimliği

- Kullanıcı “profil kısmında fotoğraf ve isim gözüksün” dediği için çözüm üst bara taşındı: oturum açıkken sağdaki bağlantı artık sabit `👤 Profil` metni yerine `26x26` yuvarlak avatar ve hesabın gerçek görünen adını gösteriyor. Bağlantı hâlâ `/profil` sayfasına gidiyor ve `aria-label` erişilebilir adı veriyor.
- Avatar kaynağı ya mevcut `hyo_profil_fotografi_v1` kaydındaki o e-postaya ait gerçek data URL ya da görünen adın ilk harfi. Misafir oturumda hiçbir sahte profil üretilmiyor; `👤 Misafir`, `🔐 Giriş Yap` ve `➕ Kayıt Ol` aynen duruyor.
- `TopBar` artık `foto` prop’unu alıyor; `SiteApp` bu değeri `profilFotoAnahtarı()` ile tek kaynaktan türetiyor. Profil kartı, fotoğraf ekleme/silme, 4 MB sınırı ve 256×256 JPEG sıkıştırma değişmedi.
- Korunan sözleşmeler aynen durur: `select[name=sort]` 9 seçenek, `/seriler` formu 7 seçenek, `select[name=sezon-siralama]` 3 seçenek, `.videoCard h3`, `.videoCard .metaLine span:last-child`, `.premiumSeriesCard h3`, `.seasonTitle b`, `.seasonRows .premiumLine`, `Videolar` ve `Oynatma Listeleri`. Yeni kalıcı `hyo_*` anahtarı, uzak Supabase yazımı ve arşive otomatik ekleme yok.

## v0.6.2 — Doğru başlangıç ve gerçek kapaklar

- Menüdeki `🎬 Videolar` artık `/oyun-arsivi?sort=newest` adresine gidiyor. Kullanıcı “Videolar” dediğinde son YouTube yayınlarını, canlılar önce olacak şekilde görüyor; aynı sayfa ve aynı 9 sıralama seçeneği korundu. Üst menü etiketleri (`Videolar`, `Oynatma Listeleri`) ve aktif menü davranışı değişmedi; `TopBar.etkin()` sorgu dizisini ayırarak pathname'e göre karşılaştırıyor.
- Arşiv Hero başlığı `🎬 Son Videolar` oldu. `FilterPanel` ve `videolarıFiltrele()` varsayılanı `newest`; `/seriler` içindeki `az` varsayılanları bilinçli olarak korundu.
- Kapak üretimi tek bir sunucu güvenli yardımcıya taşındı: `lib/youtubeListeler.js` içindeki `videoKapağı()` yalnızca gerçek `cover` alanından veya gerçek YouTube kimliği/URL'sinden `hqdefault.jpg` türetiyor. `listeKapağı()` kapaksız listelerde listedeki ilk gerçek video kapağını kullanıyor; hiçbiri yoksa emoji yer tutucu gösteriliyor. Sahte/üretilmiş kapak URL'si yok.
- Koleksiyon ve seri kartları, yönetim video tablosu, yönetim seri listesi/tablosu/önizlemesi ve yönetim oynatma listesi satırı aynı kapak kaynağını kullanıyor. Yönetimde Düzenle, Sil, seriye taşıma, sürükle-bırak ve ↑↓ elle sıralama aksiyonları aynen duruyor.
- 3 YouTube takip rotası (`/yonetim/youtube-yeni`, `/yonetim/duzenleme-takibi`, `/yonetim/bolum-takibi`) ve `ADMIN_NAV_GRUPLARI` içindeki `YouTube` grubu korundu. `YOUTUBE_API_KEY` yalnızca sunucuda; salt okunur çekimde arşive/Supabase'e yazım yok. Yeni kalıcı `hyo_*` anahtarı eklenmedi; geçici doğrulama anahtarları temizlendi.

## v0.6.1 — Arayüz sadeleştirme ve yönetim grupları

- Ana sayfa yalnızca dört bloktan oluşur: Hero+arama, 4'lü istatistik, tek `DevamEtPaneli`, tek arşiv vitrini. Aynı veriyi tekrar gösteren yan paneller, ikinci devam bloğu, Hızlı İşlemler ve takvim kartı kaldırıldı. Bağlantılar TopBar ve ilgili sayfalarda zaten mevcut.
- Yönetim sekmeleri `ADMIN_NAV_GRUPLARI` ile Panel / Onay / İçerik / YouTube / Takvim / Sistem olmak üzere 6 gruba ayrıldı. `ADMIN_NAV` ve 20 rota değişmedi; yalnızca görünüm gruplandı. Aktif grubun bağlantıları otomatik açılır.
- Kullanıcıya yönelik metinlerde iç QA jargonu kullanılmaz: “boş video tasarımı”, “demo/örnek kart basılmaz”, “%100 Site Sağlığı / yerel güvenli mod”, “Hazır ✅” kaldırıldı.
- Korunan sözleşmeler aynen durur: `select[name=sort]` 9 seçenek, `.videoCard h3`, `.videoCard .metaLine span:last-child`, `.premiumSeriesCard h3`, `.seasonTitle b`, `.seasonRows .premiumLine`, `Videolar` ve `Oynatma Listeleri`. Yeni `hyo_*` anahtarı veya uzak yazım eklenmedi.

## v0.6.0 — Kota bayrağı günlük sıfırlanıyor

- `SiteApp` açılışta `hyo_youtube_durum_v1` kaydının `gun` alanını kullanıcının yerel tarihiyle karşılaştırır. UTC tarihi kullanıldığında Türkiye’de gece yarısından sonra eski gün hâlâ “bugün” sayılıyordu; `yerelGun()` bu hatayı giderir. Eski günün `kotaDolu: true` değeri yeni günde state'e taşınmaz; buton yeniden kullanılabilir. Aynı gün içinde gerçekten API kotası dolarsa bayrak korunur ve mesaj gösterilmeye devam eder.
- Çözüm yalnızca mevcut anahtarın okunmasını/state'e güvenli yansıtılmasını değiştirir; yeni kalıcı `hyo_*` anahtarı, uzak yazım veya otomatik çekim eklenmez.

## v0.5.9 — YouTube çekimi yönetime özel

- Yeni içerik çekimi ziyaretçi tarafından kaldırıldı: genel `NAV` girişi, ana sayfa önizlemesi, `/youtube` sayfası ve `YouTubeYeniIcerikler.js` yok. `/youtube` adresi `next.config.mjs` içinde `/yonetim/youtube-yeni` adresine kalıcı (308) yönlendirilir.
- `AdminYoutubeYeni` paneli ve `🔄 Yeni İçerikleri Çek` butonu yalnızca `AdminShell` içinde, yönetim yetkisiyle açılır. Yönetim panelindeki hızlı işlem kartı ve `ADMIN_NAV` girişi bu rotayı gösterir.
- `/api/youtube/yeni` korunur; ilk uploads sayfasını okur, 12 gerçek yayınla sınırlar, Shorts'u atlar ve hiçbir zaman arşive/solucu depolamaya yazmaz. API anahtarı yalnızca sunucu ortamındadır; yeni `hyo_*` anahtarı eklenmedi, mevcut kota sayacı korundu.
- Korunan sözleşmeler aynıdır: `Videolar`, `Oynatma Listeleri`, `.videoCard h3`, `.videoCard .metaLine span:last-child`, `.premiumSeriesCard h3`, `.seasonTitle b`, `.seasonRows .premiumLine` ve 9 sıralama seçeneği değişmedi. Sürüm `v0.5.9`; temiz build 40 statik sayfa ve 9 dinamik API rotası üretti.

## v0.5.8 — Defter, istatistik, akıllı sıra ve gerçek YouTube akışı (v0.5.9'da yönetime taşındı)

- `NotDefteri` yalnızca arşivde karşılığı olan zaman damgalı notları video bazında kronolojik gruplar; Markdown/CSV dosyaları tarayıcıda üretilir, indirme dışında hiçbir kaydı değiştirmez. Yeni video veya sahte başlık üretilmez.
- `IzlemeIstatistikleri` konum saniyeleri, `watched/episodes`, favoriler, izleme listesi ve notlardan sayılar türetir; örnek ilerleme veya varsayılan süre eklemez, yazım yapmaz.
- `SonrakiBolumKuyrugu` `izlemeSırası()` sonucunu kullanır; tamamlanan kayıtları atlar, URL'de `series` olmasa bile videonun gerçek seri adından sıra kurar. `aynıOynatıcıdaAç(id, devamEt)` yeni iframe için `oynaticiHazir`/`devamKomutuRef` durumunu sıfırlar ve yalnızca istenirse `?devam=1` ekler.
- `/youtube` ve `/api/youtube/yeni` kanalın uploads listesinin ilk sayfasını okur; Shorts'u atlar, 12 gerçek yayını gösterir, otomatik çağrılmaz. API anahtarı yalnızca sunucu ortamındadır; sonuç ne arşive ne yeni bir `hyo_*` anahtarına yazılır, sayfa yenilenince sıfırlanır. Mevcut YouTube kota sayacı paylaşılan `dışApiGet` nedeniyle eskisi gibi güncellenir.
- Korunan etiketler, seçiciler ve 9 sıralama seçeneği aynıdır; `Videolar`, `Oynatma Listeleri`, `.videoCard`, `.premiumSeriesCard`, `.seasonTitle`, `.seasonRows` sözleşmeleri bozulmadı. Sürüm `v0.5.8`, 40 statik sayfa ve 9 dinamik API rotası derlendi.

## v0.5.7 — Kişisel alan, gerçek devam, tek onay görünümü

- Üç yeni özellik yalnızca mevcut gerçek kayıtlardan beslenir: açıklama taslağı video alanları ve zaman damgalı notlardan üretilir, devam paneli `hyo_izleme_konumu_v1` saniyelerini okur, onay merkezi öneri/çakışma/tekrar kuyruklarını toplar.
- Onay merkezi salt okunur; hiçbir depolama anahtarına yazmaz, kararlar mevcut yönetim panellerinde verilir. Yönlendirme dışında yeni bir yazım yolu açılmaz.
- İzleme listesi profil sayfasına taşındı; ayrı rota ve üst menü girişi kaldırıldı, eski adres sunucuda 308 ile `/profil`'e yönlendirilir.
- Fotoğraf ve favori/izleme listesi oturum e-postasına bağlıdır. Eski global listeler yalnızca ilk girişte tek sefer taşınır; sonraki hesaplar boş başlar. Yazım başarısızsa state değişmez.
- Korunan etiketler, seçiciler ve 9 sıralama seçeneği aynıdır; sürüm `v0.5.7`, statik sayfa sayısı 39'dur.

## v0.5.6 — Eski adres kaybolmaz

- Kaldırılan özelliğin eski URL'si sessizce 404 üretmez; `/alan-sozlugu` kalıcı yönlendirmeyle (308) `/site-rehberi`'ye gider.
- Yönlendirme sunucu yapılandırmasındadır; kaldırılan bileşen/rota geri getirilmez, depolamaya yazılmaz, korunan etiket ve seçiciler değişmez.

## v0.5.5 — Gereksiz yük kaldırıldı

- Alan sözlüğü bir bütün olarak kaldırıldı: rota dosyası, bileşen, üst menü girişi ve site rehberi kartı birlikte çıkarıldı; yarım bırakılmış bağlantı yok.
- Kaldırma yalnızca arayüz ve rota kapsamında; depolama anahtarı silinmedi, oturum/kullanıcı verisine yazılmadı, korunan etiket ve seçiciler değiştirilmedi.
- Eski sürüm kayıtları geçmiş olarak korunur; güncel durum `package.json` ve bu belgenin en üstündeki sürümdür.

## v0.5.4 — Klavye eşit değerde

- Komut paletinde ok tuşları ve Enter, fareyle aynı gerçek sonuçlara erişir; seçim yardımcı teknolojiye `aria-activedescendant` ile bildirilir.
- `İçeriğe geç` bağlantısı yalnızca odakta görünür; korunan başlıklar, meta satırları ve sıralama seçenekleri değiştirilmez.

## v0.5.3 — Çakışma uyarısı karar bırakır

- Yayın çakışması yalnızca gerçek saatler ve gerçek oyun/bölüm kimlikleri üzerinden tespit edilir; eksik saat için varsayılan değer üretilmez.
- Uyarı paneli salt bilgidir; yayın kayıtları otomatik silinmez, taşınmaz veya değiştirilmez.

## v0.5.2 — Rapor dışa aktarma gerçek veriden

- İndirilen dosya, ekranda hesaplanan aynı aralığı ve kayıtları içerir; ayrı bir örnek veri üretilmez.
- Dışa aktarma salt okunur; yerel depoya veya uzak servise yazmaz.

## v0.5.1 — Geçmiş gerçek yazımlardan

- Anlık görüntüler yalnızca gerçekleşen yazımlardan alınır; örnek veya tahmini geçmiş üretilmez.
- Geri alma önce şemayı doğrular, ardından iki adımlı kullanıcı onayı ister; geri alma işleminin kendisi de kayda geçer.
- Geri alma yerel kalır; uzak Supabase'e ek yazım yapmaz.

## v0.5.0 — Sağlık taraması salt okunur

- API sağlığı paneli yalnızca gerçek arşiv kayıtlarıyla istek yapar; veri yoksa uç noktaya gidilmez.
- Panel hiçbir depolama anahtarına yazmaz; sonuçlar ölçülen HTTP kodu, gecikme ve mesajdan ibarettir.

## v0.4.9 — Toplu doğrulama onaylı

- RAWG sorgusu yalnızca sunucu proxy'sinden geçer; API anahtarı istemciye sızmaz.
- Farklar önce gösterilir; onaylanmayan hiçbir kayda yazım yapılmaz, sorgu sayısı sınırlıdır (en fazla 8).

## v0.4.8 — Kaldığın yerden devam

- Konum yalnızca gerçek YouTube `infoDelivery` mesajından gelir; sahte veya tahmini saniye üretilmez.
- “Devam Et” mevcut `seekTo` komutunu kullanır; otomatik atlama yapılmaz, kullanıcı kararı esastır.

## v0.4.7 — Birleştirme kullanıcı kararıyla

- Yinelenen kayıt otomatik silinmez; hangi kaydın korunacağına kullanıcı karar verir.
- Kaldırılan kimlikler favori, izleme listesi ve oynatma listelerinde tek seferde yeniden yönlendirilir.

## v0.4.6 — Filtre hafızası gerçek değerlerden

- Profiller yalnızca formdaki dolu alanları saklar; boş filtreyle hayalet profil oluşmaz.
- Korunan sıralama seçenekleri ve sorgu adları değiştirilmez.

## v0.4.5 — Geri yükleme onaylı

- Yedek dosyası okunur, şema doğrulanır ve kayıt farkı önizlenir.
- Onay verilmeden hiçbir localStorage anahtarı yazılmaz; çoklu yazımda bir anahtar başarısızsa hiçbiri uygulanmaz.

## v0.4.4 — Sözlük kaynak koddan

- Alan, depolama, durum, rol ve rota adları doğrudan `constants.js` ve `auth.js` içinden okunur.
- Gizli yapılandırma değerleri sözlüğe girmez; yalnızca kullanıcıya anlamlı gerçek alan adları gösterilir.

## v0.4.3 — Haftalık rapor gerçek kayıtlardan

- Sayaçlar yalnızca tarihi bulunan aktivite, not, öneri ve yayın kayıtlarını kullanır.
- Tarihi olmayan veya aralık dışındaki kayıtlar dışlanır; rapor örnek veri üretmez.

## v0.4.2 — Aksiyonun sonucu görünür

- Komut paleti yalnızca gerçek video kimliklerine aksiyon üretir; hayalet kayıt yazmaz.
- Yazım başarısızsa başarı mesajı gösterilmez, palet `Yerel yazım başarısız` uyarısını verir.

## v0.4.1 — Dış veri önizlemede kalır

- RAWG yanıtı form alanlarıyla yan yana gösterilir; kullanıcı onaylamadan hiçbir alan değiştirilmez.
- Onay yalnızca formu günceller; kalıcı yazım mevcut kaydet akışı ve `yaz()` kontrolüyle yapılır. API anahtarı tarayıcıya gönderilmez.

## v0.4.0 — Zaman çizelgesi gerçek tarihlerden

- Sezon sırası `sezonluSeriler()` çıktısından, tarihler kayıtlı `youtubePublishedAt` / `releaseDate` alanlarından gelir.
- Tarihi olmayan sezon tahmin edilmez; açıkça `Gerçek yayın tarihi yok` olarak işaretlenir.

## v0.3.9 — Bütünlük gerçek çapraz referanslardan

- Sağlık skoru yalnızca kayıtlı videolar, listeler, notlar ve kişisel listeler arasındaki gerçek ilişkilerden üretilir.
- Tarayıcı yalnızca okur; hiçbir kontrol kayıtları otomatik düzeltmez veya silmez.

## v0.3.8 — Toplu düzenleme önizlemeli ve sınırlı

- Sihirbaz yalnızca seçili `video.id` değerlerine yazar; önizleme eski/yeni değeri yan yana gösterir.
- Tüm değişiklik tek `videolarıKaydet()` çağrısıyla kalıcı yazılır; yazım başarısızsa hiçbir kayıt değişmez.

## v0.3.7 — Notlar gerçek oynatma zamanına bağlı

- Video notları `videoId + saniye + metin` tutar; saniye `infoDelivery.currentTime` veya kullanıcı girişinden gelir.
- Zaman atlaması harici oynatıcı değil, mevcut gömülü iframe'e `postMessage('seekTo')` ile yapılır.

## v0.3.6 — Kişisel liste gerçek kimliklerden

- Favoriler ve izleme listesi yalnızca arşivde var olan `video.id` değerlerini saklar; hayalet kayıt üretilmez.
- Tüm yazımlar `yaz()` sonucunu kontrol eder; başarısızlıkta state ve bildirim değişmez.

## v0.3.5 — İstatistikler gerçek kayıtlardan

- `AdminIstatistikler` video, yayın, liste, çakışma ve öneri sayılarını mevcut yerel veriden üretir.
- Dağılımlar RAWG/YouTube örnek verisi değil, kayıtlı `genre`, `seriesName`, `releaseDate` alanlarından hesaplanır.

## v0.3.4 — Editör önerileri onay kuyruğunda

- `editor` rolü videoyu arşive doğrudan yazamaz; öneri `hyo_icerik_onerileri_v1` kuyruğuna gider.
- `onayYetkili()` yalnızca kurucu/yönetici rollerinde `true`; editör kendi önerisini onaylayamaz.
- Onay `videolarıKaydet()` ile gerçek kaydı oluşturur; red yalnızca kuyruktan siler, arşive dokunmaz.

## v0.3.3 — İzinli yayın hatırlatmaları

- `Notification.requestPermission()` yalnızca kullanıcı butona bastığında çağrılır; tercih `hyo_bildirim_tercihi_v1`.
- Gerçek `hyo_events_v1` kayıtları için 15 dakika önce tek masaüstü bildirimi kurulur; kapatma/silme zamanlayıcıları temizler.

## v0.3.2 — Seri çakışması kararları

- `seriCakismalari()` gerçek YouTube liste adları, oyun adı örtüşmesi ve yayın tarihinden aday üretir; örnek veri yok.
- Karar `hyo_seri_cakisma_kararlari_v1` ile `youtubeId` bazında kalıcıdır; otomatik eşleşmenin önüne geçer ve geri alınabilir.

## v0.3.1 — Yazım hatasında state korunur

- Tüm kaydet/sil/sırala/çekim akışları `yaz()` sonucunu kontrol eder; `YAZIM_HATASI` uyarısı verilir, state değişmez.
- `AdminSupabaseManager` çekiminde `onVeri()` başarısızsa hata fırlatılır, “çekildi” mesajı basılmaz.

## v0.3.0 — Etiket onayı

- `etiketÖnerileriÜret()` yalnızca gerçek RAWG `genre` ve YouTube başlıklarından aday üretir.
- Öneriler forma/depolamaya kendiliğinden yazılmaz; tekli/onay tümü ile onaylananlar `tags` alanına eklenir.

## v0.2.9 — Aynı oynatıcıda tercih

- `theater`/`speed`/`subtitle` URL parametreleri iframe ve düzene uygulanır; hız IFrame API `postMessage` komutuyla gerçek oynatıcıya gönderilir.
- `aynıOynatıcıdaAç()` sonraki bölümde aynı iframe'i ve tercihleri korur.

## v0.2.8 — Kayıt başarısı yalnızca gerçek yazımda

- `lib/store.js` `yaz()` yazım sonucunu döndürür; depolama kapalıysa veya kotası doluysa çağıran akış uyarı verir.
- `SiteApp.videolarıKaydet()` önce kalıcı yazımı doğrular; başarısızlıkta state ve Supabase yansıması yapılmaz.
- `AdminSeriesManager` seri/sezon kaydetmede `onKaydet()` sonucunu kontrol eder; yalnızca gerçek kayıt sonrası başarı mesajı basılır.

## v0.2.7 — Güncelle ve kaydet tek düğmede

- `components/admin/AdminSeriesManager.js` içinde çıkış tarihi güncellemesi hesaplanan `sezonHaritası` ve `sıralıIdler` ile doğrudan `onKaydet()` çağırıyor; ayrıca kaydet düğmesine basmak gerekmiyor.
- Düğme adları `📅 Çıkış Tarihine Göre Güncelle ve Kaydet` / `📅 Çıkış Tarihine Göre Sırala ve Kaydet` oldu; başarı bildirimi eklenildi.

## v0.2.6 — Sezonları çıkış tarihine göre güncelleme

- `components/admin/AdminSeriesManager.js` içinde `📅 Çıkış Tarihine Göre Güncelle` düğmesi eklendi; sezonların ilk gerçek `releaseDate` (yoksa `youtubePublishedAt`) değerine göre `sezonNo` ve oyun `seriesOrder` yeniden hesaplanıyor.
- `sezonHaritasıÜret()` elle numara verilmemiş sezonları varsayılan olarak çıkış tarihine göre diziyor; elle numaralar korunuyor.
- `📅 Tarihe Göre Sırala` artık sezonları da güncelliyor; kayıt sonrası `/seriler` ve `/izle` aynı sırayı kullanıyor.

## v0.2.5 — Yönetim seri seçimi ve sezon düzenleme

- `components/admin/AdminSeriesManager.js` varsayılan olarak yalnızca seçili serinin oyunlarını gösterir; `📦 Tüm Videolar (Taşıma)` ile başka seriden video eklenebilir. Seri değiştirince arama/kapsam sıfırlanır.
- Oyun tablosunda `🎞️ Sezon` adı girişi ve `🎞️ Sezon Düzenle` paneli eklendi; ↑/↓ ile sezon sırası değiştirilir, kayıt sırasında `sezonAdı`/`sezonNo` video kayıtlarına yazılır.
- `lib/youtubeListeler.js` elle atanan sezon adını ve sezon numarasını otomatik türetmenin önüne alır; `SiteApp.js` sezon verisini kaydeder.

## v0.2.4 — Seri başlığı ve gerçek seri sırası

- `components/site/SeriesPanel.js` içinde `.premiumSeriesCard h3` bir bağlantı oldu: genel görünüm `/izle?series=<ad>&sort=az`, yönetim `/yonetim/seriler?seri=<ad>`. `🛠️ Seriyi Düzenle` de aynı hedefe gider.
- `components/admin/AdminSeriesManager.js` `?seri=` parametresiyle hedef seriyi açar, videolarını mevcut sırayla seçer ve seri listesinde işaretler.
- `components/site/SiteApp.js` içinde `sort=series` artık `sezonluSeriler()` sırasını ve ilk yayın tarihini kullanır; alfabetik ad eşitlik bozucudur.
- Kart içi sezon seçicisi ve toplu aç/kapat kontrolleri `.premiumSeriesHead` içine taşındı; görünürlük ve tıklama akışı tarayıcıda doğrulandı.

## v0.2.3 — Seri kartında sezon sıralaması

- `lib/youtubeListeler.js` içine `SEZON_SIRALAMA_MODLARI` ve `sezonlarıSırala()` eklendi: Oyun sırası (varsayılan), Çıkış tarihi (sezonun ilk gerçek yayın tarihi), A-Z. Sezon numaraları görüntülenen sıraya göre yeniden atanır.
- `components/site/SeriesPanel.js` her seri kartında `select[name=sezon-siralama]` gösteriyor. Tercih yalnızca o kartın sırasını değiştirir; `/seriler` üst filtresi ve `/izle` oynatma sırası korunur. Sezon anahtarı `ad` olduğundan açık sezonlar sıralama değişince açık kalır.
- `app/globals.css` seçici için `.seasonSortRow` / `.seasonSortLabel` / `.seasonSortSelect` stillerini ekledi. `.seasonTitle b`, `.seasonRows .premiumLine` seçicileri değişmedi.
- Ters tarihli Uncharted verisiyle üç mod tarayıcıda doğrulandı; açık sezon kalıcılığı ve `/izle` yalıtımı kontrol edildi, konsol hatası 0, uzak kayıt değişmedi.

## v0.2.2 — Sezon sırası doğrulaması

- `lib/youtubeListeler.js` içinde `sezonEşleşmeSkoru()` çakışan oyun listelerinde videonun başlığıyla örtüşen sezonu seçer; `videoOyunNo()` sezon adında numara olmasa bile gerçek video başlığından oyun sırasını türetir ve `1.Bölüm` kuyruğunu ayıklar.
- `oyunSıraNo()` artık sezon videolarını da alır; sıra zinciri: sezon adı → sezon videoları → liste sırası → ilk yayın tarihi. `sezonluSeriler()` ve `izlemeSırası()` aynı sırayı kullanır.
- Çakışan liste ve ters yayın tarihleriyle yapılan tarayıcı testinde sezon/oyun sırası doğrulandı; konsol hatası 0, uzak kayıt değişmedi.

## v0.2.1 — Sürüm artırma kuralı

- Sürümün tek kaynağı `package.json` alanıdır; `lib/constants.js` ve `app/layout.js` aynı değeri kullanır.
- `scripts/surum.mjs` sağdaki basamağı 9'a kadar artırır, sonra sırayla ortadaki ve en soldaki basamağı ilerletir. `npm run surum:artir` bir sonraki sürümü yazar; `npm run test:surum` kuralı ve tek kaynak bağlantısını sınar.
- Bu turda sürüm `v0.2.0 → v0.2.1` oldu; build ve dört public rotada görünüm doğrulandı, deploy/commit/push yapılmadı.

## v0.2.0 — Aşama 3

### Oluşturulan Dosyalar

- `public/hayatimiz-logo.png` (512), `app/icon.png` (64), `app/apple-icon.png` (180) — gerçek logodan üretilen şeffaf zeminli marka ve sekme ikonları; yer tutucu `app/icon.svg` kaldırıldı.
- `components/admin/AdminPlaylistManager.js`, `app/yonetim/oynatma-listeleri/page.js` — oynatma listeleri yönetimi: arama, sürükle-bırak/↑↓ sıralama, düzenleme/silme ve gerçek YouTube bağlantıları.
- `components/admin/AdminVideoTable.js`
- `components/OKU.md`, `lib/OKU.md`, `app/(site)/OKU.md`, `app/yonetim/OKU.md`
- `app/yonetim/aktivite/page.js`, `app/yonetim/aktivite/OKU.md`
- `scripts/surum.mjs`, `scripts/surum-artir.mjs`, `scripts/surum-test.mjs`, `scripts/OKU.md` — sürüm artırma kuralı, tek kaynak güncelleyicisi ve testi.

### Güncellenen Dosyalar

- `lib/constants.js` — `STORAGE.oynatmaListeleriGorunumu` eklendi; liste ad/gizli override'ları kalıcı hale geldi.
- `components/layout/TopBar.js` — marka alanı `next/image` ile gerçek `hayatimiz-logo.png` dosyasını kullanıyor.
- `components/site/SeriesPanel.js` — sezon akordeonu (`aria-expanded`, `hidden`, toplu aç/kapat), kapalı varsayılan görünüm, kart içi sezon sıralama seçicisi ve korunan test seçicileri.
- `components/admin/AdminSeriesManager.js` — `Seriyi Sil`, video başına `Düzenle` ve `Seriden Çıkar` aksiyonları; tüm videoları gösteren tablo, video araması ve seriler arası taşıma eklendi.
- `components/admin/AdminPlaylistManager.js` — satır içi ad düzenleme ve yerel görünümden silme eklendi; gerçek YouTube URL'si olmayan yerel listelerde yanlış bağlantı üretilmiyor.
- `app/globals.css` — gerçek logo için şeffaf `.brandMark`, kaydırmada sabit `.adminNav` ve `.seriesSortPanel`, sezon akordeonu (açık vurgu, chevron, toplu açma), kart içi sezon sıralama seçicisi (`.seasonSortRow` / `.seasonSortLabel` / `.seasonSortSelect`), gömülü izleme bölüm grupları (`.episodeGroupTitle`, `button.episodeRow`) ve yeni aksiyon/input stilleri.
- `lib/seri.js` — `SERİ_TANIMLARI` içinde `It Takes Two`; `anaOyunAdı()` Easter Egg / sürpriz yumurta çapraz referanslarını ayırır, `seriTahmini()` bunu kullanır.
- `lib/youtubeListeler.js` — `sıralıAdaylar()` / `sezonAdıBul()` `anaOyunAdı()` ile çalışır; `seriElle` işaretli elle düzeltilen kayıtlar korunur. `sezonEşleşmeSkoru()` çakışan listelerde video başlığına göre sezon seçer; `videoOyunNo()` ve `oyunSıraNo()` oyun sırasını videolardan türetir. `bölümNoBul()`, `izlemeSırası()` ve ortak `bölümleriSırala()` gerçek oyun/bölüm sırasını algılar; `sezonluSeriler()` de aynı sırayı kullanır. `SEZON_SIRALAMA_MODLARI` ve `sezonlarıSırala()` kart içi görüntüleme tercihini (oyun / ilk yayın tarihi / A-Z) yönetir.
- `components/site/SiteApp.js` — `aktifIzlemeId` ile `/izle` içinde tek gömülü oynatıcı; `router.replace(..., { scroll: false })`, oyun başlıklı bölüm listesi ve `izlemeSırası()` tabanlı gerçek oyun/bölüm akışı. Harf dizini yerine `?q=` seri araması; `/izle?series=` gerçek video sırası; açılışta eski seri kayıtlarının düzeltilmesi; yönetim video/seri/liste sıralama geri çağrıları; `oynatmaListeleriniTüret()` kayıtlı el sırasını korur; `seriyiSil`, `videoyuSeridenÇıkar`, `listeyiDüzenle`, `listeyiSil` ve liste görünümü override akışı eklendi; video formundaki seri değişikliği `seriElle:true` işaretliyor, açılış eşleşmesi tek seferlik `hyo_seri_duzeltme_v3` kapısıyla çalışıyor, seri kaydı seçim dışı/eski seri kayıtlarını serisiz bırakıyor.
- `components/site/SeriesPanel.js` — `Tüm Seriyi İzle` tüm seriye yönlendirir, kapak fallback'i ve sezon satırları korunur.
- `components/admin/AdminSeriesManager.js`, `components/admin/AdminVideoTable.js` — seri araması, sürükle-bırak/↑↓ sıralama, kayıtlı sıra modu ve filtreler.
- `lib/constants.js` — `ADMIN_NAV` içine `📺 Oynatma Listeleri` yönetim girişi.
- `app/globals.css` — sürükleme/imleç durumları ve aktif bölüm satırı stilleri.
- `components/site/SiteApp.js` — aktivite kaydı, gelişmiş video tablosu, toplu işlemler, rol yönetimi, veri sağlığı ve yedekleme.
- `lib/constants.js` — `VERSION` artık `package.json` sürümünden türetiliyor (`v0.2.1`); `STORAGE.activity`, `MANAGEABLE_ROLES`, `ADMIN_NAV` aktivite maddesi korundu.
- `lib/utils.js` — `videoCSV`, `dosyaİndir` yardımcıları.
- `app/layout.js` — sürüm başlığı `VERSION` sabitinden geliyor; `data-scroll-behavior="smooth"` korundu.
- `app/globals.css` — yönetim araçları stilleri ve Next.js 16 kaydırma uyarlaması.
- `components/layout/TopBar.js`, `components/admin/AdminShell.js` — sürüm sabitinden beslenme.
- `components/layout/TopBar.js` — kategori menüsü ortalanmış tek üst barda; arama alanı kaldırıldı, oturum aksiyonları sağda.
- `components/site/SiteApp.js` — sol `Sidebar` render'ı kaldırıldı; üst bar `pathname` ile besleniyor.
- `components/site/SiteApp.js` — ana sayfaya takvim, öne çıkan videolar, devam eden seriler, arşiv özeti ve son güncelleme bölümleri eklendi; giriş formu değişken adı düzeltildi.
- `app/globals.css` — ana sayfa hero'su geniş ekranda `1.35fr / .65fr` iki kolon, arama formu 760px, buton yatay dolgusu 18px, `.homeHeroWrap`, `.homeCalendarCard` sınıfları.
- `components/site/SiteApp.js` — takvim bloğu `SectionHead` yerine referans `homeCalendarCard` düzenine geçirildi.
- `components/site/SiteApp.js` — alt bölümler `homeGrid` / `homeGridMain` / `homeGridRail` ızgarasına alındı; oran çubukları ve Popüler Seriler paneli eklendi.
- `app/globals.css` — `.homeGrid`, `.homeGridRail`, `.homePanel`, `.statusBar` stilleri; geniş ekranda `1fr + 360px`, 1180px altında tek kolon + iki panel kolonu, 720px altında tek kolon.
- `components/site/SiteApp.js` — Arşiv Özeti satırı gerçek oynatma listesi sayısını `koleksiyon` olarak gösteriyor.
- `components/site/FilterPanel.js` — sıralama ve durum seçenekleri emojili referans etiketleriyle güncellendi; native GET fallback ve alan sıfırlama eklendi.
- `components/site/SiteApp.js` — boş filtre sonucu `filterEmpty` mesajına geçirildi; filtre/sıralama yardımcı fonksiyonu dışa alındı ve boş sonuçta toast uyarısı eklendi.
- `components/site/FilterPanel.js` — `uyari=1` gizli alanı native fallback için eklendi.
- `app/globals.css` — `.filterEmpty` boş sonuç stili eklendi.
- `app/globals.css` — referans `/oyun-arsivi` paleti tüm yüzeylere uygulandı (zemin, üst bar, hero, panel, input, kart, rozet ve ilerleme çubukları); site genelinde tek renk dili.
- `components/site/SiteApp.js` — oynatma listeleri sayfası referans düzende yeniden kuruldu; `türListeleri` gerçek veriden türetildi, `koleksiyon` metni `oynatma listesi` yapıldı.
- `components/site/PlaylistCard.js` — `param` desteğiyle tür listeleri `genre` filtresine bağlandı.
- `components/site/SiteApp.js` — Premium Seri Merkezi: durum kovası, harf dizini, sıralama paneli ve dört özet kartı; `serileriSırala`, `seriKovası`, `seriHarfleri` yardımcıları.
- `components/site/SeriesPanel.js` — premium seri kartı: kapak, durum, ilerleme, sıradaki bölüm, oyun listesi ve gerçek bağlantılar.
- `app/globals.css` — `.seriesSortPanel`, `.alphaMini`, `.seriesGrid`, `.premiumSeriesCard`, `.progressMini`, `.premiumLine` stilleri.
- `components/site/SiteApp.js` — `akilli`, `numeric`, `series`, `status`, `new` sıralama modları gerçek video alanları üzerinde uygulandı.
- `components/site/CalendarGrid.js` — referans ay görünümü: özet şeridi, saniyelik saat, bugün vurgusu, kapaklı etkinlik hücreleri ve yaklaşan yayınlar listesi; tüm değerler yerel etkinlik kayıtlarından gelir.
- `components/site/SiteApp.js` — saniyelik `şimdi` durumu, takvim hero metni/butonları ve yönetim formuna gerçek `type`, `gameTitle`, `episodeNumber`, `cover` alanları.
- `components/site/SiteApp.js` — `/status` public durum merkezi: 8 durum kartı, kontrol listesi, gerçek güncelleme notları ve takvim özeti; tüm metinler yerel moda uyarlandı.
- `components/site/SiteApp.js` — `/site-rehberi` referans rehber düzeni: `guideHero`, üç değerli skor, altı kart ve gerçek yerel notlardan `guideTimeline`.
- `components/site/SiteApp.js` — `/yonetim/oyun-ekle` emojili form; `📌 Durum` tıklanabilir buton grubu, `🏷️ Tür / Kategori` yazılabilir alan ve 20 türlü emoji listesi.
- `lib/constants.js` — `STATUS_EMOJİ` / `GENRE_EMOJİ` paylaşılan eşlemeleri, `TPS` ve `Gizlilik` türleri; `FilterPanel` ortak durum emojisini kullanıyor.
- `lib/utils.js` — `tarih` / `tarihGirdi` yardımcıları: ISO ve eski metin tarihleri uzun Türkçe biçime çeviriyor, takvim input'una ISO değer veriyor.
- `components/site/VideoCard.js`, `components/admin/AdminVideoTable.js` — tarih gösterimi uzun biçime geçirildi.
- `components/site/SiteApp.js` — `01 Temel Bilgiler`, `02 Görseller`, `03 Etiketler ve Kaynaklar` bölüm başlıkları; `🎮 Platformlar` alanı; 11 hazır etiket butonu; etiketlerden sonra YouTube Playlist URL alanı ve paneli eklendi.
- `components/admin/AdminSupabaseManager.js`, `app/yonetim/supabase/page.js` — `/yonetim/supabase` bağlantı testi, 10 Türkçe tablo (videolar, seriler, oynatma listeleri dahil), yükleme/çekme/boşaltma butonları; yerel veri korunur.
- `lib/supabase/istemci.js`, `donusum.js`, `yetki.js`, `api.js` — sunucu tarafı REST istemcisi, yerel↔Türkçe alan eşlemesi ve anahtarsız tarayıcı erişimi;
- `app/api/supabase/durum/route.js`, `veri/route.js`, `temizle/route.js` — Supabase durum, veri eşitleme ve boşaltma endpoint'leri;
- `public/sql/hayatimiz-oyun-turkce-tablolar.sql` — eski public tablolarını kaldırıp boş Türkçe tabloları RLS ile kurar;
- `components/admin/AdminRoleGuideManager.js` — `/yetkili-rehberi` 10 rollü katalog, erişim sınıfları, atanabilir roller ve güvenlik kuralları;
- `components/admin/AdminDataHealthManager.js` — `/yonetim/veri-sagligi` 15 gerçek kontrol, genel sağlık skoru, koruma durumu ve yerel JSON/CSV yedekleme;
- `components/admin/AdminUsersManager.js` — `/yonetim/kullanicilar` emoji rolleri, ekleme/düzenleme/silme, banlama, arama/filtre ve gerçek `hyo_users_v1` kayıtları; kurucu ve kendi hesabı korumaları bileşende.
- `components/admin/AdminMaintenanceManager.js` — `/yonetim/bakim-modu` yapılandırma formu, dört özet kartı ve yerel önizleme; durum bayrağı `hyo_maintenance_v1`, mesaj/yüzde/tahmini açılış `hyo_maintenance_config_v1`. Public bakım ekranı ve admin bypass mantığı değişmedi.
- `components/admin/AdminUpdatesManager.js` — `/yonetim/guncelleme-notlari` güncelleme kartları; `Sürüm / Durum / Başlık / Özet` alanları gerçek `hyo_notes_v1` kayıtlarına yazılır. Menüdeki `Notlar` görünen adı `Güncellemeler` oldu; rota aynı.
- `components/admin/AdminCalendarManager.js` — `/yonetim/yayin-takvimi` ay kutusu düzeni; gerçek `hyo_events_v1` kayıtları, uzun bugün tarihi/saati ve kutu içinde yeşil bugün vurgusu. Public takvim bileşeni değişmedi.
- `components/admin/AdminEpisodeTracker.js` — `/yonetim/bolum-takibi` sayfası; SectionHead + boş durum + gerçek `episodes` / `watched` kartları. YouTube bağlantısı kayıtta tutulur, API olmadan bölüm çekimi yapılmaz.
- `app/yonetim/seriler/page.js`, `components/admin/AdminSeriesManager.js` — yönetim seri merkezi; `ADMIN_NAV` içinde `Videolar`dan sonra `🎬 Seriler`, rota `/yonetim/seriler`. Diğer yönetim rotaları aynı.
- `lib/constants.js`, `lib/utils.js` — isteğe bağlı `seriesOrder` alanı; eski kayıtlar etkilenmiyor.
- `components/site/SiteApp.js` — yönetim `Videolar` başlığında beş buton: `Yeni Video`, `Yerel Veriden Çek`, `Oynatma Listeleri`, `Serileri Yönet`, `Bölüm Takibi`. `Örnekleri Geri Yükle` kaldırıldı; rotalar ve korunan etiketler aynı, demo veri üretilmiyor.
- `components/site/SiteApp.js`, `components/admin/AdminShell.js`, `app/globals.css` — `/giris-yap` ve `/kayit-ol` profesyonel iki kolonlu formlar: alan etiketleri, şifre göster/gizle, satır içi hata, gerçek kayıt/e-posta kontrolü, girişte `Beni hatırla`. Test girişi butonları ve yetkisiz alan mesajındaki test ifadesi kaldırıldı; kurucu girişi korundu.
- `lib/constants.js` — `HAZIR_ETIKETLER` listesi; `playlistUrl` veri modelinde korunuyor ve formdan yazılabiliyor.
- `lib/constants.js`, `lib/utils.js` — kayıt modeline `rawgId`, `rawgSlug`, `steamAppId`, `score`, `metaSource`, `story`, `characters` eklendi; hepsi isteğe bağlı, eski kayıtlar etkilenmiyor. `description` formdan kaldırıldı, veri modelinde korunuyor.
- `components/site/SiteApp.js`, `app/globals.css` — video adı yanında `.inputRow` ve `🔍 Çek` butonu; küçük ekranlarda dikey dizilim.
- `lib/constants.js`, `lib/utils.js` — kayıt modeline isteğe bağlı `platforms` alanı eklendi; eski kayıtlar etkilenmiyor.
- `components/ui/Hero.js` — `className` / `badgeClass` prop'ları; mevcut kullanımlar etkilenmedi.
- `app/globals.css` — `.calendarStats`, `.todayClockCard`, `.publicMonthCalendar`, `.publicMonthCell`, `.publicTinyEvent`, `.coverEvent` ve mobil kırılımlar.
- `MASTER OKU.md`, `CHANGELOG.md`, `tests/DOGRULAMA.md`, ilgili `OKU.md` dosyaları.
- `components/site/SiteApp.js` — `kanalÇek()` tek çekim çekirdeği: kanal videoları (canlı yayın + uzun video) zorunlu, gerçek listeler bağımsız çağrılır; liste başarısızsa videolar yine eklenir, kanal başarısızsa yazım yapılmaz. Başarıda yeni yayınlar/seri düzeltmesi/takip/sync meta/Supabase güncellenir; `youtubeIstekKaydet()` günlük sayacı depodan okur. `serileriSırala()` / `serilerSayfa()` gerçek listelerle dizi/sezon blokları üretir (`… Serisi` franchise, oyun listeleri sezon, videolar bölüm). `oynatmaListeleriniTüret()` gerçek YouTube listelerini önce kullanır, yoksa yerel gruplara düşer; `videolarıFiltrele()` `playlist` parametresini gerçek `videoIds` ile eşleştirir; `listelerSayfa()` gerçek liste kartlarını ve YouTube bağlantılarını gösterir.
- `components/site/PlaylistCard.js` — gerçek liste kimliği, kapak, video sayısı, YouTube URL ve seri bilgisi; yerel listelerde `series`/`genre` filtresi korundu.
- `components/site/FilterPanel.js` — `📺 Oynatma Listesi` seçimi ve `playlist` sorgu parametresi; form `key`'i liste sayısını da izliyor. `📅 En Eski YouTube Yayını` / `🆕 En Yeni YouTube Yayını (Canlılar Önce)` seçenekleri eklendi (toplam 9 sıralama); `VideoCard` canlı rozeti ve YouTube tarihini gösteriyor.
- `components/admin/AdminDuzenlemeTakibi.js` — `📥 Çek` ve `🔄 Senkronize Et` açıklamaları tam çekim + uygulama akışına uyarlandı; liste hatası video eklemeyi engellemiyor.
- `lib/youtubeListeler.js`, `lib/utils.js`, `components/site/SeriesPanel.js`, `app/globals.css` — `sezonAdıBul()` / `sezonluSeriler()` gerçek listeleri franchise/sezon olarak ayırıyor, başlıktan sezon adı türetiyor; `SeriesPanel` 🎞️ sezon blokları ve `.seasonBlock` / `.seasonTitle` / `.seasonRows` stilleri eklendi.
- `app/globals.css` — `.playlistKapak` gerçek YouTube listesi kartı görseli; dosya sonundaki **v0.2.0 Obsidyen/IRIS tasarım katmanı** tüm public ve yönetim yüzeylerinin renk, tipografi, kart, form, tablo, takvim ve etkileşim dilini yeniden tanımlar.
- `components/layout/TopBar.js` — marka metni için `.brandText` sarmalayıcısı; etiketler ve rota bağlantıları korundu.
- `components/site/VideoCard.js` — gerçek canlı yayın rozeti `pill-red` tonuyla gösteriliyor; kapak boşsa gerçek `youtubeId` veya `youtubeUrl` / `playlistUrl` içindeki video kimliği üzerinden `i.ytimg.com` thumbnail fallback'i, sahte işaretleme yok.
- `components/site/SiteApp.js` — `kapakURL()` yardımcısı aynı gerçek thumbnail fallback'ini ana sayfa "İzlemeye Devam" kartlarına uygular.
- `app/globals.css` — 1920×1080 geri bildirimiyle genişlik sınırı kaldırıldı, üst bar menü/oturum ayırıcıları ve daha açık koyu palet eklendi.

### Silinen Dosyalar

- `components/layout/Sidebar.js` — kategori menüsü üst barda toplandığı için kaldırıldı.

### Kurulan Paketler

- Yok. Mevcut paketler korundu: `next@16.4.6`, `react@19.3.1`, `react-dom@19.3.1`.

### Sayfalar

- `/yonetim/aktivite` eklendi; toplam yönetim rotası 10, tüm rota 24 oldu.
- Korunan rotalar değişmedi: `/oyun-arsivi`, `/koleksiyonlar`, `/yonetim/mevcut-oyunlar`.

### Bileşenler

- `AdminVideoTable` eklendi; arama, filtre, sıralama, sayfalama ve toplu işlem sağlar.
- `Sidebar` kaldırıldı; kategoriler yalnızca `TopBar` içinde listelenir.
- Mevcut bileşenler korundu; yalnızca sürüm sabiti bağlantıları güncellendi.

### API Değişiklikleri

- `GET /api/supabase/durum` — ortam anahtarlarını ve 10 Türkçe tablonun kayıt sayısını okur.
- `GET /api/supabase/veri` — Türkçe tabloları yerel modele çevirir.
- `POST /api/supabase/veri` — yerel veriyi tablolara eşitler; yönetim oturumu header'ı gerekir.
- `DELETE /api/supabase/temizle` — uzak tabloları boşaltır; yerel veriye dokunmaz.
- Tüm anahtarlar sunucu tarafındadır; tarayıcıya yalnızca sonuç JSON'u döner.

### Veritabanı Değişiklikleri

- `public/sql/hayatimiz-oyun-turkce-tablolar.sql` mevcut tüm public tablolarını CASCADE ile kaldırır; `roller`, `videolar`, `seriler`, `oynatma_listeleri`, `yayin_takvimi`, `kullanicilar`, `guncelleme_notlari`, `bakim_ayarlari`, `aktiviteler`, `site_ayarlari` olmak üzere 10 boş Türkçe tablo kurar.
- Yeni yerel anahtar: `STORAGE.activity = 'hyo_activity_v1'` korundu; Supabase senkronizasyonu bu anahtarları değiştirmez.
- `.env.local` içinde `SUPABASE_URL` ve `SUPABASE_SERVICE_ROLE_KEY` tanımlanmadığı sürece site tamamen yerel çalışır. Kullanıcının elindeki anahtarlar eski Supabase'e ait olduğu için kullanılmadı; yalnızca yeni/boş bir projeye ait anahtarlar ileride eklenebilir.

### Yetki Değişiklikleri

- `MANAGEABLE_ROLES = ['uye', 'editor', 'moderator', 'yetkili']` tanımlandı.
- Ana kurucu e-postasının rolü değiştirilemez.
- Kayıt formundaki rol seçimi kaldırıldı; yeni hesaplar `uye`, ana kurucu e-postası `kurucu` olarak açılır. Rol değişiklikleri yönetim panelinden yapılır.
- `Beni hatırla` kapalıyken oturum tarayıcı oturumuyla sınırlı, açıkken `hyo_session_v1` kalıcıdır; Supabase oturum senkronizasyonu değişmedi.
- Rol değişiklikleri aktivite kaydına işlenir.

### Son Güncelleme

- 28.11.2026 — YouTube tam çekim + uygulama akışı ve gerçek oynatma listelerinin siteye uygulanması eklendi; kanal videoları liste hatasından bağımsız eklenecek şekilde düzeltildi, seriler dizi/sezon mantığına geçti.

## v0.1.0 — Aşama 2

### Oluşturulan Dosyalar

- `package.json`, `next.config.mjs`, `jsconfig.json`, `.gitignore`, `.env.local.example`
- `app/layout.js`, `app/page.js`, `app/globals.css`, `app/icon.svg`
- 22 adet `app/**/page.js` dosyası
- `components/layout/TopBar.js`, `Sidebar.js`, `AdminNav.js`
- `components/ui/Badge.js`, `Pill.js`, `Hero.js`, `StatCard.js`, `SectionHead.js`, `EmptyState.js`, `SearchForm.js`, `Progress.js`
- `components/site/SiteApp.js`, `SitePage.js`, `VideoCard.js`, `FilterPanel.js`, `PlaylistCard.js`, `SeriesPanel.js`, `CalendarGrid.js`
- `components/admin/AdminShell.js`
- `lib/constants.js`, `lib/utils.js`, `lib/store.js`, `lib/auth.js`
- `MASTER OKU.md`, `PROJE-MANIFESTO.md`, `CHANGELOG.md`
- `docs/YOL-HARITASI.md`, `docs/TASARIM-SISTEMI.md`, `tests/DOGRULAMA.md`
- 34 klasör için `OKU.md`

### Sayfalar

- `/`, `/ana-sayfa`, `/oyun-arsivi`, `/koleksiyonlar`, `/seriler`, `/yayin-takvimi`, `/status`, `/site-rehberi`
- `/giris-yap`, `/kayit-ol`, `/profil`, `/izle`, `/oyun-detay`
- `/yonetim` ve 9 alt yönetim rotası (`/yonetim/oyun-duzenle` dahil)

### Son İşlem (28.11.2026)

- Uzak kayıtlar temizlendi: yeni Supabase projesinin 10 Türkçe tablosu boşaltıldı (2910 satır), şema/proje/env korundu; yeni Vercel projesinin 10 deployment'ı silindi, proje/env korundu. Eski Supabase ve eski Vercel projelerine, deployment'lara, alias'lere ve GitHub deposuna dokunulmadı.
- Local `yedek/hayatimiz-oyun-yedek-2026-11-27.zip` içeriğine döndürüldü; ZIP dışındaki 14 kaynak dosya `%TEMP%\opencode\hyo-local-ekler-2026-11-28` altında saklandı. `.env.local`, `.vercelignore`, `.vercel/`, `node_modules/`, `.next/` ve `yedek/` korundu. Build 30 statik sayfa + 3 dinamik rota ile hatasız; `/ana-sayfa` HTTP 200, önceki `topbar` arayüzü aktif.
- Yönetim formunun dış API butonları yeniden bağlandı: karantinadaki YouTube/RAWG route'ları geri getirildi, gerçek kanal sabitleri `lib/constants.js` içine eklendi, `SiteApp.js` `rawgÇek()` / `youtubeÇek()` ve bölüm önizlemesiyle güncellendi; `.bolumOnerileri` stilleri eklendi. RAWG 200, YouTube 47 bölüm, konsol hatası 0; build 30 statik + 6 dinamik rota.
- RAWG çekiminde eski kimlik sorunu giderildi: ad değişince `rawgId` / `rawgSlug` / `steamAppId` temizleniyor, `🔍 Çek` her zaman yazılan adla arama yapıyor. GTA 5 → V, GTA 6 → VI, GTA 4 → IV ardışık doğrulandı; konsol hatası 0.
- Öncelikli 6 özellik localde tamamlandı: `components/site/SiteApp.js` (`birleşikÇek`, `kanalTara`, `kanaldanAktar`, `kotaRozeti`, `jsonYedekle`, `komutSonuçları`, `devamVideoları`, YouTube istek sayacı), `lib/constants.js` (`STORAGE.youtubeDurum`), `app/globals.css` (18 yeni sınıf), `app/api/youtube/route.js` ve `app/api/youtube/kanal/route.js` (`ok:false` hata gövdesi). Kanal kotaya takılırsa daha önce çekilen gerçek playlist bölümleri yedek aktarım listesi oluyor; sahte veri yok. Testler: build 30 statik + 6 dinamik, 6/6 rota 200, 18/18 CSS sınıfı, RAWG + 47 bölüm, JSON yedek dosyasında anahtar izi yok, komut paleti yönlendirmesi ve kota rozeti doğrulandı. Test kayıtları/oturum silindi; deploy/commit/push yok.
- Düzenleme Takibi ve YouTube'dan Çek eski davranışıyla geri kuruldu: karantinadaki bileşen/route/lib dosyaları geri getirildi; panelde çekim butonu, takip sayfası, tik işareti, sıralama ve açıkça tıklanan senkronizasyon var. Senkronizasyon gerçek kanal + gerçek oynatma listelerini çeker, seri adlarını listeye göre düzeltir, yeni yayınları arşive ve Supabase'e yazar; çekim tek başına arşive dokunmaz. `duzenleme:<videoId>` işaretleri `site_ayarlari` tablosuna yazılıp geri okunuyor. `/api/youtube/kanal-listeleri` kota hatalarında `ok:false` döndürüyor; eksik `YOUTUBE_KANAL_ID` importu giderildi. Testler: build 30 statik + 7 dinamik, 3 sayfa 200, iki YouTube ucu 200/`ok:false`, 11/11 CSS sınıfı, checkbox + Supabase gövdesi, sıralama, 9 anahtar temizliği, konsol hatası 0. Uzak kayıt/deploy/commit/push yok.

### Son Güncelleme

- 28.11.2026 — v0.2.0, Düzenleme Takibi + YouTube'dan Çek eski akışıyla geri eklendi; `/yonetim/duzenleme-takibi` 200, build 30 statik + 7 dinamik, iki YouTube ucu 200/`ok:false`, 9 test anahtarı temizlendi. Deploy/commit/push yok.
- 28.11.2026
