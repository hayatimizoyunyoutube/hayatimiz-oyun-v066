'use client';

// Yönetim paneli video tablosu. Arama, durum filtresi, sıralama, sayfalama, toplu
// işlemler ve sürükle-bırak ile elle sıralama içerir. Rota ve veri anahtarları değişmez.

import Link from 'next/link';
import { useMemo, useState } from 'react';
import Pill from '@/components/ui/Pill';
import { STATUSES } from '@/lib/constants';
import { tarih } from '@/lib/utils';
import { videoKapağı } from '@/lib/youtubeListeler';

const SAYFA_BOYUTU = 8;

export default function AdminVideoTable({ videolar, onTopluDurum, onTopluSil, onTopluAlan, onKopyala, onSil, onSırala }) {
  const [arama, setArama] = useState('');
  const [durum, setDurum] = useState('');
  const [sıralama, setSıralama] = useState('elle');
  const [sayfa, setSayfa] = useState(1);
  const [secili, setSecili] = useState([]);
  const [sürüklenen, setSürüklenen] = useState('');
  const [alanAcik, setAlanAcik] = useState(false);
  const [alan, setAlan] = useState('status');
  const [alanDeger, setAlanDeger] = useState('');

  const filtreli = useMemo(() => {
    const terim = arama.trim().toLocaleLowerCase('tr');
    const satırlar = videolar.filter((video) => {
      if (durum && video.status !== durum) return false;
      if (!terim) return true;
      return [video.title, video.genre, video.seriesName, video.tags]
        .join(' ')
        .toLocaleLowerCase('tr')
        .includes(terim);
    });
    if (sıralama === 'za') satırlar.sort((a, b) => String(b.title).localeCompare(String(a.title), 'tr'));
    else if (sıralama === 'az') satırlar.sort((a, b) => String(a.title).localeCompare(String(b.title), 'tr'));
    // 'elle' modunda kayıtlı dizi sırası korunur; filtre sırayı bozmaz.
    return satırlar;
  }, [videolar, arama, durum, sıralama]);

  const toplamSayfa = Math.max(1, Math.ceil(filtreli.length / SAYFA_BOYUTU));
  const guncelSayfa = Math.min(sayfa, toplamSayfa);
  const satirlar = filtreli.slice((guncelSayfa - 1) * SAYFA_BOYUTU, guncelSayfa * SAYFA_BOYUTU);
  const hepsiSecili = satirlar.length > 0 && satirlar.every((video) => secili.includes(video.id));

  function secimiDegistir(id) {
    setSecili((onceki) => (onceki.includes(id) ? onceki.filter((x) => x !== id) : [...onceki, id]));
  }

  function sayfaSeciminiDegistir() {
    const sayfaIds = satirlar.map((video) => video.id);
    setSecili((onceki) => (
      hepsiSecili
        ? onceki.filter((id) => !sayfaIds.includes(id))
        : [...new Set([...onceki, ...sayfaIds])]
    ));
  }

  function temizleSecim() {
    setSecili([]);
  }

  function topluDurumUygula() {
    if (!secili.length) return;
    onTopluDurum(secili, 'Tamamlanan');
    temizleSecim();
  }

  function topluSilUygula() {
    if (!secili.length) return;
    onTopluSil(secili);
    temizleSecim();
  }

  const ALANLAR = [
    ['status', '📌 Durum'],
    ['genre', '🎮 Tür'],
    ['seriesName', '🎬 Seri'],
    ['tags', '🏷️ Etiketler'],
  ];
  const alanEtiketi = ALANLAR.find(([değer]) => değer === alan)?.[1] || alan;

  function topluAlanUygula() {
    const değer = alanDeger.trim();
    if (!secili.length || !değer || !onTopluAlan) return;
    onTopluAlan(secili, { [alan]: değer }, alanEtiketi);
    setAlanAcik(false);
    setAlanDeger('');
    temizleSecim();
  }

  function sırayıKaydet(ids) {
    if (!onSırala) return;
    setSıralama('elle');
    onSırala(ids);
  }

  function taşı(kaynakId, hedefId) {
    if (!kaynakId || !hedefId || kaynakId === hedefId || !onSırala) return;
    const ids = videolar.map((video) => video.id);
    const kaynak = ids.indexOf(kaynakId);
    const hedef = ids.indexOf(hedefId);
    if (kaynak < 0 || hedef < 0) return;
    const [taşınan] = ids.splice(kaynak, 1);
    ids.splice(hedef, 0, taşınan);
    setSürüklenen('');
    sırayıKaydet(ids);
  }

  return (
    <>
      <section className="panel adminToolbar">
        <label className="field aramaAlani">
          🔎 Video ara
          <input
            className="input"
            value={arama}
            onChange={(olay) => { setArama(olay.target.value); setSayfa(1); }}
            placeholder="Ad, tür, seri veya etiket"
            aria-label="Yönetimde video ara"
          />
        </label>
        <label className="field">
          📌 Durum
          <select
            className="input"
            value={durum}
            onChange={(olay) => { setDurum(olay.target.value); setSayfa(1); }}
          >
            <option value="">Tümü</option>
            {STATUSES.map((secenek) => <option key={secenek}>{secenek}</option>)}
          </select>
        </label>
        <label className="field">
          🔤 Sıralama
          <select
            className="input"
            value={sıralama}
            onChange={(olay) => { setSıralama(olay.target.value); setSayfa(1); }}
          >
            <option value="elle">☰ Kayıtlı sıra (sürükle)</option>
            <option value="az">A-Z</option>
            <option value="za">Z-A</option>
          </select>
        </label>
        <div className="toolbarNote">
          <b>{filtreli.length}</b>
          <span>{sıralama === 'elle' ? 'kayıtlı sırada' : 'kayıt listeleniyor'}</span>
        </div>
      </section>

      {secili.length ? (
        <section className="bulkBar">
          <b>{secili.length} video seçildi</b>
          <div className="actions">
            <button className="btn primary" type="button" onClick={topluDurumUygula}>✅ Tamamlandı yap</button>
            {onTopluAlan ? <button className="btn" type="button" onClick={() => setAlanAcik(true)}>✏️ Alanları düzenle</button> : null}
            <button className="btn danger" type="button" onClick={topluSilUygula}>🗑️ Seçilenleri sil</button>
            <button className="btn" type="button" onClick={temizleSecim}>🧹 Seçimi temizle</button>
          </div>
        </section>
      ) : null}

      {alanAcik && secili.length ? (
        <div className="komutPerde" role="presentation" onMouseDown={() => setAlanAcik(false)}>
          <div className="komutKutu alanSihirbazi" role="dialog" aria-modal="true" aria-label="Toplu alan düzenleme" onMouseDown={(olay) => olay.stopPropagation()}>
            <div className="komutBaslik">
              <span>✏️ Toplu Alan Düzenleme — {secili.length} video</span>
              <button className="miniBtn" type="button" onClick={() => setAlanAcik(false)}>Kapat</button>
            </div>
            <div className="alanSihirbaziForm">
              <label className="field">
                🔧 Düzenlenecek alan
                <select className="input" value={alan} onChange={(olay) => { setAlan(olay.target.value); setAlanDeger(''); }}>
                  {ALANLAR.map(([değer, etiket]) => <option key={değer} value={değer}>{etiket}</option>)}
                </select>
              </label>
              <label className="field full">
                🆕 Yeni değer
                {alan === 'status' ? (
                  <select className="input" value={alanDeger} onChange={(olay) => setAlanDeger(olay.target.value)}>
                    <option value="">Seçiniz…</option>
                    {STATUSES.map((secenek) => <option key={secenek}>{secenek}</option>)}
                  </select>
                ) : (
                  <input className="input" value={alanDeger} onChange={(olay) => setAlanDeger(olay.target.value)} placeholder={alan === 'tags' ? 'Etiket1, Etiket2' : 'Yeni değer'} />
                )}
              </label>
            </div>
            <div className="alanOnizleme">
              <b>Önizleme — yalnızca seçili kayıtlar değişir</b>
              {videolar.filter((video) => secili.includes(video.id)).slice(0, 6).map((video) => (
                <div className="alanOnizlemeSatir" key={video.id}>
                  <span>{video.title}</span>
                  <code>{String(video[alan] || '—')}</code>
                  <span>→</span>
                  <code className="yeniDeger">{alanDeger.trim() || '—'}</code>
                </div>
              ))}
              {secili.length > 6 ? <small className="fieldNote">+{secili.length - 6} kayıt daha</small> : null}
            </div>
            <div className="actions alanSihirbaziActions">
              <button className="btn primary" type="button" disabled={!alanDeger.trim()} onClick={topluAlanUygula}>✅ Önizlemeyi Uygula</button>
              <button className="btn" type="button" onClick={() => setAlanAcik(false)}>Vazgeç</button>
            </div>
          </div>
        </div>
      ) : null}

      <section className="panel tablePanel">
        <table className="table">
          <thead>
            <tr>
              <th>
                <input
                  type="checkbox"
                  checked={hepsiSecili}
                  onChange={sayfaSeciminiDegistir}
                  aria-label="Sayfadaki tüm videoları seç"
                />
              </th>
              <th>Sıra</th>
              <th>Video</th>
              <th>Durum</th>
              <th>Liste / Seri</th>
              <th>Bölüm</th>
              <th>İşlem</th>
            </tr>
          </thead>
          <tbody>
            {satirlar.map((video, sıra) => {
              const globalIndis = videolar.findIndex((kayıt) => kayıt.id === video.id);
              const kapak = videoKapağı(video);
              return (
              <tr
                key={video.id}
                draggable={sıralama === 'elle' && Boolean(onSırala)}
                className={sürüklenen === video.id ? 'sürükleniyor' : ''}
                onDragStart={() => setSürüklenen(video.id)}
                onDragOver={(olay) => { if (sıralama === 'elle') olay.preventDefault(); }}
                onDrop={(olay) => { olay.preventDefault(); taşı(sürüklenen, video.id); }}
                onDragEnd={() => setSürüklenen('')}
              >
                <td>
                  <input
                    type="checkbox"
                    checked={secili.includes(video.id)}
                    onChange={() => secimiDegistir(video.id)}
                    aria-label={`${video.title} videosunu seç`}
                  />
                </td>
                <td>
                  <b className="siraHucresi">#{(guncelSayfa - 1) * SAYFA_BOYUTU + sıra + 1}</b>
                  {sıralama === 'elle' && onSırala ? (
                    <span className="siraButonlari">
                      <button className="miniBtn" type="button" onClick={() => taşı(video.id, videolar[globalIndis - 1]?.id)} disabled={globalIndis <= 0} aria-label={`${video.title} sırasını yukarı taşı`}>↑</button>
                      <button className="miniBtn" type="button" onClick={() => taşı(video.id, videolar[globalIndis + 1]?.id)} disabled={globalIndis >= videolar.length - 1} aria-label={`${video.title} sırasını aşağı taşı`}>↓</button>
                    </span>
                  ) : null}
                </td>
                <td>
                  <span className="adminVideoSatir">
                    {kapak ? <img className="adminKapak" src={kapak} alt="" loading="lazy" referrerPolicy="no-referrer" /> : <span className="adminKapak adminKapakYok">🎬</span>}
                    <span><b>{video.title}</b><small>{tarih(video.releaseDate)}</small></span>
                  </span>
                </td>
                <td><Pill tone="accent">{video.status}</Pill></td>
                <td>{video.seriesName || video.genre || '—'}</td>
                <td>{video.watched}/{video.episodes}</td>
                <td>
                  <div className="tableActions">
                    <Link className="miniBtn" href={`/yonetim/oyun-duzenle?id=${encodeURIComponent(video.id)}`}>Düzenle</Link>
                    <button className="miniBtn" type="button" onClick={() => onKopyala(video)}>Kopyala</button>
                    <button className="miniBtn danger" type="button" onClick={() => onSil(video)}>Sil</button>
                  </div>
                </td>
              </tr>
              );
            })}
            {!satirlar.length ? (
              <tr>
                <td colSpan="7"><p className="muted">Aramaya uyan video yok. Filtreleri temizleyebilirsin.</p></td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </section>

      <nav className="pager" aria-label="Tablo sayfaları">
        <button className="miniBtn" type="button" disabled={guncelSayfa === 1} onClick={() => setSayfa(guncelSayfa - 1)}>← Önceki</button>
        <span>Sayfa <b>{guncelSayfa}</b> / {toplamSayfa}</span>
        <button className="miniBtn" type="button" disabled={guncelSayfa === toplamSayfa} onClick={() => setSayfa(guncelSayfa + 1)}>Sonraki →</button>
      </nav>
    </>
  );
}
