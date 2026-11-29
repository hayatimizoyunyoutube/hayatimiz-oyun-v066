'use client';

// Yedek dosyasından geri yükleme. Dosya okunur, şema doğrulanır ve fark önizlenir.
// Kullanıcı açıkça onaylamadan hiçbir localStorage anahtarına yazılmaz.

import { useState } from 'react';
import SectionHead from '@/components/ui/SectionHead';
import { csvSatırlarıOku, csvVideoYap } from '@/lib/utils';

const CSV_BAŞLIKLARI = ['Video', 'Durum', 'Tür', 'Seri', 'Bölüm', 'İzlenen', 'Çıkış Tarihi', 'Etiketler', 'Açıklama'];
const JSON_DIZILERI = ['videolar', 'kullanicilar', 'etkinlikler', 'notlar', 'aktiviteler'];

function jsonDoğrula(veri) {
  if (!veri || typeof veri !== 'object' || Array.isArray(veri)) return 'JSON kökü nesne olmalı.';
  const eksik = JSON_DIZILERI.filter((anahtar) => !Array.isArray(veri[anahtar]));
  if (eksik.length) return `Eksik veya geçersiz alan: ${eksik.join(', ')}.`;
  return '';
}

export default function AdminGeriYukleme({ videolar, onJSONUygula, onCSVUygula, onBildir }) {
  const [özet, setÖzet] = useState(null);
  const [hata, setHata] = useState('');
  const [onay, setOnay] = useState(false);

  async function dosyaSeç(olay) {
    const dosya = olay.target.files?.[0];
    setOnay(false);
    setHata('');
    setÖzet(null);
    if (!dosya) return;
    const metin = await dosya.text();
    if (dosya.name.toLowerCase().endsWith('.json')) {
      let veri;
      try {
        veri = JSON.parse(metin);
      } catch {
        setHata('JSON dosyası okunamadı; geçersiz biçim.');
        return;
      }
      const sorun = jsonDoğrula(veri);
      if (sorun) {
        setHata(`Geri yükleme reddedildi: ${sorun}`);
        return;
      }
      setÖzet({
        tip: 'json',
        ad: dosya.name,
        veri,
        satırlar: JSON_DIZILERI.map((anahtar) => [anahtar, veri[anahtar].length]),
      });
      return;
    }
    if (dosya.name.toLowerCase().endsWith('.csv')) {
      const satırlar = csvSatırlarıOku(metin);
      if (!satırlar.length) {
        setHata('CSV dosyası boş; okunabilir satır yok.');
        return;
      }
      const başlıklar = satırlar[0].map((başlık) => başlık.trim());
      const eksik = CSV_BAŞLIKLARI.filter((başlık) => !başlıklar.includes(başlık));
      if (eksik.length) {
        setHata(`CSV başlıkları eksik: ${eksik.join(', ')}.`);
        return;
      }
      const gelenVideolar = satırlar.slice(1).map((satır) => csvVideoYap(satır, başlıklar, videolar)).filter((video) => video.title);
      if (!gelenVideolar.length) {
        setHata('CSV içinde başlıklı oyun satırı yok.');
        return;
      }
      const mevcutKimlikler = new Set(videolar.map((video) => String(video.id)));
      const korunan = gelenVideolar.filter((video) => mevcutKimlikler.has(String(video.id))).length;
      setÖzet({
        tip: 'csv',
        ad: dosya.name,
        veri: gelenVideolar,
        satırlar: [
          ['CSV satırı', gelenVideolar.length],
          ['Kimliği korunan', korunan],
          ['Yeni kayıt', gelenVideolar.length - korunan],
          ['Mevcut arşiv', videolar.length],
        ],
      });
      return;
    }
    setHata('Yalnızca .json veya .csv dosyası desteklenir.');
  }

  function uygula() {
    if (!özet || !onay) {
      onBildir('⚠️ Önce dosyayı seç ve onay kutusunu işaretle.');
      return;
    }
    const başarı = özet.tip === 'json' ? onJSONUygula(özet.veri) : onCSVUygula(özet.veri);
    if (!başarı) {
      onBildir('⚠️ Geri yükleme uygulanamadı; mevcut kayıtlar korundu.');
      return;
    }
    onBildir(özet.tip === 'json' ? 'JSON yedeği geri yüklendi.' : 'CSV oyunları içe aktarıldı.');
    setÖzet(null);
    setOnay(false);
  }

  return (
    <section className="panel geriYukleme">
      <SectionHead
        title="📥 İçe Aktarma ve Geri Yükleme"
        text="Dışa aktarılmış JSON yedeği veya CSV listesi seçilir; şema doğrulanır ve fark önizlenir. Onay verilmeden hiçbir kayıt değişmez."
      />
      <input
        className="input"
        type="file"
        accept=".json,.csv,application/json,text/csv"
        onChange={dosyaSeç}
        aria-label="Yedek dosyası seç"
      />
      {hata ? <p className="geriYuklemeHata" role="alert">{hata}</p> : null}
      {özet ? (
        <div className="geriYuklemeOnizleme">
          <div className="sectionHead compact">
            <div>
              <h3>🔎 Önizleme — {özet.ad}</h3>
              <p>{özet.tip === 'json' ? 'JSON yedeğindeki gerçek kayıt sayıları.' : 'CSV satırlarından üretilecek gerçek oyun kayıtları.'}</p>
            </div>
            <span className="badge">{özet.tip.toUpperCase()}</span>
          </div>
          <div className="geriYuklemeSatirlar">
            {özet.satırlar.map(([etiket, değer]) => (
              <article key={etiket}><b>{değer}</b><span>{etiket}</span></article>
            ))}
          </div>
          <label className="geriYuklemeOnay">
            <input type="checkbox" checked={onay} onChange={(olay) => setOnay(olay.target.checked)} />
            <span>Önizlenen kayıtların mevcut verilerin yerine yazılmasını onaylıyorum.</span>
          </label>
          <div className="actions">
            <button className="btn primary" type="button" disabled={!onay} onClick={uygula}>✅ Onayla ve Uygula</button>
            <button className="btn" type="button" onClick={() => { setÖzet(null); setOnay(false); }}>✖️ Vazgeç</button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
