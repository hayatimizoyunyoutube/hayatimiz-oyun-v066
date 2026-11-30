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
- v0.7.9 — `/seriler` kartlarında sezon sırasından bağımsız `name="bolum-siralama"` seçicisi eklendi: `🎬 Kayıt sırası` (varsayılan, mevcut kanonik sıra), `📅 Çıkış tarihi` (gerçek `releaseDate || youtubePublishedAt`, eksik tarih en sona), `🔤 A-Z`. Tercih yalnızca kart içi görünümü değiştirir; kalıcı kayıt yazmaz, açık sezonlar korunur, `select[name=sezon-siralama]` (3 seçenek) ve form `sort` (7) aynen durur. Korunan `.premiumSeriesCard h3`, `.seasonTitle b`, `.seasonRows .premiumLine` değişmedi; yeni `hyo_*` anahtarı yok.
- v0.7.4 — Seri banner'ı artık kart iç genişliğini dolduruyor: **427×240**, `aspect-ratio: 16/9`, `object-fit: contain`; küçük kapak **160px / 16:9** (canlı **158×89**). `v0.7.3`'teki 320px sınırı kaldırıldı, mobilde genişlik **100%**. `SeriesPanel` kapak adayı seçimi ve korunan `.premiumSeriesCard h3`, `.seasonTitle b`, `.seasonRows .premiumLine`, 7/3 seçenekler değişmedi; canlıda 34 kart, 659 sezon satırı, kırık **0**, konsol hatası **0**.
- v0.7.3 — Seri banner'ı artık **320px** genişlikte, `aspect-ratio: 16/9` ve `object-fit: contain` ile **320×180** kutuya tam gösteriliyor; küçük kapak **112px / 16:9** (canlı ölçüm **110×62**). Önceki 429×102 kutu 1280×720 görseli dikey %58 kırpıyordu. Mobil banner en fazla **280px**. `SeriesPanel` kapak aday seçimi ve korunan `.premiumSeriesCard h3`, `.seasonTitle b`, `.seasonRows .premiumLine`, 7/3 seçenekler değişmedi; canlıda 34 kart, yüklenen banner örneklerinde kırık **0**, 659 sezon satırı, konsol hatası **0**.
- v0.7.2 — Seri banner'ı `184px → 104px` (mobil `92px`), küçük kapak `88px → 64px`; kart arka plan kapak katmanı kaldırıldı, overlay hafifletildi. `SeriesPanel` hâlâ `seriKapakAdaylari()` üzerinden gerçek YouTube kapaklarını ve 200 px altı placeholder korumasını kullanıyor. Korunan `.premiumSeriesCard h3`, `.seasonTitle b`, `.seasonRows .premiumLine` ve 7/3 seçenek sayıları değişmedi; canlıda 34 kart, 34/34 banner, 659 sezon satırı, kırık **0**, konsol hatası **0**.
- v0.7.1 — Büyük banner seçimi artık gerçek görsel çözünürlüğünü ölçüyor; YouTube 404 placeholder'ı (120×90) başarısız sayılıp sıradaki gerçek adaya geçiliyor. Korunan seçici ve sayı sözleşmeleri değişmedi; normal veride 34/34 banner `maxresdefault`, kırık **0**, konsol hatası **0**.
- v0.7.0 — Her seri kartı gerçek YouTube kapaklı geniş `.premiumSeriesBanner` ile açılıyor; `.premiumCover` büyütüldü. `youtubeKapakAdaylari()` önce `maxresdefault`, sonra `sddefault` / `hqdefault` / `mqdefault` basamaklarını dener, özel kapak korunur, görsel yüklenmezse sıradaki adaya geçilir. Korunan `.premiumSeriesCard h3`, `.seasonTitle b`, `.seasonRows .premiumLine` ve 7/3 seçenek sayıları değişmedi; 34 kart / 34 banner / 659 sezon satırı doğrulandı.
- v0.6.2 — Premium seri kartı ve sezon satırları gerçek YouTube kapaklarını `videoKapağı()` ile gösteriyor. Korunan `.premiumSeriesCard h3`, `.seasonTitle b`, `.seasonRows .premiumLine`, form `select[name=sort]` (7 seçenek / `az`) ve `select[name=sezon-siralama]` (3 seçenek) değişmedi.
- v0.2.4 — Seri adı artık tıklanabilir: genel görünümde ilgili seriyi `/izle` içinde açar, yönetimde `/yonetim/seriler?seri=<ad>` adresine gider. Üstteki “🎬 Seri sırasına göre” seçeneği sezon/oyun sırasına göre sıralıyor; sezon seçicisi kart başlığına taşındı.
- v0.2.3 — Seri kartlarında sezon sıralama seçicisi eklendi: Oyun sırası (varsayılan), Çıkış tarihi, A-Z. Sezon numaraları görüntülenen sıraya göre güncellenir; açık sezonlar korunur. `.seasonTitle b` ve `.seasonRows .premiumLine` seçicileri değişmedi.
- v0.2.2 — Sezonlar videolarla doğrulanan oyun sırasına göre diziliyor; çakışan listelerde başlıkla eşleşen sezon, numara yoksa ilk yayın tarihi belirleyici. `.seasonTitle b` ve `.seasonRows .premiumLine` seçicileri korundu.
- v0.1.0 — Aşama 2: klasör ve OKU.md oluşturuldu.

## Son Değişiklik Tarihi
- 29.11.2026