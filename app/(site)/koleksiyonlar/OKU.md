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
- v0.7.4 — Liste kapak kutusu **320×180** iken kart iç genişliğini dolduran **429×241 / 16:9 / contain** hâle getirildi; yan boşluk **1px**, kırık **0**. Kapak URL'si yine `/api/kapak` doğrulamasından geliyor, kayıtlı kapak güvenli fallback. `▶️ Sitede İzle`, `📺 YouTube'da Aç`, `Oynatma Listeleri` etiketi ve rota değişmedi; canlıda 240 kart / 240 kapak, konsol hatası **0**.
- v0.7.3 — Liste kapak kutusu **429×150** iken **320×180 / 16:9 / contain** hâle getirildi; 1280×720 gerçek YouTube görseli kırpılmıyor ve yan boşluk **0** (önce **81px**). Kapak URL'si yine `/api/kapak` doğrulamasından geliyor, kayıtlı kapak güvenli fallback. `▶️ Sitede İzle` ve `📺 YouTube'da Aç` akışları, `Oynatma Listeleri` etiketi ve rota değişmedi; canlıda 240 kart / 240 kapak / kırık **0**, konsol hatası **0**.
- v0.7.2 — Liste kartı kapak alanı `120px → 150px` ve `object-fit: contain`; gerçek YouTube görseli kırpılmadan tam 16:9 gösteriliyor. Kapak URL'si `/api/kapak` doğrulamasından geliyor, kayıtlı kapak güvenli fallback. Birincil aksiyon `▶️ Sitede İzle` ile `/izle?liste=<id>&id=<videoId>` açılıyor; `📺 YouTube'da Aç` ikincil kaldı. `Oynatma Listeleri` etiketi ve rota değişmedi; canlıda 240 kart / 240 kapak / kırık **0**, konsol hatası **0**.
- v0.6.2 — Oynatma listesi/tür kartları kapaklarını `listeKapağı()` ve `videoKapağı()` üzerinden gerçek YouTube görsellerinden alıyor; kapak yoksa yalnızca emoji yer tutucu görünüyor. `📺 Oynatma Listeleri` etiketi ve rota değişmedi.
- v0.1.0 — Aşama 2: klasör ve OKU.md oluşturuldu.

## Son Değişiklik Tarihi
- 29.11.2026