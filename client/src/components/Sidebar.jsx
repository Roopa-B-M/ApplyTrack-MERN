import { useAuth } from '../context/AuthContext';

const initialsOf = (name = '') =>
  name.trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase() || '?';

const NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: '▦' },
  { id: 'applications', label: 'Applications', icon: '☰' },
  { id: 'add', label: 'Add Application', icon: '＋' },
];

export default function Sidebar({ view, onNavigate, open, onClose }) {
  const { user, logout } = useAuth();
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
          <span className="avatar">{initialsOf(user?.name)}</span>
          <div className="workspace-text">
            <strong>{user?.name || 'Signed in'}</strong>
            <small>{user?.email || ''}</small>
          </div>
          <button type="button" className="btn btn-ghost logout-btn" onClick={logout}>
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
