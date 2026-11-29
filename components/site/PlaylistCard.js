'use client';

// Tek oynatma listesi kartı. Gerçek liste kayıtları sitedeki oynatıcıda açılır;
// YouTube bağlantısı ikincil olarak korunur. Kapak sunucuda doğrulanmış gerçek
// YouTube görselidir; sahte/demo kapak üretilmez. Hover önizlemesi aynı
// doğrulanmış görseli kullanır, toplam süre gerçek YouTube sürelerinden gelir.

import { useEffect, useState } from 'react';
import Link from 'next/link';

function sureEtiketi(saniye) {
  const toplam = Math.max(0, Math.floor(Number(saniye) || 0));
  const saat = Math.floor(toplam / 3600);
  const dakika = Math.floor((toplam % 3600) / 60);
  return saat ? `${saat} sa ${dakika} dk` : `${dakika} dk`;
}

export default function PlaylistCard({
  ad,
  videolar = [],
  param = 'series',
  id = '',
  videoIds = [],
  kapak = '',
  youtubeUrl = '',
  videoSayisi,
  seri = false,
  seriAdı = '',
  sureler = {},
}) {
  const bölüm = videolar.reduce((toplam, video) => toplam + Number(video.episodes || 0), 0);
  const sayı = Number(videoSayisi ?? videoIds.length ?? videolar.length);
  const [kapakGörsel, setKapakGörsel] = useState(kapak);
  const [önizleme, setÖnizleme] = useState(false);
  useEffect(() => { setKapakGörsel(kapak); }, [kapak]);
  useEffect(() => { setÖnizleme(false); }, [kapak]);
  const ilkVideo = videolar.find((video) => video?.id) || null;
  const süresiBilen = videolar.filter((video) => Number(sureler[String(video.youtubeId || video.id)] || 0) > 0);
  const toplamSaniye = süresiBilen.reduce((toplam, video) => toplam + Number(sureler[String(video.youtubeId || video.id)] || 0), 0);
  // Liste kaydı varsa oynatma site içinde, gerçek liste sırasıyla yapılır.
  const yerelHedef = ilkVideo
    ? (id
      ? `/izle?liste=${encodeURIComponent(id)}&id=${encodeURIComponent(ilkVideo.id)}`
      : `/izle?id=${encodeURIComponent(ilkVideo.id)}`)
    : '';
  const harici = !yerelHedef && Boolean(youtubeUrl);
  const hedef = yerelHedef
    || (youtubeUrl || `/oyun-arsivi?${param}=${encodeURIComponent(seriAdı || ad)}`);
  return (
    <article className="playlistCard">
      <div
        className="playlistKapakKutu"
        onMouseEnter={() => setÖnizleme(Boolean(kapakGörsel))}
        onMouseLeave={() => setÖnizleme(false)}
      >
        {kapakGörsel
          ? <img
              className="playlistKapak"
              src={kapakGörsel}
              alt={`${ad} liste kapak görseli`}
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setKapakGörsel('')}
            />
          : <span className="playlistKapak playlistKapakYok">📺</span>}
        {önizleme && kapakGörsel
          ? <img className="playlistOnizleme" src={kapakGörsel} alt="" aria-hidden="true" />
          : null}
      </div>
      <h3>📺 {ad}</h3>
      <p>{sayı} video • {bölüm} bölüm{seri ? ' • 🎬 Seri listesi' : ''}</p>
      {süresiBilen.length ? (
        <p className="listeSure">⏱️ Toplam süre: {sureEtiketi(toplamSaniye)} <small>({süresiBilen.length}/{videolar.length} video)</small></p>
      ) : null}
      <div className="tags">{videolar.slice(0, 4).map((video) => <span key={video.id}>{video.title}</span>)}</div>
      <div className="actions">
        <Link
          className="miniBtn primary"
          href={hedef}
          target={harici ? '_blank' : undefined}
          rel={harici ? 'noreferrer' : undefined}
        >
          {yerelHedef ? '▶️ Sitede İzle' : (harici ? 'YouTube Listesi' : 'Listeyi Aç')}
        </Link>
        {yerelHedef && youtubeUrl ? <a className="miniBtn secondary" href={youtubeUrl} target="_blank" rel="noreferrer">📺 YouTube'da Aç</a> : null}
      </div>
    </article>
  );
}
