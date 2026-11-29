// Yönetim onayıyla tüm public tabloları boşaltır. Tabloları silmez, şemayı korur.

import { ayarlarDurumu, supabaseOku, supabaseSil, SUPABASE_TABLARI } from '@/lib/supabase/istemci';
import { TABLO_ANAHTARLARI } from '@/lib/supabase/donusum';
import { yazmaYetkili } from '@/lib/supabase/yetki';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function DELETE(request) {
  if (!yazmaYetkili(request)) {
    return Response.json({ ok: false, mesaj: 'Bu işlem yönetim oturumu gerektirir.' }, { status: 403 });
  }
  const ayarlar = ayarlarDurumu();
  if (!ayarlar.hazir) {
    return Response.json({ ok: false, mesaj: `Eksik ortam değişkeni: ${ayarlar.eksik.join(', ')}` }, { status: 503 });
  }
  try {
    const sonuclar = [];
    for (const tablo of SUPABASE_TABLARI) {
      const anahtar = TABLO_ANAHTARLARI[tablo];
      const satirlar = await supabaseOku(tablo, { kolonlar: anahtar });
      const silinen = await supabaseSil(tablo, anahtar, satirlar.map((satir) => satir[anahtar]));
      sonuclar.push({ tablo, silinen });
    }
    return Response.json({ ok: true, mesaj: 'Tüm Türkçe tablolar boşaltıldı.', sonuclar });
  } catch (hata) {
    return Response.json({ ok: false, mesaj: String(hata?.message || hata) }, { status: 500 });
  }
}
