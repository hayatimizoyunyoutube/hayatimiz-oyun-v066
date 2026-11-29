// Veri yokken gösterilen güvenli boş durum. Sahte içerik üretilmez.

export default function EmptyState({ icon = '📦', title, text, children }) {
  return (
    <div className="emptyState">
      <span className="emptyIcon">{icon}</span>
      <h3>{title}</h3>
      <p>{text}</p>
      {children ? <div className="actions">{children}</div> : null}
    </div>
  );
}
