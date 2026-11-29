# OKU.md — app\(site)\profil

## Amaç
Kullanıcı profili ve izleme özeti.

## İçindeki dosyalar
Bu klasördeki dosyalar, ilgili klasörün görevini destekleyen tam kaynak dosyalarıdır.

## Görevler
- Klasör sorumluluğundaki kodu barındırır.
- Ortak stilleri ve bileşenleri kullanır.
- Değişiklikler MASTER OKU.md ve PROJE-MANIFESTO.md'ye işlenir.

## Güncelleme Geçmişi
- v0.6.9 — Profil fotoğrafı oturum e-postasına göre yerelde tutulmaya devam ediyor ve girişliyken `site_ayarlari` içindeki `kisi:<e-posta>:profil_foto` satırına eşitleniyor. Temiz profilde fotoğraf Supabase'den geri yükleniyor, kaldırıldığında satır siliniyor.
- v0.6.3 — Profil kimliği üst bara taşındı: oturum açıkken gerçek görünen ad ve mevcut `hyo_profil_fotografi_v1` kaydına ait fotoğraf avatar + isim olarak görünüyor; fotoğraf yoksa başharf, oturum yoksa giriş butonları korunuyor. Bu klasörün rotası ve `ProfilKarti` akışı değişmedi.
- v0.5.8 — Profil sayfası not defteri ve kişisel izleme istatistikleri panelini kullandı; ikisi de mevcut gerçek kayıtları salt okur.
- v0.1.0 — Aşama 2: klasör ve OKU.md oluşturuldu.

## Son Değişiklik Tarihi
- 29.11.2026