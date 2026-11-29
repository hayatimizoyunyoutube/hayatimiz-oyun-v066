'use client';

// Yönetim paneli oynatma listeleri. Gerçek YouTube listelerini (yoksa yerel
// türetilmiş listeleri) sıralar; arama, sürükle-bırak ve ↑/↓ kontrolleri vardır.

import Link from 'next/link';
import { useMemo, useState } from 'react';
import SectionHead from '@/components/ui/SectionHead';
import StatCard from '@/components/ui/StatCard';
import { videoKapağı } from '@/lib/youtubeListeler';

export default function AdminPlaylistManager({ listeler, onSırala, onDüzenle, onSil, onYenile, listeDurum }) {
  const [arama, setArama] = useState('');
  const [sürüklenen, setSürüklenen] = useState('');
  const [düzenlenenId, setDüzenlenenId] = useState('');
  const [yeniAd, setYeniAd] = useState('');
  const kayıtlar = Array.isArray(listeler) ? listeler : [];
  const filtreli = useMemo(() => {
    const terim = arama.trim().toLocaleLowerCase('tr');
    return terim ? kayıtlar.filter((liste) => String(liste.ad || '').toLocaleLowerCase('tr').includes(terim)) : kayıtlar;
  }, [kayıtlar, arama]);
  const gerçekSayısı = kayıtlar.filter((liste) => liste.kaynak === 'YouTube').length;

  function taşı(kaynakId, hedefId) {
    if (!kaynakId || !hedefId || kaynakId === hedefId) return;
    const ids = kayıtlar.map((liste) => String(liste.id || ''));
    const kaynak = ids.indexOf(kaynakId);
    const hedef = ids.indexOf(hedefId);
    if (kaynak < 0 || hedef < 0) return;
    const [taşınan] = ids.splice(kaynak, 1);
    ids.splice(hedef, 0, taşınan);
    setSürüklenen('');
    onSırala(ids);
  }

  function düzenlemeyiBaşlat(liste) {
    setDüzenlenenId(String(liste.id || ''));
    setYeniAd(String(liste.ad || ''));
  }

  function düzenlemeyiKaydet() {
    if (!düzenlenenId) return;
    onDüzenle(düzenlenenId, yeniAd);
    setDüzenlenenId('');
    setYeniAd('');
  }

  function listeyiSil(liste) {
    if (!window.confirm(`"${liste.ad}" oynatma listesi yerel görünümden kaldırılacak. YouTube'daki liste silinmeyecek. Devam edilsin mi?`)) return;
    onSil(liste.id);
  }

  return (
    <>
      <SectionHead
        title="📺 Oynatma Listeleri"
        text={`${kayıtlar.length} liste • ${gerçekSayısı} gerçek YouTube listesi. Sıralamayı sürükle-bırak veya ↑/↓ ile değiştir; ✏️ Düzenle ve 🗑️ Sil yalnızca yerel görünümü değiştirir, YouTube kaynağına dokunmaz.`}
      >
        <Link className="btn" href="/koleksiyonlar">🗂️ Public Koleksiyonlar</Link>
        <button className="btn primary" type="button" disabled={Boolean(listeDurum)} onClick={onYenile}>
          {listeDurum || '🔄 YouTube Listelerini Çek'}
        </button>
      </SectionHead>
      <section className="seriesStats">
        <StatCard value={kayıtlar.length} label="📺 Liste" />
        <StatCard value={gerçekSayısı} label="🌐 Gerçek YouTube" />
        <StatCard value={filtreli.length} label="🔎 Görünen" />
      </section>
      <section className="panel">
        <label className="field">
          🔎 Oynatma listesi ara
          <input
            className="input"
            value={arama}
            onChange={(olay) => setArama(olay.target.value)}
            placeholder="Liste adı"
            aria-label="Yönetimde oynatma listesi ara"
          />
        </label>
        <ol className="previewList listeSiralama">
          {filtreli.map((liste) => {
            const globalIndis = kayıtlar.findIndex((kayıt) => kayıt.id === liste.id);
            const youtubeUrl = String(liste.youtubeUrl || '');
            const kapak = String(liste.kapak || '').trim() || (liste.videolar || []).map(videoKapağı).find(Boolean) || '';
            return (
              <li
                key={liste.id}
                draggable={düzenlenenId !== String(liste.id)}
                className={sürüklenen === liste.id ? 'sürükleniyor' : ''}
                onDragStart={() => setSürüklenen(liste.id)}
                onDragOver={(olay) => olay.preventDefault()}
                onDrop={(olay) => { olay.preventDefault(); taşı(sürüklenen, liste.id); }}
                onDragEnd={() => setSürüklenen('')}
              >
                <span className="listeKapakSatir">
                  {kapak ? <img className="adminKapak" src={kapak} alt="" loading="lazy" referrerPolicy="no-referrer" /> : <span className="adminKapak adminKapakYok">🎬</span>}
                  <span className="listeAd">
                    ☰ <b>{globalIndis + 1}</b> {liste.ad}
                    <small> • {liste.seri ? 'Seri' : 'Oyun/sezon'} • {liste.videoSayisi ?? (liste.videolar || []).length} video</small>
                  </span>
                </span>
                <span className="siraButonlari">
                  <button className="miniBtn" type="button" disabled={globalIndis <= 0} onClick={() => taşı(liste.id, kayıtlar[globalIndis - 1]?.id)} aria-label={`${liste.ad} listesini yukarı taşı`}>↑</button>
                  <button className="miniBtn" type="button" disabled={globalIndis >= kayıtlar.length - 1} onClick={() => taşı(liste.id, kayıtlar[globalIndis + 1]?.id)} aria-label={`${liste.ad} listesini aşağı taşı`}>↓</button>
                  {youtubeUrl ? <a className="miniBtn" href={youtubeUrl} target="_blank" rel="noreferrer">YouTube ↗</a> : <small>Yerel liste</small>}
                </span>
                {düzenlenenId === String(liste.id) ? (
                  <span className="tableActions previewActions">
                    <input
                      className="input listeAdInput"
                      value={yeniAd}
                      onChange={(olay) => setYeniAd(olay.target.value)}
                      onKeyDown={(olay) => { if (olay.key === 'Enter') düzenlemeyiKaydet(); }}
                      aria-label={`${liste.ad} liste adını düzenle`}
                    />
                    <button className="miniBtn" type="button" onClick={düzenlemeyiKaydet}>💾 Kaydet</button>
                    <button className="miniBtn" type="button" onClick={() => { setDüzenlenenId(''); setYeniAd(''); }}>✖ İptal</button>
                  </span>
                ) : (
                  <span className="tableActions previewActions">
                    <button className="miniBtn" type="button" onClick={() => düzenlemeyiBaşlat(liste)}>✏️ Düzenle</button>
                    <button className="miniBtn danger" type="button" onClick={() => listeyiSil(liste)}>🗑️ Sil</button>
                  </span>
                )}
              </li>
            );
          })}
        </ol>
        {!filtreli.length ? <p className="muted">Aramaya uyan liste yok. YouTube listelerini çekerek gerçek kayıtları getirebilirsin.</p> : null}
      </section>
    </>
  );
}
