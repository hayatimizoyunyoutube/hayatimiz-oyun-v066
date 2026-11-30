# OKU.md — lib

## Amaç
Sabitler, yardımcı fonksiyonlar, yerel depolama ve yetki mantığının kök klasörü.

## İçindeki dosyalar
- `constants.js` — sürüm, menüler, roller, form varsayılanları ve depolama anahtarları. `ALL_ROLES` 10 rolün tamamı, `MANAGEABLE_ROLES` atanabilir 8 rol, `ADMIN_ROLES` yönetim erişimli 7 roldür.
- `utils.js` — kimlik, normalleştirme, yüzde, YouTube bağlantısı, dosya indirme ve `csvSatırlarıOku` / `csvVideoYap` içe aktarma yardımcıları.
- `store.js` — tarayıcı `localStorage` erişimi.
- `auth.js` — rol etiketi ve yetki kontrolleri.
- `seri.js` — YouTube başlığından seri/oyun yılı ve sıra tahmini.
- `youtubeListeler.js` — gerçek kanal listeleri, sezon adı, oyun/bölüm izleme sırası.

## Görevler
- Sunucu tarafında güvenli davranır; tarayıcı API'lerini `typeof window` ile korur.
- API anahtarı içermez; anahtarlar kullanıcı tarafından sonradan eklenecek.
- Değişiklikler MASTER OKU.md ve PROJE-MANIFESTO.md'ye işlenir.

## Güncelleme Geçmişi
- v0.7.9 — `youtubeListeler.js` içine `videoÇıkışTarihi(video)` (`releaseDate || youtubePublishedAt`), `BOLUM_SIRALAMA_MODLARI` (`kayıt`, `tarih`, `az`) ve `bölümleriSırala(videolar, mod)` eklendi. Mevcut kanonik sıra `kanonikBölümleriSırala()` olarak ayrıldı ve varsayılan `kayıt` modunda aynen korundu; `tarih` modu yalnızca gerçek tarihe bakar, ikisi de yoksa kayıt en sona gider. `videoTarihi()` (sezon sırası) ve `sezonlarıSırala()` değişmedi; yeni depolama anahtarı veya tahmini tarih yok.
- v0.7.2 — `youtubeKapakAdaylari()` ve `seriKapakAdaylari()` korundu; `listeKapağı()` kayıtlı kapak veya listedeki ilk gerçek video kapağı olarak güvenli fallback olmaya devam ediyor. Liste kartları için yüksek çözünürlük doğrulaması tarayıcıdaki aday zinciri yerine sunucu `/api/kapak` route'una taşındı; geçici `listeKapakAdaylari()` kaldırıldı. API anahtarı, yeni `STORAGE` anahtarı veya sahte kapak eklenmedi.
- v0.7.0 — `youtubeListeler.js` içine `youtubeKapakAdaylari()` eklendi: kayıtlı YouTube thumbnail kimliğinden `maxresdefault` → `sddefault` → `hqdefault` → `mqdefault` basamaklarını üretiyor, özel/harici kapakları olduğu gibi bırakıyor. `videoKapağı()` küçük kartlarda her zaman bulunan `hqdefault` kullanıyor, büyük banner sıradaki adaya düşebiliyor. Sahte kapak üretilmiyor; yeni depolama anahtarı yok.
- v0.6.2 — `youtubeListeler.js` içine `videoKapağı(video)` eklendi; yalnızca gerçek `cover` alanı veya 11 haneli YouTube kimliği/URL'sinden `https://i.ytimg.com/vi/<id>/hqdefault.jpg` üretiyor. `listeKapağı()` artık kapaksız listelerde listedeki ilk gerçek video kapağını kullanıyor. Yeni `STORAGE` anahtarı yok, API anahtarı lib’e taşınmadı.
- v0.6.1 — `ADMIN_NAV_GRUPLARI` eklendi: yönetim menüsü 20 tek bağlantı yerine 6 gruptan oluşur. `ADMIN_NAV` rotaları ve etiketleri değişmedi; `STORAGE` ve tüm `hyo_*` anahtarları aynen korundu.
- v0.6.0 — `STORAGE.youtubeDurum` şeması ve anahtarı değişmedi; yalnızca eski günün `kotaDolu` bayrağının state'e yansıtılmaması kuralı eklendi.
- v0.5.9 — `NAV`'dan `/youtube` girişi kaldırıldı; `ADMIN_NAV`'a `/yonetim/youtube-yeni` girişi eklendi. `STORAGE` değişmedi: yeni kalıcı `hyo_*` anahtarı yok, mevcut `hyo_youtube_durum_v1` kota sayacı korundu.
- v0.5.8 — Yeni kalıcı `STORAGE` anahtarı eklenmedi; `NAV`'a `/youtube` girişi kondu. YouTube çekimi mevcut `dışApiGet` üzerinden çalıştığı için yalnızca var olan `hyo_youtube_durum_v1` kota sayacı güncellenir. Sabit `youtubeListeler.izlemeSırası()` kuyruk ve sıralama mantığının kaynağıdır.
- v0.5.7 — `STORAGE.profilFotografi` (`hyo_profil_fotografi_v1`) ve `STORAGE.listeTasima` (`hyo_liste_tasima_v1`) eklendi; `NAV`'dan `/izleme-listesi`, `ADMIN_NAV`'a `/yonetim/onay-merkezi` girişi eklendi. Kullanıcı listeleri `anahtar:e-posta` biçiminde yazılır.
- v0.5.5 — `NAV` içindeki `/alan-sozlugu` girişi kaldırıldı; depolama anahtarlarından hiçbiri silinmedi veya değiştirilmedi.
- v0.5.1 — `STORAGE.degisiklikGecmisi` (`hyo_degisiklik_gecmisi_v1`) eklendi; yalnızca izlenen anahtarların gerçek önce/sonra değerleri tutulur, en fazla 30 kayıt.
- v0.4.8 — `STORAGE.izlemeKonumu` (`hyo_izleme_konumu_v1`) eklendi; video kimliği başına gerçek saniye ve tarih tutar.
- v0.4.6 — `STORAGE.aramaProfilleri` (`hyo_arama_profilleri_v1`) eklendi; kayıtlı filtreler yalnızca gerçek form alanlarını tutar.
- v0.4.5 — `csvSatırlarıOku` ve `csvVideoYap` eklendi; CSV başlıkları gerçek video alanlarına eşlenir, kimlik mevcut kayıttan devralınır.
- v0.4.4 — `NAV` içine `/alan-sozlugu` girişi eklendi; sözlük terimleri `constants.js` ve `auth.js` kaynaklarından okunuyordu (v0.5.5'te kaldırıldı).
- v0.4.3 — `ADMIN_NAV` içine `/yonetim/haftalik-ozet` girişi eklendi; yeni depolama anahtarı yok.
- v0.4.2 — Komut paleti aksiyonları `NAV` rotaları ve gerçek video kimliklerinden üretiliyor; yeni depolama anahtarı eklenmedi.
- v0.4.0 — `NAV` içine `/seri-zaman-cizelgesi` girişi eklendi; `youtubeListeler.sezonluSeriler()` mevcut sıra kaynağı olarak kullanıldı.
- v0.3.7 — `constants.js` içine `videoNotlari` (`hyo_video_notlari_v1`) anahtarı eklendi.
- v0.3.6 — `constants.js` içine `favoriler` (`hyo_favoriler_v1`) ve `izlemeListesi` (`hyo_izleme_listesi_v1`) anahtarları ile `NAV` girişi eklendi.
- v0.3.4 — `constants.js` içine `bildirimTercihi` ve `oneriler` depolama anahtarları, iki yeni yönetim menü girişi eklendi. `utils.js` gerçek RAWG/YouTube kaynağından etiket adayları üretiyor; `youtubeListeler.js` gerçek liste çakışmalarını kararlarla birlikte çözüyor.
- v0.3.3 — `auth.js` içinde `onayYetkili()` ve `editorMu()` ayrıldı; editör kendi önerisini onaylayamaz.
- v0.2.8 — `store.js` içindeki `yaz()` artık `localStorage.setItem` sonucunu `true`/`false` döndürüyor; depolama kapalıyken veya kotası doluyken sessizce devam edilmiyor, çağıran kaydet akışı uyarı verebiliyor.
- v0.2.5 — `sezonAdıBul()` yönetimde elle atanan `sezonAdı` değerini korur; `oyunSıraNo()` `seriElle` kayıtların `sezonNo` değerini oyun sırası olarak önceliklendirir.

- v0.2.3 — `youtubeListeler.js` içinde `SEZON_SIRALAMA_MODLARI` ve `sezonlarıSırala()` eklendi; kart içi tercihle sezonlar oyun sırası / ilk yayın tarihi / A-Z olarak sıralanıyor, `no` görüntülenen sıraya göre yeniden atanıyor. `/izle` sırası etkilenmiyor.
- v0.2.2 — `youtubeListeler.js` içinde `sezonEşleşmeSkoru()` ve `videoOyunNo()` eklendi; çakışan oyun listelerinde video başlığına göre sezon seçiliyor, sezon adında numara yoksa videolardan oyun sırası türetiliyor. `oyunSıraNo()` sezon videolarını da değerlendiriyor; yayın tarihi yedek sıralayıcı.
- v0.2.1 — `constants.js` içinde `VERSION` artık `../package.json` sürümünden türetiliyor; sürüm artırma kuralı `scripts/surum.mjs` içinde, komutları `package.json` içinde.
- v0.2.0 — `youtubeListeler.js` içinde `bölümNoBul()` (1.Bölüm / Bölüm 12 / son bölüm), `oyunSıraNo()` ve `izlemeSırası()` eklendi. Oyun sırası gerçek liste adı veya başlıktaki numara, bölüm sırası başlıktaki bölüm numarası + yayın tarihi ile türetilir; `sezonluSeriler()` aynı sıralamayı kullanır.
- v0.2.0 — Aşama 3: eksik kök OKU.md eklendi; aktivite ve CSV yardımcıları hazırlandı.
- v0.2.0 — `ADMIN_NAV` içindeki `/yonetim/guncelleme-notlari` etiketi `📝 Güncellemeler` oldu; rota ve anahtarlar aynı.
- v0.2.0 — `ADMIN_NAV` içinde `📜 Aktivite` butonu kaldırıldı, `/yetkili-rehberi` için `👑 Yetkili Rehberi` bağlantısı eklendi; `/yonetim/aktivite` rotası korundu.
- v0.2.0 — `STORAGE.maintenanceConfig` (`hyo_maintenance_config_v1`) eklendi; `maintenance` bayrağı ve public bypass mantığı değişmedi.
- v0.2.0 — Rol listesi 10 role çıkarıldı; `🎬 Yayın Yöneticisi`, `🖼️ Medya Editörü`, `📝 Sürüm Notları Editörü` ve `🔍 Denetçi` eklendi. `ALL_ROLES` / `MANAGEABLE_ROLES` / `ADMIN_ROLES` ayrımı netleşti; `banned` ve `denetci` yönetim erişimi almıyor.
- v0.2.0 — `ADMIN_NAV` içine `/yonetim/supabase` için `🗄️ Supabase` bağlantısı eklendi; `lib/supabase` klasörü REST istemcisi, dönüşüm ve yetki kontrolüyle dolduruldu.

## Son Değişiklik Tarihi
- 27.11.2026
