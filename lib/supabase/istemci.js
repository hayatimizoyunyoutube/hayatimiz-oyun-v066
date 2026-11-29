// Supabase REST istemcisi. Yalnızca sunucu tarafında (route handler) kullanılır.
// service_role anahtarı tarayıcıya asla gönderilmez; RLS bu anahtarla atlanır.
// Harici bağımlılık yok: PostgREST endpoint'leri doğrudan fetch ile çağrılır.

const URL_TEMEL = String(process.env.SUPABASE_URL || '').replace(/\/+$/, '');
const ANAHTAR = String(process.env.SUPABASE_SERVICE_ROLE_KEY || '');

export const SUPABASE_TABLARI = Object.freeze([
  'roller',
  'videolar',
  'seriler',
  'oynatma_listeleri',
  'yayin_takvimi',
  'kullanicilar',
  'guncelleme_notlari',
  'bakim_ayarlari',
  'aktiviteler',
  'site_ayarlari',
]);

export function ayarlarDurumu() {
  const eksik = [];
  if (!URL_TEMEL) eksik.push('SUPABASE_URL');
  if (!ANAHTAR) eksik.push('SUPABASE_SERVICE_ROLE_KEY');
  return { hazir: eksik.length === 0, eksik, url: URL_TEMEL ? `${URL_TEMEL}/**` : '' };
}

function istemciBasliklari(ek = {}) {
  return {
    apikey: ANAHTAR,
    Authorization: `Bearer ${ANAHTAR}`,
    'Content-Type': 'application/json',
    ...ek,
  };
}

function urlOlustur(tablo, parcalar = {}) {
  const url = new URL(`${URL_TEMEL}/rest/v1/${encodeURIComponent(tablo)}`);
  Object.entries(parcalar).forEach(([anahtar, deger]) => {
    if (deger !== undefined && deger !== null && deger !== '') url.searchParams.set(anahtar, String(deger));
  });
  return url.toString();
}

async function hataMetni(cevap) {
  const metin = await cevap.text();
  try {
    const json = JSON.parse(metin);
    return json.message || json.error || json.hint || metin;
  } catch {
    return metin || `HTTP ${cevap.status}`;
  }
}

function anahtarKontrol(tablo, anahtar) {
  if (!SUPABASE_TABLARI.includes(tablo)) throw new Error(`Bilinmeyen tablo: ${tablo}`);
  if (!/^[a-z_][a-z0-9_]*$/i.test(anahtar)) throw new Error(`Geçersiz anahtar alanı: ${anahtar}`);
}

async function istek(tablo, parcalar, secenekler = {}) {
  if (!ayarlarDurumu().hazir) {
    const { eksik } = ayarlarDurumu();
    throw new Error(`Supabase ayarları eksik: ${eksik.join(', ')}. .env.local dosyasını kontrol et.`);
  }
  const cevap = await fetch(urlOlustur(tablo, parcalar), {
    method: secenekler.method || 'GET',
    headers: istemciBasliklari(secenekler.headers),
    body: secenekler.body,
    cache: 'no-store',
  });
  if (!cevap.ok) throw new Error(`${tablo}: ${await hataMetni(cevap)}`);
  const metin = await cevap.text();
  return metin ? JSON.parse(metin) : [];
}

// Tek seferde en fazla 1000 satır okunur; sayfalama otomatik yapılır.
export async function supabaseOku(tablo, { kolonlar = '*', sirala = '' } = {}) {
  anahtarKontrol(tablo, 'id');
  const tumu = [];
  const parca = 1000;
  for (let baslangic = 0; baslangic < 100000; baslangic += parca) {
    const satirlar = await istek(tablo, { select: kolonlar, order: sirala }, {
      headers: { Range: `${baslangic}-${baslangic + parca - 1}` },
    });
    tumu.push(...satirlar);
    if (satirlar.length < parca) break;
  }
  return tumu;
}

function parcala(liste, boyut) {
  const sonuc = [];
  for (let i = 0; i < liste.length; i += boyut) sonuc.push(liste.slice(i, i + boyut));
  return sonuc;
}

export async function supabaseYaz(tablo, kayitlar, anahtar = 'id') {
  anahtarKontrol(tablo, anahtar);
  if (!Array.isArray(kayitlar) || kayitlar.length === 0) return 0;
  let yazilan = 0;
  for (const parca of parcala(kayitlar, 200)) {
    await istek(tablo, { on_conflict: anahtar }, {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify(parca),
    });
    yazilan += parca.length;
  }
  return yazilan;
}

function degerKac(deger) {
  return String(deger).replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

export async function supabaseSil(tablo, anahtar, degerler) {
  anahtarKontrol(tablo, anahtar);
  const temiz = [...new Set(degerler.map(String).filter(Boolean))];
  if (temiz.length === 0) return 0;
  let silinen = 0;
  for (const parca of parcala(temiz, 100)) {
    const filtre = `in.(${parca.map((d) => `"${degerKac(d)}"`).join(',')})`;
    await istek(tablo, { [anahtar]: filtre }, {
      method: 'DELETE',
      headers: { Prefer: 'return=minimal' },
    });
    silinen += parca.length;
  }
  return silinen;
}

// Tabloyu gelen kayıtlarla eşitler: eksikleri yazar, gelmeyenleri siler.
export async function supabaseEsitle(tablo, kayitlar, anahtar = 'id', normalize = null) {
  anahtarKontrol(tablo, anahtar);
  const kayitlarDizi = Array.isArray(kayitlar) ? kayitlar : [];
  const normalizeEt = typeof normalize === 'function' ? normalize : (kayit) => kayit;
  const hazir = kayitlarDizi.map(normalizeEt);
  const gelenAnahtarlar = hazir.map((kayit) => String(kayit[anahtar] ?? '')).filter(Boolean);
  if (hazir.length !== gelenAnahtarlar.length) {
    throw new Error(`${tablo}: bazı kayıtların "${anahtar}" alanı boş; eşitleme yapılmadı.`);
  }
  const mevcut = await supabaseOku(tablo, { kolonlar: anahtar });
  const mevcutAnahtarlar = mevcut.map((satir) => String(satir[anahtar] ?? '')).filter(Boolean);
  const silinecekler = mevcutAnahtarlar.filter((deger) => !gelenAnahtarlar.includes(deger));
  const silinen = await supabaseSil(tablo, anahtar, silinecekler);
  const yazilan = await supabaseYaz(tablo, hazir, anahtar);
  return { tablo, yazilan, silinen, toplam: hazir.length };
}

export async function supabaseBaglantiTesti() {
  if (!ayarlarDurumu().hazir) return { bagli: false, ...ayarlarDurumu(), tablolar: [] };
  const tablolar = [];
  for (const tablo of SUPABASE_TABLARI) {
    try {
      const satirlar = await istek(tablo, { select: '*', limit: 1 });
      tablolar.push({ ad: tablo, durum: 'ok', ornek: satirlar.length > 0 });
    } catch (hata) {
      tablolar.push({ ad: tablo, durum: 'hata', mesaj: String(hata.message || hata).slice(0, 240) });
    }
  }
  return { bagli: tablolar.every((t) => t.durum === 'ok'), ...ayarlarDurumu(), tablolar };
}
