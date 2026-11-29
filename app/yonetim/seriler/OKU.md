# OKU.md — app\yonetim\seriler

## Amaç
Yönetim seri merkezi. Rota `/yonetim/seriler`; yönetim menüsünde `🎬 Videolar`dan hemen sonra `🎬 Seriler` olarak görünür.

## İçindeki dosyalar
- `page.js` — tüm sayfa girişleri gibi `SitePage` bileşenini dışa aktarır.

## Görevler
- Referans `Seri Yönetimi` düzenini yerel veriyle kurar.
- Seriler video kayıtlarının `seriesName` alanından türetilir; sıra isteğe bağlı `seriesOrder` alanında tutulur.
- Başka seriye bağlı videolar ekranda gösterilmez; serisiz videolar seçime açıktır.
- Kayıt `AdminSeriesManager` → `yonetimSeriler()` → `videolarıKaydet()` zinciriyle yerel depolamaya yazılır.
- Demo seri veya örnek video üretilmez; aktivite kaydı gerçek işlemle oluşur.

## Güncelleme Geçmişi
- v0.7.2 — Admin sezon modeli değişmedi; `sezonAdı`, `sezonNo`, `seriElle` ve `sezonluSeriler()` türetimi korundu. `?seri=...&sezon=4` bağlamı, sezon seçicisi, satır bazlı ekleme/düzenleme/silme/çıkarma akışları aynen duruyor. Canlı oturumsuz kontrolde panel verisi görünmedi, konsol hatası **0**; oturumlu CRUD akışı v0.7.0 doğrulamasına dayanıyor. Yeni tablo/DDL/kalıcı `hyo_*` anahtarı yok.
- v0.7.0 — `AdminSeriesManager` artık `?seri=...&sezon=4` bağlamını okuyor; `select[name=yonetim-sezon]` ile sezon görünümü değişiyor, video tablosu ve sıra önizlemesi o sezonla daralıyor. `secilenler`, `sıralar`, `sezonHaritası` tüm sezonları koruyor; `⬇️ Kaydet` diğer sezonları temizlemiyor. Sezon paneline `➕ Bu Sezona Bölüm Ekle`, satır başına `✏️ Düzenle`, `🗑️ Sil`, `➖ Seriden Çıkar` eklendi. Ekleme/düzenleme formları `seri`, `sezon`, `sezonNo`, `donus=seriler` ile açılıyor; kayıt sonrası aynı seri/sezona dönülüyor. Yeni tablo/DDL/kalıcı `hyo_*` anahtarı yok; konsol hatası **0**.
- v0.6.2 — Seri listesi, video tablosu ve sıra önizlemesi gerçek YouTube kapaklarını gösteriyor; kapak yardımcısı satır başına bir kez çağrılıyor. Sürükle-bırak, ↑↓ sıralama, `Düzenle`, `Seriden Çıkar`, kaydetme ve tarihe göre güncelleme akışları korundu.
- v0.2.7 — `/yonetim/seriler` içinde `📅 Çıkış Tarihine Göre Güncelle ve Kaydet` tek düğmeyle kalıcı kayıt yapıyor; ayrıca kaydet gerekmiyor.
- v0.2.6 — `/yonetim/seriler` içinde sezonlar `📅 Çıkış Tarihine Göre Güncelle` ile gerçek çıkış tarihine göre yeniden sıralanıyor; kayıt sonrası `/seriler` ve `/izle` aynı sırayı kullanıyor.
- v0.2.5 — `/yonetim/seriler` sayfasında sol seri seçimi sağdaki oyun listesini doğru filtreliyor; varsayılan `Bu Serinin Oyunları`, taşıma için `Tüm Videolar` kapsamı. Sezon adı ve sırası düzenlenip kaydedilebiliyor.

- v0.2.0 — Rota ve OKU.md eklendi; `AdminSeriesManager` bileşeni bağlandı.

## Son Değişiklik Tarihi
- 29.11.2026
