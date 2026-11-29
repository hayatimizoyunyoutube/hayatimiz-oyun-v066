'use client';

// Editörlerin gönderdiği içerik önerileri. Arşive yalnızca kurucu/yönetici onayıyla
// yazılır; red işlemi öneri kuyruğundan siler, video kayıtlarına dokunmaz.

import SectionHead from '@/components/ui/SectionHead';

function saatGoster(tarih) {
  const değer = new Date(tarih);
  return Number.isNaN(değer.getTime()) ? '—' : değer.toLocaleString('tr-TR');
}

export default function AdminIcerikOnerileri({ oneriler = [], onayYetkili = false, onOnayla, onReddet, onBildir }) {
  return (
    <>
      <SectionHead
        title="📨 İçerik Önerileri"
        text="Editör önerileri arşive doğrudan yazılmaz. Onaylandığında gerçek video kaydı oluşur; reddedildiğinde hiçbir arşiv verisi değişmez."
      >
        <span className="badge">{oneriler.length} bekleyen öneri</span>
      </SectionHead>

      {!onayYetkili ? (
        <p className="panel fieldNote">Önerilerini buradan takip edebilirsin. Onaylama yetkisi kurucu ve yönetici rollerdedir.</p>
      ) : null}

      {oneriler.length ? (
        <section className="panel listPanel">
          {oneriler.map((öneri) => (
            <article className="listRow oneriSatir" key={öneri.id}>
              <div className="oneriBilgi">
                <b>{öneri.video?.title || 'Videosuz öneri'}</b>
                <span>
                  {öneri.yeni ? '➕ Yeni video' : '✏️ Güncelleme'} • {öneri.öneren || 'Bilinmeyen'} • {saatGoster(öneri.tarih)}
                </span>
                <small className="fieldNote">
                  {öneri.video?.seriesName ? `Seri: ${öneri.video.seriesName}` : 'Serisiz'}
                  {öneri.video?.youtubeId ? ` • YouTube: ${öneri.video.youtubeId}` : ''}
                </small>
              </div>
              <div className="tableActions">
                <button
                  className="miniBtn primary"
                  type="button"
                  disabled={!onayYetkili}
                  onClick={() => onOnayla(öneri.id)}
                >
                  ✅ Onayla ve Arşive Yaz
                </button>
                <button
                  className="miniBtn danger"
                  type="button"
                  disabled={!onayYetkili}
                  onClick={() => {
                    if (typeof window !== 'undefined' && !window.confirm('Bu öneri reddedilecek. Arşivdeki videolar değişmeyecek. Devam edilsin mi?')) return;
                    onReddet(öneri.id);
                  }}
                >
                  🗑️ Reddet
                </button>
              </div>
            </article>
          ))}
        </section>
      ) : (
        <section className="panel">
          <h2>Öneri yok</h2>
          <p className="muted">Editör rolündeki kullanıcılar video ekleyip düzenlediğinde öneriler burada bekler.</p>
        </section>
      )}
    </>
  );
}
