'use client';

// RAWG yanıtı ile formdaki gerçek yerel değerleri alan alan karşılaştırır.
// Hiçbir alan otomatik yazılmaz; yalnızca kullanıcı "Farkları uygula" derse değişir.

import { useMemo, useState } from 'react';

const ALANLAR = [
  ['title', '🎬 Video adı'],
  ['seriesName', '🎞️ Seri'],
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

function rawgDeğeri(oyun, alan) {
  return alan === 'description' ? oyun?.aciklama : oyun?.[alan];
}

function kısa(değer) {
  const metin = String(değer ?? '').trim();
  if (!metin) return '—';
  return metin.length > 64 ? `${metin.slice(0, 64)}…` : metin;
}

export default function AdminRawgKarsilastirma({ form, onCek, onUygula, onBildir }) {
  const [oyun, setOyun] = useState(null);
  const [durum, setDurum] = useState('');

  async function karsilastir() {
    const ad = String(form?.title || '').trim();
    if (!ad) return onBildir('🔍 Karşılaştırma için önce video adını yaz.');
    setDurum('rawg');
    try {
      const sonuç = await onCek(ad);
      if (!sonuç?.title) {
        setOyun(null);
        return onBildir(`⚠️ RAWG'de "${ad}" için kayıt bulunamadı; form değiştirilmedi.`);
      }
      setOyun(sonuç);
      return onBildir(`🔍 RAWG karşılaştırması hazır: ${sonuç.title}`);
    } catch (hata) {
      setOyun(null);
      return onBildir(`⚠️ ${hata.message || 'RAWG karşılaştırması başarısız.'}`);
    } finally {
      setDurum('');
    }
  }

  const satirlar = useMemo(() => {
    if (!oyun) return [];
    return ALANLAR
      .map(([alan, etiket]) => {
        const uzak = String(rawgDeğeri(oyun, alan) ?? '').trim();
        if (!uzak) return null;
        const yerel = String(form?.[alan] ?? '').trim();
        return { alan, etiket, yerel, uzak, farkli: yerel !== uzak };
      })
      .filter(Boolean);
  }, [oyun, form]);

  const farkSayisi = satirlar.filter((satir) => satir.farkli).length;

  function uygula() {
    if (!oyun || !farkSayisi) return;
    const patch = {};
    satirlar.filter((satir) => satir.farkli).forEach((satir) => { patch[satir.alan] = rawgDeğeri(oyun, satir.alan); });
    onUygula(patch, farkSayisi);
    setOyun(null);
  }

  return (
    <div className="panel rawgKarsilastirma full">
      <div className="sectionHead compact">
        <div>
          <h2>🔬 RAWG ↔ Yerel Karşılaştırma</h2>
          <p>Alanlar yan yana gösterilir. Kayıt bulunamazsa veya onaylamazsan form değişmez.</p>
        </div>
        <button className="btn" type="button" disabled={durum === 'rawg'} onClick={karsilastir}>
          {durum === 'rawg' ? '⏳ Sorgulanıyor' : '🔍 Karşılaştır'}
        </button>
      </div>

      {oyun ? (
        <>
          <div className="rawgKarsiTablo">
            <div className="rawgKarsiBaslik"><span>Alan</span><span>Formdaki değer</span><span>RAWG değeri</span><span>Sonuç</span></div>
            {satirlar.map((satir) => (
              <div className={`rawgKarsiSatir${satir.farkli ? ' farkli' : ''}`} key={satir.alan}>
                <span>{satir.etiket}</span>
                <span title={satir.yerel}>{kısa(satir.yerel)}</span>
                <span title={satir.uzak}>{kısa(satir.uzak)}</span>
                <b>{satir.farkli ? 'farklı' : 'aynı'}</b>
              </div>
            ))}
            {!satirlar.length ? <p className="muted">RAWG yanıtında karşılaştırılabilir alan yok.</p> : null}
          </div>
          <div className="actions rawgKarsiActions">
            <button className="btn primary" type="button" disabled={!farkSayisi} onClick={uygula}>✅ {farkSayisi} farkı forma uygula</button>
            <button className="btn" type="button" onClick={() => setOyun(null)}>Vazgeç</button>
          </div>
        </>
      ) : (
        <p className="fieldNote">Henüz karşılaştırma yapılmadı. “Karşılaştır” düğmesi yalnızca sunucudaki RAWG proxy'sini çağırır; API anahtarı tarayıcıya gelmez.</p>
      )}
    </div>
  );
}
