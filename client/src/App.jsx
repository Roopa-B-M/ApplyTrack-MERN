import { useCallback, useEffect, useState } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import ApplicationForm from './components/ApplicationForm';
import Dashboard from './pages/Dashboard';
import ProtectedRoute from './components/ProtectedRoute';
import * as api from './services/api';

export default function App() {
  const [view, setView] = useState('dashboard');
  const [menuOpen, setMenuOpen] = useState(false);
  const [editing, setEditing] = useState(null);   // application being edited
  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [toast, setToast] = useState(null);

  const notify = useCallback((message, type = 'success') => setToast({ message, type }), []);
  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const openAdd = () => { setEditing(null); setFormOpen(true); };
  const openEdit = (app) => { setEditing(app); setFormOpen(true); };
  const closeForm = () => setFormOpen(false);

  const navigate = (id) => (id === 'add' ? openAdd() : setView(id));

  const save = async (values) => {
    setSaving(true);
    try {
      const payload = { ...values, followUpDate: values.followUpDate || null };
      if (editing) await api.updateApplication(editing._id, payload);
      else await api.createApplication(payload);
      notify(editing ? 'Application updated' : 'Application added', 'success');
      setFormOpen(false);
      setRefreshKey((k) => k + 1); // makes Dashboard reload list + stats
    } catch (err) {
      notify(err.message, 'error');
      throw err; // lets the form show field-level server errors
    } finally {
      setSaving(false);
    }
  };

  return (
    <ProtectedRoute>
    <div className="layout">
      <Sidebar view={view} onNavigate={navigate} open={menuOpen} onClose={() => setMenuOpen(false)} />
      <main className="content">
        <Header onAdd={openAdd} onMenu={() => setMenuOpen(true)} />
        <Dashboard view={view} refreshKey={refreshKey} onEdit={openEdit} onAdd={openAdd} notify={notify} />
      </main>

      {formOpen && (
        <div className="modal-backdrop" onClick={closeForm}>
          <div className="modal" role="dialog" aria-labelledby="form-title" onClick={(e) => e.stopPropagation()}>
            <h2 id="form-title">{editing ? 'Edit application' : 'Add application'}</h2>
            <ApplicationForm application={editing} onSubmit={save} onCancel={closeForm} saving={saving} />
          </div>
        </div>
      )}

      {toast && <div className={`toast toast-${toast.type}`} role="status">{toast.message}</div>}
    </div>
    </ProtectedRoute>
  );
}
