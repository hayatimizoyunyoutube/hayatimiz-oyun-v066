// "İçerikleri Sıfırla ve YouTube'dan Yeniden Getir" işlemi.
// Yönetim oturumu ister. Supabase'deki videolar, seriler ve oynatma listeleri boşaltılır;
// ardından kanalın TÜM yüklemeleri (normal video + tamamlanmış canlı yayın) yeniden yazılır.
// Silmeden önce mevcut kayıtlar belleğe alınır; yazma hata verirse geri yükleme denenir.
// YouTube API anahtarı sunucuda kalır; istemciye veya yanıta gönderilmez.

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

import { kanalListeleriniÇek, kanalYüklemeleriniÇek, videoKaydıÜret } from '@/lib/youtubeIceAktarma';
import { ayarlarDurumu, supabaseOku, supabaseSil, supabaseYaz } from '@/lib/supabase/istemci';
import { TABLO_ANAHTARLARI, yereldenTablolara } from '@/lib/supabase/donusum';
import { yazmaYetkili } from '@/lib/supabase/yetki';

function metin(deger) {
  return String(deger ?? '').trim();
}

// Eski kayıttaki kullanıcı emeğini (elle seri, izlenme, RAWG/Steam bilgisi) korur.
// Yeniden gelen başlık, açıklama, kapak ve yayın tarihi her zaman YouTube'dan alınır.
function eskiBilgileriUygula(kayit, eski) {
  if (!eski) return kayit;
  const birleşik = {
    ...kayit,
    status: metin(eski.durum) || kayit.status,
    genre: metin(eski.tur),
    platforms: metin(eski.platformlar),
    releaseDate: metin(eski.cikis_tarihi),
    episodes: Number(eski.bolum_sayisi || kayit.episodes || 1) || 1,
    watched: Number(eski.izlenen_bolum || 0),
    playlistUrl: metin(eski.playlist_url),
    canliYayin: Boolean(eski.canli_yayin || kayit.canliYayin),
    rawgId: metin(eski.rawg_id),
    rawgSlug: metin(eski.rawg_slug),
    steamAppId: metin(eski.steam_app_id),
    score: metin(eski.puan),
    metaSource: metin(eski.meta_kaynagi),
    story: metin(eski.hikaye),
    characters: metin(eski.karakter_mekan),
    tags: metin(eski.etiketler),
  };
  return seriBilgileriUygula(birleşik, eski);
}

// Arşivdeki seri/sezon kararı (elle veya otomatik) korunur; yeniden getirme
// yalnızca video bilgilerini tazeler, mevcut gruplamayı dağıtmaz.
function seriBilgileriUygula(kayit, eski) {
  if (!eski) return kayit;
  const eskiSeri = metin(eski.seri_adi);
  if (!eskiSeri) return kayit;
  return {
    ...kayit,
    seriesName: eskiSeri,
    sezonAdı: metin(eski.sezon_adi) || kayit.sezonAdı,
    sezonNo: Math.max(0, Number(eski.sezon_no || 0)),
    seriElle: Boolean(eski.seri_elle),
  };
}

async function kanalÖnizlemesi(request) {
  const anahtar = process.env.YOUTUBE_API_KEY;
  if (!anahtar) throw new Error('YouTube API anahtarı tanımlı değil.');
  const { kanalId, videolar } = await kanalYüklemeleriniÇek(anahtar, {
    kanal: new URL(request.url).searchParams.get('kanal') || '',
    limit: Infinity,
  });
  return { anahtar, kanalId, videolar };
}

export async function GET(request) {
  if (!yazmaYetkili(request)) {
    return Response.json({ ok: false, mesaj: 'Bu işlem yönetim oturumu gerektirir.' }, { status: 403 });
  }
  if (!ayarlarDurumu().hazir) {
    return Response.json({ ok: false, mesaj: 'Supabase ayarları eksik.' }, { status: 503 });
  }
  try {
    const { kanalId, videolar } = await kanalÖnizlemesi(request);
    const [mevcutVideolar, mevcutSeriler, mevcutListeler] = await Promise.all([
      supabaseOku('videolar', { kolonlar: 'id' }),
      supabaseOku('seriler', { kolonlar: 'id' }),
      supabaseOku('oynatma_listeleri', { kolonlar: 'id' }),
    ]);
    return Response.json({
      ok: true,
      mesaj: `Kanalda ${videolar.length} video bulundu; arşivde ${mevcutVideolar.length} video var.`,
      kanalId,
      kanalVideo: videolar.length,
      mevcutVideo: mevcutVideolar.length,
      mevcutSeri: mevcutSeriler.length,
      mevcutListe: mevcutListeler.length,
    });
  } catch (hata) {
    return Response.json({ ok: false, mesaj: hata.message || 'YouTube önizlemesi alınamadı.' }, { status: 502 });
  }
}

export async function POST(request) {
  if (!yazmaYetkili(request)) {
    return Response.json({ ok: false, mesaj: 'Bu işlem yönetim oturumu gerektirir.' }, { status: 403 });
  }
  if (!ayarlarDurumu().hazir) {
    return Response.json({ ok: false, mesaj: 'Supabase ayarları eksik.' }, { status: 503 });
  }

  let eskiVideolar = [];
  let eskiSeriler = [];
  let eskiListeler = [];
  let silmeBaşladı = false;
  // Opsiyonel: yedek dosyasından gelen seri kararlarını (youtube_id → seri) taşımak için.
  let yedekSatırlar = [];
  try {
    const gövde = await request.json().catch(() => null);
    if (Array.isArray(gövde?.yedek)) yedekSatırlar = gövde.yedek;
  } catch {
    yedekSatırlar = [];
  }

  try {
    // 1) Önce kanalın tamamı çekilir. Hiç video gelmezse silme yapılmaz.
    const { anahtar, kanalId, videolar } = await kanalÖnizlemesi(request);
    if (videolar.length === 0) {
      return Response.json({ ok: false, mesaj: 'Kanalda video bulunamadı; hiçbir kayıt silinmedi.' }, { status: 502 });
    }

    // 2) Mevcut kayıtlar yedek olarak belleğe alınır (geri yükleme için).
    [eskiVideolar, eskiSeriler, eskiListeler] = await Promise.all([
      supabaseOku('videolar', { kolonlar: '*' }),
      supabaseOku('seriler', { kolonlar: '*' }),
      supabaseOku('oynatma_listeleri', { kolonlar: '*' }),
    ]);
    const eskiYoutubeHaritası = new Map();
    eskiVideolar.forEach((satir) => {
      const yt = metin(satir.youtube_id);
      if (yt) eskiYoutubeHaritası.set(yt, satir);
    });
    // Yedekten gelen seri kararları, veritabanındaki mevcut karardan önce gelir.
    const yedekHaritası = new Map();
    yedekSatırlar.forEach((satir) => {
      const yt = metin(satir.youtube_id || satir.youtubeId);
      if (!yt) return;
      yedekHaritası.set(yt, {
        seri_adi: satir.seri_adi ?? satir.seriesName,
        sezon_adi: satir.sezon_adi ?? satir.sezonAdı,
        sezon_no: satir.sezon_no ?? satir.sezonNo,
        seri_elle: satir.seri_elle ?? satir.seriElle,
      });
    });

    // 3) Yeni kayıtlar üretilir; eski kullanıcı bilgileri youtube_id üzerinden taşınır.
    const yeniYerel = videolar.map((video) => {
      const temel = eskiBilgileriUygula(videoKaydıÜret(video), eskiYoutubeHaritası.get(video.videoId));
      return seriBilgileriUygula(temel, yedekHaritası.get(video.videoId));
    });
    const tablolar = yereldenTablolara({ videolar: yeniYerel });
    // Gerçek YouTube oynatma listeleri video kimliklerinden bağımsızdır; varsa aynen geri yazılır.
    // Arşivde liste yoksa (ör. tam boşaltma sonrası) kanalın gerçek listeleri YouTube'dan çekilir.
    let yeniListeler = eskiListeler;
    if (!yeniListeler.length) {
      const gerçekListeler = await kanalListeleriniÇek(anahtar, kanalId).catch(() => []);
      const listeliTablolar = yereldenTablolara({ videolar: yeniYerel, oynatmaListeleri: gerçekListeler });
      yeniListeler = listeliTablolar.oynatma_listeleri;
    }

    // 4) Eski içerik silinir.
    silmeBaşladı = true;
    const silinenVideolar = await supabaseSil('videolar', TABLO_ANAHTARLARI.videolar, eskiVideolar.map((s) => s.id));
    const silinenSeriler = await supabaseSil('seriler', TABLO_ANAHTARLARI.seriler, eskiSeriler.map((s) => s.id));
    const silinenListeler = await supabaseSil('oynatma_listeleri', TABLO_ANAHTARLARI.oynatma_listeleri, eskiListeler.map((s) => s.id));

    // 5) YouTube'dan gelen içerik yeniden yazılır.
    const eklenen = await supabaseYaz('videolar', tablolar.videolar, TABLO_ANAHTARLARI.videolar);
    const yazılanSeri = await supabaseYaz('seriler', tablolar.seriler, TABLO_ANAHTARLARI.seriler);
    const yazılanListe = await supabaseYaz('oynatma_listeleri', yeniListeler, TABLO_ANAHTARLARI.oynatma_listeleri);

    return Response.json({
      ok: true,
      mesaj: `${silinenVideolar} eski video silindi; YouTube'dan ${eklenen} video yeniden eklendi (${yazılanSeri} seri, ${yazılanListe} liste).`,
      kanalId,
      silinen: { videolar: silinenVideolar, seriler: silinenSeriler, listeler: silinenListeler },
      eklenen,
      seri: yazılanSeri,
      liste: yazılanListe,
      kanalVideo: videolar.length,
    });
  } catch (hata) {
    // 6) Yazma sırasında hata olursa eski kayıtlar geri yüklenir.
    let geriYuklendi = false;
    if (silmeBaşladı) {
      try {
        await supabaseYaz('videolar', eskiVideolar, TABLO_ANAHTARLARI.videolar);
        await supabaseYaz('seriler', eskiSeriler, TABLO_ANAHTARLARI.seriler);
        await supabaseYaz('oynatma_listeleri', eskiListeler, TABLO_ANAHTARLARI.oynatma_listeleri);
        geriYuklendi = true;
      } catch {
        geriYuklendi = false;
      }
    }
    return Response.json({
      ok: false,
      mesaj: `${hata.message || 'Yenileme başarısız.'}${silmeBaşladı ? (geriYuklendi ? ' Eski kayıtlar geri yüklendi.' : ' Geri yükleme de başarısız oldu; yedek dosyasından dönmek gerekebilir.') : ' Hiçbir kayıt silinmedi.'}`,
      geriYuklendi,
    }, { status: 500 });
  }
}
