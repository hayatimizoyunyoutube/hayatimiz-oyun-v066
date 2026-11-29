'use client';

// Yönetim güncellemeleri. Referans not kartı düzeni yerel kayıtlarla kurulur.
// Sürüm, durum, başlık ve özet alanları gerçek veriyi yazar; demo içerik yok.

import { useState } from 'react';
import Pill from '@/components/ui/Pill';
import SectionHead from '@/components/ui/SectionHead';
import { uid } from '@/lib/utils';

const DURUMLAR = ['Tamamlandı', 'Planlandı'];

export default function AdminUpdatesManager({ notlar, sürüm, onKaydet, onSil, onYenile, onBildir }) {
  const [sürümAlanı, setSürümAlanı] = useState(sürüm);
  const [durum, setDurum] = useState(DURUMLAR[0]);
  const [başlık, setBaşlık] = useState('');
  const [özet, setÖzet] = useState('');
  const tamamlanan = notlar.filter((not) => String(not.status || '') === 'Tamamlandı').length;

  function kaydet(olay) {
    olay.preventDefault();
    const ad = başlık.trim();
    const sürümAdı = sürümAlanı.trim();
    if (!ad || !sürümAdı) return onBildir('⚠️ Sürüm ve Başlık gerekli.');
    onKaydet({
      id: uid('note'),
      version: sürümAdı,
      title: ad,
      summary: özet.trim(),
      status: durum,
    });
    setBaşlık('');
    setÖzet('');
    return undefined;
  }

  return (
    <>
      <SectionHead
        title="Güncellemeler"
        text="Sürüm, durum, başlık ve özet kayıtları profesyonel güncelleme kartlarında yönetilir. Kayıt, silme ve yerel yenileme akışı korunur."
      >
        <button className="btn" type="button" onClick={onYenile}>Yerel Veriden Çek</button>
      </SectionHead>
      <p className="adminUpdatesStatus">Veri durumu: yerel güncellemeler aktif • {notlar.length} kayıt • {tamamlanan} tamamlandı</p>

      <div className="adminUpdatesLayout">
        <section className="panel adminUpdateForm">
          <h2>➕ Güncelleme Ekle</h2>
          <form onSubmit={kaydet}>
            <label className="field">Sürüm<input className="input" value={sürümAlanı} onChange={(olay) => setSürümAlanı(olay.target.value)} required /></label>
            <label className="field">Durum<select className="input" value={durum} onChange={(olay) => setDurum(olay.target.value)}>{DURUMLAR.map((seçenek) => <option key={seçenek}>{seçenek}</option>)}</select></label>
            <label className="field">Başlık<input className="input" value={başlık} onChange={(olay) => setBaşlık(olay.target.value)} placeholder="Güncelleme başlığı" required /></label>
            <label className="field">Özet<textarea className="input textarea" rows="4" value={özet} onChange={(olay) => setÖzet(olay.target.value)} placeholder="Bu sürümde yapılanları yaz..." /></label>
            <button className="btn primary" type="submit">Güncellemeyi Kalıcı Kaydet</button>
          </form>
        </section>

        <section className="panel adminUpdateList">
          <div className="sectionHead compact">
            <div>
              <h2>Kayıtlı Güncellemeler</h2>
              <p>Tüm sürüm kayıtları burada görünür; silme işlemi yerel depolamaya işlenir.</p>
            </div>
            <span className="badge">{notlar.length} kayıt</span>
          </div>
          {notlar.length ? (
            <div className="updateNotes">
              {notlar.map((not) => (
                <article className="note updateNote" key={not.id}>
                  <Pill tone={String(not.status || '') === 'Planlandı' ? 'amber' : 'green'}>{not.version || sürüm} • {not.status || 'Tamamlandı'}</Pill>
                  <h3>{not.title}</h3>
                  <p>{not.summary || 'Özet eklenmedi.'}</p>
                  <button className="btn danger" type="button" onClick={() => onSil(not.id)}>Sil</button>
                </article>
              ))}
            </div>
          ) : (
            <p className="muted">Henüz güncelleme yok. İlk sürüm kaydını soldan ekle.</p>
          )}
        </section>
      </div>
    </>
  );
}
