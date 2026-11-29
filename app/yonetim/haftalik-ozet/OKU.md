# OKU.md — app\yonetim\haftalik-ozet

## Amaç
Yöneticiler için son 7 günün gerçek kayıtlardan üretilmiş özeti.

## İçindeki dosyalar
- `page.js` — tüm yönetim sayfaları gibi `SitePage` bileşenini dışa aktarır.
- Arayüz `components/admin/AdminHaftalikOzet.js` içinde; veri `SiteApp.js` tarafından bağlanır.

## Görevler
- Aktivite, video notu, öneri ve yayın kayıtlarını son 7 güne göre filtreler.
- Tarihi olmayan kayıtları saymaz; örnek veya tahmini veri üretmez.
- Korunan rota etiketlerini ve seçicilerini değiştirmez.

## Güncelleme Geçmişi
- v0.4.3 — Rota ve OKU dosyası oluşturuldu.

## Son Değişiklik Tarihi
- 28.11.2026
