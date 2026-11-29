# OKU.md — app\yonetim\youtube-yeni

## Amaç
Kanalın son gerçek yayınlarını yönetim yetkisiyle salt okunur çeker. Rota `/yonetim/youtube-yeni`; eski genel `/youtube` adresi buraya 308 ile yönlendirilir.

## İçindeki dosyalar
- `page.js` — ortak `SitePage` üzerinden `SiteApp` içindeki yönetim görünümünü açar.
- `OKU.md` — bu rotanın kapsamını ve sınırlarını kaydeder.

## Görevler
- Panel `components/admin/AdminYoutubeYeni.js` ile gösterilir; `🔄 Yeni İçerikleri Çek` butonu `/api/youtube/yeni` sunucu proxy'sini çağırır.
- `YOUTUBE_KANAL_ID` varsayılandır; uploads listesinin ilk sayfası okunur, Shorts atlanır, en fazla 12 gerçek yayın gösterilir ve otomatik çağrı yapılmaz.
- Sonuçlar yalnızca React belleğinde tutulur; arşive, Supabase'e veya yeni bir `hyo_*` anahtarına yazılmaz. Sayfa yenilenince liste sıfırlanır.
- API anahtarı yalnızca sunucu ortamındadır; tarayıcıya gönderilmez ve yanıtta görünmez.
- Mevcut `hyo_youtube_durum_v1` kota sayacı paylaşılan `dışApiGet()` üzerinden eskisi gibi güncellenir.
- Erişim `AdminShell` ile korunur: yetkisiz kullanıcı panel içeriğini görmez, güvenli giriş ekranını görür.

## Güncelleme Geçmişi
- v0.6.2 — Rota, `YouTube` aktif grubu ve `🆕 YouTube Yeni` menü girişi korundu. Gerçek kanal çağrısı HTTP 200 döndü, API anahtarı yanıtta görünmedi; kapak iyileştirmesi bu rotaya yazmadı.
- v0.6.0 — Eski günün `kotaDolu` bayrağı paneli açılışta kilitlemez; aynı günün gerçek kota hatası korunur.
- v0.5.9 — Genel `/youtube` sayfası ve site bileşeni kaldırıldı; çekim paneli ve butonu bu yönetim rotasına taşındı.

## Son Değişiklik Tarihi
- 29.11.2026
