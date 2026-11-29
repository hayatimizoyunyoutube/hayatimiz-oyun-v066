'use client';

// Gerçek API uç noktalarına tek seferlik istek atar; sonuçları gösterir, hiçbir şey yazmaz.
// Gerçek kayıt yoksa istek atılmaz ve "atlandı" olarak işaretlenir; hazır değer üretilmez.

import { useState } from 'react';
import SectionHead from '@/components/ui/SectionHead';

function etiket(sonuç) {
  if (sonuç.durum === 'çalışıyor') return '✅ Çalışıyor';
  if (sonuç.durum === 'hata') return '⚠️ Hata';
  return '⏭️ Atlandı';
}

export default function AdminApiSagligi({ videolar = [], onBildir }) {
  const [sonuçlar, setSonuçlar] = useState([]);
  const [taraniyor, setTaraniyor] = useState(false);
  const [sonTarama, setSonTarama] = useState('');

  async function tara() {
    const kayıtlar = Array.isArray(videolar) ? videolar : [];
    const oyunAdı = String(kayıtlar.find((video) => String(video?.title || '').trim())?.title || '').trim();
    const playlist = String(kayıtlar.find((video) => String(video?.playlistUrl || '').trim())?.playlistUrl || '').trim();
    const hedefler = [
      { api: '🗄️ Supabase', yol: '/api/supabase/durum', not: (json) => (json.sayilar ? `${Object.values(json.sayilar).reduce((a, b) => a + Number(b || 0), 0)} satır okundu` : '') },
      { api: '🎮 RAWG', yol: oyunAdı ? `/api/rawg?ad=${encodeURIComponent(oyunAdı)}` : '', not: (json) => (json.kaynak ? `Kaynak: ${json.kaynak}` : ''), gerekçe: oyunAdı ? '' : 'Arşivde adı dolu gerçek oyun yok; istek yapılmadı.' },
      { api: '▶️ YouTube', yol: playlist ? `/api/youtube?playlist=${encodeURIComponent(playlist)}` : '', not: (json) => (json.videoSayisi !== undefined ? `${json.videoSayisi} video okundu` : ''), gerekçe: playlist ? '' : 'Arşivde gerçek playlist bağlantısı yok; istek yapılmadı.' },
    ];
    setTaraniyor(true);
    const bulgular = [];
    for (const hedef of hedefler) {
      if (!hedef.yol) {
        bulgular.push({ api: hedef.api, durum: 'atlandi', http: '—', ms: '—', mesaj: hedef.gerekçe, not: '' });
        continue;
      }
      try {
        const başlangıç = performance.now();
        const cevap = await fetch(hedef.yol, { cache: 'no-store' });
        const json = await cevap.json().catch(() => ({}));
        const ms = Math.round(performance.now() - başlangıç);
        const iyi = cevap.ok && json.ok !== false;
        bulgular.push({
          api: hedef.api,
          durum: iyi ? 'çalışıyor' : 'hata',
          http: `HTTP ${cevap.status}`,
          ms: `${ms} ms`,
          mesaj: String(json.mesaj || (iyi ? 'Yanıt alındı.' : 'Yanıt okunamadı.')),
          not: hedef.not(json),
        });
      } catch (hata) {
        bulgular.push({ api: hedef.api, durum: 'hata', http: '—', ms: '—', mesaj: String(hata?.message || 'Uç noktaya ulaşılamadı.'), not: '' });
      }
    }
    setSonuçlar(bulgular);
    setSonTarama(new Date().toLocaleString('tr-TR'));
    setTaraniyor(false);
    const hatalar = bulgular.filter((bulgu) => bulgu.durum === 'hata').length;
    onBildir(hatalar ? `⚠️ ${hatalar} API uç noktası hata verdi; detaylar panelde.` : '✅ API taraması tamamlandı.');
  }

  return (
    <section className="panel apiSagligi">
      <SectionHead
        title="🔌 API Sağlığı"
        text="Supabase, RAWG ve YouTube uç noktaları gerçek arşiv kayıtlarıyla tek seferde sorgulanır. Panel salt okunur; anahtarlar tarayıcıya gelmez."
      >
        <button className="btn" type="button" disabled={taraniyor} onClick={tara}>
          {taraniyor ? '⏳ Taranıyor' : '🔍 API Sağlığını Tara'}
        </button>
      </SectionHead>
      <p className="dataHealthStatus">{sonTarama ? `Son tarama: ${sonTarama}` : 'Henüz tarama yapılmadı; hazır durum gösterilmez.'}</p>
      {!sonuçlar.length ? <p className="muted">Tarama yapıldığında gerçek HTTP sonuçları burada listelenir.</p> : null}
      <div className="apiSagligiListe">
        {sonuçlar.map((bulgu) => (
          <article className={`apiSagligiSatir ${bulgu.durum}`} key={bulgu.api}>
            <b>{bulgu.api}</b>
            <span className="apiDurum">{etiket(bulgu)}</span>
            <span>{bulgu.http}</span>
            <span>{bulgu.ms}</span>
            <span className="apiMesaj">{bulgu.mesaj}{bulgu.not ? ` • ${bulgu.not}` : ''}</span>
          </article>
        ))}
      </div>
    </section>
  );
}
