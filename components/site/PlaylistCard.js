// Tek oynatma listesi kartı. Gerçek YouTube listesi bağlantısı varsa kanal listesine,
// yoksa yerel seri/tür filtresine gider.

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
  const hedef = youtubeUrl
    ? youtubeUrl
    : `/oyun-arsivi?${param}=${encodeURIComponent(seriAdı || ad)}`;
  const gerçek = Boolean(youtubeUrl);
  const bağlantı = gerçek
    ? { href: hedef, target: '_blank', rel: 'noreferrer' }
    : { href: hedef };
  return (
    <article className="playlistCard">
      {kapak ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="playlistKapak" src={kapak} alt="" loading="lazy" referrerPolicy="no-referrer" />
      ) : <span className="playlistKapak playlistKapakYok">📺</span>}
      <h3>📺 {ad}</h3>
      <p>{sayı} video • {bölüm} bölüm{seri ? ' • 🎬 Seri listesi' : ''}</p>
      <div className="tags">{videolar.slice(0, 4).map((video) => <span key={video.id}>{video.title}</span>)}</div>
      <div className="actions">
        <Link className="miniBtn primary" {...bağlantı}>
          {gerçek ? 'YouTube Listesi' : 'Listeyi Aç'}
        </Link>
      </div>
    </article>
  );
}
