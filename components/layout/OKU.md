# OKU.md — components\layout

## Amaç
Yerleşim bileşenleri. Kategori menüsü yalnızca `TopBar` içindedir ve ortalanır; sol menü ve üst arama alanı kaldırılmıştır.

## İçindeki dosyalar
- `TopBar.js` — kart görünümlü üst bar: marka (sol), ortalanmış kategori menüsü, oturum aksiyonları (sağ).
- `AdminNav.js` — yönetim paneli sekmeleri; `ADMIN_NAV_GRUPLARI` ile 6 grup gösterir, aktif rotanın grubunu otomatik açar.

## Görevler
- `NAV` sabiti tek kaynaktır; kategoriler üstte bir kez listelenir.
- Yönetim sekmeleri panel içi araçlardır; genel kategori menüsüyle karışmaz.
- Referans site palet ve ölçülerini kullanır.
- Değişiklikler MASTER OKU.md ve PROJE-MANIFESTO.md'ye işlenir.

## Güncelleme Geçmişi
- v0.7.6 — Kullanıcı sorunun üst kategori menüsü olduğunu netleştirdi. `TopBar.js` kodu değişmedi; `app/globals.css` içinde `.topbar` `sticky` yerine `fixed` yapıldı ve `--ust-bar-yuksekligi` / `.appBody` üst boşluğuyla içerik barın altına alındı. Menü, marka ve oturum aksiyonları artık sayfanın en altına kadar aynı yerde; canlıda `scrollY=0/1200/6000/17536` için **x=14, y=14, 963×134**, konsol hatası **0**. `NAV`, aktif bağlantı mantığı ve etiketler korundu.
- v0.7.5 — Kullanıcı `⌘ K` butonunun aşağı kaydırınca geldiğini bildirdi. Sorun `TopBar` bileşeninde değil, `.appShell` üzerindeki giriş animasyonunun bıraktığı `transform` katmanındaydı; `app/globals.css` animasyonu opacity-only yapıldı. Buton artık `position: fixed` ile gerçek viewport'ta kalıyor; canlıda `scrollY=0` ve `1200` için aynı konum, konsol hatası **0**. `TopBar` menüsü, oturum aksiyonları ve sticky davranışı değişmedi.
- v0.6.3 — `TopBar` yeni `foto` prop’unu alıyor; oturum açıkken `/profil` bağlantısı sabit `👤 Profil` yerine gerçek görünen adı ve hesaba ait profil fotoğrafını (yoksa başharfi) gösteriyor. Misafir butonları, kategori menüsü ve aktif bağlantı mantığı değişmedi.
- v0.6.2 — `TopBar.etkin()` artık `href.split('?')[0]` ile pathname karşılaştırıyor; `🎬 Videolar` bağlantısı `/oyun-arsivi?sort=newest` olsa bile doğru menü aktif kalıyor. Görünen etiketler ve diğer bağlantılar değişmedi.
- v0.6.1 — `AdminNav` 20 tek bağlantı yerine 6 grup gösteriyor: Panel, Onay, İçerik, YouTube, Takvim, Sistem. Rotalar ve `ADMIN_NAV` etiketleri korundu; yönetim sekmeleri kaydırmada sabit kalmaya devam ediyor.
- v0.2.1 — `TopBar` sürüm etiketi `package.json` kaynaklı `VERSION` sabitini gösteriyor; üst bar düzeni değişmedi.
- v0.1.0 — Aşama 2: klasör ve OKU.md oluşturuldu.
- v0.2.0 — Aşama 3: sürüm sabiti bağlantısı; referans paleti ve tek menü düzeni; `Sidebar.js` silindi.

## Son Değişiklik Tarihi
- 29.11.2026
