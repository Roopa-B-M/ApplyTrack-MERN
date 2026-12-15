import { STATUSES } from './StatusBadge';

// Horizontal bars: width is each status count relative to the total.
export default function DashboardChart({ byStatus, total }) {
  return (
    <div className="card">
      <h2 className="card-title">Applications by stage</h2>
      <ul className="bars">
        {STATUSES.map((s) => {
          const count = byStatus?.[s] ?? 0;
          const pct = total ? Math.round((count / total) * 100) : 0;
          return (
            <li key={s}>
              <div className="bar-row"><span>{s}</span><strong>{count}</strong></div>
              <div className="bar-track" role="img" aria-label={`${s}: ${count} of ${total}`}>
                <div className={`bar-fill fill-${s.replace(/\s+/g, '-').toLowerCase()}`} style={{ width: `${pct}%` }} />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
