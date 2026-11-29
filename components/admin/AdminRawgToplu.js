'use client';

// Arşivde kapak/tarih/tür/puanı eksik gerçek kayıtları RAWG ile karşılaştırır.
// Sorgu manuel tetiklenir, en fazla 8 kayıt işlenir; hiçbir alan onaysız yazılmaz.

import { useMemo, useState } from 'react';
import SectionHead from '@/components/ui/SectionHead';

const ALANLAR = [
  ['cover', '🖼️ Kapak'],
  ['releaseDate', '📅 Çıkış tarihi'],
  ['genre', '🎮 Tür'],
  ['platforms', '🖥️ Platform'],
  ['score', '⭐ Puan'],
  ['rawgId', '🆔 RAWG ID'],
  ['rawgSlug', '🔗 RAWG slug'],
  ['steamAppId', '🎮 Steam ID'],
  ['description', '📝 Açıklama'],
];
const UZAK_ALAN = { description: 'aciklama' };

function eksikMi(video) {
  return ['cover', 'releaseDate', 'genre', 'score'].some((alan) => !String(video?.[alan] ?? '').trim());
}
function kısa(değer) {
  const metin = String(değer ?? '').trim();
  return !metin ? '—' : (metin.length > 58 ? `${metin.slice(0, 58)}…` : metin);
}

export default function AdminRawgToplu({ videolar = [], onCek, onUygula, onBildir }) {
  const [sonuçlar, setSonuçlar] = useState([]);
  const [secimler, setSecimler] = useState({});
  const [durum, setDurum] = useState('');
  const eksikler = useMemo(() => (Array.isArray(videolar) ? videolar : []).filter(eksikMi), [videolar]);

  async function doğrula() {
    if (!eksikler.length) return onBildir('✅ Eksik meta alanı olan kayıt yok; sorgu yapılmadı.');
    setDurum('rawg');
    const bulunan = [];
    for (const video of eksikler.slice(0, 8)) {
      try {
        const oyun = await onCek(String(video.title || ''));
        if (!oyun?.title) continue;
        const satırlar = ALANLAR
          .map(([alan, etiket]) => {
            const uzak = String(oyun[UZAK_ALAN[alan] || alan] ?? '').trim();
            if (!uzak) return null;
            const yerel = String(video[alan] ?? '').trim();
            return { alan, etiket, yerel, uzak, farkli: yerel !== uzak };
          })
          .filter(Boolean);
        if (satırlar.length) bulunan.push({ videoId: video.id, baslik: video.title, satirlar: satırlar });
      } catch (hata) {
        onBildir(`⚠️ "${video.title}" için RAWG sorgusu başarısız: ${hata.message || 'bilinmeyen hata'}`);
      }
    }
    setSonuçlar(bulunan);
    setSecimler({});
    setDurum('');
    return onBildir(bulunan.length ? `🔍 ${bulunan.length} kayıtta RAWG farkı bulundu; onay bekleniyor.` : 'RAWG farkı bulunamadı; kayıtlar değişmedi.');
  }

  function uygula() {
    const patches = {};
    sonuçlar.forEach((sonuç) => {
      if (!secimler[sonuç.videoId]) return;
      const patch = {};
      sonuç.satirlar.forEach((satir) => { patch[satir.alan] = satir.uzak; });
      patch.metaSource = 'RAWG';
      patches[sonuç.videoId] = patch;
    });
    if (!Object.keys(patches).length) return onBildir('⚠️ Onaylanan fark yok; hiçbir kayıt yazılmadı.');
    onUygula(patches);
    setSonuçlar([]);
    setSecimler({});
  }

  return (
    <section className="panel rawgToplu">
      <SectionHead
        title="🌐 Arşiv Geneli RAWG Doğrulama"
        text="Kapak, çıkış tarihi, tür veya puanı eksik gerçek kayıtlar sunucu proxy'siyle sorgulanır. Farklar onaylanmadan arşive yazılmaz."
      >
        <button className="btn" type="button" disabled={durum === 'rawg'} onClick={doğrula}>
          {durum === 'rawg' ? '⏳ Sorgulanıyor' : '🔍 Eksik Kayıtları Doğrula'}
        </button>
      </SectionHead>
      <p className="dataHealthStatus">{eksikler.length} eksik kayıt • tek seferde en fazla 8 sorgu • API anahtarı tarayıcıya gelmez</p>
      {!sonuçlar.length ? <p className="muted">Henüz doğrulama yapılmadı; örnek fark üretilmez.</p> : null}
      <div className="rawgTopluListe">
        {sonuçlar.map((sonuç) => (
          <article className="rawgTopluKayıt" key={sonuç.videoId}>
            <div className="sectionHead compact">
              <label className="rawgTopluOnay">
                <input
                  type="checkbox"
                  checked={Boolean(secimler[sonuç.videoId])}
                  onChange={(olay) => setSecimler((önceki) => ({ ...önceki, [sonuç.videoId]: olay.target.checked }))}
                  aria-label={`${sonuç.baslik} farklarını onayla`}
                />
                <b>{sonuç.baslik}</b>
              </label>
              <span className="badge">{sonuç.satirlar.length} fark</span>
            </div>
            <div className="rawgTopluSatirlar">
              {sonuç.satirlar.map((satir) => (
                <div key={satir.alan}><span>{satir.etiket}</span><span title={satir.yerel}>{kısa(satir.yerel)}</span><b title={satir.uzak}>{kısa(satir.uzak)}</b></div>
              ))}
            </div>
          </article>
        ))}
      </div>
      {sonuçlar.length ? (
        <div className="actions">
          <button className="btn primary" type="button" onClick={uygula}>✅ Seçilen farkları arşive uygula</button>
          <button className="btn" type="button" onClick={() => { setSonuçlar([]); setSecimler({}); }}>Vazgeç</button>
        </div>
      ) : null}
    </section>
  );
}
