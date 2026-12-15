import { useCallback, useEffect, useState } from 'react';
import * as api from '../services/api';
import StatCard from '../components/StatCard';
import DashboardChart from '../components/DashboardChart';
import ApplicationTable from '../components/ApplicationTable';
import { JOB_TYPES, STATUSES } from '../components/StatusBadge';

const EMPTY_FILTERS = { search: '', status: '', jobType: '' };

// Shows stats + chart (view="dashboard") and the searchable/filterable table (both views).
export default function Dashboard({ view, refreshKey, onEdit, onAdd, notify }) {
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState(null);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirming, setConfirming] = useState(null);

  // Debounce search so we don't call the API on every keystroke.
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(filters.search), 300);
    return () => clearTimeout(t);
  }, [filters.search]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [list, summary] = await Promise.all([
        api.getApplications({ search: debouncedSearch, status: filters.status, jobType: filters.jobType }),
        api.getStats(),
      ]);
      setApplications(list.data);
      setStats(summary.data);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, filters.status, filters.jobType]);

  useEffect(() => { load(); }, [load, refreshKey]);

  const setFilter = (e) => setFilters((f) => ({ ...f, [e.target.name]: e.target.value }));
  const isFiltered = Boolean(filters.search || filters.status || filters.jobType);

  const confirmDelete = async () => {
    try {
      await api.deleteApplication(confirming._id);
      notify('Application deleted', 'success');
      setConfirming(null);
      load();
    } catch (err) {
      notify(err.message, 'error');
      setConfirming(null);
    }
  };

  return (
    <>
      {error && (
        <div className="alert" role="alert">
          <span>{error}</span>
          <button className="btn btn-ghost" onClick={load}>Retry</button>
        </div>
      )}

      {view === 'dashboard' && (
        <>
          <section className="stats">
            <StatCard label="Total applications" value={stats?.total} hint="All records" tone="blue" />
            <StatCard label="Active" value={stats?.active} hint="Applied, assessment, interview, on hold" tone="purple" />
            <StatCard label="Interviews" value={stats?.interviews} hint="In interview stage" tone="amber" />
            <StatCard label="Selected" value={stats?.selected} hint={`${stats?.rejected ?? 0} rejected`} tone="green" />
          </section>
          <section className="chart-section">
            <DashboardChart byStatus={stats?.byStatus} total={stats?.total ?? 0} />
          </section>
        </>
      )}

      <section className="card table-card">
        <div className="toolbar">
          <h2 className="card-title">{view === 'dashboard' ? 'Recent applications' : 'All applications'}</h2>
          <div className="filters">
            <input type="search" name="search" placeholder="Search company or role" value={filters.search} onChange={setFilter} aria-label="Search" />
            <select name="status" value={filters.status} onChange={setFilter} aria-label="Filter by status">
              <option value="">All statuses</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
            <select name="jobType" value={filters.jobType} onChange={setFilter} aria-label="Filter by job type">
              <option value="">All job types</option>{JOB_TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
            {isFiltered && <button className="btn btn-ghost" onClick={() => setFilters(EMPTY_FILTERS)}>Clear filters</button>}
          </div>
        </div>
        {loading && !applications.length ? (
          <div className="loading"><span className="spinner" /> Loading applications…</div>
        ) : (
          !error && <ApplicationTable applications={applications} filtered={isFiltered} onEdit={onEdit} onAdd={onAdd} onDelete={setConfirming} />
        )}
      </section>

      {confirming && (
        <div className="modal-backdrop" onClick={() => setConfirming(null)}>
          <div className="modal small" role="alertdialog" aria-labelledby="del-title" onClick={(e) => e.stopPropagation()}>
            <h2 id="del-title">Delete this application?</h2>
            <p>{confirming.role} at <strong>{confirming.company}</strong> will be removed permanently.</p>
            <div className="form-actions">
              <button className="btn btn-ghost" onClick={() => setConfirming(null)}>Cancel</button>
              <button className="btn btn-danger-solid" onClick={confirmDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
