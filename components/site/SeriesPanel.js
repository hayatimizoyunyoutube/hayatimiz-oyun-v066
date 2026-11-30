'use client';

// Premium seri kartı. Kapak/banner, ilerleme yüzdesi, sıradaki bölüm ve seri içi oyun listesi gerçek veriden gelir.
// Sezonlar kapalı başlar; yalnızca kullanıcı açtığı sezonun satırları görünür.
// “Sezon sırası” ve “Bölüm sırası” ayrı kontrollerdir; ikisi de yalnızca kart içi görünümü etkiler.

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { bölümleriSırala, sezonlarıSırala, seriKapakAdaylari, videoKapağı } from '@/lib/youtubeListeler';

const DURUM_SINIFI = {
  'Devam Eden': 'active',
  'Tamamlanan': 'done',
  'Yakında': 'upcoming',
  'Diğer': 'other',
};

export default function SeriesPanel({ ad, videolar, sezonlar = [], durum = 'Diğer', admin = false }) {
  const diziSezonlu = Array.isArray(sezonlar) && sezonlar.length > 0;
  const toplam = videolar.reduce((son, video) => son + Number(video.episodes || 0), 0);
  const izlenen = videolar.reduce((son, video) => son + Number(video.watched || 0), 0);
  const yüzde = toplam ? Math.max(0, Math.min(100, Math.round((izlenen / toplam) * 100))) : 0;
  // Büyük kapak gerçek YouTube görselinden üretilir. Yüksek çözünürlük
  // bulunamazsa sıradaki adaya geçilir; hepsi başarısızsa yalnızca rozet kalır.
  const kapakAdaylari = useMemo(() => seriKapakAdaylari(videolar), [videolar]);
  const [kapakIndis, setKapakIndis] = useState(0);
  useEffect(() => { setKapakIndis(0); }, [ad]);
  const kapak = kapakAdaylari[kapakIndis] || '';
  function kapakHatasi() {
    setKapakIndis((önceki) => Math.min(önceki + 1, kapakAdaylari.length));
  }
  // YouTube bazı videolarda maxresdefault/sddefault için HTTP 404 döndürür ama
  // gövdedeki 120x90 placeholder JPEG yüzünden tarayıcı `load` üretir. Olaylara
  // güvenmek yerine adayları gerçekten yükleyip ölçüyoruz; özel kapak korunur.
  useEffect(() => {
    if (!kapakAdaylari.length) {
      setKapakIndis(0);
      return undefined;
    }
    let iptal = false;
    (async () => {
      for (let indis = 0; indis < kapakAdaylari.length; indis += 1) {
        const aday = kapakAdaylari[indis];
        const yuklendi = await new Promise((coz) => {
          const img = new Image();
          img.onload = () => coz(/^https?:\/\/i\.ytimg\.com\//i.test(aday)
            ? img.naturalWidth >= 200
            : img.naturalWidth > 0);
          img.onerror = () => coz(false);
          img.src = aday;
        });
        if (iptal) return;
        if (yuklendi) {
          setKapakIndis(indis);
          return;
        }
      }
      if (!iptal) setKapakIndis(kapakAdaylari.length);
    })();
    return () => { iptal = true; };
  }, [kapakAdaylari]);
  const sıradaki = videolar.find((video) => Number(video.watched || 0) < Number(video.episodes || 0));
  const sıradakiEtiket = sıradaki
    ? `${sıradaki.title} • ${Number(sıradaki.watched || 0) + 1}. bölüm`
    : (toplam ? 'Seri tamamlandı' : 'Bölüm bekliyor');
  const sınıf = DURUM_SINIFI[durum] || 'other';
  const [acikSezonlar, setAcikSezonlar] = useState([]);
  const [sezonSırası, setSezonSırası] = useState('oyun');
  const [bolumSırası, setBolumSırası] = useState('kayıt');
  // Sezon sırası ve sezon içi bölüm sırası ayrı tercihlerdir. İkisi de yalnızca
  // kart içi görüntülemeyi değiştirir; açık sezonlar ve kalıcı kayıt korunur.
  const sıralıSezonlar = useMemo(
    () => sezonlarıSırala(sezonlar, sezonSırası)
      .map((sezon) => ({ ...sezon, videolar: bölümleriSırala(sezon.videolar, bolumSırası) })),
    [sezonlar, sezonSırası, bolumSırası],
  );
  const sezonAnahtarı = (sezon) => String(sezon.ad);
  const tümüAçık = diziSezonlu && acikSezonlar.length === sıralıSezonlar.length;
  function sezonuDeğiştir(anahtar) {
    setAcikSezonlar((önceki) => (önceki.includes(anahtar) ? önceki.filter((x) => x !== anahtar) : [...önceki, anahtar]));
  }
  // Sıralama ve toplu açma kontrolleri kart başlığında, ilk bakışta görünür.
  const sezonKontrolleri = diziSezonlu ? (
    <div className="seasonSortRow">
      <button
        className="seasonToggleAll"
        type="button"
        onClick={() => setAcikSezonlar(tümüAçık ? [] : sıralıSezonlar.map(sezonAnahtarı))}
        aria-expanded={tümüAçık}
      >
        {tümüAçık ? '▴ Tüm sezonları kapat' : '▾ Tüm sezonları aç'}
      </button>
      <label className="seasonSortLabel">
        Sezon sırası
        <select
          className="seasonSortSelect"
          name="sezon-siralama"
          aria-label={`${ad} sezon sıralaması`}
          value={sezonSırası}
          onChange={(olay) => setSezonSırası(olay.target.value)}
        >
          <option value="oyun">🎮 Oyun sırası</option>
          <option value="tarih">📅 Çıkış tarihi</option>
          <option value="az">🔤 A-Z</option>
        </select>
      </label>
      <label className="seasonSortLabel">
        Bölüm sırası
        <select
          className="seasonSortSelect"
          name="bolum-siralama"
          aria-label={`${ad} bölüm sıralaması`}
          value={bolumSırası}
          onChange={(olay) => setBolumSırası(olay.target.value)}
        >
          <option value="kayıt">🎬 Kayıt sırası</option>
          <option value="tarih">📅 Çıkış tarihi</option>
          <option value="az">🔤 A-Z</option>
        </select>
      </label>
    </div>
  ) : null;
  const seriHref = admin ? `/yonetim/seriler?seri=${encodeURIComponent(ad)}` : `/izle?series=${encodeURIComponent(ad)}&sort=az`;
  const satır = (video, sıra) => {
    const bölüm = Number(video.episodes || 0);
    const izlendi = Number(video.watched || 0);
    return (
      <Link key={video.id} className="seriesGameLine premiumLine" href={`/oyun-detay?id=${encodeURIComponent(video.id)}`}>
        <b>{sıra + 1}</b>
        {videoKapağı(video) ? <img src={videoKapağı(video)} alt={video.title} loading="lazy" referrerPolicy="no-referrer" /> : <span className="coverFallback">🎬</span>}
        <span>🎮 {video.title}</span>
        <small>{izlendi}/{bölüm} bölüm</small>
      </Link>
    );
  };

  return (
    <article className={`seriesPanel proSeriesPanel premiumSeriesCard ${sınıf}`}>
      <div className="premiumSeriesShade" />
      <div className="premiumSeriesBanner">
        {kapak
          ? <img
              src={kapak}
              alt={`${ad} seri kapak görseli`}
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={kapakHatasi}
            />
          : <span className="premiumBannerFallback">🎬 SERİ KAPAĞI</span>}
        <span className="premiumBannerLabel">🎞️ GERÇEK YOUTUBE KAPAĞI</span>
      </div>
      <div className="seriesCoverLine premiumSeriesHead">
        <span className="premiumCover">
          {kapak ? <img src={kapak} alt={ad} loading="lazy" referrerPolicy="no-referrer" /> : <span className="coverFallback">🎬</span>}
        </span>
        <div>
          <span className={`pill ${sınıf}`}>📌 {durum}</span>
          <h3><Link href={seriHref} title={admin ? 'Seriyi yönetim panelinde aç' : 'Seriyi izle'}>🎬 {ad}</Link></h3>
          <p>{diziSezonlu ? `🎞️ ${sezonlar.length} sezon` : `🎮 ${videolar.length} oyun`} • 🎬 {videolar.length} video • ▶️ {toplam} bölüm • 📊 %{yüzde} takip</p>
          {sezonKontrolleri}
          <strong className="nextEpisodeBadge">⏭️ {sıradakiEtiket}</strong>
        </div>
      </div>
      <div className="progressMini">
        <i><span style={{ width: `${yüzde}%` }} /></i>
        <small>✅ {izlenen}/{toplam} bölüm izlendi</small>
      </div>
      <div className="seriesGameList premiumSeriesList">
        {diziSezonlu ? (
          <>
            {sıralıSezonlar.map((sezon, indis) => {
              const anahtar = sezonAnahtarı(sezon);
              const açık = acikSezonlar.includes(anahtar);
              return (
                <section className={`seasonBlock${açık ? ' acik' : ''}`} key={anahtar}>
                  <button
                    className="seasonTitle"
                    type="button"
                    aria-expanded={açık}
                    aria-controls={`sezon-${encodeURIComponent(anahtar)}`}
                    onClick={() => sezonuDeğiştir(anahtar)}
                  >
                    <b>🎞️ {sezon.no}. Sezon · {sezon.ad}</b>
                    <small>{sezon.videolar.length} video <span className="seasonChevron">{açık ? '▴' : '▾'}</span></small>
                  </button>
                  <div className="seasonRows" id={`sezon-${encodeURIComponent(anahtar)}`} hidden={!açık}>
                    {sezon.videolar.slice(0, 5).map(satır)}
                  </div>
                </section>
              );
            })}
          </>
        ) : videolar.slice(0, 5).map(satır)}
        {!videolar.length ? <span className="muted">Bu seride oyun yok.</span> : null}
      </div>
      <div className="seriesActions">
        <Link className="miniBtn primary" href={`/izle?series=${encodeURIComponent(ad)}&sort=az`}>▶️ Tüm Seriyi İzle</Link>
        <Link className="miniBtn secondary" href={`/oyun-arsivi?series=${encodeURIComponent(ad)}&sort=az`}>🎮 Oyunları Aç</Link>
        {admin ? <Link className="miniBtn" href={`/yonetim/seriler?seri=${encodeURIComponent(ad)}`}>🛠️ Seriyi Düzenle</Link> : null}
      </div>
    </article>
  );
}
