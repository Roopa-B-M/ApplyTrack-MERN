const NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: '▦' },
  { id: 'applications', label: 'Applications', icon: '☰' },
  { id: 'add', label: 'Add Application', icon: '＋' },
];

export default function Sidebar({ view, onNavigate, open, onClose }) {
  return (
    <>
      {open && <div className="scrim" onClick={onClose} />}
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="brand">
          <span className="brand-mark">A</span>
          <span className="brand-name">ApplyTrack</span>
        </div>
        <nav aria-label="Main">
          {NAV.map((n) => (
            <button key={n.id} className={`nav-item ${view === n.id ? 'active' : ''}`} onClick={() => { onNavigate(n.id); onClose(); }}>
              <span className="nav-icon" aria-hidden="true">{n.icon}</span>{n.label}
            </button>
          ))}
        </nav>
        <div className="workspace">
          <span className="avatar">PS</span>
          <div>
            <strong>Placement Season</strong>
            <small>Personal workspace</small>
          </div>
        </div>
      </aside>
    </>
  );
}
