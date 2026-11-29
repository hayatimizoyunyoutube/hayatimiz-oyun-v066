'use client';

// Gerçek zaman damgalı notları video bazında kronolojik deftere çevirir.
// Markdown/CSV yalnızca tarayıcıda indirilir; hiçbir depolama anahtarına yazmaz.

import { useState } from 'react';
import SectionHead from '@/components/ui/SectionHead';
import { dosyaİndir, tarih } from '@/lib/utils';

function zamanEtiketi(saniye) {
  const toplam = Math.max(0, Math.floor(Number(saniye) || 0));
  const saat = Math.floor(toplam / 3600);
  const dakika = Math.floor((toplam % 3600) / 60);
  const saniyeParçası = toplam % 60;
  const iki = (değer) => String(değer).padStart(2, '0');
  return saat ? `${iki(saat)}:${iki(dakika)}:${iki(saniyeParçası)}` : `${iki(dakika)}:${iki(saniyeParçası)}`;
}

function csvAlan(değer) {
  const metin = String(değer ?? '');
  return /[;"\r\n]/.test(metin) ? `"${metin.replace(/"/g, '""')}"` : metin;
}

function markdown(gruplar, notSayısı) {
  const satırlar = ['# 📒 Not Defterim', '', `> ${notSayısı} gerçek not • ${gruplar.length} video`];
  gruplar.forEach(({ video, kayıtlar }) => {
    satırlar.push('', `## 🎬 ${video.title}`);
    if (video.seriesName) satırlar.push(`🎮 Seri: ${video.seriesName}`);
    kayıtlar.forEach((not) => {
      const tarihEtiketi = not.tarih ? ` • ${tarih(String(not.tarih).slice(0, 10))}` : '';
      satırlar.push(`- ${zamanEtiketi(not.saniye)} — ${not.metin}${tarihEtiketi}`);
    });
  });
  return `${satırlar.join('\n')}\n`;
}

function csv(gruplar) {
  const satırlar = [['Video', 'Seri', 'Saniye', 'Zaman', 'Not', 'Tarih']];
  gruplar.forEach(({ video, kayıtlar }) => {
    kayıtlar.forEach((not) => {
      satırlar.push([
        video.title,
        video.seriesName || '',
        Math.max(0, Math.floor(Number(not.saniye) || 0)),
        zamanEtiketi(not.saniye),
        not.metin,
        String(not.tarih || '').slice(0, 10),
      ]);
    });
  });
  return `\uFEFF${satırlar.map((satır) => satır.map(csvAlan).join(';')).join('\r\n')}\r\n`;
}

export default function NotDefteri({ videolar = [], notlar = [], konumlar = {} }) {
  const [durum, setDurum] = useState('');
  const gruplar = (Array.isArray(notlar) ? notlar : []).reduce((harita, not) => {
    const video = (Array.isArray(videolar) ? videolar : []).find((kayıt) => kayıt.id === not?.videoId);
    if (!video) return harita;
    if (!harita.has(video.id)) harita.set(video.id, { video, kayıtlar: [] });
    harita.get(video.id).kayıtlar.push(not);
    return harita;
  }, new Map());
  const düzenli = [...gruplar.values()]
    .map((grup) => ({
      ...grup,
      kayıtlar: [...grup.kayıtlar].sort((a, b) => Number(a.saniye || 0) - Number(b.saniye || 0)
        || String(a.tarih || '').localeCompare(String(b.tarih || ''))),
    }))
    .sort((a, b) => String(a.video.title || '').localeCompare(String(b.video.title || ''), 'tr'));
  const notSayısı = düzenli.reduce((toplam, grup) => toplam + grup.kayıtlar.length, 0);
  const dosyaAdı = (uzantı) => `hayatimiz-oyun-notlar-${new Date().toISOString().slice(0, 10)}.${uzantı}`;

  function indir(tip, grup = null) {
    const kaynak = grup ? [grup] : düzenli;
    const adet = kaynak.reduce((toplam, satır) => toplam + satır.kayıtlar.length, 0);
    if (!adet) return;
    const içerik = tip === 'md' ? markdown(kaynak, adet) : csv(kaynak);
    dosyaİndir(dosyaAdı(tip), içerik, tip === 'md' ? 'text/markdown;charset=utf-8' : 'text/csv;charset=utf-8');
    setDurum(`${adet} gerçek not ${tip === 'md' ? 'Markdown' : 'CSV'} dosyasına indirildi.`);
  }

  return (
    <section className="panel notDefteri" aria-label="Not defteri">
      <SectionHead title="📒 Not Defterim" text={`Arşivdeki gerçek videolara bağlı ${notSayısı} not kronolojik sırayla listelenir. İndirme dosyayı oluşturur; kayıtları değiştirmez.`}>
        <div className="actions">
          <button className="btn" type="button" disabled={!notSayısı} onClick={() => indir('md')}>⬇️ Tümünü Markdown İndir</button>
          <button className="btn" type="button" disabled={!notSayısı} onClick={() => indir('csv')}>⬇️ Tümünü CSV İndir</button>
        </div>
      </SectionHead>
      {durum ? <p className="fieldNote" role="status">{durum}</p> : null}
      {düzenli.length ? (
        <div className="notDefteriGruplar">
          {düzenli.map((grup) => (
            <article className="notDefteriGrup" key={grup.video.id}>
              <div className="notDefteriGrupBaslik">
                <div>
                  <b>🎬 {grup.video.title}</b>
                  <small>{grup.video.seriesName ? `🎮 ${grup.video.seriesName} • ` : ''}{grup.kayıtlar.length} not</small>
                </div>
                <div className="actions">
                  <button className="miniBtn" type="button" onClick={() => indir('md', grup)} aria-label={`${grup.video.title} notlarını Markdown indir`}>MD</button>
                  <button className="miniBtn" type="button" onClick={() => indir('csv', grup)} aria-label={`${grup.video.title} notlarını CSV indir`}>CSV</button>
                </div>
              </div>
              <div className="notDefteriSatirlar">
                {grup.kayıtlar.map((not) => (
                  <p key={not.id || `${not.videoId}-${not.saniye}-${not.metin}`}>
                    <code>{zamanEtiketi(not.saniye)}</code>
                    <span>{not.metin}</span>
                    {konumlar?.[grup.video.id]?.saniye ? <small>⏱️ {zamanEtiketi(konumlar[grup.video.id].saniye)}</small> : null}
                  </p>
                ))}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <p className="muted">Arşivdeki bir videoya bağlı gerçek not yok. Not eklediğinde burada ve indirme dosyalarında görünür.</p>
      )}
    </section>
  );
}
