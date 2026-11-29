# OKU.md — app\yonetim\seri-cakisma

## Amaç
Gerçek YouTube "… Serisi" listelerinde aynı videonun birden fazla seriye girmesinden üretilen çakışmaların onay ekranı.

## İçindeki dosyalar
- `page.js` — tüm sayfa girişleri gibi `SitePage` bileşenini dışa aktarır.
- Arayüz `components/admin/AdminSeriCakisma.js` içinde; `SiteApp.js` `seriCakismalari()` sonuçlarını bağlar.

## Görevler
- Adaylar, skorlar ve önerilen seri yalnızca gerçek liste adları, oyun adı örtüşmesi ve yayın tarihinden üretilir; örnek satır yok.
- Onay `hyo_seri_cakisma_kararlari_v1` anahtarını yazar ve video `seriesName` değerini günceller.
- `↩️ Kararı Kaldır` otomatik eşleşmeyi geri getirir; her iki yol da yazım sonucunu kontrol eder.

## Güncelleme Geçmişi
- v0.3.2 — Rota ve OKU dosyası oluşturuldu.

## Son Değişiklik Tarihi
- 28.11.2026
