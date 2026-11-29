# OKU.md — lib\supabase

## Amaç
Supabase REST erişimi, Türkçe tablo eşlemesi ve yerel veri dönüşümü. service_role anahtarı yalnızca sunucuda kullanılır.

## İçindeki dosyalar
- `istemci.js` — `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` ile PostgREST çağrıları, okuma, upsert, silme, eşitleme ve bağlantı testi; harici paket yok.
- `donusum.js` — localStorage modeli ↔ Türkçe tablo satırları; `TABLO_ANAHTARLARI` birincil anahtar eşlemesini tutar.
- `yetki.js` — yazma isteklerinde hafif yönetim oturumu kontrolü; gerçek auth yerine geçmez.
- `api.js` — tarayıcıdan kendi route handler'larına erişim; anahtar içermez.

## Tablolar
`roller`, `videolar`, `seriler`, `oynatma_listeleri`, `yayin_takvimi`, `kullanicilar`, `guncelleme_notlari`, `bakim_ayarlari`, `aktiviteler`, `site_ayarlari` (10 tablo).

## Görevler
- `ayarlarDurumu()` anahtarların varlığını kontrol eder; eksikse hiçbir istek gönderilmez.
- `supabaseEsitle()` gelen kayıtları yazar, gelmeyen satırları siler; tabloyu yerel veriyle eşitler.
- `yereldenTablolara()` / `tablolaraYerel()` alan adlarını birebir çevirir; örnek veri üretmez ve yinelenen birincil anahtarları ilk kayıtla sınırlar.
- Kullanıcı şifresi `kullanicilar.sifre` alanında korunur; Supabase'den çekince yerel giriş bozulmaz.
- Oturum (`hyo_session_v1`) senkronize edilmez.

## Güncelleme Geçmişi
- v0.1.0 — Aşama 2: klasör ve OKU.md oluşturuldu.
- v0.2.0 — REST istemcisi, dönüşüm, yetki kontrolü ve tarayıcı API istemcisi eklendi; `oyunlar` → `videolar` düzeltildi ve `oynatma_listeleri` (seri / tür / genel grupları, `video_ids` dizisi) eklendi.

## Son Değişiklik Tarihi
- 27.11.2026
