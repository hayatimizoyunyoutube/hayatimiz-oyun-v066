# OKU.md — app\yonetim\guncelleme-notlari

## Amaç
Yönetim güncellemeleri. Görünen ad `Güncellemeler`; rota `/yonetim/guncelleme-notlari` aynı.

## İçindeki dosyalar
- `page.js` — tüm sayfa girişleri gibi `SitePage` bileşenini dışa aktarır.
- Arayüz `components/admin/AdminUpdatesManager.js` içinde; `SiteApp.js` yalnızca bileşeni bağlar.

## Görevler
- Başlık `Güncellemeler`; veri durumu satırı kayıt ve tamamlanan sayısını gösterir.
- Form `Sürüm`, `Durum` (`Tamamlandı` / `Planlandı`), `Başlık` ve `Özet` alanlarını yazar; `Güncellemeyi Kalıcı Kaydet` gerçek `hyo_notes_v1` kaydı oluşturur.
- `Kayıtlı Güncellemeler` kartları durum rozetli; kart başına `Sil` ve `Yerel Veriden Çek` korunur.
- Public `Güncelleme Notları` başlıkları ve ana sayfa özetleri değişmedi.

## Güncelleme Geçmişi
- v0.1.0 — Aşama 2: klasör ve OKU.md oluşturuldu.
- v0.2.0 — Referans kart düzeni, `Güncellemeler` görünen adı, uzun özet ve durum rozetleri eklendi.

## Son Değişiklik Tarihi
- 27.11.2026