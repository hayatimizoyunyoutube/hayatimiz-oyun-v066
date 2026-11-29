// Yönetim paneli sekmeleri. 20 bağlantı yerine 6 grup gösterir; rotalar korunur.

'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { ADMIN_NAV, ADMIN_NAV_GRUPLARI } from '@/lib/constants';

export default function AdminNav({ pathname }) {
  const gruplar = useMemo(() => ADMIN_NAV_GRUPLARI.map((grup) => ({
    ...grup,
    maddeler: grup.hrefs
      .map((href) => ADMIN_NAV.find((madde) => madde.href === href))
      .filter(Boolean),
  })), []);

  const aktifGrupId = useMemo(
    () => gruplar.find((grup) => grup.maddeler.some((madde) => madde.href === pathname))?.id || gruplar[0].id,
    [gruplar, pathname],
  );
  const [seçili, setSeçili] = useState(aktifGrupId);

  useEffect(() => {
    setSeçili(aktifGrupId);
  }, [aktifGrupId]);

  const seçiliGrup = gruplar.find((grup) => grup.id === seçili) || gruplar[0];

  return (
    <nav className="adminNav" aria-label="Yönetim menüsü">
      <div className="adminNavGroups">
        {gruplar.map((grup) => {
          const buGrupAktif = grup.id === aktifGrupId;
          return (
            <button
              key={grup.id}
              type="button"
              className={`adminNavGroup${seçili === grup.id ? ' active' : ''}${buGrupAktif ? ' current' : ''}`}
              onClick={() => setSeçili(grup.id)}
              aria-pressed={seçili === grup.id}
            >
              {grup.label}
            </button>
          );
        })}
      </div>
      <div className="adminNavLinks">
        {seçiliGrup.maddeler.map((madde) => (
          <Link key={madde.href} href={madde.href} className={pathname === madde.href ? 'active' : ''}>
            {madde.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
