// Bölüm başlığı ve sağ taraftaki aksiyonlar.

export default function SectionHead({ title, text, children }) {
  return (
    <div className="sectionHead">
      <div>
        <h2>{title}</h2>
        {text ? <p>{text}</p> : null}
      </div>
      {children ? <div className="actions">{children}</div> : null}
    </div>
  );
}
