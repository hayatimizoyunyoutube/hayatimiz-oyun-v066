'use client';

// Yönetim paneli için gerçek YouTube kanalından çekilen son yayınlar.
// Kayıtlar arşive veya depolamaya yazılmaz; yalnızca sunucu yanıtı bellekte tutulur.

import SectionHead from '@/components/ui/SectionHead';

function youtubeKimliği(değer) {
  const metin = String(değer || '');
  return metin.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/)?.[1]
    || metin.match(/^[\w-]{11}$/)?.[0]
    || '';
}

function tarihEtiketi(değer) {
  const ham = String(değer || '').slice(0, 10);
  if (!ham) return 'Yayın tarihi yok';
  const nesne = new Date(`${ham}T00:00:00Z`);
  return Number.isNaN(nesne.getTime()) ? ham : nesne.toLocaleDateString('tr-TR', { timeZone: 'UTC' });
}

export default function AdminYoutubeYeni({ videolar = [], kayıt = null, durum = '', istekSayisi = 0, kotaDolu = false, onCek, limit = 12 }) {
  const arşivKimlikleri = new Set((Array.isArray(videolar) ? videolar : []).map((video) => youtubeKimliği(
    video?.youtubeId || video?.youtubeUrl || video?.playlistUrl || '',
  )).filter(Boolean));
  const gelen = kayıt && Array.isArray(kayıt.videolar) ? kayıt.videolar : [];
  const işaretli = gelen.map((video) => ({ ...video, arşivde: arşivKimlikleri.has(youtubeKimliği(video?.videoId || video?.id || video?.url)) }));
  const arşivdeOlmayan = işaretli.filter((video) => !video.arşivde).length;
  const görünür = işaretli.slice(0, Math.max(1, Number(limit) || 12));

  return (
    <section className="panel ytYeniPaneli" aria-label="YouTube yeni içerikler">
      <SectionHead title="🆕 YouTube'daki Yeni İçerikler" text="Bu panel yalnızca yönetim içindir. Kanalın son gerçek yüklemeleri sunucu proxy'sinden okunur; arşive otomatik eklenmez, sonuçlar sayfa yenilenince sıfırlanır.">
        <div className="actions">
          <button className="btn primary" type="button" disabled={Boolean(durum) || kotaDolu} onClick={onCek}>
            {durum ? '⏳ Çekiliyor' : '🔄 Yeni İçerikleri Çek'}
          </button>
        </div>
      </SectionHead>
      <div className="ytYeniDurum">
        <span className="badge">{kayıt ? `${arşivdeOlmayan} arşivde yok` : 'Henüz çekilmedi'}</span>
        {kayıt?.alindi ? <small>Son çekim: {new Date(kayıt.alindi).toLocaleString('tr-TR')}</small> : null}
        <small>{kotaDolu ? '🔋 YouTube kotası doldu; yarın tekrar dene.' : `🔋 Bu tarayıcıda bugün ${istekSayisi} YouTube isteği kayıtlı.`}</small>
      </div>
      {durum ? <p className="fieldNote" role="status">{durum}</p> : null}
      {kayıt?.kesik ? <p className="fieldNote">ℹ️ Yalnızca uploads listesinin ilk sayfası okundu; daha eski yayınlar listelenmedi.</p> : null}
      {görünür.length ? (
        <div className="ytYeniIzgara">
          {görünür.map((video) => (
            <a
              className="ytYeniKarti"
              key={video.id}
              href={video.url}
              target="_blank"
              rel="noreferrer"
              aria-label={`${video.baslik} — YouTube'da aç`}
            >
              {video.thumbnail ? <img src={video.thumbnail} alt="" loading="lazy" referrerPolicy="no-referrer" /> : <span className="devamYok">▶️</span>}
              <div>
                <b>{video.baslik}</b>
                <small>📅 {tarihEtiketi(video.yayinTarihi)}</small>
                <small className={video.arşivde ? '' : 'ytYeniEtiket'}>{video.arşivde ? '✅ Arşivde' : '🆕 Arşivde yok'}</small>
              </div>
            </a>
          ))}
        </div>
      ) : (
        <p className="muted">
          {kayıt
            ? 'Bu kanalda ilk sayfada gösterilecek gerçek yayın bulunamadı; örnek içerik üretilmez.'
            : 'Henüz çekim yapılmadı. “Yeni İçerikleri Çek” ile gerçek kanal yayınları burada görünür.'}
        </p>
      )}
    </section>
  );
}
