# Doğrulama Notları — Aşama 3 / v0.3.4

## Kontrol Edilenler

### YouTube kanalı çekimi düzeltmesi — v0.8.3 (02.12.2026)

- Sorun: **📥 YouTube Kanalını Çek** yalnızca oynatma listelerini getiriyor; videolar, tamamlanmış canlı yayınlar ve seriler gelmiyordu.
- Kök neden: `gecmisKaydet()` her çekimde videoların/listelerin tam kopyasını `hyo_degisiklik_gecmisi_v1` içine yazıyordu. Birkaç çekimde anahtar **4,4 MB**, toplam depolama **14,21 MB** oldu; `localStorage` kotası dolunca `yaz(STORAGE.videos)` başarısız oldu. Listeler videolardan önce yazıldığı için geride yalnızca listeler kaldı.
- Düzeltme: geçmiş 60 KB'den büyük alanları anlık görüntüye almıyor, 600 KB / 30 kayıtla sınırlı ve eski şişmiş kayıtlar ilk açılışta temizleniyor; `videolarıKaydet()` video + listeleri tek adımda geri alınabilir yazıyor, kota hatasında geçmişi temizleyip yeniden deniyor; `kanalÇek()` önce videoları yazıyor; büyük kişisel değerler **HTTP 413** üretmiyor.
- Canlı sonuç: **1322** video / **241** liste / **1075** canlı yayın; arşiv **1322** kart (sort **9**), `/seriler` **34** kart / **661** sezon satırı / **195** başlık (form sort **7**, `sezon-siralama` **3**), `/koleksiyonlar` **241** liste; yönetim paneli butonu Düzenleme Takibi'ne yönlendirdi; depolama **1,49 MB**, Supabase **1322/34/241**, kullanıcı **1**, rol **10**, konsol hatası **0**.
- Yedekler: `yedek/hayatimiz-oyun-yedek-2026-12-02-v0.8.2-1.zip` (**1.190.377 bayt / 203 giriş**), `yedek/supabase-veri-2026-12-02-v0.8.2-kanal-oncesi.json` (**1.184.581 bayt**). Vercel `hayatimiz-oyun-jxagnf5yn` **Ready**, canlı başlık `Hayatımız Oyun - v0.8.3`.

### Yerel + Supabase tam boşaltma — v0.8.2 (02.12.2026)

- Sorun: “Tabloları Boşalt” Supabase’i sıfırlıyor, site `localStorage`’dan okuduğu için 1352 video göstermeye devam ediyordu.
- Yeni buton: **“🧨 İçerikleri Tamamen Boşalt (Yerel + Supabase)”**. `POST /api/supabase/veri` ile videolar/listeler boş gönderilir (Supabase içeriği silinir, kullanıcılar ve ayarlar yerelden geri yazılır), ardından `hyo_videos_v1`, `hyo_oynatma_listeleri_v1` ve `hyo_duzenleme_takibi_v1` temizlenip React state’i sıfırlanır.
- “🔄 Sıfırla ve Yeniden Getir” için `kanalListeleriniÇek()` eklendi: arşivde liste yoksa kanalın gerçek YouTube listeleri sayfalanarak çekilir; testte **241** liste döndü, videoların seri türetimi **26** seri üretti.
- Canlı sonuç (boşaltma): `videolar 0`, `seriler 0`, `oynatma_listeleri 0`, `kullanicilar 1`, `roller 10`, `site_ayarlari 3`, `bakim_ayarlari 1`; arşiv **0** `.videoCard h3`, `/seriler` **0** kart, `/koleksiyonlar` **0**, arşiv sort **9**, seri formu sort **7**, konsol hatası **0**.
- Vercel `hayatimiz-oyun-8e9smoc4c` **Ready**, canlı başlık `Hayatımız Oyun - v0.8.2`. Yedekler: `yedek/hayatimiz-oyun-yedek-2026-12-02-v0.8.1-1.zip` (**1.187.431 bayt / 203 giriş**), `yedek/hayatimiz-oyun-yedek-2026-12-02-v0.8.2.zip` (**1.188.584 bayt / 203 giriş**), `yedek/supabase-veri-2026-12-02-v0.8.2.json` (**551 bayt**).

### İçerikleri sıfırla ve yeniden getir — v0.8.1 (02.12.2026)

- Yedekler doğrulandı: `yedek/hayatimiz-oyun-yedek-2026-12-02-v0.8.1.zip` (**1.184.627 bayt**, **203 giriş**, `0.8.1`), `.env.local` dahil, hariç giriş **0**, çekirdek dosyalar (yeni `app/api/supabase/yenile/route.js`, `lib/youtubeIceAktarma.js`, `AdminSupabaseManager.js`) ZIP içinde; `yedek/supabase-veri-2026-12-02-v0.8.1.json` (**2.511.744 bayt**).
- `GET /api/supabase/yenile` (yönetim oturumu): **200**, `{ ok:true, kanalId:'UCkzOmlfOsJDvOjAStzjy1pg', kanalVideo:1352, mevcutVideo:1319, mevcutSeri:34, mevcutListe:240 }`.
- `POST /api/supabase/yenile`: **200**, ~20 sn; **1319** video / **34** seri / **240** liste silindi, **1352** video / **34** seri / **240** liste yazıldı. Hiç video gelirse silme yapılmaz; yazma hatasında geri yükleme yolu mevcut.
- Yeniden yazma sonrası `GET /api/supabase/veri`: **1352** video, **240** liste; yedek dökümüyle `youtube_id` bazında `seriesName` farkı **0**; Easter Egg kaydı `A Way Out` / `seriElle true` / `sezonNo 0`; `A Way Out` **11**, `It Takes Two` **9** video.
- `/api/supabase/durum`: `roller 10`, `videolar 1352`, `seriler 34`, `oynatma_listeleri 240`, `kullanicilar 1`, `site_ayarlari 7`, diğerleri `0`.
- Canlı site: arşivde **1352** `.videoCard h3` ve **1352** `.videoCard .metaLine span:last-child`, arşiv `select[name=sort]` **9**; `/seriler` **34** `.premiumSeriesCard`, **667** `.seasonRows .premiumLine`, **199** `.seasonTitle b`, form `select[name=sort]` **7**, `select[name=sezon-siralama]` **34×3**, `select[name=bolum-siralama]` **34**; `Videolar` / `Oynatma Listeleri` metinleri mevcut; buton `/yonetim/supabase` içinde görünür ve uyarı metni var; konsol hatası **0**.
- Vercel production deploy `hayatimiz-oyun-5e090d3d6` **Ready**; canlı başlık `Hayatımız Oyun - v0.8.1`, `GET /api/supabase/yenile` önizlemesi `1352 / 1352 / 34 / 240`. GitHub `502d2df`, yerel ve `origin/main` SHA eşleşiyor.

### YouTube otomatik içe aktarma — v0.8.0 (30.11.2026)

- Yedek doğrulandı: `yedek/hayatimiz-oyun-yedek-2026-11-30-v0.7.9-1.zip` (**1.175.248 bayt**, **202 giriş**, `0.7.9`); `.env.local` dahil, hariç giriş **0**, çekirdek **5/5**.
- `npm run test:surum` → `v0.8.0`; `npm run build` hatasız (Next.js 16.4.6, **40** statik sayfa, **12** API rotası + `/api/youtube/otomatik`). Vercel production deploy **Ready** (b4uti6vnu), canlı başlık `Hayatımız Oyun - v0.8.0`.
- Endpoint testi (doğrudan canlı origin): `GET /api/youtube/otomatik` → **200**, `{ ok:true, eklenen:0, atlanan:50, toplamKontrol:50 }`. Yeni video eklenmedi (hepsi kayıtlı), mevcut kayıtlara dokunulmadı.
- Supabase sayaçları değişmedi: `roller 10`, `videolar 1319`, `seriler 34`, `oynatma_listeleri 240`, `kullanicilar 1`, `site_ayarlari 7`, diğerleri `0`.
- `vercel.json` cron: `/api/youtube/otomatik` günlük `0 3 * * *` (03:00 UTC). `CRON_SECRET` tanımlı değilse endpoint açıktır (dev/test); production'da secret tanımlanması önerilir.
- Easter Egg “Odası” düzeltmesi: `İt Takes Two'tan A Way Out Easter Egg Odası` artık ayrı bir sezon/oda oluşturmaz, `seriesName` (A Way Out) sezonuna bağlanır.

### Sezon / bölüm sıralama ayrımı — v0.7.9 (30.11.2026)

- Yedekler doğrulandı: kod öncesi `yedek/hayatimiz-oyun-yedek-2026-11-30-v0.7.8.zip` (**1.170.916 bayt**, **202 giriş**, `0.7.8`), doküman öncesi `yedek/hayatimiz-oyun-yedek-2026-11-30-v0.7.9.zip` (**1.171.970 bayt**, **202 giriş**, `0.7.9`); `.env.local` dahil, `node_modules` / `.next` / `yedek` / `.git` hariç giriş **0**, çekirdek dosyalar **5/5**.
- `npm run test:surum` → `v0.7.9`; `npm run build` hatasız (Next.js 16.4.6, **40** statik sayfa, **12** API rotası). GitHub kod commit `444c490`.
- Kaynak kontrolü: `bölümleriSırala(videolar, mod)` varsayılan `kayıt`, tarih modu `releaseDate || youtubePublishedAt`, eksik tarih `9999-12-31`; `videoTarihi()` ve `sezonlarıSırala()` davranışı değişmedi. `sırala('tarih')` çağrısı **0**; sezon güncelleme artık `sıralı` üzerinden `order` yazıyor, bölüm güncelleme yalnızca `hedefIndis` grubunu sıralıyor.
- Canlı doğrulama (doğrudan `https://hayatimiz-oyun-five.vercel.app`): deploy tamamlandıktan sonra `9/7/3` seçenekler, **34/659/194**, yeni `select[name=bolum-siralama]` **34** kartta **3**'er seçenek, korunan seçiciler/etiketler ve konsol hatası **0** ölçülecek. `güncelle` sonrası yalnızca seçili sezonun sırasının değiştiği kontrol edilecek.

### Mini/PiP kaldırma — v0.7.8 (29.11.2026)

- Doğrulama doğrudan canlı origin `https://hayatimiz-oyun-five.vercel.app` üzerinde yapıldı; yerel sunucu kullanılmadı. Kullanıcı `3` ve `7` numaralı özellikleri beğenmediği için mini/PiP tamamen kaldırıldı; aşağıdaki ölçümler yeni build içindir.
- Yedekler: kod değişikliği öncesi `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.7-1.zip` (**1.168.725 bayt**, **202 giriş**, sürüm `0.7.7`); doküman değişikliği öncesi `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.8.zip` (**1.168.025 bayt**, **202 giriş**, sürüm `0.7.8`). İkisinde de `.env.local` dahil, `node_modules` / `.next` / `yedek` / `.git` hariç giriş **0**, çekirdek dosyalar tam.
- Değişiklik: `components/site/SiteApp.js` ve `app/globals.css`; sürüm `package.json` içinde `0.7.8`. `npm run test:surum` → `v0.7.8`; `npm run build` hatasız (Next.js 16.4.6, **40** statik sayfa, **12** API rotası). Kod kaynağında `miniOynatici`, `pipOynatici`, `playerSentinel`, `playerYerTutucu`, `picture-in-picture`, `Mini (PiP)` aramaları **0** eşleşme.
- Canlı `/izle?id=yt-mx173yfd-ay2cx`: başlık `Hayatımız Oyun - v0.7.8`, `.playerPanel iframe` **1**, `allow="accelerometer; autoplay; clipboard-write; encrypted-media"` (picture-in-picture **yok**). `Mini (PiP)` / `Büyük Oynatıcıya dön` butonu **0**, `.playerSentinel` **0**, `.playerYerTutucu` **0**, `.watchLayout.miniOynatici` **false**, panel `position: static`. Hız butonu **5**, altyazı seçicisi **1**, jenerik/bitiş atla butonu **0** (gerçek veri yok). `scrollY=1091` sonrasında mini **false**, panel `x=26, y=-437, 699×450`, iframe **1**, konsol hatası **0**.
- Kalan özellikler ve korunan sözleşmeler: `/koleksiyonlar` **240** kart / **240** kapak / **239** `.listeSure` satırı (ilk örnek **2 sa 34 dk (1/1)**); `/seriler` **34** kart / **34** başlık / **659** sezon satırı / **194** başlık, form **7**, sezon sıralaması **3**; `/oyun-arsivi?sort=newest` `select[name=sort]` **9**, **1319** video kartı / başlık / `metaLine span:last-child`. `Videolar` / `Oynatma Listeleri` etiketleri, korunan seçiciler ve konsol hatası **0** doğrulandı. `6`, `12`, `25`, `26` kodda korundu; `10` için gerçek zaman damgası verisi hâlâ yok.
- GitHub `1598d84`, Vercel production `dpl_AkLNrFYBFVgkweiKawvyT6avC8LC` **Ready**, alias `https://hayatimiz-oyun-five.vercel.app`. Not: Aşağıdaki `v0.7.7` kaydı tarihseldir; mini/PiP ölçümleri `v0.7.8`'de geçersizdir.

### İzleme ve oynatma listesi özellikleri — v0.7.7 (29.11.2026, mini/PiP daha sonra kaldırıldı)

- Doğrulama doğrudan canlı origin `https://hayatimiz-oyun-five.vercel.app` üzerinde yapıldı; yerel sunucu kullanılmadı. Gerçek Supabase verisi tarayıcı oturumuna geçici olarak yüklendi (`1319` video, `240` liste), iş sonunda anahtarlar temizlendi.
- Yedekler: kod değişikliği öncesi `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.6-1.zip` (**1.159.567 bayt**, **201 giriş**, sürüm `0.7.6`); doküman değişikliği öncesi `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.7.zip` (**1.164.088 bayt**, **202 giriş**, sürüm `0.7.7`). İkisinde de `.env.local` dahil, `node_modules` / `.next` / `yedek` / `.git` hariç giriş **0**.
- Değişiklik: `components/site/SiteApp.js`, `components/site/PlaylistCard.js`, `app/globals.css` ve yeni `app/api/youtube/sureler/route.js`. `npm run test:surum` → `v0.7.7`; `npm run build` hatasız (Next.js 16.4.6, **40** statik sayfa, **12** API rotası — yeni süre rotası dahil).
- Canlı `/koleksiyonlar`: başlık `Hayatımız Oyun - v0.7.7`, **240** kart, **240** kapak, **239** `.listeSure` satırı. Örnek gerçek toplam süreler: **2 sa 34 dk (1/1)**, **9 sa 21 dk (5/5)**, **16 sa 45 dk (6/6)**. `/api/youtube/sureler?ids=...` HTTP **200**, örnek yanıt `QK5mWU3qZpc: 5976 sn`, `kZpUoILRPsQ: 9276 sn`; kaynak `YouTube`, anahtar yanıtta yok. Hover için React `onMouseEnter` çağrıldığında `.playlistOnizleme` **1** oldu ve `src` değeri taban kapakla birebir aynı gerçek URL (`https://i.ytimg.com/vi/kZpUoILRPsQ/maxresdefault.jpg`) olarak ölçüldü.
- Canlı `/izle?id=yt-mx173yfd-ay2cx`: `.playerPanel iframe` sayısı **1**, `allow` içinde `picture-in-picture` korundu. `🪟 Mini (PiP)` butonuyla `.watchLayout.miniOynatici` **true**, `aria-pressed=true`, panel `position: fixed` ve **420×287**, iframe üzerindeki işaret korundu (aynı DOM düğümü, yeni iframe yok), yer tutucu `display: block`. Buton kapatılıp `scrollY=978`'e gidilince `.playerSentinel` tabanı **-324px** ve otomatik mini **true** oldu.
- Gerçek oynatıcı olayları: iframe'e `listening` + `addEventListener(onStateChange)` + `mute` + `playVideo` komutları gönderildi; YouTube origin'inden gerçek `infoDelivery` mesajları geldi, `duration=9276.021 sn`, `currentTime` ilerledi. `seekTo(9270,true)` sonrası durum `1 → 0` geçişinde `.izlemeOzeti` açıldı: **Bu oturum 00:16**, **Son oynatma konumu 02:34:36**, **Kayıtlı not 0**. `hyo_izleme_konumu_v1` kaydı **1** video, **9275** saniye ve ISO tarih içerdi. Konsol hatası **0**.
- **Yapılamayan özellik (10)**: Supabase `site_ayarlari` içinde `video_notlari` alanı bulunan kişisel satır **0**; örneklenen 15 gerçek videonun YouTube açıklamasında `intro/outro/jenerik` chapter zaman damgası **0** bulundu. Bu nedenle atla butonları DOM'da görünmüyor; sabit `0–30 sn` gibi uydurma sınır eklenmedi. Kod yolu hazır olduğu için gerçek not/chapter verisi oluştuğunda butonlar otomatik görünecek.
- Korunan sözleşmeler: `/oyun-arsivi?sort=newest` `select[name=sort]` **9**, `/seriler` formu **7**, `select[name=sezon-siralama]` **3**, `.videoCard h3` / `.metaLine span:last-child` **1319**, `.premiumSeriesCard h3` **34**, `.seasonTitle b` **194**, `.seasonRows .premiumLine` **659**, `Videolar` / `Oynatma Listeleri` etiketleri, üst bar `x=14, y=14`, `position: fixed`, `.appBody` üst boşluğu **170px**, konsol hatası **0**. Supabase sayaçları **10 rol / 1319 video / 34 seri / 240 liste / 1 kullanıcı / 7 site ayarı / diğer 4 tablo 0** korundu. Yeni kalıcı `hyo_*` anahtarı, tablo veya DDL eklenmedi. Cihazlar arası konum birleştirmesi kodda ve canlıda; ikinci cihaz/oturum gerektirdiği için uçtan uca ikinci cihaz testi yapılmadı.
- GitHub `4fcd0c4`, Vercel production `dpl_Hv1HdVa4WL7PNucAczaKoth6cq3e` **Ready**, alias `https://hayatimiz-oyun-five.vercel.app`.

### Üst kategori menüsünü viewport'a sabitle — v0.7.6 (29.11.2026)

- Kullanıcı şikâyetini netleştirdi: sorun `⌘ K` değil, **üst kategori menüsü** ve istenen davranış üst barın yapışmasıydı. Doğrulama doğrudan canlı origin'de yapıldı; yerel sunucu kullanılmadı.
- Değişiklik öncesi canlı inceleme: `.topbar` `position: sticky; top: 14px`, `margin: 14px 26px 0`, yarı saydam cam görünümündeydi. DOM'da teknik olarak aynı yerde ölçülse de üstteki 14px boşluk ve arkadan geçen içerik, kaydırma sırasında barın sonradan gelmesine yol açıyordu. `.appBody` üst boşluğu yoktu.
- Yedekler: kod değişikliği öncesi `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.5-1.zip` (**1.156.702 bayt**, **201 giriş**, sürüm `0.7.5`); kod sonrası doküman öncesi `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.6.zip` (**1.156.822 bayt**, **201 giriş**, sürüm `0.7.6`). İkisinde de `.env.local` dahil, `node_modules` / `.next` / `yedek` / `.git` hariç giriş **0**, çekirdek dosyalar tam.
- Değişiklik: `app/globals.css` içinde `.topbar` `position: fixed; top: 14px; left/right: 26px` yapıldı (dar ekranlarda 14px), `margin` kaldırıldı. `:root { --ust-bar-yuksekligi: 150px }`, `≤860px` kırılımında **116px**; `.appBody { padding-top: calc(var(--ust-bar-yuksekligi) + 20px) }` içeriği barın altına aldı. `.seriesSortPanel` sticky üst değeri de değişkene bağlandı. `npm run test:surum` → `v0.7.6`; `npm run build` hatasız (Next.js 16.4.6, **40** statik sayfa, **11** API rotası).
- Canlı doğrulama (doğrudan `https://hayatimiz-oyun-five.vercel.app`, **1000×700** viewport, gerçek **34** seri kartı): başlık `Hayatımız Oyun - v0.7.6`. `scrollY=0`, `1200`, `6000` ve en alt **17536** için üst bar aynı yerde: **x=14, y=14, 963×134**, `position: fixed`, `.appBody` üst boşluğu **170px**. Konsol hatası **0**.
- Korunan sözleşmeler: `/oyun-arsivi` `select[name=sort]` **9**, `/seriler` formu **7**, `select[name=sezon-siralama]` **3**, `.videoCard h3`, `.videoCard .metaLine span:last-child`, `.premiumSeriesCard h3`, `.seasonTitle b`, `.seasonRows .premiumLine`, `Videolar` / `Oynatma Listeleri`. Kategori menüsü, kapak ölçüleri, `/api/kapak`, sitede izleme akışı ve Supabase sayaçları değişmedi. Yeni kalıcı `hyo_*` anahtarı, tablo/DDL veya Supabase yazımı yok.
- GitHub `44ead83`, Vercel production `dpl_9GGJpsomw7qvDYGk7fL8vBYdgm78` **Ready**, alias `https://hayatimiz-oyun-five.vercel.app`.

### Global arama butonunu viewport'a sabitle — v0.7.5 (29.11.2026)

- Kullanıcı şikâyeti: “şu üst buton aşağı kaydırınca geliyor sabit kalsın.” Doğrulama doğrudan canlı origin'de yapıldı; yerel sunucu kullanılmadı. Ekran görüntüsü bu ortamda okunamadı; canlı DOM ve computed stiller kullanıldı.
- Değişiklik öncesi canlı inceleme: `/seriler` sayfa yüksekliği yaklaşık **18.200px**, `.komutAcici` (`⌘ K`) `position: fixed`, `bottom: 18px` olmasına rağmen `scrollY=0` için `y≈18145`, `scrollY=1200` için `y≈16959` ölçüldü. Zincir incelemesinde `.appShell` computed `transform: matrix(1, 0, 0, 1, 0, 0)` göründü; kaynak `@keyframes giriş` `translateY(6px) → transform: none` uyguluyordu. Yani `fixed` konumlandırma sayfa kabına göre hesaplanıyordu.
- Yedekler: kod değişikliği öncesi `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.4-1.zip` (**1.153.692 bayt**, **201 giriş**, sürüm `0.7.4`); kod sonrası doküman öncesi `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.5.zip` (**1.153.692 bayt**, **201 giriş**, sürüm `0.7.5`). İkisinde de `.env.local` dahil, `node_modules` / `.next` / `yedek` / `.git` hariç giriş **0**, çekirdek dosyalar tam.
- Değişiklik: `app/globals.css` içinde `@keyframes giriş` yalnızca `opacity: 0 → 1` olacak şekilde düzenlendi; transform katmanı kaldırıldı. `npm run test:surum` → `v0.7.5`; `npm run build` hatasız (Next.js 16.4.6, **40** statik sayfa, **11** API rotası). Değişen kaynak dosyalar `app/globals.css` ve `package.json`.
- Canlı doğrulama (doğrudan `https://hayatimiz-oyun-five.vercel.app`, **1000×700** viewport): başlık `Hayatımız Oyun - v0.7.5`. `scrollY=0` için buton **x=922, y=646, 51×37**, `position: fixed`, `bottom: 18px`, `.appShell` transform `none`; `scrollY=1200` için aynı değerler. Gerçek veri yüklü uzun `/seriler` sayfasında **34** seri kartı varken de `x=922, y=646`, transform `none`. Konsol hatası **0**.
- Korunan sözleşmeler: `/oyun-arsivi` `select[name=sort]` **9**, `/seriler` formu **7**, `select[name=sezon-siralama]` **3**, `.videoCard h3`, `.videoCard .metaLine span:last-child`, `.premiumSeriesCard h3`, `.seasonTitle b`, `.seasonRows .premiumLine`, `Videolar` / `Oynatma Listeleri`. `TopBar` sticky görünümü, kapak ölçüleri, `/api/kapak`, sitede izleme akışı ve Supabase sayaçları değişmedi. Yeni kalıcı `hyo_*` anahtarı, tablo/DDL veya Supabase yazımı yok.
- GitHub `36ba811`, Vercel production `dpl_CW9hKdk1qAkdFvKUZEDVFcTGoUu8` **Ready**, alias `https://hayatimiz-oyun-five.vercel.app`.

### Kapakları kart genişliğinde büyüt — v0.7.4 (29.11.2026)

- Kullanıcı şikâyeti: “şimdi de kapaklar küçük oldu.” Doğrulama yine doğrudan canlı origin'de yapıldı; yerel sunucu kullanılmadı.
- Değişiklik öncesi canlı ölçüm: `/koleksiyonlar` kart genişliği **461px**, padding **15px**, iç genişlik **429px**, kapak kutusu **320×180**; `/seriler` kart genişliği **461px**, padding **16px**, iç genişlik **427px**, banner **320×180**, küçük kapak **112×63**. Yani 16:9 oran doğruydu ama kapak kartı doldurmuyordu.
- Yedekler: kod değişikliği öncesi `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.3-1.zip` (**1.152.150 bayt**, **201 giriş**, sürüm `0.7.3`); kod sonrası doküman öncesi `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.4.zip` (**1.152.119 bayt**, **201 giriş**, sürüm `0.7.4`). İkisinde de `.env.local` dahil, `node_modules` / `.next` / `yedek` / `.git` hariç giriş **0**, çekirdek dosyalar tam.
- `npm run test:surum` → `v0.7.4`; `npm run build` hatasız (Next.js 16.4.6, **40** statik sayfa, **11** API rotası). Değişen kaynak dosyalar `app/globals.css` ve `package.json`.
- Canlı doğrulama (doğrudan `https://hayatimiz-oyun-five.vercel.app`, gerçek Supabase verisi geçici olarak localStorage'a yüklendi, sonra anahtarlar silindi): başlık `Hayatımız Oyun - v0.7.4`. `/koleksiyonlar`: **240** kart, **240** kapak, kutu **429×241**, oran **1.7801**, `object-fit: contain`, yan boşluk **1px**, kırık **0**, natural **1280×720**. `/seriler`: **34** kart, banner kutusu **427×240**, img **425×238**, oran **1.7857**, `object-fit: contain`, küçük kapak **158×89**, oran **1.7753**, `object-fit: contain`, kırık **0**, **659** sezon satırı, **194** başlık, form **7**, sezon sıralaması **3**.
- Korunan sözleşmeler: `/oyun-arsivi` `select[name=sort]` **9**, `/seriler` formu **7**, `select[name=sezon-siralama]` **3**, `.videoCard h3`, `.videoCard .metaLine span:last-child`, `.premiumSeriesCard h3`, `.seasonTitle b`, `.seasonRows .premiumLine`, `Videolar` / `Oynatma Listeleri`. Gerçek kapak kaynakları, `/api/kapak`, sitede izleme akışı ve Supabase sayaçları değişmedi. Yeni kalıcı `hyo_*` anahtarı, tablo/DDL veya Supabase yazımı yok; konsol hatası **0**.
- GitHub `8490160`, Vercel production `dpl_GqCJY4wGBMTwgrX8ZQafH1xAC1Pn` **Ready**, alias `https://hayatimiz-oyun-five.vercel.app`.

### Kapakları 16:9 oranda kırpma/boşluksuz göster — v0.7.3 (29.11.2026)

- Kullanıcı şikâyeti: “Seriler oynatma listeleri kapaklar berbat tam belli olmuyor youtubedan çektiği için.” Eklenen ekran görüntüleri bu ortamda okunamadı; doğrulama doğrudan canlı origin'in DOM ve hesaplanmış stilleriyle yapıldı (yerel sunucu kullanılmadı).
- Değişiklik öncesi canlı ölçüm: `/seriler` `.premiumSeriesBanner` kutusu **429×102**, içindeki img **429×102** ama natural **1280×720**, `object-fit: cover`, tam görsel yüksekliği **241px** → **139px** dikey kırpma. `/koleksiyonlar` `.playlistKapak` kutusu **429×150**, `object-fit: contain`, natural **1280×720**, görünen genişlik **267px** → **81px** yan boşluk.
- Yedekler: kod değişikliği öncesi `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.2-1.zip` (**1.148.968 bayt**, **201 giriş**, sürüm `0.7.2`); kod sonrası doküman öncesi `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.3.zip` (**1.148.996 bayt**, **201 giriş**, sürüm `0.7.3`). İkisinde de `.env.local` dahil, `node_modules` / `.next` / `yedek` / `.git` hariç giriş **0**, çekirdek dosyalar tam.
- `npm run test:surum` → `v0.7.3`; `npm run build` hatasız (Next.js 16.4.6, **40** statik sayfa, **11** API rotası). Değişen tek kaynak dosya `app/globals.css`; `package.json` sürümü `0.7.3`.
- Canlı doğrulama (doğrudan `https://hayatimiz-oyun-five.vercel.app`, gerçek Supabase verisi localStorage'a geçici olarak yüklendi, sonra anahtarlar silindi): başlık `Hayatımız Oyun - v0.7.3`. `/koleksiyonlar`: **240** kart, **240** kapak, kutu **320×180**, oran **1.7778**, `object-fit: contain`, yan boşluk **0**, kırık **0**, natural örnekler **1280×720**. `/seriler`: **34** kart, banner kutusu **320×180**, img **318×178**, oran **1.7865**, `object-fit: contain`, kırık **0**; küçük kapak **110×62**, oran **1.7742**, `object-fit: contain`; **659** sezon satırı, **194** başlık, form **7**, sezon sıralaması **3**.
- Korunan sözleşmeler: `/oyun-arsivi` `select[name=sort]` **9**, `/seriler` formu **7**, `select[name=sezon-siralama]` **3**, `.videoCard h3`, `.videoCard .metaLine span:last-child`, `.premiumSeriesCard h3`, `.seasonTitle b`, `.seasonRows .premiumLine`, `Videolar` / `Oynatma Listeleri`. Gerçek kapak kaynakları, `/api/kapak`, sitede izleme akışı ve Supabase sayaçları değişmedi. Yeni kalıcı `hyo_*` anahtarı, tablo/DDL veya Supabase yazımı yok; konsol hatası **0**.
- GitHub `592d438`, Vercel production `dpl_63H7GXTwp4mNFNZAXDZJ9tiQySJj` **Ready**, alias `https://hayatimiz-oyun-five.vercel.app`.

### Ölçülü seri kapakları, tam liste kapakları ve sitede oynatma — v0.7.2 (29.11.2026)

- Kullanıcı şikâyeti: seri kapakları çok büyük, liste kapakları tam/net görünmüyor ve listeler sitede izlenemiyor. Değişiklik öncesi yedekler: `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.1-1.zip` (**1.142.154 bayt**, **200 giriş**, sürüm `0.7.1`), kod sonrası doküman öncesi `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.2.zip` (**1.143.966 bayt**, **201 giriş**, sürüm `0.7.2`); `.env.local` dahil, `node_modules`/`.next`/`yedek`/`.git` hariç giriş **0**, çekirdek dosyalar ve `/api/kapak/route.js` mevcut.
- `npm run test:surum` → `v0.7.2`; `npm run build` hatasız (Next.js 16.4.6, **40 statik sayfa**, **11 API rotası** — yeni `/api/kapak` dahil).
- 404 kaynağı canlı ağ kayıtlarında bulundu: `https://i.ytimg.com/vi/QK5mWU3qZpc/maxresdefault.jpg` HTTP **404**; aynı kimlikte `hqdefault` HTTP **200**, `kZpUoILRPsQ` için `maxresdefault` HTTP **200**. `/api/kapak?ids=kZpUoILRPsQ,QK5mWU3qZpc` canlıda HTTP **200** döndü: ilki `maxresdefault.jpg`, ikincisi `sddefault.jpg`. Böylece tarayıcı placeholder isteği yapmadı.
- Canlı tarayıcı (doğrudan `https://hayatimiz-oyun-five.vercel.app`, gerçek Supabase verisiyle): `/seriler` başlık `Hayatımız Oyun - v0.7.2`, **34** `.premiumSeriesCard`, banner kutusu **459×104**, küçük kapak **62×62**, **34/34** banner yüklendi, kırık **0**, tümü `maxresdefault.jpg`, **659** sezon satırı, **194** sezon başlığı, form **7**, sezon sıralaması **3**, konsol hatası **0**.
- Canlı `/koleksiyonlar`: **240** kart, **240** kapak, kırık **0**, natural örnekler **1280×720**, kutu **457×150**, kalite `maxresdefault.jpg` + `sddefault.jpg`. İlk kart bağlantısı `/izle?liste=PLI6GjW4j9AkA&id=yt-mx173yfd-ay2cx`, etiket `▶️ Sitede İzle`, ikincil bağlantı `https://www.youtube.com/playlist?list=PLI6GjW4j9AkA`, konsol hatası **0**.
- Canlı sitede oynatma: ilk liste `Ready Or Not Dark Waters DLC` iframe `https://www.youtube.com/embed/kZpUoILRPsQ?enablejsapi=1&cc_load_policy=0`, sidebar **1** satır; çok bölümlü `Spider-Man 3` listesi **5** satır ve `Sonraki` akışıyla açıldı, konsol hatası **0**.
- Korunan sözleşmeler: `/oyun-arsivi` `select[name=sort]` **9**, `/seriler` formu **7**, `select[name=sezon-siralama]` **3**, `.videoCard h3`, `.videoCard .metaLine span:last-child`, `.premiumSeriesCard h3`, `.seasonTitle b`, `.seasonRows .premiumLine`, `Videolar` / `Oynatma Listeleri`. Yeni kalıcı `hyo_*` anahtarı, tablo/DDL veya Supabase yazımı yok; sayaçlar **10 rol / 1319 video / 34 seri / 240 liste / 1 kullanıcı / 7 site ayarı / diğer 4 tablo 0**. Test için yazılan yerel anahtarlar canlı origin'den temizlendi.
- GitHub `8dc5a01`, Vercel production `dpl_7h4qa51wRHBCuhPXkUMCzLvrbgvD` **Ready**; `/`, `/seriler`, `/koleksiyonlar`, `/oyun-arsivi?sort=newest`, `/api/supabase/durum`, `/api/kapak` HTTP **200**.

### Büyük seri kapakları ve sezon derinliği — v0.7.0 (29.11.2026)

- Yedek: `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.0.zip`; **1.134.576 bayt**, **200 giriş**, hariç giriş **0**, `.env.local` dahil, sürüm `0.7.0`.
- `npm run test:surum` → `v0.7.0`; `npm run build` hatasız (Next.js 16.4.6, 40 statik sayfa, 10 API rotası).
- `/seriler` (localhost:3207, gerçek Supabase verisi localStorage'a yüklendi): **34** `.premiumSeriesCard`, hepsinde `h3`, **34** büyük `.premiumSeriesBanner img`, hepsi `maxresdefault.jpg` ve yüklendi (`naturalWidth > 0`), kırık banner/küçük kapak **0**, **659** `.seasonRows .premiumLine`, **194** `.seasonTitle b`, `select[name=sezon-siralama]` seçenekleri **3**, form `select[name=sort]` seçenekleri **7**, konsol hatası **0**.
- `/oyun-arsivi?sort=newest`: `select[name=sort]` **9** seçenek, etiketler korundu, konsol hatası **0**.
- `/yonetim/seriler?seri=Astroneer&sezon=4`: seçili sezon `4`, panel başlığı `🎞️ 4. Sezon · Astroneer - BalKabağı Otomasyonu Yaptık - Türkçe Altyazılı - @X3pos Coop Oynuyoruz (2 video)`, **2** satır; her satırda `✏️ Düzenle`, `🗑️ Sil`, `➖ Seriden Çıkar`; önizleme **2**, konsol hatası **0**.
- Sezon panelindeki `➕ Bu Sezona Bölüm Ekle` bağlantısı `/yonetim/oyun-ekle?seri=Astroneer&sezonNo=4&sezon=...&donus=seriler`; formda `seriesName=Astroneer`, `sezonNo=4`, `sezonAdı` gerçek sezon adı. Satır `✏️ Düzenle` bağlantısı aynı bağlamla `/yonetim/oyun-duzenle?...`; formda `sezonNo=4` (kayıtlı ham değer `0` olsa bile) ve gerçek `sezonAdı`, konsol hatası **0**.
- `🗑️ Sil` düğmesi gerçek onay penceresi açtı (`kalıcı olarak silmek istediğine emin misin`); iptal edildiğinde satır ve video sayısı değişmedi. Sezon seçicisi `5` yapıldığında panel başlığı `🎞️ 5. Sezon · Astroneer - Kalan Görevler (5 video)`, satır/önizleme **5**, konsol hatası **0**.
- Not: Gerçek Supabase'e yazan ekleme/silme/kaydetme uçları bu turda tetiklenmedi; UI akışı, bağlam taşıma ve yerel yazım zinciri doğrulandı.
- Canlı doğrulama (29.11.2026): GitHub `af46bfd`, Vercel production `dpl_5NBZEya8NYpSDgPxYzAtvwAT6My5` **Ready**, alias `https://hayatimiz-oyun-five.vercel.app`. `/`, `/seriler`, `/oyun-arsivi?sort=newest`, `/api/supabase/durum` HTTP **200**; başlık `Hayatımız Oyun - v0.7.0`. Canlı tarayıcıda gerçek veriyle **34** kart, **34** banner (kırık **0**), **659** sezon satırı, **194** `.seasonTitle b`, **3** sezon sıralaması, **7** seri formu / **9** arşiv sıralaması, konsol hatası **0**. `/yonetim/seriler?seri=Astroneer&sezon=4`: seçili sezon `4`, 2 satır, üç aksiyon, 2 önizleme, doğru panel başlığı, konsol hatası **0**. Supabase: `roller 10`, `videolar 1319`, `seriler 34`, `oynatma_listeleri 240`, `kullanicilar 1`, `site_ayarlari 7`, diğer 4 tablo `0`. Test için yazılan yerel anahtarlar canlı origin'den temizlendi (`null`).

### YouTube 404 placeholder fallback — v0.7.1 (29.11.2026)

- Yedek: `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.7.1.zip`; **1.140.081 bayt**, **200 giriş**, hariç giriş **0**, `.env.local` dahil, sürüm `0.7.1`.
- Sorun: YouTube bazı kimliklerde `maxresdefault` ve `sddefault` için HTTP 404 döndürür ama gövdeyle 120×90 JPEG gelir; tarayıcı `load` olayı üretir, bu yüzden `onError` tetiklenmez.
- Düzeltme: `SeriesPanel` adayları `Image()` ile yükleyip `naturalWidth` ölçüyor; YouTube kaynağında 200 px altındaki aday başarısız sayılıp sıradaki adaya geçiliyor, özel kapak olduğu gibi korunuyor.
- Gerçek kayıt testi: `oHg5SJYRHA0` (Rick Astley — Never Gonna Give You Up). HTTP: `maxres=404`, `sd=404`, `hq=200`; tarayıcı ölçümleri **120×90 → 120×90 → 480×360**, son banner `.../hqdefault.jpg`. Bu sentetik senaryoda iki 404 kaynak hatası beklenendir; normal veride görünmez.
- Normal veri (localhost:3212): **34** kart, **34/34** banner `maxresdefault` ve yüklendi, kırık **0**, **659** sezon satırı, sezon sıralaması **3**, seri formu **7**, `/yonetim/seriler?seri=Astroneer&sezon=4` **2** satır, konsol hatası **0**.
- `npm run test:surum` → `v0.7.1`; `npm run build` hatasız (40 statik sayfa).
- Canlı: GitHub `3e6df91`, Vercel production `dpl_FAbA3mHyfo5AwUc72zXsVb8gWser` **Ready**, alias `https://hayatimiz-oyun-five.vercel.app`; `/`, `/seriler`, `/oyun-arsivi?sort=newest`, `/api/supabase/durum` HTTP **200**, başlık `Hayatımız Oyun - v0.7.1`, 34 kart / 34 banner / 659 satır, konsol hatası **0**. Supabase sayaçları: **10 rol / 1319 video / 34 seri / 240 liste / 1 kullanıcı / 7 site ayarı**, diğer 4 tablo **0**. Test anahtarları canlı origin'den temizlendi.

### Kişisel veri eşitlemesi — v0.6.9 (29.11.2026)

- Kullanıcı şikâyeti: profil fotoğrafı kaydedilmiyor; eşlenmeyen başka alanlar da var mı, Supabase'e kontrol edilmesi istendi.
- Denetim: `hyo_profil_fotografi_v1`, `hyo_favoriler_v1:<e-posta>`, `hyo_izleme_listesi_v1:<e-posta>`, `hyo_video_notlari_v1`, `hyo_arama_profilleri_v1`, `hyo_izleme_konumu_v1`, `hyo_bildirim_tercihi_v1`, `hyo_liste_tasima_v1`, `hyo_oynatma_listeleri_gorunumu_v1`, `hyo_icerik_onerileri_v1`, `hyo_degisiklik_gecmisi_v1`, `hyo_youtube_durum_v1`, `hyo_youtube_sync_v1`, `hyo_seri_cakisma_kararlari_v1` hiçbir Supabase tablosuna yazılmıyordu.
- Değişiklik öncesi yedek: `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.6.8-2.zip`; **1.125.443 bayt**, **196 giriş**, sürüm `0.6.8`, `.env.local` dahil, hariç giriş **0**.
- `lib/constants.js`: `TEMIZLIK_SURUMU = 'v0.6.8'`, `KISISEL_ONEK = 'kisi:'` ve 14 alanlık `KISISEL_ALANLAR`. `lib/supabase/donusum.js`: `kisiSatirAnahtari`, `kisiselSatirlar`, `kisiselVeri`, `sadeceKisisel`, `kisiselSatirlariBirlestir`. Yeni `app/api/supabase/kisisel/route.js`: oturum e-postasıyla `GET` / `POST`, yalnızca ilgili kullanıcının `kisi:` satırlarını okur/yazar/siler.
- `SiteApp.js`: `yaz()` sarmalayıcı kişisel alanları arka planda eşitler; girişte Supabase'den tek seferlik geri yükleme yapılır, yerel veri varsa korunur. `veri` POST ve `islem → videolar` rotaları `kisi:` satırlarını korur. Silme işlemi Supabase satırını da siler.
- `npm run surum:artir` → `v0.6.8 → v0.6.9`; `npm run test:surum` → `Paket sürümü: v0.6.9`; `npm run build` hatasız, **40 statik sayfa + 10 API rotası**. `next start -p 3204` ile başlık `Hayatımız Oyun - v0.6.9`.
- Yerel uçtan uca test: fotoğraf yüklendi → Supabase'de `kisi:mertdundaroyunda@gmail.com:profil_foto` satırı **string** değerle yazıldı; `localStorage` yalnızca oturum + temizlik bayrağıyla sıfırlanıp yenilenince fotoğraf geri geldi; `🗑️ Fotoğrafı Kaldır` sonrası Supabase `alanSayisi: 0`, `fotoVar: false`; `/api/supabase/islem` → `videolar` eşitlemesinden sonra kişisel satır korundu. Konsol hatası **0**. Korunan seçiciler ve 9/7/3 seçenek sayıları değişmedi. Canlı doğrulama: GitHub `2622637`, Vercel production `dpl_CdEBGxyerL5MgiNEvkHp6ES43Kvn` **Ready**, alias `https://hayatimiz-oyun-five.vercel.app`. Ana sayfa ve `/api/supabase/durum` HTTP **200**; oturumsuz `/api/supabase/kisisel` HTTP **403** (beklenen). Canlı tarayıcıda giriş sonrası fotoğraf yüklendi: Supabase'de `kisi:mertdundaroyunda@gmail.com:profil_foto` string değerle yazıldı; `localStorage` oturum + bayrağa sıfırlanıp yenilenince fotoğraf geri geldi; kaldırınca `alanSayisi: 0`. Son tablo sayıları: **10 rol / 1 kullanıcı / 3 site ayarı / diğer 7 tablo 0**, bağlantı `bagli:true`, konsol hatası **0**.

### Yerel temizlik, rol atama ve Supabase yazımı — v0.6.8 (29.11.2026)

- Kullanıcı şikâyeti: canlıya alındıktan sonra eski yerel içerikler duruyor, satırda rol seçimi yok, kullanıcı ekleme çalışmıyor, roller Supabase'e yazılmıyor.
- Değişiklik öncesi yedek: `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.6.7.zip`; **1.122.963 bayt**, **196 giriş**, sürüm `0.6.7`, `.env.local` dahil, hariç giriş **0**.
- `lib/constants.js`: `hyo_temizlik_surumu_v1` bayrağı eklendi. `SiteApp.js` ilk mount'ta bayrak eskiyse tüm `hyo_*` anahtarlarını siler, `hyo_session_v1` ve bayrağı korur. Test: 3 eski anahtar (`hyo_videos_v1`, `hyo_oynatma_listeleri_v1`, `hyo_users_v1`) eklendi, yenileme sonrası yalnızca oturum + bayrak kaldı, konsol hatası **0**.
- `app/api/supabase/islem/route.js`: `tur: 'kullanicilar'` desteği; `yereldenTablolara({ kullanicilar })` ile `roller` ve `kullanicilar` tabloları `supabaseEsitle` ile eşitlenir. `SiteApp.js` kullanıcı kaydet/sil sonrası `kullanicilariSupabeseYansit` çağırır; kurucu oturumdan listeye eklenir. `AdminUsersManager` yeni `onSupabaseYaz` prop’u ve `☁️ Supabase'e Yaz` düğmesi.
- `npm run surum:artir` → `v0.6.7 → v0.6.8`; `npm run test:surum` → `Paket sürümü: v0.6.8`; `npm run build` hatasız, **40 statik sayfa + 9 API rotası**. `next start -p 3202` ile başlık `Hayatımız Oyun - v0.6.8`.
- Canlı benzeri yerel test: kullanıcı ekleme sonrası Supabase’de `moderator`, rolü `editor` → `denetci` değişince Supabase anında `denetci`, silme sonrası Supabase’de yalnızca **1 kurucu** (`mertdundaroyunda@gmail.com`, rol `kurucu`), **10 rol**, diğer 8 tablo **0 satır**. Kullanıcı listesinde kurucu kilitli, diğer satırda rol seçici var; konsol hatası **0**. Korunan seçiciler ve 9/7/3 seçenek sayıları değişmedi. Canlı doğrulama: GitHub `1a510af`, Vercel production `dpl_9ujYhtbQ4ovMppoedARfwcPhLe82` **Ready**, alias `https://hayatimiz-oyun-five.vercel.app`. Ana sayfa, `/api/supabase/durum` ve `/api/supabase/veri` HTTP **200**. Canlı tarayıcıda eski `hyo_videos_v1` + `hyo_users_v1` eklenip yenilendi: yalnızca `hyo_temizlik_surumu_v1` kaldı, bayrak `v0.6.8`, başlık `Hayatımız Oyun - v0.6.8`, konsol hatası **0**. Kurucu girişi sonrası `/yonetim/kullanicilar`: 1 kilitli kurucu satırı, `☁️ Supabase'e Yaz` düğmesi var, saklı kullanıcı **0**; Supabase **1 kurucu / 10 rol / diğer 8 tablo 0 satır**, konsol hatası **0**.

### Kurucu listesi ve Supabase yükleme durumu — v0.6.7 (29.11.2026)

- Kullanıcı şikâyeti: canlı `/yonetim/kullanicilar` ekranı kurucuyu göstermiyor, `/yonetim/supabase` ilk açılışta “Kurulmadı” diyor, canlı tarayıcıda eski yerel içerikler duruyor. Üçü ayrı neden: boş `hy_users_v1`, yükleme öncesi varsayılan etiket, tarayıcıya özel localStorage.
- Değişiklik öncesi yedek: `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.6.6-4.zip`; **1.121.193 bayt**, **196 giriş**, sürüm `0.6.6`, `.env.local` dahil, hariç giriş **0**.
- `SiteApp.js`: kurucu oturumu varsa ve kayıtlı kurucu yoksa görünüm listesine oturumdan türetilen kilitli satır ekleniyor. `AdminSupabaseManager.js`: `durum === null` iken “Kontrol ediliyor / Sunucuya soruluyor”, hata varsa “Hata”, sonuçta “Bağlı”; sayaçlar yüklemede `…`.
- `npm run surum:artir` → `v0.6.6 → v0.6.7`; `npm run test:surum` → `Paket sürümü: v0.6.7`; `npm run build` hatasız, **40 statik sayfa + 9 API rotası**. `next start -p 3201` ile temiz profil testi: başlık `Hayatımız Oyun - v0.6.7`.
- Temiz profilde kurucu girişi sonrası `/yonetim/kullanicilar`: kullanıcı sayısı **1**, 👑 Kurucu **1**, saklı `hy_users_v1` **0**, localStorage anahtarı yalnızca `hyo_session_v1`; ban/sil düğmeleri kilitli, konsol hatası **0**.
- `/yonetim/supabase`: ilk an “Kontrol ediliyor / …”, istek sonrası “Bağlı / 10 tablo / 0 satır / 0 yerel video”, “Supabase bağlantısı hazır.”; konsol hatası **0**. `/api/supabase/durum` HTTP **200**, `ayarlar.hazir:true`.
- Korunan seçiciler ve 9/7/3 seçenek sayıları değişmedi. Deploy sonrası canlı doğrulama aşağıdaki turda kaydedilecek.

### Yeni site modeliyle Türkçe şema — v0.6.6 (29.11.2026)

- Kullanıcı DROP SQL'ini çalıştırdı. `/api/supabase/durum` HTTP **500**, mesaj `roller: Could not find the table 'public.roller' in the schema cache`; 10 tablonun uzakta bulunmadığı doğrulandı. Uzak işlem tarafımdan yapılmadı.
- Değişiklik öncesi yedek: `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.6.5.zip`; **1.116.352 bayt**, **196 giriş**, sürüm `0.6.5`, `.env.local` dahil, `node_modules`/`.next`/`yedek`/`.git` hariç giriş **0**. Çekirdek dosyaların tamamı mevcut.
- Yerel depolama: 3100'de `hyo_session_v1`, `hy_session_v1`, `hy_users_v1`, `hy_videos`; 3000'de `hayatimiz-oyun-tema`, `hayatimiz-oyun-bakim` vardı. Metadata kaydı `yedek/localstorage-temizlik-2026-11-29-v0.6.5.json` yazıldı; değerler oturum güvenliği için kaydedilmedi. `localStorage.clear()` + `sessionStorage.clear()` sonrası yenilemede her iki origin'de anahtar **0**, video kartı **0**, misafir görünümü, konsol hatası **0**.
- `npm run surum:artir` ile `v0.6.5 → v0.6.6`; `npm run test:surum` → `Paket sürümü: v0.6.6`. Eski build süreçleri durduruldu, `.next` silindi, `npm run build` hatasız: **40 statik sayfa + 9 dinamik API rotası**. Sunucular 3100/3000 üzerinde yeniden başlatıldı.
- `public/sql/hayatimiz-oyun-turkce-tablolar.sql` güncellendi: yalnızca 10 uygulama tablosuna `drop table if exists ... cascade`, boş `create table`, **7 indeks**, **6 okuma politikası**, **6 güncelleme tetikleyicisi**. Yeni alanlar: `videolar.sezon_adi/sezon_no/seri_elle/youtube_id/youtube_url/youtube_yayin_tarihi/canli_yayin/kaynak`, `oynatma_listeleri.kaynak/youtube_url`. Örnek veri eklenmez; başka tablo/şemaya dokunulmaz.
- `lib/supabase/donusum.js` + `components/site/SiteApp.js`: yeni alanlar iki yönlü eşleniyor; gerçek YouTube listeleri `kaynak='YouTube'`, türetilenler `kaynak='Yerel'`; Supabase çekişinde yalnızca gerçek listeler yerel listeye yazılıyor.
- Son tarayıcı doğrulaması: 3100 ve 3000 başlığı `Hayatımız Oyun - v0.6.6`, localStorage/sessionStorage **0**, video kartı **0**, konsol hatası **0**. CREATE SQL çalıştırıldıktan sonra `/api/supabase/durum` HTTP **200**, `ok:true`; 10 tablo `durum:'ok'`, `ornek:false`, sayıların tamamı **0**.
- Okuma token'ı doğrulaması: kullanıcı `.env.local` içine `SUPABASE_ACCESS_TOKEN` ekledi; değer sohbete yazılmadı veya yazdırılmadı. Supabase Management API `POST /v1/projects/edtqeopqgljehwqtbowg/database/query/read-only` ile **10/10 tablo**, satırların tamamı **0**, `videolar`da **8 yeni alan**, `oynatma_listeleri`nde **2 yeni alan**, **6 okuma politikası**, **6 tetikleyici**, **7 indeks** doğrulandı.
- Yeni yedek bu doğrulama öncesi alındı: `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.6.6.zip`; **1.119.442 bayt**, **196 giriş**, sürüm `0.6.6`, `.env.local` dahil, hariç tutulan giriş **0**, çekirdek dosyalar mevcut.
- GitHub yükleme: `hayatimizoyunyoutube/hayatimiz-oyun-v066` public repo, `main` dalı, commit `05b5792`; yerel ve remote SHA eşleşiyor. 190 dosya; `.env.local`, `yedek/`, `_anahtarlar/` ve `.zip` dosyaları yok. HEAD içerik taramasında JWT/GitHub PAT/Supabase secret/Google API key deseni **0**. `.gitignore` bu yola `_anahtarlar/` eklenerek anahtar dosyası dışlandı.
- Deploy öncesi: `npm run test:surum` → `Paket sürümü: v0.6.6`; `npm run build` hatasız, **40 statik sayfa + 9 API rotası**. Vercel production env'inde 6 anahtar mevcut; 3'ü secret olduğu için pull sırasında placeholder yazıldı, değerler gösterilmedi.
- Vercel production deploy `dpl_B4DXWrXa2cTX83TAvJSkrh9BCnNQ`, canlı `https://hayatimiz-oyun-five.vercel.app`: ana sayfa ve `/api/supabase/durum` HTTP **200**, 10 tablo `ok` / 0 satır; `/giris-yap` → `/yonetim` başarılı, kurucu oturumu, konsol hatası **0**. Vercel projesi GitHub reposuna bağlandı.
- Korunan sözleşmeler: `/oyun-arsivi` `select[name=sort]` **9**, `/seriler` form seçenekleri **7**, kaynakta `select[name=sezon-siralama]` **3** seçenek (yerel seri olmadığı için kart ağacı render edilmiyor). Seçiciler ve etiketler değişmedi.

### DROP SQL hazırlığı — v0.6.5 (29.11.2026)

- Değişiklik öncesi yedek: `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.6.4-2.zip`; **1.112.688 bayt**, **195 giriş**, sürüm `0.6.4`, `.env.local` dahil, `node_modules`/`.next`/`yedek`/`.git` hariç. Çekirdek dosyalar ve sürüm doğrulandıktan sonra `npm run surum:artir` ile `v0.6.4 → v0.6.5` yapıldı.
- Kullanıcı "Sadece DROP, geri oluşturma yok" seçti. `service_role` anahtarı PostgREST üzerinden satır siler; `DROP TABLE` DDL olduğu için REST ile çalıştırılamaz. `public/sql/hayatimiz-oyun-turkce-tablolari-sil.sql` eklendi: 10 Türkçe tabloyu `CASCADE` ile siler, yeniden kurmaz. Supabase SQL Editor sekmesi açıldı ancak GitHub giriş ekranına düşüldü; oturum olmadığı için SQL uzakta **çalıştırılmadı**.
- DROP hazırlığı sırasında `/api/supabase/durum` yeniden çağrıldı ve tabloların yeniden dolduğu görüldü: `videolar` **1311**, `seriler` **35**, `oynatma_listeleri` **36**, `site_ayarlari` **3**, diğer 6 tablo **0**. Bu tablo kümesi `/api/supabase/islem` (`tur: 'videolar'`) yazma rotasıyla tutarlı; tetikleyen kullanıcı işlemi kesinleştirilemedi. DROP çalıştırılırsa bu kayıtlar da silinecek.
- `npm run test:surum` → `Paket sürümü: v0.6.5`. Eski build’i sunan süreçler kapatıldı, `.next` silindi ve `npm run build` hatasız tamamlandı: **40 statik sayfa + 9 dinamik API rotası**. Sunucular yeniden başlatıldı; 3100 ve 3000 origin’lerinde başlık `Hayatımız Oyun - v0.6.5`, `hyo_seri_duzeltme_v3` **`null`**, konsol hatası **0** doğrulandı. Korunan seçiciler ve seçenek sayıları değişmedi.

### Yerel depolama sıfırlama ve Supabase dışa aktarımı — v0.6.4 (29.11.2026)

- Değişiklik öncesi yedek: `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.6.3-1.zip`; **1.111.150 bayt**, **195 giriş**, sürüm `0.6.3`, `.env.local` dahil, `node_modules`/`.next`/`yedek`/`.git` hariç. Çekirdek dosyalar ve sürüm doğrulandıktan sonra `npm run surum:artir` ile `v0.6.3 → v0.6.4` yapıldı.
- 3100 ve 3000 origin’lerindeki tüm `hyo_*` anahtarları silindi; `hyo_seri_duzeltme_v3` de dahil **silinen anahtar sayısı 1/origin**, işlem sonrası kalan `hyo_*` **0**. Eski sürümde anahtar yeniden yazıldığı için `SiteApp` içindeki okuma/yazma kaldırıldı; eski bayrak açılışta `localStorage.removeItem` ile temizleniyor.
- `npm run test:surum` → `Paket sürümü: v0.6.4`. Eski build’i sunan süreçler kapatıldı, `.next` silindi ve `npm run build` hatasız tamamlandı: **40 statik sayfa + 9 dinamik API rotası**. Sunucular yeniden başlatıldı; her iki origin’de başlık `Hayatımız Oyun - v0.6.4`.
- Sayfa yenilendikten sonra her iki origin’de `localStorage` `hyo_*` **0**, `hyo_seri_duzeltme_v3` **`null`**, `sessionStorage` **0**, konsol hatası **0**. Korunan seçiciler ve seçenek sayıları değişmedi.
- `/api/supabase/veri` salt okunur çağrısıyla 10 tablo `yedek/supabase-veri-2026-11-29.json` dosyasına aktarıldı (**2.307.995 bayt**): `videolar` **1319**, `seriler` **35**, `oynatma_listeleri` **36**, `site_ayarlari` **5**, diğer 6 tablo **0**. Gerçek yönetici oturumuyla `/api/supabase/temizle` HTTP **200** döndü: `videolar` **1319**, `seriler` **35**, `oynatma_listeleri` **36**, `site_ayarlari` **5** silindi; toplam **1.395 satır**. Yeniden okumada 10 tablonun tamamı **0 satır**, konsol hatası **0**. Tablo veya şema silinmedi.
- Kullanıcı gerçek yönetici olarak giriş yaptığı için `hyo_session_v1` anahtarı yeniden oluştu; bu gerçek oturum anahtarıdır, test verisi değildir. `hyo_seri_duzeltme_v3` ve diğer `hyo_*` anahtarları hâlâ yok.

### Üst barda profil fotoğrafı ve isim — v0.6.3 (29.11.2026)

- Değişiklik öncesi yedek: `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.6.2.zip`; **1.106.455 bayt**, **194 giriş**, paket sürümü `0.6.2`. `.env.local` dahil; `node_modules`, `.next`, `yedek` ve `.git` hariç. Çekirdek dosyalar ve sürüm doğrulandıktan sonra `npm run surum:artir` ile `v0.6.2 → v0.6.3` yapıldı.
- `npm run test:surum` → `Paket sürümü: v0.6.3`. Eski build’i sunan 3100/3000 süreçleri kapatıldı, `.next` silindi ve `npm run build` hatasız tamamlandı: **40 statik sayfa + 9 dinamik API rotası**. Her iki origin’de başlık `Hayatımız Oyun - v0.6.3`.
- Oturumsuz `/profil`: üst bar `👤 Misafir / 🔐 Giriş Yap / ➕ Kayıt Ol`, sayfa `Giriş yapılmadı`, `.topProfile` **0**, konsol hatası **0**.
- Geçici gerçek oturum verisi (`mertdundaroyunda@gmail.com`, `Mertd`, `kurucu`) ve mevcut `hyo_profil_fotografi_v1` anahtarına aynı e-posta için gerçek bir `data:image/png` data URL’si konuldu. Üst barda `.topProfile` `href=/profil`, `aria-label=Mertd profilini aç`, metin `Mertd`, `.topProfileAvatar` **26x26 px**, `<img src>` **data URL**, başharf yedeği **0**; `/profil` içinde `.profilBilgi h2` `Mertd` ve `.profilAvatar img` aynı data URL. Konsol hatası **0**.
- Geçici `hyo_session_v1` ve `hyo_profil_fotografi_v1` kayıtları temizlendi; son `hyo_*` anahtarı yalnızca mevcut `hyo_seri_duzeltme_v3`. Kaynakta `select[name=sort]` **9**, `/seriler` formu **7**, `select[name=sezon-siralama]` **3** seçenek ve korunan tüm seçiciler değişmedi. Commit/push/deploy, uzak Supabase yazımı ve arşive otomatik ekleme yapılmadı.

### Menü başlangıcı ve gerçek kapaklar — v0.6.2 (29.11.2026)

- Değişiklik öncesi yedek: `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.6.1.zip`; **1.102.151 bayt**, **194 giriş**, paket sürümü `0.6.1`. `.env.local` dahil; `node_modules`, `.next`, `yedek` ve `.git` hariç. Çekirdek dosyalar ve sürüm doğrulandıktan sonra `npm run surum:artir` ile `v0.6.1 → v0.6.2` yapıldı.
- `npm run test:surum` → `Paket sürümü: v0.6.2`. Eski build’i sunan 3100/3000 süreçleri kapatıldı, `.next` silindi ve `npm run build` hatasız tamamlandı: **40 statik sayfa + 9 dinamik API rotası**. Sunucular yeniden başlatıldı; her iki origin’de başlık `Hayatımız Oyun - v0.6.2`.
- Üst menüde `🎬 Videolar` bağlantısının `href` değeri `/oyun-arsivi?sort=newest`; tıklanınca URL aynen açıldı, aktif menü `🎬 Videolar`, Hero `🎬 Son Videolar`, `select[name=sort]` varsayılanı `newest`, `option` sayısı **9**. `🎬 Videolar` ve `📺 Oynatma Listeleri` etiketleri korundu. 3100 ve 3000 origin’lerinde aynı sonuç alındı.
- `/api/youtube/yeni?kanal=UCkzOmlfOsJDvOjAStzjy1pg` gerçek çağrısı **HTTP 200** döndü; 12 gerçek yayın okundu, yanıtta API anahtarı izi yok. Doğrulama için 3 gerçek yayın kimliği (`z3lnqXdkI9E`, `5bOH2QjRTiI`, `c2zAikBI6zM`) geçici arşiv kaydı olarak yüklendi; kapaklar `i.ytimg.com/vi/.../hqdefault.jpg` veya gerçek `mqdefault.jpg` URL’lerinden geldi, sahte kapak üretilmedi.
- `/oyun-arsivi`: `.videoCard h3` **3**, `.videoCard .metaLine span:last-child` **3**, kapak `src` değeri **3/3 gerçek YouTube URL’si**, `coverFallback` **0**, ilk sıra en yeni yayın. `/koleksiyonlar`: `.playlistCard` **2**, gerçek kapak **2**, yer tutucu **0**. `/seriler`: `.premiumSeriesCard h3` **1**, `.seasonTitle b` **1**, `.seasonRows .premiumLine` **3**, sezon kapakları **3**, `select[name=sezon-siralama] option` **3**, form `select[name=sort] option` **7** ve varsayılan `az` korundu.
- Yönetim: `/yonetim/mevcut-oyunlar` **3 satır / 3 gerçek kapak**, `Düzenle`, `Sil`, `↑`, `↓` aksiyonları göründü. `/yonetim/seriler` içinde gerçek seri seçilince seri listesi **1 kapak**, tablo **3 satır / 3 kapak**, önizleme **3 satır / 3 kapak**; `Düzenle`, `Seriden Çıkar`, Kaydet/Sırala butonları ve sürükle-bırak yapısı korundu. `/yonetim/oynatma-listeleri` **1 satır / 1 gerçek kapak**, YouTube listelerini çekme, `✏️ Düzenle` ve `🗑️ Sil` aksiyonları göründü.
- YouTube takibi: `/yonetim/youtube-yeni`, `/yonetim/duzenleme-takibi` ve `/yonetim/bolum-takibi` açıldı; üçü de `YouTube` aktif grubunu ve menüde `🆕 YouTube Yeni`, `✂️ Düzenleme Takibi`, `▶️ Bölüm Takibi` girişlerini gösterdi. Başlıklar `🆕 YouTube Yeni İçerikler`, `✂️ Düzenleme Takibi`, `▶️ Bölüm Takibi` olarak doğrulandı.
- Tarayıcı konsolu ve ağ günlüğü: iki doğrulama sekmesinde toplam **52 + 45 istek**, **HTTP 4xx/5xx = 0**, kapak istekleri `i.ytimg.com` üzerinden **HTTP 200**, konsol hatası **0**.
- Geçici `hyo_videos_v1` ve `hyo_session_v1` anahtarları 3100 ve 3000 origin’lerinden silindi; son `hyo_*` anahtarı yalnızca mevcut `hyo_seri_duzeltme_v3`. Commit/push/deploy, uzak Supabase yazımı ve arşive otomatik ekleme yapılmadı.

### Ana sayfa sadeleştirme ve yönetim grupları — v0.6.1 (29.11.2026)

- Değişiklik öncesi yedek: `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.6.0-1.zip`; sürüm `0.6.0` doğrulandı, `.env.local` dahil, `node_modules`/`.next`/`yedek`/`.git` hariç, çekirdek dosyalar mevcut.
- `npm run surum:artir` → `v0.6.0 → v0.6.1`; `npm run test:surum` → `Paket sürümü: v0.6.1`. `.next` temizlenip `npm run build` hatasız tamamlandı: **40 statik sayfa + 9 dinamik API rotası**; `/yonetim/youtube-yeni` statik, `/api/youtube/yeni` dinamik rotada.
- `http://localhost:3100/ana-sayfa` ve `http://localhost:3000/ana-sayfa` başlıkları `Hayatımız Oyun - v0.6.1`. Ana sayfada `.homeVitrin` **1**, `.statsGrid.four .statCard` **4**; `Hızlı İşlemler`, `homeCalendarCard`, `Arşiv Özeti`, `Son Güncelleme`, `Popüler Seriler`, `Site Sağlığı` ve iç QA jargonu görünmedi. İkinci “İzlemeye Devam” bloğu kaldırıldı; `DevamEtPaneli` tek kaldı. Konsol hatası **0**.
- Geçici kurucu oturumuyla `/yonetim` açıldı: `.adminNavGroup` **6** grup (`Panel`, `Onay`, `İçerik`, `YouTube`, `Takvim`, `Sistem`), aktif grup `Panel`. Gruplar sırayla açıldığında toplam **20** benzersiz bağlantı toplandı; `ADMIN_NAV` içindeki 20 rota ve etiketin tamamı erişilebilir, eksik/yinelenen rota **0**. Gruptan `🆕 YouTube Yeni` bağlantısıyla `/yonetim/youtube-yeni` açıldı; aktif grup `YouTube`, çekim butonu göründü, konsol hatası **0**.
- Korunan sözleşmeler geçici gerçek kayıtlarla doğrulandı: ana sayfada `.homeVitrin .videoCard` **2** ve `.homeVitrin .videoCard h3` **2**; `/oyun-arsivi` içinde `select[name=sort] option` **9**, `.videoCard h3` **2**, `.videoCard .metaLine span:last-child` **2**; `/seriler` içinde `.premiumSeriesCard h3` **1**, `.seasonTitle b` **1**, `.seasonRows .premiumLine` **2**. Gerçek kapak URL'si kullanıldığı için ağ/konsol hatası **0**.
- Geçici `hyo_session_v1` ve `hyo_videos_v1` anahtarları temizlendi. Son `hyo_*` anahtarları 3100 ve 3000 origin’lerinde yalnızca mevcut `hyo_seri_duzeltme_v3` kaldı; yeni kalıcı anahtar oluşmadı. Commit/push/deploy yapılmadı.

### Kota bayrağının günlük sıfırlanması — v0.6.0 (29.11.2026)

- Kullanıcı `/yonetim/youtube-yeni` içinde `🔋 YouTube kotası doldu; yarın tekrar dene.` mesajını bildirdi. İlk incelemede eski günün `kotaDolu: true` değeri açılışta doğrudan state'e alınıyordu; gün kontrolü eklendikten sonra da tarayıcı saati `29.11.2026` iken kod UTC tarihini (`2026-11-28`) kullandığı için bayrak yine “aynı gün” sanıldı ve buton kilitli kaldı. Kök neden iki parçalı: eski bayrağın taşınması ve UTC/yerel gün farkı.
- `SiteApp.js` açılışta kayıt gününü `yerelGun()` ile kontrol ediyor: eski günse state `{ gun: bugün, istek: 0, kotaDolu: false }`, aynı günse kayıtlı değerler korunuyor. `youtubeIstekKaydet()` de aynı yerel günü yazıyor. Yeni depolama anahtarı eklenmedi.
- Tarayıcıda eski tarihli `hyo_youtube_durum_v1` (`gun: 2026-11-28, istek: 30, kotaDolu: true`) yüklenerek sayfa açıldı; yerel tarih `29.11.2026`, UTC tarihi `2026-11-28` olmasına rağmen `🔄 Yeni İçerikleri Çek` butonu aktif göründü, `kotaDolu` uyarısı yok, konsol hatası **0**. Gerçek çekim yeniden çalıştırıldığında `/api/youtube/yeni` **HTTP 200** döndü, 12 kart gösterildi ve sayaç `{ gun: '2026-11-29', istek: 1, kotaDolu: false }` olarak yazıldı.
- Aynı günlük kota hatası simülasyonunda (`gun: 2026-11-29, istek: 30, kotaDolu: true`) buton kapalı kaldı, `🔋 YouTube kotası doldu; yarın tekrar dene.` uyarısı görünmeye devam etti; doğrulama sonrası geçici kayıtlar silindi.
- `3100` ve `3000` origin’lerinde yeni build başlığı `Hayatımız Oyun - v0.6.0`; her iki origin’de eski tarihli bayrakla yönetim butonu açıldı, genel yüzeyde çekim butonu görünmedi, konsol hatası **0**.
- `npm run test:surum` → `Paket sürümü: v0.6.0`; temiz `npm run build` hatasız, 40 statik sayfa ve 9 dinamik API rotası.

### YouTube çekiminin yönetime taşınması — v0.5.9 (29.11.2026)

- `npm run surum:artir` → `v0.5.8 → v0.5.9`; `npm run test:surum` → `Paket sürümü: v0.5.9`. `.next` temizlenip `npm run build` hatasız tamamlandı: **40 statik sayfa + 9 dinamik API rotası**, yeni `/yonetim/youtube-yeni` statik rotada, `/api/youtube/yeni` dinamik rotada.
- `http://localhost:3100/ana-sayfa` ve `http://localhost:3000/ana-sayfa` başlıkları `Hayatımız Oyun - v0.5.9`. Üst menüde `🆕 YouTube` yok; `Videolar` ve `Oynatma Listeleri` korundu. Ana sayfada ne `YouTube Yeni İçerikler` paneli ne de `Yeni İçerikleri Çek` butonu göründü; konsol hatası **0**.
- Eski `/youtube` adresi tarayıcıda `/yonetim/youtube-yeni` adresine gitti. Ağ günlüğü `/youtube` için **HTTP 308**, ardından yönetim rotası için **HTTP 200** gösterdi. Yetkisiz oturumda yönetim kabuğu `🔒 Yetkisiz alan` ekranını verdi; çekim butonu ve panel görünmedi, konsol hatası **0**.
- Geçici kurucu oturumuyla `/yonetim/youtube-yeni` açıldı: `🆕 YouTube'daki Yeni İçerikler` paneli ve `🔄 Yeni İçerikleri Çek` butonu göründü. Buton gerçek `/api/youtube/yeni?kanal=UCkzOmlfOsJDvOjAStzjy1pg` isteğini **HTTP 200** ile tamamladı; panel `12 arşivde yok`, 12 gerçek yayın kartı ve ilk sayfa uyarısı gösterdi. Yanıt gövdesinde API anahtarı izi yok, yanıt başlığında anahtar/token alanı yok, konsol hatası **0**. Sayfa yenilenince kart sayısı **0** oldu ve rozet `Henüz çekilmedi` döndü; sonuç depolamaya yazılmadı.
- `/yonetim` hızlı işlemlerinde `🆕 Yeni İçerikleri Çek` bağlantısı, açılış kartında `🆕 YouTube Yeni İçerikler` ve yönetim menüsünde `🆕 YouTube Yeni` girişi doğrulandı.
- Korunan sözleşmeler geçici gerçek kayıtlarla yeniden denendi: `/oyun-arsivi` içinde `select[name=sort] option` **9**, `.videoCard h3` **2**, `.videoCard .metaLine span:last-child` **2**; `/seriler` içinde `.premiumSeriesCard h3` **1**, `.seasonTitle b` **1**, `.seasonRows .premiumLine` **2** doğrulandı. Test kaydının sahte kapak URL'si bir kez 404 verdiği için gerçek kapakla yeniden çalıştırıldı; son ağ/konsol hatası **0**.
- Geçici `hyo_session_v1`, `hyo_youtube_durum_v1` ve `hyo_videos_v1` anahtarları temizlendi. Son `hyo_*` anahtarları 3100 ve 3000 origin'lerinde yalnızca mevcut `hyo_seri_duzeltme_v3` kaldı; yeni kalıcı anahtar oluşmadı. Test oturumu/kayıtları silindi, commit/push/deploy yapılmadı.

### Not defteri, istatistik, kuyruk ve YouTube akışı — v0.5.8 (29.11.2026)

- `npm run test:surum` → `Paket sürümü: v0.5.8`; temiz `npm run build` hatasız, 40 statik sayfa ve 9 dinamik API rotası (`/api/youtube/yeni` dahil).
- Geçici veri: arşivde 3 gerçek test videosu (`hyo-test-video-1..3`, aynı seri, `episodes:3`, `watched:1/2/0`), 1 not (`hyo-test-not`, 75 sn), 2 konum (42 sn ve 95 sn), oturum A/B. Yedek `sessionStorage.hyo_test_backup` alındı.
- `/profil` → `📊 Kişisel İzleme İstatistikleri` 7 hücre gösterdi: 2 konum kaydı, 2 dk kayıtlı süre, 0 tamamlanan, 2 devam eden, 1 gerçek not, A için 2 favori/2 liste; B'ye geçince 1 favori/1 liste. Silinmiş videoya ait not sayılara girmedi.
- `📒 Not Defterim` yalnızca arşivdeki videoya bağlı notu `01:15 — Gerçek zamanlı test notu` olarak gösterdi. `⬇️ Tümünü Markdown İndir` dosyası `# 📒 Not Defterim`, `## 🎬 Test Seri 1. Bölüm`, `🎮 Seri: Test Seri` ve tarih satırını içerdi. `⬇️ Tümünü CSV İndir` dosyası `Video;Seri;Saniye;Zaman;Not;Tarih` başlığıyla `Test Seri 1. Bölüm;Test Seri;75;01:15;Gerçek zamanlı test notu;2026-11-29` satırını içerdi. İndirmeler dışında `hyo_*` değişmedi.
- `/izle?id=hyo-test-video-1` içinde kuyruk `Test Seri • 2. bölüm`, `⏱️ Kaldığın yer: 01:35` ve `⏭️ Sonraki Bölümü Aç ve Devam Et` üretti. Tıklayınca URL `?id=hyo-test-video-2&devam=1` oldu; `Baştan Oynat` ve konumsuz 3. bölümde `devam` parametresi kaldırıldı. Yeni iframe hazırlanmadan eski konum komutu gönderilmedi.
- `/youtube` → `🔄 Yeni İçerikleri Çek` gerçek uçtan HTTP 200 aldı; panel `12 ARŞİVDE YOK` ve son yayın başlıkları/tarihleriyle 12 kart gösterdi. Kapak istekleri dahil konsol hatası **0**. Yeni `hyo_youtube_yeni_v1` anahtarı oluşmadı; sayfa yenilenince liste sıfırlandı, yalnızca mevcut `hyo_youtube_durum_v1` kota sayacı 1 istek olarak güncellendi. API anahtarı yanıtta/ kaynakta görünmedi.
- HTTP: `/youtube` 200, `/izleme-listesi` 308 → `/profil`, `/alan-sozlugu` 308 → `/site-rehberi`. Üst menüde `🆕 YouTube` eklendi; `Videolar` ve `Oynatma Listeleri` etiketleri korundu.
- Korunan sözleşmeler: `/oyun-arsivi` içinde `select[name=sort] option` **9**, `.videoCard h3` ve `.videoCard .metaLine span:last-child` dolu; `/seriler` içinde `.premiumSeriesCard h3`, `.seasonTitle b`, `.seasonRows .premiumLine` dolu.
- Geçici `hyo_*` anahtarları 3100 ve 3000 origin'lerinde temizlendi; `sessionStorage.hyo_test_backup` silindi. Son konsol hatası **0**.
- Yedek: `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.5.7.zip`, 189 kaynak dosya, sürüm v0.5.7.

### Profil, devam paneli, açıklama taslağı ve onay merkezi — v0.5.7 (29.11.2026)

- `npm run test:surum` → `Paket sürümü: v0.5.7`; `npm run build` hatasız, 39 statik sayfa ve 7 dinamik API rotası. Yeni `/yonetim/onay-merkezi` eklendi, `/izleme-listesi` statik sayfası kaldırıldı.
- HTTP doğrulaması: `/izleme-listesi` → `308 Permanent Redirect`, `location: /profil`; `/alan-sozlugu` → `308 Permanent Redirect`, `location: /site-rehberi`. Tarayıcı eski adresi açtığında `/profil` göründü.
- Üst menüde `İzleme Listesi` bağlantısı yok; profil sayfasında fotoğraf kartı, özet sayaçlar, `⏱️ Kaldığın Yerden Devam Et` ve `⭐ İzleme Listem` bölümleri göründü.
- Geçici oturum A ile gerçek konum `95` saniye yazıldı: profilde `▶ 01:35` kartı, `📌 Sonra İzle (1)`, `⏱️ Kaldığım Yer = 1` doğrulandı. Eski global listeden kullanıcı anahtarına tek sefer taşıma gerçekleşti (`hyo_liste_tasima_v1` = A e-postası).
- Oturum B açıldığında fotoğrafı ve listesi boş başladı (`📌 Sonra İzle (0)`), A'nın fotoğrafı korundu; A'ya dönünce fotoğraf ve liste geri geldi.
- `app/icon.png` yüklendi: `data:image/jpeg` çıktısı 256×256'a kırpıldı (~15 KB), yalnızca A e-postasının anahtarında tutuldu. 4 MB sınırı ve görsel olmayan dosya kontrolü kodda mevcut; yazım başarısızlığında state korunur.
- `/izle?id=...&devam=1` açıldı; `✨ Taslağı Oluştur` gerçek kayıt ve notla 14 satırlık metin üretti (`🎬 Doğrulama Videosu`, `01:35 — Doğrulama notu`, `#HayatımızOyun`). Yeni depolama yazımı olmadı.
- `/yonetim/onay-merkezi` 3 gerçek kuyruk kartı ve ilgili panellere giden bağlantılarla açıldı; sayfa açılışında `hyo_*` anahtarlarının hiçbiri değişmedi. Konsol hatası **0**.
- Korunan sözleşmeler: `select[name=sort] option` 9 seçenek, `.videoCard h3` ve `.videoCard .metaLine span:last-child` dolu; `.premiumSeriesCard h3`, `.seasonTitle b`, `.seasonRows .premiumLine` kaynakta aynı. Test `hyo_*` anahtarları temizlendi.
- Yedek: `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.5.6.zip`, 184 kaynak dosya, sürüm v0.5.6.

### Klavye ve erişilebilirlik — v0.5.4 (28.11.2026)

- `/oyun-arsivi` içinde `Control+K` gerçekten paleti açtı; `Zelda` araması 3 sonuç üretti ve ilk sonuç seçili geldi (`aria-activedescendant: komut-sonuc-0`).
- İki kez `ArrowDown` ile seçim `➕ İzleme listesine ekle: Zelda` (indis 2, `aria-selected:true`) oldu; `Enter` gerçek kaydı `hyo_izleme_listesi_v1` → `['v1']` yazdı ve `📌 İzleme listesine eklendi.` mesajı göründü.
- `İçeriğe geç` bağlantısı odakta görünür hâle geldi (`top: 12px`); `Enter` ile `#main-icerik` odağı aldı. Korunan seçiciler değişmedi; yeni konsol hatası **0**.
- Yedek: `yedek/hayatimiz-oyun-yedek-2026-11-28-v0.5.3.zip`, 189 dosya, sürüm v0.5.3.

### Yayın takvimi çakışma uyarıları — v0.5.3 (28.11.2026)

- `/yayin-takvimi` içinde aynı güne 3 gerçek yayın kondu: 20:00 Zelda, 20:15 DOOM, 22:00 Zelda (tekrar). Panel `2 uyarı` gösterdi: `Yayın saatleri 30 dakikadan az aralıklı` ve `Aynı oyun/bölüm gün içinde yineleniyor`.
- Çakışan gün hücresi işaretlendi; kayıtlar otomatik değiştirilmedi (`hyo_*` anahtar sayısı 17 → 17).
- Tek yayın kaldığında uyarı paneli ve işaret kalktı, takvim `1 plan` gösterdi. Yeni konsol hatası **0**.
- Yedek: `yedek/hayatimiz-oyun-yedek-2026-11-28-v0.5.2.zip`, 189 dosya, sürüm v0.5.2.

### Haftalık özet dışa aktarma — v0.5.2 (28.11.2026)

- `/yonetim/haftalik-ozet` içinde 4 aktiviteden 3'ü haftalık aralığa girdi; kartlar `3 işlem / 1 not / 3 yayın / 1-2 tamamlanan` gösterdi.
- `💾 JSON İndir` dosyası `tur:'haftalik-ozet'`, `islemler:3`, `gunler toplamı:3`, `yayinlar:3` içerdi; 40 gün önceki `Eski işlem` dosyada **yok**.
- `📄 CSV İndir` dosyası 23 satır, aynı özet değerleriyle indirildi; indirme dışında depolama yazımı olmadı, yeni konsol hatası **0**.
- Yedek: `yedek/hayatimiz-oyun-yedek-2026-11-28-v0.5.1.zip`, 189 dosya, sürüm v0.5.1.

### Değişiklik geçmişi ve geri alma — v0.5.1 (28.11.2026)

- Arşivde gerçek `Zelda` kartının favorisi değiştirildi; `hyo_degisiklik_gecmisi_v1` içinde `once:{hyo_favoriler_v1:[]}` / `son:{...:['v1']}` kaydı oluştu.
- `/yonetim/aktivite` içinde 1 gerçek kayıt listelendi. “Geri Al” ilk tıkta yalnızca onay kutusunu açtı, favoriler `['v1']` kaldı; onay sonrası favoriler `[]` döndü ve geri alma işlemi de geçmişe eklendi (2 kayıt).
- Geçersiz şema (`hyo_sahte_v1`) ile geri alma denemesi `false` döndü, hiçbir anahtar değişmedi. Yeni konsol hatası **0**.
- Yedek: `yedek/hayatimiz-oyun-yedek-2026-11-28-v0.5.0.zip`, 188 dosya, sürüm v0.5.0.

### API sağlığı paneli — v0.5.0 (28.11.2026)

- `/yonetim/veri-sagligi` içinde panel açılışta `Henüz tarama yapılmadı` gösterdi; **hazır/yeşil sahte durum yok**.
- Gerçek arşiv kaydı (`Zelda`, gerçek playlist bağlantısı) ile üç uç nokta stub yanıtı tarandı: Supabase `HTTP 200 / 3 satır`, RAWG `HTTP 200 / kaynak rawg`, YouTube `HTTP 200 / 12 video`; her satırda gecikme ve son tarama zamanı göründü.
- Tarama öncesi/sonrası `hyo_*` anahtar sayısı **14 → 14** (salt okunur); yeni konsol hatası **0**.
- Yedek: `yedek/hayatimiz-oyun-yedek-2026-11-28-v0.4.9.zip`, 187 dosya, sürüm v0.4.9.

### Arşiv geneli RAWG doğrulama — v0.4.9 (28.11.2026)

- `/yonetim/veri-sagligi` içinde 3 gerçek kaydın 2'si eksik meta alanı nedeniyle listelendi; proxy `/api/rawg` yanıtı stub ile verildi, API anahtarı tarayıcıya gelmedi.
- Sorgu sonrası `Zelda` ve `DOOM` için 9'ar fark önizlendi; **onaysız yazım 0** (`hyo_videos_v1` kapakları boş kaldı).
- Yalnızca `Zelda` onaylandı: kapak `https://rawg.test/c.jpg`, puan `8.7`, `metaSource: 'RAWG'` yazıldı; `DOOM` ve zaten dolu olan `Hazır` değişmedi. Yeni konsol hatası **0**.
- Yedek: `yedek/hayatimiz-oyun-yedek-2026-11-28-v0.4.8.zip`, 186 dosya, sürüm v0.4.8.

### Son izleme konumu — v0.4.8 (28.11.2026)

- `/izle?id=v1` içinde gerçek `infoDelivery` mesajı (`currentTime: 83`, origin `https://www.youtube.com`) gönderildi; `hyo_izleme_konumu_v1` → `{v1:{saniye:83,tarih:...}}` yazıldı.
- Sayfa yenilendiğinde `⏱️ Son izleme konumu: 01:23` kartı göründü; “Devam Et” düğmesi `{"event":"command","func":"seekTo","args":[83,true]}` komutunu `https://www.youtube.com` origin'ine gönderdi. Yeni konsol hatası **0**.
- Yedek: `yedek/hayatimiz-oyun-yedek-2026-11-28-v0.4.7.zip`, 186 dosya, sürüm v0.4.7.

### Tekrar tespiti ve birleştirme — v0.4.7 (28.11.2026)

- `/yonetim/veri-sagligi` içinde başlık+seri+bölüm aynı 2 kayıt `1 yinelenen grup • 1 fazla kayıt` olarak bulundu; otomatik silme **yok**.
- `v1` korunacak kayıt olarak seçilip birleştirildi: `watched 2→5`, boş kapak doldu, etiketler `a, b` oldu; `v2` arşivden kalktı, `v3` değişmedi.
- Favori `v2→v1`, izleme listesi `v2→v1`, oynatma listesi `v2→v1` yeniden yönlendirildi; grup listesi boşaldı. Yeni konsol hatası **0**.
- Yedek: `yedek/hayatimiz-oyun-yedek-2026-11-28-v0.4.6.zip`, 185 dosya, sürüm v0.4.6.

### Arama profilleri — v0.4.6 (28.11.2026)

- `/oyun-arsivi` içinde `Devam Eden` + `RPG` filtresi `Devam RPG` adıyla kaydedildi; `hyo_arama_profilleri_v1` tek profil ve gerçek sorgu değerlerini içerdi.
- Profil uygulandığında URL `?status=Devam+Eden&genre=RPG&sort=az` oldu ve yalnızca `Zelda` kartı kaldı. Korunan `select[name=sort] option` sayısı **9** (değişmedi). Yeni konsol hatası **0**.
- Yedek: `yedek/hayatimiz-oyun-yedek-2026-11-28-v0.4.5.zip`, 185 dosya, sürüm v0.4.5.

### JSON/CSV içe aktarma — v0.4.5 (28.11.2026)

- `/yonetim/veri-sagligi` içinde JSON yedeği seçildi: önizleme `2 videolar, 0 kullanicilar, 0 etkinlikler, 0 notlar, 0 aktiviteler` üretti.
- Onay kutusu işaretlenmeden `✅ Onayla ve Uygula` butonu **devre dışı**; `hyo_videos_v1` hâlâ yalnızca `Orijinal Oyun` kaydını içeriyordu (yazım **0**).
- Onay sonrası depolama `Geri Yüklenen Oyun`, `Yeni Oyun` olarak güncellendi, önizleme kapandı, geri bildirim göründü. Yeni konsol hatası **0**.
- Yedek: `yedek/hayatimiz-oyun-yedek-2026-11-28-v0.4.4.zip`, 184 dosya, sürüm v0.4.4.

### Alan sözlüğü kaldırıldı — v0.5.5 (29.11.2026)

- Öncesinde `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.5.4.zip` alındı: 187 dosya, `.env.local` dahil, sürüm v0.5.4; çekirdek dosyalar ve klasör yapısı doğrulandı.
- `/site-rehberi` ve üst menüde `Alan Sözlüğü` bağlantısı/kartı yok; sayfa metninde bu ifade geçmiyor. Başlık `Hayatımız Oyun - v0.5.5`.
- `/alan-sozlugu` doğrudan açıldığında o an HTTP **404** ve Next.js 404 ekranı göründü; `/site-rehberi`, `/oyun-arsivi` ve `/` normal açıldı (v0.5.6'da yönlendirme eklendi; aşağıya bakın).
- `/oyun-arsivi` korunan `select[name=sort] option` sayısı **9**; `.videoCard h3` ve `.metaLine span` yapısı korundu. Yeni konsol hatası **0** (404 isteği beklenen rota yanıtı).
- `npm run test:surum` → `Paket sürümü: v0.5.5`; `npm run build` → **39 statik sayfa**, 7 dinamik API rotası, hatasız. Depolama anahtarı silinmedi, kaldırma sırasında yeni yazım yapılmadı.

### Eski URL yönlendirmesi — v0.5.6 (29.11.2026)

- Öncesinde `yedek/hayatimiz-oyun-yedek-2026-11-29-v0.5.5.zip` alındı: 184 dosya, `.env.local` dahil, sürüm v0.5.5; çekirdek dosyalar ve klasör yapısı doğrulandı.
- `next.config.mjs` içine `redirects()` ile `/alan-sozlugu` → `/site-rehberi` kalıcı yönlendirme eklendi; bileşen veya rota geri getirilmedi.
- Tarayıcıda `/alan-sozlugu` açıldı: ağ kaydı **HTTP 308**, adres çubuğu `/site-rehberi`, başlık `Hayatımız Oyun - v0.5.6`, sayfada `Alan Sözlüğü` yazısı **yok**, konsol hatası **0**.
- `npm run test:surum` → `Paket sürümü: v0.5.6`; `npm run build` → hatasız, **39 statik sayfa** korundu.

### Haftalık özet paneli — v0.4.3 (28.11.2026)

- `/yonetim/haftalik-ozet` gerçek kayıtlarla açıldı: 3 aktivite (1'i 2020 tarihli) ve 2 yayından yalnızca güncel olanlar sayıldı.
- Kartlar `3 işlem`, `1 yeni video notu`, `1 yeni içerik önerisi`, `1 önümüzdeki yayın`, `1/2 tamamlanan video`, `1/2 favori/liste` üretti; günlük çubuklar `Paz 0 … Per 1, Cum 1, Cmt 1` oldu.
- Eski tarihli aktivite/not/yayın listelere girmedi; yeni konsol hatası **0**.
- Yedek: `yedek/hayatimiz-oyun-yedek-2026-11-28-v0.4.2.zip`, 178 dosya, sürüm v0.4.2.

### Komut paleti aksiyonları — v0.4.2 (28.11.2026)

- Ctrl+K ile palet açıldı, `The Last of Us` araması 4 sonuç üretti: video, seri ve 2 gerçek kayda bağlı aksiyon.
- “Favorilere ekle” aksiyonu `hyo_favoriler_v1` değerini `[\"v1\"]` yaptı ve palet içinde `✅ The Last of Us Part II • favoriler güncellendi.` gösterdi.
- “İzleme listesine ekle” aksiyonu `hyo_izleme_listesi_v1` değerini `[\"v1\"]` yaptı ve ayrı sonuç mesajı üretti. Geçersiz YouTube kimliğinden gelen harici kapak 404'ü geçerli gerçek kimlikle yeniden test edildi; 4xx isteği ve konsol hatası **0**.
- Yedek: `yedek/hayatimiz-oyun-yedek-2026-11-28-v0.4.1.zip`, 178 dosya, sürüm v0.4.1.

### RAWG karşılaştırma paneli — v0.4.1 (28.11.2026)

- `/yonetim/oyun-ekle` içinde gerçek RAWG API'siyle `The Last of Us Part II` karşılaştırıldı; 9 alan listelendi, 8'i `farklı` işaretlendi (başlık `aynı`).
- Yanıt gerçek kayıttan geldi: RAWG ID `51325`, slug `the-last-of-us-part-2`, çıkış `2020-06-19`, puan `8.8`, kapak ve platformlar dolu. Testte `/api/supabase` stub'landı, RAWG stub'lanmadı.
- “8 farkı forma uygula” sonrası form alanları (`seriesName`, kapak, tarih, tür, platform, puan, ID, slug) güncellendi, meta kaynağı `RAWG` oldu; `hyo_videos_v1` **değişmedi** (otomatik kayıt yok). Konsol hatası **0**.
- Yedek: `yedek/hayatimiz-oyun-yedek-2026-11-28-v0.4.0.zip`, 177 dosya, sürüm v0.4.0.

### Seri zaman çizelgesi — v0.4.0 (28.11.2026)

- 3 gerçek video ve 2 gerçek oynatma listesiyle `/seri-zaman-cizelgesi` açıldı; 2 seri, 2 sezon durakları üretildi.
- Duraklar gerçek tarihleriyle göründü: `The Last of Us • 14 Haziran 2013`, `Uncharted 4 • 10 Mayıs 2016`; tarihsiz sezon uyarısı **0**.
- İstemci tarafı gezinmede yeni konsol hatası **0** (ilk tam yüklemede eski dev sunucusunun 404 HTML'inden kaynaklanan tek hidrasyon uyarısı vardı; build çıktısında rota mevcut).
- Yedek: `yedek/hayatimiz-oyun-yedek-2026-11-28-v0.3.9.zip`, 174 dosya, sürüm v0.3.9.

### Veri bütünlüğü tarayıcısı — v0.3.9 (28.11.2026)

- Gerçek hatalı kayıtlarla (geçersiz `kisa` YouTube ID, yinelenen ID, boş tür, hayalet liste/not/favori kimliği) `/yonetim/veri-sagligi` açıldı.
- 5 grup, **21 kontrol**, **1 kritik**, **7 uyarı** üretildi; yeni `🔗 Bütünlük ve Bağlantılar` grubunda 6 kontrolün tamamı ilgili sayıları doğru bildirdi. Konsol hatası **0**.
- Yedek: `yedek/hayatimiz-oyun-yedek-2026-11-28-v0.3.8.zip`, 174 dosya, sürüm v0.3.8.

### Toplu düzenleme sihirbazı — v0.3.8 (28.11.2026)

- `/yonetim/mevcut-oyunlar` içinde 2 gerçek video satırından biri seçildi; “✏️ Alanları düzenle” sihirbazı açıldı.
- Alan `🎮 Tür`, yeni değer `Dram` seçildiğinde önizleme `The Last of Us Part II • Action → Dram` gösterdi; uygulandıktan sonra yalnızca seçili kayıt `Dram` oldu, diğer kayıt `Adventure` kaldı.
- Tek seferde `hyo_videos_v1` yazıldı, sihirbaz kapandı, toast `1 video için 🎮 Tür güncellendi.` üretti. Konsol hatası **0**.
- Yedek: `yedek/hayatimiz-oyun-yedek-2026-11-28-v0.3.7.zip`, 174 dosya, sürüm v0.3.7.

### Zaman damgalı notlar — v0.3.7 (28.11.2026)

- `/izle?id=v1` içinde not paneli açıldı; `infoDelivery` mesajıyla `currentTime:83` gelince etiket `01:23` oldu.
- Formdan `83` saniye ve gerçek not metni kaydedildi; `hyo_video_notlari_v1` içinde `videoId:'v1'`, `saniye:83` yazıldı, satır `▶ 01:23` olarak göründü.
- “Atla” düğmesi gerçek iframe'e `{"event":"command","func":"seekTo","args":[83,true]}` mesajını `https://www.youtube.com` origin'ine gönderdi. Konsol hatası **0**.
- Yedek: `yedek/hayatimiz-oyun-yedek-2026-11-28-v0.3.6.zip`, 173 dosya, sürüm v0.3.6.

### Favoriler ve izleme listesi — v0.3.6 (28.11.2026)

- `/oyun-arsivi` içindeki 2 gerçek video kartında `🤍 Favori` ve `➕ Listeye Ekle` düğmeleri göründü; tıklamalarla `hyo_favoriler_v1` ve `hyo_izleme_listesi_v1` anahtarları `["v1"]` olarak yazıldı, `aria-pressed` değerleri `true` oldu.
- `/izleme-listesi` sayfası 2 kart ve 3 bölüm başlığıyla açıldı; hayalet kayıt eklenmedi. Konsol hatası **0**.
- Yedek: `yedek/hayatimiz-oyun-yedek-2026-11-28-v0.3.5.zip`, 170 dosya, sürüm v0.3.5.

### İstatistik paneli — v0.3.5 (28.11.2026)

- `/yonetim/istatistikler` açıldı; 2 gerçek video kaydından `Toplam video 2`, `İzlenen 1`, `Devam eden 1`, `Bu yıl yayın 1`, `Kapaksız kayıt 1` doğrulandı.
- Tür/seri/yıl dağılımı için 6 gerçek çubuk satırı üretildi; örnek sayaç kullanılmadı. Konsol hatası **0** (tek 404, testte kullanılan geçersiz kapak URL'si).
- Yedek: `yedek/hayatimiz-oyun-yedek-2026-11-28-v0.3.4-1.zip`, 167 dosya, sürüm v0.3.4.

### Altı özellik için sürüm doğrulaması (28.11.2026)

- `npm run test:surum` geçti; paket sürümü `v0.3.4`. `npm run build` hatasız: Next.js 16.4.6 Turbopack, TypeScript 4ms, 35 statik sayfa.
- **A-4 oynatıcı:** `/izle?theater=1&speed=1.25&subtitle=tr&id=ScMzIvxBSi4` açıldı; iframe `enablejsapi=1`, altyazı parametresi ve tiyatro sınıfı göründü. `⏭️ Sonraki:` aynı iframe'i korudu, hız `postMessage` ile uygulandı, yeni sekme açılmadı.
- **A-7 etiket önerileri:** gerçek RAWG türü ve YouTube başlıklarından adaylar listelendi; onaylamadan form `tags` alanı değişmedi, “Tümünü onayla” yalnızca onaylananları ekledi.
- **B-1 yazım hatası:** `hyo_videos_v1` için `setItem` hatası simüle edildi; video/seri/takvim/Supabase çekimi dâhil tüm yollar uyarı verdi, state ve geri alma kaydı değişmedi.
- **A-11 seri çakışması:** gerçek liste adlarıyla çakışma satırları, skor/önerilen seri yan yana göründü; onay `hyo_seri_cakisma_kararlari_v1` yazdı ve video `seriesName` güncellendi; kararı kaldırınca otomatik eşleşme geri geldi.
- **A-8 bildirim:** kapalıyken zamanlayıcı **0**; opt-in düğmesiyle gerçek `hyo_events_v1` kaydı için 1405 dakika sonra (15 dakika kala) tek zamanlayıcı kuruldu, callback `⏰ Yayın hatırlatması` ve `The Last of Us • 3.Bölüm • 2026-11-29 20:00` üretti, etkinlik silinince `clearTimeout` **1** kez çağrıldı; tercih `hyo_bildirim_tercihi_v1`.
- **A-2 öneri kuyruğu:** editör video kaydı `hyo_icerik_onerileri_v1` kuyruğuna yazıldı, `hyo_videos_v1` değişmedi; editör onay/red düğmeleri devre dışıydı. Kurucu onayı videoları **2 → 3** çıkardı, kuyruğu **0**'ladı; red denemesinde kuyruk **0**, videolar **3** kayda kaldı ve red edilen öneri arşivde yok.
- Testlerde `/api/supabase` stub'ları kaldırıldı, 17 localStorage anahtarı temizlendi ve tüm test sekmeleri kapatıldı. Konsol hatası **0**, 4xx/5xx **0**; API anahtarları gösterilmedi.

### Seri/sezon kaydında yazım başarısızlığı uyarısı (28.11.2026)

- Yönetim oturumuyla `/yonetim/seriler?seri=Test%20Serisi` açıldı; iki gerçek YouTube kimlikli kayıt yüklendi: `a1` (`2024-01-01`, sezon 1) ve `b1` (`2023-01-01`, sezon 2). API istekleri stub ile yakalandı; uzak kayda dokunulmadı.
- `Storage.prototype.setItem` yalnızca `hyo_videos_v1` anahtarı için `QuotaExceededError` fırlatacak şekilde değiştirildi.
- `📅 Çıkış Tarihine Göre Güncelle ve Kaydet` tıklandı: `⚠️ Sezonlar kaydedilemedi; değişiklikler uygulanmadı.` göründü; localStorage `a1:1/1, b1:2/2` olarak kaldı, sezon girdileri değişmedi, `✅ ... kaydedildi` mesajı çıkmadı.
- `💾 Seriyi ve Sıralamayı Kaydet` tıklandı: `⚠️ Seri kaydedilemedi; değişiklikler uygulanmadı.` göründü; localStorage yine eski değerlerde kaldı.
- Depolama hatası kaldırılıp sayfa yeniden yüklendi. Aynı iki düğme normal akışta localStorage'ı `a1 → sezonNo:2 / seriesOrder:2`, `b1 → 1/1` olarak güncelledi ve sırasıyla `✅ "Test Serisi" sezonları çıkış tarihine göre güncellendi ve kaydedildi.` / `✅ "Test Serisi" serisi kaydedildi: 2 video.` mesajlarını gösterdi. Konsol hatası **0**.
- `npm run test:surum` geçti (`Paket sürümü: v0.2.8`). `npm run build` hatasız: `866ms`, TypeScript `4ms`, 33 statik sayfa. Test sekmesi kapatıldı; geçici kayıtlar temizlendi. API anahtarları gösterilmedi.

### Çıkış tarihi güncellemesinin otomatik kaydedilmesi (28.11.2026)

- Yönetim oturumuyla `/yonetim/seriler` açıldı; `Test Serisi` için ters sezon numaralı üç gerçek YouTube kaydı yüklendi: `Oyun C (2024, no:3)`, `Oyun A (2019, no:2)`, `Oyun B (2021, no:1)`.
- Seri seçildiğinde düğme metni `📅 Çıkış Tarihine Göre Güncelle ve Kaydet` olarak göründü.
- Düğmeye basıldı; **ayrıca kaydet düğmesi tıklanmadı**. localStorage doğrudan güncellendi: `a1 → sezonNo:1 / seriesOrder:1`, `b1 → 2/2`, `c1 → 3/3`.
- Ekran sezonlarını `Oyun A → Oyun B → Oyun C`, önizlemesini aynı sırada gösterdi ve `✅ "Test Serisi" sezonları çıkış tarihine göre güncellendi ve kaydedildi.` bildirimi göründü.
- `/seriler` kartı ve `/izle?series=Test%20Serisi&sort=az` aynı sırayı gösterdi.
- `npm run test:surum` geçti (`Paket sürümü: v0.2.7`). `npm run build` hatasız: `1411ms`, TypeScript `8ms`, 33 statik sayfa. Konsol hatası **0**, 13 localStorage anahtarının tamamı `null`, test sekmesi kapalı. API anahtarları gösterilmedi.

### Sezonları çıkış tarihine göre güncelleme (28.11.2026)

- Yönetim oturumuyla `/yonetim/seriler` açıldı. `Test Serisi` için üç gerçek YouTube kimlikli kayıt yüklendi: `Oyun C` (`2024-01-01`, eski `sezonNo: 3`), `Oyun A` (`2019-05-05`, eski `sezonNo: 2`), `Oyun B` (`2021-07-07`, eski `sezonNo: 1`). `youtubePublishedAt` değerleri ters verilerek `releaseDate` önceliği sınandı.
- İlk açılışta sezon paneli elle numaraya göre `Oyun B → Oyun A → Oyun C` gösterdi. `📅 Çıkış Tarihine Göre Güncelle` düğmesi sonrası sezonlar `Oyun A → Oyun B → Oyun C`, önizleme de aynı sırada oldu.
- Kayıt sonrası localStorage doğrulandı: `a1 → sezonNo: 1 / seriesOrder: 1`, `b1 → sezonNo: 2 / seriesOrder: 2`, `c1 → sezonNo: 3 / seriesOrder: 3`.
- `Tarih Serisi` (sezon numarası yok) ilk açılışta `Tarih A (2017) → Tarih B (2023)` olarak sıralandı; numarasız kayıtların varsayılan çıkış tarihi sırası doğrulandı.
- `/seriler` kartı `🎞️ 1. Sezon · Oyun A`, `🎞️ 2. Sezon · Oyun B`, `🎞️ 3. Sezon · Oyun C`; `/izle?series=Test%20Serisi&sort=az` grup sırası `Oyun A → Oyun B → Oyun C` oldu.
- `npm run test:surum` geçti (`Paket sürümü: v0.2.6`). `npm run build` hatasız: `823ms`, TypeScript `4ms`, 33 statik sayfa. Konsol hatası **0**, 13 localStorage anahtarının tamamı `null`, test sekmesi kapalı. API anahtarları gösterilmedi.

### Yönetim seri seçimi ve sezon düzenleme (28.11.2026)

- Yönetim oturumuyla `/yonetim/seriler` açıldı; üç gerçek YouTube kimlikli kayıt yüklendi: `Uncharted` (2 oyun: `Uncharted 1`, `Uncharted 2`) ve `Call of Duty` (1 oyun: `Call of Duty 1`).
- Soldan `Call of Duty` seçilince tablo ve önizleme yalnızca `🔴 Call of Duty 1 Türkçe 1.Bölüm` gösterdi; `Uncharted` seçilince yalnızca iki Uncharted oyunu geldi. Varsayılan kapsam düğmesi `🎬 Bu Serinin Oyunları` işaretli.
- Her oyunun sezon adı inputunda doğru değerler göründü (`Uncharted 1`, `Uncharted 2`); sezon panelinde `🎞️ 1. Sezon · Uncharted 1`, `🎞️ 2. Sezon · Uncharted 2` sıralandı.
- `Uncharted 2` sezon adı `Uncharted 3` yapıldı ve `Uncharted 1` sezonu aşağı taşındı. Kayıt sonrası localStorage: `u1 → sezonAdı: Uncharted 1, sezonNo: 2`, `u2 → sezonAdı: Uncharted 3, sezonNo: 1`; `seriesOrder` değişmedi.
- `/seriler` sayfası aynı sezonları ve `/izle?series=Uncharted&sort=az` aynı grup sırasını gösterdi. `📦 Tüm Videolar (Taşıma)` düğmesi diğer serileri görünür kıldı.
- `npm run test:surum` geçti (`Paket sürümü: v0.2.5`). `npm run build` hatasız: `802ms`, TypeScript `4ms`, 33 statik sayfa. Konsol hatası **0**, 13 localStorage anahtarının tamamı `null`, test sekmesi kapalı. API anahtarları gösterilmedi.

### Seri başlığı, yönetim bağlantısı ve üst sıralama (28.11.2026)

- `/seriler` içine iki gerçek YouTube kimliğiyle veri yüklendi: `Z Oyunu Serisi / Z Oyunu 1` (`2025-05-01`), `A Oyunu Serisi / A Oyunu 2` (`2024-03-01`).
- `?sort=az` → kart sırası `🎬 A Oyunu Serisi` → `🎬 Z Oyunu Serisi`. `?sort=series` → `🎬 Z Oyunu Serisi` → `🎬 A Oyunu Serisi`; yani “Seri sırasına göre” artık oyun numarasına göre çalışıyor (önce A-Z ile aynıydı).
- Herkese açık görünümde `.premiumSeriesCard h3 a` href değeri `/izle?series=A%20Oyunu%20Serisi&sort=az` / `/izle?series=Z%20Oyunu%20Serisi&sort=az`. Başlığa tıklanınca adres `/izle?series=Z%20Oyunu%20Serisi&sort=az` oldu.
- Yönetim oturumu (`hyo_session_v1`, kurucu e-postası) ile kart başlığı ve `🛠️ Seriyi Düzenle` bağlantısı `/yonetim/seriler?seri=Z%20Oyunu%20Serisi` adresini verdi. Başlığa tıklanınca sayfa `Z Oyunu Serisi Düzenle` başlığıyla açıldı, `.seriesItem.active` → `Z Oyunu Serisi`, istatistikler `1 ✅ Seçili Oyun`.
- Sezon sıralama seçicisi artık `.premiumSeriesHead` içinde, `h3` başlığının hemen altında (seçici `top` ≈ başlık `top` + 49px); üç seçenek korundu.
- `npm run test:surum` geçti (`Paket sürümü: v0.2.4`). `npm run build` hatasız: `847ms`, TypeScript `4ms`, 33 statik sayfa. `next build` sonrası ilk dev yüklemesinde geçici bir `_next/static/chunks` 404'ü görüldü; taze sekmede konsol hatası **0** ile tekrar kontrol edildi. Test sonrası 13 localStorage anahtarının tamamı `null`, test sekmesi kapalı; API anahtarları gösterilmedi.

### Seri kartında sezon sıralaması seçicisi (28.11.2026)

- `/seriler` sayfasına 4 gerçek YouTube kimliğiyle `Uncharted` verisi yüklendi: `Uncharted 2` bölümleri `2026-01-01/02`, `Uncharted 1` bölümleri `2026-02-01/02` tarihli. Her seri kartında `select[name=sezon-siralama]` ve seçenekler `🎮 Oyun sırası`, `📅 Çıkış tarihi`, `🔤 A-Z` göründü; `aria-label` değeri `Uncharted sezon sıralaması`.
- **Varsayılan (Oyun sırası):** `.seasonTitle b` → `🎞️ 1. Sezon · Uncharted 1`, `🎞️ 2. Sezon · Uncharted 2: Among Thieves`; satırlar `Uncharted 1 (1,2) → Uncharted 2 (1,2)`.
- **Çıkış tarihi:** select değeri native `change` olayıyla `tarih` yapıldı. Sıra `🎞️ 1. Sezon · Uncharted 2: Among Thieves` (2026-01-01) → `🎞️ 2. Sezon · Uncharted 1` (2026-02-01) oldu; satırlar da aynı sırayı izledi. Sezon numaraları yeni sıraya göre yeniden atandı.
- **A-Z:** sıra `Uncharted 1 → Uncharted 2: Among Thieves` oldu.
- **Açık sezon kalıcılığı:** varsayılan sırada `Uncharted 1` sezonu açıldı; çıkış tarihi sıralamasında 2. sezona taşınmasına rağmen `.seasonRows.hidden === false` kaldı. Sezon anahtarı `ad` olduğu için açık/kapalı durum sıralama değişiminde korundu.
- **Yalıtım:** aynı veriyle `/izle?series=Uncharted&sort=az` açıldı; `.episodeGroupTitle` ve 4 `.episodeRow` yine oyun sırasında (`Uncharted 1 → Uncharted 2`) göründü. Kart içi seçim gömülü oynatıcıyı etkilemedi.
- Tarayıcıda `document.title = "Hayatımız Oyun - v0.2.3"`, üst bar `v0.2.3 • Videolar`, konsol hatası **0**. `npm run test:surum` geçti (`Paket sürümü: v0.2.3`); `npm run build` hatasız: `941ms`, TypeScript `4ms`, 33 statik sayfa. Test sonrası 13 localStorage anahtarının tamamı `null`, test sekmesi kapalı; API anahtarları gösterilmedi.

### Sezon sırası: video eşleşmesi ve yayın tarihi (28.11.2026)

- **Senaryo 1 — çakışan liste + ters tarih:** 4 gerçek YouTube kimliğiyle `hyo_videos_v1` yüklendi. `Uncharted 2` bölümleri `2026-01-01/02`, `Uncharted 1` bölümleri `2026-02-01/02` tarihliydi; bir video hem `Uncharted 1` hem `Uncharted 2: Among Thieves` listesindeydi, `Uncharted 1` listesi dizide önce geliyordu. `/seriler` sonucu: sezonlar `🎞️ 1. Sezon · Uncharted: Drake's Deception` → `🎞️ 2. Sezon · Uncharted 2: Among Thieves`; satırlar `Uncharted 1 (1,2)` → `Uncharted 2 (1,2)`. Çakışan video alfabetik `Uncharted 1` yerine başlıkla eşleşen `Uncharted 2` sezonuna kondu. Daha eski tarihli 2. oyun, videoların başlığından türetilen oyun numarası nedeniyle öne geçmedi.
- Aynı veriyle `/izle?series=Uncharted&sort=az`: `.episodeGroupTitle` ve 4 `.episodeRow` aynı sırada; açılışta aktif satır `Uncharted: Drake’s Deception 1. bölüm`, iframe doğru gerçek kimlikten geldi.
- **Senaryo 2 — numarasız sezonlarda tarih:** liste ve oyun numarası olmadan `Test Serisi Z Oyunu Bölüm 1` (`2025-06-01`) ve `Test Serisi A Oyunu Bölüm 1` (`2024-03-01`) yüklendi. `/seriler` sezonları `1. Sezon · Test Serisi A Oyunu Bölüm 1` → `2. Sezon · Test Serisi Z Oyunu Bölüm 1` oldu; yayın tarihi eşitlik bozucu olarak çalıştı.
- `npm run test:surum` geçti (`Paket sürümü: v0.2.2`). `npm run build` hatasız: `935ms`, TypeScript `4ms`, 33 statik sayfa. Tüm adımlarda konsol hatası **0**; `/api/supabase` isteği yakalanmadı. Test sonrası 13 localStorage anahtarının tamamı `null`, test sekmesi kapatıldı; API anahtarları gösterilmedi.

### Sürüm artırma kuralı ve tek kaynak (28.11.2026)

- `npm run test:surum` geçti: `v0.2.0 → v0.2.1`, `v0.2.8 → v0.2.9`, `v0.2.9 → v0.3.0`, `v0.9.9 → v1.0.0`, `0.2.9 → v0.3.0`; geçersiz `v0.2` biçimi hata verdi. Test ayrıca `lib/constants.js` içinde `package.json` importunu ve `VERSION` sabitinin `v${paket.version}` şablonunu kullandığını doğruladı.
- `npm run surum:artir` çalıştırıldı; `package.json` sürümü `0.2.0 → 0.2.1` oldu. İkinci `npm run test:surum` çıktısı `Paket sürümü: v0.2.1` verdi.
- `npm run build` hatasız: `✓ Compiled successfully in 1681ms`, TypeScript `11ms`, `✓ Generating static pages using 15 workers (33/33) in 444ms`; 33 statik sayfa.
- Tarayıcıda `/ana-sayfa`, `/seriler`, `/status`, `/site-rehberi` kontrol edildi: her birinde `document.title = "Hayatımız Oyun - v0.2.1"`, üst bar `v0.2.1 • Videolar` ve sayfa rozeti `v0.2.1` göründü. Görünür `v0.2.0` rozeti sayısı **0**, konsol hatası **0**. Test sekmesi kapatıldı; localStorage test anahtarı yazılmadı, uzak kayıt/deploy/commit/push değişmedi.

### Gömülü /izle oynatıcı ve oyun-bölüm otomatik sırası (28.11.2026)

- Referans kuralı gereği `https://hayatimiz-oyun-youtube-arsivi.vercel.app/seriler` yeniden açıldı; başlık `Hayatımız Oyun - v4.0.1` görüldü, genel seri kartı/izleme seçicileri bu genel sayfada mevcut değildi. Yerel davranış gerçek yerel kayıtlarla doğrulandı.
- `npm run build` hatasız: `✓ Compiled successfully in 2.1s`, `✓ Generating static pages using 15 workers (33/33) in 436ms`; 33 statik sayfa.
- **Kasıtlı karışık test verisi:** 3 oyun ve 6 video, dizi içinde `Uncharted 3 → Uncharted 2 → Uncharted 1`, oyun içinde `3.Bölüm → 1.Bölüm → 2.Bölüm` sırasıyla `hyo_videos_v1`'e yazıldı; oyun adları yerel test oynatma listeleri (`PL_test_*`, gerçek liste alan yapısıyla) ile eşleştirildi, `hyo_seri_duzeltme_v3` işareti kondu.
- **/seriler:** sezon başlıkları `1. Sezon · Uncharted 1`, `2. Sezon · Uncharted 2: Among Thieves`, `3. Sezon · Uncharted 3: Drake's Deception`; satırlar `Uncharted 1 (1,2,3) → Uncharted 2 (1,2) → Uncharted 3 (1)` dizildi. `Tüm Seriyi İzle` bağlantısı `/izle?series=Uncharted&sort=az` olarak kaldı.
- **/izle gömülü oynatıcı:** `.episodeGroupTitle` ile 3 oyun başlığı yukarıdaki sırada göründü; 6 `button.episodeRow` satırı oyun içinde 1'den başlayan bölüm numaralarıyla listelendi. Açılışta aktif satır `Uncharted 1 1. bölüm`, iframe `https://www.youtube.com/embed/dQw4w9WgXcQ`, "Sonraki" düğmesi `Uncharted 1 Türkçe 2.Bölüm` oldu.
- **Aynı oynatıcıda geçiş:** 4. satır (2. oyunun 1. bölümü) tıklandığında URL `...&id=test_jfKfPfyJRdk` oldu, iframe ikinci oyunun gerçek YouTube kimliğine geçti, aktif satır doğru update edildi; `window.__gomluTestSentinel` değeri `korundu` kaldı (tam sayfa yenilenmesi yok), oynatıcı/hero içinde harici `youtube.com/watch` bağlantısı **0**.
- **Oyun sınırı:** 1. oyunun 3. (son) bölümünden `⏭️ Sonraki` tıklandığında 2. oyunun 1. bölümüne geçildi; iframe `embed/jfKfPfyJRdk`, aktif satır doğru. Ayrı bir ölçümde `scrollY=320` öncesi/sonrası aynı kaldı. `/api/supabase` isteği yakalanmadı; uzak kayda yazılmadı.
- Tüm adımlarda konsol hatası **0**. Test sonrası 13 `localStorage` anahtarı `null` doğrulandı, test sekmesi kapatıldı; API anahtarları, deploy, commit ve push değişmedi.

### Seriler sayfası akordeon görünümü ve sabit filtre (28.11.2026)

- `npm run build` hatasız: son çalışma `✓ Compiled successfully in 6.0s`, `✓ Generating static pages using 15 workers (33/33) in 3.8s` (akordeon sonrası ilk çalışma 12.0s); 33 statik sayfa üretildi.
- `/seriler` içinde gerçek kaynak kimlikleriyle 3 sezon ("Uncharted 1", "Uncharted 2: Among Thieves", "Uncharted 3: Drake's Deception") ve 6 video geçici olarak yüklendi; `hyo_seri_duzeltme_v3` işaretiyle otomatik düzeltme devre dışı bırakıldı.
- **Kapalı varsayılan:** ilk açılışta `seasonTitle b` 3 başlık gösterdi, `.seasonRows` öğelerinin 3'ü `hidden`, 0'ı görünür; `document.scrollHeight=1279`. `Tüm sezonları aç` tıklandığında 3 satır görünür, yükseklik `1609`; tekrar kapatılınca 3 satır gizli, yükseklik `1279`. Tek sezon başlığı açıldığında ilk görünür satır `🎮 Uncharted 1 Türkçe 1.Bölüm`, `aria-expanded=true` doğrulandı. Test seçicileri `.seasonTitle b` ve `.seasonRows .premiumLine` korundu.
- **Sabit filtre:** `1000px` genişlikte `.topbar bottom=112`, `.seriesSortPanel computed position=sticky`. `scrollY=487` sonrası filtre paneli `top=126`, üst bar ile çakışma **0**. `@media (max-width:860px)` için üst bar `position:sticky; top:8px` olarak geri getirildi; marka metni/gölge rozeti gizlenip kategoriler yatay kaydırmalı ikinci satıra alındı, filtre paneli `top:108px` olarak ayarlandı. 1000px ölçümde üst bar yüksekliği 98px, filtre `top=126`, çakışma **0**.
- Tüm adımlarda konsol hatası **0**. Test sonrası `localStorage` anahtarları temizlendi, test sekmesi kapatıldı; Supabase/API anahtarları, uzak kayıt, deploy, commit ve push değişmedi.

### Seri kaydı, seri taşıma ve F5 kalıcılığı (28.11.2026)

- `npm run build` hatasız: `✓ Compiled successfully in 2.1s`, `✓ Generating static pages using 15 workers (33/33) in 839ms`; 33 statik sayfa ve 6 dinamik API rotası üretildi.
- **Video formu:** `/yonetim/oyun-duzenle?id=yt_test_edit` içinde `Eski Seri` kaydı formda `Yeni Seri` olarak değiştirildi. Kaydetme sonrası `hyo_videos_v1` → `seriesName:'Yeni Seri'`, `seriElle:true`, `seriesOrder:'1'`; rota `/yonetim/mevcut-oyunlar`a döndü. F5 sonrası kayıt `['Yeni Seri', true]` olarak korundu; `hyo_seri_duzeltme_v3` işareti `v3`. Temiz yeniden yüklemede konsol hatası **0** (ilk ölçümde test aracının doğrudan DOM değeri değiştirmesi kaynaklı React uyarıları görüldü, gerçek kullanım akışında tekrarlanmadı).
- **Başlangıç düzeltmesi tek seferlik:** `hyo_seri_duzeltme_v3` kaldırılıp gerçek YouTube listesiyle eşleşen kayıt açıldığında eski eşleşme bir kez uygulanıp işaret yazılıyor; işaret varken F5/rota değişiminde otomatik eşleşme tekrar çalışmıyor.
- **Seri panelinde taşıma:** `/yonetim/seriler` açıldığında `Eski Seri` ve `Hedef Seri` kayıtlarının ikisi de tabloda göründü (artık başka serideki videolar gizli değil). `Hedef Seri` seçildi, `Oyun A` satırı işaretlenip `💾 Seriyi Kalıcı Kaydet` tıklandı. Sonuç: `vA → Hedef Seri / sıra 2 / seriElle:true`, `vB → Hedef Seri / sıra 1 / seriElle:true`; video kayıtları silinmedi. `🔎 Video ara` ve `✅ Bu Seri / Serisiz Olanları Seç` kontrolleri eklendi. Supabase isteği stub'landı, uzak kayda dokunulmadı. Test sonrası 13 `localStorage` anahtarı (`hyo_seri_duzeltme_v3` dahil) `null` doğrulandı, test sekmesi kapatıldı.

### Yönetim silme/düzenleme, sabit sekmeler ve gerçek logo (28.11.2026)

- `npm run build` hatasız: son çalışma `✓ Compiled successfully in 867ms`, `✓ Generating static pages using 15 workers (33/33)` (logo/ikon değişikliği sonrası ilk çalışma 1398ms); build çıktısında `/icon.png`, `/apple-icon.png` ve `/yonetim/oynatma-listeleri` yer aldı. Eski yer tutucu `app/icon.svg` kaldırıldı.
- **Logo ve sekme ikonu:** `/ana-sayfa` başlığında yalnızca `link[rel=icon] → /icon.png` (`type=image/png`, `sizes=64x64`) ve `link[rel=apple-touch-icon] → /apple-icon.png` (`180x180`) kaldı. `.brandMark img` `naturalWidth=64`, `alt="Hayatımız Oyun logosu"`, `src` Next optimized `/_next/image?url=%2Fhayatimiz-logo.png...`; `.brandMark` computed `background-image: none`, `box-shadow: none`. PNG köşe pikseli `A=0` (şeffaf); üretilen dosyalar `public/hayatimiz-logo.png` 512×512, `app/icon.png` 64×64, `app/apple-icon.png` 180×180.
- **Sabit üst bar ve sekmeler:** `/ana-sayfa` içinde `window.scrollTo(0,900)` sonrası `.topbar` `position: sticky`, `top=14`. `/yonetim/oynatma-listeleri` içinde 18 geçici listeyle sayfa uzatıldı; ilk ölçümde 1000px genişlikte `.adminNav cssTop=118px` iken üst bar altı `147.5px` olduğu için çakışma görüldü. CSS `top:160px` (≤1180px) / `190px` (≤760px) olarak düzeltildi; yeniden ölçümde `scrollY=1211`, `.adminNav top=170`, `topbarBottom=147.5` → çakışma **0**, `position: sticky`.
- **Seri düzenleme/çıkarma/silme:** `/yonetim/seriler` yetkisi geçti, başlık `🎬 Seriler`; `It Takes Two` seçilince `🗑️ Seriyi Sil` butonu 2 yerde göründü. Önizlemede 2 satır vardı; her satırda `✏️ Düzenle` bağlantısı `/yonetim/oyun-duzenle?id=yt_egg` / `?id=yt_itt2` ve `➖ Seriden Çıkar` butonu bulundu. `window.confirm` stub'landı; ilk satırdaki çıkarma sonrası `hyo_videos_v1` kaydı `yt_egg → seriesName:'', seriesOrder:'', seriElle:true`, önizleme 1 satıra indi. Ardından `Seriyi Sil` tıklandı; `yt_itt2` de serisiz kaldı, önizleme 0 satır, `A Way Out` serisi korundu. Video kayıtları silinmedi.
- **Videolar paneli:** `/yonetim/mevcut-oyunlar` başlığı `🎬 Videolar`; ilk 3 satırın her birinde `Düzenle`, `Kopyala`, `Sil` aksiyonları doğrulandı (mevcut akış korundu).
- **Oynatma listesi düzenleme/silme:** `/yonetim/oynatma-listeleri` içinde 2 gerçek kimlikli geçici liste satırında `↑ ↓ ✏️ Düzenle 🗑️ Sil` ve gerçek YouTube URL'leri göründü. `Uncharted Serisi` satırında düzenleme açıldı, ad `Uncharted Düzenlendi` yapıldı; `hyo_oynatma_listeleri_gorunumu_v1` → `{adlar:{PLZooU8test1:'Uncharted Düzenlendi'}, gizli:[]}` yazıldı ve satır anında yenilendi. `Spiderman Serisi` silindi; `gizli:['PLf_Kh0test2']` yazıldı, yönetim listesi tek satıra indi. `/koleksiyonlar` kartları `📺 Uncharted Düzenlendi`, `📺 Macera` oldu; YouTube kaynağına yazılmadı. Yerel/grafik olmayan listeler için `YouTube ↗` yerine `Yerel liste` gösteriliyor.
- Test sırasında `/api/supabase` isteği tarayıcıda stub'landı; uzak kayda dokunulmadı. Tüm adımlarda konsol hatası **0**. Test sonrası 13 `localStorage` anahtarı (yeni `hyo_oynatma_listeleri_gorunumu_v1` dahil) `null` olarak doğrulandı, 3 test sekmesi kapatıldı. API anahtarları gösterilmedi; deploy, commit ve push yapılmadı.

### Seri eşleşmesi, harf dizini, seri oynatma ve yönetim sıralaması (28.11.2026)

- `npm run build` hatasız (`✓ Compiled successfully in 1467ms`); yeni `/yonetim/oynatma-listeleri` rotası build çıktısında göründü. `/ana-sayfa`, `/oyun-arsivi`, `/seriler`, `/koleksiyonlar`, `/yayin-takvimi`, `/status`, `/site-rehberi`, `/yonetim`, `/yonetim/mevcut-oyunlar`, `/yonetim/seriler`, `/yonetim/oynatma-listeleri`, `/giris-yap` → 12/12 HTTP **200**.
- **Yanlış seri eşleşmesi:** geçici kayıt `It Takes Two || A Way Out Easter Egg Odası` (eski `seriesName: A Way Out`) `/seriler` açılışında otomatik olarak `It Takes Two` serisine geçti; `seasonTitle b` `🎞️ 1. Sezon · It Takes Two`, `seasonRows .premiumLine` satırı başlığı içerdi. `A Way Out 1.Bölüm Türkçe` ayrı `A Way Out` serisinde kaldı. `localStorage` kayıtları `__It Takes Two, It Takes Two, A Way Out__` olarak yazıldı. Gerçek liste kimliği (`4car06409LM` → `Spiderman Serisi`) eşleşmesi olduğunda liste eşleşmesi başlık tahminine baskın çıktı; bu beklenen önceliktir.
- **Harf dizini kaldırıldı:** sayfa metninde `Seri Harfine Git` **0** kez geçti, `.alphaIndex` anchor'ı yok; `.seriesSortPanel input[name=q]` mevcut. `?q=A%20Way` ile yalnızca `A Way Out` seri kartı kaldı; yönetim seri aramasında `A Way` yazınca `.seriesItem` sayısı **1** oldu.
- **Tüm Seriyi İzle:** ilk seri kartının birincil bağlantısı `/izle?series=It%20Takes%20Two&sort=az`; `/izle?series=It%20Takes%20Two` başlığı `It Takes Two`, açıklaması `2 gerçek video sırayla oynatılır`, iframe `https://www.youtube.com/embed/4car06409LM`, bölüm listesi 2 satır (`1 …Easter Egg Odası`, `2 It Takes Two 2.Bölüm Türkçe`), sonraki bölüm bağlantısı `/izle?series=It%20Takes%20Two&id=yt_itt2` oldu. Boş durum görünmedi.
- **Yönetim seri sırası:** `/yonetim/seriler` yetki kontrolü geçti, başlık `🎬 Seriler`, seri arama alanı ve 3 seri butonu göründü. `It Takes Two` seçilince önizlemede 2 satır, `draggable="true"`, sıra input'u ve ↑/↓ düğmeleri oluştu. HTML5 `dragstart → dragover → drop` olayları arasında gerçekçi gecikme bırakıldı; önizleme sırası `Easter Egg → 2.Bölüm` iken `2.Bölüm → Easter Egg` olarak değişti. Sıralama yapılırken Supabase yazımı tetiklenmedi (kayıt düğmesi tıklanmadı).
- **Yönetim video sırası ve araması:** `/yonetim/mevcut-oyunlar` başlığı, video arama alanı, durum seçenekleri ve `elle/az/za` sıralama modu göründü; satırlar `draggable="true"`. Supabase isteği tarayıcıda stub'landı (uzak kayda dokunulmadı). 3. satır 1. satıra sürüklendi; `hyo_videos_v1` sırası `yt_egg, yt_itt2, yt_awo → yt_awo, yt_egg, yt_itt2` oldu ve görünen tablo aynı sırayı gösterdi. `A Way Out` araması 3 satırı 2'ye indirdi.
- **Yönetim oynatma listeleri:** ilk denemede rota dosyası eksik olduğu için 404 oluştu; `app/yonetim/oynatma-listeleri/page.js` eklendikten sonra başlık `📺 Oynatma Listeleri`, arama alanı ve 2 gerçek liste kimliğine sahip satır (`draggable="true"`, gerçek YouTube URL'leri) render edildi. Sürükle-bırak sonrası `hyo_oynatma_listeleri_v1` sırası `PLZooU8… → PLf_Kh0…`oldu; `/koleksiyonlar` ve yönetim paneli aynı sırayı gösterdi (alfabetik yeniden sıralama kaldırıldı). `Uncharted` araması listeyi tek satıra indirdi.
- Test sonrası `hyo_videos_v1`, `hyo_session_v1`, `hyo_activity_v1`, `hyo_oynatma_listeleri_v1`, `hyo_duzenleme_takibi_v1`, `hyo_youtube_durum_v1`, `hyo_youtube_sync_v1`, `hyo_seri_duzeltme_v3`, `hyo_seri_cakisma_kararlari_v1` anahtarları silindi, test sekmesi kapatıldı. API anahtarları gösterilmedi; uzak kayıt, deploy, commit ve push değişmedi.

### 1920×1080 geri bildirimi — genişlik, menü ayrımı, kapak, parlaklık (28.11.2026)

- Kullanıcı 1886×907 ekran görüntüsünde sağ/sol boşluk, orta kategori ile sağ alanın birleşmesi, son videoda kapak olmaması ve aşırı koyuluk bildirdi. Ekran görüntüsü bu oturumda görsel olarak okunamadı; düzeltmeler CSS ölçümleri ve DOM doğrulamasıyla kontrol edildi.
- `npm run build` hatasız (`✓ Compiled successfully in 865ms`). `.topbar` computed `max-width: none`, `.mainContent` genişliği görünüm genişliğine eşit (1000 px test görünümünde 991 px / 996 px ölçüldü); 1920 px'te kenar boşlukları `26px` olacak şekilde sabitlendi, `1560px` sınırı kaldırıldı.
- Orta menü `justify-self: center` + `margin: 0 auto` ile ayrı panelde; sağ oturum alanında `border-left: 1px` ve `padding-left: 16px` var. `max-width:1180px` kırılımında ayırıcı kapatılıyor ve menü sola hizalanıyor; 1000 px test görünümünde menü bitişi `x=659`, sağ alan başlangıcı `x=706` (47 px boşluk), yatay taşma **0**.
- Yeni palet: `body` `rgb(11, 17, 32)`, panel gradyanı `rgba(26,36,58,.94) → rgba(16,24,41,.9)`, hero gradyanı ve radyal ışıklar açıldı; kapak karartma katmanı `rgba(4,7,15,.55)` yerine `rgba(4,7,15,.28)` kullanıyor.
- Kapak alanı boş, yalnızca `youtubeUrl: https://www.youtube.com/watch?v=4car06409LM` olan geçici kayıtta `VideoCard` `<img src="https://i.ytimg.com/vi/4car06409LM/hqdefault.jpg">` render etti; `youtubeId` olmasa bile gerçek URL'den kimlik çıkarıldı, sahte/demo kapak üretilmedi. Son build `✓ Compiled successfully in 875ms`. 1920 px CSS simülasyonunda topbar `x=26`, genişlik `1868`, menü `602–1318`, oturum alanı `1606–1881`, `border-left: 1px`, `.mainContent` genişliği `1920`, body `rgb(11,17,32)`. Konsol hatası **0**, geçici kayıt ve test sekmeleri temizlendi, uzak kayıt/deploy değişmedi.

### Koyu premium arayüz — tüm site (28.11.2026)

- `npm run build` hatasız tamamlandı (`✓ Compiled successfully in 742ms`). Yeni tasarım katmanı yalnızca `app/globals.css`, `components/layout/TopBar.js` ve `components/site/VideoCard.js` dosyalarında; veri/rota kodu değişmedi.
- Computed-style doğrulaması: `body` zemin `rgb(6, 9, 17)`, üst bar `rgba(9, 13, 25, 0.82)` + blur, aktif menü ve `.btn.primary` `linear-gradient(135deg, rgb(99,102,241), rgb(139,92,246), rgb(192,132,252))`, hero başlık `48.576px`, rozet `text-transform: uppercase`, video kartı yeni gradyan yüzey, sezon bloğu `rgba(5, 9, 18, 0.5)`, yönetim hero `border-radius: 24px`.
- Geçici 3 gerçek YouTube kimliği (`OWdZcGf96JA`, `LKvfwyzBuNU`, `4car06409LM`) ile `/oyun-arsivi` 3 kart, 1 kırmızı canlı rozeti; `/seriler` 2 seri kartı ve 3 sezon satırı render etti. `/yonetim` 13 yönetim menü maddesi ve 1 aktif madde gösterdi.
- `/ana-sayfa`, `/oyun-arsivi?sort=newest`, `/seriler`, `/koleksiyonlar`, `/yayin-takvimi`, `/status`, `/site-rehberi`, `/yonetim`, `/yonetim/mevcut-oyunlar`, `/giris-yap` rotalarının tamamında `scrollWidth - clientWidth = 0` (yatay taşma yok); konsol hatası **0**.
- Ekran görüntüleri alındı fakat bu oturumda görsel okuma desteklenmediği için kararlar DOM/computed-style ölçümleriyle verildi; 9 test localStorage anahtarı silindi (`null`), tüm test sekmeleri kapatıldı, uzak kayıt/deploy değişmedi.

### Videolar: en eski / en yeni YouTube sıralaması (28.11.2026)

- `FilterPanel` sıralama select'inde **9 değer** doğrulandı: `akilli, az, za, numeric, series, status, new, old, newest`. Yeni seçenekler `📅 En Eski YouTube Yayını` ve `🆕 En Yeni YouTube Yayını (Canlılar Önce)`; mevcut 7 seçenek korundu.
- Geçici 4 gerçek biçimli kayıtle (2 canlı, 2 video; YouTube tarihleri `2026-01-01`, `2026-03-01`, `2026-05-01`, `2026-06-01`) `?sort=old` sıralaması `Live A(01) → Video C(03) → Live B(05) → Video D(06)` oldu: canlı/video ayrımı yapılmadan eskiden yeniye doğru sıralandı.
- `?sort=newest` sıralaması `Live B(05) → Live A(01) → Video D(06) → Video C(03)` oldu: canlı yayınlar kendi içinde yeniden eskiye, ardından normal videolar yeniden eskiye geldi. Daha yeni bir normal video olsa bile canlılar üstte kaldı; gerçek `canliYayin` bayrağı değiştirilmedi.
- `VideoCard` üzerinde **2** `🔴 Canlı Yayın` rozeti ve `Cuma, 1 Mayıs 2026` / `Perşembe, 1 Ocak 2026` biçiminde uzun Türkçe YouTube tarihi göründü. Konsol hatası **0**; `npm run build` hatasız; geçici `hyo_videos_v1` kaydı silindi (`null`), test sekmesi kapatıldı, uzak kayıt/deploy değişmedi.

### Kanal çekimi + dizi/sezon düzeltmesi (28.11.2026)

- **Canlı yayın + videolar liste başarısızlığından bağımsız eklendi:** `/yonetim` → `📥 YouTube Kanalını Çek` gerçek kanal kimliğiyle (`UCkzOmlfOsJDvOjAStzjy1pg`) stub’landı; kanal ucu 5 video (1 canlı: `4car06409LM`, 4 uzun video) döndü, liste ucu `ok:false` (kota mesajı) verdi. `hyo_videos_v1` **5 kayıt**, `hyo_oynatma_listeleri_v1` **1 kayıt** (önceden kayıtlı gerçek liste korundu), sync metasında `eklenen:1`, `listeSayisi:0`, `listeUyarisi` dolu, yönlendirme `/yonetim/duzenleme-takibi`, konsol hatası **0**. `Promise.all` yerine `Promise.allSettled` kullanıldığı için liste hatası video eklemeyi engellemiyor.
- **Dizi/sezon görünümü:** liste ucu başarılıyken gerçek liste adlarıyla `PLf_Kh0_XAIQs / Uncharted Serisi`, `PLNYgCK3dmw38 / Uncharted: Drake's Fortune`, `PLE7rJkg5UzuU / Uncharted 2: Among Thieves`, `PLIMVGOjGNkIM / Call of Duty Modern Warfare I (2019)`, `PLMx3Grl9ZQSM / Assassin's Creed Odyssey`, `PLZooU8yWaIkwIIXoSyX6Ch1C7ZVv11TKa / Spiderman Serisi` kullanıldı. `/seriler` kartları `Assassin's Creed / Call of Duty / Spider-Man / Uncharted`; sezon satırları `🎞️ 1. Sezon · Assassin's Creed Odyssey`, `🎞️ 1. Sezon · Call of Duty Modern Warfare I (2019)`, `🎞️ 1. Sezon · Uncharted: Drake's Fortune`, `🎞️ 2. Sezon · Uncharted 2: Among Thieves` olarak render edildi (toplam 5 video satırı). `… Serisi` listeleri franchise, diğer gerçek listeler sezon; videolar bölüm. `/koleksiyonlar` ve `playlist` filtresi ayrı kaldı, sahte karışım yok.
- **Altyapı:** `sezonAdı` / `sezonNo` `videoNormallaştır()` içinde normalize ediliyor; `sezonAdıBul()` ham kanal kaydında `id`, yerel kayıtta `youtubeId` alanını okuyor; liste yoksa başlıktan sezon adı türetiliyor (`1.Bölüm`, 🔴/🎬 ve emulator ekleri ayıklanıyor). `npm run build` hatasız; `/yonetim`, `/yonetim/duzenleme-takibi`, `/seriler`, `/koleksiyonlar`, `/oyun-arsivi` HTTP **200**; test localStorage anahtarları temizlendi, sekmeler kapatıldı, konsol hatası **0**, uzak kayıt/deploy değişmedi.

### Düzenleme Takibi + YouTube'dan Çek doğrulaması (28.11.2026)

- **Tam çekim + uygulama (yeni akış):** `/yonetim` → `📥 YouTube Kanalını Çek` ve takip sayfasındaki `📥` / `🔄` butonları aynı `kanalÇek()` akışını kullanıyor. Gerçek kimliklerle (`4car06409LM`, `PLZooU8yWaIkwIIXoSyX6Ch1C7ZVv11TKa`) yapılan başarılı çekimde ağ günlüğünde `/api/youtube/kanal?kanal=…hayatimizoyunn` **ve** `/api/youtube/kanal-listeleri?kanal=UCkzOmlfOsJDvOjAStzjy1pg` + `/api/supabase/islem` göründü; `hyo_videos_v1` 1 canlı yayın kaydı, `hyo_oynatma_listeleri_v1` 1 gerçek liste, takip kaydı ve sync meta yazıldı, `seriesName: Spider-Man` gerçek listeden uygulandı, takip sayfasına yönlendirildi. Supabase isteği yakalanıp uzak kayda dokunulmadı.
- **Hata yolu:** kota dolu mesajında iki YouTube ucu da çağrıldı, `hyo_videos_v1` **0**, `hyo_oynatma_listeleri_v1` **0**, takip **0** kayıtta kaldı; panelde `⚠️ YouTube API günlük kotası doldu; biraz sonra tekrar dene.` göründü ve başarısız çekim takip sayfasına yönlendirmedi. Günlük sayaç artık paralel çağrılar için **2** olarak yazıldı (`kotaDolu:true`), konsol hatası **0**.
- **Gerçek listelerin uygulanması:** `/koleksiyonlar` başlığı `Kanalın Gerçek YouTube Listeleri` ve kartlar `📺 Spider-Man` / `📺 Spiderman Serisi` olarak render edildi. `/oyun-arsivi` filtre panelinde `📺 Oynatma Listesi` seçeneği gerçek liste kimlikleriyle doldu; `?playlist=PLZooU8yWaIkwIIXoSyX6Ch1C7ZVv11TKa` ile 1 video filtrelendi, sayfa yenilenince seçili değer korundu. `FilterPanel` form `key`'i liste sayısını da içerdiği için ilk yüklemede seçim geç gelmiyor. `PlaylistCard` gerçek liste kartında kapak (`playlistKapak`), video sayısı ve `YouTube Listesi` bağlantısı destekleniyor; çekilmemişse yerel seri/tür gruplarına düşülüyor.
- `npm run build` hatasız; `/yonetim/duzenleme-takibi` statik rota, `/api/supabase/islem` ve `/api/youtube/kanal-listeleri` dinamik rotaları eklendi (30 statik + 7 dinamik). `/yonetim`, `/yonetim/duzenleme-takibi`, `/yonetim/oyun-ekle` HTTP **200**. 11 yeni CSS sınıfının tamamı tanımlı (11/11, eksik 0).
- Geçici kurucu oturumunda `/yonetim` → `📥 YouTube Kanalını Çek` tıklandı: gerçek `/api/youtube/kanal` çağrısı yapıldı ve sayfa `/yonetim/duzenleme-takibi` adresine gitti. API bu sırada `{"ok":false,"mesaj":"YouTube API günlük kotası doldu..."}` döndürdü; istemci `ok:false` mesajını gösterdi, HTTP 502 ve konsol hatası **0**. Panelde buton, takip bağlantısı ve admin kartı göründü.
- Takip sayfasında `✂️ Düzenleme Takibi` başlığı, `📥 YouTube Kanalını Çek`, `🔄 Yeni Yayınları Senkronize Et`, `⬆️ Eskiden Yeniye (YouTube)` ve `⬇️ Son Yüklenen` butonları, 4 özet kartı ve boş durum mesajı doğrulandı. Sıralama butonu tıklanınca `primary` sınıfı doğru butona geçti.
- Arayüz veri yolu, daha önce gerçek API'den doğrulanmış iki YouTube kimliğiyle (`4car06409LM`, `IdEBe97U8y0`) geçici olarak beslendi: 2 satır, `✓ Düzenlenen Videolar (1)` / `⏳ Düzenlenmeyen Videolar (1)` başlıkları göründü. Checkbox tiklenince `hyo_duzenleme_takibi_v1` kaydında `duzenlendi:true` yazıldı ve etiket `✓ Düzenlendi` oldu; konsol hatası **0**. Supabase yazma isteği bu testte tarayıcıda yakalanıp uzak kayda dokunulmadan doğrulandı; route ve oturum başlığı kodu yerinde.
- `🔄 Yeni Yayınları Senkronize Et` kota dolu mesajında çalıştırıldı: gerçek kanal ve gerçek liste uç noktalarının **ikisi de** çağrıldı (`/api/youtube/kanal?kanal=…hayatimizoyunn` ve `/api/youtube/kanal-listeleri?kanal=UCkzOmlfOsJDvOjAStzjy1pg`). İkisi de HTTP **200 + `ok:false`** döndürdü; istemci kota mesajını gösterdi, `hyo_videos_v1` **0** kayıtta kaldı (yarım ekleme yok), takip mevcut kayıtlarını korudu, `kotaDolu:true` yazıldı ve konsol hatası **0** oldu. İlk doğrulamada liste rotası 502 veriyordu; `ok:false` gövdesine geçirilerek 502 konsol hatası giderildi. Ayrıca `YOUTUBE_KANAL_ID` import eksikliği yüzünden liste isteğinin sessizce atlandığı tespit edilip düzeltildi; ikinci doğrulamada liste isteği ağ günlüğünde göründü.
- Supabase işaret round-trip'i: tik değişimi `/api/supabase/islem` isteğinde `{ tur: 'duzenleme', kayit: { id: '4car06409LM', baslik: '…', duzenlendi: true } }` gövdesiyle yakalandı; uzak kayda dokunulmadı. `yereldenTablolara` artık `duzenlemeTakibi` işaretlerini `site_ayarlari` satırlarına çeviriyor, `tablolaraYerel` geri okuyor.
- Test sonrası `hyo_videos_v1`, `hyo_session_v1`, `hyo_activity_v1`, `hyo_duzenleme_takibi_v1`, `hyo_youtube_durum_v1`, `hyo_youtube_sync_v1`, `hyo_oynatma_listeleri_v1`, `hyo_seri_duzeltme_v3`, `hyo_seri_cakisma_kararlari_v1` anahtarlarının tamamı silindi (9/9 `null`), test sekmeleri kapatıldı. Uzak kayıt, deploy, commit veya push değişmedi; API anahtarları gösterilmedi.

### Öncelikli 6 özellik doğrulaması (28.11.2026)

- `npm run build` hatasız: **30 statik sayfa + 6 dinamik rota** korundu. Yeni 18 CSS sınıfının tamamı `app/globals.css` içinde tanımlı (18/18, eksik 0). `http://localhost:3000` üzerinde `/ana-sayfa`, `/oyun-arsivi`, `/koleksiyonlar`, `/yonetim`, `/yonetim/oyun-ekle`, `/status` HTTP **200** döndü.
- **İzlemeye Devam (46):** geçici gerçek kayıtla (`episodes:47`, `watched:3`) ana sayfada `▶️ İzlemeye Devam` başlığı, `Spider-Man 1.Bölüm… | 3 / 47 bölüm` kartı ve `width: 6%` ilerleme çubuğu göründü. Test kaydı silindikten sonra kart sayısı **0** oldu.
- **Komut paleti (61):** `⌘ K` düğmesi, `Ctrl+K` klavye olayı ve `Escape` ile açılıp kapanma doğrulandı. `Spider` yazınca sonuçlar gerçek kayda indi (`🎬 Spider-Man 1.Bölüm…`, `🎞️ Spider-Man`); ilk sonuç `/oyun-detay?id=4car06409LM` adresine götürdü, palet kapandı. Sonuçlar video/seri/rota verisinden üretildi; konsol hatası **0**.
- **JSON yedek (31):** geçici kurucu oturumunda `/yonetim` → `💾 JSON Yedekle` tıklandı. `hyo-yedek-2026-11-27.json` indirildi (947 bayt); içerikte `surum: v0.2.0`, `1 video` ve `API_KEY / api_key / SUPABASE_SERVICE_ROLE_KEY` izi **yok**. Aktiviteye `JSON yedek indirildi • 1 video` yazıldı, toast göründü. Oturum/aktivite/test kaydı temizlendi.
- **Birleşik çekim (1):** `GTA 5` + gerçek playlist `PLZooU8yWaIkwIIXoSyX6Ch1C7ZVv11TKa` ile `⚡ Birleşik Çek` çalıştırıldı. RAWG `Grand Theft Auto V`, YouTube `Spiderman Serisi / 47 bölüm`, ilk 10 gerçek bölüm önizlemesi ve `🔢 Toplam Bölüm = 47` doğrulandı; `/api/rawg` ve `/api/youtube` istekleri görüldü, konsol hatası **0**. İlk denemede kota dolu olduğu için YouTube kolu başarısız dönmüş, eski kod yine "tamamlandı" demişti; bu yanlış mesaj düzeltildi. `ok:false` artık HTTP 502 üretmiyor; kanal denemesinde bu hata yolunun konsol hatası vermediği ayrıca doğrulandı.
- **Kanal → form aktarımı (16) ve kota rozeti (19):** `🔄 Kanalı Tara` gerçek kanal endpoint'ine gitti; kota dolu mesajında rozet `🔋 YouTube: Kota doldu / kotaRozet dolu` oldu, konsol hatası **0**. Aynı anda daha önce çekilen gerçek playlist bölümleri yedek listeye girdi (20 satır); `Forma Al` başlığı `🔴Spider-Man 1.Bölüm Türkçe…`, kapağı `https://i.ytimg.com/vi/4car06409LM/mqdefault.jpg`, meta kaynağını `YouTube Playlist` olarak doldurdu. Başarılı playlist çekiminde rozet `Bugün 2 istek` ve `kotaDolu:false` oldu; kanal denemesinde sayaç `3`e çıktı ve kota rozeti kırmızıya döndü.
- Test sonrası `hyo_videos_v1`, `hyo_session_v1`, `hyo_activity_v1`, `hyo_youtube_durum_v1` anahtarları silindi; yinelenen test sekmesi kapatıldı, 3000 geliştirme sunucusu açık bırakıldı. Demo/sahte içerik eklenmedi, uzak kayıt/deploy değişmedi.

- RAWG ardışık çekim doğrulaması (28.11.2026): `/yonetim/oyun-ekle` formunda `🎬 Video Adı` alanına sırayla `GTA 5`, `GTA 6`, `GTA 4` yazılıp `🔍 Çek` çalıştırıldı. Sonuçlar: `Grand Theft Auto V` (rawgId 3498, slug `grand-theft-auto-v`, 2013-09-17), `Grand Theft Auto VI` (rawgId 972995, slug `grand-theft-aito-vi`, 2026-11-19), `Grand Theft Auto IV` (rawgId 4459, slug `grand-theft-auto-iv`, 2008-04-29). Üç çekimde de doğru oyun döndü; eski rawgId'nin yeni aramaya karışması engellendi. Konsol hatası **0**, `npm run build` hatasız. Test oturumu temizlendi.
- Local dış API butonları doğrulaması (28.11.2026): `/yonetim/oyun-ekle` sayfasında geçici kurucu oturumuyla `🔍 Çek` butonuna basıldı; `/api/rawg?ad=Alan%20Wake` HTTP **200** döndü ve formdaki `title`, `seriesName`, `releaseDate`, `genre`, `platforms`, `cover`, `rawgId`, `rawgSlug`, `score`, `metaSource` alanları gerçek RAWG kaydıyla doldu. `📺 YouTube Playlist URL` alanına gerçek `PLZooU8yWaIkwIIXoSyX6Ch1C7ZVv11TKa` bağlantısı yazılıp `📥 Oynatma Listesi Bölümlerini Çek` çalıştırıldı; `/api/youtube?playlist=...` isteği yapıldı, **47 gerçek bölüm** çekildi, `🔢 Toplam Bölüm` **47** oldu ve panelde ilk 10 bölüm başlığı/Youtube bağlantısı göründü. Konsol hatası **0**. Kullanıcı oturumu test sonrası temizlendi. YouTube kotası aşıldığında route `⚠️ YouTube API günlük kotası doldu; biraz sonra tekrar dene.` mesajını döndürüyor. `npm run build` hatasız: **30 statik sayfa + 6 dinamik rota** (yeni `/api/rawg`, `/api/youtube`, `/api/youtube/kanal`, `/api/youtube/kanal-listeleri`).
- Supabase / Vercel kayıt temizliği ve local ZIP geri yükleme doğrulaması (28.11.2026): `DELETE /api/supabase/temizle` HTTP `200` döndü; sonraki `GET /api/supabase/durum` çıktısında `bagli=true` ve 10 tablonun tamamı `0` satır (`videolar`, `seriler`, `oynatma_listeleri`, `site_ayarlari` dahil). `vercel ls --json` içinde `hayatimiz-oyun` adlı yeni projeye ait deployment sayısı **0**, `vercel alias ls` içinde `hayatimiz-oyun-five.vercel.app` yok. `vercel project ls` her iki projeyi de gösteriyor; `vercel ls hayatimiz-oyun-youtube-arsivi-eski --json` eski projede **3 deployment** ve eski alias'ler duruyor. ZIP geri yüklemesinden sonra `npm run build` hatasız (**30 statik sayfa + 3 dinamik rota**), `http://localhost:3000/ana-sayfa` HTTP **200**, HTML'de `class="topbar"` var / `cxTopbar` yok. ZIP dosyalarının SHA-256 özetleri yerel dosyalarla eşleşti (kaynak farkı **0**). `.env.local` korundu, değerler gösterilmedi.
- 25 rota tamamı HTTP `200` döndürdü:
  - `/`, `/ana-sayfa`, `/oyun-arsivi`, `/koleksiyonlar`, `/seriler`
  - `/yayin-takvimi`, `/status`, `/site-rehberi`, `/giris-yap`, `/kayit-ol`
  - `/profil`, `/izle`, `/oyun-detay`
  - `/yonetim`, `/yonetim/oyun-ekle`, `/yonetim/oyun-duzenle`, `/yonetim/mevcut-oyunlar`, `/yonetim/seriler`
  - `/yonetim/bolum-takibi`, `/yonetim/yayin-takvimi`, `/yonetim/guncelleme-notlari`
  - `/yonetim/bakim-modu`, `/yonetim/kullanicilar`, `/yonetim/aktivite`, `/yonetim/veri-sagligi`
- `npm run build` başarılı; 28 statik sayfa üretildi.
- Geliştirme sunucusu `http://localhost:3000` HTTP `200` döndürüyor ve `v0.2.0` çıktısı görünüyor.
- Son doğrulama 3200 portunda yapıldı; sunucu kapatıldı. 3100 de açık bırakılmadı.
- Referans paleti uygulandı: kategori menüsü yalnızca üst barda (`topNav`), sol menü HTML'de yok.
- Üst barda arama formu yok (`searchForm compact` görünmüyor); kategori butonları CSS grid ile ortalanıyor.
- CSS sınıf kapsaması: 107 kullanılan sınıfın tamamı `app/globals.css` içinde tanımlı; eksik sınıf 0.
- Ana sayfa butonları referansla karşılaştırıldı: `Takvimi Aç`, `Yönet` (yönetici), `Tümünü Gör`, `Serileri Aç`, `Tüm Notlar` mevcut.
- Ana sayfada arama ölçüleri: form 760px, input 578px, buton 125px (referans: 760 / 578 / 114).
- Takvim kartı referansla aynı gradyan, kenar, 26px köşe ve 18px dolguya sahip; `Takvimi Aç` butonu kırmızı gradyanlı ve tam genişlikte.
- Alt ızgara referansla aynı yapıda: geniş ekranda sol `homeGridMain` + sağ `homeGridRail` (360px, üç panel); 1180px altında tek kolon ve ray iki eşit kolon; 720px altında tek kolon.
- Geniş ekran simülasyonunda ana kolon x=26/w=561, panel rayı x=605/w=360; paneller içerik bloğunun sağında.
- Hero geniş ekranda iki kolon: metin solda, boş arşiv vitrini sağda; 1180px altında tek kolon. Vitrin metni `Arşiv boş / Henüz oyun eklenmedi / İlk Oyunu Ekle / Arşivi Aç`.
- `/oyun-arsivi` sıralama seçenekleri referansla aynı: 🎯 Akıllı sıra, 🔤 A’dan Z’ye, 🔡 Z’den A’ya, 🔢 0-9 önce, 🎬 Seri sırasına göre, 📌 Duruma göre, 🗓️ Yeni çıkış önce.
- Durum seçenekleri: 🌐 Tümü, 🟢 Devam Eden, ✅ Tamamlanan, 🟡 Yakında, 📌 Planlandı, ⏸️ Ara Verildi (ham `value` korundu).
- Tarayıcıda `Filtrele`: `status=Devam+Eden` sorgusuyla sonuçlandı; `Temizle`: alanları sıfırlayıp URL'yi `/oyun-arsivi` yaptı.
- Boş sonuç ekranı yalnızca `⚠️ Bu filtreyle oyun bulunamadı.` mesajını gösteriyor.
- `Filtrele` sonrası sonuç boşsa toast: `⚠️ Bu filtreyle oyun bulunamadı.` (tarayıcıda doğrulandı); `Temizle` toast'ı kaldırdı.
- `/koleksiyonlar` başlığı `📺 Oynatma Listeleri`, bölümleri `Seri / Oynatma Listesi Grupları` ve `Tür Oynatma Listeleri`; boş durumda referans notu görünüyor.
- Referans `/oyun-arsivi` paleti canlı CSS'ten okunarak tüm siteye uygulandı: zemin `#050816/#071022/#030712`, panel `rgba(2,6,23,.62)`, kart `rgba(15,23,42,.72)`, kenar `rgba(148,163,184,.22)`.
- `/seriler` başlığı `🎬 Seriler`, rozet `Premium Seri Merkezi`, özet kartları `Toplam Seri / Devam Eden / Tamamlanan / Yakında`; boş durum `⚠️ Seri oluşturmak için önce oyun ekle.`
- Seri panelinde sıralama yedi seçenekle çalışıyor; `Sırala` URL'yi `?sort=...` yapıyor, `A-Z Varsayılan` `?sort=az` dönüyor.
- Geçici yerel kayıtlarla (test sonrası silindi) premium kart doğrulandı: durum kovası, harf dizini, `%67` ilerleme, `Beta Oyun • 5. bölüm` ve 3 oyun satırı doğru render edildi; `?sort=za` ile seri sırası değişti. Kalıcı demo veri eklenmedi.
- `/yayin-takvimi` başlığı `📅 Yayın Takvimi`, rozet `Public Yayın Takvimi`, özet şeridi `Toplam Plan / Canlı Yayın / Video / Ay Görünümü`; boş ay notu `Henüz yayın planı yok; yine de takvim görünümü boş ay olarak gösterilir.` ve hücreler `Plan yok`.
- `🕒 SS:DD:SS` canlı saati iki ayrı `todayClockCard` içinde saniyelik güncelleniyor; hidrasyon etkisi çalışmasa da bağımsız `data-today-clock` zamanlayıcısı devrede.
- Geçici yayın kayıtlarıyla (test sonrası silindi) etkinlikli hücre, `hasEvent` / `todayCell` vurgusu ve `📌 Yaklaşan Yayınlar` listesi doğrulandı; sayılar gerçek `type` alanlarından türedi.
- `/status` başlığı `📡 Site Durumu`, rozet `🛠️ v0.2.0 • Site Durumu`; özet şeridi `🎬 Video / 🎬 Seri / ▶️ Bölüm / 📝 Not`, 8 durum kartı, `✅ Yayın Öncesi Kontrol Listesi`, `📝 Son Güncellemeler` ve `📅 Takvim Özeti` panelleri görünüyor.
- Durum kartlarında Supabase/Vercel/v4.0.1 metni yok; `💾 Veri Durumu` gerçek yerel mod sayısını, bakım kartı `hyo_maintenance_v1` değerini gösteriyor.
- Son doğrulama (27.11.2026): build **27 statik sayfa**, **24/24 rota HTTP 200**, CSS kapsaması **140/140**, eksik **0**. Geçici iki yayınla `Toplam Plan 2 / Canlı Yayın 1 / Video 1 / Kasım 2026`, 2 etkinlik hücresi, 2 kapaklı kart ve saniye değişimi doğrulandı; test kayıtları silindi, 3200 kapatıldı, 3000 açık.
- Yeni durum düzeni için son doğrulama: 8 kart, 6 kontrol maddesi, boş not/takvim mesajları ve `v0.2.0` etiketi tarayıcıda doğrulandı.
- Prod 3200 üzerinde geçici kayıtlarla `1 video / 1 not`, `💾 Veri Durumu: 1 video...`, `Test güncelleme notu` ve `📅 Test Yayın • 2026-11-28 20:00` doğrulandı; kayıtlar silindi, boş durum mesajları geri geldi. 3200 kapatıldı, 3000 açık.
- `/site-rehberi` rozeti `📘 Site Rehberi • v0.2.0`, başlığı `📘 Hayatımız Oyun artık ne hale geldi?`; `guideHero`, üç değerli `guideScore`, altı rehber kartı, `📝 Son durum özeti` ve `📅 N yayın kaydı` satırı doğrulandı.
- Prod 3200'de misafir oturumda bakım kartı `/status`, geçici kurucu oturumda `/yonetim/bakim-modu` bağlantısını açtı; oturum test sonrası silindi.
- Son doğrulama (yönetim `Videolar` altı butonu dahil): build **27 statik sayfa**, **24/24 rota HTTP 200**, CSS kapsaması **160/160**, eksik **0**; 3200 kapatıldı, 3000 açık.
- `/yonetim/oyun-ekle` formunda `select` yok; `📌 Durum` beş tıklanabilir emojili buton (`🟢 Devam Eden / ✅ Tamamlanan / 🟡 Yakında / 📌 Planlandı / ⏸️ Ara Verildi`), `🏷️ Tür / Kategori` yazılabilir input.
- Tür listesi referanstaki 20 değerin tamamını kapsıyor: `💥 Aksiyon … 🐉 Fantastik`; `TPS` ve `Gizlilik` eklendi. Durum butonuna tıklayınca gizli alan ve aktif vurgu değişiyor.
- Prod 3200'de `🟢 Devam Eden` butonu ve `Korku, Aksiyon` yazısıyla gönderilen test kaydı `status: Devam Eden`, `genre: Korku, Aksiyon` olarak saklandı; test kaydı ve oturum silindi.
- `📅 Çıkış Tarihi` alanı `type="date"`, `lang="tr"`; boşken `🗓️ Gün - Ay - Yıl seç`, `2026-11-27` seçilince `🗓️ Cuma, 27 Kasım 2026` önizlemesi görünüyor. Kayıt ISO olarak saklanıyor; yönetim tablosu ve arşiv kartı aynı uzun biçimi gösteriyor. Test kaydı ve oturum silindi.
- Formda `🎬 Video Adı` alanından önce `01 Temel Bilgiler` başlığı ve `Video adı, durum, tür ve seri alanları ayrı tutulur.` açıklaması görünüyor.
- `🎮 Platformlar` alanı `Kaldığımız Bölüm`'den sonra, `02 Görseller` başlığı `🖼️ Kapak URL`'den önce görünüyor; prod 3200'de `PC, PlayStation 5, Xbox` yazılan test kaydı `platforms` olarak saklandı, test kaydı ve oturum silindi. `03 Etiketler ve Kaynaklar` başlığı `🏷️ Etiketler` alanından önce görünüyor; bölüm rozetleri `01` / `02` / `03` doğrulandı. Etiketler artık 11 buton; `Türkçe Altyazılı` ve `DLC` seçilince kayda `Türkçe Altyazılı, DLC` yazıldı, tekrar tıklayınca kaldırıldı. Etiketlerden sonra `📺 YouTube Playlist URL` input'u ve panel geri eklendi; girilen bağlantı kayda `playlistUrl` olarak yazıldı. API anahtarı olmadığında iki buton da `⚠️ YouTube Data API anahtarı tanımlı değil` mesajı gösteriyor; test kaydı ve oturum silindi.
- Meta bölümü: RAWG ID / Slug, Steam App ID, Puan ve Meta Kaynağı alanları formda; `🛡️ Yerel Güvenli Doldur` tıklanınca `metaSource: Yerel` oluyor, dış API butonları net hata veriyor.
- `📝 Açıklama` input'u formda yok; `04 Hikaye ve Karakter/Mekan` başlığı, iki textarea ve Hikaye Atölyesi paneli eklendi; metinler `story` / `characters` olarak kaydediliyor.
- `🎬 Video Adı` input'unun sağında `🔍 Çek` butonu; `type="button"` olduğu için formu göndermiyor, API olmadığı için net uyarı veriyor.
- Son doğrulama (yönetim `Seriler` eklendikten sonra): build **28 statik sayfa**, **25/25 rota HTTP 200**, gerçek CSS sınıf kapsaması **180/180**, eksik **0** (tarayıcıda yönetim menüsü `Videolar → Seriler`, `/yonetim/seriler` dört kart + üç panel, kayıt sonrası `seriesName: DOGRULAMA Serisi` / `seriesOrder: 1` ve aktivite detayı doğrulandı). Test kaydı, aktivite kaydı ve oturum silindi; 3200 kapatıldı, 3000 açık.
- Son doğrulama (`Bölüm Takibi` referans düzene getirildikten sonra): build **28 statik sayfa**, **25/25 rota HTTP 200**, gerçek CSS sınıf kapsaması **183/183**, eksik **0**. Prod 3200'de başlık `Bölüm Takibi`, açıklama, `Video Ekle` / `Mevcut Videolar` butonları ve `Bölüm takibi için önce video ekle.` boş durumu doğrulandı. İki gerçek test kaydıyla 4 özet kartı, 5 bölüm satırı, ilerleme `%20`, `+1`, bölüm satırına tıklama (`watched: 3`) ve `Sıfırla` (`watched: 0`) çalıştı; her işlem aktivite kaydına yazıldı. Test kayıtları, aktivite ve oturum silindi; 3200 kapatıldı, 3000 açık. Diğer rotalar ve menü etiketleri değişmedi.
- Son doğrulama (yönetim takvimi ay kutularına geçtikten sonra): build **28 statik sayfa**, **25/25 rota HTTP 200**, gerçek CSS sınıf kapsaması **191/191**, eksik **0**. Prod 3200'de `Yayın Takvimi Yönetimi`, `Yerel Veriden Çek` / `Public Takvimi Aç`, veri durumu `Bugün: Cuma, 27 Kasım 2026 • 17:18:53` (saniye değişimi doğrulandı), 7 gün başlığı ve Kasım 2026 için 30 gün kutusu görünüyor. 27 numaralı kutu `todayCell`: yeşil kenar `rgba(34,197,94,.5)`, yeşil zemin gradyanı ve yeşil gün numarası `rgb(187,247,208)` doğrulandı. Test yayını kaydedilip güne işlendi, silindi; `Yerel Veriden Çek` depolamadaki kaydı geri okudu. Public `/yayin-takvimi` 30 kutu ve bugün vurgusuyla çalışmaya devam etti. Test kaydı ve oturum silindi; 3200 kapatıldı, 3000 açık.
- Son doğrulama (`Notlar` → `Güncellemeler` kart düzenine geçtikten sonra): build **28 statik sayfa**, **25/25 rota HTTP 200**, gerçek CSS sınıf kapsaması **197/197**, eksik **0**. Prod 3200'de yönetim başlığı ve menü etiketi `📝 Güncellemeler`, `Sürüm / Durum / Başlık / Özet` formu, `Kayıtlı Güncellemeler` ve boş durum `Henüz güncelleme yok. İlk sürüm kaydını soldan ekle.` doğrulandı. İki test kaydıyla rozetler `pill-green` (`Tamamlandı`) / `pill-amber` (`Planlandı`) ve veri durumu `2 kayıt • 1 tamamlandı` görünür; `Güncellemeyi Kalıcı Kaydet`, `Sil` ve `Yerel Veriden Çek` çalıştı. Public `/status` ve `/site-rehberi` güncelleme başlıkları değişmeden kaldı. Test kayıtları ve oturum silindi; 3200 kapatıldı, 3000 açık. Diğer rotalar ve korunan menü etiketleri değişmedi.
- Son doğrulama (yönetim bakımı profesyonel yapılandırmaya geçtikten sonra): build **28 statik sayfa**, **25/25 rota HTTP 200**, gerçek CSS sınıf kapsaması **204/204**, eksik **0**. Prod 3200'de `Bakım Modu`, `Yerel Bakımı Yenile`, veri durumu, dört özet kartı, `Durum / Yüzde / Mesaj / Tahmini Açılış` formu ve `Önizleme` doğrulandı. Açık durumu seçilip `%35`, test mesajı ve ETA kaydedildi: `hyo_maintenance_v1: true`, `hyo_maintenance_config_v1` dolu, önizleme amber ve ilerleme genişliği `%35`, aktivite `Bakım güncellendi`. Yetkili oturumla public ana sayfa açıldı; oturum kaldırılınca `Bakım modu açık` ekranı göründü. `Yerel Bakımı Yenile` depolamadaki `%70` değerini okudu; `Bakımı Kapat` bayrağı `false` yaptı, önizleme yeşile döndü ve aktivite yazıldı. Test kayıtları, aktivite, oturum ve `sessionStorage` temizlendi; 3200 kapatıldı, 3000 açık. Public bakım ekranı ve yetkili bypass mantığı değişmedi.
- Son doğrulama (yönetim kullanıcıları profesyonel merkeze geçtikten sonra): build **28 statik sayfa**, **25/25 rota HTTP 200**, gerçek CSS sınıf kapsaması **219/219**, eksik **0** (tarama aracının `ad` / `durum` değişken adlarını sınıf sanması bilinen yanlış pozitif; gerçek sınıf değil). Prod 3200'de `👥 Kullanıcılar ve Yetkiler`, `Yerel Veriden Çek`, altı emoji özet kartı, `➕ Kullanıcı Ekle / Yetki Ver`, `Yetki Tanımları`, `🔎 Kullanıcı Ara / Filtrele` ve `👥 Kayıtlı Kullanıcılar` doğrulandı. Rol seçenekleri `👑 Kurucu / 👑 Yetkili / 🛡️ Moderatör / ✍️ İçerik Editörü / 👤 Üye / 🚫 Banlı`. Aynı e-posta ile tekrar kayıt kaydı güncelledi; rol değişimi anında depolamaya ve aktiviteye yazıldı. `🚫 Banla` satırı `.bannedRow` yaptı, banlı hesapla `/yonetim` `Yetkisiz alan` verdi; `✅ Banı Kaldır` geri aldı, iki adımlı `🗑️ Sil` kaydı sildi. Filtre `1 / 2` gösterdi, `Temizle` iki satırı geri getirdi. Ana kurucunun rol/ban/sil butonları `disabled` kaldı. Test kayıtları, aktivite ve oturum silindi; 3200 kapatıldı, 3000 açık. Giriş sayfası, public rotalar ve korunan menü etiketleri değişmedi.
- Son doğrulama (rol listesi 10 role çıkarıldıktan sonra): build **28 statik sayfa**, **25/25 rota HTTP 200**, gerçek CSS sınıf kapsaması **220/220**, eksik **0** (`ad` / `durum` bilinen tarama yanlış pozitifi). Prod 3200'de veri durumu `10 rol tanımlı`, `Yetki Tanımları` içinde grup etiketli 10 kart (`Tam yetki / Yönetim / İçerik / Yayın / Medya / Public / Kısıtlı`), kayıt formunda 8 atanabilir rol, filtrede kurucu dahil 10 rol doğrulandı. Yeni rollerle kayıt yapıldı: `yayinci` oturumu `/yonetim` sayfasını açtı, `denetci` oturumu `Yetkisiz alan` aldı. Satır seçimiyle rol `medya` olarak güncellendi, aktivite `Rol güncellendi` yazıldı; filtre `notlar` için `0 / 2`, `denetci` için `1 / 2` gösterdi. Test kayıtları, aktivite ve oturum silindi; 3200 kapatıldı, 3000 açık. Kayıt/giriş sayfaları ve korunan menü etiketleri değişmedi.
- Son doğrulama (`/yonetim/veri-sagligi` profesyonel merkez): build **28 statik sayfa**, **25/25 rota HTTP 200**, gerçek CSS sınıf kapsaması **232/232**, eksik **0** (`ad` / `durum` bilinen tarama yanlış pozitifi). Prod 3200'de `Veri Sağlığı Merkezi`, `15 kontrol • 0 kritik • 0 uyarı`, `%100 / Sağlıklı`, beş özet kartı, dört kontrol grubu, altı koruma maddesi ve beş tek tuş butonu doğrulandı. Geçici yerel kayıtlarla `2 kritik • 8 uyarı`, `%8 / Müdahale gerekli`, kırmızı skor kartı ve rozet çeşitleri (`⛔ Kritik / ⚠️ Uyarı / ✅ Temiz / ℹ️ Bilgi`) doğrulandı. `🔄 Yerel Verileri Yenile` tüm kayıtları yeniden okudu; `📦 JSON Yedek İndir` aktiviteye `Yedek indirildi • JSON • tüm veri` yazdı. Geçici kayıtlar/aktivite silindi, durum tekrar `%100 / Sağlıklı` oldu. Konsol hatası yok. Diğer yönetim rotaları, giriş/kayıt sayfaları ve korunan menü etiketleri değişmedi.
- Son doğrulama (`/yetkili-rehberi` profesyonel rehber): build **29 statik sayfa**, **26/26 rota HTTP 200** (yeni rehber dahil, `/yonetim/aktivite` korundu), gerçek CSS sınıf kapsaması **253/253**, eksik **0** (`ad` / `durum` bilinen tarama yanlış pozitifi). Prod 3200'de başlık `👑 Yetkili Rehberi`, 10 rol kartı, 7 grup, 4 erişim sınıfı, 8 atanabilir rol ve 6 kullanım kuralı doğrulandı; tüm sayılar yerel rol sabitlerinden geldi. Yönetim menüsünde ve panel kartlarında `📜 Aktivite` yok, `👑 Yetkili Rehberi` var; doğrudan `/yonetim/aktivite` hâlâ 200. Konsol hatası yok. Kayıt/giriş sayfaları ve korunan menü etiketleri değişmedi.
- Son doğrulama (`/yonetim/supabase` hazırlığı): build **30 statik sayfa** + **3 dinamik API rotası**, **27/27 rota HTTP 200**, gerçek CSS sınıf kapsaması **264/264**, eksik **0** (`ad` / `durum` bilinen tarama yanlış pozitifi). Prod 3200'de başlık `🗄️ Supabase`, 9 Türkçe tablo kartı, `Kurulmadı` bağlantı kartı ve net kurulum mesajı doğrulandı; anahtar yokken `Yükle / Çek / Boşalt` butonları kapalı, `Bağlantıyı Test Et` açık. `GET /api/supabase/durum` anahtarsız **200 + `ok:false`** döndüğü için konsol hatası yok; `GET /api/supabase/veri` **503**, oturumsuz `POST /veri` ve `DELETE /temizle` **403**, oturumlu `POST` **503** döndü. Yönetim menüsü/panelinde `🗄️ Supabase` var, korunan etiketler ve `📜 Aktivite` durumu değişmedi. Gerçek Supabase'e bağlanılmadı; SQL dosyası çalıştırılmadı, localStorage ve oturum değişmedi. Canlı referans yeniden kontrol edildi (`v4.0.1`); içerik kopyalanmadı, yalnızca yerel rol/tablo sabitleri kullanıldı.
- Son doğrulama (profesyonel giriş/kayıt + `Beni hatırla`): build **30 statik sayfa** + **3 dinamik API rotası**, **27/27 rota HTTP 200**, gerçek CSS sınıf kapsaması **275/275**, eksik **2** (`ad` / `durum` bilinen tarama yanlış pozitifi); yeni `auth*` sınıflarının tamamı CSS'te mevcut. Prod 3200'de `/giris-yap` iki kolonlu kart, `E-posta` / `Şifre`, şifre göster/gizle, `Beni hatırla`, satır içi hata ve `Kayıt Ol` bağlantısı; `/kayit-ol` `Ad / Kanal Adı` / `E-posta` / `Şifre`, rol seçicisi olmadan doğrulandı. Test girişi butonları, `Test Kurucu` ifadesi ve `Örnekleri Geri Yükle` yok. Gerçek akış: kayıt → `hyo_users_v1` + oturum + `/ana-sayfa`; yanlış şifre → `E-posta veya şifre hatalı.` ve oturum yok; doğru giriş + `Beni hatırla` → `hatirla:true`, geçici oturum anahtarı yok; işaretsiz giriş → `hatirla:false` + `sessionStorage` anahtarı, yeni tarayıcı oturumunda oturum otomatik temizlendi. Ana kurucu e-postasıyla giriş `/yonetim` açtı; `Videolar` başlığında beş buton göründü. Konsol hatası yok. Geçici kullanıcı, aktivite, oturum ve `sessionStorage` temizlendi; 3200 kapatıldı, 3000 açık. Kullanıcının anahtarlarının eski Supabase'e ait olduğu bildirildi; hiçbir anahtar kullanılmadı ve canlı veritabanına dokunulmadı. Canlı referans giriş/kayıt sayfaları yeniden okundu; içerik kopyalanmadı.
- Son doğrulama (canlı Supabase Türkçe şeması, 27.11.2026): CLI ile kalıcı giriş kuruldu; anahtar sohbete/dosyaya yazılmadı. `hayatimiz-oyun` projesinde yıkıcı SQL `--yes` ile çalıştırıldı; önce 7 eski tablonun yapısı/satır sayısı (`notes` 19, `profiles` 2, `settings` 1, diğerleri 0) salt-okunur kaydedildi. Sonrasında yalnızca 9 Türkçe tablo kaldı: `roller`, `oyunlar`, `seriler`, `yayin_takvimi`, `kullanicilar`, `guncelleme_notlari`, `bakim_ayarlari`, `aktiviteler`, `site_ayarlari`; hepsi **0 satır**, **RLS açık**, 5 okuma politikası ve 5 güncelleme tetikleyicisi var. `HayatimizOyun-Eski` hâlâ 0 public tablo; Vercel/GitHub ve `.env.local` değişmedi. Site kodu ve localStorage akışı aynı; proje derlemesi yeniden çalıştırılmadı çünkü JS/CSS değişmedi.
- Son doğrulama (site modeli tablo düzeltmesi, 27.11.2026): `oyunlar` → `videolar` ve yeni `oynatma_listeleri` eklendi; SQL canlı projeye yeniden uygulandı. Doğrulama: **10 tablo**, hepsi **0 satır**, hepsinde **RLS açık**, **6 okuma politikası**, **6 tetikleyici**. `videolar` 23 alan (seri_adi, seri_sira, playlist_url, rawg/steam/meta/hikaye dahil), `oynatma_listeleri` 8 alan (`id, ad, tur, video_ids, video_sayisi, kapak_url, olusturma_tarihi, guncelleme_tarihi`), `seriler` 6 alan. `oyunlar` ve `HayatimizOyun-Eski` (0 public tablo) değişmedi. `npm run build`: **30 statik sayfa** + **3 dinamik API rotası**, hata yok. `http://127.0.0.1:3000/yonetim/supabase` ve `/api/supabase/durum` **200**; anahtarsız `durum` `ok:false`, `/api/supabase/veri` **503** (beklenen). `.env.local`, anahtarlar, Vercel/GitHub ve localStorage değişmedi.
- Yönetim `Videolar` başlığında beş buton doğrulandı: `Yeni Video`, `Yerel Veriden Çek`, `Oynatma Listeleri`, `Serileri Yönet`, `Bölüm Takibi`. `Örnekleri Geri Yükle` kaldırıldı; `Yerel Veriden Çek` depolamadaki kayıt sayısını geri okuyor. Rota etiketleri ve diğer sayfalar değişmedi.
- `/yonetim/seriler`: yönetim menüsünde `Videolar`dan sonra `🎬 Seriler` görünüyor; sayfada dört özet kartı, `Seri Listesi`, `Seri Adı`, altı sıralama butonu, video tablosu ve `Seri Sırası Önizleme` var. Gerçek kayıtlarla seri oluşturulup kaydedildiğinde `seriesName` / `seriesOrder` yazıldı, seçim kaldırılan videolar serisiz kaldı; test kaydı silindi.
- Başlıklar doğrulandı: Öne Çıkan Videolar, Devam Eden Seriler, Arşiv Özeti, Son Güncelleme, Popüler Seriler.
- Giriş sayfası hidrasyon hatası giderildi; `girisFormu` değişkeni tutarlı kullanılıyor.
- Üretim statik HTML'inde `appLoading` görünür; `useSearchParams` Suspense sınırı nedeniyle tam arayüz hidrasyon sonrası çizilir. 3000 geliştirme sunucusunda `topNav` doğrudan görünür.
- Menü etiketleri: **Videolar**, **Oynatma Listeleri**.
- Yönetim paneli butonu: **Videolar**.
- Yönetim menüsü: `📜 Aktivite` eklendi; rota adları korundu.
- Demo/sahte içerik görünmüyor; aktivite kaydı yalnızca gerçek işlemlerden oluşuyor.
- Yönetim paneli için `/giris-yap` → **Test Kurucu** kullanılmalı.
- Responsive kırılımlar: 1300px, 1180px, 860px, 720px, 650px, 560px.
- Next.js 16 kaydırma uyarlaması: `data-scroll-behavior="smooth"`; CSS'te manuel `scroll-behavior` yok.

## Aşama 3 Yönetim Kontrolleri

- Video tablosunda arama, durum filtresi, A-Z/Z-A sıralama ve sayfalama mevcut.
- Satır seçimi ile toplu durum değiştirme ve toplu silme mevcut.
- Kopyalama ve silme işlemleri aktivite kaydına yazılıyor.
- Kullanıcı rolü `MANAGEABLE_ROLES` içinden değiştirilebiliyor; kurucu korunuyor.
- Veri sağlığı ekranı boş ad, kimlik, bölüm ve bağlantı tutarsızlıklarını listeliyor.
- JSON ve CSV indirme düğmeleri mevcut; CSV Türkçe karakterler için BOM ile başlıyor.

## Beklenen Sonuç

- Tüm rotalar HTTP 200 dönmeli.
- Konsol hatası 0 olmalı; tarayıcı konsol kontrolü Aşama 10'da yapılacak.
- Demo/sahte içerik görünmemeli.
- 3000 geliştirme sunucusu açık kalmalı; 3100/3200 kapatılmalı.

## Komutlar

```powershell
npm install --no-audit --no-fund
npm run build
node ./node_modules/next/dist/bin/next start -p 3200
```

Doğrulama sonrası 3200 sunucusu kapatılmalı; 3000 portundaki geliştirme sunucusu korunmalı. 3100 alternatif doğrulama portudur.
