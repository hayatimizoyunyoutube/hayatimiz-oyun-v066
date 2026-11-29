'use client';

// Profesyonel yetkili rehberi. Tüm roller ve sayılar yerel rol sabitlerinden gelir.
// Referans sayfadaki kısa liste yerine rol kataloğu, erişim sınıfları ve güvenlik kuralları sunar.

import Link from 'next/link';
import Hero from '@/components/ui/Hero';
import Pill from '@/components/ui/Pill';
import SectionHead from '@/components/ui/SectionHead';
import StatCard from '@/components/ui/StatCard';
import { ADMIN_EMAIL, ADMIN_ROLES, ALL_ROLES, MANAGEABLE_ROLES, ROLE_LABELS, VERSION } from '@/lib/constants';

const ROL_AÇIKLAMALARI = {
  kurucu: 'Sitenin sahibi. Tüm yönetim alanları, kullanıcı yetkileri, bakım modu ve veri işlemleri üzerinde tam yetki.',
  yetkili: 'Yönetim paneline girer; kullanıcı, içerik ve yayın işlemlerini günlük olarak yürütür.',
  moderator: 'Yönetim paneline girer; içerik düzenine, arşiv tutarlılığına ve denetime yardım eder.',
  editor: 'Oyun, hikâye, bölüm ve arşiv kayıtlarını düzenler; içerik tarafını büyütür.',
  yayinci: 'Yayın takvimini, canlı yayın planlarını ve bölüm takibini yönetir.',
  medya: 'Kapak, görsel, playlist ve meta bağlantılarını düzenler.',
  notlar: 'Sürüm notlarını ve güncelleme duyurularını yazar, yayına alır.',
  uye: 'Public siteyi kullanır; oyunları, serileri ve arşivi izler, yönetim alanına giremez.',
  denetci: 'İçerik ve veri tutarlılığını inceler; yönetim alanına girmez.',
  banned: 'Giriş yapabilir ama yönetim alanına giremez; içerik ve yetki işlemi yapamaz.',
};

const GRUPLAR = [
  { id: 'tam-yetki', ad: 'Tam yetki', ikon: '👑', ton: 'red', roller: ['kurucu'], not: 'Tek ve sabit ana hesap.' },
  { id: 'yonetim', ad: 'Yönetim', ikon: '🛡️', ton: 'accent', roller: ['yetkili', 'moderator'], not: 'Günlük yönetim ve denetim.' },
  { id: 'icerik', ad: 'İçerik', ikon: '✍️', ton: 'green', roller: ['editor', 'notlar'], not: 'Arşiv ve sürüm notları.' },
  { id: 'yayin', ad: 'Yayın', ikon: '🎬', ton: 'amber', roller: ['yayinci'], not: 'Takvim ve bölüm akışı.' },
  { id: 'medya', ad: 'Medya', ikon: '🖼️', ton: 'accent', roller: ['medya'], not: 'Görsel ve bağlantı kalitesi.' },
  { id: 'public', ad: 'Public', ikon: '👤', ton: 'green', roller: ['uye', 'denetci'], not: 'Yönetim alanı kapalı.' },
  { id: 'kisitli', ad: 'Kısıtlı', ikon: '🚫', ton: 'red', roller: ['banned'], not: 'Yetki işlemi yok.' },
];

const KURALLAR = [
  ['👑', 'Kurucu tek ve sabit', `${ADMIN_EMAIL} hesabı her zaman kurucu sayılır; rolü değiştirilemez, banlanamaz veya silinemez.`],
  ['🛡️', 'Yönetim erişimi ölçülü', `${ADMIN_ROLES.length} rol yönetim paneline girer. Denetçi ve banlı roller bu erişimi almaz.`],
  ['✍️', 'Uzman roller gerçek iş yapar', 'Yayın, medya ve sürüm notları rolleri yönetime girer; ilgili içerik alanını yürütür.'],
  ['🔍', 'Denetçi yönetime girmez', 'Denetçi public tarafta kalır; yönetim rotalarında “Yetkisiz alan” görür.'],
  ['🚫', 'Ban güvenliği korunur', 'Banlı hesap yönetim işlemi yapamaz. Kendi hesabını banlamak veya silmek de kapalıdır.'],
  ['🛠️', 'Bakımda yetkili geçişi', 'Bakım açıkken ziyaretçi bakım ekranını görür; yetkili oturum siteye devam eder.'],
];

function erişimEtiketi(rol) {
  if (rol === 'kurucu') return 'Tüm site';
  if (ADMIN_ROLES.includes(rol)) return 'Yönetim erişimi';
  if (rol === 'banned') return 'Kısıtlı';
  return 'Public';
}

function atamaEtiketi(rol) {
  if (rol === 'kurucu') return 'Yalnızca kurucu';
  if (rol === 'banned') return 'Ban durumu';
  return MANAGEABLE_ROLES.includes(rol) ? 'Atanabilir' : 'Özel';
}

export default function AdminRoleGuideManager() {
  return (
    <>
      <Hero
        className="roleGuideHero"
        badge={`${VERSION} • Yerel rol sabitleri`}
        title="👑 Yetkili Rehberi"
        text="Roller, erişim sınıfları ve güvenlik kuralları tek ekranda. Referanstaki kısa liste yerine güncel 10 rollü yapıyı ve gerçek atama kurallarını kullanır."
        aside={
          <>
            <b>ROL MİMARİSİ</b>
            <span>{ALL_ROLES.length} rol tanımlı</span>
            <span>{ADMIN_ROLES.length} yönetim erişimli</span>
            <span>{MANAGEABLE_ROLES.length} atanabilir rol</span>
            <small>Kurucu: {ADMIN_EMAIL}</small>
          </>
        }
      >
        <div className="actions roleGuideActions">
          <Link className="btn primary" href="/yonetim">🛡️ Yönetim Paneli</Link>
          <Link className="btn" href="/yonetim/kullanicilar">👥 Kullanıcıları Yönet</Link>
          <Link className="btn" href="/site-rehberi">📘 Site Rehberi</Link>
        </div>
      </Hero>

      <div className="statsGrid roleGuideStats">
        <StatCard value={ALL_ROLES.length} label="🎭 Toplam rol" note="Tüm tanımlı roller" />
        <StatCard value={ADMIN_ROLES.length} label="🛡️ Yönetim erişimi" note="Paneli açabilen roller" />
        <StatCard value={MANAGEABLE_ROLES.length} label="✅ Atanabilir" note="Formda seçilebilir roller" />
        <StatCard value="1" label="👑 Kurucu" note="E-posta ile sabit" />
      </div>

      <div className="roleGuideLayout">
        <section className="panel roleGuideCatalog">
          <SectionHead
            title="🎭 Rol Kataloğu"
            text="Her kart gerçek rol etiketi, açıklaması ve erişim sınıfıyla gösterilir. Grup başlıkları rolün çalışma alanını belirtir."
          >
            <span className="badge">{ALL_ROLES.length} rol</span>
          </SectionHead>
          <div className="roleGuideGroups">
            {GRUPLAR.map((grup) => (
              <div className="roleGuideGroup" key={grup.id}>
                <div className="roleGuideGroupHead">
                  <Pill tone={grup.ton}>{grup.ikon} {grup.ad}</Pill>
                  <span>{grup.not}</span>
                </div>
                <div className="roleGuideCards">
                  {grup.roller.map((rol) => (
                    <article className={`roleGuideCard is-${grup.id}`} key={rol}>
                      <div className="roleGuideCardTop">
                        <h3>{ROLE_LABELS[rol]}</h3>
                        <Pill tone={grup.ton}>{erişimEtiketi(rol)}</Pill>
                      </div>
                      <p>{ROL_AÇIKLAMALARI[rol]}</p>
                      <div className="roleGuideMeta">
                        <span className="roleGuideMini">{atamaEtiketi(rol)}</span>
                        <span className="roleGuideMini">{grup.ad}</span>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="roleGuideSide">
          <section className="panel roleGuideScale">
            <h2>🧭 Erişim Sınıfları</h2>
            <p>Yönetim erişimi yalnızca tanımlı rollerde açılır; atama yetkisi ayrıca sınırlandırılmıştır.</p>
            <div className="roleGuideScaleList">
              <article>
                <Pill tone="red">👑 1 tam yetki</Pill>
                <span>Kurucu: tüm site ve korumalar.</span>
              </article>
              <article>
                <Pill tone="accent">🛡️ {ADMIN_ROLES.length - 1} yönetim</Pill>
                <span>{ADMIN_ROLES.filter((rol) => rol !== 'kurucu').map((rol) => ROLE_LABELS[rol]).join(' · ')}</span>
              </article>
              <article>
                <Pill tone="green">👤 2 public</Pill>
                <span>{ROLE_LABELS.uye} · {ROLE_LABELS.denetci} — yönetim alanı kapalı.</span>
              </article>
              <article>
                <Pill tone="amber">🚫 1 kısıtlı</Pill>
                <span>{ROLE_LABELS.banned} — yönetim işlemi yok.</span>
              </article>
            </div>
          </section>

          <section className="panel roleGuideAssign">
            <h2>✅ Atanabilir Roller</h2>
            <p>Kullanıcı formunda kurucu ve banlı seçenekleri görünmez; banlama ayrı bir işlemdir.</p>
            <div className="roleGuideChips">
              {MANAGEABLE_ROLES.map((rol) => <span key={rol}>{ROLE_LABELS[rol]}</span>)}
            </div>
          </section>

          <section className="panel roleGuideRules">
            <h2>🔐 Kullanım Kuralları</h2>
            <div className="roleGuideRuleList">
              {KURALLAR.map(([ikon, başlık, detay]) => (
                <article key={başlık}>
                  <b>{ikon} {başlık}</b>
                  <p>{detay}</p>
                </article>
              ))}
            </div>
          </section>
        </div>
      </div>

      <section className="panel roleGuideLinks">
        <SectionHead
          title="🚀 Hızlı İşlemler"
          text="Rehberi okuduktan sonra ilgili yönetim aracına doğrudan geçebilirsin."
        />
        <div className="actions roleGuideActions">
          <Link className="btn primary" href="/yonetim/kullanicilar">👥 Kullanıcıları Yönet</Link>
          <Link className="btn" href="/yonetim/veri-sagligi">💾 Veri Sağlığı</Link>
          <Link className="btn" href="/yonetim/yayin-takvimi">📅 Yayın Takvimi</Link>
          <Link className="btn" href="/giris-yap">🔐 Giriş Yap</Link>
        </div>
      </section>
    </>
  );
}
