# OKU.md — app\yonetim\bolum-takibi

## Amaç
Referans `Bölüm Takibi` düzeninde bölüm ilerlemesi takibi. Rota `/yonetim/bolum-takibi`; yönetim menü etiketi `▶️ Bölüm Takibi` korundu.

## İçindeki dosyalar
- `page.js` — tüm sayfa girişleri gibi `SitePage` bileşenini dışa aktarır.
- Arayüz `components/admin/AdminEpisodeTracker.js` içinde; `SiteApp.js` yalnızca bileşeni bağlar.

## Görevler
- Başlıkta `Bölüm Takibi`, yerel veriye uyarlanan açıklama, `Video Ekle` ve `Mevcut Videolar` butonları görünür.
- Video yoksa `Bölüm takibi için önce video ekle.` boş durumu gösterilir; demo/sahte bölüm üretilmez.
- Video varsa dört özet kartı ve her kayıt için ilerleme çubuğu, tıklanabilir bölüm satırları, `-1 / +1 / Sıfırla / Düzenle / İzle` işlemleri görünür.
- Değişiklikler `hyo_videos_v1` içindeki `watched` alanına ve aktivite kaydına yazılır; `episodes` alanı video formundan gelir.

## Güncelleme Geçmişi
- v0.6.2 — Rota ve `YouTube` grubundaki `▶️ Bölüm Takibi` girişi korundu; ilerleme/sıfırlama/düzenleme akışları ve `hyo_videos_v1` kullanımı değişmedi.
- v0.1.0 — Aşama 2: klasör ve OKU.md oluşturuldu.
- v0.2.0 — Referans başlık/açıklama/butonlar ve boş durum eklendi; `AdminEpisodeTracker.js` bağlandı.

## Son Değişiklik Tarihi
- 27.11.2026