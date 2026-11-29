'use client';

// useSearchParams kullanan SiteApp için Suspense sınırı.
// Tüm sayfa dosyaları bu bileşeni yeniden dışa aktarır.

import { Suspense } from 'react';
import SiteApp from './SiteApp';

export default function SitePage() {
  return (
    <Suspense fallback={<div className="appLoading">Yükleniyor...</div>}>
      <SiteApp />
    </Suspense>
  );
}
