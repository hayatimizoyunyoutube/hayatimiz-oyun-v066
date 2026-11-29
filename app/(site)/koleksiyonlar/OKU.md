# OKU.md — app\(site)\koleksiyonlar

## Amaç
Oynatma Listeleri sayfası. Seri/tür grupları. Rota /koleksiyonlar olarak kalır.

## İçindeki dosyalar
Bu klasördeki dosyalar, ilgili klasörün görevini destekleyen tam kaynak dosyalarıdır.

## Görevler
- Klasör sorumluluğundaki kodu barındırır.
- Ortak stilleri ve bileşenleri kullanır.
- Değişiklikler MASTER OKU.md ve PROJE-MANIFESTO.md'ye işlenir.

## Güncelleme Geçmişi
- v0.7.2 — Liste kartı kapak alanı `120px → 150px` ve `object-fit: contain`; gerçek YouTube görseli kırpılmadan tam 16:9 gösteriliyor. Kapak URL'si `/api/kapak` doğrulamasından geliyor, kayıtlı kapak güvenli fallback. Birincil aksiyon `▶️ Sitede İzle` ile `/izle?liste=<id>&id=<videoId>` açılıyor; `📺 YouTube'da Aç` ikincil kaldı. `Oynatma Listeleri` etiketi ve rota değişmedi; canlıda 240 kart / 240 kapak / kırık **0**, konsol hatası **0**.
- v0.6.2 — Oynatma listesi/tür kartları kapaklarını `listeKapağı()` ve `videoKapağı()` üzerinden gerçek YouTube görsellerinden alıyor; kapak yoksa yalnızca emoji yer tutucu görünüyor. `📺 Oynatma Listeleri` etiketi ve rota değişmedi.
- v0.1.0 — Aşama 2: klasör ve OKU.md oluşturuldu.

## Son Değişiklik Tarihi
- 29.11.2026