# OKU.md — components\admin

## Amaç
Yönetim paneli kabuğu ve yönetim araçlarının bileşenleri.

## İçindeki dosyalar
- `AdminShell.js` — yetki kontrolü, ortak başlık ve yönetim menüsü.
- `AdminOnayMerkezi.js` — `/yonetim/onay-merkezi` için öneri, seri çakışması ve tekrar kuyruklarının salt okunur özeti; kararlar ilgili panellere yönlendirilir, sayfa hiçbir anahtara yazmaz.
- `AdminYoutubeYeni.js` — `/yonetim/youtube-yeni` için kanalın son 12 gerçek yayınını gösteren salt okunur panel ve `🔄 Yeni İçerikleri Çek` butonu; sonuçlar depolamaya yazılmaz.
- `AdminVideoTable.js` — arama, durum filtresi, sıralama, sayfalama, toplu seçim ve satır işlemleri.
- `AdminSeriesManager.js` — seri araması, video seçimi, sürükle-bırak/↑↓ sıra düzenleme, önizleme, `Seriyi Sil`, video `Düzenle` ve `Seriden Çıkar`; gerçek yerel kayıtları kullanır.
- `AdminPlaylistManager.js` — `/yonetim/oynatma-listeleri` için oynatma listesi araması, sürükle-bırak/↑↓ sıralama, satır içi ad düzenleme/silme ve gerçek YouTube bağlantıları.
- `AdminEpisodeTracker.js` — bölüm takibi başlığı, boş durum, özet kartları ve `episodes` / `watched` üzerinde çalışan bölüm satırları.
- `AdminCalendarManager.js` — ay kutuları, yayın formu, kayıt/silme, uzun bugün tarihi ve yeşil bugün kutusu.
- `AdminUpdatesManager.js` — sürüm/durum/başlık/özet formu ve durum rozetli güncelleme kartları.
- `AdminMaintenanceManager.js` — durum/yüzde/mesaj/tahmini açılış formu, özet kartları ve canlı yerel önizleme.
- `AdminRoleGuideManager.js` — `/yetkili-rehberi` için 10 rollü rol kataloğu, erişim sınıfları, atanabilir roller ve kullanım kuralları.
- `AdminSupabaseManager.js` — `/yonetim/supabase` için bağlantı testi, 10 Türkçe tablo sayısı (videolar, seriler, oynatma listeleri dahil), yerel veriyi yükleme/çekme ve uzak tabloları boşaltma ekranı.
- `AdminDuzenlemeTakibi.js` — `/yonetim/duzenleme-takibi` için gerçek kanal yayınları, ✓ Düzenlenen / ⏳ Düzenlenmeyen listeleri, YouTube tarihine göre sıralama ve aynı tam çekim akışını kullanan `📥 Çek` / `🔄 Senkronize Et` butonları.
- `AdminSeriCakisma.js` — `/yonetim/seri-cakisma` için gerçek YouTube listelerinden üretilen çakışma satırları, skor/önerilen seri, kalıcı onay ve geri alma.
- `AdminIcerikOnerileri.js` — `/yonetim/icerik-onerileri` için editör önerileri; yalnızca kurucu/yönetici onayıyla arşive yazma, redde arşiv değişmez.
- `AdminIstatistikler.js` — `/yonetim/istatistikler` için gerçek kayıtlardan sayaç, tür/seri/yıl dağılımı.
- `AdminRawgKarsilastirma.js` — RAWG yanıtını form alanlarıyla yan yana gösterir; farklar yalnızca kullanıcı onaylarsa forma yazılır.
- `AdminHaftalikOzet.js` — son 7 günün aktivite/not/öneri/yayın sayılarını gerçek kayıtlardan üretir; tarihi olmayan kayıtları dışlar.
- `AdminVideoTable.js` — seçili videolar için toplu alan düzenleme sihirbazı; önizleme sonrası tek `videolarıKaydet()` çağrısı.
- `AdminDataHealthManager.js` — 15 gerçek yerel kontrol, sağlık skoru, koruma durumu ve JSON/CSV yedekleme paneli.
- `AdminUsersManager.js` — 10 emojili rol, kullanıcı ekleme/düzenleme/silme, banlama, arama/filtre ve rol grup etiketleri.

## Görevler
- Yetkisiz kullanıcıya güvenli giriş ekranı gösterir.
- Geniş ekranlarda üst barda merkez menü ile sağ oturum alanı arasında ayırıcı bulunur; dar ekranlarda ayırıcı kaldırılır.
- Public yüzeyle aynı Obsidyen/IRIS tasarım token'larını kullanır: yönetim hero, yatay kaydırmalı gradyan menü, tablo ve form yüzeyleri public kartlarla tutarlıdır.
- Tablo işlemleri veri anahtarlarını değiştirmez; yalnızca yönetim deneyimini geliştirir.
- Değişiklikler MASTER OKU.md ve PROJE-MANIFESTO.md'ye işlenir.

- `AdminGeriYukleme.js` — JSON/CSV dosyasını okur, şemayı doğrular, eski/yeni kayıt sayılarını önizler; yalnızca açık onayla SiteApp yazımını tetikler.

- `AdminTekrarTespiti.js` — başlık+seri+bölüm aynı kayıtları bulur; korunacak kaydı kullanıcı seçer, birleştirme açık eylemle uygulanır.

- `AdminRawgToplu.js` — eksik meta alanlı gerçek kayıtları sunucu proxy'siyle sorgular; farkları önizler, yalnızca kullanıcı onayladığı kayıtlara yazar, tek seferde en fazla 8 kayıt işler.

- `AdminApiSagligi.js` — Supabase/RAWG/YouTube proxy uç noktalarını gerçek kayıtlarla tarar; HTTP kodu, gecikme ve mesajı gösterir, hiçbir depolamaya yazmaz.

- `AdminDegisiklikGecmisi.js` — son 30 gerçek yazımın önce/sonra görüntülerini listeler; geri alma iki adımlı onay ve şema doğrulaması ister.

- `AdminHaftalikOzet.js` — JSON/CSV dışa aktarma düğmeleri; ekranda hesaplanan aynı aralık, kartlar, günlük dağılım, işlemler ve yayınlar dosyaya yazılır.

## Güncelleme Geçmişi
- v0.7.9 — `AdminSeriesManager` sezon ve bölüm sıralamasını ayırdı: `sezonlarıÇıkışTarihineGöreGüncelle()` artık yalnızca `sezonNo` yazar ve `sıralı` üzerinden mevcut bölüm `order` değerlerini korur. Yeni `sezonBölümleriniÇıkışTarihineGöreGüncelle()` yalnızca Sezon Görünümü'nde `aktifSezonNo` ile seçili sezonun bölümlerini gerçek çıkış tarihine göre sıralar; diğer sezonların sırası ve sezon numaraları değişmez. Genel `sırala('tarih')` yolu kaldırıldı; artık hiçbir düğme 175 bölümü topluca sıralamaz. Tarih yardımcısı `lib/youtubeListeler.js` üzerinden paylaşılıyor; eksik tarih en sona, tahmini tarih yok.
- v0.7.0 — `AdminSeriesManager` sezon görünümü seçicisi ve sezon paneli eklendi: seçilen sezonun videoları satır/önizleme olarak gösteriliyor; `➕ Bu Sezona Bölüm Ekle`, `✏️ Düzenle`, `🗑️ Sil`, `➖ Seriden Çıkar` bağlamı koruyor. Görünüm filtresi kayıt kümesini daraltmıyor; kaydetme diğer sezonları temizlemiyor. Sürükle-bırak, ↑↓ sıralama ve özel kapak kuralları değişmedi.
- v0.6.2 — `AdminVideoTable`, `AdminSeriesManager` ve `AdminPlaylistManager` gerçek YouTube kapak önizlemeleri gösteriyor; kapak yoksa yalnızca emoji yer tutucu. Kapak yardımcısı satır başına bir kez çağrılıyor. Düzenleme, silme, seriye taşıma, sürükle-bırak ve ↑↓ sıralama aksiyonları ile YouTube takip panelleri değişmedi.
- v0.5.9 — `AdminYoutubeYeni` eklendi; eski genel YouTube paneli yerini yönetime özel salt okunur çekim paneline bıraktı.
- v0.5.7 — `AdminOnayMerkezi` eklendi; üç gerçek kuyruk sayısı öneri/çakışma/tekrar kayıtlarından türetilir, onay işlemi mevcut panellerde kalır.
- v0.5.2 — `AdminHaftalikOzet` dışa aktarma eklendi; tarih aralığı dışındaki kayıtlar dosyaya girmez, örnek satır üretilmez.
- v0.5.1 — `AdminDegisiklikGecmisi` eklendi; geçersiz kayıtlar listelenmez, geri alma yazımları da geçmişe kaydedilir.
- v0.5.0 — `AdminApiSagligi` eklendi; gerçek kayıt yoksa istek atılmaz, hazır durum üretilmez.
- v0.4.9 — `AdminRawgToplu` eklendi; seçim yapılmadan hiçbir alan yazılmaz, API anahtarı tarayıcıya gönderilmez.
- v0.4.7 — `AdminTekrarTespiti` eklendi; otomatik silme yok, kaldırılan kimlikler tüm listelerde yeniden yönlendirilir.
- v0.4.5 — `AdminGeriYukleme` eklendi; geri yükleme önizlemeli ve onaylı, eksik alanlarda reddedilir.
- v0.4.3 — `AdminHaftalikOzet` eklendi; haftalık sayaçlar ve günlük dağılım gerçek kayıtlardan, örnek veri yok.
- v0.4.1 — `AdminRawgKarsilastirma` eklendi; gerçek `/api/rawg` yanıtı okunur, hiçbir alan otomatik değiştirilmez.
- v0.3.9 — `AdminDataHealthManager` yeni `🔗 Bütünlük ve Bağlantılar` grubuyla YouTube kimliği biçimi, yinelenen kimlik, hayalet liste/not/favori ve boş alanları tarıyor.
- v0.3.8 — `AdminVideoTable` toplu alan düzenleme sihirbazı aldı: durum/tür/seri/etiket, önizleme ve geri alma, yalnızca seçili kimlikler.
- v0.3.5 — `AdminIstatistikler` eklendi; tüm değerler gerçek yerel kayıtlardan türetiliyor.
- v0.3.4 — `AdminSeriCakisma` ve `AdminIcerikOnerileri` eklendi; `AdminCalendarManager` opt-in hatırlatma tercihi aldı. Tüm yeni akışlar yazım sonucunu kontrol eder.
- v0.2.8 — `AdminSeriesManager` seri/sezon kaydetmede `onKaydet()` sonucunu kontrol ediyor: yazım başarısızsa uyarı veriyor, yerel önizleme ve “kaydedildi” mesajı güncellenmiyor.
- v0.2.7 — `AdminSeriesManager` çıkış tarihi güncellemesini doğrudan kaydediyor; `Güncelle ve Kaydet` düğmesi ayrı kaydet gerektirmiyor ve başarı bildirimi gösteriyor.
- v0.2.6 — `AdminSeriesManager` `📅 Çıkış Tarihine Göre Güncelle` düğmesiyle sezonları ilk gerçek çıkış tarihine göre yeniden numaralandırıyor; sezon içi oyunlar da tarihe göre sıralanıyor. Numarasız sezonlar varsayılan olarak tarih sırasıyla açılıyor.
- v0.2.5 — `AdminSeriesManager` varsayılan kapsamı `Bu Serinin Oyunları` oldu; başka seriden taşıma `Tüm Videolar` düğmesiyle yapılır. Her oyun için sezon adı girişi ve ↑/↓ ile sezon sırası düzenleme eklendi; kayıt `sezonAdı`/`sezonNo` yazar.
- v0.2.4 — `AdminSeriesManager` `baslangicSeri` (`?seri=`) parametresini destekliyor: public seri kartından gelen tıklamada hedef seri seçili açılıyor, videoları mevcut sırayla işaretleniyor ve seri listesinde vurgulanıyor.
- v0.2.0 — `AdminSeriesManager` artık başka serideki videoları da tabloda gösteriyor; `🔎 Video ara` ile bulunan video işaretlenip kaydedildiğinde hedef seriye taşınıyor. `✅ Tümünü Seç` yerine `✅ Bu Seri / Serisiz Olanları Seç` kullanılıyor.
- v0.2.0 — `AdminSeriesManager` `🗑️ Seriyi Sil` ve önizleme satırında `✏️ Düzenle` / `➖ Seriden Çıkar` kazandı; seri silme video kayıtlarını korumaz, yalnızca seri atamasını kaldırır. `AdminPlaylistManager` satır içi düzenleme/silme ekledi; değişiklikler yerel görünüm override'ında tutulur, YouTube kaynağına dokunulmaz. `.adminNav` kaydırmada üst barın altına sabitleniyor.
- v0.2.0 — `AdminSeriesManager` seri araması, sürükle-bırak önizleme, ↑/↓ ve toplu sıralama düğmeleri kazandı; kayıt `seriElle: true` işaretliyor. `AdminVideoTable` kayıtlı sıra modunu varsayılan yaptı ve satır sürükle-bırak/↑↓ ile kalıcı sıralama eklendi; arama, durum filtresi ve sayfalama korundu. Yeni `AdminPlaylistManager` ve `/yonetim/oynatma-listeleri` rotası liste araması ve kalıcı sıralama sağlıyor; `ADMIN_NAV` güncellendi. `app/globals.css` sürükleme/imleç durumlarını stillendiriyor. Doğrulama: 12 rota 200, sürükle-bırak sırası localStorage'da kalıcı, konsol hatası 0.
- v0.1.0 — Aşama 2: klasör ve `AdminShell.js` oluşturuldu.
- v0.2.0 — Aşama 3: `AdminVideoTable.js` eklendi.
- v0.2.0 — Video tablosundaki çıkış tarihi uzun Türkçe biçimde gösteriliyor.
- v0.2.0 — `AdminSeriesManager.js` eklendi; `/yonetim/seriler` rotasında kullanılıyor.
- v0.2.0 — `AdminEpisodeTracker.js` eklendi; `/yonetim/bolum-takibi` rotasında kullanılıyor.
- v0.2.0 — `AdminCalendarManager.js` eklendi; `/yonetim/yayin-takvimi` rotasında kullanılıyor.
- v0.2.0 — `AdminUpdatesManager.js` eklendi; `/yonetim/guncelleme-notlari` rotasında kullanılıyor.
- v0.2.0 — `AdminMaintenanceManager.js` eklendi; `/yonetim/bakim-modu` rotasında kullanılıyor.
- v0.2.0 — `AdminUsersManager.js` eklendi; `/yonetim/kullanicilar` rotasında kullanılıyor.
- v0.2.0 — Rol listesi 10 role çıkarıldı; `roleGroup` etiketleri ve üç yeni uzman rolü tanımlandı.
- v0.2.0 — `AdminDataHealthManager.js` eklendi; `/yonetim/veri-sagligi` rotasında kullanılıyor.
- v0.2.0 — `AdminRoleGuideManager.js` eklendi; `/yetkili-rehberi` rotasında kullanılıyor.
- v0.2.0 — `AdminSupabaseManager.js` eklendi; `/yonetim/supabase` rotasında kullanılıyor.
- v0.2.0 — `AdminDuzenlemeTakibi.js` karantinadan geri getirildi; gerçek kanal verisiyle tik/sıralama/senkronizasyon sağlıyor.
- v0.2.0 — `📥 Çek` ve `🔄 Senkronize Et` açıklamaları tam çekim + uygulama akışına uyarlandı: canlı yayınlar/videolar zorunlu, gerçek listeler bağımsız çekilir; liste başarısızsa videolar yine eklenir ve uyarı gösterilir, kanal başarısızsa yazım yapılmaz. Seriler dizi/sezon mantığıyla (`… Serisi` franchise, oyun listeleri sezon, videolar bölüm) gösterilir.
- v0.2.0 — `AdminShell.js` yetkisiz alan mesajındaki test hesabı ifadesi kaldırıldı; kullanıcı yetkili hesabıyla girişe yönlendiriliyor.

## Son Değişiklik Tarihi
- 29.11.2026 — YouTube yeni içerik çekim paneli ve butonu yönetime taşındı.
