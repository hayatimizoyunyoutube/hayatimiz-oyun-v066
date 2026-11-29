# OKU.md — scripts

## Amaç
Sürüm numarasını tek kaynaktan artıran yerel yardımcı komutlar. Deploy, commit veya push yapılmaz.

## İçindeki dosyalar
- `surum.mjs` — saf `surumArtir()` kuralı; `vA.B.C` biçimini doğrular ve bir sonraki sürümü üretir.
- `surum-artir.mjs` — `package.json` içindeki `version` alanını kurala göre bir artırır.
- `surum-test.mjs` — 9'a kadar sayma, ortadaki ve en soldeki basamağa geçiş ile tek kaynak bağlantısını doğrular.

## Sürüm kuralı
`vA.B.C` için önce **C** (en sağ) `0 → 9` arası birer artar. `v0.2.9` sonrası **B** (ortadaki) bir artar ve C sıfırlanır: `v0.3.0`. `v0.9.9` sonrası **A** (en soldaki) bir artar, B ve C sıfırlanır: `v1.0.0`.

## Komutlar
- `npm run surum:artir` — kabul edilen her değişiklikten sonra bir kez çalıştırılır.
- `npm run test:surum` — kuralı ve `lib/constants.js` bağlantısını sınar.

## Görevler
- Sürüm yalnızca `package.json` içinde tutulur; `lib/constants.js` ve `app/layout.js` oradan beslenir.
- Geçmiş sürüm etiketleri changelog ve OKU dosyalarında korunur; yeni sürüm yeni kayıt olarak eklenir.

## Güncelleme Geçmişi
- v0.2.1 — `surum:artir` / `test:surum` komutları eklendi; sürüm `package.json` tek kaynağına bağlandı.

## Son Değişiklik Tarihi
- 28.11.2026
