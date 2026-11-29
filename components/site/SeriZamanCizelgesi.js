'use client';

// Gerçek kanal listeleri ve video kayıtlarından seri/sezon zaman çizelgesi.
// Tarih veya sıra bilgisi olmayan sezonlar uyarıyla işaretlenir; örnek tarih üretilmez.

import { useMemo } from 'react';
import Link from 'next/link';
import { sezonluSeriler } from '@/lib/youtubeListeler';
import { tarih } from '@/lib/utils';

export default function SeriZamanCizelgesi({ videolar = [], listeler = [] }) {
  const seriler = useMemo(() => sezonluSeriler(videolar, listeler), [videolar, listeler]);

  return (
    <div className="zamanCizelgesi">
      {seriler.map((seri) => {
        const tarihli = seri.sezonlar.filter((sezon) => /^\d{4}-\d{2}-\d{2}$/.test(String(sezon.ilkTarih || '').slice(0, 10)));
        const eksikTarih = seri.sezonlar.length - tarihli.length;
        return (
          <section className="panel zamanCizelgesiSeri" key={seri.ad}>
            <div className="sectionHead compact">
              <div>
                <h2>🎞️ {seri.ad}</h2>
                <p>{seri.sezonlar.length} gerçek sezon • {seri.videolar.length} video</p>
              </div>
              <span className="badge">{eksikTarih ? `${eksikTarih} tarihsiz sezon` : 'Tüm sezonlar tarihli'}</span>
            </div>
            <div className="zamanCizelgesiIz">
              {seri.sezonlar.map((sezon) => {
                const değer = String(sezon.ilkTarih || '').slice(0, 10);
                const geçerli = /^\d{4}-\d{2}-\d{2}$/.test(değer);
                return (
                  <article className={`zamanCizelgesiDurak${geçerli ? '' : ' uyari'}`} key={`${seri.ad}-${sezon.no}`}>
                    <span className="zamanNokta">{sezon.no}</span>
                    <b>{sezon.ad}</b>
                    <small>{geçerli ? `📅 ${tarih(değer)}` : '⏸️ Gerçek yayın tarihi yok'}</small>
                    <span className="muted">{sezon.videolar.length} video</span>
                    <div className="zamanVideoBasliklari">
                      {sezon.videolar.slice(0, 3).map((video) => (
                        <Link key={video.id} href={`/izle?id=${encodeURIComponent(video.id)}`}>▶ {video.title}</Link>
                      ))}
                      {sezon.videolar.length > 3 ? <small className="muted">+{sezon.videolar.length - 3} video</small> : null}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        );
      })}
      {!seriler.length ? <p className="muted">Seri atanmış gerçek video kaydı yok; zaman çizelgesi boş.</p> : null}
    </div>
  );
}
