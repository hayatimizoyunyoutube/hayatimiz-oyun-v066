'use client';

// Yerel veri sağlığı merkezi. Tüm sonuçlar gerçek localStorage kayıtlarından türetilir.
// Dış servis, Supabase veya örnek veri yok; yedekleme mevcut veriyi silmeden dışa aktarır.

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Pill from '@/components/ui/Pill';
import SectionHead from '@/components/ui/SectionHead';
import StatCard from '@/components/ui/StatCard';
import { ADMIN_EMAIL, ADMIN_ROLES, ALL_ROLES, VERSION } from '@/lib/constants';
import { youtubeGömme } from '@/lib/utils';

const GRUPLAR = [
  { id: 'oyunlar', ad: 'Oyunlar ve Kapaklar', ikon: '🎬' },
  { id: 'kullanicilar', ad: 'Kullanıcılar ve Yetkiler', ikon: '👥' },
  { id: 'takvim', ad: 'Takvim ve Seriler', ikon: '📅' },
  { id: 'icerik', ad: 'İçerik ve Bakım', ikon: '📝' },
  { id: 'butunluk', ad: 'Bütünlük ve Bağlantılar', ikon: '🔗' },
];

const KORUMALAR = [
  ['👑 Kurucu rolü korunuyor', 'Ana kurucunun rolü, banı ve silinmesi yönetimde kapalı.'],
  ['🚫 Banlı ve denetçi yönetime giremez', `Yönetim erişimi yalnızca ${ADMIN_ROLES.length} rolde açık.`],
  ['🔒 Toplu silmede onay var', 'Tekli ve toplu video silme işlemi onay penceresi ister.'],
  ['🛠️ Bakımda yetkili bypass korunuyor', 'Bakım modunda ziyaretçi ekranı, yetkili girişi engellenmez.'],
  ['📦 Yerel yedek dışa aktarma hazır', 'JSON tüm veriyi, CSV videoları Excel uyumlu verir.'],
  [`🏷️ Sürüm etiketi ${VERSION}`, 'Yerel sürüm sabiti tüm sayfalarda tutarlı kullanılıyor.'],
];

function boyutlandır(bayt) {
  if (bayt < 1024) return `${bayt} B`;
  if (bayt < 1024 * 1024) return `${(bayt / 1024).toFixed(1)} KB`;
  return `${(bayt / (1024 * 1024)).toFixed(1)} MB`;
}

function kontrol(grup, id, başlık, sayı, temiz, sorun, önem = 'warning') {
  return {
    grup,
    id,
    başlık,
    sayı,
    durum: sayı > 0 ? önem : 'ok',
    detay: sayı > 0 ? `${sayı} kayıt • ${sorun}` : temiz,
  };
}

function kontrolleriKur({ videolar, oynatmaListeleri, kullanicilar, etkinlikler, notlar, aktiviteler, bakim, videoNotlari, favoriler, izlemeListesi }) {
  const eposta = ADMIN_EMAIL.trim().toLowerCase();
  const kurucuVar = kullanicilar.some((kullanıcı) => String(kullanıcı.email || '').trim().toLowerCase() === eposta);
  const kimlikler = new Set(videolar.map((video) => String(video.id || '')));
  const youtubeKimlikleri = videolar.map((video) => String(video.youtubeId || '').trim()).filter(Boolean);
  const yinelenen = youtubeKimlikleri.filter((kimlik, indis) => youtubeKimlikleri.indexOf(kimlik) !== indis);
  const listeKimlikleri = (Array.isArray(oynatmaListeleri) ? oynatmaListeleri : [])
    .flatMap((liste) => (Array.isArray(liste.videoIds) ? liste.videoIds : []).map(String));
  return [
    kontrol('oyunlar', 'kimlik', '🎞️ Kayıt kimliği', videolar.filter((video) => !video.id).length, 'Tüm oyun kayıtlarının kimliği var.', 'Kimliği olmayan kayıt bulundu.', 'critical'),
    kontrol('oyunlar', 'ad', '📝 Oyun adı', videolar.filter((video) => !String(video.title || '').trim()).length, 'Tüm oyun kayıtlarında ad var.', 'Oyun adı boş olan kayıt bulundu.', 'critical'),
    kontrol('oyunlar', 'kapak', '🖼️ Kapak bağlantısı', videolar.filter((video) => !String(video.cover || '').trim()).length, 'Kapak sorunu görünmüyor.', 'Kapağı olmayan oyun bulundu.'),
    kontrol('oyunlar', 'tarih', '🗓️ Çıkış tarihi', videolar.filter((video) => !String(video.releaseDate || '').trim()).length, 'Tarih sorunu görünmüyor.', 'Çıkış tarihi olmayan oyun bulundu.'),
    kontrol('oyunlar', 'bolum', '▶️ Bölüm takibi', videolar.filter((video) => Number(video.watched) > Number(video.episodes || 0)).length, 'İzlenen bölüm sayıları tutarlı.', 'İzlenen bölüm toplamı aşıyor.'),
    kontrol('oyunlar', 'youtube', '🔗 YouTube bağlantısı', videolar.filter((video) => video.playlistUrl && !youtubeGömme(video.playlistUrl)).length, 'Playlist bağlantıları okunabilir.', 'Okunamayan playlist bağlantısı var.'),

    kontrol('kullanicilar', 'eposta', '📧 Kullanıcı e-postası', kullanicilar.filter((kullanıcı) => !String(kullanıcı.email || '').trim()).length, 'Tüm kullanıcı kayıtlarında e-posta var.', 'E-postası olmayan kullanıcı bulundu.', 'critical'),
    kontrol('kullanicilar', 'rol', '🎭 Rol değeri', kullanicilar.filter((kullanıcı) => kullanıcı.role && !ALL_ROLES.includes(kullanıcı.role) && kullanıcı.role !== 'user').length, 'Tüm roller tanımlı listeden.', 'Tanımsız rol değeri bulundu.'),
    {
      grup: 'kullanicilar',
      id: 'kurucu',
      başlık: '👑 Kurucu kilidi',
      sayı: 0,
      durum: 'info',
      detay: kurucuVar ? 'Kurucu kaydı yerel listede ve korumalı.' : 'Kurucu kaydı listede yok; girişte e-posta ile tanınır.',
    },

    kontrol('takvim', 'tarih', '🗓️ Yayın tarihi', etkinlikler.filter((etkinlik) => !String(etkinlik.date || '').trim() || !String(etkinlik.title || etkinlik.type || '').trim()).length, 'Takvim kayıtlarında tarih ve başlık var.', 'Tarih veya başlık eksik yayın bulundu.'),
    kontrol('takvim', 'eslesme', '🎮 Yayın / oyun eşleşmesi', etkinlikler.filter((etkinlik) => etkinlik.gameTitle && !videolar.some((video) => video.title === etkinlik.gameTitle)).length, 'Yayınlar mevcut oyun kayıtlarıyla eşleşiyor.', 'Yayında eşleşen oyun bulunamadı.'),
    kontrol('takvim', 'kapak', '🖼️ Takvim kapağı', etkinlikler.filter((etkinlik) => { const video = videolar.find((v) => v.title === etkinlik.gameTitle); return video && !String(video.cover || '').trim(); }).length, 'Takvim kapakları hazır görünüyor.', 'Eşleşen oyunun kapağı eksik.'),

    kontrol('icerik', 'not', '📝 Güncelleme notu', notlar.filter((not) => !String(not.title || '').trim()).length, 'Güncelleme notlarında başlık var.', 'Başlıksız güncelleme notu bulundu.'),
    {
      grup: 'icerik',
      id: 'bakim',
      başlık: '🛠️ Bakım durumu',
      sayı: 0,
      durum: bakim ? 'warning' : 'ok',
      detay: bakim ? 'Bakım açık • ziyaretçiler bakım ekranını görüyor, yetkili girişi korunuyor.' : 'Bakım kapalı • site public kullanıma açık.',
    },
    {
      grup: 'icerik',
      id: 'aktivite',
      başlık: '📜 Aktivite kaydı',
      sayı: 0,
      durum: aktiviteler.length ? 'info' : 'ok',
      detay: aktiviteler.length ? `${aktiviteler.length} işlem kaydı yerel olarak tutuluyor.` : 'Henüz işlem kaydı yok; ilk işlemde oluşacak.',
    },

    kontrol('butunluk', 'youtube-kimlik', '🎞️ YouTube kimliği biçimi', videolar.filter((video) => String(video.youtubeId || '').trim() && !/^[\w-]{11}$/.test(String(video.youtubeId).trim())).length, 'Dolu YouTube kimlikleri 11 karakter biçiminde.', 'Geçersiz biçimde YouTube kimliği var.'),
    kontrol('butunluk', 'youtube-cift', '🎞️ Yinelenen YouTube kimliği', [...new Set(yinelenen)].length, 'Aynı YouTube kimliği iki kayıtta kullanılmıyor.', 'Yinelenen YouTube kimliği bulundu.', 'critical'),
    kontrol('butunluk', 'hayalet-liste', '📺 Liste / video eşleşmesi', [...new Set(listeKimlikleri.filter((kimlik) => kimlik && !kimlikler.has(kimlik)))].length, 'Listelerdeki tüm kimlikler arşivde var.', 'Listede arşivde olmayan video kimliği var.'),
    kontrol('butunluk', 'bos-alan', '📝 Tür ve durum alanı', videolar.filter((video) => !String(video.genre || '').trim() || !String(video.status || '').trim()).length, 'Tüm videolarda tür ve durum dolu.', 'Tür veya durum alanı boş kayıt var.'),
    kontrol('butunluk', 'hayalet-not', '🕒 Video notu bağlantısı', (Array.isArray(videoNotlari) ? videoNotlari : []).filter((not) => !kimlikler.has(String(not?.videoId || ''))).length, 'Tüm zaman damgalı notlar gerçek videoya bağlı.', 'Arşivde olmayan videoya ait not var.'),
    kontrol('butunluk', 'hayalet-liste-kisi', '⭐ Favori / izleme listesi', [...favoriler, ...izlemeListesi].filter((kimlik) => !kimlikler.has(String(kimlik))).length, 'Kişisel listedeki tüm kimlikler arşivde var.', 'Kişisel listede arşivde olmayan kimlik var.'),
  ];
}

const ROZET = {
  ok: { tone: 'green', etiket: '✅ Temiz' },
  warning: { tone: 'amber', etiket: '⚠️ Uyarı' },
  critical: { tone: 'red', etiket: '⛔ Kritik' },
  info: { tone: 'accent', etiket: 'ℹ️ Bilgi' },
};

export default function AdminDataHealthManager({
  videolar,
  oynatmaListeleri,
  etkinlikler,
  kullanicilar,
  notlar,
  aktiviteler,
  bakim,
  yedek,
  videoNotlari,
  favoriler,
  izlemeListesi,
  onYenile,
  onYedekJSON,
  onYedekCSV,
}) {
  const [sonKontrol, setSonKontrol] = useState(null);
  const kontroller = useMemo(
    () => kontrolleriKur({ videolar, oynatmaListeleri, kullanicilar, etkinlikler, notlar, aktiviteler, bakim, videoNotlari, favoriler, izlemeListesi }),
    [videolar, oynatmaListeleri, kullanicilar, etkinlikler, notlar, aktiviteler, bakim, videoNotlari, favoriler, izlemeListesi],
  );
  const yedekBayt = useMemo(() => new TextEncoder().encode(JSON.stringify(yedek)).length, [yedek]);

  useEffect(() => {
    setSonKontrol(new Date().toLocaleString('tr-TR'));
  }, []);

  const kritik = kontroller.filter((kontrol) => kontrol.durum === 'critical').length;
  const uyarı = kontroller.filter((kontrol) => kontrol.durum === 'warning').length;
  const skor = Math.max(0, 100 - kritik * 18 - uyarı * 7);
  const genelDurum = kritik ? 'red' : uyarı ? 'amber' : 'green';
  const genelEtiket = kritik ? 'Müdahale gerekli' : uyarı ? 'İyileştirilebilir' : 'Sağlıklı';

  function yenile() {
    onYenile();
    setSonKontrol(new Date().toLocaleString('tr-TR'));
  }

  return (
    <>
      <SectionHead
        title="Veri Sağlığı Merkezi"
        text="Oyunlar, seriler, takvim, kullanıcılar, güncelleme notları ve bakım ayarları tek ekranda kontrol edilir. Bu sayfa veri silmez; yedekleme canlı kayıtları korur."
      >
        <button className="btn primary" type="button" onClick={yenile}>🔄 Sağlık Kontrolünü Yenile</button>
      </SectionHead>
      <p className="dataHealthStatus">
        Son kontrol: {sonKontrol || 'Henüz kontrol edilmedi'} • {kontroller.length} kontrol • {kritik} kritik • {uyarı} uyarı • {boyutlandır(yedekBayt)} yedek boyutu
      </p>

      <section className={`panel dataHealthScore is-${genelDurum}`}>
        <div className="dataHealthScoreTop">
          <div>
            <b>%{skor}</b>
            <span>Genel veri sağlığı</span>
          </div>
          <Pill tone={genelDurum}>{genelEtiket}</Pill>
        </div>
        <div className="progress dataHealthBar"><i><span style={{ width: `${skor}%` }} /></i></div>
        <small>Kritik bulgu başına 18, uyarı başına 7 puan düşülür. Bilgi kayıtları skoru etkilemez.</small>
      </section>

      <div className="statsGrid dataHealthStats">
        <StatCard value={videolar.length} label="🎬 Oyun" note="Silinme onaylı" />
        <StatCard value={oynatmaListeleri.length} label="🎬 Seri" note="Otomatik gruplama" />
        <StatCard value={etkinlikler.length} label="📅 Takvim" note="Yayın planları" />
        <StatCard value={kullanicilar.length} label="👥 Kullanıcı" note={`${ADMIN_ROLES.length} yönetim rolü`} />
        <StatCard value={boyutlandır(yedekBayt)} label="💾 Yedek" note="Manuel dışa aktarım" />
      </div>

      <div className="dataHealthLayout">
        <section className="panel dataHealthChecks">
          <div className="sectionHead compact">
            <div>
              <h2>🔎 Kontrol Sonuçları</h2>
              <p>Her satır gerçek yerel kayıtlardan hesaplanır; eksik veya hatalı kayıt sayısı gösterilir.</p>
            </div>
            <span className="badge">{kontroller.length} kontrol</span>
          </div>
          {GRUPLAR.map((grup) => (
            <div className="dataHealthGroup" key={grup.id}>
              <h3>{grup.ikon} {grup.ad}</h3>
              <div className="dataHealthRows">
                {kontroller.filter((kontrol) => kontrol.grup === grup.id).map((kontrol) => {
                  const rozet = ROZET[kontrol.durum];
                  return (
                    <article className={`dataHealthRow is-${kontrol.durum}`} key={kontrol.id}>
                      <Pill tone={rozet.tone}>{rozet.etiket}</Pill>
                      <div>
                        <b>{kontrol.başlık}</b>
                        <p>{kontrol.detay}</p>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          ))}
        </section>

        <div className="dataHealthSide">
          <section className="panel dataHealthProtection">
            <h2>🛡️ Koruma Durumu</h2>
            <div className="dataHealthProtectionList">
              {KORUMALAR.map(([başlık, detay]) => (
                <article key={başlık}>
                  <b>✅ {başlık}</b>
                  <p>{detay}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="panel dataHealthBackup">
            <h2>💾 Yedekleme</h2>
            <p>JSON tüm yerel veriyi içerir. CSV yalnızca oyunları Excel uyumlu biçimde dışa aktarır. İndirme kayıtları silmez.</p>
            <div className="actions">
              <button className="btn primary" type="button" onClick={onYedekJSON}>📦 JSON Yedek İndir</button>
              <button className="btn" type="button" onClick={onYedekCSV}>📄 CSV İndir</button>
            </div>
          </section>
        </div>
      </div>

      <section className="panel dataHealthTools">
        <div className="sectionHead compact">
          <div>
            <h2>🔧 Tek Tuş Kontroller</h2>
            <p>Yerel kayıtları yeniden oku, yedek indir veya public durum sayfasını aç.</p>
          </div>
        </div>
        <div className="actions">
          <button className="btn" type="button" onClick={yenile}>🔄 Yerel Verileri Yenile</button>
          <button className="btn" type="button" onClick={onYedekJSON}>💾 Yedek İndir</button>
          <Link className="btn" href="/status">📡 Public Durum</Link>
        </div>
      </section>
    </>
  );
}
