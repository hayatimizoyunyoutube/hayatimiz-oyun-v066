// Gerçek YouTube kapak adaylarını sunucuda doğrular. YouTube bazı kimliklerde
// maxresdefault için HTTP 404 döndürüp gövdeye 120x90 placeholder koyduğundan
// tarayıcı hata üretmeden düşük kaliteli görseli yükler. HEAD durum kodu gerçek
// durumu gösterdiği için doğrulama burada yapılır; istemci yalnızca var olan
// görseli ister. Sahte/demo kapak üretilmez, özel kapaklara dokunulmaz.

const KALITELER = ['maxresdefault', 'sddefault', 'hqdefault', 'mqdefault'];
const KIMLIK = /^[\w-]{11}$/;
const GRUP_BOYUTU = 20;
const SINIR = 400;

async function enIyiKapak(kimlik) {
  for (const kalite of KALITELER) {
    const url = `https://i.ytimg.com/vi/${kimlik}/${kalite}.jpg`;
    try {
      const yanıt = await fetch(url, { method: 'HEAD', cache: 'force-cache' });
      if (yanıt.ok) return url;
    } catch {
      // Sıradaki gerçek adaya geçilir.
    }
  }
  return `https://i.ytimg.com/vi/${kimlik}/hqdefault.jpg`;
}

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const ham = String(new URL(request.url).searchParams.get('ids') || '');
  const kimlikler = [...new Set(ham.split(',').map((kimlik) => kimlik.trim()).filter((kimlik) => KIMLIK.test(kimlik)))].slice(0, SINIR);
  if (!kimlikler.length) {
    return Response.json({ ok: false, mesaj: 'Geçerli video kimliği yok.' }, { status: 400 });
  }
  const kapaklar = {};
  for (let indis = 0; indis < kimlikler.length; indis += GRUP_BOYUTU) {
    const grup = kimlikler.slice(indis, indis + GRUP_BOYUTU);
    const sonuçlar = await Promise.all(grup.map(async (kimlik) => [kimlik, await enIyiKapak(kimlik)]));
    sonuçlar.forEach(([kimlik, url]) => { kapaklar[kimlik] = url; });
  }
  return Response.json({ ok: true, kapaklar });
}
