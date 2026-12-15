const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Wraps fetch: returns parsed JSON or throws an Error with a readable message
// (and `fieldErrors` when the server returns validation details).
async function request(path, options = {}) {
  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
  } catch {
    throw new Error('Cannot reach the server. Make sure the backend is running on ' + BASE);
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(body.message || `Request failed (${res.status})`);
    err.fieldErrors = Object.fromEntries((body.errors || []).map((e) => [e.field, e.message]));
    throw err;
  }
  return body;
}

export const getApplications = (params = {}) => {
  const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v)).toString();
  return request(`/applications${qs ? `?${qs}` : ''}`);
};
export const getStats = () => request('/applications/stats/summary');
export const createApplication = (data) => request('/applications', { method: 'POST', body: JSON.stringify(data) });
export const updateApplication = (id, data) => request(`/applications/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteApplication = (id) => request(`/applications/${id}`, { method: 'DELETE' });
