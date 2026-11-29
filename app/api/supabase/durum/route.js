// Supabase bağlantı ve tablo durumları. Anahtarlar yalnızca sunucuda okunur.

import { ayarlarDurumu, supabaseBaglantiTesti, supabaseOku, SUPABASE_TABLARI } from '@/lib/supabase/istemci';
import { TABLO_ANAHTARLARI } from '@/lib/supabase/donusum';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const ayarlar = ayarlarDurumu();
  if (!ayarlar.hazir) {
    return Response.json({
      ok: false,
      mesaj: `Eksik ortam değişkeni: ${ayarlar.eksik.join(', ')}`,
      ayarlar,
      baglanti: null,
      sayilar: {},
    });
  }
  try {
    const baglanti = await supabaseBaglantiTesti();
    const sayilar = {};
    for (const tablo of SUPABASE_TABLARI) {
      const satirlar = await supabaseOku(tablo, { kolonlar: TABLO_ANAHTARLARI[tablo] });
      sayilar[tablo] = satirlar.length;
    }
    return Response.json({
      ok: baglanti.bagli,
      mesaj: baglanti.bagli ? 'Supabase bağlantısı hazır.' : 'Bazı tablolara erişilemedi.',
      ayarlar,
      baglanti,
      sayilar,
    });
  } catch (hata) {
    return Response.json({
      ok: false,
      mesaj: String(hata?.message || hata),
      ayarlar,
      baglanti: null,
      sayilar: {},
    }, { status: 500 });
  }
}
