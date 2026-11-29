'use client';

// Yönetim yayın takvimi. Referans ay kutusu düzeni yerel etkinlik kayıtlarıyla beslenir.
// Kayıt, silme ve yerel yenileme akışı korunur; dış API kullanılmaz.

import Link from 'next/link';
import { useMemo, useState } from 'react';
import SectionHead from '@/components/ui/SectionHead';
import { uid } from '@/lib/utils';

const HAFTALAR = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
const TÜRLER = ['Ana Yayın', 'Canlı Yayın', 'Video', 'Plan'];

function ikiHane(değer) {
  return String(değer).padStart(2, '0');
}

function yerelTarih(tarih) {
  return `${tarih.getFullYear()}-${ikiHane(tarih.getMonth() + 1)}-${ikiHane(tarih.getDate())}`;
}

function uzunBugün(şimdi) {
  if (!şimdi) return 'Bugün: —';
  const gün = new Intl.DateTimeFormat('tr-TR', { weekday: 'long' }).format(şimdi);
  const tarih = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }).format(şimdi);
  const saat = new Intl.DateTimeFormat('tr-TR', { hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).format(şimdi);
  return `Bugün: ${gün}, ${tarih} • ${saat}`;
}

export default function AdminCalendarManager({ etkinlikler, şimdi, bildirimIzni = false, onBildirimAc, onBildirimKapat, onKaydet, onSil, onYenile, onBildir }) {
  const [başlık, setBaşlık] = useState('');
  const [tarih, setTarih] = useState(() => (şimdi ? yerelTarih(şimdi) : ''));
  const [saat, setSaat] = useState('20:00');
  const [tür, setTür] = useState(TÜRLER[0]);
  const [oyun, setOyun] = useState('');
  const [bölüm, setBölüm] = useState('');
  const [videoUrl, setVideoUrl] = useState('');

  const bugün = şimdi || new Date();
  const yıl = bugün.getFullYear();
  const ay = bugün.getMonth();
  const ayAdı = bugün.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' });
  const günSayısı = new Date(yıl, ay + 1, 0).getDate();
  const günlük = useMemo(() => {
    const eşleme = new Map();
    etkinlikler.forEach((etkinlik) => {
      const anahtar = String(etkinlik?.date || '').slice(0, 10);
      if (!anahtar) return;
      if (!eşleme.has(anahtar)) eşleme.set(anahtar, []);
      eşleme.get(anahtar).push(etkinlik);
    });
    return eşleme;
  }, [etkinlikler]);
  const bugünAnahtarı = yerelTarih(bugün);
  const hücreler = [...Array((new Date(yıl, ay, 1).getDay() + 6) % 7).fill(null)];
  for (let gün = 1; gün <= günSayısı; gün += 1) {
    const anahtar = `${yıl}-${ikiHane(ay + 1)}-${ikiHane(gün)}`;
    hücreler.push({ gün, anahtar, etkinlikler: günlük.get(anahtar) || [] });
  }
  while (hücreler.length % 7) hücreler.push(null);

  function kaydet(olay) {
    olay.preventDefault();
    const ad = başlık.trim();
    if (!ad || !tarih) return onBildir('⚠️ Ana Yayın ve Tarih gerekli.');
    onKaydet({
      id: uid('evt'),
      title: ad,
      date: tarih,
      time: saat || '20:00',
      type: tür,
      gameTitle: oyun.trim(),
      episodeNumber: bölüm.trim(),
      videoUrl: videoUrl.trim(),
    });
    setBaşlık('');
    setOyun('');
    setBölüm('');
    setVideoUrl('');
    return undefined;
  }

  return (
    <>
      <SectionHead
        title="Yayın Takvimi Yönetimi"
        text="Yönetim paneli kutuları toparlandı; yayınlar artık liste yerine gerçek takvim kutularında görünür. Kayıt, silme ve yerel yenileme akışı korunur."
      >
        <button className="btn" type="button" onClick={onYenile}>Yerel Veriden Çek</button>
        <Link className="btn" href="/yayin-takvimi">Public Takvimi Aç</Link>
      </SectionHead>
      <p className="adminCalendarStatus">Veri durumu: yerel depolama aktif • {etkinlikler.length} yayın kaydı • {uzunBugün(şimdi)}</p>
      <div className="hatirlatmaTercihi">
        <span>{bildirimIzni ? '🔔 15 dakika önce hatırlatma açık' : '🔕 15 dakika önce hatırlatma kapalı'}</span>
        <button
          className="miniBtn"
          type="button"
          onClick={bildirimIzni ? onBildirimKapat : onBildirimAc}
        >
          {bildirimIzni ? 'Hatırlatmayı Kapat' : '🔔 Tarayıcı Bildirimini Aç'}
        </button>
        <small className="fieldNote">İzin yalnızca sen onayladığında istenir; kayıtlı yayınlardan 15 dakika önce masaüstü bildirimi gönderilir.</small>
      </div>

      <div className="adminCalendarLayout">
        <section className="panel adminCalendarForm">
          <h2>➕ Yayın Planı Ekle</h2>
          <form onSubmit={kaydet}>
            <label className="field">Tarih<input className="input" type="date" value={tarih} onChange={(olay) => setTarih(olay.target.value)} required /></label>
            <label className="field">Saat<input className="input" type="time" value={saat} onChange={(olay) => setSaat(olay.target.value)} /></label>
            <label className="field">Tür<select className="input" value={tür} onChange={(olay) => setTür(olay.target.value)}>{TÜRLER.map((seçenek) => <option key={seçenek}>{seçenek}</option>)}</select></label>
            <label className="field">Ana Yayın<input className="input" value={başlık} onChange={(olay) => setBaşlık(olay.target.value)} placeholder="Yayın adı" required /></label>
            <label className="field">Oyun / Seri<input className="input" value={oyun} onChange={(olay) => setOyun(olay.target.value)} placeholder="Oyun adı veya seri adı" /></label>
            <label className="field">Bölüm<input className="input" value={bölüm} onChange={(olay) => setBölüm(olay.target.value)} placeholder="2. Bölüm" /></label>
            <label className="field">Video URL<input className="input" value={videoUrl} onChange={(olay) => setVideoUrl(olay.target.value)} placeholder="https://youtube.com/..." /></label>
            <button className="btn primary" type="submit">Yayını Kalıcı Kaydet</button>
          </form>
        </section>

        <section className="panel adminCalendarBoard">
          <div className="sectionHead compact">
            <div>
              <h2>🗓️ Takvim Görünümü</h2>
              <p>{ayAdı} ayı içinde yayınlar gün kutularına yerleştirildi.</p>
            </div>
            <span className="badge">{etkinlikler.length} kayıt</span>
          </div>
          <div className="adminCalendarWeek">{HAFTALAR.map((gün) => <b key={gün}>{gün}</b>)}</div>
          <div className="adminCalendarGrid">
            {hücreler.map((hücre, sıra) => {
              if (!hücre) return <article className="adminMonthCell mutedCell" key={`bos-${sıra}`} />;
              return (
                <article
                  className={`adminMonthCell${hücre.etkinlikler.length ? ' hasEvent' : ''}${hücre.anahtar === bugünAnahtarı ? ' todayCell' : ''}`}
                  key={hücre.anahtar}
                >
                  <strong>{hücre.gün}</strong>
                  {hücre.etkinlikler.slice(0, 3).map((etkinlik) => (
                    <span className="adminDayEvent" key={etkinlik.id}>{etkinlik.time || '20:00'} • {etkinlik.title || etkinlik.type || 'Yayın'}</span>
                  ))}
                  {hücre.etkinlikler.length > 3 ? <i>+{hücre.etkinlikler.length - 3} kayıt</i> : null}
                </article>
              );
            })}
          </div>
        </section>
      </div>

      <section className="panel listPanel">
        <div className="sectionHead compact">
          <div>
            <h2>📌 Kayıtlı Yayınlar</h2>
            <p>Takvimdeki tüm yayınlar buradan silinebilir.</p>
          </div>
        </div>
        {etkinlikler.length
          ? etkinlikler.map((etkinlik) => (
            <div className="listRow" key={etkinlik.id}>
              <b>{etkinlik.date} • {etkinlik.title}</b><span>{etkinlik.time} • {etkinlik.type || 'Yayın'}</span>
              <button className="miniBtn danger" type="button" onClick={() => onSil(etkinlik.id)}>Sil</button>
            </div>
          ))
          : <p className="muted">Henüz yayın kaydı yok. Soldan ilk yayını ekle.</p>}
      </section>
    </>
  );
}
