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
- v0.5.8 — `SonrakiBolumKuyrugu` eklendi; gerçek seri sırası, tamamlanan atlama ve kayıtlı saniyeden `?devam=1` ile aynı iframe'de devam. `aynıOynatıcıdaAç` yeni video için iframe durumunu sıfırlar.
- v0.2.9 — `?theater=1`, `?speed=1.25`, `?subtitle=tr` parametreleri tiyatro düzeni, gerçek hız ve altyazı tercihi olarak iframe'e uygulanıyor. `⏭️ Sonraki:` ve bölüm satırları `aynıOynatıcıdaAç()` ile aynı iframe'de kalıyor; tercihler URL'de korunuyor.
- v0.2.2 — Oyun grupları ve bölüm sırası `sezonluSeriler()` ile aynı kuralı kullanıyor: videodan türetilen oyun numarası, sonra ilk yayın tarihi. Gömülü oynatıcı ve `router.replace` akışı değişmedi.
- v0.1.0 — Aşama 2: klasör ve OKU.md oluşturuldu.

## Son Değişiklik Tarihi
- 29.11.2026