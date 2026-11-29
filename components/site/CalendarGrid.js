// Ay bazlı yayın takvimi. Referansın "Takvim / Ay Görünümü" düzeni yerel etkinlik kayıtlarıyla beslenir.
// Saat bilgisi SiteApp'teki saniyelik sayaçtan gelir; sunucuda deterministik yer tutucu gösterilir.

const HAFTALAR = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];

function ikiHane(değer) {
  return String(değer).padStart(2, '0');
}

function yerelTarih(tarih) {
  return `${tarih.getFullYear()}-${ikiHane(tarih.getMonth() + 1)}-${ikiHane(tarih.getDate())}`;
}

function etkinlikBaşlığı(etkinlik) {
  const oyun = String(etkinlik.gameTitle || '').trim();
  const bölüm = String(etkinlik.episodeNumber || '').trim();
  if (oyun) return `${oyun}${bölüm ? ` • ${bölüm}` : ''}`;
  return String(etkinlik.title || etkinlik.type || 'Yayın').trim();
}

export function BugünSaati({ şimdi }) {
  const gün = şimdi
    ? şimdi.toLocaleDateString('tr-TR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })
    : '—';
  const saat = şimdi
    ? new Intl.DateTimeFormat('tr-TR', { hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).format(şimdi)
    : '--:--:--';
  return (
    <article className="todayClockCard" data-today-clock="">
      <span>📍 Bugün</span>
      <b>{gün}</b>
      <strong>🕒 {saat}</strong>
    </article>
  );
}

export default function CalendarGrid({ etkinlikler = [], videolar = [], şimdi = null, admin = false }) {
  const satırlar = [...etkinlikler]
    .filter((etkinlik) => etkinlik && etkinlik.date)
    .sort((a, b) => String(a.date).localeCompare(String(b.date)) || String(a.time || '').localeCompare(String(b.time || '')));
  const canlı = satırlar.filter((etkinlik) => String(etkinlik.type || '').toLocaleLowerCase('tr').includes('canlı')).length;
  const video = satırlar.filter((etkinlik) => String(etkinlik.type || '').toLocaleLowerCase('tr').includes('video')).length;

  const bugun = şimdi || new Date();
  const temel = satırlar.length ? new Date(`${String(satırlar[0].date).slice(0, 10)}T12:00:00`) : bugun;
  const yıl = temel.getFullYear();
  const ay = temel.getMonth();
  const ayAdı = temel.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' });
  const günSayısı = new Date(yıl, ay + 1, 0).getDate();
  const ilkGün = (new Date(yıl, ay, 1).getDay() + 6) % 7;

  const günlük = new Map();
  satırlar.forEach((etkinlik) => {
    const anahtar = String(etkinlik.date).slice(0, 10);
    if (!günlük.has(anahtar)) günlük.set(anahtar, []);
    günlük.get(anahtar).push(etkinlik);
  });
  // Yalnızca gerçek kayıtların saatleri karşılaştırılır; saati olmayan yayın için 20:00 varsayılmaz.
  const dakika = (değer) => {
    const eşleşme = /^(\d{1,2}):(\d{2})/.exec(String(değer || ''));
    if (!eşleşme) return null;
    const saat = Number(eşleşme[1]);
    const dakikalar = Number(eşleşme[2]);
    return saat < 24 && dakikalar < 60 ? saat * 60 + dakikalar : null;
  };
  const kimlik = (etkinlik) => String(etkinlik.videoId || '').trim()
    || etkinlikBaşlığı(etkinlik).toLocaleLowerCase('tr').replace(/\s+/g, ' ');
  const çakışanGünler = new Set();
  const çakışmalar = [];
  günlük.forEach((kayıtlar, anahtar) => {
    for (let i = 0; i < kayıtlar.length; i += 1) {
      for (let j = i + 1; j < kayıtlar.length; j += 1) {
        const ilk = kayıtlar[i];
        const ikinci = kayıtlar[j];
        const ilkDakika = dakika(ilk.time);
        const ikinciDakika = dakika(ikinci.time);
        const yakınSaat = ilkDakika !== null && ikinciDakika !== null && Math.abs(ilkDakika - ikinciDakika) < 30;
        const yinelenen = kimlik(ilk) === kimlik(ikinci);
        if (!yakınSaat && !yinelenen) continue;
        çakışanGünler.add(anahtar);
        çakışmalar.push({
          anahtar: `${anahtar}-${ilk.id || i}-${ikinci.id || j}`,
          tarih: anahtar,
          saatler: `${ilk.time || 'saat yok'} / ${ikinci.time || 'saat yok'}`,
          sebep: yinelenen ? 'Aynı oyun/bölüm gün içinde yineleniyor' : 'Yayın saatleri 30 dakikadan az aralıklı',
          ilk: etkinlikBaşlığı(ilk),
          ikinci: etkinlikBaşlığı(ikinci),
        });
      }
    }
  });
  const bugünAnahtarı = yerelTarih(bugun);
  const hücreler = [...Array(ilkGün).fill(null)];
  for (let gün = 1; gün <= günSayısı; gün += 1) {
    const anahtar = `${yıl}-${ikiHane(ay + 1)}-${ikiHane(gün)}`;
    hücreler.push({ gün, anahtar, etkinlikler: günlük.get(anahtar) || [] });
  }
  while (hücreler.length % 7) hücreler.push(null);

  const kapakBul = (etkinlik) => {
    const ad = etkinlikBaşlığı(etkinlik);
    const eşleşen = videolar.find((video) => video.title === ad || video.seriesName === ad);
    return String(etkinlik.cover || eşleşen?.cover || '').trim();
  };

  return (
    <>
      <script
        dangerouslySetInnerHTML={{
          __html: `(function(){if(window.__hyoSaatSayaci)return;function guncelle(){var d=new Date();var gun=d.toLocaleDateString('tr-TR',{weekday:'long',day:'2-digit',month:'long',year:'numeric'});var saat=new Intl.DateTimeFormat('tr-TR',{hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).format(d);document.querySelectorAll('[data-today-clock]').forEach(function(kart){var b=kart.querySelector('b'),s=kart.querySelector('strong');if(b)b.textContent=gun;if(s)s.textContent='🕒 '+saat;});}guncelle();window.__hyoSaatSayaci=setInterval(guncelle,1000);})();`,
        }}
      />
      <section className="archiveStats calendarStats">
        <BugünSaati şimdi={şimdi} />
        <article><b>{satırlar.length}</b><span>📅 Toplam Plan</span></article>
        <article><b>{canlı}</b><span>🔴 Canlı Yayın</span></article>
        <article><b>{video}</b><span>▶️ Video</span></article>
        <article><b>{satırlar.length ? ayAdı : 'Takvim'}</b><span>🗓️ Ay Görünümü</span></article>
      </section>
      <section className="panel publicMonthCalendar">
        <div className="sectionHead compact">
          <div>
            <h2>🗓️ {ayAdı}</h2>
            <p>{satırlar.length ? 'Yayınlar gün kutularına işlendi.' : 'Henüz yayın planı yok; yine de takvim görünümü boş ay olarak gösterilir.'}</p>
          </div>
          {admin ? <a className="btn primary" href="/yonetim/yayin-takvimi">📅 Yayın Ekle</a> : null}
        </div>
        <div className="todayCalendarInfo"><BugünSaati şimdi={şimdi} /></div>
        <div className="publicCalendarWeek">{HAFTALAR.map((gün) => <b key={gün}>{gün}</b>)}</div>
        <div className="publicMonthGrid">
          {hücreler.map((hücre, sıra) => {
            if (!hücre) return <article className="publicMonthCell mutedCell" key={`bos-${sıra}`} />;
            return (
              <article
                className={`publicMonthCell ${hücre.etkinlikler.length ? 'hasEvent' : ''} ${hücre.anahtar === bugünAnahtarı ? 'todayCell' : ''} ${çakışanGünler.has(hücre.anahtar) ? 'cakismaVar' : ''}`}
                key={hücre.anahtar}
              >
                <strong>{hücre.gün}</strong>
                {hücre.etkinlikler.length
                  ? hücre.etkinlikler.slice(0, 3).map((etkinlik) => {
                      const kapak = kapakBul(etkinlik);
                      return (
                        <div className="publicTinyEvent withCover" key={etkinlik.id}>
                          {kapak ? <img src={kapak} alt="" /> : <span className="coverFallback">🎬</span>}
                          <span>{etkinlik.time || '20:00'}</span>
                          <b>{etkinlikBaşlığı(etkinlik)}</b>
                          <small>{etkinlik.type || 'Plan'}</small>
                        </div>
                      );
                    })
                  : <em>Plan yok</em>}
                {hücre.etkinlikler.length > 3 ? <i>+{hücre.etkinlikler.length - 3} kayıt</i> : null}
              </article>
            );
          })}
        </div>
      </section>
      {çakışmalar.length ? (
        <section className="panel calendarCakisma" aria-label="Yayın çakışma uyarıları">
          <div className="sectionHead compact">
            <div>
              <h2>⚠️ Yayın Çakışması</h2>
              <p>Gerçek yayın kayıtlarında aynı gün içinde yakın saat veya yinelenen oyun/bölüm bulundu. Hiçbir kayıt otomatik değiştirilmez.</p>
            </div>
            <span className="badge">{çakışmalar.length} uyarı</span>
          </div>
          <div className="cakismaListe">
            {çakışmalar.map((çakışma) => (
              <article className="cakismaSatir" key={çakışma.anahtar}>
                <b>{çakışma.tarih} • {çakışma.saatler}</b>
                <span>{çakışma.ilk} ↔ {çakışma.ikinci}</span>
                <small>{çakışma.sebep}</small>
              </article>
            ))}
          </div>
        </section>
      ) : null}
      {satırlar.length ? (
        <section className="publicCalendarList panel">
          <div className="sectionHead compact">
            <div>
              <h2>📌 Yaklaşan Yayınlar</h2>
              <p>Tüm kayıtlar takvimin altında oyun kapaklı kartlar olarak da görünür.</p>
            </div>
          </div>
          <div className="miniList coverEventList">
            {satırlar.map((etkinlik) => {
              const kapak = kapakBul(etkinlik);
              return (
                <article className="event coverEvent" key={etkinlik.id}>
                  {kapak ? <img src={kapak} alt="" /> : <span className="coverFallback">🎬</span>}
                  <div>
                    <span className="pill green">{etkinlik.date} • {etkinlik.time || '20:00'}</span>
                    <h3>{etkinlikBaşlığı(etkinlik)}</h3>
                    <p>{etkinlik.type || 'Yayın'}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ) : null}
    </>
  );
}
