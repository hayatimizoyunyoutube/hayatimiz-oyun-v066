// Videolar sayfası filtre paneli. Sorgu adları korunur: q, status, genre, series, playlist, sort.
// Form, JavaScript yüklenmezse de çalışır: native GET + clean URL için onSubmit birlikte kullanılır.

import Link from 'next/link';
import { useRef, useState } from 'react';
import { STATUSES, STATUS_EMOJİ } from '@/lib/constants';

export default function FilterPanel({ params, seriesNames, genreNames, playlistler = [], profiller = [], onFiltrele, onProfilKaydet, onProfilUygula, onProfilSil }) {
  const formRef = useRef(null);
  const [profilAdi, setProfilAdi] = useState('');
  const [seciliProfil, setSeciliProfil] = useState('');
  function temizle() {
    const form = formRef.current;
    if (!form) return;
    Array.from(form.elements).forEach((eleman) => {
      if (!eleman.name) return;
      if (eleman instanceof HTMLSelectElement) eleman.selectedIndex = 0;
      else eleman.value = '';
    });
  }
  function kaydet() {
    if (!formRef.current) return;
    if (onProfilKaydet(profilAdi, new FormData(formRef.current))) setProfilAdi('');
  }
  return (
    <form
      key={`${params.toString()}|${playlistler.length}`}
      ref={formRef}
      className="filterPanel"
      action="/oyun-arsivi"
      method="get"
      onSubmit={(olay) => {
        olay.preventDefault();
        const veri = new FormData(olay.currentTarget);
        onFiltrele(veri);
      }}
    >
      <input type="hidden" name="uyari" value="1" />
      <label>🔎 Arama<input className="input" name="q" defaultValue={params.get('q') || ''} placeholder="Video, tür, seri, etiket ara" /></label>
      <label>📌 Durum
        <select className="input" name="status" defaultValue={params.get('status') || ''}>
          <option value="">🌐 Tümü</option>
          {STATUSES.map((durum) => <option key={durum} value={durum}>{STATUS_EMOJİ[durum]} {durum}</option>)}
        </select>
      </label>
      <label>🎭 Tür
        <select className="input" name="genre" defaultValue={params.get('genre') || ''}>
          <option value="">Tümü</option>
          {genreNames.map((tür) => <option key={tür}>{tür}</option>)}
        </select>
      </label>
      <label>🎬 Seri
        <select className="input" name="series" defaultValue={params.get('series') || ''}>
          <option value="">Tümü</option>
          {seriesNames.map((seri) => <option key={seri}>{seri}</option>)}
        </select>
      </label>
      <label>📺 Oynatma Listesi
        <select className="input" name="playlist" defaultValue={params.get('playlist') || ''}>
          <option value="">Tümü</option>
          {playlistler.map((liste) => <option key={liste.id} value={liste.id}>{liste.ad}</option>)}
        </select>
      </label>
      <label>🔤 Sıralama
        <select className="input" name="sort" defaultValue={params.get('sort') || 'newest'}>
          <option value="akilli">🎯 Akıllı sıra</option>
          <option value="az">🔤 A’dan Z’ye</option>
          <option value="za">🔡 Z’den A’ya</option>
          <option value="numeric">🔢 0-9 önce</option>
          <option value="series">🎬 Seri sırasına göre</option>
          <option value="status">📌 Duruma göre</option>
          <option value="new">🗓️ Yeni çıkış önce</option>
          <option value="old">📅 En Eski YouTube Yayını</option>
          <option value="newest">🆕 En Yeni YouTube Yayını (Canlılar Önce)</option>
        </select>
      </label>
      <div className="filterActions">
        <button className="btn primary" type="submit">🔎 Filtrele</button>
        <Link className="btn" href="/oyun-arsivi" onClick={temizle}>🧹 Temizle</Link>
      </div>
      <div className="filterProfiller">
        <label>💾 Profil adı<input className="input" value={profilAdi} onChange={(olay) => setProfilAdi(olay.target.value)} placeholder="Örn: Devam eden RPG" aria-label="Arama profili adı" /></label>
        <button className="btn" type="button" disabled={!profilAdi.trim()} onClick={kaydet}>💾 Filtreyi Kaydet</button>
      </div>
      {profiller.length ? (
        <div className="filterProfilListe">
          <select className="input" value={seciliProfil} onChange={(olay) => setSeciliProfil(olay.target.value)} aria-label="Kayıtlı arama profilleri">
            <option value="">Kayıtlı profiller ({profiller.length})</option>
            {profiller.map((profil) => <option key={profil.id} value={profil.id}>{profil.ad}</option>)}
          </select>
          <button className="btn" type="button" disabled={!seciliProfil} onClick={() => onProfilUygula(seciliProfil)}>▶️ Uygula</button>
          <button className="btn" type="button" disabled={!seciliProfil} onClick={() => { onProfilSil(seciliProfil); setSeciliProfil(''); }}>🗑️ Sil</button>
        </div>
      ) : null}
    </form>
  );
}
