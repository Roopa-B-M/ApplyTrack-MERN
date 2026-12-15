export default function Header({ onAdd, onMenu }) {
  const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  return (
    <header className="header">
      <button className="menu-btn" onClick={onMenu} aria-label="Open menu">☰</button>
      <div className="header-text">
        <h1>Welcome back</h1>
        <p>{today}</p>
      </div>
      <button className="btn btn-primary" onClick={onAdd}>+ Add Application</button>
    </header>
  );
}
