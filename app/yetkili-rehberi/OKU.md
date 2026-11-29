# OKU.md — app\yetkili-rehberi

## Amaç
Profesyonel Yetkili Rehberi. Canlı referanstaki kısa rol listesi yerine 10 rollü güncel yapıyı, erişim sınıflarını ve güvenlik kurallarını gösterir.

## İçindeki dosyalar
- `page.js` — tüm sayfa girişleri gibi `SitePage` bileşenini dışa aktarır.
- Arayüz `components/admin/AdminRoleGuideManager.js` içinde; `SiteApp.js` yalnızca rotayı bileşene bağlar.

## Görevler
- Roller ve sayılar `lib/constants.js` içindeki `ALL_ROLES`, `ADMIN_ROLES`, `MANAGEABLE_ROLES`, `ROLE_LABELS` ve `ADMIN_EMAIL` değerlerinden gelir; sabit örnek veri yoktur.
- Yedi grupta 10 rol kartı: Tam yetki, Yönetim, İçerik, Yayın, Medya, Public, Kısıtlı.
- Erişim sınıfları: 1 tam yetki, 6 yönetim, 2 public, 1 kısıtlı; atanabilir 8 rol ayrıca listelenir.
- Altı kullanım kuralı kurucu kilidi, yönetim erişimi, uzman roller, denetçi sınırı, ban güvenliği ve bakım geçişini açıklar.
- Hızlı işlemler yönetim paneli, kullanıcı yönetimi, site rehberi, veri sağlığı, yayın takvimi ve giriş sayfasına bağlanır.
- Yönetim menüsünde `📜 Aktivite` butonu kaldırıldı; `/yonetim/aktivite` rotası ve kayıt akışı korundu. Yerine `👑 Yetkili Rehberi` bağlantısı eklendi.
- Referans sayfa yeniden kontrol edildi; içerik kopyalanmadı, yerel rol sabitlerine göre genişletildi.

## Güncelleme Geçmişi
- v0.2.0 — `/yetkili-rehberi` rotası ve profesyonel rehber eklendi; yönetim `Aktivite` menü/kart bağlantısı kaldırıldı.

## Son Değişiklik Tarihi
- 27.11.2026
