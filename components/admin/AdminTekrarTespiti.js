'use client';

// Başlık + seri + bölüm sayısı aynı olan gerçek kayıtları bulur. Otomatik silme yoktur.
// Kullanıcı korunacak kaydı seçer; birleştirme yalnızca açık eylemle uygulanır.

import { useMemo, useState } from 'react';
import SectionHead from '@/components/ui/SectionHead';

function anahtar(video) {
  return [
    String(video.title || '').trim().toLocaleLowerCase('tr'),
    String(video.seriesName || '').trim().toLocaleLowerCase('tr'),
    Number(video.episodes || 0),
  ].join('|');
}

export default function AdminTekrarTespiti({ videolar, oynatmaListeleri, favoriler, izlemeListesi, onBirlestir, onBildir }) {
  const [secimler, setSecimler] = useState({});

  const gruplar = useMemo(() => {
    const eşleme = new Map();
    (Array.isArray(videolar) ? videolar : []).forEach((video) => {
      const kimlik = anahtar(video);
      if (!eşleme.has(kimlik)) eşleme.set(kimlik, []);
      eşleme.get(kimlik).push(video);
    });
    return [...eşleme.entries()]
      .filter(([, kayıtlar]) => kayıtlar.length > 1)
      .map(([kimlik, kayıtlar]) => ({ kimlik, kayıtlar }));
  }, [videolar]);

  const referansSayısı = useMemo(() => {
    const kimlikler = new Set((Array.isArray(videolar) ? videolar : []).map((video) => String(video.id)));
    return [...favoriler, ...izlemeListesi].filter((kimlik) => !kimlikler.has(String(kimlik))).length
      + (Array.isArray(oynatmaListeleri) ? oynatmaListeleri : []).flatMap((liste) => (liste.videoIds || []).map(String)).filter((kimlik) => !kimlikler.has(kimlik)).length;
  }, [videolar, oynatmaListeleri, favoriler, izlemeListesi]);

  function birlestir(grup) {
    const korunan = secimler[grup.kimlik] || grup.kayıtlar[0]?.id;
    const birlestirilecek = grup.kayıtlar.filter((video) => video.id !== korunan).map((video) => video.id);
    if (!birlestirilecek.length) {
      onBildir('⚠️ Birleştirilecek ikinci kayıt yok.');
      return;
    }
    const başarı = onBirlestir(korunan, birlestirilecek);
    if (!başarı) {
      onBildir('⚠️ Birleştirme uygulanamadı; kayıtlar korundu.');
      return;
    }
    onBildir(`✅ ${birlestirilecek.length} yinelenen kayıt birleştirildi.`);
    setSecimler((önceki) => {
      const sonraki = { ...önceki };
      delete sonraki[grup.kimlik];
      return sonraki;
    });
  }

  return (
    <section className="panel tekrarTespiti">
      <SectionHead
        title="🧬 Tekrarlanan Kayıtlar"
        text="Başlık, seri ve bölüm sayısı aynı olan gerçek kayıtlar grubu. Korunacak kaydı siz seçersiniz; otomatik silme veya yazım yoktur."
      />
      <p className="dataHealthStatus">{gruplar.length} yinelenen grup • {gruplar.reduce((toplam, grup) => toplam + grup.kayıtlar.length - 1, 0)} fazla kayıt • {referansSayısı} arşiv dışı referans</p>
      {!gruplar.length ? <p className="muted">Bu ölçütte yinelenen kayıt yok; örnek kayıt üretilmez.</p> : null}
      <div className="tekrarGruplar">
        {gruplar.map((grup) => (
          <article className="tekrarGrup" key={grup.kimlik}>
            <div className="sectionHead compact">
              <div>
                <h3>{grup.kayıtlar[0]?.title || 'Başlıksız'} · {grup.kayıtlar.length} kayıt</h3>
                <p>Seri: {grup.kayıtlar[0]?.seriesName || '—'} • Bölüm: {grup.kayıtlar[0]?.episodes || 0}</p>
              </div>
              <span className="badge">{grup.kimlik}</span>
            </div>
            <div className="tekrarSatirlar">
              {grup.kayıtlar.map((video) => (
                <div className="tekrarSatir" key={video.id}>
                  <b>{video.title}</b>
                  <span>{String(video.id)}</span>
                  <span>{video.status || '—'}</span>
                  <span>▶️ {video.watched || 0}/{video.episodes || 0}</span>
                  <span>{video.youtubeId || 'YouTube yok'}</span>
                </div>
              ))}
            </div>
            <div className="tekrarEylem">
              <label>Korunacak kayıt
                <select
                  className="input"
                  value={secimler[grup.kimlik] || grup.kayıtlar[0]?.id}
                  onChange={(olay) => setSecimler((önceki) => ({ ...önceki, [grup.kimlik]: olay.target.value }))}
                  aria-label={`Korunacak kayıt — ${grup.kayıtlar[0]?.title || ''}`}
                >
                  {grup.kayıtlar.map((video) => <option key={video.id} value={video.id}>{video.id} • {video.status || 'durum yok'}</option>)}
                </select>
              </label>
              <button className="btn primary" type="button" onClick={() => birlestir(grup)}>🧬 Seçilenle Birleştir</button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
