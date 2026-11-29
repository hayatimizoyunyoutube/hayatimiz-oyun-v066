'use client';

// Kullanıcının gerçek kayıtlardan oluşturduğu favoriler ve izleme listesi.
// Liste yalnızca localStorage'daki kimlikleri tutar; kart verisi arşivden gelir.

import Link from 'next/link';
import { useMemo } from 'react';
import SectionHead from '@/components/ui/SectionHead';
import EmptyState from '@/components/ui/EmptyState';
import VideoCard from '@/components/site/VideoCard';
import { tarih } from '@/lib/utils';

export default function IzlemeListesi({ videolar = [], favoriler = [], izlemeListesi = [], onFavori, onListe, oturum }) {
  const bul = (kimlik) => videolar.find((video) => video.id === kimlik);
  const favoriVideolar = useMemo(() => favoriler.map(bul).filter(Boolean), [favoriler, videolar]);
  const bekleyenVideolar = useMemo(() => izlemeListesi.map(bul).filter(Boolean), [izlemeListesi, videolar]);
  const kart = (video) => (
    <VideoCard
      key={video.id}
      video={video}
      favoriMi={favoriler.includes(video.id)}
      listedeMi={izlemeListesi.includes(video.id)}
      onFavori={() => onFavori(video.id)}
      onListe={() => onListe(video.id)}
    />
  );

  return (
    <>
      <SectionHead
        title="⭐ İzleme Listem"
        text={`${oturum?.displayName || oturum?.email || 'Bu tarayıcı'} için kaydedilen gerçek videolar. Liste kimlikleri yerel depoda tutulur; kart bilgileri arşivden okunur.`}
      >
        <span className="badge">{bekleyenVideolar.length} bekleyen • {favoriVideolar.length} favori</span>
      </SectionHead>

      <section className="panel listeBolum">
        <h2>📌 Sonra İzle ({bekleyenVideolar.length})</h2>
        {bekleyenVideolar.length ? (
          <div className="videoGrid">{bekleyenVideolar.map(kart)}</div>
        ) : (
          <EmptyState icon="📌" title="İzleme listen boş" text="Videolar sayfasındaki “➕ Listeye Ekle” düğmesiyle gerçek kayıtlardan liste oluştur.">
            <Link className="btn primary" href="/oyun-arsivi">🎬 Videolara Git</Link>
          </EmptyState>
        )}
      </section>

      <section className="panel listeBolum">
        <h2>💚 Favoriler ({favoriVideolar.length})</h2>
        {favoriVideolar.length ? (
          <div className="videoGrid">{favoriVideolar.map(kart)}</div>
        ) : (
          <p className="muted">Henüz favori video yok. Kartlardaki “💚” düğmesiyle ekleyebilirsin.</p>
        )}
      </section>

      <section className="panel listeBolum">
        <h2>🕒 Arşivden Son Eklenenler</h2>
        <div className="listeSatirlar">
          {[...videolar]
            .sort((a, b) => String(b.releaseDate || '').localeCompare(String(a.releaseDate || '')))
            .slice(0, 8)
            .map((video) => (
              <div className="listeSatir" key={video.id}>
                <b>{video.title}</b>
                <span>{tarih(String(video.releaseDate || '').slice(0, 10))}</span>
                <button className="miniBtn" type="button" onClick={() => onListe(video.id)}>
                  {izlemeListesi.includes(video.id) ? '✓ Listede' : '➕ Listeye Ekle'}
                </button>
              </div>
            ))}
          {!videolar.length ? <p className="muted">Arşivde kayıtlı video yok.</p> : null}
        </div>
      </section>
    </>
  );
}
