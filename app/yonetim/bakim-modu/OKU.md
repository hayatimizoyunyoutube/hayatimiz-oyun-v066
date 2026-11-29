# OKU.md — app\yonetim\bakim-modu

## Amaç
Yönetim bakım modu yapılandırması. Rota `/yonetim/bakim-modu`.

## İçindeki dosyalar
- `page.js` — tüm sayfa girişleri gibi `SitePage` bileşenini dışa aktarır.
- Arayüz `components/admin/AdminMaintenanceManager.js` içinde; `SiteApp.js` yalnızca bileşeni bağlar.

## Görevler
- `Bakım Modu` başlığı, `Yerel Bakımı Yenile` butonu ve veri durumu satırı.
- Dört özet kartı: durum, ilerleme yüzdesi, mesaj karakter sayısı ve tahmini açılış.
- Form `Durum` (Kapalı/Açık), `Yüzde`, `Mesaj`, `Tahmini Açılış` alanlarını yazar; `💾 Yerel Olarak Kalıcı Kaydet` ve `Bakımı Kapat` işlemleri aktivite kaydına işlenir.
- Açık/kapalı bayrağı `hyo_maintenance_v1` içinde kalır; diğer alanlar `hyo_maintenance_config_v1` içinde. Public bakım ekranı ve yetkili bypass'ı değişmedi.

## Güncelleme Geçmişi
- v0.1.0 — Aşama 2: klasör ve OKU.md oluşturuldu.
- v0.2.0 — Referans yapılandırma düzeni, özet kartları ve yerel önizleme eklendi.

## Son Değişiklik Tarihi
- 27.11.2026