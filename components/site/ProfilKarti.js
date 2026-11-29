'use client';

// Kullanıcıya özel profil kartı. Fotoğraf oturum e-postasına göre yerelde
// saklanır ve girişliyken Supabase'e eşitlenir; 4 MB üstü veya görsel olmayan
// dosyalar reddedilir.

import { useRef, useState } from 'react';
import { rolEtiketi } from '@/lib/auth';

const SINIR = 4 * 1024 * 1024;
const BOYUT = 256;

export default function ProfilKarti({ oturum, foto, onFoto, onFotoSil }) {
  const girdiRef = useRef(null);
  const [hata, setHata] = useState('');
  const ad = oturum?.displayName || oturum?.email || 'Kullanıcı';
  const başharf = String(ad).trim().slice(0, 1).toLocaleUpperCase('tr') || '?';

  function dosyaSec(olay) {
    const dosya = olay.target.files?.[0];
    olay.target.value = '';
    if (!dosya) return;
    if (!String(dosya.type || '').startsWith('image/')) {
      setHata('⚠️ Yalnızca görsel dosyası seçebilirsin; profil değiştirilmedi.');
      return;
    }
    if (Number(dosya.size) > SINIR) {
      setHata('⚠️ Dosya 4 MB sınırını aşıyor; daha küçük bir görsel seç.');
      return;
    }
    const okuyucu = new FileReader();
    okuyucu.onerror = () => setHata('⚠️ Dosya okunamadı; profil fotoğrafı değiştirilmedi.');
    okuyucu.onload = () => {
      try {
        const görsel = new window.Image();
        görsel.onerror = () => setHata('⚠️ Görsel yüklenemedi; profil fotoğrafı değiştirilmedi.');
        görsel.onload = () => {
          const kenar = Math.min(görsel.naturalWidth || 0, görsel.naturalHeight || 0);
          if (!kenar) {
            setHata('⚠️ Geçersiz görsel boyutu; profil fotoğrafı değiştirilmedi.');
            return;
          }
          const tuval = window.document.createElement('canvas');
          tuval.width = BOYUT;
          tuval.height = BOYUT;
          const bağlam = tuval.getContext('2d');
          if (!bağlam) {
            setHata('⚠️ Görsel işlenemedi; profil fotoğrafı değiştirilmedi.');
            return;
          }
          bağlam.drawImage(görsel, (görsel.naturalWidth - kenar) / 2, (görsel.naturalHeight - kenar) / 2, kenar, kenar, 0, 0, BOYUT, BOYUT);
          onFoto(tuval.toDataURL('image/jpeg', 0.82));
          setHata('');
        };
        görsel.src = String(okuyucu.result || '');
      } catch {
        setHata('⚠️ Görsel işlenemedi; profil fotoğrafı değiştirilmedi.');
      }
    };
    okuyucu.readAsDataURL(dosya);
  }

  return (
    <section className="panel profilKarti" aria-label="Profil bilgileri">
      <div className="profilKimlik">
        <div className="profilAvatar" aria-label="Profil fotoğrafı">
          {foto ? <img src={foto} alt={`${ad} profil fotoğrafı`} /> : <span>{başharf}</span>}
        </div>
        <div className="profilBilgi">
          <span className="badge">👤 Kişisel Alan</span>
          <h2>{ad}</h2>
          <p>{oturum?.email || 'E-posta yok'}</p>
          <span className="pill pill-green">{rolEtiketi(oturum?.role, oturum?.email)}</span>
        </div>
      </div>
      <div className="profilFotoEylemler">
        <input ref={girdiRef} className="gizliDosya" type="file" accept="image/*" onChange={dosyaSec} aria-label="Profil fotoğrafı dosyası" />
        <button className="btn primary" type="button" onClick={() => girdiRef.current?.click()}>{foto ? '📷 Fotoğrafı Değiştir' : '📷 Fotoğraf Ekle'}</button>
        <button className="btn" type="button" disabled={!foto} onClick={onFotoSil}>🗑️ Fotoğrafı Kaldır</button>
        <small className="fieldNote">Görsel 256×256'a kırpılır; e-postana bağlı olarak tarayıcıda tutulur ve girişliyken Supabase'e eşitlenir.</small>
        {hata ? <small className="fieldNote hata" role="alert">{hata}</small> : null}
      </div>
    </section>
  );
}
