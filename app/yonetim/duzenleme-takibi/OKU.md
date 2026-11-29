# OKU.md — app\yonetim\duzenleme-takibi

## Amaç
YouTube kanalından çekilen canlı yayınlar ve uzun videolar için düzenleme takibi. Rota `/yonetim/duzenleme-takibi`; çekim aynı zamanda gerçek listeleri videolara, oynatma listelerine ve serilere uygular.

## İçindeki dosyalar
- `page.js` — ortak `SitePage` üzerinden `SiteApp` içindeki yönetim görünümünü açar.
- Bu klasördeki diğer kaynaklar ilgili yönetim akışını destekler.

## Görevler
- Varsayılan kanal `YOUTUBE_KANAL_URL` sabitinden (`@hayatimizoyunn`) okunur; sunucu `GET /api/youtube/kanal` tüm videoları tarar, Shorts'u atlar.
- Çekilen kayıtlar `hyo_duzenleme_takibi_v1` anahtarında tutulur. `📥 Çek` ve `🔄 Yeni Yayınları Senkronize Et` aynı akışı kullanır: kanal (canlı yayın + uzun video) zorunlu, gerçek oynatma listeleri bağımsız çekilir; yeni yayınlar `hyo_videos_v1` arşivine eklenir, seri adları listelere göre düzeltilir, `hyo_oynatma_listeleri_v1` / `hyo_youtube_sync_v1` güncellenir ve Supabase'e yansır. Liste ucu `ok:false` dönerse videolar yine eklenir, kayıtlı listeler sezon adı için kullanılır ve uyarı gösterilir; kanal ucu başarısızsa hiçbir yere yazılmaz ve hata panelde kalır. Seriler dizi/sezon mantığıyla gösterilir: `… Serisi` franchise, oyun listeleri sezon, videolar bölümdür. Başarılı panel çekiminden sonra takip sayfasına gidilir. Oturum verisi senkronize edilmez.
- `✓ Düzenlenen` / `⏳ Düzenlenmeyen` listeleri, tik işareti ve YouTube yayın tarihine göre sıralama sağlanır: `⬆️ Eskiden Yeniye (YouTube)` ilk yayından, `⬇️ Son Yüklenen` en yeni yayından başlar; varsayılan `Son Yüklenen`. Butonların altında tarih kaynağını açıklayan not görünür.
- Yönetim paneline `📥 YouTube Kanalını Çek` (çekim bitince sayfaya yönlendirir) ve `✂️ Düzenleme Takibi` butonları eklenir.

## Güncelleme Geçmişi
- v0.6.2 — Rota ve `YouTube` grubundaki `✂️ Düzenleme Takibi` girişi korundu; kapak değişikliği çekim/senkronizasyon akışına ve depolama anahtarlarına dokunmadı.
- v0.2.0 — Sayfa, kanal proxy'si ve Düzenleme Takibi ekranı eklendi.
- v0.2.0 — Senkronizasyon butonu ve tik işaretinin Supabase'e yazılması eklendi.
- v0.2.0 — Sıralama etiketleri `Eskiden Yeniye (YouTube)` / `Son Yüklenen` olarak düzenlendi; YouTube tarihine dayalı olduğu açıkça belirtildi.
- v0.2.0 — Akış karantinadan geri kuruldu; `/api/youtube/kanal-listeleri` kota hatalarında `ok:false` döndürüyor, işaretler Supabase `site_ayarlari` tablosuna `duzenleme:<videoId>` anahtarıyla yazılıp geri okunuyor.
- v0.2.0 — `📥 Çek` tam çekim + uygulama akışına geçti; iki YouTube ucu paralel çağrılıyor, kanal videoları liste hatasından bağımsız ekleniyor, seriler dizi/sezon bloklarıyla gösteriliyor, kanal başarısızlığında yazım yok.

## Son Değişiklik Tarihi
- 28.11.2026
