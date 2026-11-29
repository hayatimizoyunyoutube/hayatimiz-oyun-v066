'use client';

// /izle içinde gerçek izleme sırasından sonraki bölümü önerir.
// Kayıtlı konum varsa bölüm o saniyeden devam eder; örnek bölüm üretilmez.

import SectionHead from '@/components/ui/SectionHead';

function zamanEtiketi(saniye) {
  const toplam = Math.max(0, Math.floor(Number(saniye) || 0));
  const saat = Math.floor(toplam / 3600);
  const dakika = Math.floor((toplam % 3600) / 60);
  const saniyeParçası = toplam % 60;
  const iki = (değer) => String(değer).padStart(2, '0');
  return saat ? `${iki(saat)}:${iki(dakika)}:${iki(saniyeParçası)}` : `${iki(dakika)}:${iki(saniyeParçası)}`;
}

function tamamlandı(video) {
  const toplam = Number(video?.episodes || 0);
  return toplam > 0 && Number(video?.watched || 0) >= toplam;
}

export default function SonrakiBolumKuyrugu({ kayıtlar = [], aktifId = '', konumlar = {}, onAç }) {
  const sıra = (Array.isArray(kayıtlar) ? kayıtlar : []).findIndex((kayıt) => String(kayıt?.kayıt?.id) === String(aktifId));
  const kalan = sıra >= 0 ? kayıtlar.slice(sıra + 1) : [];
  const hedef = kalan.find((kayıt) => !tamamlandı(kayıt.kayıt)) || null;
  const önizleme = kalan.slice(0, 3);
  const kayıtlıSaniye = (kimlik) => Math.max(0, Math.floor(Number(konumlar?.[kimlik]?.saniye || 0)));

  return (
    <section className="panel sonrakiBolumKuyrugu" aria-label="Sonraki bölüm kuyruğu">
      <SectionHead title="⏭️ Sonraki Bölüm Kuyruğu" text="Gerçek oyun/bölüm sırası kullanılır. Tamamlanan kayıtlar atlanır; kayıtlı konum varsa o saniyeden devam edilir.">
        <span className="badge">{kalan.length} bölüm kaldı</span>
      </SectionHead>
      {hedef ? (
        <div className="sonrakiBolumKarti">
          <div>
            <b>{hedef.oyun || 'Video'} • {hedef.no}. bölüm</b>
            <span>{tamamlandı(hedef.kayıt) ? '✅ Tamamlandı' : hedef.kayıt.title}</span>
            <small>
              {kayıtlıSaniye(hedef.kayıt.id) > 0
                ? `⏱️ Kaldığın yer: ${zamanEtiketi(kayıtlıSaniye(hedef.kayıt.id))}`
                : 'Bu bölümde kayıtlı izleme konumu yok.'}
            </small>
          </div>
          <div className="actions">
            <button
              className="btn primary"
              type="button"
              onClick={() => onAç?.(hedef.kayıt.id, kayıtlıSaniye(hedef.kayıt.id) > 0)}
            >
              ⏭️ Sonraki Bölümü Aç{kayıtlıSaniye(hedef.kayıt.id) > 0 ? ' ve Devam Et' : ''}
            </button>
            {kayıtlıSaniye(hedef.kayıt.id) > 0 ? (
              <button className="btn" type="button" onClick={() => onAç?.(hedef.kayıt.id, false)}>▶ Baştan Oynat</button>
            ) : null}
          </div>
        </div>
      ) : (
        <p className="muted">
          {sıra < 0
            ? 'Bu video gerçek seri/bölüm sırasında yer almıyor; örnek bir sonraki bölüm üretilmez.'
            : 'Sırada tamamlanmamış gerçek bölüm kalmadı.'}
        </p>
      )}
      {önizleme.length ? (
        <div className="sonrakiBolumListe">
          {önizleme.map(({ kayıt, oyun, no }) => {
            const saniye = kayıtlıSaniye(kayıt.id);
            return (
              <button
                className="sonrakiBolumSatir"
                key={kayıt.id}
                type="button"
                aria-label={`${oyun || 'Video'} ${no}. bölüm: ${kayıt.title}${saniye ? `, ${zamanEtiketi(saniye)} konumundan devam et` : ''}`}
                onClick={() => onAç?.(kayıt.id, saniye > 0)}
              >
                <b>{no}</b>
                <span>{oyun || 'Video'} — {kayıt.title}</span>
                <small>{saniye > 0 ? `▶ ${zamanEtiketi(saniye)}` : tamamlandı(kayıt) ? '✅ Tamamlandı' : 'Yeni'}</small>
              </button>
            );
          })}
        </div>
      ) : null}
    </section>
  );
}
