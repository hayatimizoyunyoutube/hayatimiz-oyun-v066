# CANLIYA-HAZIRLIK.md

> Hazırlanma tarihi: 30.11.2026  
> Şu anki paket sürümü: **v0.7.9**
> Bu dosya canlıya geçiş durum özetidir. Commit, push ve Vercel production deploy tamamlandı. Supabase verisi dışa aktarıldı, satırlar sıfırlandı ve kullanıcı DROP SQL'ini kendi çalıştırdı; ardından `v0.6.6` CREATE SQL'i çalıştırıldı. 10 tablo boş olarak geri kuruldu ve doğrulandı. 3100/3000 yerel depolaması da tamamen temizlendi. GitHub: `https://github.com/hayatimizoyunyoutube/hayatimiz-oyun-v066`; canlı: `https://hayatimiz-oyun-five.vercel.app`.

## 1. Bu turda yapılanlar

- `v0.7.9`: Kullanıcı "sezonları sıralıyoruz, içindeki bölümleri de sırala getir; güncelle deyince 175 bölümü sıralıyor" diye bildirdi. Sezon sırası ve sezon içi bölüm sırası ayrıldı. `lib/youtubeListeler.js` → `videoÇıkışTarihi()` (`releaseDate || youtubePublishedAt`), `BOLUM_SIRALAMA_MODLARI` (`kayıt`, `tarih`, `az`), `bölümleriSırala(videolar, mod)`; kanonik sıra `kayıt` modunda korundu, tarih yoksa en sona. `components/site/SeriesPanel.js` → `bolumSırası` state'i ve `name="bolum-siralama"` seçicisi; varsayılan `kayıt`, yalnızca kart içi görünüm, kalıcı yazım yok. `components/admin/AdminSeriesManager.js` → sezon güncelleme yalnızca `no` yazar; `sezonBölümleriniÇıkışTarihineGöreGüncelle()` yalnızca seçili sezonun `seriesOrder` değerlerini yazar; eski genel `sırala('tarih')` kaldırıldı. Kod öncesi yedek `yedek/hayatimiz-oyun-yedek-2026-11-30-v0.7.8.zip` (**1.170.916 bayt**, **202 giriş**, `0.7.8`), doküman öncesi yedek `yedek/hayatimiz-oyun-yedek-2026-11-30-v0.7.9.zip` (**1.171.970 bayt**, **202 giriş**, `0.7.9`); `.env.local` dahil, hariç giriş **0**, çekirdek **5/5**. `npm run test:surum` → `v0.7.9`, `npm run build` hatasız (**40** statik sayfa, **12** API rotası). GitHub kod commit `444c490`. Vercel production deploy ve canlı doğrulama, GitHub oturum açma tamamlandıktan sonra tamamlanacak.
- `v0.7.8`: Kullanıcı **3 ve 7 numaralı mini/PiP özelliğini beğenmediği için tamamen kaldırıldı**. `SiteApp.js` içindeki `miniOynatici` / `pipOynatici` state’leri, scroll/resize sentinel etkisi, `🪟 Mini (PiP)` butonu, `.playerSentinel` / `.playerYerTutucu` düğümleri ve iframe `allow` içindeki `picture-in-picture` kaldırıldı; `globals.css` içindeki `.watchLayout.miniOynatici` kuralları silindi. Aynı iframe, `?devam=1`, tiyatro/hız/altyazı, konum senkronizasyonu (**6**), gerçek bitiş özeti (**12**), kapak hover önizlemesi (**25**) ve gerçek YouTube süreleri (**26**) korundu; intro/outro (**10**) için gerçek veri hâlâ yok. Kod değişikliği öncesi `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.7-1.zip` (**1.168.725 bayt**, **202 giriş**, sürüm `0.7.7`), doküman değişikliği öncesi `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.8.zip` (**1.168.025 bayt**, **202 giriş**, sürüm `0.7.8`) alındı; ikisinde de `.env.local` dahil, hariç giriş **0**. `npm run test:surum` → `v0.7.8`, `npm run build` hatasız (**40** statik sayfa, **12** API rotası). GitHub `1598d84`, Vercel production `dpl_AkLNrFYBFVgkweiKawvyT6avC8LC` **Ready**, canlı başlık `Hayatımız Oyun - v0.7.8`. Canlı `/izle?id=yt-mx173yfd-ay2cx`: iframe **1**, `allow=accelerometer; autoplay; clipboard-write; encrypted-media`, mini buton **0**, sentinel/yer tutucu **0**, `.watchLayout.miniOynatici` **false**, panel `position: static`; `scrollY=1091` sonrasında da mini **false**, panel **699×450**, iframe **1**, konsol hatası **0**, hız seçeneği **5**, altyazı seçicisi **1**, jenerik/bitiş butonu **0**. `/koleksiyonlar` **240** kart / **240** kapak / **239** süre satırı, `/seriler` **34** kart / **659** sezon satırı / **194** başlık, arşiv **1319** video, **9/7/3** seçenek ve korunan etiketler değişmedi.
- `v0.7.7` (3 ve 7, kullanıcı tercihiyle `v0.7.8`'de kaldırıldı): Kullanıcının seçtiği 7 özellikten **6'sı gerçek veriyle tamamlandı**; **10 numaralı intro/outro atlama** için gerçek zaman damgası bulunamadığı için butonlar gizli kaldı ve sahte saniye üretilmedi. `SiteApp.js` içinde aynı iframe'i koruyan mini/PiP modu (`🪟 Mini (PiP)`, `position: fixed`, **420×287**, iframe kimliği değişmedi), scroll ile otomatik mini oynatıcı, Supabase `izleme_konumu` için **en yeni tarih kazanır** birleştirmesi ve gerçek `infoDelivery` / `onStateChange` olaylarıyla oturum özeti eklendi. Yeni `/api/youtube/sureler/route.js` sunucuda `YOUTUBE_API_KEY` ile `contentDetails.duration` okuyor; tarayıcıya yalnızca video ID → saniye eşlemesi gidiyor. `PlaylistCard` hover'da `/api/kapak` ile doğrulanmış gerçek kapak önizlemesi ve gerçek YouTube sürelerinden toplam süre gösteriyor. Kod değişikliği öncesi `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.6-1.zip` (**1.159.567 bayt**, **201 giriş**, sürüm `0.7.6`), doküman değişikliği öncesi `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.7.zip` (**1.164.088 bayt**, **202 giriş**, sürüm `0.7.7`) alındı; ikisinde de `.env.local` dahil, hariç giriş **0**. `npm run test:surum` → `v0.7.7`, `npm run build` hatasız (**40** statik sayfa, **12** API rotası). GitHub `4fcd0c4`, Vercel production `dpl_Hv1HdVa4WL7PNucAczaKoth6cq3e` **Ready**, canlı başlık `Hayatımız Oyun - v0.7.7`. Canlı doğrulama (doğrudan `https://hayatimiz-oyun-five.vercel.app`): `/koleksiyonlar` **240** kart / **240** kapak / **239** gerçek süre satırı (örnek **2 sa 34 dk**, **9 sa 21 dk**); hover önizlemesi aynı doğrulanmış thumbnail URL'sini kullandı. `/izle` içinde **1** iframe, mini butonla `fixed` **420×287** kutu ve aynı iframe, `scrollY=978` için sentinel tabanı **-324px** ile otomatik mini; gerçek YouTube `currentTime=9276.021` ve durum `1→0` geçişiyle özet paneli **00:16** oturum / **02:34:36** son konum üretti. Yerel konum kaydı **9275** saniye ve ISO tarih olarak yazıldı. Intro/outro için kişisel `video_notlari` **0**, örneklenen 15 videonun açıklamasında chapter zaman damgası **0** bulundu. Korunan sözleşmeler: arşiv **9**, seri formu **7**, sezon sıralaması **3**, **34** seri, **659** sezon satırı, **194** başlık, **1319** video, üst bar `x=14, y=14` + `fixed`, `.appBody` üst boşluğu **170px**, konsol hatası **0**, Supabase sayaçları **10 rol / 1319 video / 34 seri / 240 liste / 1 kullanıcı / 7 site ayarı / diğer 4 tablo 0** korundu. Cihazlar arası birleştirme kodu canlıya girdi; ikinci oturum/cihaz gerektirdiği için uçtan uca ikinci cihaz testi yapılmadı.
- `v0.7.6`: Kullanıcı netleştirdi: mavi çerçeveli öğe `⌘ K` değil, **üst kategori menüsü** (`Ana Sayfa`, `Oyun Arşivi`, `Seriler`, vb.) ve istenen davranış üst barın yapışmasıydı. `v0.7.5` yanlış hedefi düzeltti ama üst bar hâlâ `sticky; top: 14px` ve yarı saydamdı; kaydırma sırasında içerik arkadan geçtiği için bar sanki sonradan geliyordu. `app/globals.css` içinde `.topbar` artık `position: fixed; top/left/right` ile viewport'a sabit; `--ust-bar-yuksekligi` CSS değişkeni ve `.appBody { padding-top: calc(var(--ust-bar-yuksekligi) + 20px) }` içeriği barın altına aldı. `≤860px` kırılımında değişken **116px**, masaüstünde **150px**; `.seriesSortPanel` sticky üst değeri de değişkene bağlandı. Kod değişikliği öncesi `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.5-1.zip` (**1.156.702 bayt**, **201 giriş**, sürüm `0.7.5`), kod sonrası doküman öncesi `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.6.zip` (**1.156.822 bayt**, **201 giriş**, sürüm `0.7.6`) alındı; `.env.local` dahil, hariç giriş **0**. `npm run test:surum` → `v0.7.6`, `npm run build` hatasız (**40** statik sayfa, **11** API rotası). GitHub `44ead83`; onaylı Vercel production `dpl_9GGJpsomw7qvDYGk7fL8vBYdgm78` **Ready**, canlı başlık `Hayatımız Oyun - v0.7.6`. Canlıda **1000×700** viewport ve gerçek **34** seri kartıyla `scrollY=0`, `1200`, `6000` ve en alt **17536** konumlarında üst bar aynı yerde ölçüldü: **x=14, y=14, 963×134**, `position: fixed`, `.appBody` üst boşluğu **170px**, konsol hatası **0**. Kategori menüsü, kapaklar, `/api/kapak`, sitede izleme, korunan seçiciler ve Supabase sayaçları değişmedi.
- `v0.7.5`: Kullanıcı “şu üst buton aşağı kaydırınca geliyor sabit kalsın” diye bildirdi. Canlı DOM incelemesinde `⌘ K` global arama butonunun `position: fixed` olduğu, ancak `.appShell` üzerindeki `giriş` animasyonunun `transform: translateY(6px)` / `transform: none` bitiş değeriyle kimlik matrisi bıraktığı için butonun viewport yerine yaklaşık **18.200px**'lik sayfa kabına sabitlendiği görüldü; sayfa aşağı kaydırıldığında görünmesi buydu. `app/globals.css` içinde `@keyframes giriş` artık yalnızca `opacity` değiştiriyor; `.appShell` computed `transform` değeri **`none`** oldu ve `⌘ K` butonu gerçek viewport'a sabitlendi. Kod değişikliği öncesi `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.4-1.zip` (**1.153.692 bayt**, **201 giriş**, sürüm `0.7.4`), kod sonrası doküman öncesi `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.5.zip` (**1.153.692 bayt**, **201 giriş**, sürüm `0.7.5`) alındı; `.env.local` dahil, hariç giriş **0**. `npm run test:surum` → `v0.7.5`, `npm run build` hatasız (**40** statik sayfa, **11** API rotası). GitHub `36ba811`; onaylı Vercel production `dpl_CW9hKdk1qAkdFvKUZEDVFcTGoUu8` **Ready**, canlı başlık `Hayatımız Oyun - v0.7.5`. Canlıda **1000×700** viewport ile buton `scrollY=0` ve `scrollY=1200` konumlarında aynı yerde ölçüldü: **x=922, y=646, 51×37**, `bottom: 18px`, `position: fixed`, `.appShell` transform `none`. Uzun sayfada **34** seri kartı yüklüyken de aynı sonuç, konsol hatası **0**. Üst bar `sticky`, kapak oranları, `/api/kapak`, sitede izleme, korunan seçiciler ve Supabase sayaçları değişmedi.
- `v0.7.4`: Kullanıcı “şimdi de kapaklar küçük oldu” diye bildirdi. `v0.7.3` kapak kutusunu 320px ile sınırlamıştı; canlı ölçümde liste kartının iç genişliği **429px**, seri kartının iç genişliği **427px** olduğu hâlde kapak yalnızca **320px** kaplıyordu. `globals.css` içinde `.playlistKapak` ve `.premiumSeriesBanner` artık `width: 100%`, `height: auto`, `aspect-ratio: 16 / 9`, `object-fit: contain`; gereksiz `max-width` ve otomatik yatay boşluk kaldırıldı, mobilde de genişlik **100%**. Küçük seri kapak `.premiumCover` **112px → 160px** (canlı ölçüm **158×89**). Gerçek YouTube kapakları, `/api/kapak` sunucu doğrulaması, `▶️ Sitede İzle` akışı ve özel kapak fallback'i aynen kaldı; sahte/demo kapak yok. Kod değişikliği öncesi `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.3-1.zip` (**1.152.150 bayt**, **201 giriş**, sürüm `0.7.3`), kod sonrası doküman öncesi `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.4.zip` (**1.152.119 bayt**, **201 giriş**, sürüm `0.7.4`) alındı; `.env.local` dahil, hariç giriş **0**. `npm run test:surum` → `v0.7.4`, `npm run build` hatasız (**40** statik sayfa, **11** API rotası). GitHub `8490160`; onaylı Vercel production `dpl_GqCJY4wGBMTwgrX8ZQafH1xAC1Pn` **Ready**, canlı başlık `Hayatımız Oyun - v0.7.4`. Canlı tarayıcıda doğrudan origin ile `/koleksiyonlar`: **240** kart / **240** kapak, kutu **429×241**, oran **1.78**, `object-fit: contain`, yan boşluk **1px**, kırık **0**, natural örnek **1280×720**; `/seriler`: **34** kart, banner **427×240**, img **425×238**, küçük kapak **158×89**, kırık **0**, **659** sezon satırı, **194** başlık, form **7**, sezon sıralaması **3**. Konsol hatası **0**; 9 seçenekli arşiv sıralaması, korunan seçiciler, `Videolar` / `Oynatma Listeleri` etiketleri ve Supabase sayaçları değişmedi. Test için yazılan yerel anahtarlar canlı origin'den temizlendi.
- `v0.7.3`: Kullanıcı “seriler ve oynatma listeleri kapakları berbat, tam belli olmuyor, YouTube'dan çektiği için” diye bildirdi. Canlı ölçümde seri banner'ı **429×102** kutuya **1280×720** görseli `object-fit: cover` ile sığdırıp dikey yaklaşık **%58** kırpıyor; liste kapakları **429×150** kutuya `contain` ile yerleşip **81 px** yan boşluk bırakıyordu. `globals.css` içinde `.premiumSeriesBanner` ve `.playlistKapak` artık `width: min(100%, 320px)`, `height: auto`, `aspect-ratio: 16 / 9`, `object-fit: contain`; küçük seri kapak `.premiumCover` **112px** genişlik ve 16:9 oran, mobilde banner en fazla **280px**. Gerçek YouTube kapakları, `/api/kapak` sunucu doğrulaması ve sitede oynatma akışı aynen kaldı; sahte/demo kapak eklenmedi. Kod değişikliği öncesi `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.2-1.zip` (**1.148.968 bayt**, **201 giriş**, sürüm `0.7.2`), kod sonrası doküman öncesi `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.3.zip` (**1.148.996 bayt**, **201 giriş**, sürüm `0.7.3`) alındı; `.env.local` dahil, hariç giriş **0**. `npm run test:surum` → `v0.7.3`, `npm run build` hatasız (**40** statik sayfa, **11** API rotası). GitHub `592d438`; onaylı Vercel production `dpl_63H7GXTwp4mNFNZAXDZJ9tiQySJj` **Ready**, canlı başlık `Hayatımız Oyun - v0.7.3`. Canlı tarayıcıda doğrudan origin ile `/koleksiyonlar`: **240** kart / **240** kapak, kutu **320×180**, yan boşluk **0**, kırık **0**, natural örnek **1280×720**; `/seriler`: **34** kart, banner **320×180**, küçük kapak **110×62**, kırık **0**, **659** sezon satırı, **194** başlık, form **7**, sezon sıralaması **3**. Konsol hatası **0**; 9 seçenekli arşiv sıralaması, korunan seçiciler, `Videolar` / `Oynatma Listeleri` etiketleri ve Supabase sayaçları değişmedi. Test için yazılan yerel anahtarlar canlı origin'den temizlendi.
- `v0.7.2`: Kullanıcı seri kapaklarının çok büyük olmadan net görünmesini, liste kapaklarının tam/net görünmesini ve oynatma listelerinin siteden izlenebilmesini istedi. Seri banner'ı **184px → 104px** (mobil **92px**), küçük kapak **88px → 64px**; kart arka planındaki kapak katmanı kaldırıldı, overlay hafifletildi. Liste kapak alanı **120px → 150px** ve `object-fit: contain` ile 16:9 görsel tam gösteriliyor. Yeni `/api/kapak/route.js` gerçek YouTube adaylarını sunucuda `HEAD` ile doğruluyor; tarayıcı yalnızca var olan görseli istiyor, böylece YouTube 404 placeholder kaynaklı konsol hatası kalktı. `PlaylistCard` birincil aksiyonu `/izle?liste=<id>&id=<videoId>`; `📺 YouTube'da Aç` ikincil kaldı, `izleSayfa()` liste sırasını kuyruk olarak kullanıyor. GitHub `8dc5a01`, Vercel production `dpl_7h4qa51wRHBCuhPXkUMCzLvrbgvD` **Ready**; canlı başlık `v0.7.2`, `/`, `/seriler`, `/koleksiyonlar`, `/oyun-arsivi?sort=newest`, `/api/supabase/durum`, `/api/kapak` HTTP **200**. Canlı tarayıcıda gerçek Supabase verisiyle **34** seri kartı, banner **459×104**, küçük kapak **62×62**, **34/34** yüklü, kırık **0**; **240** liste kartı / **240** kapak, kırık **0**, doğal örnek **1280×720**, kutu **457×150**. `/api/kapak?ids=kZpUoILRPsQ,QK5mWU3qZpc` canlıda `maxresdefault.jpg` ve `sddefault.jpg` döndürdü; önceki tek 404 kaynağı (`QK5mWU3qZpc/maxresdefault.jpg`) bu yolla giderildi. Sitede izleme `Ready Or Not Dark Waters DLC` (1 video) ve `Spider-Man 3` (5 video, `Sonraki` kuyruğu) ile geçti. 9/7/3 seçenek, korunan seçiciler, `Videolar` / `Oynatma Listeleri` etiketleri ve Supabase sayaçları değişmedi; konsol hatası **0**. Test için yazılan yerel anahtarlar canlı origin'den temizlendi.
- `v0.7.1`: Canlı doğrulamada YouTube'un bazı videolarda `maxresdefault` / `sddefault` için HTTP 404 döndürüp gövdeye 120×90 placeholder JPEG koyduğu görüldü; tarayıcı `load` ürettiği için eski `onError` fallback'i çalışmıyordu. `SeriesPanel` artık adayları gerçekten yükleyip `naturalWidth` ölçüyor; YouTube görseli 200 px altındaysa sıradaki adaya geçiyor, özel kapaklar korunuyor. Gerçek Rick Astley videosu (`oHg5SJYRHA0`) ile doğrulama: `maxresdefault` ve `sddefault` placeholder, `hqdefault` **480×360** yüklendi. Normal veride 34/34 banner `maxresdefault`, kırık **0**, konsol hatası **0**. GitHub `3e6df91`, Vercel production `dpl_FAbA3mHyfo5AwUc72zXsVb8gWser` **Ready**; canlı başlık `v0.7.1`, HTTP 200, Supabase sayaçları korundu.
- `v0.7.0`: `/seriler` sayfasında seri kartları büyütüldü ve her kart gerçek YouTube kapaklı geniş bir banner'la açılıyor. Kapak çözünürlüğü `maxresdefault` → `sddefault` → `hqdefault` → `mqdefault` sırasıyla deneniyor; özel/harici kapak değiştirilmiyor, sahte kapak üretilmiyor.
- `v0.7.0`: Yönetim seri düzenleme ekranına sezon görünümü eklendi. `?seri=Astroneer&sezon=4` doğrudan 4. sezonu açıyor; video tablosu ve sıra önizlemesi o sezonla daralıyor. Sezon paneline ekleme, satır başına düzenleme/kalıcı silme/seriden çıkarma eklendi. Video formu `sezonNo` ve `sezonAdı` bilgisini bağlamdan alıyor, kayıt sonrası aynı seri/sezona dönüyor. Filtre `secilenler`, `sıralar` ve `sezonHaritası` verisini daraltmıyor; `⬇️ Kaydet` diğer sezonları temizlemiyor.

- Test/debug izleri tarandı.
- `hyo_seri_duzeltme_v3` anahtarının her açılışta yeniden oluşmasına yol açan tek seferlik göç kodu kaldırıldı; eski bayrak varsa açılışta temizleniyor.
- Tarayıcıdaki tüm `hyo_*` localStorage anahtarları 3100 ve 3000 origin’lerinden silindi; kodu düzeltildiği için `hyo_seri_duzeltme_v3` geri gelmiyor.
- Supabase’in 10 tablosu salt okunur olarak dışa aktarıldı. Ardından gerçek yönetici oturumuyla satırlar sıfırlandı; tablolar ve şema korundu.
- Kullanıcı “Sadece DROP, geri oluşturma yok” seçti. `public/sql/hayatimiz-oyun-turkce-tablolari-sil.sql` hazırlandı; kullanıcı kendi SQL Editor'unda çalıştırdı. `/api/supabase/durum` HTTP 500 ve `public.roller` bulunamadı hatasıyla tabloların kalktığı doğrulandı.
- Kullanıcı “localdeki herşeyi sil” dedi. 3100 ve 3000 origin'lerinde localStorage + sessionStorage tamamen temizlendi; metadata yedeği alındı.
- `public/sql/hayatimiz-oyun-turkce-tablolar.sql` yeni site modeliyle güncellendi: yalnızca 10 uygulama tablosu boş kuruluyor, sezon/YouTube alanları ve kaynak ayrımı eklendi. `lib/supabase/donusum.js` ve yönetim payload'u aynı alanları iki yönlü eşliyor. SQL çalıştırıldı; 10 tablo / 0 satır doğrulandı.
- Güncellemeler bu dosyada ve `CHANGELOG.md` / `MASTER OKU.md` / `PROJE-MANIFESTO.md` / `tests/DOGRULAMA.md` içinde toplandı.
- GitHub: yeni public repo `hayatimizoyunyoutube/hayatimiz-oyun-v066` oluşturuldu, `main` dalına 190 dosyalık tek commit push edildi. `.env.local`, `yedek/`, `_anahtarlar/` ve anahtar dosyası repoya girmedi; HEAD içerik taramasında API key/JWT/token deseni bulunamadı.
- Vercel: bağlı `hayatimiz-oyun` projesine production deploy yapıldı (`dpl_B4DXWrXa2cTX83TAvJSkrh9BCnNQ`), proje GitHub reposuna bağlandı. 6 gerekli env anahtarı production'da mevcut; `YOUTUBE_API_KEY` yalnızca sunucuda.
- Canlı doğrulama: ana sayfa ve `/api/supabase/durum` HTTP **200**, 10 tablo `ok` / 0 satır; `/giris-yap` → `/yonetim`, kurucu oturumu, konsol hatası **0**.
- `v0.6.7`: kullanıcı canlıda kendisini “Kullanıcılar” listesinde görmediğini ve Supabase’in “Kurulmadı” yazdığını bildirdi. Kurucu artık oturumdan türetilen kilitli satırla listeleniyor; yeni yerel kullanıcı kaydı yazılmıyor. Supabase kartı yükleme sırasında “Kontrol ediliyor”, sonuçta “Bağlı”, hata varsa “Hata” gösteriyor. Temiz profilde 1 kurucu / 0 saklı kullanıcı, konsol hatası **0** doğrulandı.
- `v0.6.8`: kullanıcı canlı sonrası yerel içeriklerin kaldığını, rol atamanın olmadığını ve Supabase’e yazılmadığını bildirdi. Eski `hyo_*` anahtarları bir kez temizleniyor, oturum korunuyor. Kullanıcı ekleme / rol / silme işlemleri `roller` + `kullanicilar` tablolarına yazılıyor; kullanıcılar ekranına `☁️ Supabase'e Yaz` düğmesi eklendi. Yerel doğrulamada Supabase **1 kurucu / 10 rol / diğer 8 tablo 0 satır**, konsol hatası **0**. GitHub `1a510af`, Vercel production `dpl_9ujYhtbQ4ovMppoedARfwcPhLe82` **Ready**; canlıda eski anahtarlar temizlendi, kurucu listede, `☁️ Supabase'e Yaz` düğmesi var, HTTP 200, konsol hatası **0**.

- `v0.7.0`: kullanıcı public seri kapaklarının büyük/profesyonel görünmesini ve yönetimde sezon seçilince o sezonun bölümlerinin görünüp düzenlenebilmesini istedi. Büyük banner gerçek YouTube kapak basamaklarından geliyor; yönetimde sezon filtresi, satır bazlı ekleme/düzenleme/silme/çıkarma ve video formunda sezon bağlamı eklendi. GitHub `af46bfd` push edildi; Vercel production `dpl_5NBZEya8NYpSDgPxYzAtvwAT6My5` **Ready**, alias `https://hayatimiz-oyun-five.vercel.app`. Canlı `/`, `/seriler`, `/oyun-arsivi?sort=newest`, `/api/supabase/durum` HTTP **200**, başlık `Hayatımız Oyun - v0.7.0`; canlı **34 seri / 34 banner / 659 sezon satırı / 9+7+3 seçenek**, `/yonetim/seriler?seri=Astroneer&sezon=4` 2 satır ve üç aksiyonla açıldı; Supabase **10 rol / 1319 video / 34 seri / 240 liste / 1 kullanıcı / 7 site ayarı / diğer 4 tablo 0**, konsol hatası **0**. Test anahtarları canlı origin'den temizlendi.

- `v0.6.9`: kullanıcı profil fotoğrafının kaydedilmediğini ve eşlenmeyen başka alanları bildirdi. Profil fotoğrafı ve 13 kişisel alan daha `site_ayarlari` içinde `kisi:<e-posta>:<alan>` anahtarlarıyla Supabase'e eşitleniyor; girişte geri yükleme, silmede satır silme çalışıyor. Tek seferlik yerel temizlik işareti sürümden bağımsızlaştırıldı. Yerel test: yazma → geri yükleme → silme → video eşitlemesi sonrası koruma geçti, konsol hatası **0**. GitHub `2622637`, Vercel production `dpl_CdEBGxyerL5MgiNEvkHp6ES43Kvn` **Ready**; canlıda fotoğraf yazıldı, temiz profilde geri geldi, silindiğinde satır kalktı; son sayılar **10 rol / 1 kullanıcı / 3 site ayarı / diğer 7 tablo 0**, konsol hatası **0**.

### Alınan yedekler

| Yedek | İçerik | Doğrulama |
| --- | --- | --- |
| `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.6.3.zip` | Özet dosyası öncesi durum | **1.108.390 bayt**, **194 giriş**, sürüm `0.6.3` |
| `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.6.3-1.zip` | `v0.6.4` kod değişikliği öncesi durum | **1.111.150 bayt**, **195 giriş**, sürüm `0.6.3` |
| `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.6.4.zip` | `v0.6.4` sonrası durum | **1.112.410 bayt**, **195 giriş**, sürüm `0.6.4` |
| `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.6.4-1.zip` | Son doküman güncellemesi öncesi durum | **1.112.500 bayt**, **195 giriş**, sürüm `0.6.4` |
| `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.6.4-2.zip` | `v0.6.5` DROP hazırlığı öncesi durum | **1.112.688 bayt**, **195 giriş**, sürüm `0.6.4` |
| `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.6.5.zip` | `v0.6.6` şema/kod değişikliği öncesi durum | **1.116.352 bayt**, **196 giriş**, sürüm `0.6.5` |
| `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.6.6.zip` | CREATE doğrulama sonrası doküman güncellemesi öncesi durum | **1.119.442 bayt**, **196 giriş**, sürüm `0.6.6` |
| `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.6.6-1.zip` | `.gitignore` güvenlik düzeltmesi öncesi durum | **1.120.018 bayt**, **196 giriş**, sürüm `0.6.6` |
| `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.6.6-2.zip` | Anahtar dosyasını repodan çıkarma öncesi durum | **1.120.025 bayt**, **196 giriş**, sürüm `0.6.6` |
| `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.6.6-3.zip` | GitHub/Vercel doküman güncellemesi öncesi durum | **1.120.036 bayt**, **196 giriş**, sürüm `0.6.6` |
| `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.6.6-4.zip` | `v0.6.7` kurucu listesi / Supabase etiketi öncesi durum | **1.121.193 bayt**, **196 giriş**, sürüm `0.6.6` |
| `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.6.7.zip` | `v0.6.8` yerel temizlik / Supabase kullanıcı yazımı öncesi durum | **1.122.963 bayt**, **196 giriş**, sürüm `0.6.7` |
| `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.6.8-1.zip` | Canlı doğrulama notları öncesi durum | **1.125.185 bayt**, **196 giriş**, sürüm `0.6.8` |
| `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.6.8-2.zip` | `v0.6.9` kişisel veri eşitlemesi öncesi durum | **1.125.443 bayt**, **196 giriş**, sürüm `0.6.8` |
| `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.6.9-1.zip` | Canlı doğrulama notları öncesi durum | **1.131.591 bayt**, **197 giriş**, sürüm `0.6.9` |
| `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.6.9-2.zip` | `v0.7.0` kapak/sezon değişiklikleri öncesi durum | **1.131.864 bayt**, **197 giriş**, sürüm `0.6.9` |
| `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.0.zip` | `v0.7.0` doküman güncellemesi öncesi durum | **1.134.576 bayt**, **200 giriş**, sürüm `0.7.0` |
| `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.0-1.zip` | `v0.7.0` canlı doğrulama notları öncesi durum | **1.138.775 bayt**, **200 giriş**, sürüm `0.7.0` |
| `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.0-2.zip` | `v0.7.1` placeholder fallback düzeltmesi öncesi durum | **1.139.637 bayt**, **200 giriş**, sürüm `0.7.0` |
| `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.1.zip` | `v0.7.1` doküman güncellemesi öncesi durum | **1.140.081 bayt**, **200 giriş**, sürüm `0.7.1` |
| `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.1-1.zip` | `v0.7.2` kapak/oynatma değişiklikleri öncesi durum | **1.142.154 bayt**, **200 giriş**, sürüm `0.7.1` |
| `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.2.zip` | `v0.7.2` doküman güncellemesi öncesi durum | **1.143.966 bayt**, **201 giriş**, sürüm `0.7.2`, `/api/kapak/route.js` dahil |
| `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.2-1.zip` | `v0.7.3` kapak oranı değişiklikleri öncesi durum | **1.148.968 bayt**, **201 giriş**, sürüm `0.7.2` |
| `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.3.zip` | `v0.7.3` doküman güncellemesi öncesi durum | **1.148.996 bayt**, **201 giriş**, sürüm `0.7.3`, `.env.local` dahil, hariç giriş **0** |
| `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.3-1.zip` | `v0.7.4` kapak büyütme değişiklikleri öncesi durum | **1.152.150 bayt**, **201 giriş**, sürüm `0.7.3` |
| `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.4.zip` | `v0.7.4` doküman güncellemesi öncesi durum | **1.152.119 bayt**, **201 giriş**, sürüm `0.7.4`, `.env.local` dahil, hariç giriş **0** |
| `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.4-1.zip` | `v0.7.5` sabit buton düzeltmesi öncesi durum | **1.153.692 bayt**, **201 giriş**, sürüm `0.7.4` |
| `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.5.zip` | `v0.7.5` doküman güncellemesi öncesi durum | **1.153.692 bayt**, **201 giriş**, sürüm `0.7.5`, `.env.local` dahil, hariç giriş **0** |
| `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.5-1.zip` | `v0.7.6` üst bar sabitleme değişiklikleri öncesi durum | **1.156.702 bayt**, **201 giriş**, sürüm `0.7.5` |
| `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.6.zip` | `v0.7.6` doküman güncellemesi öncesi durum | **1.156.822 bayt**, **201 giriş**, sürüm `0.7.6`, `.env.local` dahil, hariç giriş **0** |
| `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.6-1.zip` | `v0.7.7` izleme/liste özellikleri öncesi durum | **1.159.567 bayt**, **201 giriş**, sürüm `0.7.6`, `.env.local` dahil, hariç giriş **0** |
| `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.7.zip` | `v0.7.7` doküman güncellemesi öncesi durum | **1.164.088 bayt**, **202 giriş**, sürüm `0.7.7`, `.env.local` dahil, hariç giriş **0** |
| `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.7-1.zip` | `v0.7.8` mini/PiP kaldırma değişiklikleri öncesi durum | **1.168.725 bayt**, **202 giriş**, sürüm `0.7.7`, `.env.local` dahil, hariç giriş **0** |
| `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.8.zip` | `v0.7.8` doküman güncellemesi öncesi durum | **1.168.025 bayt**, **202 giriş**, sürüm `0.7.8`, `.env.local` dahil, hariç giriş **0** |
| `yedek/localstorage-temizlik-2026-11-29-v0.6.5.json` | Yerel depolama anahtar metadata kaydı | Oturum değerleri kaydedilmedi |
| `yedek/supabase-veri-2026-11-29.json` | Supabase 10 tablonun tamamı | **2.307.995 bayt** |

ZIP’lerde `.env.local` dahil; `node_modules`, `.next`, `yedek` ve `.git` hariç. Çekirdek dosyalar eksiksiz, hariç tutulması gereken dizin girişi **0**.

## 2. Test / debug izi ve temizlik sonucu

| Kontrol | Sonuç |
| --- | --- |
| `components`, `lib`, `app` içinde `console.log`, `debugger`, `TODO`, `FIXME`, `XXX` | **0** |
| `localStorage` (3100 ve 3000, son doğrulama) | **0 anahtar**; `hyo_*`, eski `hy_*`, tema ve bakım anahtarları dahil her şey temizlendi |
| `hyo_seri_duzeltme_v3` değeri | **`null`**, yeniden yazılmıyor |
| `sessionStorage` (3100 ve 3000) | **0 anahtar**, oturum da temizlendi |
| İstemci kodunda API anahtarı | **yok**; `YOUTUBE_API_KEY` yalnızca 5 sunucu rotasında (`youtube`, `kanal`, `kanal-listeleri`, `yeni`, `sureler`) `process.env` üzerinden okunuyor |
| `NEXT_PUBLIC_YOUTUBE_*` kullanımı | **0** |
| Arşive otomatik YouTube yazımı | **yok**; YouTube çekimi salt okunur |
| 3100 / 3000 başlığı | **`Hayatımız Oyun - v0.6.6`** |
| Konsol hatası | **0** |

Notlar:

- Kaynakta “örnek veri üretilmez”, “sahte kapak yok” gibi ifadeler güvenlik/güven notudur; gerçek demo verisi değildir.
- `AdminSupabaseManager.js` içindeki “Next.js sunucusunu yeniden başlatıp buradan test et.” satırı meşru bağlantı testi talimatıdır.
- `SiteApp.js` içindeki “sayfa yenilenince demo videolar geri gelmez.” satırı boş durum açıklamasıdır; uygulamada demo video üretilmez.
- Eski `v0.5.8` / `v0.6.1` başlıklı tarayıcı sekmeleri yenilenmemiş eski sekmelerdi; sunucular `v0.6.6` sunuyor.
- Kullanıcı Supabase sıfırlaması için gerçek yönetici olarak giriş yapmıştı; son temizlikte `hyo_session_v1` hem `localStorage` hem `sessionStorage` içinden de silindi. Bu anahtar test/demo verisi değildi; istenirse yeniden giriş yapılarak oluşur.

## 3. Supabase dışa aktarımı

`/api/supabase/veri` salt okunur uç noktasıyla alınan anlık görüntü: `yedek/supabase-veri-2026-11-29.json`.

| Tablo | Satır |
| --- | ---: |
| `roller` | 0 |
| `videolar` | 1319 |
| `seriler` | 35 |
| `oynatma_listeleri` | 36 |
| `yayin_takvimi` | 0 |
| `kullanicilar` | 0 |
| `guncelleme_notlari` | 0 |
| `bakim_ayarlari` | 0 |
| `aktiviteler` | 0 |
| `site_ayarlari` | 5 |

Dışa aktarma sonrası gerçek yönetici oturumuyla `/api/supabase/temizle` çağrıldı: `videolar` **1319**, `seriler` **35**, `oynatma_listeleri` **36**, `site_ayarlari` **5** olmak üzere toplam **1.395 satır** silindi. Yeniden okumada 10 tablonun tamamı **0 satır**, HTTP **200**, konsol hatası **0**. Tablo veya şema silinmedi.

Kullanıcı ardından “Sadece DROP, geri oluşturma yok” seçti. `public/sql/hayatimiz-oyun-turkce-tablolari-sil.sql` dosyası 10 Türkçe tabloyu `CASCADE` ile silmek için hazırlandı; `service_role` REST ile DDL yapamadığı için SQL Editor gerekli. Kullanıcı SQL'i kendi çalıştırdı. DROP hazırlığı sırasında bir ara doğrulamada tabloların yeniden dolu görüldüğü kaydedilmişti (1311 video, 35 seri, 36 liste, 3 site ayarı); DROP sonrası `/api/supabase/durum` HTTP **500** ve `public.roller` bulunamadı hatası döndü; 10 tablo artık yok. Dışa aktarma yedeği duruyor.

`v0.6.6` ile `public/sql/hayatimiz-oyun-turkce-tablolar.sql` bu boş duruma dönmek için güncellendi. Dosya yalnızca 10 uygulama tablosunu DROP edip boş kurar; `videolar` sezon ve YouTube alanları, `oynatma_listeleri` `kaynak`/`youtube_url` alanlarıyla genişledi. SQL çalıştırıldı; 10 tablo boş ve doğrulanmış durumda.

## 4. Şu ana kadar yapılan güncellemeler

| Sürüm | Özet |
| --- | --- |
| **v0.7.8** | Kullanıcı tercihiyle mini/PiP oynatıcı ve scroll ile otomatik mini mod **tamamen kaldırıldı**; tek iframe, konum senkronizasyonu, bitiş özeti, kapak hover önizlemesi ve gerçek toplam süre korundu. Intro/outro için gerçek veri hâlâ yok. GitHub `1598d84`, Vercel production `dpl_AkLNrFYBFVgkweiKawvyT6avC8LC` **Ready**. |
| **v0.7.7** | Mini/PiP oynatıcı, cihazlar arası konum birleştirmesi, gerçek oynatıcı bitiş özeti, doğrulanmış kapak hover önizlemesi ve YouTube `contentDetails` sürelerinden toplam süre eklendi. Mini/PiP `v0.7.8`'de kaldırıldı. Intro/outro için gerçek zaman damgası verisi yok; butonlar gizli. GitHub `4fcd0c4`, Vercel production `dpl_Hv1HdVa4WL7PNucAczaKoth6cq3e` **Ready**. |
| **v0.7.6** | Üst kategori menüsü `sticky` yerine `fixed` yapıldı; `--ust-bar-yuksekligi` ve `.appBody` üst boşluğuyla içerik barın altına alındı. Scroll boyunca bar aynı yerde, konsol hatası **0**. GitHub `44ead83`, Vercel production `dpl_9GGJpsomw7qvDYGk7fL8vBYdgm78` **Ready**. |
| **v0.7.5** | `⌘ K` butonu `.appShell` animasyonundaki transform yüzünden sayfa sonuna sabitlenmişti; animasyon opacity-only yapıldı, buton artık scroll'dan bağımsız viewport'ta sabit. Konsol hatası **0**. GitHub `36ba811`, Vercel production `dpl_CW9hKdk1qAkdFvKUZEDVFcTGoUu8` **Ready**. |
| **v0.7.4** | Kapaklar kart genişliğine yayıldı: liste **429×241**, seri banner **427×240**, küçük kapak **158×89**; 16:9 `contain` korundu, kırık/konsol hatası **0**. GitHub `8490160`, Vercel production `dpl_GqCJY4wGBMTwgrX8ZQafH1xAC1Pn` **Ready**. |
| **v0.7.3** | Seri ve liste kapakları artık **16:9** oranda, kırpma/yan boşluk **0**: banner ve liste kapakları **320×180**, küçük seri kapak **110×62**. Gerçek YouTube kaynakları ve `/api/kapak` korundu; konsol hatası **0**. GitHub `592d438`, Vercel production `dpl_63H7GXTwp4mNFNZAXDZJ9tiQySJj` **Ready**. |
| **v0.7.2** | Ölçülü seri kapakları (banner 104px / mobil 92px / küçük kapak 64px), tam liste kapakları (150px contain) ve sitede oynatma. Yeni `/api/kapak` sunucu doğrulamasıyla konsol hatası **0**. GitHub `8dc5a01`, Vercel production `dpl_7h4qa51wRHBCuhPXkUMCzLvrbgvD` **Ready**. |
| **v0.7.1** | YouTube 404 placeholder kapaklarında gerçek çözünürlük ölçümüyle fallback; özel kapaklar korunuyor. GitHub `3e6df91`, Vercel production `dpl_FAbA3mHyfo5AwUc72zXsVb8gWser` **Ready**. |
| **v0.7.0** | Seri kartlarında büyük gerçek YouTube banner'ı; yönetimde sezon seçimine göre bölüm görüntüleme/ekleme/düzenleme/silme/çıkarma. Video formu sezon bağlamını koruyor, yeni tablo/DDL/`hyo_*` anahtarı yok. GitHub `af46bfd`, Vercel production `dpl_5NBZEya8NYpSDgPxYzAtvwAT6My5` **Ready**. |
| **v0.6.9** | Profil fotoğrafı ve 13 kişisel alan `site_ayarlari` içinde `kisi:<e-posta>:<alan>` anahtarlarıyla Supabase'e eşitleniyor; girişte geri yükleme ve silmede satır silme var. Temizlik işareti sürümden bağımsız. |
| **v0.6.8** | Eski `hyo_*` yerel içerikleri açılışta bir kez temizleniyor, oturum korunuyor. Kullanıcı/rol işlemleri Supabase `roller` + `kullanicilar` tablolarına yazılıyor; `☁️ Supabase'e Yaz` düğmesi eklendi. Kurucu oturumdan listeleniyor ve Supabase'e yazılıyor. |
| **v0.6.7** | Kurucu, yerel kayıt olmasa bile oturumdan türetilen kilitli satırla “Kullanıcılar” listesinde görünüyor. Supabase ekranı yükleme sırasında “Kurulmadı” yerine “Kontrol ediliyor” diyor; sonuçta “Bağlı”, hatada “Hata”. Yeni yedek, temiz build, `v0.6.7` başlıkları. |
| **v0.6.6** | Kullanıcı DROP sonrası tabloların yeni siteye göre Türkçe kurulmasını istedi. Şema dosyası ve dönüşüm kodu sezon/YouTube alanlarıyla güncellendi; yerel depolama tamamen temizlendi. Yeni yedek, temiz build, `v0.6.6` başlıkları. SQL çalıştırıldı; 10 tablo / 0 satır, 6 politika, 6 tetikleyici, 7 indeks doğrulandı. |
| **v0.6.5** | Kullanıcı "Sadece DROP, geri oluşturma yok" seçti. DROP-only SQL dosyası hazırlandı; o anda SQL Editor oturumu olmadığı için çalıştırılmadı, tablolar hâlâ duruyordu. Kullanıcı daha sonra kendi SQL Editor'unda çalıştırdı. Yeni yedek alındı, temiz build hatasız, başlıklar `v0.6.5`. |
| **v0.6.4** | `hyo_seri_duzeltme_v3` artık yazılmıyor; eski bayrak açılışta temizleniyor. Tüm `hyo_*` anahtarları temizlendi. Supabase dışa aktarıldı ve gerçek yönetici oturumuyla 10 tablo sıfırlandı; tablolar/şema korundu. |
| **v0.6.3** | Üst barda oturumun gerçek görünen adı ve hesaba ait profil fotoğrafı avatar + isim olarak gösteriliyor. Fotoğraf yoksa başharf; oturum yoksa misafir butonları korunuyor. |
| **v0.6.2** | `🎬 Videolar` aynı arşiv sayfasını `?sort=newest` ile açıyor; varsayılan sıralama en yeni YouTube yayını, 9 seçenek korundu. Gerçek YouTube kapakları tek kaynaktan geliyor. |
| **v0.6.1** | Ana sayfa dört bloğa indirildi; yönetim sekmeleri 6 gruba toplandı, tüm rotalar korundu. |
| **v0.6.0** | YouTube kota bayrağı kullanıcının yerel tarihine göre günlük sıfırlanıyor. |
| **v0.5.9** | YouTube çekimi yalnızca `/yonetim/youtube-yeni` içinde, sunucu proxy’siyle salt okunur çalışıyor. |
| **v0.5.8** | Profilde gerçek notlardan indirme/istatistikler; `/izle` içinde sonraki bölüm kuyruğu. |
| **v0.5.7** | Açıklama taslağı, devam paneli, onay merkezi ve yerel profil fotoğrafı. |

Daha eski sürüm kayıtları `CHANGELOG.md` ve `MASTER OKU.md` içinde duruyor.

## 5. Korunan sözleşmeler (v0.7.1 doğrulandı)

- `/seriler`: **34** gerçek seri kartı, **34** büyük banner, **659** `.seasonRows .premiumLine`, kart/sezon başlıkları korundu.
- `/seriler` formu: **7** `select[name=sort]` seçeneği; `/oyun-arsivi`: **9** `select[name=sort]` seçeneği.
- `select[name=sezon-siralama]`: **3** seçenek.
- `/yonetim/seriler?seri=Astroneer&sezon=4`: seçili sezon `4`, panel başlığı gerçek 4. sezon adı, **2** video satırı, satır başına `✏️ Düzenle`, `🗑️ Sil`, `➖ Seriden Çıkar`.
- Ekleme/düzenleme formları `seriesName=Astroneer`, `sezonNo=4`, gerçek `sezonAdı` ile açıldı; silme onayı ve sezon değişimi çalıştı; konsol hatası **0**.

## 6. Korunan sözleşmeler (kısa liste)

- `select[name=sort]`: **9** seçenek
- `/seriler` formu: **7** seçenek
- `select[name=sezon-siralama]`: **3** seçenek
- `.videoCard h3`, `.videoCard .metaLine span:last-child`
- `.premiumSeriesCard h3`, `.seasonTitle b`, `.seasonRows .premiumLine`
- `Videolar`, `Oynatma Listeleri` etiketleri
- 3 YouTube takip rotası ve `ADMIN_NAV_GRUPLARI` içindeki `YouTube` grubu
- Yeni kalıcı `hyo_*` anahtarı eklenmedi; eski `hyo_seri_duzeltme_v3` bilinçli olarak kaldırıldı

## 7. Canlıya alma durumu — v0.7.1 deploy tamamlandı

1. Güncel referans `v0.7.1` build’idir; production alias bu sürümü serving ediyor.
2. Supabase satır sıfırlaması gerçek yönetici oturumuyla, dışa aktarma doğrulandıktan sonra yapıldı. Kullanıcı DROP ve ardından CREATE SQL'ini çalıştırdı; `/api/supabase/durum` HTTP **200**, 10 tablo / 0 satır doğrulandı. Canlıya alırken bu boş ve tutarlı durumu koru.
3. Canlı ortamda `YOUTUBE_API_KEY` yalnızca sunucu ortam değişkeni olarak tanımlansın.
4. Deploy kullanıcı açık onayıyla yapıldı: GitHub `hayatimizoyunyoutube/hayatimiz-oyun-v066` → `main`, Vercel production `https://hayatimiz-oyun-five.vercel.app`. Sonraki deploy'lar yine açık onay sonrası yapılsın.
5. Yeni özellikler için her değişiklikten önce yeni bir yedek alınsın ve sürüm bir artırılsın.

## 8. Kesinlikle yapılmayanlar

- Onaysız commit, push, deploy (bu turda kullanıcı onayı alındı)
- Supabase tablolarını benim DROP/CREATE etmem: SQL kullanıcı oturumunda çalıştırıldı; ben yalnızca read-only doğrulama yaptım
- Dışa aktarma sonrası onaysız silme çağrısı
- Arşive otomatik YouTube yazımı
- Yeni kalıcı `hyo_*` anahtarı ekleme
- Sahte profil, sahte kapak veya demo içerik üretme
