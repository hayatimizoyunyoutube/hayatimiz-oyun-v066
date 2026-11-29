'use client';

// Gerçek YouTube "… Serisi" listelerinde aynı videonun birden fazla seriye girmesinden
// üretilen çakışmalar. Örnek/sahte satır üretilmez; adaylar ve skorlar lib/youtubeListeler.js'ten gelir.

import { useMemo, useState } from 'react';
import SectionHead from '@/components/ui/SectionHead';

export default function AdminSeriCakisma({ satirlar = [], listeSayisi = 0, onKarar, onKaldir, onBildir }) {
  const [arama, setArama] = useState('');
  const [secimler, setSecimler] = useState({});

  const görünür = useMemo(() => {
    const sorgu = arama.trim().toLocaleLowerCase('tr');
    if (!sorgu) return satirlar;
    return satirlar.filter((satır) => [
      satır.baslik,
      satır.mevcut,
      satır.otomatik,
      ...(satır.adaylar || []).flatMap((aday) => [aday.ad, ...(aday.listeler || [])]),
    ].join(' ').toLocaleLowerCase('tr').includes(sorgu));
  }, [satirlar, arama]);

  function kararVer(satır) {
    const seçilen = String(secimler[satır.youtubeId] || satır.secili || '').trim();
    if (!seçilen) return onBildir('⚠️ Onaylanacak seri seçili değil.');
    return onKarar(satır, seçilen);
  }

  return (
    <>
      <SectionHead
        title="⚖️ Seri Çakışması Onayı"
        text="Aynı video gerçek YouTube listelerinde birden fazla seriye geçiyorsa karar burada verilir. Skor, oyun adıyla örtüşme ve liste adlarından üretilir."
      >
        <span className="badge">{listeSayisi} gerçek liste</span>
        <span className="badge">{satirlar.length} çakışma</span>
      </SectionHead>

      <section className="panel">
        <label className="field">Ara
          <input
            className="input"
            value={arama}
            onChange={(olay) => setArama(olay.target.value)}
            placeholder="Video, seri veya liste adı"
            aria-label="Seri çakışmalarında ara"
          />
        </label>
        <small className="fieldNote">Onaylanan karar `hyo_seri_cakisma_kararlari_v1` anahtarında saklanır; sonraki YouTube senkronizasyonlarında otomatik eşleşmenin önüne geçer.</small>
      </section>

      {görünür.length ? (
        <section className="panel cakismaListe">
          {görünür.map((satır) => (
            <article className="cakismaSatir" key={satır.youtubeId || satır.videoId}>
              <div className="cakismaBaşlık">
                <div>
                  <h3>{satır.baslik || satır.youtubeId}</h3>
                  <p className="fieldNote">
                    Mevcut: <b>{satır.mevcut || 'Serisiz'}</b> • Otomatik: <b>{satır.otomatik || '—'}</b>
                    {satır.yayinTarihi ? ` • Yayın: ${satır.yayinTarihi}` : ''}
                  </p>
                </div>
                {satır.onayli ? <span className="pill green">Onaylı</span> : <span className="pill amber">Onay bekliyor</span>}
              </div>
              <div className="cakismaAdaylar">
                {(satır.adaylar || []).map((aday) => (
                  <div className={`cakismaAday${aday.otomatik ? ' otomatik' : ''}`} key={aday.ad}>
                    <b>{aday.ad}</b>
                    <span>{aday.skor} puan{aday.otomatik ? ' • otomatik seçim' : ''}</span>
                    <small>{aday.listeler.join(' • ') || 'Liste adı yok'}</small>
                  </div>
                ))}
              </div>
              <div className="cakismaKarar">
                <select
                  className="input"
                  value={secimler[satır.youtubeId] || satır.secili || ''}
                  onChange={(olay) => setSecimler({ ...secimler, [satır.youtubeId]: olay.target.value })}
                  aria-label={`${satır.baslik} için seri seçimi`}
                >
                  {(satır.adaylar || []).map((aday) => <option key={aday.ad} value={aday.ad}>{aday.ad}</option>)}
                </select>
                <button className="btn primary" type="button" onClick={() => kararVer(satır)}>✅ Onayla ve Uygula</button>
                {satır.onayli ? (
                  <button className="btn" type="button" onClick={() => onKaldir(satır)}>↩️ Kararı Kaldır</button>
                ) : null}
              </div>
            </article>
          ))}
        </section>
      ) : (
        <section className="panel">
          <h2>Çakışma yok</h2>
          <p className="muted">
            {satirlar.length
              ? 'Aramayla eşleşen çakışma yok.'
              : 'Şu anda aynı video birden fazla gerçek seri listesinde geçmiyor. Video veya liste eklediğinde burada görünür.'}
          </p>
        </section>
      )}
    </>
  );
}
