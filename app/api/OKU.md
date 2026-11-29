# OKU.md — app\api

## Amaç
Sunucu tarafı Supabase route'ları. Anahtarlar yalnızca bu katmanda okunur; tarayıcıya ham anahtar gönderilmez.

## İçindeki dosyalar
- `supabase/durum/route.js` — anahtar durumunu, bağlantı testini ve tablo kayıt sayılarını döner.
- `supabase/veri/route.js` — `GET` tabloları yerel modele çevirir; `POST` yerel veriyi tablolara eşitler ve `kisi:` satırlarını korur.
- `supabase/islem/route.js` — video, kullanıcı, düzenleme ve site ayarı değişikliklerini ilgili tablolara yansıtır; `kisi:` satırlarını korur.
- `supabase/kisisel/route.js` — oturum e-postasına ait kişisel alanları `site_ayarlari` içinden okur, yazar veya siler; yönetim rolü yerine geçerli oturum yeterlidir.
- `supabase/temizle/route.js` — `DELETE` tüm Türkçe tabloları boşaltır; tabloları silmez.
- `kapak/route.js` — gerçek YouTube kapak adaylarını sunucuda `HEAD` ile doğrular; tarayıcıya yalnızca var olan görsel URL'si gider, API anahtarı kullanılmaz.
- `youtube/route.js`, `youtube/kanal/route.js`, `youtube/kanal-listeleri/route.js` — gerçek playlist/kanal/listeleri sunucu anahtarıyla okur.
- `youtube/yeni/route.js` — kanal bilgisi ve uploads listesinin ilk sayfasını okuyup en yeni 12 yayını döner; Shorts'u atlar, arşive yazmaz.
- `youtube/sureler/route.js` — `GET /api/youtube/sureler?ids=<11 haneli kimlikler>` sunucu `YOUTUBE_API_KEY` ile `contentDetails.duration` okur; tarayıcıya yalnızca video ID → saniye eşlemesi döner, 50'şer kimliklik gruplarla çalışır.

## Görevler
- `runtime = 'nodejs'`, `dynamic = 'force-dynamic'` kullanılır; derleme sırasında anahtar okunmaz.
- Yazma ve silme istekleri `x-hyo-oturum` header'ındaki yerel yönetim rolünü kontrol eder.
- Anahtarlar yoksa `durum` endpoint'i `200` ve `ok:false` döner, konsol hatası oluşmaz; yazma/silme endpoint'leri `503` veya `403` ile net mesaj verir. İstemci yerel veriyi değiştirmez.
- RAWG ve YouTube route'ları da aynı kuralı izler; anahtarlar yalnızca `process.env` üzerinden okunur, istemciye veya JSON yanıtına eklenmez.

## Güncelleme Geçmişi
- v0.7.2 — `kapak/route.js` eklendi: `GET /api/kapak?ids=<11 haneli kimlikler>` gerçek YouTube thumbnail adaylarını sunucuda `HEAD` ile doğrular, 20'şer gruplarla en fazla 400 kimliği tarar ve `{ ok, kapaklar }` döner. Geçersiz kimlikler atlanır, hiçbiri yoksa HTTP **400**; bulunamayan adaylarda sıradaki gerçek adaya düşülür, dördü de yoksa `hqdefault.jpg` döner. Tarayıcıya yalnızca var olan görsel URL'si gider, API anahtarı kullanılmaz ve konsol 404'ü oluşmaz.
- v0.6.9 — `supabase/kisisel/route.js` eklendi; profil fotoğrafı ve diğer kişisel alanlar oturum bazlı eşitleniyor. `supabase/islem` ve `supabase/veri` tam eşitlemeleri `kisi:` satırlarını koruyor.
- v0.5.9 — `youtube/yeni/route.js` korundu; çağrı artık yalnızca yönetim panelinden yapılır, sunucu anahtarı ve salt okunur sınırlar değişmedi.
- v0.5.8 — `youtube/yeni/route.js` eklendi; ilk sayfa ve 12 yayın sınırı, kota dostu salt okuma.
- v0.1.0 — Aşama 2: klasör ve OKU.md oluşturuldu.
- v0.2.0 — Supabase durum, veri ve temizleme route'ları eklendi.

## Son Değişiklik Tarihi
- 29.11.2026
