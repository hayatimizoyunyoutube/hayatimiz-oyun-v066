// Bekleyen yönetim kararlarını tek yerde gösterir. Bu sayfa salt okunur:
// hiçbir kayda yazmaz, yalnızca ilgili karar paneline yönlendirir.

import Link from 'next/link';
import SectionHead from '@/components/ui/SectionHead';

function tekrarSayısı(videolar) {
  const eşleme = new Map();
  (Array.isArray(videolar) ? videolar : []).forEach((video) => {
    const anahtar = [
      String(video?.title || '').trim().toLocaleLowerCase('tr'),
      String(video?.seriesName || '').trim().toLocaleLowerCase('tr'),
      Number(video?.episodes || 0),
    ].join('|');
    eşleme.set(anahtar, (eşleme.get(anahtar) || 0) + 1);
  });
  return [...eşleme.values()].filter((adet) => adet > 1).length;
}

export default function AdminOnayMerkezi({ oneriler = [], cakismaSatirlari = [], videolar = [] }) {
  const kuyruklar = [
    {
      ad: 'İçerik Önerileri',
      ikon: '📨',
      sayı: (Array.isArray(oneriler) ? oneriler : []).length,
      aciklama: 'Editör önerileri arşive yazılmadan önce onay veya ret bekliyor.',
      href: '/yonetim/icerik-onerileri',
    },
    {
      ad: 'Seri Çakışması',
      ikon: '⚖️',
      sayı: (Array.isArray(cakismaSatirlari) ? cakismaSatirlari : []).filter((satır) => !satır?.onayli).length,
      aciklama: 'Birden fazla gerçek YouTube serisi listesinde geçen videolar için karar bekliyor.',
      href: '/yonetim/seri-cakisma',
    },
    {
      ad: 'Tekrar Tespiti',
      ikon: '🧩',
      sayı: tekrarSayısı(videolar),
      aciklama: 'Başlık, seri ve bölüm sayısı aynı olan gerçek kayıtlar için birleştirme kararı bekliyor.',
      href: '/yonetim/veri-sagligi',
    },
  ];
  const toplam = kuyruklar.reduce((sonuç, kuyruk) => sonuç + kuyruk.sayı, 0);

  return (
    <>
      <SectionHead
        title="✅ Onay Merkezi"
        text="Gerçek kayıtlardan üretilen bekleyen kararlar tek listede. Sayfa kendisi onay vermez veya silmez; ilgili panele yönlendirir."
      >
        <span className="badge">{toplam} bekleyen</span>
      </SectionHead>
      <section className="panel onayMerkezi">
        {kuyruklar.map((kuyruk) => (
          <article className="onayKarti" key={kuyruk.href}>
            <div>
              <span className="badge">{kuyruk.sayı} bekleyen</span>
              <h3>{kuyruk.ikon} {kuyruk.ad}</h3>
              <p>{kuyruk.aciklama}</p>
            </div>
            <Link className="btn primary" href={kuyruk.href}>İncele ve Karar Ver →</Link>
          </article>
        ))}
      </section>
      <p className="fieldNote">Sayfa açılırken hiçbir depolama anahtarı değiştirilmez; “İncele ve Karar Ver” yalnızca ilgili yönetim aracına götürür.</p>
    </>
  );
}
