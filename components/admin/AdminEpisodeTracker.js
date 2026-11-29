'use client';

// Yönetim paneli bölüm takibi. Bölümler gerçek yerel video kayıtlarından gelir.
// YouTube bağlantısı kayıtta tutulur; bölüm ilerlemesi tarayıcıda güncellenir.

import Link from 'next/link';
import EmptyState from '@/components/ui/EmptyState';
import Progress from '@/components/ui/Progress';
import SectionHead from '@/components/ui/SectionHead';
import StatCard from '@/components/ui/StatCard';
import { yüzde } from '@/lib/utils';

export default function AdminEpisodeTracker({ videolar, onKaydet }) {
  const toplamBölüm = videolar.reduce((toplam, video) => toplam + Number(video.episodes || 0), 0);
  const izlenenBölüm = videolar.reduce((toplam, video) => toplam + Number(video.watched || 0), 0);
  const genelTakip = yüzde(izlenenBölüm, toplamBölüm);

  function bölümüAyarla(video, değer) {
    const sonraki = Math.min(Number(video.episodes || 0), Math.max(0, Number(değer) || 0));
    if (sonraki === Number(video.watched || 0)) return;
    const sonrakiKayıtlar = videolar.map((kayıt) => (
      kayıt.id === video.id ? { ...kayıt, watched: sonraki } : kayıt
    ));
    onKaydet(sonrakiKayıtlar, 'Bölüm takibi güncellendi', `${video.title} • ${sonraki}/${video.episodes}`);
  }

  return (
    <>
      <SectionHead
        title="Bölüm Takibi"
        text="YouTube oynatma listesi bağlantısı kayıtlı videolarda tutulur; kaldığımız bölüm yerel veride işlenir. Bölümler yalnızca gerçek kayıtlardan gösterilir."
      >
        <Link className="btn primary" href="/yonetim/oyun-ekle">Video Ekle</Link>
        <Link className="btn" href="/yonetim/mevcut-oyunlar">Mevcut Videolar</Link>
      </SectionHead>

      {videolar.length ? (
        <>
          <section className="seriesStats">
            <StatCard value={videolar.length} label="🎬 Video" />
            <StatCard value={toplamBölüm} label="▶️ Toplam Bölüm" />
            <StatCard value={izlenenBölüm} label="✅ İzlenen Bölüm" />
            <StatCard value={`%${genelTakip}`} label="📊 Genel Takip" />
          </section>
          <section className="episodeGrid">
            {videolar.map((video) => (
              <article className="panel episodeTrackerCard" key={video.id}>
                <h3>{video.title}</h3>
                <p className="fieldNote">{video.seriesName || 'Serisiz'} • {video.episodes} bölüm</p>
                {video.playlistUrl ? (
                  <a className="episodePlaylistLink" href={video.playlistUrl} target="_blank" rel="noreferrer">📺 YouTube oynatma listesi</a>
                ) : (
                  <p className="fieldNote">📺 Oynatma listesi bağlantısı eklenmedi.</p>
                )}
                <Progress izlenen={video.watched} toplam={video.episodes} />
                <div className="episodeTrackList">
                  {Array.from({ length: Number(video.episodes || 0) }, (_, indis) => indis + 1).map((numara) => (
                    <button
                      className={`episodeTrackRow${numara <= Number(video.watched || 0) ? ' watched' : ''}`}
                      key={numara}
                      type="button"
                      onClick={() => bölümüAyarla(video, numara)}
                      aria-label={`${video.title} ${numara}. bölüme ilerle`}
                    >
                      <b>{numara}</b><span>{numara}. Bölüm</span>
                    </button>
                  ))}
                  {!video.episodes ? <p className="muted">Bölüm eklenmedi.</p> : null}
                </div>
                <div className="actions">
                  <button className="miniBtn" type="button" onClick={() => bölümüAyarla(video, Number(video.watched || 0) - 1)}>-1 Bölüm</button>
                  <button className="miniBtn primary" type="button" onClick={() => bölümüAyarla(video, Number(video.watched || 0) + 1)}>+1 Bölüm</button>
                  <button className="miniBtn" type="button" onClick={() => bölümüAyarla(video, 0)}>Sıfırla</button>
                  <Link className="miniBtn" href={`/yonetim/oyun-duzenle?id=${encodeURIComponent(video.id)}`}>Düzenle</Link>
                  <Link className="miniBtn" href={`/izle?id=${encodeURIComponent(video.id)}`}>İzle</Link>
                </div>
              </article>
            ))}
          </section>
        </>
      ) : (
        <EmptyState icon="▶️" title="Bölüm takibi için önce video ekle." text="Video eklediğinde bölümleri buradan takip edebilirsin. Demo/sahte bölüm üretilmez.">
          <Link className="btn primary" href="/yonetim/oyun-ekle">Video Ekle</Link>
          <Link className="btn" href="/yonetim/mevcut-oyunlar">Mevcut Videolar</Link>
        </EmptyState>
      )}
    </>
  );
}
