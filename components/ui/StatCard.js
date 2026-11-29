// Tek sayısal gösterge kartı.

export default function StatCard({ value, label, note }) {
  return (
    <article className="statCard">
      <b>{value}</b>
      <span>{label}</span>
      {note ? <small>{note}</small> : null}
    </article>
  );
}
