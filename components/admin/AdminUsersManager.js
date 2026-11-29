'use client';

// Yönetim kullanıcıları ve yetkileri. Roller emojili; ekleme, düzenleme, silme ve banlama yerel kayıtlarda çalışır.
// Kurucu hesabı korunur; banlı roller ADMIN_ROLES dışında kaldığı için yönetim erişimi zaten kapalıdır.

import { useState } from 'react';
import Pill from '@/components/ui/Pill';
import SectionHead from '@/components/ui/SectionHead';
import StatCard from '@/components/ui/StatCard';
import { ADMIN_EMAIL, ADMIN_ROLES, ALL_ROLES, MANAGEABLE_ROLES } from '@/lib/constants';
import { rolEtiketi } from '@/lib/auth';

const ATANABILIR_ROLLER = ALL_ROLES.filter((rol) => rol !== 'kurucu');
const ROL_GRUPLARI = {
  kurucu: 'Tam yetki',
  yetkili: 'Yönetim',
  moderator: 'Yönetim',
  editor: 'İçerik',
  yayinci: 'Yayın',
  medya: 'Medya',
  notlar: 'İçerik',
  uye: 'Public',
  denetci: 'Public',
  banned: 'Kısıtlı',
};
const ROL_AÇIKLAMALARI = {
  kurucu: 'Tüm site, bakım modu, kullanıcı yetkileri ve veriler üzerinde tam yetki.',
  yetkili: 'Yönetim paneline girer, kullanıcı ve içerik işlemlerini yürütür.',
  moderator: 'Yönetim paneline girer; içerik düzenine ve denetime yardım eder.',
  editor: 'Oyun, hikâye, bölüm ve arşiv kayıtlarını düzenler.',
  yayinci: 'Yayın takvimini, canlı yayın planlarını ve bölüm takibini yönetir.',
  medya: 'Kapak, görsel, playlist ve meta bağlantılarını düzenler.',
  notlar: 'Sürüm notlarını ve güncelleme duyurularını yazar, yayına alır.',
  uye: 'Public siteyi kullanır, yönetim alanına giremez.',
  denetci: 'İçerik ve veri tutarlılığını inceler; yönetim alanına giremez.',
  banned: 'Giriş yapabilir ama yönetim alanına giremez; içerik ve yetki işlemi yapamaz.',
};

function normalize(postalar) {
  return String(postalar || '').trim().toLowerCase();
}

export default function AdminUsersManager({ kullanıcılar, oturum, onKaydet, onSil, onYenile, onSupabaseYaz, onBildir }) {
  const [ad, setAd] = useState('');
  const [eposta, setEposta] = useState('');
  const [rol, setRol] = useState('uye');
  const [arama, setArama] = useState('');
  const [rolFiltre, setRolFiltre] = useState('Tümü');
  const [uygulanan, setUygulanan] = useState({ q: '', rol: 'Tümü' });
  const [silOnay, setSilOnay] = useState('');

  const kurucu = normalize(ADMIN_EMAIL);
  const kendi = normalize(oturum?.email);
  const kurucuMu = (kullanıcı) => normalize(kullanıcı?.email) === kurucu;
  const banlıMu = (kullanıcı) => String(kullanıcı?.role || '') === 'banned';
  const say = (rolAdı) => kullanıcılar.filter((k) => String(k.role || 'uye') === rolAdı).length;
  const yönetimSayısı = kullanıcılar.filter((k) => ADMIN_ROLES.includes(String(k.role || ''))).length;

  const filtreli = kullanıcılar.filter((kullanıcı) => {
    const metin = `${kullanıcı.displayName || ''} ${kullanıcı.email || ''} ${rolEtiketi(kullanıcı.role, kullanıcı.email)}`.toLocaleLowerCase('tr-TR');
    const aramaUygun = !uygulanan.q || metin.includes(uygulanan.q.toLocaleLowerCase('tr-TR'));
    const rolUygun = uygulanan.rol === 'Tümü' || String(kullanıcı.role || 'uye') === uygulanan.rol;
    return aramaUygun && rolUygun;
  });

  function kullanıcıEkle(olay) {
    olay.preventDefault();
    const isim = ad.trim();
    const epostaAdresi = normalize(eposta);
    if (!isim || !epostaAdresi) return onBildir('⚠️ Ad ve e-posta gerekli.');
    if (kurucuMu({ email: epostaAdresi })) return onBildir('Kurucu kaydı değiştirilemez.');
    if (!MANAGEABLE_ROLES.includes(rol)) return onBildir('⚠️ Geçerli bir rol seç.');
    const varMi = kullanıcılar.some((k) => normalize(k.email) === epostaAdresi);
    onKaydet({
      email: epostaAdresi,
      displayName: isim,
      role: rol,
      createdAt: (kullanıcılar.find((k) => normalize(k.email) === epostaAdresi) || {}).createdAt || new Date().toISOString(),
    }, varMi ? 'Kullanıcı güncellendi' : 'Kullanıcı eklendi');
    setAd('');
    setEposta('');
    setRol('uye');
    return undefined;
  }

  function rolDegiştir(kullanıcı, yeniRol) {
    if (kurucuMu(kullanıcı)) return onBildir('Kurucu rolü değiştirilemez.');
    if (yeniRol === 'kurucu') return onBildir('Kurucu rolü yalnızca ana kurucuya verilebilir.');
    const olay = yeniRol === 'banned' ? 'Kullanıcı banlandı' : banlıMu(kullanıcı) ? 'Ban kaldırıldı' : 'Rol güncellendi';
    return onKaydet({ ...kullanıcı, role: yeniRol }, olay);
  }

  function banla(kullanıcı, kaldır = false) {
    if (kurucuMu(kullanıcı)) return onBildir('Kurucu banlanamaz.');
    if (!kaldır && normalize(kullanıcı.email) === kendi) return onBildir('Kendi hesabını banlayamazsın.');
    return onKaydet({ ...kullanıcı, role: kaldır ? 'uye' : 'banned' }, kaldır ? 'Ban kaldırıldı' : 'Kullanıcı banlandı');
  }

  function sil(kullanıcı) {
    if (kurucuMu(kullanıcı)) return onBildir('Kurucu silinemez.');
    if (normalize(kullanıcı.email) === kendi) return onBildir('Kendi hesabını silemezsin.');
    if (silOnay !== kullanıcı.email) {
      setSilOnay(kullanıcı.email);
      return onBildir('Silmeyi onaylamak için tekrar tıkla.');
    }
    setSilOnay('');
    return onSil(kullanıcı.email);
  }

  return (
    <>
      <SectionHead
        title="Kullanıcılar ve Yetkiler"
        text="Emoji rolleriyle kullanıcı ekle, düzenle, sil ve banla. Aynı e-posta adresi tekrar kaydedilirse kayıt güncellenir; kurucu hesabı korunur."
      >
        <button className="btn" type="button" onClick={onYenile}>Yerel Veriden Çek</button>
        <button className="btn primary" type="button" onClick={onSupabaseYaz}>☁️ Supabase'e Yaz</button>
      </SectionHead>
      <p className="adminUsersStatus">Veri durumu: yerel kullanıcı kaydı aktif • {kullanıcılar.length} kullanıcı • {yönetimSayısı} yönetim erişimli • {ALL_ROLES.length} rol tanımlı • {say('banned')} banlı</p>

      <div className="statsGrid adminUserStats">
        <StatCard value={kullanıcılar.length} label="👥 Toplam Kullanıcı" note="Yerel kayıtlar" />
        <StatCard value={say('kurucu')} label="👑 Kurucu" note="Tam yetki" />
        <StatCard value={yönetimSayısı - say('kurucu')} label="🛡️ Yönetim Ekibi" note="Yönetim erişimli roller" />
        <StatCard value={say('uye')} label="👤 Üye" note="Public erişim" />
        <StatCard value={say('denetci')} label="🔍 Denetçi" note="Salt okunur inceleme" />
        <StatCard value={say('banned')} label="🚫 Banlı" note="Yönetim erişimi kapalı" />
      </div>

      <div className="adminUsersLayout">
        <section className="panel adminUserForm">
          <h2>➕ Kullanıcı Ekle / Yetki Ver</h2>
          <form onSubmit={kullanıcıEkle}>
            <label className="field">Ad / Görinen isim<input className="input" value={ad} onChange={(olay) => setAd(olay.target.value)} placeholder="Örn: İçerik Editörü" required /></label>
            <label className="field">E-posta<input className="input" type="email" value={eposta} onChange={(olay) => setEposta(olay.target.value)} placeholder="ornek@mail.com" required /></label>
            <label className="field">Yetki<select className="input" value={rol} onChange={(olay) => setRol(olay.target.value)}>{MANAGEABLE_ROLES.map((seçenek) => <option key={seçenek} value={seçenek}>{rolEtiketi(seçenek)}</option>)}</select></label>
            <button className="btn primary" type="submit">👑 Yetkiyi Kaydet</button>
          </form>
        </section>

        <section className="panel adminUserRoles">
          <div className="sectionHead compact">
            <div>
              <h2>Yetki Tanımları</h2>
              <p>{ALL_ROLES.length} roller emoji ile gösterilir; yönetim erişimi yalnızca {ADMIN_ROLES.length} yönetim rolünde açılır.</p>
            </div>
          </div>
          <div className="roleInfoGrid">
            {ALL_ROLES.map((rolAdı) => (
              <article className="roleInfo" key={rolAdı}>
                <span className="roleGroup">{ROL_GRUPLARI[rolAdı]}</span>
                <b>{rolEtiketi(rolAdı)}</b>
                <p>{ROL_AÇIKLAMALARI[rolAdı]}</p>
              </article>
            ))}
          </div>
        </section>
      </div>

      <section className="panel adminUserFilter">
        <h2>🔎 Kullanıcı Ara / Filtrele</h2>
        <form onSubmit={(olay) => { olay.preventDefault(); setUygulanan({ q: arama.trim(), rol: rolFiltre }); }}>
          <label className="field">Arama<input className="input" value={arama} onChange={(olay) => setArama(olay.target.value)} placeholder="E-posta, isim veya rol ara" /></label>
          <label className="field">Rol<select className="input" value={rolFiltre} onChange={(olay) => setRolFiltre(olay.target.value)}><option>Tümü</option>{ALL_ROLES.map((seçenek) => <option key={seçenek} value={seçenek}>{rolEtiketi(seçenek)}</option>)}</select></label>
          <div className="actions"><button className="btn primary" type="submit">Filtrele</button><button className="btn" type="button" onClick={() => { setArama(''); setRolFiltre('Tümü'); setUygulanan({ q: '', rol: 'Tümü' }); }}>Temizle</button></div>
        </form>
      </section>

      <section className="panel adminUserList">
        <div className="sectionHead compact">
          <div>
            <h2>👥 Kayıtlı Kullanıcılar</h2>
            <p>{filtreli.length} kullanıcı gösteriliyor. Rolü değiştirip kaydet, banla veya sil.</p>
          </div>
          <span className="badge">{filtreli.length} / {kullanıcılar.length}</span>
        </div>
        {filtreli.length ? (
          <div className="userRows">
            {filtreli.map((kullanıcı) => {
              const kilitli = kurucuMu(kullanıcı);
              const banlı = banlıMu(kullanıcı);
              return (
                <article className={`userRow${banlı ? ' bannedRow' : ''}`} key={kullanıcı.email}>
                  <div className="userIdentity">
                    <span className="userAvatar">{(kullanıcı.displayName || kullanıcı.email || '?').slice(0, 1).toLocaleUpperCase('tr-TR')}</span>
                    <div>
                      <b>{kullanıcı.displayName || kullanıcı.email}</b>
                      <small>{kullanıcı.email}{kullanıcı.createdAt ? ` • ${new Date(kullanıcı.createdAt).toLocaleDateString('tr-TR')}` : ''}</small>
                    </div>
                  </div>
                  <div className="userRoleCell">
                    {kilitli
                      ? <span className="userRole"><Pill tone="green">{rolEtiketi(kullanıcı.role, kullanıcı.email)}</Pill></span>
                      : (
                        <select
                          className="input roleSelect"
                          value={ATANABILIR_ROLLER.includes(String(kullanıcı.role)) ? kullanıcı.role : 'uye'}
                          onChange={(olay) => rolDegiştir(kullanıcı, olay.target.value)}
                          aria-label={`${kullanıcı.email} rolü`}
                        >
                          {ATANABILIR_ROLLER.map((seçenek) => <option key={seçenek} value={seçenek}>{rolEtiketi(seçenek)}</option>)}
                        </select>
                      )}
                  </div>
                  <Pill tone={banlı ? 'amber' : 'green'}>{banlı ? '🚫 Banlı' : '✅ Aktif'}</Pill>
                  <div className="userActions">
                    {banlı
                      ? <button className="btn" type="button" onClick={() => banla(kullanıcı, true)}>✅ Banı Kaldır</button>
                      : <button className="btn" type="button" disabled={kilitli} onClick={() => banla(kullanıcı)}>🚫 Banla</button>}
                    <button
                      className={silOnay === kullanıcı.email ? 'btn danger' : 'btn'}
                      type="button"
                      disabled={kilitli}
                      onClick={() => sil(kullanıcı)}
                    >
                      {silOnay === kullanıcı.email ? 'Onayla' : '🗑️ Sil'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <p className="muted">{kullanıcılar.length ? 'Bu filtreyle kullanıcı bulunamadı.' : 'Henüz kayıtlı kullanıcı yok.'}</p>
        )}
      </section>
    </>
  );
}
