// Tarayıcı yerel depolama yardımcıları. Sunucu tarafında güvenli şekilde boş döner.

export function oku(anahtar, varsayılan) {
  if (typeof window === 'undefined') return varsayılan;
  try {
    const ham = window.localStorage.getItem(anahtar);
    return ham ? JSON.parse(ham) : varsayılan;
  } catch {
    return varsayılan;
  }
}

// Yazma sonucunu döndürür: arayüz "başarılı" mesajını yalnızca gerçek yazımda gösterir.
export function yaz(anahtar, değer) {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(anahtar, JSON.stringify(değer));
    return true;
  } catch {
    // Depolama kapalıysa veya kotası doluysa çağıran uyarı verir.
    return false;
  }
}
