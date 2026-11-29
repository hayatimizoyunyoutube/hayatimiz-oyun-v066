// Rol ve oturum yardımcıları. Kurucu e-postası her zaman kurucu sayılır.

import { ADMIN_EMAIL, ADMIN_ROLES, ROLE_LABELS } from './constants';

export function rolEtiketi(rol, eposta) {
  if (eposta === ADMIN_EMAIL) return ROLE_LABELS.kurucu;
  return ROLE_LABELS[rol] || ROLE_LABELS.uye;
}

export function yetkiliMi(oturum) {
  return Boolean(oturum && ADMIN_ROLES.includes(oturum.role));
}

// Editör önerilerini onaylama yetkisi yönetici rollerdedir; editör kendi önerisini onaylayamaz.
const ONAY_ROLLERI = ['kurucu', 'yetkili', 'moderator', 'yayinci'];

export function onayYetkili(oturum) {
  return Boolean(oturum && (oturum.email === ADMIN_EMAIL || ONAY_ROLLERI.includes(oturum.role)));
}

export function editorMu(oturum) {
  return Boolean(oturum && oturum.email !== ADMIN_EMAIL && oturum.role === 'editor');
}

export function oturumOluştur({ eposta, ad, rol }) {
  return {
    email: eposta,
    displayName: ad || 'Hayatımız Oyun Üyesi',
    role: eposta === ADMIN_EMAIL ? 'kurucu' : rol,
    adminToken: '',
  };
}
