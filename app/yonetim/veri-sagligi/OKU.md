# OKU.md — app\yonetim\veri-sagligi

## Amaç
Yerel veri sağlığı merkezi. `/yonetim/veri-sagligi` rotasında gerçek kayıtlardan 15 kontrol yapılır ve manuel yedek alınır.

## İçindeki dosyalar
- `page.js` — tüm sayfa girişleri gibi `SitePage` bileşenini dışa aktarır.
- Arayüz `components/admin/AdminDataHealthManager.js` içinde; `SiteApp.js` yalnızca bileşeni bağlar ve yenileme/yedek geri çağrılarını sağlar.

## Görevler
- `🎬 Oyunlar ve Kapaklar`: kayıt kimliği, oyun adı, kapak bağlantısı, çıkış tarihi, bölüm takibi ve YouTube playlist bağlantısı kontrolleri.
- `👥 Kullanıcılar ve Yetkiler`: e-posta, tanımsız rol ve kurucu kilidi kontrolleri.
- `📅 Takvim ve Seriler`: yayın tarihi, yayın/oyun eşleşmesi ve takvim kapağı kontrolleri.
- `📝 İçerik ve Bakım`: güncelleme notu başlığı, bakım durumu ve aktivite kaydı.
- Her kontrol `✅ Temiz`, `⚠️ Uyarı`, `⛔ Kritik` veya `ℹ️ Bilgi` rozetiyle gösterilir; kritik 18, uyarı 7 puan düşürerek genel sağlık skoru hesaplanır.
- Beş özet kartı: oyun, seri, takvim, kullanıcı ve JSON yedek boyutu.
- `🛡️ Koruma Durumu` gerçek yerel güvenlik davranışlarını listeler; `💾 Yedekleme` JSON/CSV indirme, `🔧 Tek Tuş Kontroller` yenileme, yedek ve public durum bağlantısını sunar.
- `🔄 Yerel Verileri Yenile` videolar, kullanıcılar, etkinlikler, notlar, aktiviteler ve bakım bayrağını localStorage'dan yeniden okur. İndirmeler kayıt silmez ve aktiviteye yazılır.
- Supabase veya dış servis kullanılmaz; örnek/sahte veri üretilmez.

## Güncelleme Geçmişi
- v0.1.0 — Aşama 2: klasör ve OKU.md oluşturuldu.
- v0.2.0 — Aşama 3: tutarlılık kontrolleri, JSON yedek ve Excel uyumlu CSV dışa aktarma eklendi.
- v0.2.0 — Profesyonel Veri Sağlığı Merkezi: 15 kontrollü dört grup, skor, koruma durumu ve tek tuş araçlar eklendi.

## Son Değişiklik Tarihi
- 27.11.2026
