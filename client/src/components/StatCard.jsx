export default function StatCard({ label, value, hint, tone }) {
  return (
    <div className={`card stat tone-${tone}`}>
      <span className="stat-label">{label}</span>
      <span className="stat-value">{value ?? '–'}</span>
      <span className="stat-hint">{hint}</span>
    </div>
  );
}
