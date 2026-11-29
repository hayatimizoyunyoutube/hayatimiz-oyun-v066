'use client';

// /izle sayfasında gerçek zaman damgalı notlardan YouTube açıklama taslağı üretir.
// Metin yalnızca ekranda gösterilir; depolamaya veya uzak servise yazmaz.

import { useState } from 'react';
import { tarih } from '@/lib/utils';

function zamanEtiketi(saniye) {
  const toplam = Math.max(0, Math.floor(Number(saniye) || 0));
  const saat = Math.floor(toplam / 3600);
  const dakika = Math.floor((toplam % 3600) / 60);
  const saniyeParçası = toplam % 60;
  const iki = (değer) => String(değer).padStart(2, '0');
  return saat ? `${iki(saat)}:${iki(dakika)}:${iki(saniyeParçası)}` : `${iki(dakika)}:${iki(saniyeParçası)}`;
}

export default function AciklamaTaslagi({ video, notlar = [] }) {
  const [taslak, setTaslak] = useState('');
  const [kopyaDurumu, setKopyaDurumu] = useState('');

  if (!video) return null;

  const kayıtlar = notlar
    .filter((not) => not.videoId === video.id)
    .sort((a, b) => Number(a.saniye || 0) - Number(b.saniye || 0));

  function oluştur() {
    const satırlar = [`🎬 ${video.title}`];
    if (video.seriesName) satırlar.push(`🎮 Seri: ${video.seriesName}`);
    if (video.status) satırlar.push(`📌 Durum: ${video.status}`);
    if (video.genre) satırlar.push(`🎯 Tür: ${video.genre}`);
    if (video.releaseDate) satırlar.push(`📅 Yayın: ${tarih(String(video.releaseDate).slice(0, 10))}`);
    if (Number(video.episodes) > 0) satırlar.push(`▶️ Bölüm: ${video.watched || 0}/${video.episodes}`);
    if (video.description) satırlar.push('', video.description);
    if (kayıtlar.length) {
      satırlar.push('', '⏱️ Bölüm Zamanları');
      kayıtlar.forEach((not) => satırlar.push(`${zamanEtiketi(not.saniye)} — ${not.metin}`));
    } else {
      satırlar.push('', '⏱️ Bölüm zamanları için bu videoya not ekle.');
    }
    const etiketler = String(video.tags || '').split(',').map((etiket) => etiket.trim()).filter(Boolean);
    if (etiketler.length) satırlar.push('', etiketler.map((etiket) => `#${String(etiket).replace(/\s+/g, '')}`).join(' '));
    satırlar.push('', '#HayatımızOyun');
    setTaslak(satırlar.join('\n'));
    setKopyaDurumu('');
  }

  async function kopyala() {
    if (!taslak) return;
    try {
      await navigator.clipboard.writeText(taslak);
      setKopyaDurumu('✅ Taslak panoya kopyalandı.');
    } catch {
      setKopyaDurumu('⚠️ Otomatik kopyalama kullanılamadı; metni seçerek kopyalayabilirsin.');
    }
  }

  return (
    <section className="panel aciklamaTaslagi" aria-label="Açıklama taslağı">
      <div className="sectionHead compact">
        <div>
          <h2>📄 Açıklama Taslağı</h2>
          <p>Bu videonun gerçek alanları ve {kayıtlar.length} zaman damgalı notuyla metin oluşturur. Hiçbir yere kaydetmez.</p>
        </div>
        <span className="badge">{kayıtlar.length} not</span>
      </div>
      <div className="actions">
        <button className="btn primary" type="button" onClick={oluştur}>✨ Taslağı Oluştur</button>
        <button className="btn" type="button" disabled={!taslak} onClick={kopyala}>📋 Kopyala</button>
      </div>
      {taslak ? (
        <>
          <textarea
            className="input aciklamaMetin"
            readOnly
            rows="12"
            value={taslak}
            aria-label="Oluşturulan açıklama taslağı"
            onFocus={(olay) => olay.target.select()}
          />
          <small className="fieldNote" role="status">{kopyaDurumu || 'Metin gerçek kayıtlardan üretildi; düzenleyip yayına hazırlayabilirsin.'}</small>
        </>
      ) : (
        <p className="fieldNote">Taslak oluşturulmadı; mevcut kayıtlar değiştirilmedi.</p>
      )}
    </section>
  );
}
