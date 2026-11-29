# OKU.md — public\sql

## Amaç
Supabase SQL Editor'da çalıştırılabilir, indirilebilir şema dosyaları.

## İçindeki dosyalar
- `hayatimiz-oyun-turkce-tablolar.sql` — yalnızca uygulamanın **10 Türkçe tablosunu** kaldırıp boş olarak yeniden kurar: `roller`, `videolar`, `seriler`, `oynatma_listeleri`, `yayin_takvimi`, `kullanicilar`, `guncelleme_notlari`, `bakim_ayarlari`, `aktiviteler`, `site_ayarlari`. v0.6.6: sezon ve gerçek YouTube alanları eklendi; diğer public tablolarına dokunmaz. 29.11.2026'da çalıştırıldı; 10 boş tablo, 7 indeks, 6 okuma politikası ve 6 tetikleyici doğrulandı.
- `hayatimiz-oyun-turkce-tablolari-sil.sql` — aynı 10 Türkçe tabloyu `CASCADE` ile DROP eder, **yeniden oluşturmaz**. Çalıştırılırsa site Supabase'e okuma/yazma yapamaz. v0.6.5, 29.11.2026.

## Uyarı
`hayatimiz-oyun-turkce-tablolar.sql` **yıkıcıdır**: uygulamanın 10 tablosundaki veriyi CASCADE ile siler, ardından boş tablolar kurar. Kullanıcı “Boş yeni tablolar” seçeneğini işaretlediği için veri taşıma yapılmaz. `auth.users`, `storage`, diğer şemalar ve public şemasındaki başka tablolar korunur. v0.6.6 itibarıyla `videolar` tablosu sezon (`sezon_adi`, `sezon_no`, `seri_elle`) ve YouTube (`youtube_id`, `youtube_url`, `youtube_yayin_tarihi`, `canli_yayin`, `kaynak`) alanlarını; `oynatma_listeleri` tablosu `kaynak` ve `youtube_url` alanlarını içerir. Uygulama `lib/supabase/donusum.js` ile bu alanları iki yönlü eşler.

`hayatimiz-oyun-turkce-tablolari-sil.sql` daha da yıkıcıdır: aynı 10 tabloyu CASCADE ile siler ve **geri oluşturmaz**. Çalıştırıldıktan sonra site Supabase'e okuma/yazma yapamaz; geri dönmek için `hayatimiz-oyun-turkce-tablolar.sql` yeniden çalıştırılmalıdır. Kullanıcı 29.11.2026'da “Sadece DROP, geri oluşturma yok” seçti; dosya hazırlandı, kullanıcı kendi SQL Editor'unda çalıştırdı ve tablolar kalktı. v0.6.6 şema dosyası bu boş duruma geri dönmek içindir.

## Kullanım
1. Supabase projende `SQL Editor` → `New query`.
2. İstenen dosyayı seç:
   - Şemayı koruyup boş tablolarla devam etmek için `hayatimiz-oyun-turkce-tablolar.sql`.
   - Tabloları kalıcı kaldırmak için `hayatimiz-oyun-turkce-tablolari-sil.sql`. Bu seçim siteyi Supabase'siz bırakır.
3. İçeriği yapıştır ve çalıştır. `service_role` anahtarı bu DDL işlemini REST'ten yapamaz; SQL Editor oturumu gerekir.
4. Site tarafında `SUPABASE_URL` ve `SUPABASE_SERVICE_ROLE_KEY` ortam değişkenlerini tanımla.
5. Yönetim panelindeki `🗄️ Supabase` sayfasından bağlantıyı test et, yerel veriyi yükle veya Supabase'den çek.

## Son Değişiklik Tarihi
- 29.11.2026
