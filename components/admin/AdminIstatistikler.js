'use client';

// Gerçek yerel kayıtlardan üretilen yönetim istatistikleri. Örnek/sahte sayı yok.

import { useMemo } from 'react';
import SectionHead from '@/components/ui/SectionHead';

function sayı(değer) {
  return Number(değer || 0).toLocaleString('tr-TR');
}

function dağılım(kayıtlar, alan, boş = 'Belirtilmedi') {
  const sayaç = new Map();
  kayıtlar.forEach((kayıt) => {
    const vals = String(kayıt?.[alan] || '').split(',').map((v) => v.trim()).filter(Boolean);
    (vals.length ? vals : [boş]).forEach((ad) => sayaç.set(ad, (sayaç.get(ad) || 0) + 1));
  });
  return [...sayaç.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'tr')).slice(0, 8);
}

export default function AdminIstatistikler({ videolar = [], etkinlikler = [], listeler = [], cakismaSayisi = 0, bekleyenOneri = 0 }) {
  const özet = useMemo(() => {
    const izlenen = videolar.filter((v) => ['İzlendi', 'Tamamlandı'].includes(String(v.status || ''))).length;
    const devam = videolar.filter((v) => Number(v.watched || 0) > 0 && Number(v.watched || 0) < Number(v.episodes || 0)).length;
    const eksikKapak = videolar.filter((v) => !String(v.cover || '').trim()).length;
    const buYıl = new Date().getFullYear();
    const buYılEklenen = videolar.filter((v) => String(v.releaseDate || '').slice(0, 4) === String(buYıl)).length;
    return [
      ['🎬 Toplam video', videolar.length],
      ['✅ İzlenen', izlenen],
      ['▶️ Devam eden', devam],
      ['📺 Gerçek liste', listeler.length],
      ['📅 Bu yıl yayın', buYılEklenen],
      ['🖼️ Kapaksız kayıt', eksikKapak],
      ['⚖️ Çakışma', cakismaSayisi],
      ['📨 Bekleyen öneri', bekleyenOneri],
      ['🗓️ Planlı yayın', etkinlikler.length],
    ];
  }, [videolar, etkinlikler, listeler, cakismaSayisi, bekleyenOneri]);

  const türler = useMemo(() => dağılım(videolar, 'genre'), [videolar]);
  const seriler = useMemo(() => dağılım(videolar, 'seriesName'), [videolar]);
  const yıllar = useMemo(() => {
    const sayaç = new Map();
    videolar.forEach((v) => {
      const yıl = String(v.releaseDate || '').slice(0, 4);
      if (/^\d{4}$/.test(yıl)) sayaç.set(yıl, (sayaç.get(yıl) || 0) + 1);
    });
    return [...sayaç.entries()].sort((a, b) => b[0].localeCompare(a[0])).slice(0, 8);
  }, [videolar]);

  function Çubuklar({ satirlar }) {
    const enYüksek = Math.max(1, ...satirlar.map(([, değer]) => değer));
    return (
      <div className="istatistikCubuklar">
        {satirlar.map(([ad, değer]) => (
          <div className="istatistikSatir" key={ad}>
            <span title={ad}>{ad}</span>
            <div className="istatistikIz"><i style={{ width: `${Math.max(4, Math.round((değer / enYüksek) * 100))}%` }} /></div>
            <b>{sayı(değer)}</b>
          </div>
        ))}
      </div>
    );
  }

  return (
    <>
      <SectionHead
        title="📊 İstatistikler"
        text="Tüm değerler mevcut video, yayın ve liste kayıtlarından hesaplanır; örnek veya tahmini sayı kullanılmaz."
      >
        <span className="badge">{sayı(videolar.length)} kayıt</span>
      </SectionHead>

      <section className="panel istatistikKartlar">
        {özet.map(([etiket, değer]) => (
          <article className="istatistikKart" key={etiket}>
            <small>{etiket}</small>
            <b>{sayı(değer)}</b>
          </article>
        ))}
      </section>

      <div className="istatistikGrid">
        <section className="panel"><h2>🎮 Tür dağılımı</h2>{türler.length ? <Çubuklar satirlar={türler} /> : <p className="muted">Tür girilmiş video yok.</p>}</section>
        <section className="panel"><h2>🎬 Seri dağılımı</h2>{seriler.length ? <Çubuklar satirlar={seriler} /> : <p className="muted">Seri atanmış video yok.</p>}</section>
        <section className="panel"><h2>📅 Yayın yılı</h2>{yıllar.length ? <Çubuklar satirlar={yıllar} /> : <p className="muted">Geçerli çıkış tarihi yok.</p>}</section>
      </div>
    </>
  );
}
