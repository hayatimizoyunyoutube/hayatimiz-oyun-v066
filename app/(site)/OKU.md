# OKU.md — app\(site)

## Amaç
Public sayfaların route group kökü. Rota adreslerine `(site)` bölümü dahil edilmez.

## İçindeki dosyalar
Ana sayfa, YouTube, Videolar, Oynatma Listeleri, Seriler, yayın takvimi, durum, rehber, giriş/kayıt, profil (fotoğraf + izleme listesi + devam paneli + not defteri + istatistikler), izleme (açıklama taslağı + sonraki bölüm kuyruğu), video detay ve `/yonetim/onay-merkezi` sayfaları.

## Görevler
- Her sayfa `SitePage` üzerinden aynı uygulamayı açar.
- Üç görünen etiket değişikliği korunur; rota adları değişmez.
- Değişiklikler MASTER OKU.md ve PROJE-MANIFESTO.md'ye işlenir.

## Güncelleme Geçmişi
- v0.5.9 — `/youtube` klasörü ve site rotası kaldırıldı; eski adres `next.config.mjs` üzerinden `/yonetim/youtube-yeni` adresine 308 ile gider. Korunan site rotaları ve 9 sıralama seçeneği aynı.
- v0.5.8 — `/youtube` rotası açıldı; profil not defteri/istatistik, `/izle` sonraki bölüm kuyruğunu kullandı. Korunan etiketler ve 9 sıralama seçeneği değişmedi.
- v0.5.7 — `/izleme-listesi` klasörü kaldırıldı; liste profil sayfasına taşındı ve yönlendirme `next.config.mjs`'e eklendi. `/yonetim/onay-merkezi` rotası açıldı; `/izle` açıklama taslağı panelini kullandı.
- v0.5.6 — Kaldırılan `/alan-sozlugu` adresi sunucu yapılandırmasından `/site-rehberi`'ye kalıcı olarak yönlendiriliyor; rota geri gelmedi.
- v0.5.5 — `/alan-sozlugu` rotası kaldırıldı; site rehberi kartı ve üst menü girişi de çıkarıldı.
- v0.4.4 — `/alan-sozlugu` rotası eklendi ve site rehberinden bağlantı verildi (v0.5.5'te kaldırıldı).
- v0.4.0 — `/seri-zaman-cizelgesi` rotası eklendi; sezonlar gerçek oyun sırası ve yayın tarihleriyle gösterilir.
- v0.3.7 — `/izle` zaman damgalı not paneli eklendi; oynatıcı gerçek iframe'inde `seekTo` komutu kullanılıyor.
- v0.3.6 — `/izleme-listesi` rotası eklendi; liste gerçek arşiv kimliklerinden okunur.
- v0.2.2 — `/seriler` ve `/izle` sezon/oyun sırası aynı `youtubeListeler` kuralıyla hesaplanıyor: video başlığı → oyun numarası → ilk yayın tarihi. Çakışan listelerde videonun başlığına uyan sezon seçiliyor.
- v0.2.0 — `/izle` rotası artık gömülü YouTube iframe'inde kalıyor; oyun/bölüm sırası `izlemeSırası()` ile otomatik algılanıyor, bölüm geçişi sayfa yenilenmeden yapılıyor. `/seriler` sezon kartları aynı sırayı kullanıyor.
- v0.2.0 — Aşama 3: eksik route group OKU.md eklendi.

## Son Değişiklik Tarihi
- 29.11.2026
