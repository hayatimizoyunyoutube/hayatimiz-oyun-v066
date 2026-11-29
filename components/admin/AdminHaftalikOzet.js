'use client';

// Son 7 günün gerçek kayıtlardan özeti. Hiçbir sayı örneklenmez veya tahmin edilmez.
// Tarihi olmayan kayıtlar sayılmaz; yayınlar yalnızca önümüzdeki 7 günde varsa listelenir.

import { useMemo } from 'react';
import { dosyaİndir, tarih } from '@/lib/utils';

const GUNLER = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];

function isoGun(değer) {
  const metin = String(değer || '');
  return /^\d{4}-\d{2}-\d{2}/.test(metin) ? metin.slice(0, 10) : '';
}

function saat(değer) {
  const metin = String(değer || '');
  return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(metin) ? metin.slice(11, 16) : '';
}

export default function AdminHaftalikOzet({ aktiviteler = [], etkinlikler = [], videolar = [], videoNotlari = [], favoriler = [], izlemeListesi = [], oneriler = [], onBildir }) {
  const ozet = useMemo(() => {
    const simdi = new Date();
    const baslangic = new Date(simdi);
    baslangic.setHours(0, 0, 0, 0);
    baslangic.setDate(baslangic.getDate() - 6);
    const bitis = new Date(simdi);
    bitis.setHours(23, 59, 59, 999);
    const sonraki = new Date(simdi);
    sonraki.setDate(sonraki.getDate() + 7);
    sonraki.setHours(23, 59, 59, 999);

    const aralikta = (değer, üst) => {
      const zaman = Date.parse(String(değer || ''));
      return Number.isFinite(zaman) && zaman >= baslangic.getTime() && zaman <= üst.getTime();
    };

    const gunler = Array.from({ length: 7 }, (_, indis) => {
      const gun = new Date(baslangic);
      gun.setDate(baslangic.getDate() + indis);
      const anahtar = `${gun.getFullYear()}-${String(gun.getMonth() + 1).padStart(2, '0')}-${String(gun.getDate()).padStart(2, '0')}`;
      return { anahtar, etiket: GUNLER[gun.getDay()], sayi: 0 };
    });
    const haftalik = (Array.isArray(aktiviteler) ? aktiviteler : []).filter((kayıt) => aralikta(kayıt?.tarih, bitis));
    haftalik.forEach((kayıt) => {
      const gun = gunler.find((satir) => satir.anahtar === isoGun(kayıt?.tarih));
      if (gun) gun.sayi += 1;
    });
    const yaklasan = (Array.isArray(etkinlikler) ? etkinlikler : [])
      .filter((kayıt) => aralikta(kayıt?.date, sonraki))
      .sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')));

    return {
      olusturma: simdi.toISOString(),
      baslangic: baslangic.toISOString(),
      bitis: bitis.toISOString(),
      gunler,
      enYuksek: Math.max(1, ...gunler.map((gun) => gun.sayi)),
      islemSayisi: haftalik.length,
      notSayisi: (Array.isArray(videoNotlari) ? videoNotlari : []).filter((kayıt) => aralikta(kayıt?.tarih, bitis)).length,
      oneriSayisi: (Array.isArray(oneriler) ? oneriler : []).filter((kayıt) => aralikta(kayıt?.tarih, bitis)).length,
      yaklasan,
      tamamlanan: videolar.filter((video) => /tamamland/i.test(String(video.status || ''))).length,
      toplamVideo: videolar.length,
      favoriSayisi: (Array.isArray(favoriler) ? favoriler : []).length,
      listeSayisi: (Array.isArray(izlemeListesi) ? izlemeListesi : []).length,
      sonIslemler: haftalik.slice(0, 8),
    };
  }, [aktiviteler, etkinlikler, videolar, videoNotlari, favoriler, izlemeListesi, oneriler]);

  const kartlar = [
    ['🧾', 'Haftalık işlem', ozet.islemSayisi],
    ['🕒', 'Yeni video notu', ozet.notSayisi],
    ['📨', 'Yeni içerik önerisi', ozet.oneriSayisi],
    ['📅', 'Önümüzdeki 7 gün', ozet.yaklasan.length],
    ['✅', 'Tamamlanan video', `${ozet.tamamlanan}/${ozet.toplamVideo}`],
    ['⭐', 'Favori / liste', `${ozet.favoriSayisi}/${ozet.listeSayisi}`],
  ];

  const dosyaAdı = `hyo-haftalik-ozet-${ozet.baslangic.slice(0, 10)}`;
  function jsonDisa() {
    const dosya = {
      tur: 'haftalik-ozet',
      aralik: { baslangic: ozet.baslangic, bitis: ozet.bitis },
      olusturma: ozet.olusturma,
      kartlar: kartlar.map(([, etiket, değer]) => ({ etiket, değer })),
      gunler: ozet.gunler,
      islemler: ozet.sonIslemler,
      yayinlar: ozet.yaklasan,
    };
    dosyaİndir(`${dosyaAdı}.json`, JSON.stringify(dosya, null, 2), 'application/json;charset=utf-8');
    if (onBildir) onBildir('💾 Haftalık özet indirildi; yalnızca gerçek kayıtlar.');
  }
  function csvAlan(değer) {
    return `"${String(değer ?? '').replace(/"/g, '""')}"`;
  }
  function csvDisa() {
    const satirlar = [
      ['Bölüm', 'Etiket', 'Değer'],
      ...kartlar.map(([, etiket, değer]) => ['Özet', etiket, değer]),
      ['Bölüm', 'Gün', 'İşlem'],
      ...ozet.gunler.map((gun) => ['Günlük', gun.anahtar, gun.sayi]),
      ['Bölüm', 'Olay', 'Detay / Tarih'],
      ...ozet.sonIslemler.map((kayıt) => ['İşlem', kayıt.olay || '', `${kayıt.detay || ''} ${kayıt.tarih || ''}`.trim()]),
      ['Bölüm', 'Yayın', 'Tarih'],
      ...ozet.yaklasan.map((kayıt) => ['Yayın', kayıt.title || '', kayıt.date || '']),
    ];
    const içerik = `\ufeff${satirlar.map((satir) => satir.map(csvAlan).join(',')).join('\r\n')}`;
    dosyaİndir(`${dosyaAdı}.csv`, içerik, 'text/csv;charset=utf-8');
    if (onBildir) onBildir('📄 Haftalık özet CSV olarak indirildi.');
  }

  return (
    <div className="haftalikOzet">
      <section className="panel">
        <div className="sectionHead compact">
          <div>
            <h2>📊 Son 7 Günün Özeti</h2>
            <p>Tüm değerler yerel aktivite, not, öneri ve yayın kayıtlarından hesaplanır.</p>
          </div>
          <span className="badge">{ozet.islemSayisi} işlem</span>
          <div className="actions">
            <button className="btn" type="button" onClick={jsonDisa}>💾 JSON İndir</button>
            <button className="btn" type="button" onClick={csvDisa}>📄 CSV İndir</button>
          </div>
        </div>
        <div className="ozetKartlar">
          {kartlar.map(([ikon, etiket, değer]) => (
            <article className="ozetKart" key={etiket}>
              <span>{ikon}</span>
              <b>{değer}</b>
              <small>{etiket}</small>
            </article>
          ))}
        </div>
        <div className="ozetGrafik" aria-label="Günlük işlem dağılımı">
          {ozet.gunler.map((gun) => (
            <div className="ozetGrafikGun" key={gun.anahtar}>
              <div className="ozetCubukKutu">
                <div className="ozetCubuk" style={{ height: `${Math.round((gun.sayi / ozet.enYuksek) * 100)}%` }} title={`${gun.sayi} işlem`} />
              </div>
              <b>{gun.sayi}</b>
              <small>{gun.etiket}</small>
            </div>
          ))}
        </div>
      </section>

      <section className="panel">
        <div className="sectionHead compact">
          <div>
            <h2>🧾 Bu Hafta Kaydedilen İşlemler</h2>
            <p>Aktivite kayıtları son 7 güne göre filtrelenir; en fazla 8 satır gösterilir.</p>
          </div>
          <span className="badge">{ozet.sonIslemler.length} satır</span>
        </div>
        <div className="ozetListe">
          {ozet.sonIslemler.map((kayıt) => (
            <article className="ozetSatir" key={kayıt.id || `${kayıt.tarih}-${kayıt.olay}`}>
              <b>{kayıt.olay}</b>
              <span>{kayıt.detay || kayıt.aktör || '—'}</span>
              <small>{isoGun(kayıt.tarih) ? tarih(isoGun(kayıt.tarih)) : 'Tarih yok'}{saat(kayıt.tarih) ? ` ${saat(kayıt.tarih)}` : ''}</small>
            </article>
          ))}
          {!ozet.sonIslemler.length ? <p className="muted">Bu hafta kayıtlı işlem yok; örnek veri üretilmez.</p> : null}
        </div>
      </section>

      <section className="panel">
        <div className="sectionHead compact">
          <div>
            <h2>📅 Önümüzdeki 7 Gün</h2>
            <p>Takvime gerçek olarak eklenmiş yayınlar listelenir.</p>
          </div>
          <span className="badge">{ozet.yaklasan.length} yayın</span>
        </div>
        <div className="ozetListe">
          {ozet.yaklasan.map((kayıt) => (
            <article className="ozetSatir" key={kayıt.id || kayıt.date}>
              <b>{kayıt.title || 'Başlıksız yayın'}</b>
              <span>{kayıt.videoId || kayıt.seriesName || 'Yayın kaydı'}</span>
              <small>{tarih(kayıt.date)}</small>
            </article>
          ))}
          {!ozet.yaklasan.length ? <p className="muted">Önümüzdeki 7 günde kayıtlı yayın yok.</p> : null}
        </div>
      </section>
    </div>
  );
}
