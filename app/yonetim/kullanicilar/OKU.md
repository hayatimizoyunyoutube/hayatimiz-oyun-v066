# OKU.md — app\yonetim\kullanicilar

## Amaç
Kullanıcı ve yetki yönetimi. `/yonetim/kullanicilar` rotasında emoji rollerle ekleme, düzenleme, silme ve banlama yapılır.

## İçindeki dosyalar
- `page.js` — tüm sayfa girişleri gibi `SitePage` bileşenini dışa aktarır.
- Arayüz `components/admin/AdminUsersManager.js` içinde; `SiteApp.js` yalnızca bileşeni bağlar.

## Görevler
- Altı özet kartı: toplam kullanıcı, kurucu, yönetim ekibi, üye, denetçi ve banlı.
- `Kullanıcı Ekle / Yetki Ver` alanı aynı e-postayı günceller; 8 atanabilir rol vardır. Tam liste: `👑 Kurucu / 👑 Yetkili / 🛡️ Moderatör / ✍️ İçerik Editörü / 🎬 Yayın Yöneticisi / 🖼️ Medya Editörü / 📝 Sürüm Notları Editörü / 👤 Üye / 🔍 Denetçi / 🚫 Banlı`.
- `Yetki Tanımları` 10 rol için grup etiketi ve erişim açıklaması gösterir; `Kullanıcı Ara / Filtrele` isim, e-posta ve role göre çalışır, kurucu dahil tüm rolleri filtreleyebilir.
- Satır işlemleri: rol değiştirme, `🚫 Banla` / `✅ Banı Kaldır` ve iki adımlı `🗑️ Sil` onayı. Tüm işlemler `hyo_users_v1` ve aktivite kaydına yazılır; yönetici oturumunda `roller` ve `kullanicilar` Supabase tablolarına da yansıtılır. `☁️ Supabase'e Yaz` düğmesi mevcut listeyi açıkça eşitler.
- Ana kurucunun rolü, banı ve silinmesi korunur; kullanıcı kendi hesabını banlayamaz veya silemez. `banned` ve `denetci` yönetim erişimi vermez; yeni üç uzman rolü (`yayinci`, `medya`, `notlar`) `ADMIN_ROLES` içindedir.

## Güncelleme Geçmişi
- v0.6.8 — Kurucu, saklı kayıt olmasa bile oturumdan türetilen kilitli satırla listeleniyor. Ekleme/rol/silme işlemleri `roller` + `kullanicilar` tablolarına yazılıyor; sayfada `☁️ Supabase'e Yaz` düğmesi eklendi. Eski `hyo_*` yerel içerikleri bir kez temizleniyor, oturum korunuyor.
- v0.1.0 — Aşama 2: klasör ve OKU.md oluşturuldu.
- v0.2.0 — Aşama 3: rol değiştirme eklendi; kurucu rolü korunuyor, değişiklikler aktiviteye yazılıyor.
- v0.2.0 — Profesyonel kullanıcı merkezi, emoji roller, ekleme/silme, banlama ve filtreleme eklendi.
- v0.2.0 — Rol listesi 10 role çıkarıldı; uzman roller ve grup etiketleri eklendi.

## Son Değişiklik Tarihi
- 29.11.2026