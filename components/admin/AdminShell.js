// Yönetim alanının ortak kabuğu. Yetkisiz kullanıcıya güvenli giriş ekranı gösterir.

import Link from 'next/link';
import AdminNav from '@/components/layout/AdminNav';
import EmptyState from '@/components/ui/EmptyState';
import { rolEtiketi } from '@/lib/auth';
import { VERSION } from '@/lib/constants';

export default function AdminShell({ title, pathname, admin, oturum, maintenance, children }) {
  if (!admin) {
    return (
      <EmptyState icon="🔒" title="Yetkisiz alan" text="Bu alan yönetim yetkisi gerektirir. Yetkili hesabınla giriş yaparak devam et.">
        <Link className="btn primary" href="/giris-yap">🔐 Giriş Yap</Link>
      </EmptyState>
    );
  }
  return (
    <>
      <section className="adminHero">
        <div>
          <span className="badge">🛡️ {VERSION} • Yönetim Merkezi</span>
          <h1>{title}</h1>
          <p>Video, kullanıcı, yetki, takvim ve bakım kayıtlarını yerel olarak yönet.</p>
        </div>
        <aside>
          <b>{rolEtiketi(oturum.role, oturum.email)}</b>
          <span>{oturum.email}</span>
          <small>{maintenance ? 'Bakım modu açık' : 'Bakım modu kapalı, site açık.'}</small>
        </aside>
      </section>
      <AdminNav pathname={pathname} />
      {children}
    </>
  );
}
