# Yol Haritası

## Amaç

Referans siteyle aynı bilgi mimarisini koruyan, daha profesyonel bir Hayatımız Oyun platformu.

## Aşamalar

| Aşama | Konu | Durum |
|---|---|---|
| 1 | Plan, tasarım sistemi, wireframe, mimari | Tamamlandı |
| 2 | Frontend, UI, UX, responsive, animasyon | Tamamlandı |
| 3 | Yönetim paneli | Tamamlandı (v0.2.0) |
| 4 | Supabase | Kod/SQL hazır — gerçek anahtar ve SQL çalıştırması bekliyor |
| 5 | Authentication | Bekliyor |
| 6 | RAWG API | Bekliyor |
| 7 | YouTube API | Bekliyor |
| 8 | GitHub | Bekliyor |
| 9 | Vercel | Bekliyor |
| 10 | SEO, performans, test, yayın | Bekliyor |

## Sürüm Kuralı

`v0.0.0` ile başlanır. Her aşama bir üst semantic sürüme geçilir. Ara sürüm atlanmaz. Hedef `v5.0.0`.

## Korunan Rotalar

- `/oyun-arsivi`
- `/koleksiyonlar`
- `/yonetim/mevcut-oyunlar`
- `/yonetim/seriler`
- `/yonetim/oyun-ekle`
- `/yonetim/oyun-duzenle`

## Değişen Etiketler

- `Arşiv` → `Videolar`
- `Koleksiyonlar` → `Oynatma Listeleri`
- Yönetim paneli `Oyunlar` → `Videolar`

## Aşama 3 Çıktıları (v0.2.0)

- Gelişmiş yönetim video tablosu: arama, durum, sıralama, sayfalama, toplu işlem.
- Rol yönetimi, aktivite kaydı (`/yonetim/aktivite`), veri sağlığı ve JSON/CSV yedek.
- Referans site paleti, tipografisi, kart ölçüleri ve gradyanları eşitlendi; kategori menüsü tek üst barda, sol menü kaldırıldı.
- 25 rota HTTP 200, 28 statik sayfa, CSS sınıf kapsaması tamam; 3000 geliştirme sunucusu açık.
- Yönetim menüsünde `🎬 Videolar`dan sonra `🎬 Seriler` eklendi; `/yonetim/seriler` gerçek yerel videolarla seri oluşturma/sıralama ekranı.
