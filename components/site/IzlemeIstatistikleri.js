'use client';

// Kişisel izleme istatistikleri: yalnızca arşivdeki gerçek kayıtlar, notlar,
// favoriler, liste ve son konumlardan türetilir. Hiçbir anahtara yazmaz.

import SectionHead from '@/components/ui/SectionHead';
import Progress from '@/components/ui/Progress';
import { tarih } from '@/lib/utils';

function süreEtiketi(saniye) {
  const toplam = Math.max(0, Math.floor(Number(saniye) || 0));
  const saat = Math.floor(toplam / 3600);
  const dakika = Math.floor((toplam % 3600) / 60);
  const parçalar = [saat ? `${saat} sa` : '', dakika ? `${dakika} dk` : ''].filter(Boolean);
  return parçalar.length ? parçalar.join(' ') : `${toplam} sn`;
}

function tamamlandı(video) {
  const toplam = Number(video?.episodes || 0);
  return toplam > 0 && Number(video?.watched || 0) >= toplam;
}

export default function IzlemeIstatistikleri({ videolar = [], notlar = [], favoriler = [], izlemeListesi = [], konumlar = {} }) {
  const kaynak = Array.isArray(videolar) ? videolar : [];
  const konumKayıtları = kaynak.filter((video) => Number(konumlar?.[video.id]?.saniye || 0) > 0);
  const toplamSaniye = konumKayıtları.reduce((toplam, video) => toplam + Math.floor(Number(konumlar[video.id].saniye) || 0), 0);
  const gerçekNotlar = (Array.isArray(notlar) ? notlar : []).filter((not) => kaynak.some((video) => video.id === not?.videoId));
  const bölümToplamı = kaynak.reduce((toplam, video) => toplam + Math.max(0, Number(video.episodes) || 0), 0);
  const izlenenToplam = kaynak.reduce((toplam, video) => toplam + Math.max(0, Math.min(Number(video.watched) || 0, Number(video.episodes) || 0)), 0);
  const tamamlanan = kaynak.filter(tamamlandı).length;
  const devamEden = kaynak.filter((video) => Number(video.watched) > 0 && !tamamlandı(video)).length;
  const notSayıları = gerçekNotlar.reduce((harita, not) => {
    harita.set(not.videoId, (harita.get(not.videoId) || 0) + 1);
    return harita;
  }, new Map());
  const enÇokNot = [...notSayıları.entries()]
    .map(([kimlik, adet]) => ({ video: kaynak.find((video) => video.id === kimlik), adet }))
    .filter((kayıt) => kayıt.video)
    .sort((a, b) => b.adet - a.adet || String(a.video.title).localeCompare(String(b.video.title), 'tr'))[0] || null;
  const sonTarihler = [
    ...konumKayıtları.map((video) => String(konumlar[video.id].tarih || '').slice(0, 10)),
    ...gerçekNotlar.map((not) => String(not.tarih || '').slice(0, 10)),
  ].filter(Boolean).sort();
  const sonKayıt = sonTarihler[sonTarihler.length - 1] || '';

  const hücreler = [
    { etiket: '⏱️ Kayıtlı izleme süresi', değer: süreEtiketi(toplamSaniye) },
    { etiket: '🎬 Konum kaydı olan video', değer: konumKayıtları.length },
    { etiket: '✅ Tamamlanan video', değer: tamamlanan },
    { etiket: '▶️ Devam eden video', değer: devamEden },
    { etiket: '🕒 Gerçek zamanlı not', değer: gerçekNotlar.length },
    { etiket: '💚 Favorilerim', değer: (Array.isArray(favoriler) ? favoriler : []).filter((kimlik) => kaynak.some((video) => video.id === kimlik)).length },
    { etiket: '📌 İzleme listem', değer: (Array.isArray(izlemeListesi) ? izlemeListesi : []).filter((kimlik) => kaynak.some((video) => video.id === kimlik)).length },
  ];

  return (
    <section className="panel istatistikPaneli" aria-label="Kişisel izleme istatistikleri">
      <SectionHead title="📊 Kişisel İzleme İstatistikleri" text="Sayılar arşivdeki gerçek kayıtlardan üretilir; örnek ilerleme veya varsayılan süre eklenmez.">
        <span className="badge">{konumKayıtları.length} konum kaydı</span>
      </SectionHead>
      <div className="istatistikIzgara">
        {hücreler.map((hücre) => (
          <div className="istatistikHucre" key={hücre.etiket}>
            <small>{hücre.etiket}</small>
            <b>{hücre.değer}</b>
          </div>
        ))}
      </div>
      <div className="istatistikAlt">
        <p className="fieldNote">
          {enÇokNot ? `🕒 En çok not alınan video: ${enÇokNot.video.title} (${enÇokNot.adet} not).` : '🕒 Henüz gerçek nota bağlı video yok.'}
          {sonKayıt ? ` • 🗓️ Son kayıt: ${tarih(sonKayıt)}.` : ''}
        </p>
        <div className="istatistikIlerleme">
          <b>▶️ Arşiv bölüm ilerlemesi: {izlenenToplam}/{bölümToplamı}</b>
          {bölümToplamı > 0
            ? <Progress izlenen={izlenenToplam} toplam={bölümToplamı} gösterEtiket={false} />
            : <small className="muted">Bölüm sayısı eklenmiş gerçek video yok.</small>}
        </div>
      </div>
    </section>
  );
}
