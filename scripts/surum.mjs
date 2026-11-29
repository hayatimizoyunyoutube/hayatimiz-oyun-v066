// Sürüm kuralı: sağdaki (yama) 0 → 9 arası artar; 9'dan sonra ortadaki (alt)
// bir artar ve sağdaki 0'a döner. Ortadaki de 9'u geçince en soldaki (ana) artar.
const SURUM_KALIBI = /^v?(\d+)\.(\d+)\.(\d+)$/;

export function surumArtir(girdi) {
  const eslesme = SURUM_KALIBI.exec(String(girdi ?? '').trim());
  if (!eslesme) {
    throw new Error(`Geçersiz sürüm biçimi: "${girdi}". Beklenen örnek: v0.2.0`);
  }

  let [ana, alt, yama] = eslesme.slice(1).map(Number);

  if (yama < 9) {
    yama += 1;
  } else if (alt < 9) {
    alt += 1;
    yama = 0;
  } else {
    ana += 1;
    alt = 0;
    yama = 0;
  }

  return `v${ana}.${alt}.${yama}`;
}
