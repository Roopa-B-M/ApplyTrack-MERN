const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const TOKEN_KEY = 'token';
const USER_KEY = 'user';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const saveSession = (token, user) => {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
};
export const clearSession = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
};

// Registered by AuthContext: on a 401 from a protected endpoint the session is
// expired, so storage is cleared and the app is switched back to the login view.
let unauthorizedHandler = null;
export const onUnauthorized = (fn) => { unauthorizedHandler = fn; };

// Wraps fetch: sends the Bearer token (when signed in), returns parsed JSON or
// throws an Error with a readable message (and `fieldErrors` for field-level display).
async function request(path, options = {}) {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${BASE}${path}`, { ...options, headers });
  } catch {
    throw new Error('Cannot reach the server. Make sure the backend is running on ' + BASE);
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(body.message || `Request failed (${res.status})`);
    err.fieldErrors = Object.fromEntries((body.errors || []).map((e) => [e.field, e.message]));
    // A 401 from a protected endpoint means the session expired: clear it and
    // send the app back to login. Auth endpoints are excluded — a failed login
    // attempt must just show its message, not trigger the redirect.
    if (res.status === 401 && !path.startsWith('/auth/')) {
      clearSession();
      if (unauthorizedHandler) unauthorizedHandler();
    }
    throw err;
  }
  return body;
}

export const register = (data) =>
  request('/auth/register', { method: 'POST', body: JSON.stringify(data) });
export const login = (data) =>
  request('/auth/login', { method: 'POST', body: JSON.stringify(data) });
export const getApplications = (params = {}) => {
  const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v)).toString();
  return request(`/applications${qs ? `?${qs}` : ''}`);
};
export const getStats = () => request('/applications/stats/summary');
export const createApplication = (data) => request('/applications', { method: 'POST', body: JSON.stringify(data) });
export const updateApplication = (id, data) => request(`/applications/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteApplication = (id) => request(`/applications/${id}`, { method: 'DELETE' });
