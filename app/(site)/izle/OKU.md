# OKU.md — app\(site)\izle

## Amaç
Site içi oynatma ekranı.

## İçindeki dosyalar
Bu klasördeki dosyalar, ilgili klasörün görevini destekleyen tam kaynak dosyalarıdır.

## Görevler
- Klasör sorumluluğundaki kodu barındırır.
- Ortak stilleri ve bileşenleri kullanır.
- Değişiklikler MASTER OKU.md ve PROJE-MANIFESTO.md'ye işlenir.

## Güncelleme Geçmişi
- v0.7.8 — Kullanıcı mini/PiP oynatıcıyı beğenmediği için `🪟 Mini (PiP)` butonu, scroll ile otomatik mini mod, `.playerSentinel` / `.playerYerTutucu` öğeleri ve iframe `picture-in-picture` izni kaldırıldı. Oynatıcı artık her zaman normal akışında; canlıda iframe **1**, mini sınıf **false**, panel `position: static`, `scrollY=1091` sonrasında da mini **false**, konsol hatası **0**. Hız/altyazı, `?liste=`, `?devam=1`, aynı iframe ve gerçek bitiş özeti kodu korundu.
- v0.7.7 (mini/PiP `v0.7.8`'de kaldırıldı) — `🪟 Mini (PiP)` butonu ve scroll tabanlı mini oynatıcı eklendi; gerçek iframe DOM'dan çıkarılmadan `position: fixed` kutuya taşınıyor, iframe sayısı **1** kalıyor. Gerçek `infoDelivery.currentTime` ilerlemesi ve oynatıcı `1→0` durum geçişiyle izleme özeti açılıyor; konum kaydı Supabase ile `tarih` bazlı birleştiriliyor. Jenerik/bitiş atla butonları yalnızca bu videonun gerçek zaman damgalı notları varsa görünüyor; şu anda veri yok. `?liste=`, `?devam=1`, tiyatro/hız/altyazı ve aynı iframe akışı korundu.
- v0.7.2 — `?liste=<oynatmaListesiId>&id=<videoId>` ile liste kartından gelen kullanıcı, o listenin gerçek video sırasını kuyruk ve bölüm listesi olarak görüyor. Seri parametresi olmadan da liste kaydı çözülüyor; tiyatro/hız/altyazı ve `?devam=1` tercihleri aynen korunuyor. Canlıda 1 videolu ve 5 videolu listelerle oynatma doğrulandı, konsol hatası **0**.
- v0.5.8 — `SonrakiBolumKuyrugu` eklendi; gerçek seri sırası, tamamlanan atlama ve kayıtlı saniyeden `?devam=1` ile aynı iframe'de devam. `aynıOynatıcıdaAç` yeni video için iframe durumunu sıfırlar.
- v0.2.9 — `?theater=1`, `?speed=1.25`, `?subtitle=tr` parametreleri tiyatro düzeni, gerçek hız ve altyazı tercihi olarak iframe'e uygulanıyor. `⏭️ Sonraki:` ve bölüm satırları `aynıOynatıcıdaAç()` ile aynı iframe'de kalıyor; tercihler URL'de korunuyor.
- v0.2.2 — Oyun grupları ve bölüm sırası `sezonluSeriler()` ile aynı kuralı kullanıyor: videodan türetilen oyun numarası, sonra ilk yayın tarihi. Gömülü oynatıcı ve `router.replace` akışı değişmedi.
- v0.1.0 — Aşama 2: klasör ve OKU.md oluşturuldu.

## Son Değişiklik Tarihi
- 29.11.2026