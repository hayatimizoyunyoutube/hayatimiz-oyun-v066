// Tarayıcıdan kendi route handler'larımıza erişim. service_role anahtarı burada yoktur.

import { STORAGE } from '@/lib/constants';
import { oku } from '@/lib/store';

function oturumBaşlığı() {
  const oturum = oku(STORAGE.session, null);
  return JSON.stringify({
    email: String(oturum?.email || ''),
    role: String(oturum?.role || ''),
  });
}

export async function supabaseApi(yol, { method = 'GET', body } = {}) {
  let cevap;
  try {
    cevap = await fetch(`/api/supabase/${yol}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        'x-hyo-oturum': oturumBaşlığı(),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: 'no-store',
    });
  } catch {
    throw new Error('API\'ye ulaşılamadı. Next.js sunucusunun açık olduğundan emin ol.');
  }
  const sonuç = await cevap.json().catch(() => ({}));
  if (!cevap.ok || sonuç.ok === false) {
    const hata = new Error(sonuç.mesaj || sonuç.hata || `HTTP ${cevap.status}`);
    hata.veri = sonuç;
    throw hata;
  }
  return sonuç;
}
