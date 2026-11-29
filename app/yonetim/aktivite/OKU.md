# OKU.md — app\yonetim\aktivite

## Amaç
Yönetim işlemlerinin aktör, olay, detay ve zaman bilgisiyle listelendiği rota.

## İçindeki dosyalar
- `page.js` — `SitePage` üzerinden ana uygulamayı açar.
- Bu dosya — klasörün görev ve güncelleme kaydı.

## Görevler
- Aktivite verisi `STORAGE.activity` anahtarından okunur.
- Kayıt yoksa boş durum gösterilir; örnek kayıt üretilmez.
- Rota adı korunur; yönetim menüsündeki `📜 Aktivite` butonu ve yönetim paneli kartı kaldırıldı. Kayıt akışı ve doğrudan rota erişimi değişmedi.

## Güncelleme Geçmişi
- v0.2.0 — Aşama 3: rota eklendi.
- v0.2.0 — Menü butonu kaldırıldı; rota ve yerel aktivite kaydı korundu.

## Son Değişiklik Tarihi
- 27.11.2026
