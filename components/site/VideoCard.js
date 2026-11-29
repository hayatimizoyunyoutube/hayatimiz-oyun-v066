// Arşiv ve liste sayfalarındaki kompakt video kartı.

import Link from 'next/link';
import Pill from '@/components/ui/Pill';
import Progress from '@/components/ui/Progress';
import { tarih } from '@/lib/utils';
import { videoKapağı } from '@/lib/youtubeListeler';

export default function VideoCard({ video, favoriMi = false, listedeMi = false, onFavori, onListe }) {
  const sınıf = `status-${String(video.status).toLocaleLowerCase('tr').replace(/\s+/g, '-')}`;
  const kapak = videoKapağı(video);
  return (
    <article className="videoCard">
      <div className="videoCover">
        {kapak ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={kapak} alt={video.title} loading="lazy" referrerPolicy="no-referrer" />
        ) : <span className="coverFallback">🎬</span>}
        <span className={`statusBadge ${sınıf}`}>{video.status}</span>
      </div>
      <div className="videoBody">
        <div className="cardMeta">
          <Pill tone="accent">{video.genre || 'Video'}</Pill>
          <Pill>{video.episodes} bölüm</Pill>
          {video.canliYayin ? <Pill tone="red">🔴 Canlı Yayın</Pill> : null}
        </div>
        <h3>{video.title}</h3>
        <p>{video.description || 'Açıklama eklenmedi.'}</p>
        <Progress izlenen={video.watched} toplam={video.episodes} />
        <div className="cardActions">
          <Link className="miniBtn primary" href={`/izle?id=${encodeURIComponent(video.id)}`}>▶️ Siteden İzle</Link>
          <Link className="miniBtn" href={`/oyun-detay?id=${encodeURIComponent(video.id)}`}>📖 Detay</Link>
          {onFavori ? (
            <button className={`miniBtn listeBtn${favoriMi ? ' active' : ''}`} type="button" onClick={onFavori} aria-pressed={favoriMi} aria-label={`${video.title} favorisini değiştir`}>
              {favoriMi ? '💚 Favoride' : '🤍 Favori'}
            </button>
          ) : null}
          {onListe ? (
            <button className={`miniBtn listeBtn${listedeMi ? ' active' : ''}`} type="button" onClick={onListe} aria-pressed={listedeMi} aria-label={`${video.title} izleme listesini değiştir`}>
              {listedeMi ? '✓ Listede' : '➕ Listeye Ekle'}
            </button>
          ) : null}
        </div>
        {video.tags ? (
          <div className="tags">{video.tags.split(',').map((etiket) => <span key={etiket}>{etiket.trim()}</span>)}</div>
        ) : null}
        <div className="metaLine">
          <span>🎬 {video.seriesName || 'Serisiz'}</span>
          <span>📅 {tarih(String(video.youtubePublishedAt || video.releaseDate || '').slice(0, 10))}</span>
        </div>
      </div>
    </article>
  );
}
