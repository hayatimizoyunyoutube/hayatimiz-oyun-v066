'use client';

// Tek oynatma listesi kartı. Gerçek liste kayıtları sitedeki oynatıcıda açılır;
// YouTube bağlantısı ikincil olarak korunur. Kapak sunucuda doğrulanmış gerçek
// YouTube görselidir; sahte/demo kapak üretilmez.

import { useEffect, useState } from 'react';
import Link from 'next/link';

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
}) {
  const bölüm = videolar.reduce((toplam, video) => toplam + Number(video.episodes || 0), 0);
  const sayı = Number(videoSayisi ?? videoIds.length ?? videolar.length);
  const [kapakGörsel, setKapakGörsel] = useState(kapak);
  useEffect(() => { setKapakGörsel(kapak); }, [kapak]);
  const ilkVideo = videolar.find((video) => video?.id) || null;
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
      <h3>📺 {ad}</h3>
      <p>{sayı} video • {bölüm} bölüm{seri ? ' • 🎬 Seri listesi' : ''}</p>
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
