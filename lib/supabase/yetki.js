// Yazma işlemleri için hafif yerel oturum kontrolü.
// Not: Site girişi localStorage tabanlıdır; bu kontrol gerçek kimlik doğrulaması yerine geçmez.
// Üretimde Supabase Auth + RLS politikaları kullanılmalıdır.

import { ADMIN_EMAIL, ADMIN_ROLES } from '@/lib/constants';

export function oturumBilgisi(request) {
  const ham = request.headers.get('x-hyo-oturum');
  if (!ham) return null;
  try {
    const oturum = JSON.parse(ham);
    if (!oturum || typeof oturum !== 'object') return null;
    return { email: String(oturum.email || ''), role: String(oturum.role || '') };
  } catch {
    return null;
  }
}

export function yazmaYetkili(request) {
  const oturum = oturumBilgisi(request);
  if (!oturum) return false;
  return oturum.email === ADMIN_EMAIL || ADMIN_ROLES.includes(oturum.role);
}
