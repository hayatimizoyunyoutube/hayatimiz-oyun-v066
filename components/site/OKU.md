# OKU.md — components\site

## Amaç
Public sayfa bileşenleri ve SiteApp/SitePage.

## İçindeki dosyalar
Bu klasördeki dosyalar, ilgili klasörün görevini destekleyen tam kaynak dosyalarıdır.

## Görevler
- Klasör sorumluluğundaki kodu barındırır.
- Ortak stilleri ve bileşenleri kullanır.
- Değişiklikler MASTER OKU.md ve PROJE-MANIFESTO.md'ye işlenir.

- `FilterPanel.js` — kayıtlı arama profilleri: adla kaydet, uygula, sil; boş filtrede hayalet profil oluşturmaz, `select[name=sort] option` korunur.

- `VideoNotlari.js` — son izleme konumu kartı; “Devam Et” gerçek oynatıcıya `seekTo` komutu gönderir.

- `AciklamaTaslagi.js` — `/izle` içinde video alanları ve zaman damgalı notlardan metin üretir; panoya kopyalar, depolamaya yazmaz.

- `DevamEtPaneli.js` — gerçek `izlemeKonumlari` saniyelerinden kart üretir; `?devam=1` ile oynatıcıya `seekTo` gönderir, örnek konum üretmez.

- `ProfilKarti.js` — oturum e-postasına bağlı yerel fotoğraf; görsel türü/4 MB kontrolü, 256×256 JPEG sıkıştırma ve silme.

- `NotDefteri.js` — arşivdeki gerçek videolara bağlı zaman damgalı notları kronolojik gruplar; Markdown/CSV dosyasını tarayıcıda üretir, depolamaya yazmaz.

- `IzlemeIstatistikleri.js` — konum/bölüm/favori/liste/not sayılarını gerçek kayıtlardan türetir; örnek ilerleme üretmez.

- `SonrakiBolumKuyrugu.js` — `izlemeSırası()` sonucundan tamamlanmamış ilk bölümü önerir; kayıtlı saniye varsa devamlı açar, yoksa baştan açar.

- `IzlemeListesi.js` — artık yalnızca `profilSayfa()` içinde kullanılır; ayrı rota ve menü girişi yok.

- `CalendarGrid.js` — yayın takvimi çakışma uyarıları; aynı gün 30 dakikadan az aralıklı saatler ve yinelenen oyun/bölüm gerçek kayıtlardan tespit edilir.

- `SiteApp.js` komut paleti — ↑↓ sonuç gezinimi, `aria-activedescendant`, seçili sonuç vurgusu ve `İçeriğe geç` bağlantısı.

## Güncelleme Geçmişi
- v0.7.7 — `SiteApp.js` aynı iframe'i taşıyan mini/PiP modunu (`🪟 Mini (PiP)`, `position: fixed`) ve scroll tabanlı otomatik mini oynatıcıyı ekledi; konum kayıtları Supabase'de `tarih` karşılaştırmasıyla birleştiriliyor. Gerçek `infoDelivery` / `onStateChange` olaylarından izleme özeti üretiliyor. `PlaylistCard` doğrulanmış gerçek kapak hover önizlemesi ve `/api/youtube/sureler` kaynaklı toplam süre satırı gösteriyor. Intro/outro için gerçek zaman damgası verisi yok; butonlar gizli. Canlıda tek iframe, **420×287** mini kutu, **239** süre satırı, konsol hatası **0**; korunan seçiciler ve 9/7/3 seçenek sayıları değişmedi.
- v0.7.6 — `SiteApp` yerleşiminde `.topbar` artık viewport'a `fixed`, `.appBody` üst boşluğu `--ust-bar-yuksekligi` değişkeniyle ayarlanıyor; üst kategori menüsü sayfanın en altına kadar aynı yerde kalıyor. Canlıda `/seriler` üzerinde `scrollY=0/1200/6000/17536` için bar **x=14, y=14, 963×134**, konsol hatası **0**. `/api/kapak`, `listeKapağı()` fallback, `?liste=` kuyruğu ve gerçek YouTube kapakları değişmedi.
- v0.7.5 — `SiteApp` kabı `.appShell` üzerindeki giriş animasyonundan `transform` katmanı kaldırıldı; `⌘ K` global arama butonu artık uzun sayfalarda da viewport'ta sabit kalıyor. Canlıda `/seriler` üzerinde `scrollY=0` ve `1200` için buton aynı yerde, konsol hatası **0**. Bileşen veri akışı, `/api/kapak`, `listeKapağı()` fallback, `?liste=` kuyruğu ve gerçek YouTube kapakları değişmedi.
- v0.7.4 — Sunum düzeltmesi: `PlaylistCard` kapak kutusu **429×241**, `SeriesPanel` banner'ı **427×240**, küçük kapak **158×89**; üçü de 16:9 `contain` ve kart genişliğini dolduruyor. Bileşen veri akışı değişmedi: `/api/kapak`, `listeKapağı()` fallback, `?liste=` kuyruğu ve gerçek YouTube kapakları aynen duruyor. Yeni kalıcı `hyo_*` anahtarı veya sahte kapak yok; canlıda kırık **0**, konsol hatası **0**.
- v0.7.3 — Sunum düzeltmesi: `PlaylistCard` kapak kutusu **320×180 / 16:9 / contain**, `SeriesPanel` banner'ı **320×180 / 16:9 / contain**, küçük kapak **112px / 16:9**; mobilde banner **280px**. Bileşenlerin veri akışı değişmedi: `/api/kapak` doğrulaması, `listeKapağı()` fallback, `?liste=` kuyruğu ve gerçek YouTube kapakları aynen duruyor. Yeni kalıcı `hyo_*` anahtarı veya sahte kapak yok; canlıda kırık **0**, konsol hatası **0**.
- v0.7.2 — `PlaylistCard` artık liste kartını `/izle?liste=<id>&id=<ilkVideoId>` ile sitede açıyor; YouTube listesi ikincil `📺 YouTube'da Aç` bağlantısında. Kapak `150px` kutuda `object-fit: contain` ile tam gösteriliyor ve yüklenemezse emoji yer tutucuya düşüyor. `SiteApp` `kapakÇözümleri` state'iyle `/api/kapak` yanıtından gerçek yüksek çözünürlüklü kapakları alıyor, kayıtlı `listeKapağı()` güvenli fallback kalıyor; `izleSayfa()` `?liste=` sırasını kuyruk olarak kullanıyor. `SeriesPanel` banner'ı 104px (mobil 92px), küçük kapak 64px. Yeni kalıcı `hyo_*` anahtarı yok.
- v0.7.1 — `SeriesPanel` seri kapak adaylarını `Image()` ile gerçekten yükleyip çözünürlüğü ölçüyor; YouTube'un 404 ile gönderdiği 120×90 placeholder yerine sıradaki gerçek kapaya geçiyor. Özel kapaklar korunuyor, `onError` yedek kaldı; yeni depolama anahtarı yok.
- v0.7.0 — `SeriesPanel` seri kartlarında geniş gerçek kapak banner'ı kullanıyor; görsel hata verdiğinde `youtubeKapakAdaylari()` sıradaki çözünürlüğe geçiyor. `SiteApp` video formuna `sezonNo` / `sezonAdı` alanlarını ve seri/sezon dönüş bağlamını ekledi; `videoyuKalıcıSil()` silme zinciri localStorage, geçmiş, aktivite ve Supabase yazımını kapsıyor. Düzenlemede ham `sezonNo=0` kayıtlarında görünen sezon numarası korunuyor. Yeni kalıcı `hyo_*` anahtarı yok.
- v0.6.4 — `SiteApp` içindeki `hyo_seri_duzeltme_v3` okuma/yazması kaldırıldı; eski bayrak açılışta siliniyor ve seri düzeltmesi yerel kayıtlardan yeniden hesaplanıyor. Yazım başarısızsa eski kayıtlar korunuyor. Yeni depolama anahtarı eklenmedi.
- v0.6.3 — `SiteApp` üst bara profil fotoğrafını iletmek için `profilFotoAnahtarı()` yardımcısını ekledi; fotoğraf kaydetme/silme ve `ProfilKarti` aynı anahtarı kullanıyor. `TopBar` artık oturum adını ve gerçek fotoğrafı gösteriyor; yeni depolama anahtarı yok.
- v0.6.2 — `SiteApp` arşiv varsayılan sıralamasını `newest` yaptı ve Hero başlığını `🎬 Son Videolar` olarak güncelledi. Yerel kapak yardımcısı kaldırıldı; `VideoCard`, `PlaylistCard`, `SeriesPanel` ve türetilen liste/tür kartları `lib/youtubeListeler.js` içindeki `videoKapağı()` / `listeKapağı()` kaynağını kullanıyor. `/seriler` formundaki `az` varsayılanları ve korunan seçiciler değişmedi.
- v0.6.1 — `anaSayfa()` dört bloğa indirildi; ikinci devam bloğu, Hızlı İşlemler, takvim kartı ve yan özet panelleri kaldırıldı. Kullanıcı metinlerindeki iç QA jargonu sadeleştirildi; `VideoCard`, `DevamEtPaneli`, `select[name=sort]` ve premium seri seçicileri korundu.
- v0.6.0 — `SiteApp` YouTube kota durumunu açılışta gün kontrolüyle yükler; eski günün `kotaDolu` bayrağı yönetim butonunu kilitlemez.
- v0.5.9 — `YouTubeYeniIcerikler` site bileşeni, ana sayfa önizlemesi ve `/youtube` rota dalı kaldırıldı; çekim `components/admin/AdminYoutubeYeni.js` içinde yönetime özel çalışır.
- v0.5.8 — `NotDefteri`, `IzlemeIstatistikleri`, `SonrakiBolumKuyrugu`, `YouTubeYeniIcerikler` eklendi. `SiteApp` içinde `aynıOynatıcıdaAç(id, devamEt)` iframe durumunu sıfırlar ve `devam` parametresini yalnızca kayıtlı konum varsa ekler.
- v0.5.7 — `AciklamaTaslagi`, `DevamEtPaneli`, `ProfilKarti` eklendi; `IzlemeListesi` profil sayfasına bağlandı. Favori/liste anahtarları e-postaya göre ayrıldı, eski global liste ilk girişte tek sefer taşınır.
- v0.5.5 — `AlanSozlugu` bileşeni, sayfa fonksiyonu, rota dalı ve rehber kartı kaldırıldı; korunan seçiciler ve diğer bileşenler aynı.
- v0.5.4 — Klavye gezinimi ve odak erişilebilirliği eklendi; korunan rota/seçici adları değiştirilmedi.
- v0.5.3 — `CalendarGrid` çakışma paneli ve çakışan gün işareti eklendi; otomatik düzeltme yapılmaz, saati olmayan kayıt için varsayılan saat uydurulmaz.
- v0.4.8 — `VideoNotlari` konum kartı eklendi; konum yalnızca gerçek `infoDelivery` mesajından, 5 saniyelik eşikle kaydedilir.
- v0.4.6 — `FilterPanel` arama profili arayüzü eklendi; profiller `SiteApp` üzerinden yerel depoda tutulur.
- v0.4.4 — `AlanSozlugu` bileşeni ve `/alan-sozlugu` sayfası eklendi; terimler `constants.js`/`auth.js` kaynaklarından üretiliyordu, gizli anahtar yoktu (v0.5.5'te kaldırıldı).
- v0.4.2 — `komutCalistir()` palet sonuçlarını rota ve aksiyon olarak ayırıyor; favori/izleme listesi yazımlarının sonucu palet içinde gösteriliyor.
- v0.4.1 — `videoFormu()` içine RAWG karşılaştırma paneli bağlandı; onaylanan farklar forma yazılır, kalıcı kayıt için mevcut kaydet akışı kullanılır.
- v0.4.0 — `SeriZamanCizelgesi` bileşeni `sezonluSeriler()` çıktısını gerçek tarihlerle gösteriyor; `/seriler` ve `/izle` sırası değişmedi.
- v0.3.8 — `yonetimVideolar()` toplu alan güncelleme geri çağrısı eklendi; seçili kimlikler dışındaki kayıtlar değişmez.
- v0.3.7 — `VideoNotlari` bileşeni `/izle` içinde gerçek `infoDelivery.currentTime` değerini gösteriyor; notlar `videoId + saniye` ile yazılıyor, “Atla” `seekTo` postMessage gönderiyor.
- v0.3.6 — `VideoCard` favori/izleme listesi düğmeleri aldı; `SiteApp` kimlikleri `kaydet()` ile yazıyor, `IzlemeListesi` gerçek arşiv kayıtlarını gösteriyor. Korunan `.videoCard h3` ve `.metaLine span:last-child` seçicileri değişmedi.
- v0.3.4 — `SiteApp` editör önerilerini ayrı kuyrukta bekletiyor, seri çakışması kararlarını kalıcı yazıyor, izinli bildirim zamanlayıcılarını kuruyor; tüm yeni yazımlar `yaz()` sonucunu kontrol ediyor. `videoFormu()` gerçek kaynaklı etiket önerilerini onaya sunuyor.
- v0.3.1 — Tüm yerel yazım akışlarında `YAZIM_HATASI` kontrolü eklendi; Supabase çekiminde `onVeri()` başarısızsa hata fırlatılıyor ve “çekildi” mesajı basılmıyor.
- v0.2.9 — `izleSayfa()` tiyatro/hız/altyazı tercihlerini URL'de tutuyor; YouTube `postMessage` ile `setPlaybackRate` uygulanıyor, sonraki video aynı iframe'de açılıyor.
- v0.2.8 — `SiteApp.videolarıKaydet()` kalıcı yazımı önce doğruluyor; başarısızlıkta state ve Supabase yansıması yapılmadan uyarı veriliyor. `seriyiKaydet()` seçili video yoksa veya yazım başarısızsa `false` döndürüyor; seri/sezon düğmeleri yalnızca gerçek kayıtta başarı mesajı basıyor.
- v0.2.4 — `SeriesPanel` kart başlığını bağlantı yaptı: genel görünümde `/izle?series=<ad>&sort=az`, yönetimde `/yonetim/seriler?seri=<ad>`. `Seriyi Düzenle` aynı hedefe gider; sezon seçicisi ve toplu aç/kapat başlığın altına taşındı. `serileriSırala()` içinde `sort=series` artık sezon/oyun sırasını ve ilk yayın tarihini kullanıyor. `.premiumSeriesCard h3` seçicisi korundu.
- v0.2.3 — `SeriesPanel` her seri kartına `select[name=sezon-siralama]` ekledi: Oyun sırası / Çıkış tarihi / A-Z. Seçim yalnızca o kartın sırasını değiştirir; açık sezonlar korunur, `/izle` ve üst filtre etkilenmez. Korunan seçiciler aynı kaldı.
- v0.2.2 — `SeriesPanel` sezonları artık videolarla doğrulanan oyun sırasında geliyor; çakışan listelerde video başlığıyla eşleşen sezon seçiliyor, başlıkta oyun numarası yoksa ilk yayın tarihi kullanılıyor. Korunan seçiciler değişmedi.
- v0.2.0 — `izleSayfa()` `izlemeSırası()` ile çalışıyor: oyun başlıkları ayrı gruplar hâlinde, bölümler her oyunda 1'den başlayıp son bölüme kadar gidiyor. Bölüm satırı ve `⏭️ Sonraki` aynı gömülü iframe'i `router.replace(..., { scroll: false })` ile değiştiriyor; harici YouTube bağlantısı yok, eski `id` başka seriden seçilemiyor.
- v0.2.0 — `SeriesPanel` istemci bileşenine dönüştü: sezonlar kapalı başlar, başlığa tıklayarak veya `Tüm sezonları aç/kapat` ile açılır. `.seasonTitle b` ve `.seasonRows .premiumLine` seçicileri korunur; kapalı satırlar `hidden` olur.
- v0.2.0 — Video formunda seri adı/sırası elle değiştirilip kaydedildiğinde kayıt `seriElle:true` ile yazılıyor; açılış seri düzeltmesi `hyo_seri_duzeltme_v3` kapısıyla yalnızca bir kez çalışıyor. Seri kaydı seçilmeyen/eski seri kayıtlarını serisiz bırakıyor; `#video-seri-adi` alanı eklendi.
- v0.2.0 — `SiteApp` artık seri silme ve videoyu seriden çıkarma geri çağrılarını `AdminSeriesManager`'a veriyor; her iki işlem de video kayıtlarını koruyup `seriesName`/`seriesOrder` temizliyor. `oynatmaListeleriniTüret()` yönetimde kaydedilen liste adı/gizli override'larını (`hyo_oynatma_listeleri_gorunumu_v1`) uyguluyor; YouTube kaynağı değişmiyor. `TopBar` gerçek logo görselini `next/image` ile kullanıyor.
- v0.2.0 — `/seriler` harf dizini kaldırıldı; `serileriSırala()` `?q=` ile seri adına göre filtreliyor. `SeriesPanel` `Tüm Seriyi İzle` bağlantısı `/izle?series=<ad>&sort=az`; `izleSayfa()` seri videolarını sırayla oynatıyor, sonraki bölüm ve tıklanabilir bölüm listesi sunuyor. Uygulama açılışında eski yerel seri kayıtları `anaOyunAdı()` kuralıyla düzeltiliyor; `seriElle` kayıtları korunuyor. `oynatmaListeleriniTüret()` yönetimde kaydedilen el sırasını alfabetik olarak bozmuyor.
- v0.1.0 — Aşama 2: klasör ve OKU.md oluşturuldu.
- v0.2.0 — Aşama 3: `SiteApp.js` aktivite kaydı, toplu işlemler, rol yönetimi ve yedekleme araçlarıyla genişletildi; sol `Sidebar` render'ı kaldırıldı.
- v0.2.0 — Ana sayfa: takvim, öne çıkan videolar, devam eden seriler, arşiv özeti ve son güncelleme bölümleri eklendi; arama formu genişletildi; giriş formu değişken hatası düzeltildi.
- v0.2.0 — Takvim bloğu `homeCalendarCard` dikdörtgen paneli ve kırmızı `Takvimi Aç` butonuyla referans düzenine geçirildi.
- v0.2.0 — Alt bölümler referans ızgarasına alındı; Arşiv Özeti oran çubukları, Son Güncelleme ve Popüler Seriler panelleri eklendi.
- v0.2.0 — 1920×1080 düzeltmesi: tam genişlik yerleşim, ayrı üst menü/oturum alanı, daha açık koyu palet ve gerçek YouTube thumbnail fallback'i (`VideoCard`, `kapakURL()`); kapak boşsa `youtubeId` veya gerçek YouTube URL'sinden kimlik çıkarılır.
- v0.2.0 — Public arayüz Obsidyen/IRIS koyu premium tasarım sistemine geçirildi: cam üst bar, gradyan aktif menü, editorial hero, tek tip kart/panel yüzeyi, iyileştirilmiş video/seri/takvim/durum görselleri. `VideoCard` canlı rozeti `pill-red` tonunu kullanıyor; rotalar, etiketler ve veri alanları korundu.
- v0.2.0 — `FilterPanel.js` sıralama seçenekleri emojili hale getirildi; `SiteApp.js` dokuz sıralama modunu gerçek video alanlarıyla uyguluyor. `📅 En Eski YouTube Yayını` (`sort=old`) canlı/video ayırt etmeden gerçek `youtubePublishedAt` tarihiyle eskiden yeniye, `🆕 En Yeni YouTube Yayını (Canlılar Önce)` (`sort=newest`) önce canlı yayınları sonra videoları yeniden eskiye sıralıyor; `new` de YouTube tarihini kullanıyor. `VideoCard` canlı rozeti ve uzun Türkçe YouTube tarihi gösteriyor.
- v0.2.0 — Durum seçenekleri emojili; form native GET fallback ile `Filtrele`/`Temizle` çalışıyor; boş sonuç `filterEmpty` mesajı.
- v0.2.0 — Boş filtre sonucunda `uyari=1` ile toast uyarısı; `videolarıFiltrele` yardımcı fonksiyonu.
- v0.2.0 — Oynatma Listeleri sayfası: dört özet kartı, seri/tür grupları, gerçek veriden `türListeleri`, `PlaylistCard` `param` desteği.
- v0.2.0 — Referans `/oyun-arsivi` renkleri tüm site yüzeylerine uygulandı.
- v0.2.0 — `/seriler` Premium Seri Merkezi: dört özet kartı, sıralama paneli, harf dizini, durum blokları ve premium `SeriesPanel` kartı.
- v0.2.0 — `CalendarGrid` referans ay görünümüne geçirildi: özet şeridi, saniyelik canlı saat, bugün vurgusu, kapaklı etkinlikler ve yaklaşan yayınlar listesi.
- v0.2.0 — `durumSayfa()` referans public durum düzeniyle yeniden kuruldu: 8 kart, kontrol listesi, gerçek notlar ve takvim özeti.
- v0.2.0 — `rehberSayfa()` referans rehber düzenine geçirildi: `guideHero`, altı kart, gerçek notlardan `guideTimeline` ve yetki duyarlı bakım bağlantısı.
- v0.2.0 — `videoFormu()` emojili hale getirildi; `Durum` tıklanabilir buton grubu, `Tür / Kategori` yazılabilir input ve tüm türler emojiyle listeleniyor; `Çıkış Tarihi` takvim + uzun tarih önizlemesi.
- v0.2.0 — `VideoCard` tarih gösterimi `tarih()` yardımcısıyla uzun Türkçe biçime geçirildi.
- v0.2.0 — `videoFormu()` video adı üstünde `01 Temel Bilgiler`, `02 Görseller`, `03 Etiketler ve Kaynaklar` bölüm başlıklarını gösteriyor; `🎮 Platformlar` alanı eklendi; etiketler buton grubu, etiketlerden sonra YouTube Playlist URL alanı ve paneli, ardından RAWG / Steam / Meta alanları ve paneli, `04 Hikaye ve Karakter/Mekan` bölümü; `📝 Açıklama` formdan kaldırıldı; video adının sağında `🔍 Çek` butonu var. Yönetim `Videolar` başlığında beş buton: `Yeni Video`, `Yerel Veriden Çek`, `Oynatma Listeleri`, `Serileri Yönet`, `Bölüm Takibi`; `Örnekleri Geri Yükle` kaldırıldı. `Serileri Yönet` yeni `/yonetim/seriler` rotasına bağlı; `yonetimSeriler()` bölümü `AdminSeriesManager` bileşenini açıyor. `yonetimGenel()` içindeki `/yonetim/bolum-takibi` yalnızca `AdminEpisodeTracker`, `/yonetim/yayin-takvimi` yalnızca `AdminCalendarManager`, `/yonetim/guncelleme-notlari` yalnızca `AdminUpdatesManager`, `/yonetim/bakim-modu` yalnızca `AdminMaintenanceManager`, `/yonetim/kullanicilar` yalnızca `AdminUsersManager`, `/yonetim/veri-sagligi` yalnızca `AdminDataHealthManager`, `/yetkili-rehberi` yalnızca `AdminRoleGuideManager`, `/yonetim/supabase` yalnızca `AdminSupabaseManager` bileşenini açıyor; diğer yönetim rotaları aynı kaldı. Yönetim menüsündeki `📜 Aktivite` butonu ve yönetim paneli kartı kaldırıldı; rota ve aktivite kaydı korundu. Supabase rotası yalnızca açık onayla yerel veriyi yazar/okur; localStorage ve oturum akışı değişmedi. Veri sağlığı kontrolleri ve yedek boyutu bileşende hesaplanır; `Yerel Verileri Yenile` tüm localStorage kayıtlarını yeniden okur. Kullanıcı ekleme/düzenleme/silme ve banlama `hyo_users_v1` kayıtlarını yazar; giriş ve public sayfalar değişmedi. Bakım kaydı `hyo_maintenance_v1` bayrağını ve `hyo_maintenance_config_v1` alanlarını yazar; public bakım ekranı değişmedi. `şimdi` durumu saniyelik sayaçla takvim bileşenine iletiliyor. Yönetim paneli kısayolu ve menü etiketi `📝 Güncellemeler` oldu; public `Güncelleme Notları` metinleri değişmedi.

- v0.2.0 — `/giris-yap` ve `/kayit-ol` profesyonel iki kolonlu formlara geçti: `authShell`, `authCard`, `authAside`, `authMain`, `authForm`, `authField`, `authInputWrap`, `authToggle`, `authRemember`, `authError`, `authSubmit`, `authSwitch` stilleri; şifre göster/gizle, satır içi hata, gerçek e-posta/şifre ve tekrarlanan e-posta kontrolü. Girişte `Beni hatırla` var; işaretsiz oturum yalnızca açık tarayıcı oturumunda geçerli. Test girişi butonları ve `Örnekleri Geri Yükle` kaldırıldı; kurucu girişi ve diğer rotalar korundu.

- v0.2.0 — ZIP geri yüklemesinde `🔍 Çek`, `📥 Oynatma Listesi Bölümlerini Çek`, `🔢 Sadece Bölüm Sayısını Doldur` ve `🔍 RAWG / Meta Çek` yer tutucu uyarılardı. `dışApiGet()`, `rawgÇek()`, `youtubeÇek()` ve `dışApiDurum` / `bölümÖnerileri` state'leri eklendi; butonlar gerçek `/api/rawg` ve `/api/youtube` çağrılarına bağlandı, çekilen bölümler `.bolumOnerileri` içinde önizleniyor. `lib/constants.js` gerçek kanal URL/ID sabitlerini geri aldı.
- v0.2.0 — RAWG `🔍 Çek` ardışık aramalarda eski oyunu döndürüyordu: `🎬 Video Adı` `onChange`’i artık ad değişince `rawgId` / `rawgSlug` / `steamAppId` temizliyor, `rawgÇek()` her zaman `ad=` ile sorgu yapıyor. GTA 5 → V, GTA 6 → VI, GTA 4 → IV doğrulandı.
- v0.2.0 — Öncelikli 6 özellik: `birleşikÇek()` RAWG + YouTube sonuçlarını tek tıkla dolduruyor ve kısmi başarısızlığı ayrı bildiriyor; `kanalTara()` / `kanaldanAktar()` gerçek kanal videosunu veya kota yedeği olarak gerçek playlist bölümünü forma aktarıyor; `youtubeDurumKaydet()` / `kotaRozeti()` günlük istek sayısını ve kota durumunu gösteriyor; `devamVideoları` ana sayfada ilerleme kartları üretiyor; `jsonYedekle()` anahtar içermeyen JSON indiriyor; `komutSonuçları` Ctrl+K paletinde gerçek video/seri/rota sonuçlarını listeliyor.
- v0.2.0 — Düzenleme Takibi ve YouTube'dan Çek geri eklendi: `düzenlemeDurumDegistir()` tik işaretini localStorage ve Supabase'e işliyor; yönetim kartı/butonu, ADMIN_NAV girişi ve 11 `duzenleme*` CSS sınıfı eklendi.
- v0.2.0 — `kanalÇek()` tek çekim çekirdeği: `📥 Çek` / `🔄 Senkronize Et` / panel butonu aynı akışı kullanıyor. `/api/youtube/kanal` (canlı yayın + uzun video, Shorts atlanır) zorunlu; `/api/youtube/kanal-listeleri` bağımsız çağrılıyor. Liste başarısızsa videolar yine arşive ekleniyor, kayıtlı listeler sezon adı için kullanılıyor ve uyarı gösteriliyor; kanal başarısızsa yazım yok. Başarıda yeni yayınlar arşive, seri düzeltmesi videolara, listeler `hyo_oynatma_listeleri_v1`'e, takip/sync kayıtları ilgili anahtarlara ve Supabase'e yazılıyor. `youtubeIstekKaydet()` günlük sayacı depodan okuyor (paralel iki istek doğru sayılıyor).
- v0.2.0 — Gerçek YouTube listeleri siteye uygulandı: `oynatmaListeleriniTüret()` önce çekilen listeleri (kapak, videoIds, YouTube URL, seri adı) kullanıyor, çekilmemişse yerel seri/tür gruplarına düşüyor. `PlaylistCard` gerçek liste kartını açıyor; `FilterPanel` + `videolarıFiltrele` `playlist` parametresini gerçek video kimlikleriyle filtreliyor; `app/globals.css` `.playlistKapak` sınıfını aldı. Seriler oynatma listelerinden ayrıdır: `sezonluSeriler()` `… Serisi` listelerini franchise, diğer gerçek listeleri oyun/sezon, kanal videolarını bölüm olarak gruplar; `SeriesPanel` 🎞️ sezon blokları gösterir.

## Son Değişiklik Tarihi
- 29.11.2026 — YouTube yeni içerik paneli yönetime taşındı; genel yüzeyde çekim kalmadı.