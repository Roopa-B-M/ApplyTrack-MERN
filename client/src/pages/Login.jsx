import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(v) {
  const e = {};
  if (!v.email.trim()) e.email = 'Email is required';
  else if (!EMAIL_RE.test(v.email.trim())) e.email = 'Enter a valid email address';
  if (!v.password) e.password = 'Password is required';
  else if (v.password.length < 6) e.password = 'Password must be at least 6 characters';
  return e;
}

export default function Login({ onSwitchToRegister }) {
  const { login } = useAuth();
  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const change = (e) => {
    setValues((v) => ({ ...v, [e.target.name]: e.target.value }));
    setErrors((er) => ({ ...er, [e.target.name]: undefined }));
    setServerError('');
  };

  const submit = async (e) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) return;
    setSubmitting(true);
    try {
      await login(values); // on success the auth gate lets the app through
    } catch (err) {
      setServerError(err.message); // e.g. the API's "Invalid email or password"
      setErrors(err.fieldErrors || {});
    } finally {
      setSubmitting(false);
    }
  };

  const field = (name, label, props = {}) => (
    <label className="field wide">
      <span>{label}{props.required && <em> *</em>}</span>
      <input name={name} type={props.type || 'text'} value={values[name]} onChange={change} className={errors[name] ? 'invalid' : ''} placeholder={props.placeholder} autoComplete={props.autoComplete} />
      {errors[name] && <small className="error">{errors[name]}</small>}
    </label>
  );

  return (
    <div className="auth-wrap">
      <div className="card auth-card">
        <h1>Welcome back</h1>
        <p className="auth-sub">Sign in to track your job applications.</p>

        {serverError && (
          <div className="alert auth-alert" role="alert">
            <span>{serverError}</span>
          </div>
        )}

        <form className="form-grid" onSubmit={submit} noValidate>
          {field('email', 'Email', { required: true, type: 'email', placeholder: 'you@example.com', autoComplete: 'email' })}
          {field('password', 'Password', { required: true, type: 'password', placeholder: 'Your password', autoComplete: 'current-password' })}
          <div className="form-actions wide">
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Signing in…' : 'Login'}
            </button>
          </div>
        </form>

        <p className="auth-switch">
          No account yet?{' '}
          <button type="button" className="link-btn" onClick={onSwitchToRegister}>Register</button>
        </p>
      </div>
    </div>
  );
}
