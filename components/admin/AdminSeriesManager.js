'use client';

// Yönetim paneli seri yönetimi. Seriler gerçek yerel video kayıtlarından türetilir.
// Varsayılan olarak seçili serinin oyunları görünür; "Tüm Videolar" ile başka seriden
// oyun taşınabilir. Oyun sırası sürükle-bırak/↑↓ ile, sezon adı ve sezon sırası
// sezon panelinden düzenlenir. Sezon sırası ile sezon içi bölüm sırası ayrıdır:
// tarih güncellemesi yalnızca ilgili kapsamı yazar, 175 bölümü topluca sıralamaz.

import Link from 'next/link';
import { useMemo, useState } from 'react';
import SectionHead from '@/components/ui/SectionHead';
import StatCard from '@/components/ui/StatCard';
import { STATUSES } from '@/lib/constants';
import { yüzde } from '@/lib/utils';
import { sezonAdıBul, videoÇıkışTarihi, videoKapağı } from '@/lib/youtubeListeler';

const YENİ_SERİ = '__yeni__';

function seriyeAitIdler(videolar, ad) {
  return (Array.isArray(videolar) ? videolar : [])
    .filter((video) => String(video.seriesName || '').trim() === ad)
    .map((video) => video.id);
}

function sezonHaritasıÜret(videolar, ad) {
  const harita = {};
  const gruplar = new Map();
  (Array.isArray(videolar) ? videolar : [])
    .filter((video) => String(video.seriesName || '').trim() === ad)
    .forEach((video) => {
      const sezonAdı = String(video.sezonAdı || sezonAdıBul(video)).trim();
      const no = Number(video.sezonNo || 0);
      harita[video.id] = { ad: sezonAdı, no };
      if (!gruplar.has(sezonAdı)) gruplar.set(sezonAdı, { ad: sezonAdı, videolar: [], no });
      const grup = gruplar.get(sezonAdı);
      grup.videolar.push(video);
      if (!grup.no && no) grup.no = no;
    });
  // Elle sezon numarası yoksa ilk gerçek çıkış tarihine göre sırala.
  [...gruplar.values()]
    .sort((a, b) => {
      if (a.no && b.no && a.no !== b.no) return a.no - b.no;
      if (a.no && !b.no) return -1;
      if (!a.no && b.no) return 1;
      const aTarih = a.videolar.map(videoÇıkışTarihi).filter(Boolean).sort()[0] || '9999-12-31';
      const bTarih = b.videolar.map(videoÇıkışTarihi).filter(Boolean).sort()[0] || '9999-12-31';
      return aTarih.localeCompare(bTarih) || a.ad.localeCompare(b.ad, 'tr');
    })
    .forEach((grup, indis) => {
      grup.videolar.forEach((video) => {
        if (!harita[video.id].no) harita[video.id].no = indis + 1;
      });
    });
  return harita;
}

export default function AdminSeriesManager({ videolar, baslangicSeri = '', baslangicSezonNo = 0, onKaydet, onSil, onVideoÇıkar, onVideoSil, onBildir }) {
  // /seriler kartından gelen ?seri= parametresi hedef seriyi açık seçer.
  const hedefSeri = String(baslangicSeri || '').trim();
  const [aktifSeri, setAktifSeri] = useState(hedefSeri || YENİ_SERİ);
  const [seriAdı, setSeriAdı] = useState(hedefSeri);
  const [secilenler, setSecilenler] = useState(() => seriyeAitIdler(videolar, hedefSeri));
  const [sıralar, setSıralar] = useState(() => {
    const sıra = {};
    seriyeAitIdler(videolar, hedefSeri).forEach((id, indis) => { sıra[id] = indis + 1; });
    return sıra;
  });
  const [sezonHaritası, setSezonHaritası] = useState(() => sezonHaritasıÜret(videolar, hedefSeri));
  const [kapsam, setKapsam] = useState('seri');
  const [seriArama, setSeriArama] = useState('');
  const [videoArama, setVideoArama] = useState('');
  const [sürüklenen, setSürüklenen] = useState('');
  // 0 = tüm sezonlar. /yonetim/seriler?seri=...&sezon=4 ile doğrudan 4. sezon açılır.
  const [aktifSezonNo, setAktifSezonNo] = useState(Math.max(0, Number(baslangicSezonNo) || 0));

  const seriler = useMemo(
    () => [...new Set([...videolar.map((video) => String(video.seriesName || '').trim()), hedefSeri].filter(Boolean))]
      .sort((a, b) => a.localeCompare(b, 'tr')),
    [videolar, hedefSeri],
  );
  const filtreliSeriler = useMemo(() => {
    const terim = seriArama.trim().toLocaleLowerCase('tr');
    return terim ? seriler.filter((ad) => ad.toLocaleLowerCase('tr').includes(terim)) : seriler;
  }, [seriler, seriArama]);
  const serisizSayısı = useMemo(
    () => videolar.filter((video) => !String(video.seriesName || '').trim()).length,
    [videolar],
  );
  const mevcutSeri = aktifSeri === YENİ_SERİ ? '' : aktifSeri;
  // Varsayılan görünüm yalnızca seçili seriyi gösterir; "Tüm Videolar" taşıma için açılır.
  const seçilebilir = useMemo(() => {
    const terim = videoArama.trim().toLocaleLowerCase('tr');
    return videolar.filter((video) => {
      const ad = String(video.seriesName || '').trim();
      if (kapsam === 'seri' && ad !== mevcutSeri) return false;
      // Sezon filtresi yalnızca görünümü daraltır; secilenler ve kayıt kümesi tüm sezonları korur.
      if (kapsam === 'seri' && aktifSezonNo && Number(sezonHaritası[video.id]?.no) !== aktifSezonNo) return false;
      if (!terim) return true;
      return `${video.title} ${ad}`.toLocaleLowerCase('tr').includes(terim);
    });
  }, [videolar, videoArama, kapsam, mevcutSeri, aktifSezonNo, sezonHaritası]);
  const mevcutKüme = useMemo(
    () => videolar.filter((video) => {
      const ad = String(video.seriesName || '').trim();
      return !ad || ad === mevcutSeri;
    }),
    [videolar, mevcutSeri],
  );
  const seçiliVideolar = useMemo(
    () => secilenler.map((id) => videolar.find((video) => video.id === id)).filter(Boolean),
    [secilenler, videolar],
  );
  const sıralı = useMemo(() => [...seçiliVideolar].sort((a, b) => (
    (Number(sıralar[a.id]) || secilenler.indexOf(a.id) + 1) - (Number(sıralar[b.id]) || secilenler.indexOf(b.id) + 1)
    || String(a.title).localeCompare(String(b.title), 'tr')
  )), [seçiliVideolar, sıralar, secilenler]);
  const sezonGrupları = useMemo(() => {
    const gruplar = new Map();
    seçiliVideolar.forEach((video) => {
      const bilgi = sezonHaritası[video.id] || { ad: '', no: 0 };
      const ad = String(bilgi.ad || sezonAdıBul(video) || 'Sezonsuz').trim();
      if (!gruplar.has(ad)) gruplar.set(ad, { ad, no: Number(bilgi.no) || gruplar.size + 1, videolar: [] });
      gruplar.get(ad).videolar.push(video);
    });
    return [...gruplar.values()].sort((a, b) => a.no - b.no || a.ad.localeCompare(b.ad, 'tr'));
  }, [seçiliVideolar, sezonHaritası]);
  const aktifSezonGrup = useMemo(
    () => sezonGrupları.find((grup) => grup.no === aktifSezonNo) || null,
    [sezonGrupları, aktifSezonNo],
  );
  const sıralıGörünür = useMemo(
    () => (aktifSezonNo ? sıralı.filter((video) => Number(sezonHaritası[video.id]?.no) === aktifSezonNo) : sıralı),
    [sıralı, aktifSezonNo, sezonHaritası],
  );
  const sezonSorgu = aktifSezonNo
    ? `&sezonNo=${aktifSezonNo}&sezon=${encodeURIComponent(aktifSezonGrup?.ad || '')}`
    : '';
  const sezonEkleHref = `/yonetim/oyun-ekle?seri=${encodeURIComponent(mevcutSeri)}${sezonSorgu}&donus=seriler`;
  const sezonDüzenleHref = (video) => `/yonetim/oyun-duzenle?id=${encodeURIComponent(video.id)}&seri=${encodeURIComponent(mevcutSeri)}${sezonSorgu}&donus=seriler`;
  const toplamBölüm = seçiliVideolar.reduce((toplam, video) => toplam + Number(video.episodes || 0), 0);
  const izlenenBölüm = seçiliVideolar.reduce((toplam, video) => toplam + Number(video.watched || 0), 0);
  const takip = yüzde(izlenenBölüm, toplamBölüm);
  const izleHref = mevcutSeri ? `/izle?series=${encodeURIComponent(mevcutSeri)}` : '/seriler';
  function seriKapağı(ad) {
    return videolar
      .filter((video) => String(video.seriesName || '').trim() === ad)
      .map(videoKapağı)
      .find(Boolean) || '';
  }

  function seriyeGeç(ad) {
    const yeniAd = ad === YENİ_SERİ ? '' : ad;
    setAktifSeri(ad);
    setSeriAdı(yeniAd);
    setKapsam('seri');
    setVideoArama('');
    setAktifSezonNo(0);
    sıralaIdleri(seriyeAitIdler(videolar, yeniAd));
    setSezonHaritası(sezonHaritasıÜret(videolar, yeniAd));
  }

  function sezonAdınıDeğiştir(id, ad) {
    setSezonHaritası((önceki) => ({
      ...önceki,
      [id]: { ad, no: Number(önceki[id]?.no) || 0 },
    }));
  }

  function sezonuTaşı(indis, hedefIndis) {
    if (indis === hedefIndis || hedefIndis < 0 || hedefIndis >= sezonGrupları.length) return;
    const sıralıSezonlar = [...sezonGrupları];
    const [taşınan] = sıralıSezonlar.splice(indis, 1);
    sıralıSezonlar.splice(hedefIndis, 0, taşınan);
    setSezonHaritası((önceki) => {
      const sonraki = { ...önceki };
      sıralıSezonlar.forEach((grup, grupIndisi) => {
        grup.videolar.forEach((video) => {
          sonraki[video.id] = { ...(sonraki[video.id] || {}), no: grupIndisi + 1 };
        });
      });
      return sonraki;
    });
  }

  // Yalnızca sezonları gerçek çıkış tarihine göre yeniden numaralandırır.
  // Bölümlerin kayıt sırası (seriesOrder) bilinçli olarak değiştirilmez;
  // sezon sırası ve bölüm sırası birbirinden ayrı tutulur. Kalıcı yazım anında yapılır.
  function sezonlarıÇıkışTarihineGöreGüncelle() {
    const ad = seriAdı.trim();
    if (!ad) return onBildir('⚠️ Önce seri adı yaz.');
    if (!secilenler.length) return onBildir('⚠️ En az bir video seçmelisin.');
    const kayıtlar = secilenler
      .map((id) => videolar.find((video) => video.id === id))
      .filter(Boolean);
    const gruplar = new Map();
    kayıtlar.forEach((video) => {
      const sezonAdı = String(sezonHaritası[video.id]?.ad || sezonAdıBul(video) || 'Sezonsuz').trim();
      if (!gruplar.has(sezonAdı)) gruplar.set(sezonAdı, { ad: sezonAdı, videolar: [] });
      gruplar.get(sezonAdı).videolar.push(video);
    });
    const sıralıGruplar = [...gruplar.values()].sort((a, b) => {
      const aTarih = a.videolar.map(videoÇıkışTarihi).filter(Boolean).sort()[0] || '9999-12-31';
      const bTarih = b.videolar.map(videoÇıkışTarihi).filter(Boolean).sort()[0] || '9999-12-31';
      return aTarih.localeCompare(bTarih) || a.ad.localeCompare(b.ad, 'tr');
    });
    const yeniHarita = { ...sezonHaritası };
    sıralıGruplar.forEach((grup, grupIndisi) => {
      grup.videolar.forEach((video) => {
        yeniHarita[video.id] = { ...(yeniHarita[video.id] || {}), ad: grup.ad, no: grupIndisi + 1 };
      });
    });
    // Bölüm sıraları aynen korunur; yalnızca sezon numaraları güncellenir.
    const sıralıIdler = sıralı.map((video, indis) => ({ id: video.id, order: indis + 1 }));
    if (onKaydet({ eskiAd: mevcutSeri, yeniAd: ad, sıralıIdler, sezonHaritası: yeniHarita }) === false) {
      return onBildir('⚠️ Sezonlar kaydedilemedi; değişiklikler uygulanmadı.');
    }
    setSezonHaritası(yeniHarita);
    setAktifSeri(ad);
    setSeriAdı(ad);
    onBildir(`✅ "${ad}" sezonları çıkış tarihine göre güncellendi; ${sıralıIdler.length} bölümün sırası korundu.`);
    return undefined;
  }

  // Yalnızca Sezon Görünümü'nde seçili olan sezonun bölümlerini GERÇEK çıkış
  // tarihine göre sıralar. Diğer sezonların sırası ve sezon numaraları değişmez.
  function sezonBölümleriniÇıkışTarihineGöreGüncelle() {
    const ad = seriAdı.trim();
    if (!ad) return onBildir('⚠️ Önce seri adı yaz.');
    if (!aktifSezonNo) return onBildir('⚠️ Önce “Sezon Görünümü”nden bir sezon seç.');
    const hedefIndis = sezonGrupları.findIndex((grup) => grup.no === aktifSezonNo);
    const grup = sezonGrupları[hedefIndis];
    if (!grup || !grup.videolar.length) return onBildir('⚠️ Seçili sezonda sıralanacak bölüm yok.');
    const sıralıBölümler = [...grup.videolar].sort((a, b) => (
      (videoÇıkışTarihi(a) || '9999-12-31').localeCompare(videoÇıkışTarihi(b) || '9999-12-31')
      || String(a.title || '').localeCompare(String(b.title || ''), 'tr')
    ));
    // Grup üyeliği sezonHaritası'ndan değil, o anki sezon gruplarından alınır;
    // böylece haritada numarasız kalan kayıtlar da listeden düşmez.
    const grupÜyeliği = new Map();
    sezonGrupları.forEach((sezon, indis) => {
      sezon.videolar.forEach((video) => grupÜyeliği.set(video.id, indis));
    });
    const yeniIdler = [];
    sezonGrupları.forEach((sezon, indis) => {
      const kaynak = indis === hedefIndis
        ? sıralıBölümler
        : sıralı.filter((video) => grupÜyeliği.get(video.id) === indis);
      kaynak.forEach((video) => yeniIdler.push(video.id));
    });
    const sıralıIdler = yeniIdler.map((id, indis) => ({ id, order: indis + 1 }));
    if (onKaydet({ eskiAd: mevcutSeri, yeniAd: ad, sıralıIdler, sezonHaritası }) === false) {
      return onBildir('⚠️ Bölümler kaydedilemedi; değişiklikler uygulanmadı.');
    }
    sıralaIdleri(yeniIdler);
    setAktifSeri(ad);
    setSeriAdı(ad);
    onBildir(`✅ "${ad}" · ${aktifSezonNo}. Sezon içindeki ${sıralıBölümler.length} bölüm çıkış tarihine göre sıralandı; diğer sezonlar korundu.`);
    return undefined;
  }

  function seçimiDeğiştir(id) {
    setSecilenler((önceki) => (önceki.includes(id) ? önceki.filter((x) => x !== id) : [...önceki, id]));
  }

  function sıralaIdleri(ids) {
    const sıra = {};
    ids.forEach((id, indis) => { sıra[id] = indis + 1; });
    setSecilenler(ids);
    setSıralar(sıra);
  }

  function taşı(kaynakId, hedefId) {
    if (!kaynakId || !hedefId || kaynakId === hedefId) return;
    const ids = [...secilenler];
    const kaynak = ids.indexOf(kaynakId);
    const hedef = ids.indexOf(hedefId);
    if (kaynak < 0 || hedef < 0) return;
    const [taşınan] = ids.splice(kaynak, 1);
    ids.splice(hedef, 0, taşınan);
    sıralaIdleri(ids);
  }

  // Genel sıralamalar yalnızca o anki görünümü değiştirir. Tarih tabanlı
  // işlemler sezon ve bölüm panellerindeki ayrı düğmelerden yapılır.
  function sırala(tür) {
    const sıralanacak = [...secilenler];
    const videoBul = (id) => videolar.find((video) => video.id === id);
    if (tür === 'az') sıralanacak.sort((a, b) => String(videoBul(a)?.title || '').localeCompare(String(videoBul(b)?.title || ''), 'tr'));
    else if (tür === 'bolum') sıralanacak.sort((a, b) => Number(videoBul(a)?.episodes || 0) - Number(videoBul(b)?.episodes || 0));
    else if (tür === 'durum') sıralanacak.sort((a, b) => STATUSES.indexOf(videoBul(a)?.status) - STATUSES.indexOf(videoBul(b)?.status));
    sıralaIdleri(sıralanacak);
  }

  function kaydet() {
    const ad = seriAdı.trim();
    if (!ad) return onBildir('⚠️ Seri adı gerekli.');
    if (!secilenler.length) return onBildir('⚠️ En az bir video seçmelisin.');
    const sıralıIdler = sıralı.map((video, indis) => ({ id: video.id, order: indis + 1 }));
    if (onKaydet({ eskiAd: mevcutSeri, yeniAd: ad, sıralıIdler, sezonHaritası }) === false) {
      return onBildir('⚠️ Seri kaydedilemedi; değişiklikler uygulanmadı.');
    }
    setAktifSeri(ad);
    setSeriAdı(ad);
    onBildir(`✅ "${ad}" serisi kaydedildi: ${sıralıIdler.length} video.`);
    return undefined;
  }

  function seriyiSil() {
    const ad = mevcutSeri.trim();
    if (!ad) return onBildir('⚠️ Silinecek seri seç.');
    if (!window.confirm(`"${ad}" serisi silinecek. Videolar serisiz kalacak; video kayıtları silinmeyecek. Devam edilsin mi?`)) return undefined;
    onSil(ad);
    setAktifSeri(YENİ_SERİ);
    setSeriAdı('');
    setSecilenler([]);
    setSıralar({});
    return undefined;
  }

  function videoyuÇıkar(video) {
    if (!onVideoÇıkar) return onBildir('⚠️ Video seriden çıkarılamıyor.');
    if (!window.confirm(`"${video.title}" videosunu "${mevcutSeri || 'bu seri'}" içinden çıkarıp serisiz yapmak istediğine emin misin?`)) return undefined;
    onVideoÇıkar(video.id);
    setSecilenler((önceki) => önceki.filter((id) => id !== video.id));
    setSıralar((önceki) => {
      const sonraki = { ...önceki };
      delete sonraki[video.id];
      return sonraki;
    });
    return undefined;
  }

  function videoyuSil(video) {
    if (!onVideoSil) return onBildir('⚠️ Video silinemiyor.');
    if (!window.confirm(`"${video.title}" videosunu kalıcı olarak silmek istediğine emin misin? Bu işlem geri alınamaz.`)) return undefined;
    if (onVideoSil(video.id) === false) return undefined;
    setSecilenler((önceki) => önceki.filter((id) => id !== video.id));
    setSıralar((önceki) => {
      const sonraki = { ...önceki };
      delete sonraki[video.id];
      return sonraki;
    });
    setSezonHaritası((önceki) => {
      const sonraki = { ...önceki };
      delete sonraki[video.id];
      return sonraki;
    });
    onBildir(`🗑️ "${video.title}" videosu silindi.`);
    return undefined;
  }

  return (
    <>
      <SectionHead
        title="🎬 Seri Yönetimi"
        text={`Seriler gerçek video kayıtlarından türetilir. Tabloda tüm videolar görünür; başka serideki bir videoyu seçip kaydettiğinde hedef seriye taşınır. ${seriler.length} seri, ${serisizSayısı} serisiz video var.`}
      >
        <Link className="btn" href="/seriler">🎬 Public Seriler</Link>
        <Link className="btn" href="/yonetim/mevcut-oyunlar">🎬 Mevcut Videolar</Link>
        <button className="btn danger" type="button" disabled={!mevcutSeri} onClick={seriyiSil}>🗑️ Seriyi Sil</button>
        <Link className="btn" href={izleHref}>▶️ Tüm Seriyi İzle</Link>
      </SectionHead>
      <section className="seriesStats">
        <StatCard value={seriler.length} label="🎬 Seri" />
        <StatCard value={secilenler.length} label="✅ Seçili Oyun" />
        <StatCard value={toplamBölüm} label="▶️ Seri Bölümü" />
        <StatCard value={serisizSayısı} label="📦 Serisiz Oyun" />
      </section>
      <section className="seriesWorkGrid">
        <div className="panel seriesListPanel">
          <h2>🎬 Seri Listesi</h2>
          <p className="muted">Bir seriyi seçip içindeki videoları düzenle.</p>
          <label className="field">
            🔎 Seri ara
            <input
              className="input"
              value={seriArama}
              onChange={(olay) => setSeriArama(olay.target.value)}
              placeholder="Seri adı"
              aria-label="Yönetimde seri ara"
            />
          </label>
          <div className="seriesItems">
            {filtreliSeriler.length
              ? filtreliSeriler.map((ad) => {
                const kapak = seriKapağı(ad);
                return (
                  <button
                    className={`seriesItem${aktifSeri === ad ? ' active' : ''}`}
                    key={ad}
                    type="button"
                    onClick={() => seriyeGeç(ad)}
                  >
                    <span className="adminVideoSatir">
                      {kapak ? <img className="adminKapak" src={kapak} alt="" loading="lazy" referrerPolicy="no-referrer" /> : <span className="adminKapak adminKapakYok">🎬</span>}
                      <span>{ad}<small> • {videolar.filter((video) => video.seriesName === ad).length} video</small></span>
                    </span>
                  </button>
                );
              })
              : <p className="muted">Aramaya uyan seri yok.</p>}
          </div>
          <button className="btn primary" type="button" onClick={() => seriyeGeç(YENİ_SERİ)}>➕ Yeni seri oluştur</button>
          <p className="fieldNote">Sağdaki formda Seri Adı yaz, taşımak istediğin videoları işaretle ve kaydet. Seçilen videolar eski serisinden çıkarılıp yeni seriye geçer.</p>
        </div>

        <div className="panel seriesEditor">
          <h2>{aktifSeri === YENİ_SERİ ? 'Yeni Seri Düzenle' : `${aktifSeri} Düzenle`}</h2>
          <p className="fieldNote">{secilenler.length} oyun seçili • {toplamBölüm} bölüm • {takip}% takip</p>
          <form
            className="seriesSaveForm"
            onSubmit={(olay) => { olay.preventDefault(); kaydet(); }}
          >
            <label className="field">Seri Adı
              <input
                className="input"
                value={seriAdı}
                onChange={(olay) => setSeriAdı(olay.target.value)}
                placeholder="Örn: A Plague Tale"
              />
            </label>
            <button className="btn primary" type="submit">💾 Seriyi Kalıcı Kaydet</button>
            <button className="btn danger" type="button" disabled={!mevcutSeri} onClick={seriyiSil}>🗑️ Seriyi Sil</button>
          </form>
          <label className="field">
            🔎 Video ara
            <input
              className="input"
              value={videoArama}
              onChange={(olay) => setVideoArama(olay.target.value)}
              placeholder="Video adı veya mevcut seri"
              aria-label="Yönetimde seriye alınacak videoyu ara"
            />
          </label>
          <div className="actions seriesKapsam">
            <button className={`btn${kapsam === 'seri' ? ' primary' : ''}`} type="button" onClick={() => setKapsam('seri')}>🎬 Bu Serinin Oyunları</button>
            <button className={`btn${kapsam === 'tumu' ? ' primary' : ''}`} type="button" onClick={() => setKapsam('tumu')}>📦 Tüm Videolar (Taşıma)</button>
          </div>
          <div className="seriesSeasonPanel">
            <h3>🎞️ Sezon Düzenle</h3>
            <p className="fieldNote">Seçili oyunlara sezon adı ver; ↑/↓ ile sezon sırasını değiştir. “Sezonları Güncelle” yalnızca sezon numaralarını düzenler; bölüm sıralarını korur. Sezon içindeki bölümleri tarihe göre sıralamak için alttaki ayrı düğmeyi kullan. Kayıt kümesi tüm sezonları korur.</p>
            <button
              className="btn primary"
              type="button"
              disabled={!secilenler.length}
              onClick={sezonlarıÇıkışTarihineGöreGüncelle}
            >
              📅 Sezonları Çıkış Tarihine Göre Güncelle ve Kaydet
            </button>
            <label className="field seasonGorunumSecici">
              🎬 Sezon Görünümü
              <select
                className="input"
                name="yonetim-sezon"
                value={aktifSezonNo}
                onChange={(olay) => setAktifSezonNo(Math.max(0, Number(olay.target.value) || 0))}
                aria-label="Düzenlenecek sezonu seç"
              >
                <option value={0}>Tüm Sezonlar</option>
                {sezonGrupları.map((grup) => (
                  <option key={`${grup.no}:${grup.ad}`} value={grup.no}>{grup.no}. Sezon · {grup.ad}</option>
                ))}
              </select>
            </label>
            <div className="seasonOrderRows">
              {sezonGrupları.map((grup, indis) => (
                <div className="seasonOrderRow" key={grup.ad}>
                  <b>🎞️ {indis + 1}. Sezon · {grup.ad}</b>
                  <small>{grup.videolar.length} oyun</small>
                  <button className="miniBtn" type="button" disabled={indis === 0} onClick={() => sezonuTaşı(indis, indis - 1)} aria-label={`${grup.ad} sezonunu yukarı taşı`}>↑</button>
                  <button className="miniBtn" type="button" disabled={indis === sezonGrupları.length - 1} onClick={() => sezonuTaşı(indis, indis + 1)} aria-label={`${grup.ad} sezonunu aşağı taşı`}>↓</button>
                </div>
              ))}
              {!sezonGrupları.length ? <p className="muted">Seçili oyun yok.</p> : null}
            </div>
            {aktifSezonNo ? (
              <div className="seasonDetailPanel">
                <div className="seasonDetailHead">
                  <b>🎞️ {aktifSezonNo}. Sezon · {aktifSezonGrup?.ad || 'Sezonsuz'} ({sıralıGörünür.length} video)</b>
                  <button
                    className="btn"
                    type="button"
                    onClick={sezonBölümleriniÇıkışTarihineGöreGüncelle}
                  >
                    📅 Bu Sezondaki Bölümleri Çıkış Tarihine Göre Sırala ve Kaydet
                  </button>
                  <Link className="btn primary" href={sezonEkleHref}>➕ Bu Sezona Bölüm Ekle</Link>
                </div>
                <div className="seasonDetailRows">
                  {sıralıGörünür.length ? sıralıGörünür.map((video) => {
                    const kapak = videoKapağı(video);
                    return (
                      <div className="seasonDetailRow" key={video.id}>
                        <span className="adminVideoSatir">
                          {kapak ? <img className="adminKapak" src={kapak} alt="" loading="lazy" referrerPolicy="no-referrer" /> : <span className="adminKapak adminKapakYok">🎬</span>}
                          <span><b>{video.title}</b><small>▶️ {video.watched}/{video.episodes} bölüm • 📌 {video.status}</small></span>
                        </span>
                        <span className="tableActions">
                          <Link className="miniBtn" href={sezonDüzenleHref(video)}>✏️ Düzenle</Link>
                          <button className="miniBtn danger" type="button" onClick={() => videoyuSil(video)}>🗑️ Sil</button>
                          <button className="miniBtn" type="button" onClick={() => videoyuÇıkar(video)}>➖ Seriden Çıkar</button>
                        </span>
                      </div>
                    );
                  }) : <p className="seasonDetailBos">Bu sezonda seçili video yok. “➕ Bu Sezona Bölüm Ekle” ile yeni bir bölüm ekleyebilirsin.</p>}
                </div>
              </div>
            ) : null}
            <datalist id="admin-sezon-adlari">
              {sezonGrupları.map((grup) => <option key={grup.ad} value={grup.ad} />)}
            </datalist>
          </div>
          <div className="actions seriesSortActions">
            <button className="btn" type="button" onClick={() => sıralaIdleri(mevcutKüme.map((video) => video.id))}>✅ Bu Seri / Serisiz Olanları Seç</button>
            <button className="btn" type="button" onClick={() => sıralaIdleri([])}>🧹 Seçimi Temizle</button>
            <button className="btn" type="button" onClick={() => sırala('az')}>🔤 Seçilileri A-Z Sırala</button>
            <button className="btn" type="button" onClick={() => sırala('bolum')}>▶️ Bölüme Göre Sırala</button>
            <button className="btn" type="button" onClick={() => sırala('durum')}>📌 Duruma Göre Sırala</button>
            <button
              className="btn"
              type="button"
              disabled={!aktifSezonNo}
              onClick={sezonBölümleriniÇıkışTarihineGöreGüncelle}
              title={aktifSezonNo ? `${aktifSezonNo}. Sezonun bölümleri sıralanır` : 'Önce Sezon Görünümü’nden bir sezon seç'}
            >
              📅 Seçili Sezonun Bölümlerini Tarihe Göre Sırala
            </button>
          </div>
          <div className="seriesTableWrap">
            <table className="table">
              <thead>
                <tr>
                  <th>✅</th>
                  <th>🔢 Sıra</th>
                  <th>🎞️ Sezon</th>
                  <th>Video</th>
                  <th>▶️ Bölüm</th>
                  <th>📌 Durum</th>
                </tr>
              </thead>
              <tbody>
                {seçilebilir.map((video) => {
                  const kapak = videoKapağı(video);
                  return (
                  <tr key={video.id}>
                    <td>
                      <input
                        type="checkbox"
                        checked={secilenler.includes(video.id)}
                        onChange={() => seçimiDeğiştir(video.id)}
                        aria-label={`${video.title} videosunu seriye dahil et`}
                      />
                    </td>
                    <td>
                      <input
                        className="input seriesOrderInput"
                        type="number"
                        min="1"
                        value={sıralar[video.id] || ''}
                        onChange={(olay) => setSıralar({ ...sıralar, [video.id]: olay.target.value })}
                        aria-label={`${video.title} sıra numarası`}
                      />
                    </td>
                    <td>
                      <input
                        className="input seriesOrderInput"
                        list="admin-sezon-adlari"
                        value={sezonHaritası[video.id]?.ad || ''}
                        onChange={(olay) => sezonAdınıDeğiştir(video.id, olay.target.value)}
                        placeholder="Sezon adı"
                        aria-label={`${video.title} sezon adı`}
                      />
                    </td>
                    <td>
                      <span className="adminVideoSatir">
                        {kapak ? <img className="adminKapak" src={kapak} alt="" loading="lazy" referrerPolicy="no-referrer" /> : <span className="adminKapak adminKapakYok">🎬</span>}
                        <span><b>{video.title}</b><small>{video.seriesName || 'Serisiz'}</small></span>
                      </span>
                    </td>
                    <td>{video.watched}/{video.episodes}</td>
                    <td>{video.status}</td>
                  </tr>
                  );
                })}
                {!seçilebilir.length ? <tr><td colSpan="6"><p className="muted">Bu seride oyun yok. Önce videolar bölümünden kayıt ekle veya “Tüm Videolar” ile taşı.</p></td></tr> : null}
              </tbody>
            </table>
          </div>
          <p className="fieldNote">Varsayılan liste yalnızca seçili serinin oyunlarıdır; “Tüm Videolar” ile başka seriden oyun ekleyebilirsin. 🎬 Sezon Görünümü’nden 4. sezonu seçtiğinde tablo ve önizleme yalnızca o sezonu gösterir; ➕ ekleme, ✏️ düzenleme ve 🗑️ silme aynı sezon içinde çalışır. 📅 Tarih düğmeleri artık ayrıdır: “Sezonları Güncelle” yalnızca sezon numaralarını, “Bu Sezondaki Bölümleri Sırala” yalnızca seçili sezonun bölümlerini düzenler; 175 bölümün tamamı tek seferde sıralanmaz. Görünüm filtresi kayıt kümesini daraltmaz; ⬇️ Kaydet tüm sezonları korur. ☰ Önizlemede sürükle-bırak/↑↓ ile oyun sırasını değiştirir, ➖ Seriden Çıkar videosu silmeden serisiz bırakır.</p>
        </div>

        <div className="panel seriesPreview">
          <h2>📋 Seri Sırası Önizleme</h2>
          {sıralıGörünür.length
            ? (
              <ol className="previewList">
                {sıralıGörünür.map((video, indis) => {
                  const kapak = videoKapağı(video);
                  return (
                  <li
                    key={video.id}
                    draggable
                    className={sürüklenen === video.id ? 'sürükleniyor' : ''}
                    onDragStart={() => setSürüklenen(video.id)}
                    onDragOver={(olay) => olay.preventDefault()}
                    onDrop={(olay) => { olay.preventDefault(); taşı(sürüklenen, video.id); setSürüklenen(''); }}
                    onDragEnd={() => setSürüklenen('')}
                  >
                    <span className="adminVideoSatir">
                      {kapak ? <img className="adminKapak" src={kapak} alt="" loading="lazy" referrerPolicy="no-referrer" /> : <span className="adminKapak adminKapakYok">🎬</span>}
                      <span>☰ {indis + 1}. {video.title}</span>
                    </span>
                    <span className="siraButonlari">
                      <button className="miniBtn" type="button" disabled={indis === 0} onClick={() => taşı(video.id, sıralıGörünür[indis - 1]?.id)} aria-label={`${video.title} sırasını yukarı taşı`}>↑</button>
                      <button className="miniBtn" type="button" disabled={indis === sıralıGörünür.length - 1} onClick={() => taşı(video.id, sıralıGörünür[indis + 1]?.id)} aria-label={`${video.title} sırasını aşağı taşı`}>↓</button>
                      <small>{video.status}</small>
                    </span>
                    <span className="tableActions previewActions">
                      <Link className="miniBtn" href={sezonDüzenleHref(video)}>✏️ Düzenle</Link>
                      <button className="miniBtn danger" type="button" onClick={() => videoyuSil(video)}>🗑️ Sil</button>
                      <button className="miniBtn" type="button" onClick={() => videoyuÇıkar(video)}>➖ Seriden Çıkar</button>
                    </span>
                  </li>
                  );
                })}
              </ol>
            )
            : <p className="muted">{aktifSezonNo ? 'Bu sezonda seçili oyun yok.' : 'Henüz seçili oyun yok.'}</p>}
          <div className="actions">
            <button className="btn primary" type="button" onClick={kaydet}>💾 Seriyi ve Sıralamayı Kaydet</button>
            <Link className="btn" href="/seriler">🎬 Seriler Sayfası</Link>
            <Link className="btn" href={izleHref}>▶️ Tüm Seriyi İzle</Link>
          </div>
        </div>
      </section>
    </>
  );
}
