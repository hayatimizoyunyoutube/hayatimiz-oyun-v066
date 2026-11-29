'use client';

// Gerçek son izleme konumu kayıtlarından "kaldığın yerden devam et" paneli.
// Yeni anahtar üretmez; v0.4.8'de yazılan saniye/tarih değerlerini okur.

import Link from 'next/link';
import SectionHead from '@/components/ui/SectionHead';

function zamanEtiketi(saniye) {
  const toplam = Math.max(0, Math.floor(Number(saniye) || 0));
  const saat = Math.floor(toplam / 3600);
  const dakika = Math.floor((toplam % 3600) / 60);
  const saniyeParçası = toplam % 60;
  const iki = (değer) => String(değer).padStart(2, '0');
  return saat ? `${iki(saat)}:${iki(dakika)}:${iki(saniyeParçası)}` : `${iki(dakika)}:${iki(saniyeParçası)}`;
}

export default function DevamEtPaneli({ videolar = [], konumlar = {}, kapakURL, limit = 4, profil = false }) {
  const kayıtlar = Object.entries(konumlar && typeof konumlar === 'object' ? konumlar : {})
    .map(([kimlik, konum]) => {
      const video = videolar.find((kayıt) => String(kayıt.id) === String(kimlik));
      const saniye = Number(konum?.saniye || 0);
      if (!video || saniye <= 0) return null;
      return { video, saniye, tarih: String(konum?.tarih || '') };
    })
    .filter(Boolean)
    .sort((a, b) => b.tarih.localeCompare(a.tarih));

  const görünür = profil ? kayıtlar : kayıtlar.slice(0, Math.max(1, Number(limit) || 4));
  return (
    <section className="panel devamKonumPaneli" aria-label="Son izleme konumları">
      <SectionHead
        title="⏱️ Kaldığın Yerden Devam Et"
        text="Oynatıcıda gerçekten izlediğin saniyeler kaydedilir. Kart açıldığında o ana devam komutu gönderilir; örnek konum üretilmez."
      >
        <span className="badge">{kayıtlar.length} kayıt</span>
      </SectionHead>
      {görünür.length ? (
        <div className="devamKonumGrid">
          {görünür.map(({ video, saniye, tarih }) => {
            const kapak = typeof kapakURL === 'function' ? kapakURL(video) : '';
            return (
              <Link className="devamKonumKarti" key={video.id} href={`/izle?id=${encodeURIComponent(video.id)}&devam=1`}>
                {kapak ? <img src={kapak} alt="" loading="lazy" referrerPolicy="no-referrer" /> : <span className="devamYok">🎬</span>}
                <div>
                  <b>{video.title}</b>
                  <small>▶ {zamanEtiketi(saniye)}{tarih ? ` • ${new Date(tarih).toLocaleDateString('tr-TR')}` : ''}</small>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <p className="muted">Henüz kayıtlı izleme konumu yok. Bir videoyu izlediğinde burada gerçek saniyesiyle görünür.</p>
      )}
    </section>
  );
}
