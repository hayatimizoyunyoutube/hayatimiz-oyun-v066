'use client';

// /izle sayfasında gerçek YouTube oynatma zamanına bağlı notlar.
// Notlar yalnızca kullanıcı kaydettiğinde yazılır; zaman etiketi kayıtlı saniyeden türetilir.

import { useMemo, useState } from 'react';
import { uid } from '@/lib/utils';

function zamanEtiketi(saniye) {
  const toplam = Math.max(0, Math.floor(Number(saniye) || 0));
  const saat = Math.floor(toplam / 3600);
  const dakika = Math.floor((toplam % 3600) / 60);
  const saniyeParçası = toplam % 60;
  const iki = (değer) => String(değer).padStart(2, '0');
  return saat ? `${iki(saat)}:${iki(dakika)}:${iki(saniyeParçası)}` : `${iki(dakika)}:${iki(saniyeParçası)}`;
}

export default function VideoNotlari({ videolar = [], notlar = [], aktifVideoId, oynaticiZaman = 0, sonKonum = null, onDevam, onKaydet, onSil, onAtla, hazir = false }) {
  const [metin, setMetin] = useState('');
  const [saniye, setSaniye] = useState('');
  const video = useMemo(() => videolar.find((kayıt) => kayıt.id === aktifVideoId), [videolar, aktifVideoId]);
  const kayıtlar = useMemo(
    () => notlar
      .filter((not) => not.videoId === aktifVideoId)
      .sort((a, b) => Number(a.saniye || 0) - Number(b.saniye || 0)),
    [notlar, aktifVideoId],
  );

  function kaydet(olay) {
    olay.preventDefault();
    const içerik = metin.trim();
    const ham = saniye === '' ? oynaticiZaman : Number(saniye);
    if (!içerik || !video) return;
    if (!Number.isFinite(Number(ham)) || Number(ham) < 0) return;
    onKaydet({
      id: uid('not'),
      videoId: aktifVideoId,
      saniye: Math.floor(Number(ham)),
      metin: içerik,
      tarih: new Date().toISOString(),
    });
    setMetin('');
    setSaniye('');
  }

  if (!video) return null;
  return (
    <section className="panel videoNotlari" aria-label="Zaman damgalı notlar">
      <div className="sectionHead compact">
        <div>
          <h2>🕒 Zaman Damgalı Notlar</h2>
          <p>Notlar bu videoya ve saniyeye bağlanır. “Atla” gerçek oynatıcıyı o ana götürür.</p>
        </div>
        <span className="badge">{kayıtlar.length} not</span>
      </div>
      {Number(sonKonum?.saniye || 0) > 0 ? (
        <div className="devamKarti" aria-label="Son izleme konumu">
          <div>
            <b>⏱️ Son izleme konumu: {zamanEtiketi(sonKonum.saniye)}</b>
            <small>{sonKonum.tarih ? `Kayıt: ${new Date(sonKonum.tarih).toLocaleString('tr-TR')}` : 'Yerel kayıt'}</small>
          </div>
          <button className="miniBtn primary" type="button" onClick={() => onDevam(Number(sonKonum.saniye))}>▶ Devam Et</button>
        </div>
      ) : null}
      <form onSubmit={kaydet} className="notFormu">
        <label className="field">
          ⏱️ Saniye
          <input
            className="input"
            type="number"
            min="0"
            step="1"
            value={saniye}
            placeholder={String(Math.floor(oynaticiZaman || 0))}
            onChange={(olay) => setSaniye(olay.target.value)}
            aria-label="Not saniyesi"
          />
        </label>
        <label className="field full">
          📝 Not
          <textarea
            className="input"
            rows="2"
            value={metin}
            onChange={(olay) => setMetin(olay.target.value)}
            placeholder="Bu saniyede ne olduğunu yaz…"
            aria-label="Video notu"
          />
        </label>
        <button className="btn primary" type="submit" disabled={!metin.trim()}>💾 Notu Kaydet</button>
      </form>
      <p className="fieldNote">
        {hazir
          ? `Oynatıcı zamanı: ${zamanEtiketi(oynaticiZaman)}. Saniye boş bırakılırsa bu ana kaydedilir.`
          : 'Oynatıcı hazır olduğunda güncel saniye burada görünür; saniyeyi elle de yazabilirsin.'}
      </p>
      <div className="notSatirlar">
        {kayıtlar.map((not) => (
          <article className="notSatir" key={not.id}>
            <button className="miniBtn primary" type="button" onClick={() => onAtla(Number(not.saniye || 0))} aria-label={`${zamanEtiketi(not.saniye)} anına atla`}>
              ▶ {zamanEtiketi(not.saniye)}
            </button>
            <p>{not.metin}</p>
            <button className="miniBtn danger" type="button" onClick={() => onSil(not.id)} aria-label="Notu sil">🗑️</button>
          </article>
        ))}
        {!kayıtlar.length ? <p className="muted">Bu video için kayıtlı not yok.</p> : null}
      </div>
    </section>
  );
}
