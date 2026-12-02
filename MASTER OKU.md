# MASTER OKU.md — Hayatımız Oyun

## Proje Özeti

Referans sitesi `https://hayatimiz-oyun-youtube-arsivi.vercel.app/ana-sayfa` ile aynı bilgi mimarisi, aynı rotalar ve aynı veri modeline sahip, ancak kodu sıfırdan yazılmış daha profesyonel bir Next.js platformu.

Üç görünen etiket değişir; rotalar ve veri anahtarları korunur:

- `/oyun-arsivi` → **Videolar**
- `/koleksiyonlar` → **Oynatma Listeleri**
- `/yonetim/mevcut-oyunlar` panel butonu → **Videolar**

## Güncel Sürüm — v0.8.2 (02.12.2026)

- `v0.8.2`: “Tabloları Boşalt” yalnızca Supabase’i boşalttığı için site yerel veriden okumaya devam ediyordu. Bu buton kaldırıldı, yerine **“🧨 İçerikleri Tamamen Boşalt (Yerel + Supabase)”** eklendi: videolar, oynatma listeleri ve seriler hem Supabase’den hem bu tarayıcıdan silinir; kullanıcılar ve site ayarları korunur. “Sıfırla ve Yeniden Getir” ise arşivde liste yoksa kanalın gerçek YouTube oynatma listelerini çeker (`kanalListeleriniÇek`), böylece tam boşaltma sonrasında listeler videolardan türetilmez. Canlı test: boşaltma sonrası içerik **0/0/0**, kullanıcı **1**, roller **10**, site ayarları **3**, arşiv/seriler/koleksiyonlar **0** kart, konsol hatası **0**; yeniden getirme **1352** video / **26** seri / **241** gerçek liste. Vercel production `hayatimiz-oyun-8e9smoc4c` **Ready**, canlı başlık `Hayatımız Oyun - v0.8.2`. Yedekler: `yedek/hayatimiz-oyun-yedek-2026-12-02-v0.8.1-1.zip` (**1.187.431 bayt / 203 giriş**), `yedek/hayatimiz-oyun-yedek-2026-12-02-v0.8.2.zip` (**1.188.584 bayt / 203 giriş**), `yedek/supabase-veri-2026-12-02-v0.8.2.json` (**551 bayt**).
- `v0.8.1`: Yönetim paneline **“🔄 İçerikleri Sıfırla ve Yeniden Getir”** butonu eklendi (`/yonetim/supabase` → İşlemler). Yeni `GET/POST /api/supabase/yenile` rotası kanalın tamamını YouTube'dan çeker; hiç video gelmezse silme yapmaz, aksi hâlde videolar/seriler/oynatma listelerini silip hepsini yeniden yazar. Yazma hatasında silme öncesi belleğe alınan eski satırlar geri yüklenir. `youtube_id` eşleşmesiyle izlenme, çıkış tarihi, durum, tür, platformlar, RAWG/Steam/puan/açıklama alanları, canlı yayın işareti ve seri/sezon kararı (`seri_adi`, `sezon_adi`, `sezon_no`, `seri_elle`) korunur. YouTube çağrıları `lib/youtubeIceAktarma.js` ortak kütüphanesine taşındı; günlük cron da bunu kullanır. Canlı test: kanal **1352** video; **1319** eski video / **34** seri / **240** liste silinip **1352** video / **34** seri / **240** liste yazıldı; yedekle seri farkı **0**, Easter Egg `A Way Out` korundu. Canlı ölçüm: arşiv **1352** kart, `/seriler` **34** kart / **667** satır / **199** başlık, arşiv sıralaması **9**, seri formu **7**, `sezon-siralama` **3**, konsol hatası **0**. Yedekler: `yedek/hayatimiz-oyun-yedek-2026-12-02-v0.8.1.zip` (**1.184.627 bayt / 203 giriş**) ve `yedek/supabase-veri-2026-12-02-v0.8.1.json` (**2.511.744 bayt**).
- `v0.8.0`: YouTube otomatik içe aktarma eklendi (`/api/youtube/otomatik`, günlük Vercel Cron 03:00 UTC). Kanalın son 50 yüklemesi okunur, youtube_id bazında yeni olanlar `videolar` tablosuna yazılır; Shorts atlanır, seri/sezon adı mevcut tahminle türetilir, mevcut kayıtlara dokunulmaz. Easter Egg “Odası” çapraz referans videoları artık ayrı bir sezon/oda oluşturmaz, ait olduğu oyunun (seriesName) sezonuna bağlanır. Vercel production deploy tamamlandı, canlı başlık `Hayatımız Oyun - v0.8.0`, endpoint testi 0 yeni/50 kayıtlı, sayaçlar değişmedi.
- `v0.7.9`: Kullanıcı şikâyetiyle sezon sırası ve sezon içi bölüm sırası ayrıldı. `/seriler` kartında yeni `name="bolum-siralama"` kontrolü (`kayıt` varsayılan / `tarih` / `az`) yalnızca kart içi görünümü değiştirir; gerçek çıkış tarihi `releaseDate || youtubePublishedAt`, eksik tarih en sona. Yönetimde "Sezonları Güncelle" yalnızca sezon numaralarını, "Bu Sezondaki Bölümleri Sırala" yalnızca seçili sezonu yazar; 175 bölümün toplu sıralaması kaldırıldı. Korunan 9/7/3 seçenekler, seçiciler, etiketler, `seriyiKaydet` alanları ve yeni `hyo_*` anahtarı yok. GitHub kod commit `444c490`; canlı doğrulama deploy sonrası.
- `v0.7.8`: Kullanıcı mini/PiP oynatıcıyı (3) ve `/izle` mini modunu (7) beğenmediği için ikisi de tamamen kaldırıldı: state’ler, scroll sentinel etkisi, `🪟 Mini (PiP)` butonu, iframe `picture-in-picture` izni, yer tutucu düğümler ve ilgili CSS kuralları silindi. Aynı iframe, konum senkronizasyonu, gerçek bitiş özeti, kapak hover önizlemesi ve gerçek YouTube süreleri korundu; intro/outro için gerçek veri yok. GitHub `1598d84`, Vercel production `dpl_AkLNrFYBFVgkweiKawvyT6avC8LC` **Ready**, canlı başlık `Hayatımız Oyun - v0.7.8`.
- `v0.7.7` (mini/PiP `v0.7.8`'de kaldırıldı): Kullanıcının seçtiği 7 özellikten 6'sı gerçek veriyle tamamlandı. `SiteApp.js` aynı iframe'i koruyan mini/PiP modu, scroll ile otomatik mini oynatıcı, Supabase `izleme_konumu` için en yeni tarih birleştirmesi ve gerçek oynatıcı bitiş olayından özet paneli kazandı. `/api/youtube/sureler/route.js` sunucuda `YOUTUBE_API_KEY` ile gerçek `contentDetails.duration` okuyor; `PlaylistCard` doğrulanmış kapak hover önizlemesi ve gerçek toplam süre gösteriyor. Intro/outro atlama için kişisel not/chapter verisi bulunamadı; butonlar gizli, tahmini saniye üretilmiyor. GitHub `4fcd0c4`, Vercel production `dpl_Hv1HdVa4WL7PNucAczaKoth6cq3e` **Ready**, canlı başlık `Hayatımız Oyun - v0.7.7`.
- `v0.7.6`: Kullanıcı sorunun `⌘ K` değil, **üst kategori menüsü** olduğunu netleştirdi; istenen davranış üst barın yapışmasıydı. `v0.7.5` üst barı `sticky` bırakmış, yarı saydam yüzey ve üst boşluk kaydırmada "sonradan gelme" hissi vermişti. `app/globals.css` içinde `.topbar` artık `position: fixed; top/left/right`; `--ust-bar-yuksekligi` değişkeni ve `.appBody { padding-top: calc(var(--ust-bar-yuksekligi) + 20px) }` içeriği barın altına aldı. `≤860px` kırılımında değişken **116px**, masaüstünde **150px**; `.seriesSortPanel` sticky üst değeri de değişkene bağlandı. Kapak oranları, `/api/kapak`, `▶️ Sitede İzle` ve özel kapak fallback'i aynen korundu. GitHub `44ead83`, Vercel production `dpl_9GGJpsomw7qvDYGk7fL8vBYdgm78` **Ready**, canlı başlık `Hayatımız Oyun - v0.7.6`.
- Canlı doğrulama: **1000×700** viewport ve gerçek **34** seri kartıyla `scrollY=0`, `1200`, `6000` ve en alt **17536** için üst bar aynı yerde: **x=14, y=14, 963×134**, `position: fixed`, `.appBody` üst boşluğu **170px**, konsol hatası **0**. **659** sezon satırı, **194** başlık, arşiv **9** / seri formu **7** / sezon sıralaması **3**, korunan seçiciler ve Supabase sayaçları korundu.
- `v0.7.5`: `⌘ K` butonu `.appShell` giriş animasyonundaki transform katmanı yüzünden sayfa sonuna sabitlenmişti; animasyon opacity-only yapıldı, buton viewport'ta sabit kaldı. GitHub `36ba811`, Vercel production `dpl_CW9hKdk1qAkdFvKUZEDVFcTGoUu8` **Ready**.
- `v0.7.4`: Kapaklar kart genişliğine yayıldı: liste **429×241**, seri banner **427×240**, küçük kapak **158×89**; 16:9 `contain`, kırpma/boşluk/konsol hatası **0**. GitHub `8490160`, onaylı production deploy `dpl_GqCJY4wGBMTwgrX8ZQafH1xAC1Pn` **Ready**.
- `v0.7.3`: Kapaklar 16:9 orana geçti ama 320px ile sınırlıydı; seri banner'ı ve liste kutusu **320×180**, küçük kapak **110×62** ölçüldü. Gerçek YouTube kapakları ve `/api/kapak` korundu, konsol hatası **0**.
- `v0.7.2`: Seri kapakları ölçülüydü; banner `104px` (mobil `92px`), küçük kapak `64px`, liste kapakları `150px` kutuda `contain` ile gösteriliyordu. `PlaylistCard` listeleri `/izle?liste=<id>&id=<videoId>` ile sitede açıyor; YouTube bağlantısı ikincil.
- `v0.7.1`: `SeriesPanel` büyük seri kapaklarında YouTube'un 404 placeholder JPEG davranışını gerçek çözünürlük ölçümüyle yakalıyor; özel kapaklar korunuyor.
- `v0.7.0`: Public seri kartları büyütüldü; yönetim seri merkezinde sezon derinliği eklendi. Yeni tablo/DDL/yeni kalıcı `hyo_*` anahtarı yok.
- Doğrulama: `npm run test:surum` → `v0.7.8`, `npm run build` hatasız (**40** statik sayfa, **12** API rotası), **34** seri kartı, **34** banner, **659** sezon satırı, **194** başlık, **240** liste, **1319** video, **9/7/3** seçenek, sabit üst bar (`x=14, y=14`, `.appBody` **170px**), **239** gerçek süre satırı, tek iframe ve mini/PiP **0**, gerçek bitiş özeti kodu korundu, konsol hatası **0**. Canlı `/izle` iframe sayısı **1**, mini buton/sentinel/yer tutucu **0**, panel `position: static`, `scrollY=1091` sonrasında da mini **false**.

## Güncelleme Öncesi Yedek Kuralı

- Her yeni güncellemeden önce, hiçbir kod/sürüm/doküman değişikliğine başlamadan, o anki çalışan durum ZIP olarak alınır.
- Yedek yolu: `yedek/hayatimiz-oyun-yedek-YYYY-MM-DD-vA.B.C.zip`; sürüm `package.json` dosyasından okunur.
- `node_modules`, `.next`, `yedek` ve `.git` hariç tutulur; `.env.local` yerel geri dönüş için ZIP içinde kalır, sohbette/kaynakta gösterilmez.
- ZIP çıkarılıp çekirdek dosyalar (`SiteApp.js`, `constants.js`, `package.json`, OKU/CHANGELOG dosyaları) ve sürüm doğrulanmadan değişikliğe geçilmez.
- Aynı gün ve aynı sürümde ikinci güncelleme varsa dosya adına `-1`, `-2` eklenir; önceki yedek korunur.

## Sürüm Geçmişi (özet)

- v0.7.8 — Kullanıcı tercihiyle mini/PiP tamamen kaldırıldı; kalan 6/12/25/26 özellikleri ve korunan sözleşmeler duruyor. GitHub `1598d84`, onaylı production deploy `dpl_AkLNrFYBFVgkweiKawvyT6avC8LC` **Ready**, canlı başlık `v0.7.8`.
- v0.7.7 — Mini/PiP oynatıcı, konum senkronizasyonu, gerçek bitiş özeti, kapak hover önizlemesi ve YouTube sürelerinden toplam süre eklendi; mini/PiP `v0.7.8`'de kaldırıldı, intro/outro verisi yok. GitHub `4fcd0c4`, onaylı production deploy `dpl_Hv1HdVa4WL7PNucAczaKoth6cq3e` **Ready**, canlı başlık `v0.7.7`.
- v0.7.6 — Üst kategori menüsü `sticky` yerine `fixed` yapıldı; `--ust-bar-yuksekligi` ve `.appBody` üst boşluğuyla içerik barın altına alındı. Scroll boyunca bar aynı yerde, konsol hatası **0**. GitHub `44ead83`, onaylı production deploy `dpl_9GGJpsomw7qvDYGk7fL8vBYdgm78` **Ready**, canlı başlık `v0.7.6`.
- v0.7.5 — `⌘ K` butonu `.appShell` animasyonundaki transform yüzünden sayfa sonuna sabitlenmişti; giriş animasyonu opacity-only yapıldı, buton scroll'dan bağımsız viewport'ta sabit. GitHub `36ba811`, onaylı production deploy `dpl_CW9hKdk1qAkdFvKUZEDVFcTGoUu8` **Ready**, canlı başlık `v0.7.5`, konsol hatası **0**.
- v0.7.4 — Kapaklar kart genişliğine yayıldı: liste **429×241**, seri banner **427×240**, küçük seri kapak **158×89**. 16:9 `contain`, gerçek YouTube kaynakları ve `/api/kapak` korundu. GitHub `8490160`, onaylı production deploy `dpl_GqCJY4wGBMTwgrX8ZQafH1xAC1Pn` **Ready**, canlı başlık `v0.7.4`, konsol hatası **0**.
- v0.7.3 — Seri ve liste kapakları 16:9 orana geçti: banner/liste kutusu **320×180**, küçük seri kapak **110×62**, kırpma ve yan boşluk **0**. Gerçek YouTube kaynakları, `/api/kapak` ve sitede oynatma korundu. GitHub `592d438`, onaylı production deploy `dpl_63H7GXTwp4mNFNZAXDZJ9tiQySJj` **Ready**, canlı başlık `v0.7.3`, konsol hatası **0**.
- v0.7.2 — Seri kapakları ölçülü hâle getirildi (banner 104px, mobil 92px, küçük kapak 64px); liste kapakları 150px kutuda tam gösteriliyor. Yeni `/api/kapak` 404 placeholder isteklerini sunucuda ele alıyor; liste kartları sitede oynatılıyor. GitHub `8dc5a01`, onaylı production deploy `dpl_7h4qa51wRHBCuhPXkUMCzLvrbgvD` **Ready**, canlı başlık `v0.7.2`, konsol hatası **0**.
- v0.7.1 — YouTube 404 placeholder kapaklarında gerçek çözünürlük ölçümüyle fallback eklendi; özel kapaklar korundu. Yedek, temiz build, gerçek kayıtla doğrulama ve onaylı production deploy tamamlandı.
- v0.7.0 — Seri kartları büyük gerçek YouTube banner'ıyla gösteriliyor; çözünürlük basamakları otomatik deneniyor. Yönetimde sezon seçimine göre bölüm görüntüleme, ekleme, düzenleme, silme ve çıkarma akışı eklendi. Sezon verisi mevcut `videolar.sezon_adi` / `sezon_no` alanlarında kalıyor; yeni depolama anahtarı/tablo yok. Yedek, temiz build, uçtan uca doğrulama ve onaylı Vercel production deploy (`dpl_5NBZEya8NYpSDgPxYzAtvwAT6My5`, alias `hayatimiz-oyun-five.vercel.app`) tamamlandı.
- v0.6.9 — Profil fotoğrafı ve diğer kişisel alanlar `site_ayarlari` içinde e-posta bazlı anahtarlarla Supabase'e eşitleniyor; girişte geri yükleme ve silme eşitlemesi çalışıyor. Temizlik işareti sürümden bağımsız. Yedek, temiz build ve uçtan uca doğrulama tamamlandı.
- v0.6.8 — Canlı sonrası eski yerel içerikler bir kez temizleniyor, oturum korunuyor. Kullanıcı/rol işlemleri Supabase `roller` ve `kullanicilar` tablolarına yazılıyor; `☁️ Supabase'e Yaz` düğmesi eklendi. Kurucu oturumdan türetiliyor. Yedek, temiz build ve doğrulama tamamlandı.
- v0.6.7 — Canlıda kurucu kullanıcı listesinde görünmüyordu; oturumdan türetilen kilitli kurucu satırı eklendi, yeni yerel kullanıcı kaydı yazılmıyor. Supabase ekranındaki ilk yükleme etiketi “Kontrol ediliyor” oldu; sonuç gelince “Bağlı”, hata varsa “Hata”. Yedek, temiz build ve canlı doğrulama tamamlandı.
- v0.6.6 — Kullanıcı Supabase tablolarını DROP ettikten sonra yeni siteye göre Türkçe tabloların yeniden kurulmasını istedi. `public/sql/hayatimiz-oyun-turkce-tablolar.sql` güncellendi: yalnızca 10 uygulama tablosu DROP edilip boş kurulur; diğer public tabloları korunur. Sezon ve gerçek YouTube alanları şemaya, `donusum.js` eşitlemesine ve yönetim payload'una eklendi; gerçek YouTube listeleri ile videolardan türetilen listeler `kaynak` alanıyla ayrılıyor. 3100/3000 localStorage/sessionStorage temizlendi. Yeni yedek alındı, temiz build hatasız tamamlandı. CREATE SQL çalıştırıldı; 10 tablo / 0 satır, 6 politika, 6 tetikleyici ve 7 indeks doğrulandı. GitHub: `hayatimizoyunyoutube/hayatimiz-oyun-v066` public reposuna push edildi. Vercel production: `https://hayatimiz-oyun-five.vercel.app`; canlı giriş ve durum endpoint'i doğrulandı.
- v0.6.5 — Kullanıcı Supabase için "Sadece DROP, geri oluşturma yok" seçti. `public/sql/hayatimiz-oyun-turkce-tablolari-sil.sql` eklendi; 10 Türkçe tabloyu CASCADE ile siler, yeniden kurmaz. `service_role` REST ile DDL yapamadığı için SQL Editor oturumu gerekiyor; dashboard GitHub girişine düştüğü için SQL uzakta çalıştırılmadı. Son doğrulamada tablolar yeniden dolu görüldü (1311 video, 35 seri, 36 liste, 3 site ayarı); DROP bunları da silecek. Yeni yedek alındı, temiz build hatasız tamamlandı ve 3100/3000 başlığı `Hayatımız Oyun - v0.6.5` oldu.
- v0.6.4 — Kullanıcı tüm yerel içeriklerin silinmesini istedi. `SiteApp` açılışta `hyo_seri_duzeltme_v3` bayrağını okuyup yazmak yerine artık eski bayrağı siliyor ve seri düzeltmesini yerel kayıtlardan yeniden hesaplıyor; yazım başarısızsa eski kayıtlar korunuyor. 3100/3000 üzerindeki tüm `hyo_*` anahtarları temizlendi, sayfa yenilendiğinde anahtar geri gelmedi. Supabase 10 tablo salt okunur olarak dışa aktarıldı; gerçek yönetici oturumuyla 1.395 satır silindi ve 10 tablonun tamamı 0 satır oldu. Şema ve tablolar korundu.
- v0.6.3 — Üst barın sağındaki `👤 Profil` bağlantısı, oturum açıkken gerçek `displayName` / `email` değerinden üretilen görünen adı ve yine o hesaba ait `hyo_profil_fotografi_v1` kaydındaki fotoğrafı gösteriyor. Görsel yoksa başharf, oturum yoksa eski misafir butonları görünüyor. `SiteApp` içinde `profilFotoAnahtarı()` tek kaynak oldu; `ProfilKarti`, fotoğraf yükleme/silme, 4 MB sınırı ve 256×256 sıkıştırma aynen korundu. Yeni depolama anahtarı, sahte profil, uzak yazım ve arşive otomatik ekleme yok.
- v0.6.2 — `🎬 Videolar` menü girişi aynı `/oyun-arsivi` sayfasını `?sort=newest` ile açıyor; varsayılan sıralama `🆕 En Yeni YouTube Yayını (Canlılar Önce)` oldu, 9 seçenek ve `Videolar` / `Oynatma Listeleri` etiketleri korundu. Arşiv Hero başlığı `🎬 Son Videolar` oldu. Kapaklar `videoKapağı()` tek kaynağından türetiliyor: `cover` alanı veya 11 haneli YouTube kimliği/URL'si varsa gerçek `i.ytimg.com` görseli, yoksa yalnızca emoji yer tutucu. Koleksiyon/seri kartları ve yönetim video/seri/oynatma listesi tabloları gerçek kapakları gösteriyor; düzenleme/silme/sürükle-bırak/↑↓ akışları ve 3 YouTube takip rotası değişmedi. Yeni `hyo_*` anahtarı, uzak yazım ve arşive otomatik ekleme yok.
- v0.6.1 — Daha profesyonel bir yüzey için ana sayfa dört bloğa indirildi: Hero+arama, 4'lü istatistik, tek `DevamEtPaneli`, tek arşiv vitrini (video kartları + seriler). TopBar/hero/CTA/hızlı işlem tekrarı, ikinci devam bloğu, yan panel özetleri ve iç QA jargonu kaldırıldı. Yönetim sekmeleri `ADMIN_NAV_GRUPLARI` ile 6 gruba toplandı; 20 rota ve etiket aynen korundu. Korunan seçiciler ve 9 sıralama seçeneği değişmedi; yeni depolama anahtarı eklenmedi.
- v0.6.0 — Kullanıcı “kota doldu, yarın tekrar dene” mesajını yeni günde de gördüğü için kota durumu günlük olarak sıfırlanıyor. `SiteApp` depodaki `hyo_youtube_durum_v1` kaydının gününü kullanıcının yerel tarihiyle karşılaştırıyor; eski gün ise state `gun: bugün, istek: 0, kotaDolu: false` ile açılıyor, aynı günün gerçek kota hatası korunuyor. Yeni `hyo_*` anahtarı yok.
- v0.5.9 — YouTube yeni içerikleri artık ziyaretçiye gösterilmiyor: genel menü, ana sayfa önizlemesi, `/youtube` rotası ve eski site bileşeni kaldırıldı. Çekim yalnızca `/yonetim/youtube-yeni` içinde, yönetim yetkisiyle yapılır; eski `/youtube` adresi 308 ile bu rotaya gider. Panel `AdminYoutubeYeni` sunucu proxy'sinden salt okunur okur, arşive yazmaz ve sonuçları depolamaz. API anahtarı yalnızca sunucuda; yeni `hyo_*` anahtarı yok.
- v0.5.8 — İkinci 3 öneri tamamlandı: profilde arşiv kimliğine bağlı not defteri (Markdown/CSV indirme) ve gerçek konum/bölüm/favori/listeye dayalı kişisel istatistikler; `/izle` içinde `izlemeSırası()` üretimi, tamamlananları atlayan ve kayıtlı saniyeden devam eden sonraki bölüm kuyruğu. Yeni `/youtube` sayfası `/api/youtube/yeni` üzerinden kanalın ilk sayfasını okur; API anahtarı sunucudadır, sonuçlar arşive/kalıcı depolamaya yazılmaz. Yeni `hyo_*` anahtarı eklenmedi; mevcut YouTube kota sayacı eskisi gibi güncellenir.
- v0.5.7 — İlk 3 öneri tamamlandı: `/izle` içinde gerçek notlardan açıklama taslağı, ana sayfa ve profilde gerçek son konumlardan devam paneli, yönetimde salt okunur onay merkezi. İzleme listesi yalnızca profilde; eski URL 308 ile `/profil`'e gider. Profil fotoğrafı oturum e-postasına bağlı, 4 MB sınırı ve 256×256 JPEG sıkıştırmasıyla yerel tutulur; favori/liste eski global anahtarlardan yalnızca ilk girişte tek sefer taşınır.
- v0.5.6 — Eski `/alan-sozlugu` adresi `next.config.mjs` içindeki kalıcı yönlendirmeyle `/site-rehberi`'ye gider; 404/konsol hatası yok.
- v0.5.5 — Alan sözlüğü kaldırıldı: rota, bileşen, menü girişi ve rehber kartı çıkarıldı; 39 statik sayfa, diğer sözleşmeler korundu.
- v0.5.4 — Erişilebilirlik: klavye ile sonuç gezimi, içeriğe atlama, görünür odak; korunan arayüz sözleşmeleri sabit.
- v0.5.3 — Yayın takvimi: gerçek kayıtlardan saat/yineleme çakışması uyarısı, otomatik değişiklik yok.
- v0.5.2 — Haftalık özet: gerçek kayıtlardan hesaplanan rapor JSON ve CSV olarak indirilebilir.
- v0.5.1 — Değişiklik geçmişi: gerçek yazımlar önce/sonra görüntüsüyle kaydedilir, geri alma onaylı ve doğrulanmıştır.
- v0.5.0 — API sağlığı: üç proxy uç noktası gerçek kayıtlarla salt okunur taranır, sonuçlar ölçülerek gösterilir.
- v0.4.9 — Arşiv geneli RAWG doğrulama: eksik meta önizlenir, seçilen kayıtlar onayla güncellenir.
- v0.4.8 — İzleme konumu: gerçek oynatıcı saniyesi yerel kaydedilir, “Devam Et” o ana götürür.
- v0.4.7 — Yinelenen kayıtlar: tespit + kullanıcı seçimli birleştirme, referanslar korunur.
- v0.4.6 — Arama profilleri: gerçek filtreler adla kaydedilir, uygulanır ve silinir.
- v0.4.5 — İçe aktarma: JSON/CSV önizleme, şema doğrulama ve onaylı geri yükleme.
- v0.4.4 — Alan sözlüğü: gerçek alanlar, depolama anahtarları, roller ve rotalar. `/alan-sozlugu` (v0.5.5'te kaldırıldı).
- v0.4.3 — Haftalık özet: gerçek aktivite/not/öneri/yayın kayıtlarından 7 günlük rapor. `/yonetim/haftalik-ozet`.
- v0.4.2 — Komut paleti aksiyonları: gerçek kayıtlara yazar, sonucu palet içinde bildirir.
- v0.4.1 — RAWG ↔ form karşılaştırma: farklar onayla forma yazılır, otomatik kayıt yok.
- v0.4.0 — Seri zaman çizelgesi: gerçek sezon sırası ve yayın tarihleri. `/seri-zaman-cizelgesi`.
- v0.3.9 — Veri sağlığına çapraz bütünlük kontrolleri: hayalet kimlik, yinelenen YouTube ID, boş alan.
- v0.3.8 — Yönetimde toplu alan düzenleme: önizleme, seçili kayıt, tek yazım.
- v0.3.7 — `/izle` zaman damgalı notlar: gerçek saniye, `seekTo` ile o ana dönüş.
- v0.3.6 — Favoriler ve kişisel izleme listesi; yalnızca gerçek video kimlikleri yerel depoda. `/izleme-listesi`.
- v0.3.5 — Gerçek kayıtlardan istatistik paneli: sayaçlar, tür/seri/yıl dağılımı. `/yonetim/istatistikler`.
- v0.3.4 — Editör içerik önerileri ayrı kuyrukta; kurucu/yönetici onayıyla arşive yazılır. `/yonetim/icerik-onerileri`.
- v0.3.3 — İzinli yayın hatırlatmaları: 15 dakika önce masaüstü bildirimi, silinen etkinlikte zamanlayıcı temizliği.
- v0.3.2 — Gerçek YouTube listelerinden seri çakışması onayı ve geri alma. `/yonetim/seri-cakisma`.
- v0.3.1 — Tüm yerel yazım yollarında hata uyarısı, state koruması ve Supabase çekim doğrulaması.
- v0.3.0 — Gerçek RAWG/YouTube verisinden etiket önerileri; yalnızca onaylananlar `tags` alanına eklenir.
- v0.2.9 — `/izle` tiyatro modu, hız ve altyazı tercihleri URL'de; sonraki video aynı iframe'de kalır.

## Referans Kontrol Kuralı

- Kullanıcı herhangi bir istekte bulunduğunda referans site yeniden kontrol edilir: `https://hayatimiz-oyun-youtube-arsivi.vercel.app/`
- Hafızaya güvenilmez; güncel sürüm, menüler, renkler ve davranışlar canlı siteden okunur.
- Okunabilir kaynaklar: public HTML, `/assets/hayatimiz-style.css`, `/assets/hayatimiz-app.js`, tüm public rotalar.
- Görülemeyenler: giriş sonrası kullanıcı verileri, Supabase kayıtları, analitik ve özel anahtarlar. Bunlar için kimlik bilgisi gerekir.
- Referans site şu an **v4.0.1**; yerel proje sıfırdan kurulduğu için **v0.7.2** sürümünde, yol haritası aşağıda takip ediliyor. Bu fark bilinçli.

### Kurucu Görünümü — 27.11.2026 canlı kontrol

- Kurucu hesabıyla giriş başarılı; üstte `Kurucu` rozeti ve tam yönetim erişimi görünüyor.
- Sürüm başlığı: `v4.0.1 • 👑 Tek Kurucu + Yetki Stabilite`.
- Sistem: Supabase aktif, oyun tablosu boş, 6 güncelleme notu, bakım kapalı.
- Kullanıcılar: 2 (1 Kurucu, 1 Moderatör). Rol kümesi: Kurucu, Moderatör, İçerik Editörü, Üye, Banlı — `yetkili` rolü referanste görünmüyor.
- Yönetim sekmeleri: Panel, Video Ekle, Videolar, Seriler, Bölüm Takibi, Takvim, Güncellemeler, Bakım, Kullanıcılar, Veri Sağlığı, Yetkili Rehberi.
- Referansın kendi notu: "Tüm yönetim araçları tek panel içinden açılır; sol menü kullanılmaz, üst menü sabit kalır." Bu, yerel düzenlemeyle aynı yöndedir.
- Public etiketler referanste `Arşiv` / `Koleksiyonlar`; yerel projede kullanıcı onayıyla `Videolar` / `Oynatma Listeleri` kullanılıyor. Bu fark bilinçli, değişiklik kullanıcı isteğine bağlı.
- Kimlik bilgileri dosyalara yazılmadı; yalnızca bu tarayıcı oturumunda kullanıldı.

## Yol Haritası

1. Plan / tasarım sistemi — **tamamlandı**
2. Frontend / UI / UX / responsive / animasyon — **tamamlandı**
3. Yönetim paneli — **tamamlandı**
4. Supabase — Türkçe şema `hayatimiz-oyun` projesinde uygulandı (10 boş tablo: videolar, seriler, oynatma_listeleri dahil; RLS açık); yalnızca o projeye ait gerçek anahtarların `.env.local` içine yazılması ve ilk yükleme bekliyor
5. Authentication — bekliyor
6. RAWG API — bekliyor
7. YouTube API — bekliyor
8. GitHub — bekliyor
9. Vercel — bekliyor
10. SEO / performans / test / yayın — bekliyor

## Klasör Yapısı

- `app/` — App Router sayfaları, yerleşim, stiller.
- `components/layout/` — TopBar (tek kategori menüsü), AdminNav (yönetim sekmeleri).
- `components/ui/` — Badge, Pill, Hero, StatCard, SectionHead, EmptyState, SearchForm, Progress.
- `components/site/` — VideoCard, FilterPanel, PlaylistCard, SeriesPanel, CalendarGrid, SiteApp, SitePage.
- `components/admin/` — AdminShell, AdminVideoTable.
- `lib/` — sabitler, depolama, yetki, yardımcılar.
- `docs/` — yol haritası ve tasarım sistemi.
- `public/` — statik varlıklar.
- `tests/` — doğrulama notları.

Her klasörde `OKU.md` bulunur.

## Versiyon Geçmişi

- **v0.0.0** — Aşama 1: plan, mimari ve onaylar.
- **v0.1.0** — Aşama 2: frontend, UI, UX, responsive, animasyonlar.
- **v0.2.0** — Aşama 3: yönetim paneli araçları, aktivite kaydı, yedekleme, Düzenleme Takibi ve YouTube tam çekim + uygulama akışı.

## Tamamlananlar

- Koyu temalı tasarım sistemi ve token'lar.
- 25 public/yönetim rotası, 28 statik sayfa (`/yonetim/seriler` eklendi).
- Ortak UI ve yerleşim bileşenleri.
- Yerel veri ile arama, filtre, sıralama, kartlar, boş durumlar.
- Giriş/kayıt, rol görünümü, yönetim kabuğu.
- Yönetimde arama, durum filtresi, sıralama, sayfalama ve toplu işlemler.
- Rol yönetimi, aktivite kaydı, veri sağlığı kontrolü, JSON/CSV yedek.
- Üç etiket değişikliği; rota adları korundu.
- Referans site paletiyle renk, tipografi ve kart ölçüleri eşitlendi.
- Kategori menüsü tek üst barda ortalandı; sol menü ve üst arama alanı kaldırıldı.
- Ana sayfa butonları referansla karşılaştırılıp tamamlandı: takvim, öne çıkanlar, seriler, özet ve güncelleme bölümleri; arama formu 760px'e genişletildi.
- Takvim bloğu referans dikdörtgen paneli ve kırmızı `Takvimi Aç` butonuyla eşitlendi.
- Ana sayfa alt ızgarası referans düzenine geçirildi: sol ana kolon, sağda üç panel; demo içerik kullanılmadı.
- Ana sayfa hero'su geniş ekranda iki kolon; boş arşiv vitrini açıklama metninin sağında konumlandı.
- Videolar sıralama içeriği emojili referans seçenekleriyle eşitlendi; yedi mod gerçek veri üzerinde çalışıyor.
- Durum filtresi emojili; `Filtrele`/`Temizle` native GET ile çalışıyor; boş sonuç mesajı ve toast uyarısı `⚠️ Bu filtreyle oyun bulunamadı.`
- `/koleksiyonlar` görünümü Oynatma Listeleri Merkezi düzenine geçirildi; dört özet kartı, seri/tür grupları ve gerçek veriden boş durum notları var. Görünen "koleksiyon" metni "oynatma listesi" oldu; rota korundu.
- Referans `/oyun-arsivi` renkleri (canlı CSS okuması) tüm siteye uygulandı: koyu lacivert zemin, kırmızı/mavi/mor huzmeler, 30px üst bar, 34px hero, 24px panel, 18px input, 22–26px kart. Demo içerik eklenmedi.
- `/seriler` referans Premium Seri Merkezi düzenine geçirildi: dört özet kartı, yedi seçenekli çalışan sıralama, harf dizini, durum blokları ve kapak/ilerleme/sıradaki bölüm taşıyan premium seri kartı. Tüm değerler gerçek video kayıtlarından geliyor; yönetim bağlantısı admin ile gizli/görünür.
- `/yayin-takvimi` referans ay görünümüyle eşitlendi: beş kutulu özet şeridi, bugün kartı, 7 sütunlu takvim, `Plan yok` hücreleri, bugün çerçevesi ve kapaklı yayın listesi. Saat `🕒 SS:DD:SS` olarak her saniye yenileniyor; React etkisi çalışmasa da bağımsız zamanlayıcı devrede. İstatistikler gerçek yayın kayıtlarından türetiliyor; demo veri yok.
- `/status` referans public durum düzenine geçirildi: 8 durum kartı, yayın öncesi kontrol listesi, gerçek güncelleme notları ve takvim özeti. Supabase/Vercel/v4.0.1 ifadeleri yerine yerel mod, `🎬 Videolar` ve `v0.2.0` kullanıldı; tüm sayılar gerçek kayıtlardan geliyor.
- `/site-rehberi` referans rehber iskeletiyle eşitlendi: `guideHero`, üç değerli `guideScore`, altı kart ve gerçek yerel notlardan `📝 Son durum özeti`; bakım kartı yetkisiz kullanıcıya public durum sayfasını açıyor.
- `/yonetim/oyun-ekle` formu emojili alanlarla güncellendi; `📌 Durum` beş tıklanabilir buton, `🏷️ Tür / Kategori` yazılabilir metin alanı ve altında 20 türün tamamı emojiyle listeleniyor. `📅 Çıkış Tarihi` gün - ay - yıl seçen takvim alanı ve uzun Türkçe önizleme gösteriyor; video adı üstünde `01 Temel Bilgiler`, Kapak URL üstünde `02 Görseller`, etiketler üstünde `03 Etiketler ve Kaynaklar` başlıkları yer alıyor; `🎮 Platformlar` alanı kayda ekleniyor. Etiketler 11 butonla seçiliyor; etiketlerden sonra YouTube Playlist URL alanı ve paneli yer alıyor, API olmadığında net hata gösteriliyor. Ardından RAWG ID / Slug, Steam App ID, Puan, Meta Kaynağı alanları ve Meta Paneli geliyor. `📝 Açıklama` kaldırıldı; yerine `04 Hikaye ve Karakter/Mekan` bölümü, iki textarea ve Hikaye Atölyesi paneli var. Video adının sağında `🔍 Çek` butonu duruyor. Yönetim `Videolar` başlığında `Yeni Video`, `Yerel Veriden Çek`, `Oynatma Listeleri`, `Serileri Yönet` ve `Bölüm Takibi` butonları yer alıyor; yerel çekme gerçek kayıtları okuyor, demo/örnek üreten buton yok. Yönetim menüsünde `Videolar`dan sonra `🎬 Seriler` eklendi; `/yonetim/seriler` referans `Seri Yönetimi` düzeninde, gerçek yerel videolarla çalışıyor. `/yonetim/bolum-takibi` de referans düzene getirildi: `Bölüm Takibi` başlığı, `Video Ekle` / `Mevcut Videolar` butonları, net boş durumu ve gerçek `episodes` / `watched` kayıtlarıyla bölüm kartları; diğer rotalar değişmedi. `/yonetim/yayin-takvimi` gerçek ay kutularına geçti; bugünün uzun tarihi/saati saniyeyle gösteriliyor ve bugünün kutusu yeşil. `/yonetim/guncelleme-notlari` profesyonel `Güncellemeler` kartlarına geçti; `Notlar` görünen adı değişti, rota ve public metinler aynı. `/yonetim/bakim-modu` durum/yüzde/mesaj/tahmini açılış formu, dört özet kartı ve yerel önizlemeyle yenilendi; açık/kapalı bayrağı ve public bypass korundu. `/yonetim/kullanicilar` emoji rolleriyle kullanıcı merkezi oldu: ekleme, düzenleme, silme, banlama ve filtreleme gerçek yerel kayıtlarda çalışıyor; kurucu ve kendi hesabı korumaları var. Rol sistemi 10 role çıkarıldı; `yayinci`, `medya`, `notlar` yönetim erişimi alır, `denetci` ve `banned` almaz. `/yonetim/veri-sagligi` 15 gerçek kontrollü, skorlu ve koruma durumlu profesyonel merkeze geçti; yerel yenileme ve JSON/CSV yedek kayıt silmeden çalışıyor. `/yetkili-rehberi` 10 rollü profesyonel rehber oldu; yönetim menüsündeki `📜 Aktivite` butonu kaldırıldı, rota korundu.

- `/yonetim/supabase` eklendi: 10 Türkçe tablonun kayıt sayısı, bağlantı testi, yerel veriyi yükleme, Supabase'den çekme ve uzak tabloları boşaltma butonları. Anahtarlar olmadan ekran kurulum adımlarını gösterir, hiçbir veri yazmaz; localStorage ve giriş oturumu korunur. `public/sql/hayatimiz-oyun-turkce-tablolar.sql` eski public tablolarını kaldırıp boş Türkçe tablolar oluşturur; bu SQL 27.11.2026'da `hayatimiz-oyun` projesinde çalıştırıldı. Site modeline göre `oyunlar` → `videolar` düzeltildi ve `oynatma_listeleri` eklendi; son hâl 10 boş tablo. Eski proje/deployment/repo ve `.env.local` değişmedi.
- `/giris-yap` ve `/kayit-ol` profesyonel iki kolonlu forma geçti: alan etiketleri, şifre göster/gizle, satır içi hatalar, gerçek kayıt kontrolü ve girişte `Beni hatırla` seçeneği. Test girişi kartı, hazır rol butonları ve `Örnekleri Geri Yükle` kaldırıldı. `Beni hatırla` kapalıyken oturum tarayıcı oturumuyla sınırlı; açıkken `hyo_session_v1` kalıcı olur. Kurucu girişi ve diğer rotalar değişmedi.

- Supabase ve Vercel kayıtları temizlendi, projeler korundu (28.11.2026): yeni Supabase projesindeki 10 Türkçe tablonun satırları silindi (toplam 2910 satır: 1317 video, 33 seri, 240 liste, 1320 site ayarı); şema ve ortam değişkenleri duruyor. Yeni Vercel projesindeki 10 production deployment silindi, proje kaldı; eski Supabase projesi, eski Vercel projesi/deployment'ları, alias'ler ve GitHub deposuna dokunulmadı.
- Local `yedek/hayatimiz-oyun-yedek-2026-11-27.zip` sürümüne döndürüldü (28.11.2026): 137 dosya geri yazıldı, ZIP dışında kalan 14 kaynak dosya `%TEMP%\opencode\hyo-local-ekler-2026-11-28` altına alındı; `.env.local` ve çalışma klasörleri korundu. Build hatasız (30 statik sayfa + 3 dinamik rota), `/ana-sayfa` HTTP 200, `topbar` aktif. Sürüm `v0.2.0`, yeni deploy/commit/push yok.
- RAWG `🔍 Çek` ardışık aramalarda eski oyunu döndürüyordu (28.11.2026): `🎬 Video Adı` değişince `rawgId` / `rawgSlug` / `steamAppId` temizleniyor, çekim her zaman `ad=` ile yapılıyor. GTA 5 → V, GTA 6 → VI, GTA 4 → IV doğrulandı; konsol hatası 0.
- Öncelikli 6 özellik tamamlandı (28.11.2026): kanal/playlistten forma aktarım (kota yedeğiyle), RAWG + YouTube birleşik çekim, günlük kota rozeti, ana sayfa **İzlemeye Devam**, JSON yedek ve Ctrl+K komut paleti eklendi. YouTube route'ları beklenen kota hatalarında `ok:false` döndürüyor; tarayıcı konsolunda 502 yok. Build 30 statik + 6 dinamik, 6 rota 200, 18/18 yeni CSS sınıfı, test verisi temizlendi; yalnızca local değişiklik, anahtarlar gizli kaldı.
- Düzenleme Takibi ve YouTube'dan Çek geri eklendi (28.11.2026): karantinadaki `AdminDuzenlemeTakibi.js`, `/api/supabase/islem`, `/api/youtube/kanal-listeleri`, `lib/seri.js`, `lib/youtubeListeler.js` ve takip sayfası geri kuruldu; panelde çekim butonu + takip bağlantısı/kartı/menü girişi var. ✓ işareti localStorage ve Supabase `site_ayarlari` tablosundaki `duzenleme:<videoId>` anahtarına round-trip ile işlenir. Liste rotası kota hatalarında `ok:false` döndürüyor; `YOUTUBE_KANAL_ID` importu tamamlandı.
- 1920×1080 arayüz düzeltmesi (28.11.2026): `1560px` genişlik sınırı kaldırıldı (tam genişlik + 26px kenar), orta menü ile sağ oturum alanı ayırıcıyla ayrıldı, palet/kapak karartması açıldı, kapaksız gerçek YouTube kayıtlarına `youtubeId` veya gerçek YouTube URL'sinden çıkarılan kimlikle `i.ytimg.com` thumbnail fallback'i eklendi. Build hatasız, yatay taşma 0, konsol hatası 0, uzak kayıt değişmedi.
- Koyu premium arayüz (28.11.2026): tüm site public + yönetim tek Obsidyen/IRIS tasarım sistemine geçirildi; yeni renk token'ları, cam üst bar, gradyan aktif menü, editorial hero, tutarlı kart/tablo/form/takvim yüzeyleri. Rota, etiket, veri akışı ve anahtarlar değişmedi. Build hatasız, 10 rotada yatay taşma 0, konsol hatası 0, test verisi temizlendi.
- YouTube tam çekim + uygulama akışı (28.11.2026): `📥 YouTube Kanalını Çek`, takip sayfasındaki `📥 Çek` ve `🔄 Senkronize Et` aynı `kanalÇek()` akışından geçiyor. Canlı yayınlar/uzun videolar zorunlu, gerçek kanal oynatma listeleri bağımsız çekiliyor; liste başarısızsa videolar yine arşive ekleniyor ve kayıtlı listeler sezon adı için kullanılıyor, kanal başarısızsa yazım yok. Seriler dizi/sezon mantığıyla çalışıyor: `… Serisi` franchise, diğer gerçek listeler oyun/sezon, kanal videoları bölüm; `/seriler` sezon bloklarını gösteriyor. Gerçek listeler ayrıca `/koleksiyonlar` kartlarında ve `/oyun-arsivi?playlist=...` filtresinde gerçek video kimlikleriyle çalışıyor. `/oyun-arsivi` ayrıca canlı yayın + video dahil `📅 En Eski YouTube Yayını` ve `🆕 En Yeni YouTube Yayını (Canlılar Önce)` sıralamasına sahip (toplam 9 mod). Build 30 statik + 7 dinamik, konsol hatası 0, test anahtarları temizlendi, uzak kayıt değişmedi.
- Seri ve yönetim sıralaması düzeltmesi (28.11.2026): `Easter Egg` çapraz referansları ana oyun sanılmıyor; `It Takes Two || A Way Out Easter Egg Odası` artık `It Takes Two` serisinde. `/seriler` harf dizini kaldırılıp `?q=` seri aramasına geçti; `Tüm Seriyi İzle` gerçek videoları sırayla oynatan `/izle?series=<ad>` ekranına gidiyor. Yönetimde seri/video/oynatma listesi arama + sürükle-bırak sıralama var; yeni `/yonetim/oynatma-listeleri` rotası eklendi ve kayıtlı liste sırası `/koleksiyonlar` dahil her yerde korunuyor. Build hatasız, 12 rota 200, konsol hatası 0, test verisi temizlendi; uzak kayıt/deploy/commit/push değişmedi.
- Çıkış tarihi güncellemesi otomatik kaydediliyor (28.11.2026): `Güncelle ve Kaydet` düğmesi ayrı kaydet gerektirmeden sezonları ve oyun sırasını yazar; bildirim gösterilir. Ayrı kaydet tıklanmadan localStorage, `/seriler` ve `/izle` doğrulandı, build hatasız, konsol hatası 0.
- Sezonlar çıkış tarihine göre güncelleniyor (28.11.2026): yönetimde `📅 Çıkış Tarihine Göre Güncelle` sezonları ilk `releaseDate` değerine göre yeniden numaralandırıyor; kayıtla birlikte `/seriler` ve `/izle` aynı sırayı kullanıyor. Numarasız sezonlar da varsayılan olarak tarihe göre açılıyor. Ters numaralı test doğru, build hatasız, konsol hatası 0.
- Yönetim seri seçimi ve sezon düzenleme düzeltildi (28.11.2026): soldan seçilen serinin yalnızca kendi oyunları sağda görünüyor; `Tüm Videolar` taşıma için ayrı kapsam. Sezon adı/numarası düzenlenip kaydediliyor, `/seriler` ve `/izle` aynı sırayı kullanıyor. Tersleme testi doğru, build hatasız, konsol hatası 0.
- Seri başlığı tıklaması ve yönetim bağlantısı düzeltildi (28.11.2026): başlık herkese açıkta `/izle?series=...`, yönetimde `/yonetim/seriler?seri=...` adresini açıyor; `Seriyi Düzenle` ilgili seriyi seçili getiriyor. Üstteki “Seri sırasına göre” seçeneği artık gerçek sezon/oyun sırasını kullanıyor; sezon seçicisi kart başlığına taşındı. Ters alfabetik testte sıra doğru, konsol hatası 0.
- Seri kartına sezon sıralaması seçicisi eklendi (28.11.2026): her kartta `select[name=sezon-siralama]` ile Oyun sırası / Çıkış tarihi / A-Z seçilebiliyor; sıralama yalnızca o kartı etkiliyor, `/izle` ve üst filtre aynı kalıyor. Açık sezonlar sıralama değişince korunuyor, sezon numaraları yeniden atanıyor. Ters tarihli Uncharted testinde üç mod da doğru, konsol hatası 0.
- Seri sezon sırası video eşleşmesi ve yayın tarihiyle düzeltildi (28.11.2026): çakışan oyun listelerinde başlıkla eşleşen sezon seçiliyor; sezon adında numara yoksa videolardan oyun numarası türetiliyor, `1.Bölüm` yanlış oyun numarası sayılmıyor. Numara yoksa ilk yayın tarihi sıralıyor. `/seriler` ve `/izle` aynı sırayı kullanıyor; ters tarih ve çakışan liste testinde sıra doğru, konsol hatası 0.
- Sürüm tek kaynak ve kurala göre artıyor (28.11.2026): `package.json` sürümü tek kaynak; `lib/constants.js` ve `app/layout.js` oradan besleniyor. Sağ basamak 9'a kadar artıyor, sonra ortadaki, sonra en soldaki basamak ilerliyor. `npm run surum:artir` ve `npm run test:surum` eklendi; sürüm `v0.2.1`. Build ve dört public rotada görünüm doğrulandı, konsol hatası 0.
- Gömülü izleme ve oyun-bölüm sırası (28.11.2026): `/izle` artık tek YouTube iframe'inde kalıyor; sonraki/bölüm seçimi `router.replace` ile sayfa yenilenmeden oynatıcıyı değiştiriyor. `izlemeSırası()` gerçek liste/başlıktan oyun numarasını ve bölüm numarasını algılıyor; oyun 1'in 1→son bölümü, ardından oyun 2'nin 1→son bölümü oynatılıyor. `/seriler` sezon kartları da aynı sırada. Karışık 6 videoluk testte sıra doğrulandı, scroll sabit kaldı, konsol hatası 0, uzak kayıt değişmedi.
- Seriler görünümü akordeon ve sabit filtre (28.11.2026): sezonlar kapalı başlıyor, tekli/toplu açma-kapatma eklendi; `.seriesSortPanel` kaydırmada üst bar altında sabit. Sayfa yüksekliği 3 sezonda 1279px → 1609px (tümü açık), test seçicileri korundu. Build hatasız, konsol hatası 0, test verisi temizlendi; deploy/commit/push yok.
- Seri kaydı ve F5 kalıcılığı (28.11.2026): video formunda elle değiştirilen seri artık `seriElle:true` ile kaydediliyor; açılışta otomatik YouTube seri düzeltmesi yalnızca `hyo_seri_duzeltme_v3` yoksa bir kez çalışıyor. Seri paneli tüm videoları gösteriyor, başka serideki video işaretlenip hedef seriye taşınabiliyor; video arama eklendi. Build hatasız, konsol hatası 0, test verisi temizlendi; uzak kayıt/deploy/commit/push değişmedi.
- Yönetim aksiyonları ve gerçek logo (28.11.2026): seri panelinde `Seriyi Sil`, video başına `Düzenle` ve `Seriden Çıkar`; oynatma listelerinde satır içi düzenleme/silme eklendi. Liste değişiklikleri `hyo_oynatma_listeleri_gorunumu_v1` içinde tutuluyor, YouTube kaynağına dokunulmuyor. Gerçek logodan şeffaf 512/64/180 px PNG'ler üretildi, yer tutucu `icon.svg` kaldırıldı; üst bar ve yönetim sekmeleri kaydırmada sabit. Build hatasız, konsol hatası 0, test verisi temizlendi; uzak kayıt/deploy/commit/push değişmedi.

## Yapılacaklar

- Aşama 4 (kısmen tamamlandı): SQL `hayatimiz-oyun` projesinde çalıştırıldı. Sıradaki adım: `.env.local` içine **o projeye ait** gerçek `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` yazmak; ardından bağlantı testi ve ilk yükleme. Kullanıcının mevcut anahtarları eski Supabase'e ait olduğu için kullanılmadı; eski proje/deployment/repo'ya dokunulmadı.
- Aşama 5: gerçek authentication.
- Aşama 6/7: RAWG ve YouTube API.
- Aşama 8: GitHub deposu.
- Aşama 9: Vercel yayını.
- Aşama 10: SEO, performans, test, yayın.

## Son Güncelleme

- 28.11.2026 — v0.2.8, seri/sezon kaydında sessiz başarısızlık giderildi: `yaz()` sonucu kontrol ediliyor, yazım hatasında uyarı görünüyor ve “kaydedildi” mesajı basılmıyor. Bilinçli depolama hatası ve normal kayıt akışı doğrulandı; build hatasız, konsol hatası 0. Deploy/commit/push yok.
- 28.11.2026 — v0.2.7, çıkış tarihi güncellemesi artık tek düğmeyle kaydediliyor; ayrı kaydet gerekmiyor. localStorage, `/seriler` ve `/izle` doğrulandı, build hatasız, taze sekmede konsol hatası 0. Deploy/commit/push yok.
- 28.11.2026 — v0.2.6, sezonlar yönetimden çıkış tarihine göre güncelleniyor; kayıt sonrası `/seriler` ve `/izle` aynı sırayı gösteriyor. Ters numaralı test ve numarasız varsayılan sıralama doğru, build hatasız, taze sekmede konsol hatası 0. Deploy/commit/push yok.
- 28.11.2026 — v0.2.5, yönetimde seçilen serinin oyunları doğru görünüyor; sezon adı ve sırası düzenlenip `/seriler` + `/izle` içinde aynen kullanılıyor. Tersleme testi doğru, build hatasız, taze sekmede konsol hatası 0. Deploy/commit/push yok.
- 28.11.2026 — v0.2.4, seri başlığı tıklanabilir: herkese açıkta izleme, yönetimde `?seri=` ile ilgili seri; üstteki “Seri sırasına göre” gerçek oyun/sezon sırasında sıralıyor, kart seçicisi başlığa taşındı. Ters alfabetik test ve yönetim tıklaması doğru, build hatasız, taze sekmede konsol hatası 0. Deploy/commit/push yok.
- 28.11.2026 — v0.2.3, her seri kartında sezon sıralaması seçicisi: Oyun sırası / Çıkış tarihi / A-Z. Ters tarihli testte üç mod doğru, açık sezon korundu, `/izle` etkilenmedi; build hatasız, konsol hatası 0, test verisi temizlendi. Deploy/commit/push yok.
- 28.11.2026 — v0.2.2, `/seriler` ve `/izle` sezon sırası videolardan/oyun başlığından doğrulanıyor; yayın tarihi yedek sıralayıcı. Çakışan liste + ters tarih testinde sıra doğru, konsol hatası 0, test verisi temizlendi. Deploy/commit/push yok.
- 28.11.2026 — v0.2.1, sürüm `package.json` tek kaynağından artıyor; sağ → orta → sol kuralı, `surum:artir` / `test:surum` komutları. Build hatasız, 4 rotada `v0.2.1` doğrulandı, konsol hatası 0. Deploy/commit/push yok.
- 28.11.2026 — v0.2.0, `/izle` gömülü tek oynatıcı + otomatik oyun/bölüm sırası; sonraki geçiş sayfa yenilenmeden, kaydırma sabit. Build hatasız, konsol hatası 0, test verisi temizlendi. Deploy/commit/push yok.
- 28.11.2026 — v0.2.0, `/seriler` sezonları açılır/kapanır, filtre paneli sabit; daha kısa sayfa ve profesyonel kart görünümü. Build hatasız, konsol hatası 0, test verisi temizlendi. Deploy/commit/push yok.
- 28.11.2026 — v0.2.0, video formu seri kaydı `seriElle` ile kalıcı; F5'te otomatik eşleşme tekrar uygulanmıyor. Seri panelinde videolar seriler arası taşınabiliyor, video arama eklendi. Build hatasız, konsol hatası 0, test verisi temizlendi. Deploy/commit/push yok.
- 28.11.2026 — v0.2.0, yönetimde seri/video/oynatma listesi silme-düzenleme, seriden video çıkarma, gerçek logo + favicon ve sabit yönetim sekmeleri tamamlandı. Build hatasız, konsol hatası 0, test verisi temizlendi. Deploy/commit/push yok.
- 28.11.2026 — v0.2.0, seri eşleşmesi (`anaOyunAdı`), seri araması, `/izle?series=` akışı ve yönetimde arama + sürükle-bırak sıralama tamamlandı; `/yonetim/oynatma-listeleri` eklendi. Build hatasız, 12 rota 200, konsol hatası 0, test verisi temizlendi. Deploy/commit/push yok.
- 28.11.2026 — v0.2.0, öncelikli 6 özellik localde tamamlandı: kanal/form aktarımı, birleşik çekim, kota rozeti, İzlemeye Devam, JSON yedek ve komut paleti. Build 30 statik + 6 dinamik, örnek rotalar 200; geliştirme sunucusu `http://localhost:3000` açık. Deploy/commit/push yok.
- 28.11.2026 — v0.2.0, yönetim paneline Düzenleme Takibi ve YouTube'dan Çek geri eklendi; `/yonetim/duzenleme-takibi` 200, build hatasız, test verisi temizlendi. Deploy/commit/push yok.
- 28.11.2026 — v0.2.0, `YouTube Kanalını Çek` canlı yayın/videoları liste hatasından bağımsız arşive ekliyor; seriler dizi/sezon bloklarıyla gösteriliyor (`… Serisi` franchise, oyun listeleri sezon, videolar bölüm). `/koleksiyonlar` ve `playlist` filtresi ayrı kaldı. Build hatasız, konsol hatası 0, test verisi temizlendi. Deploy/commit/push yok.
