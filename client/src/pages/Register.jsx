import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(v) {
  const e = {};
  if (!v.name.trim()) e.name = 'Name is required';
  if (!v.email.trim()) e.email = 'Email is required';
  else if (!EMAIL_RE.test(v.email.trim())) e.email = 'Enter a valid email address';
  if (!v.password) e.password = 'Password is required';
  else if (v.password.length < 6) e.password = 'Password must be at least 6 characters';
  return e;
}

export default function Register({ onSwitchToLogin }) {
  const { register } = useAuth();
  const [values, setValues] = useState({ name: '', email: '', password: '' });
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
      await register(values); // backend returns a token, so we land in the app
    } catch (err) {
      setServerError(err.message); // e.g. duplicate email from the API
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
        <h1>Create your account</h1>
        <p className="auth-sub">Start tracking your job applications in one place.</p>

        {serverError && (
          <div className="alert auth-alert" role="alert">
            <span>{serverError}</span>
          </div>
        )}

        <form className="form-grid" onSubmit={submit} noValidate>
          {field('name', 'Name', { required: true, placeholder: 'Your full name', autoComplete: 'name' })}
          {field('email', 'Email', { required: true, type: 'email', placeholder: 'you@example.com', autoComplete: 'email' })}
          {field('password', 'Password', { required: true, type: 'password', placeholder: 'At least 6 characters', autoComplete: 'new-password' })}
          <div className="form-actions wide">
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Creating account…' : 'Register'}
            </button>
          </div>
        </form>

        <p className="auth-switch">
          Already have an account?{' '}
          <button type="button" className="link-btn" onClick={onSwitchToLogin}>Login</button>
        </p>
      </div>
    </div>
  );
}
