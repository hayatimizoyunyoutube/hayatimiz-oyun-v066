# OKU.md — app\yonetim

## Amaç
Yönetim panelinin route group kökü. Panel, video ekleme/düzenleme, Videolar, Seriler, oynatma listeleri, bölüm takibi, takvim, notlar, bakım, kullanıcılar, aktivite kaydı ve veri sağlığı sayfalarını barındırır.

## İçindeki dosyalar
`page.js` panel girişini açar; alt klasörler yönetim araçlarını içerir. Aşama 3'te `/yonetim/aktivite`, v0.2.0'da `/yonetim/oynatma-listeleri` rotası eklenmiştir.

## Görevler
- Yetkisiz kullanıcıya güvenli giriş ekranı gösterir.
- Rota adları korunur; panel butonu `Videolar` olarak görünür.
- Değişiklikler MASTER OKU.md ve PROJE-MANIFESTO.md'ye işlenir.

## Güncelleme Geçmişi
- v0.6.2 — Yönetim video, seri ve oynatma listesi tabloları gerçek kapak önizlemeleriyle görünüyor; düzenleme/silme/elle sıralama akışları korundu. `YouTube` grubundaki `🆕 YouTube Yeni`, `✂️ Düzenleme Takibi`, `▶️ Bölüm Takibi` rotaları erişilebilir kaldı; yeni depolama anahtarı yok.
- v0.6.1 — Yönetim sekmeleri 20 tek giriş yerine 6 grup olarak gösteriliyor. Tüm alt rotalar erişilebilir; yalnızca menü sunumu sadeleştirildi.
- v0.4.3 — `/yonetim/haftalik-ozet` rotası ve menüde `🗓️ Haftalık Özet` girişi eklendi.
- v0.4.1 — `/yonetim/oyun-ekle` ve `/yonetim/oyun-duzenle` formlarında RAWG karşılaştırma paneli kullanılıyor.
- v0.3.9 — `/yonetim/veri-sagligi` içinde 6 çapraz bütünlük kontrolü daha; yeni grubun adı `🔗 Bütünlük ve Bağlantılar`.
- v0.3.5 — `/yonetim/istatistikler` rotası ve menüde `📊 İstatistikler` eklendi.
- v0.3.4 — `/yonetim/seri-cakisma` ve `/yonetim/icerik-onerileri` rotaları eklendi; menüde `⚖️ Seri Çakışması` ve `📨 İçerik Önerileri` yer alıyor.
- v0.2.0 — Aşama 3: eksik yönetim kök OKU.md eklendi; aktivite rotası ve yönetim araçları tanımlandı.
- v0.2.0 — `/yonetim/seriler` rotası eklendi; yönetim menüsünde Videolar'dan sonra `🎬 Seriler` yer alıyor.
- v0.2.0 — `/yonetim/oynatma-listeleri` rotası eklendi; yönetim menüsünde `🎬 Seriler`'den sonra `📺 Oynatma Listeleri` yer alıyor. Sayfa girişi `SitePage`'i açar, panel `AdminPlaylistManager` ile arama, kalıcı sıralama, satır içi düzenleme ve yerel görünümden silme sunar. HTTP 200 doğrulandı.
- v0.2.0 — `/yonetim/seriler` panelinde tüm videolar görünür; video araması ve seriler arası taşıma var. Seri kaydı sonrası F5 otomatik eşleşmesi kullanıcı kaydını geri almıyor.
- v0.2.0 — `/yonetim/seriler` panelinde `Seriyi Sil` ve video başına `Düzenle` / `Seriden Çıkar`; videoların silinmesi korunur, yalnızca seri ataması kaldırılır. Yönetim sekmeleri `.adminNav` kaydırmada üst barın altında sabit kalır.

## Son Değişiklik Tarihi
- 29.11.2026
