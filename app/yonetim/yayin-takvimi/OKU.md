# OKU.md — app\yonetim\yayin-takvimi

## Amaç
Yönetim yayın takvimi. `/yonetim/yayin-takvimi` rotasında gerçek ay kutuları, yayın kaydı ve silme akışı bulunur.

## İçindeki dosyalar
- `page.js` — tüm sayfa girişleri gibi `SitePage` bileşenini dışa aktarır.
- Arayüz `components/admin/AdminCalendarManager.js` içinde; `SiteApp.js` yalnızca bileşeni bağlar.

## Görevler
- Başlık `Yayın Takvimi Yönetimi`; butonlar `Yerel Veriden Çek` ve `Public Takvimi Aç`.
- Veri durumu satırında bugünün uzun tarihi ve saati saniyeyle gösterilir (`Cuma, 27 Kasım 2026 • 14:23:45`).
- Takvim gün kutuları gerçek `hyo_events_v1` kayıtlarından beslenir; bugünün kutusu ve gün numarası yeşildir.
- Form `Ana Yayın`, `Tarih`, `Saat`, `Tür`, `Oyun / Seri`, `Bölüm` ve `Video URL` alanlarını yazar; kayıt/silme yerel depolamaya işlenir.

## Güncelleme Geçmişi
- v0.3.3 — İzinli masaüstü bildirimleri eklendi: `🔔 Tarayıcı Bildirimini Aç` yalnızca kullanıcı onayıyla `Notification.requestPermission()` çağırır; gerçek etkinliklerden 15 dakika önce hatırlatma kurulur, kapatılınca zamanlayıcılar kaldırılır. Tercih `hyo_bildirim_tercihi_v1`.
- v0.1.0 — Aşama 2: klasör ve OKU.md oluşturuldu.
- v0.2.0 — Yayın formuna gerçek `type` (`Yayın / Canlı Yayın / Video`), oyun/seri, bölüm ve kapak URL alanları eklendi.
- v0.2.0 — Referans ay kutusu düzeni, uzun bugün tarihi/saati ve yeşil bugün vurgusu eklendi.

## Son Değişiklik Tarihi
- 27.11.2026