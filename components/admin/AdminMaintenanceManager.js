'use client';

// Yönetim bakım modu. Referans alanları (durum, yüzde, mesaj, tahmini açılış) yerel kayıtlarla yönetilir.
// Açık/kapalı bayrağı hyo_maintenance_v1'de, yapılandırma hyo_maintenance_config_v1'de tutulur; dış API yok.

import { useEffect, useState } from 'react';
import Pill from '@/components/ui/Pill';
import SectionHead from '@/components/ui/SectionHead';
import StatCard from '@/components/ui/StatCard';
import { STORAGE } from '@/lib/constants';
import { oku } from '@/lib/store';

function yüzdeDeğer(değer) {
  const sayı = Number(değer);
  if (!Number.isFinite(sayı)) return 0;
  return Math.min(100, Math.max(0, Math.round(sayı)));
}

export default function AdminMaintenanceManager({ bakim, yenileme, onKaydet, onKapat, onYenile, onBildir }) {
  const [açık, setAçık] = useState(Boolean(bakim));
  const [yüzde, setYüzde] = useState(0);
  const [mesaj, setMesaj] = useState('');
  const [tahmini, setTahmini] = useState('');

  useEffect(() => {
    setAçık(Boolean(bakim));
    const kayıt = oku(STORAGE.maintenanceConfig, null);
    if (kayıt && typeof kayıt === 'object') {
      setYüzde(yüzdeDeğer(kayıt.percent));
      setMesaj(String(kayıt.message || ''));
      setTahmini(String(kayıt.eta || ''));
    } else {
      setYüzde(0);
      setMesaj('');
      setTahmini('');
    }
  }, [bakim, yenileme]);

  function kaydet(olay) {
    olay.preventDefault();
    const sonMesaj = mesaj.trim();
    if (!sonMesaj) return onBildir('⚠️ Bakım mesajı gerekli.');
    onKaydet({
      enabled: açık,
      percent: yüzdeDeğer(yüzde),
      message: sonMesaj,
      eta: tahmini.trim(),
    });
    return undefined;
  }

  const etiket = açık ? 'Açık' : 'Kapalı';

  return (
    <>
      <SectionHead
        title="Bakım Modu"
        text="Bakım durumu, mesaj, ilerleme ve tahmini açılış yerel kayıtlara yazılır. Kayıt sonrası ziyaretçi ekranı önizlemede görünür; yetkili giriş bypass'ı korunur."
      >
        <button className="btn" type="button" onClick={onYenile}>Yerel Bakımı Yenile</button>
      </SectionHead>
      <p className="adminMaintenanceStatus">Veri durumu: yerel bakım ayarları aktif • {etiket} • %{yüzdeDeğer(yüzde)}</p>

      <div className="statsGrid four adminMaintenanceStats">
        <StatCard value={etiket} label="Durum" note={açık ? 'Ziyaretçiler bakım ekranını görür' : 'Site normal açılır'} />
        <StatCard value={`%${yüzdeDeğer(yüzde)}`} label="İlerleme" note="Bakım tamamlanma yüzdesi" />
        <StatCard value={mesaj.trim() ? String(mesaj.trim().length) : '—'} label="Mesaj" note="Karakter sayısı" />
        <StatCard value={tahmini.trim() || '—'} label="Tahmini Açılış" note={tahmini.trim() ? 'Ziyaretçiye gösterilir' : 'Henüz girilmedi'} />
      </div>

      <div className="adminMaintenanceLayout">
        <section className="panel adminMaintenanceForm">
          <h2>🛠️ Bakım Yapılandırması</h2>
          <form onSubmit={kaydet}>
            <label className="field">
              Durum
              <select
                className="input"
                value={açık ? 'true' : 'false'}
                onChange={(olay) => setAçık(olay.target.value === 'true')}
              >
                <option value="false">Kapalı</option>
                <option value="true">Açık</option>
              </select>
            </label>
            <label className="field">Yüzde<input className="input" type="number" min="0" max="100" value={yüzde} onChange={(olay) => setYüzde(olay.target.value)} /></label>
            <label className="field">Mesaj<input className="input" value={mesaj} onChange={(olay) => setMesaj(olay.target.value)} placeholder="Hayatımız Oyun kısa süreli bakımda." required /></label>
            <label className="field">Tahmini Açılış<input className="input" value={tahmini} onChange={(olay) => setTahmini(olay.target.value)} placeholder="örn. 27 Kasım 2026, 20:00" /></label>
            <div className="actions">
              <button className="btn primary" type="submit">💾 Yerel Olarak Kalıcı Kaydet</button>
              <button className="btn" type="button" onClick={onKapat}>Bakımı Kapat</button>
            </div>
          </form>
        </section>

        <section className={`panel adminMaintenancePreview${açık ? ' isOpen' : ''}`}>
          <div className="sectionHead compact">
            <div>
              <h2>Önizleme</h2>
              <p>Ziyaretçilerin göreceği bakım ekranının yerel önizlemesi.</p>
            </div>
            <Pill tone={açık ? 'amber' : 'green'}>{etiket}</Pill>
          </div>
          <div className="maintenancePreviewCard">
            <div className="maintenancePreviewIcon">🛠️</div>
            <h3>{açık ? 'Bakım modu açık' : 'Site normal açılıyor'}</h3>
            <p>{mesaj.trim() || 'Mesaj girilmedi.'}</p>
            <div className="progress">
              <i><span style={{ width: `${yüzdeDeğer(yüzde)}%` }} /></i>
              <small>İlerleme %{yüzdeDeğer(yüzde)}</small>
            </div>
            <p className="maintenancePreviewEta">Tahmini açılış: {tahmini.trim() || 'Girilmedi'}</p>
          </div>
        </section>
      </div>
    </>
  );
}
