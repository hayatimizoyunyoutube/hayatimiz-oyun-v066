# OKU.md — app\yonetim\supabase

## Amaç
Türkçe Supabase tablolarını siteyle birleştiren yönetim ekranı. Yerel veri korunur; yazma ve çekme yalnızca onaylı tıklamayla çalışır.

## İçindeki dosyalar
- `page.js` — `SitePage` üzerinden ana uygulamayı açar.
- Arayüz `components/admin/AdminSupabaseManager.js` içinde; `SiteApp.js` rotayı bileşene bağlar.
- API: `app/api/supabase/durum`, `/veri`, `/temizle`.

## Görevler
- Bağlantı durumu, 10 Türkçe tablonun kayıt sayısı ve yerel video sayısı gösterilir.
- `⬆️ Yerel Veriyi Yükle` localStorage verisini Türkçe tablolara eşitler.
- `⬇️ Supabase'den Çek` tabloları yerel depolamaya yazar; oturum senkronize edilmez.
- `🧹 Tabloları Boşalt` yalnızca uzak tabloları boşaltır; yerel veriye dokunmaz.
- Anahtarlar yoksa ekran kurulum adımlarını gösterir ve işlem butonlarını kilitler.
- `public/sql/hayatimiz-oyun-turkce-tablolar.sql` 27.11.2026'da `hayatimiz-oyun` projesinde çalıştırıldı; son hâliyle 10 tablo boş, RLS açık, 6 okuma politikası ve 6 tetikleyici doğrulandı. v0.6.6'da yeni site alanları eklendi; dosya çalıştırıldı ve 10 boş tablo, 6 okuma politikası, 6 tetikleyici, 7 indeks doğrulandı. Eski proje ve yerel veri değişmedi.

## Güncelleme Geçmişi
- v0.6.9 — `/api/supabase/kisisel` eklendi; profil fotoğrafı ve kişisel alanlar oturum bazlı eşitleniyor. `site_ayarlari` satır sayısı `kisi:` anahtarlarını da içerir; tam eşitlemeler bu satırları korur.
- v0.6.8 — `/api/supabase/islem` artık `tur: 'kullanicilar'` isteğini destekliyor; kullanıcı ekleme/rol/silme işlemleri `roller` ve `kullanicilar` tablolarına yansıyor. Kullanıcılar sayfasında açık `☁️ Supabase'e Yaz` düğmesi var.
- v0.6.7 — Durum isteği tamamlanmadan önce “Kurulmadı” yazısı yerine “Kontrol ediliyor” gösteriliyor; istek hatalanınca “Hata”, sonuç gelince “Bağlı”. Tablo sayaçları yükleme sırasında `…`.
- v0.6.6 — Kullanıcı DROP sonrası tabloların yeni siteye göre Türkçe kurulmasını istedi. Şema dosyası yalnızca 10 uygulama tablosuna dokunuyor; `videolar` sezon/YouTube alanları, `oynatma_listeleri` `kaynak`/`youtube_url` alanlarıyla genişledi. `lib/supabase/donusum.js` ve `SiteApp.js` yüklenen payload bu alanları iki yönlü eşliyor; gerçek YouTube listeleri `kaynak='YouTube'`, türetilenler `kaynak='Yerel'`. Çekme işlemi yalnızca gerçek listeleri yerel listeye geri yazar. SQL çalıştırıldı; 10 tablo / 0 satır doğrulandı.
- v0.6.5 — Kullanıcı "Sadece DROP, geri oluşturma yok" seçti. `public/sql/hayatimiz-oyun-turkce-tablolari-sil.sql` eklendi; 10 tabloyu CASCADE ile siler, yeniden kurmaz. `service_role` REST ile DDL yapılamadığı için Supabase SQL Editor oturumu gerekiyor; oturum olmadığı için SQL uzakta çalıştırılmadı. Son doğrulamada tablolar yeniden dolu görüldü (1311 video, 35 seri, 36 liste, 3 site ayarı); DROP bunları da silecek.
- v0.2.0 — `/yonetim/supabase` rotası ve yönetim ekranı eklendi; Türkçe şema canlı projeye uygulandı, site modeline göre `videolar` / `seriler` / `oynatma_listeleri` düzeltmesi yapıldı.

## Son Değişiklik Tarihi
- 29.11.2026
