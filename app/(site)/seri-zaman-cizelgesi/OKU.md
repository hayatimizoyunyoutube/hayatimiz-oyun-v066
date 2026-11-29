# OKU.md — app\(site)\seri-zaman-cizelgesi

## Amaç
Gerçek seri/sezon kayıtlarından üretilen zaman çizelgesi.

## İçindeki dosyalar
- `page.js` — tüm sayfa girişleri gibi `SitePage` bileşenini dışa aktarır.
- Arayüz `components/site/SeriZamanCizelgesi.js` içinde; veri `SiteApp.js` tarafından bağlanır.

## Görevler
- `sezonluSeriler()` çıktısını kullanır; oyun sırası ve ilk yayın tarihi gerçek kayıtlardan gelir.
- Tarihi olmayan sezonlar `⏸️ Gerçek yayın tarihi yok` olarak işaretlenir; örnek tarih üretilmez.
- Korunan `.seasonTitle b` ve `.seasonRows .premiumLine` seçicilerine dokunmaz; `/seriler` ve `/izle` sırası değişmez.

## Güncelleme Geçmişi
- v0.4.0 — Rota ve OKU dosyası oluşturuldu.

## Son Değişiklik Tarihi
- 28.11.2026
