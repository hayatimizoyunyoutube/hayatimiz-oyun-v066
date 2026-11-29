'use client';

// Düzenleme Takibi. YouTube kanalından çekilen canlı yayınlar ve uzun videolar
// arşive eklenip işaretlenir; gerçek listeler bağımsız çekilir ve seriler dizi/sezon mantığıyla gösterilir.

import { useMemo, useState } from 'react';
import Link from 'next/link';
import EmptyState from '@/components/ui/EmptyState';
import SectionHead from '@/components/ui/SectionHead';
import StatCard from '@/components/ui/StatCard';

const TARİH_BİÇİMİ = new Intl.DateTimeFormat('tr-TR', {
  day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit',
});

function tarihGoster(değer) {
  const tarih = new Date(değer || '');
  if (Number.isNaN(tarih.getTime())) return 'Tarih yok';
  return TARİH_BİÇİMİ.format(tarih);
}

function süreGoster(saniye) {
  const toplam = Math.max(0, Number(saniye) || 0);
  const saat = Math.floor(toplam / 3600);
  const dakika = Math.floor((toplam % 3600) / 60);
  const kalan = toplam % 60;
  return saat
    ? `${saat}s ${String(dakika).padStart(2, '0')}d ${String(kalan).padStart(2, '0')}sn`
    : `${dakika}d ${String(kalan).padStart(2, '0')}sn`;
}

function DuzenlemeListesi({ başlık, videolar, boşMetin, onDurumDegistir }) {
  return (
    <section className="duzenlemeBolum">
      <h2 className="duzenlemeBolumBaslik">{başlık} <span>({videolar.length})</span></h2>
      {videolar.length ? (
        <div className="duzenlemeListe">
          {videolar.map((video) => (
            <article className="panel duzenlemeRow" key={video.id}>
              <img
                className="duzenlemeThumb"
                src={video.thumbnail}
                alt=""
                loading="lazy"
                referrerPolicy="no-referrer"
              />
              <label className="duzenlemeCheck">
                <input
                  type="checkbox"
                  checked={Boolean(video.duzenlendi)}
                  onChange={() => onDurumDegistir(video.id, !video.duzenlendi)}
                  aria-label={`${video.baslik} düzenlendi işaretini değiştir`}
                />
                <span>{video.duzenlendi ? '✓ Düzenlendi' : 'Düzenlenmedi'}</span>
              </label>
              <div className="duzenlemeBilgi">
                <a href={video.url} target="_blank" rel="noreferrer">{video.baslik}</a>
                <small className="fieldNote">
                  {video.canli ? '🔴 Canlı yayın' : '🎬 Video'} • {tarihGoster(video.yayinTarihi)} • {süreGoster(video.sureSaniye)}
                </small>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <p className="fieldNote duzenlemeBos">{boşMetin}</p>
      )}
    </section>
  );
}

export default function AdminDuzenlemeTakibi({ kayit, kanalUrl, kanalDurum, onCek, onSenkronize, onDurumDegistir }) {
  const [sıralama, setSıralama] = useState('yeni');
  const videolar = useMemo(() => {
    const liste = [...(kayit?.videolar || [])];
    liste.sort((a, b) => {
      const fark = (Date.parse(b.yayinTarihi) || 0) - (Date.parse(a.yayinTarihi) || 0);
      return sıralama === 'yeni' ? fark : -fark;
    });
    return liste;
  }, [kayit?.videolar, sıralama]);

  const düzenlenen = videolar.filter((video) => video.duzenlendi);
  const düzenlenmeyen = videolar.filter((video) => !video.duzenlendi);
  const canlıSayısı = videolar.filter((video) => video.canli).length;
  const çekiliyor = Boolean(kanalDurum);

  return (
    <>
      <SectionHead
        title="✂️ Düzenleme Takibi"
        text="📥 Çek; canlı yayınları ve uzun videoları arşive ekler, Shorts'u atlar. Gerçek YouTube listeleri bağımsız çekilir; seriler dizi/sezon mantığıyla (… Serisi = franchise, oyun listesi = sezon, video = bölüm) gösterilir. Tikleyerek düzenlenme durumunu değiştir."
      >
        <button className="btn primary" type="button" disabled={çekiliyor} onClick={onCek}>
          {çekiliyor ? (kanalDurum || '⏳ Kanal taranıyor') : '📥 YouTube Kanalını Çek'}
        </button>
        <button className="btn" type="button" disabled={çekiliyor} onClick={onSenkronize}>
          {çekiliyor ? (kanalDurum || '⏳ Senkronize ediliyor') : '🔄 Yeni Yayınları Senkronize Et'}
        </button>
        <Link className="btn" href="/yonetim">🛡️ Panele Dön</Link>
      </SectionHead>

      <section className="seriesStats">
        <StatCard value={videolar.length} label="🎬 Toplam Video" />
        <StatCard value={canlıSayısı} label="🔴 Canlı Yayın" />
        <StatCard value={düzenlenen.length} label="✓ Düzenlenen" />
        <StatCard value={düzenlenmeyen.length} label="⏳ Düzenlenmeyen" />
      </section>

      <div className="actions duzenlemeSirala">
        <button
          className={`btn${sıralama === 'eski' ? ' primary' : ''}`}
          type="button"
          onClick={() => setSıralama('eski')}
        >
          ⬆️ Eskiden Yeniye (YouTube)
        </button>
        <button
          className={`btn${sıralama === 'yeni' ? ' primary' : ''}`}
          type="button"
          onClick={() => setSıralama('yeni')}
        >
          ⬇️ Son Yüklenen
        </button>
      </div>
      <p className="fieldNote duzenlemeSiralamaNotu">
        📅 Sıralama YouTube yayın tarihine göredir: ilk yayından son yayına veya son yüklenenden eskiye.
      </p>

      {kayit?.kanal ? (
        <p className="fieldNote duzenlemeKanal">
          📺 {kayit.kanal.baslik || 'YouTube kanalı'} • {kayit.kanal.id} • Son çekim: {tarihGoster(kayit.sonCekim)}
          {' • '}<a href={kanalUrl} target="_blank" rel="noreferrer">Kanalı aç</a>
        </p>
      ) : (
        <p className="fieldNote duzenlemeKanal">📺 Varsayılan kanal: <a href={kanalUrl} target="_blank" rel="noreferrer">{kanalUrl}</a></p>
      )}

      {videolar.length ? (
        <>
          <DuzenlemeListesi
            başlık="✓ Düzenlenen Videolar"
            videolar={düzenlenen}
            boşMetin="Henüz tiklenen video yok."
            onDurumDegistir={onDurumDegistir}
          />
          <DuzenlemeListesi
            başlık="⏳ Düzenlenmeyen Videolar"
            videolar={düzenlenmeyen}
            boşMetin="Bütün videolar düzenlendi olarak işaretlendi."
            onDurumDegistir={onDurumDegistir}
          />
        </>
      ) : (
        <EmptyState
          icon="✂️"
          title="Düzenleme takibi henüz boş."
          text="YouTube kanalını çektiğinde canlı yayınlar ve uzun videolar arşive eklenir ve burada listelenir; Shorts eklenmez. Listeler başarısızsa videolar yine eklenir, kayıtlı listeler sezon adı için kullanılır."
        >
          <button className="btn primary" type="button" disabled={çekiliyor} onClick={onCek}>
            {çekiliyor ? (kanalDurum || '⏳ Kanal taranıyor') : '📥 YouTube Kanalını Çek'}
          </button>
        </EmptyState>
      )}
    </>
  );
}
