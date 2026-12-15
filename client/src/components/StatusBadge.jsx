export const STATUSES = ['Applied', 'Assessment', 'Interview', 'Selected', 'Rejected', 'On Hold'];
export const JOB_TYPES = ['Full-time', 'Internship', 'Part-time', 'Contract', 'Other'];

export default function StatusBadge({ status }) {
  return <span className={`badge badge-${status.replace(/\s+/g, '-').toLowerCase()}`}>{status}</span>;
}
