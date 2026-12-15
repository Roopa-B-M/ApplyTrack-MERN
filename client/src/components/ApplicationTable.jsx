import StatusBadge from './StatusBadge';

const fmt = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—');

export default function ApplicationTable({ applications, onEdit, onDelete, filtered, onAdd }) {
  if (!applications.length) {
    return (
      <div className="empty">
        <div className="empty-icon" aria-hidden="true">☰</div>
        <h3>{filtered ? 'No applications match your filters' : 'No applications yet'}</h3>
        <p>{filtered ? 'Try a different search or clear the filters.' : 'Add your first application to start tracking your placement progress.'}</p>
        {!filtered && <button className="btn btn-primary" onClick={onAdd}>Add application</button>}
      </div>
    );
  }
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Company</th><th>Role</th><th>Location</th><th>Type</th>
            <th>Applied on</th><th>Status</th><th>Follow-up</th><th className="right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {applications.slice(0, 5).map((a) => (
            <tr key={a._id}>
              <td data-label="Company"><strong>{a.company}</strong></td>
              <td data-label="Role">{a.role}</td>
              <td data-label="Location">{a.location || '—'}</td>
              <td data-label="Type">{a.jobType}</td>
              <td data-label="Applied on">{fmt(a.applicationDate)}</td>
              <td data-label="Status"><StatusBadge status={a.status} /></td>
              <td data-label="Follow-up">{fmt(a.followUpDate)}</td>
              <td className="right actions">
                <button className="btn btn-ghost" onClick={() => onEdit(a)}>Edit</button>
                <button className="btn btn-danger" onClick={() => onDelete(a)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
