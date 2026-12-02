'use client';

// Gerçek yerel yazımlardan üretilen geçmiş. Geri alma iki adımlı onay ister.
// Şema doğrulanmayan kayıtlar listelenmez ve asla yazıma dönüşmez.

import { useState } from 'react';
import SectionHead from '@/components/ui/SectionHead';
import { STORAGE } from '@/lib/constants';

const ETIKETLER = {
  [STORAGE.videos]: '🎬 Videolar',
  [STORAGE.users]: '👥 Kullanıcılar',
  [STORAGE.events]: '📅 Takvim',
  [STORAGE.notes]: '📝 Notlar',
  [STORAGE.oynatmaListeleri]: '📺 Oynatma Listeleri',
  [STORAGE.favoriler]: '⭐ Favoriler',
  [STORAGE.izlemeListesi]: '📋 İzleme Listesi',
  [STORAGE.videoNotlari]: '🕒 Video Notları',
  [STORAGE.aramaProfilleri]: '💾 Arama Profilleri',
  [STORAGE.oneriler]: '📨 Öneriler',
  [STORAGE.seriCakismalari]: '⚖️ Seri Kararları',
  [STORAGE.maintenance]: '🛠️ Bakım Modu',
};

function gecerli(girdi) {
  const once = girdi?.once;
  return girdi && typeof girdi === 'object'
    && once && typeof once === 'object' && !Array.isArray(once)
    && Object.keys(once).length > 0
    && Object.keys(once).every((anahtar) => Object.hasOwn(ETIKETLER, anahtar));
}

export default function AdminDegisiklikGecmisi({ girdiler = [], onGeriAl, onBildir }) {
  const [onayId, setOnayId] = useState('');
  const kayıtlar = (Array.isArray(girdiler) ? girdiler : []).filter(gecerli);

  function geriAl(girdi) {
    const başarı = onGeriAl(girdi);
    setOnayId('');
    if (!başarı) onBildir('⚠️ Geri alma uygulanamadı; kayıtlar korundu.');
  }

  return (
    <section className="panel degisiklikGecmisi">
      <SectionHead
        title="🕰️ Değişiklik Geçmişi"
        text="Gerçek yazımlardan alınan son 30 anlık görüntü. Videolar ve oynatma listeleri gibi büyük koleksiyonlar yer kaplamaması için anlık görüntüye alınmaz; bu işlemler Aktivite Kaydı'nda görünür. Geri alma yalnızca açık onayla uygulanır; her adım yeniden kaydedilir."
      />
      <p className="dataHealthStatus">{kayıtlar.length} gerçek kayıt • geri alma iki adımlı onay ister</p>
      {!kayıtlar.length ? <p className="muted">Henüz gerçek değişiklik kaydı yok; örnek geçmiş üretilmez.</p> : null}
      <div className="gecmisListe">
        {kayıtlar.map((girdi) => {
          const anahtarlar = Object.keys(girdi.once);
          return (
            <article className="gecmisSatir" key={girdi.id || girdi.tarih}>
              <div className="gecmisUst">
                <b>{girdi.olay}</b>
                <span>{new Date(girdi.tarih).toLocaleString('tr-TR')}</span>
                <span>{girdi.aktör || 'Sistem'}</span>
              </div>
              <p className="gecmisDetay">{girdi.detay || '—'}</p>
              <div className="gecmisAnahtarlar">
                {anahtarlar.map((anahtar) => <span key={anahtar}>{ETIKETLER[anahtar]}</span>)}
              </div>
              <div className="gecmisEylem">
                <button className="btn" type="button" onClick={() => setOnayId(onayId === girdi.id ? '' : girdi.id)}>↩️ Geri Al</button>
                {onayId === girdi.id ? (
                  <div className="gecmisOnay">
                    <span>Bu {anahtarlar.length} anahtar eski hâline dönecek. Emin misin?</span>
                    <button className="btn primary" type="button" onClick={() => geriAl(girdi)}>✅ Evet, geri al</button>
                    <button className="btn" type="button" onClick={() => setOnayId('')}>Vazgeç</button>
                  </div>
                ) : null}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
