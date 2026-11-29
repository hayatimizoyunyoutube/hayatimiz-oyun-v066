// Üst bar: marka, ortalanmış kategori menüsü ve oturum aksiyonları.
// Arama alanı üst bardan kaldırıldı; sayfalar kendi arama formunu kullanır.
// Sol menü yok; kategoriler yalnızca burada listelenir.

import Image from 'next/image';
import Link from 'next/link';
import { NAV, VERSION } from '@/lib/constants';
import { rolEtiketi } from '@/lib/auth';

export default function TopBar({ pathname, admin, oturum, foto = '', onCikis }) {
  const etkin = (href) => {
    const yol = href.split('?')[0];
    return yol === '/yonetim' ? pathname.startsWith('/yonetim') : pathname === yol || pathname.startsWith(`${yol}/`);
  };
  const görünenAd = String(oturum?.displayName || oturum?.email || 'Profil').trim() || 'Profil';
  const başharf = görünenAd.slice(0, 1).toLocaleUpperCase('tr') || '?';
  return (
    <header className="topbar">
      <Link href="/ana-sayfa" className="topBrand">
        <span className="brandMark">
          <Image src="/hayatimiz-logo.png" alt="Hayatımız Oyun logosu" width={52} height={52} priority />
        </span>
        <span className="brandText"><b>Hayatımız Oyun</b><small>{VERSION} • Videolar</small></span>
      </Link>
      <nav className="topNav" aria-label="Kategoriler">
        {NAV.map((madde) => (
          <Link key={madde.href} href={madde.href} className={etkin(madde.href) ? 'active' : ''}>
            {madde.label}
          </Link>
        ))}
      </nav>
      <div className="topAuth">
        {oturum
          ? <span className="roleChip">{rolEtiketi(oturum.role, oturum.email)}</span>
          : <span className="roleChip mutedRole">👤 Misafir</span>}
        {admin ? <Link className="btn adminBtn" href="/yonetim">🛡️ Yönetim Paneli</Link> : null}
        {oturum ? (
          <>
            <Link className="btn topProfile" href="/profil" aria-label={`${görünenAd} profilini aç`}>
              <span className="topProfileAvatar" aria-hidden="true">
                {foto ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={foto} alt="" />
                ) : <b>{başharf}</b>}
              </span>
              <span className="topProfileAd">{görünenAd}</span>
            </Link>
            <button className="btn" type="button" onClick={onCikis}>🚪 Çıkış Yap</button>
          </>
        ) : (
          <>
            <Link className="btn" href="/giris-yap">🔐 Giriş Yap</Link>
            <Link className="btn primary" href="/kayit-ol">➕ Kayıt Ol</Link>
          </>
        )}
      </div>
    </header>
  );
}
