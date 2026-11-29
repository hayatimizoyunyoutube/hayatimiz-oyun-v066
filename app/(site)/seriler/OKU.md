# OKU.md — app\(site)\seriler

## Amaç
Seri grupları ve seri içi video sırası.

## İçindeki dosyalar
Bu klasördeki dosyalar, ilgili klasörün görevini destekleyen tam kaynak dosyalarıdır.

## Görevler
- Klasör sorumluluğundaki kodu barındırır.
- Ortak stilleri ve bileşenleri kullanır.
- Değişiklikler MASTER OKU.md ve PROJE-MANIFESTO.md'ye işlenir.

## Güncelleme Geçmişi
- v0.6.2 — Premium seri kartı ve sezon satırları gerçek YouTube kapaklarını `videoKapağı()` ile gösteriyor. Korunan `.premiumSeriesCard h3`, `.seasonTitle b`, `.seasonRows .premiumLine`, form `select[name=sort]` (7 seçenek / `az`) ve `select[name=sezon-siralama]` (3 seçenek) değişmedi.
- v0.2.4 — Seri adı artık tıklanabilir: genel görünümde ilgili seriyi `/izle` içinde açar, yönetimde `/yonetim/seriler?seri=<ad>` adresine gider. Üstteki “🎬 Seri sırasına göre” seçeneği sezon/oyun sırasına göre sıralıyor; sezon seçicisi kart başlığına taşındı.
- v0.2.3 — Seri kartlarında sezon sıralama seçicisi eklendi: Oyun sırası (varsayılan), Çıkış tarihi, A-Z. Sezon numaraları görüntülenen sıraya göre güncellenir; açık sezonlar korunur. `.seasonTitle b` ve `.seasonRows .premiumLine` seçicileri değişmedi.
- v0.2.2 — Sezonlar videolarla doğrulanan oyun sırasına göre diziliyor; çakışan listelerde başlıkla eşleşen sezon, numara yoksa ilk yayın tarihi belirleyici. `.seasonTitle b` ve `.seasonRows .premiumLine` seçicileri korundu.
- v0.1.0 — Aşama 2: klasör ve OKU.md oluşturuldu.

## Son Değişiklik Tarihi
- 28.11.2026