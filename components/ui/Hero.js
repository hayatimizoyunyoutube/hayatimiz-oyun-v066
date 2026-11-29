// Sayfa giriş alanı. Referans sitedeki koyu gradyanlı üst bölümün profesyonel karşılığı.

export default function Hero({ badge, title, text, children, aside, className = '', badgeClass = '' }) {
  return (
    <section className={`hero ${className}`.trim()}>
      <div className="heroCopy">
        {badge ? <span className={`badge ${badgeClass}`.trim()}>{badge}</span> : null}
        <h1>{title}</h1>
        {text ? <p>{text}</p> : null}
        {children}
      </div>
      {aside ? <aside className="heroAside">{aside}</aside> : null}
    </section>
  );
}
