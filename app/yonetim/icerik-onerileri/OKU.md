# OKU.md — app\yonetim\icerik-onerileri

## Amaç
Editörlerin gönderdiği içerik önerilerinin kurucu/yönetici tarafından onaylandığı kuyruk ekranı.

## İçindeki dosyalar
- `page.js` — tüm sayfa girişleri gibi `SitePage` bileşenini dışa aktarır.
- Arayüz `components/admin/AdminIcerikOnerileri.js` içinde; `SiteApp.js` kuyruk ve yetki kontrolünü bağlar.

## Görevler
- Editör video kaydı arşive doğrudan yazılmaz; öneri `hyo_icerik_onerileri_v1` kuyruğunda bekler.
- Onay yalnızca `onayYetkili()` (kurucu/yönetici) ile çalışır ve `videolarıKaydet()` üzerinden gerçek kaydı oluşturur.
- Red yalnızca kuyruktan siler; `hyo_videos_v1` değişmez. Editör onay/red düğmeleri devre dışıdır.

## Güncelleme Geçmişi
- v0.3.4 — Rota ve OKU dosyası oluşturuldu.

## Son Değişiklik Tarihi
- 28.11.2026
