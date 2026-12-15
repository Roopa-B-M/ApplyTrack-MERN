import { useState } from 'react';
import { JOB_TYPES, STATUSES } from './StatusBadge';

const toInputDate = (d) => (d ? new Date(d).toISOString().slice(0, 10) : '');
const today = () => new Date().toISOString().slice(0, 10);

const initialValues = (app) => ({
  company: app?.company ?? '',
  role: app?.role ?? '',
  location: app?.location ?? '',
  jobType: app?.jobType ?? 'Full-time',
  applicationDate: app ? toInputDate(app.applicationDate) : today(),
  package: app?.package ?? '',
  jobUrl: app?.jobUrl ?? '',
  status: app?.status ?? 'Applied',
  followUpDate: toInputDate(app?.followUpDate),
  notes: app?.notes ?? '',
});

function validate(v) {
  const e = {};
  if (!v.company.trim()) e.company = 'Company name is required';
  if (!v.role.trim()) e.role = 'Job role is required';
  if (!v.applicationDate) e.applicationDate = 'Application date is required';
  if (v.jobUrl && !/^https?:\/\/\S+$/i.test(v.jobUrl.trim())) e.jobUrl = 'URL must start with http:// or https://';
  if (v.followUpDate && v.applicationDate && v.followUpDate < v.applicationDate) e.followUpDate = 'Follow-up cannot be before the application date';
  return e;
}

export default function ApplicationForm({ application, onSubmit, onCancel, saving }) {
  const [values, setValues] = useState(() => initialValues(application));
  const [errors, setErrors] = useState({});

  const change = (e) => {
    setValues((v) => ({ ...v, [e.target.name]: e.target.value }));
    setErrors((er) => ({ ...er, [e.target.name]: undefined }));
  };

  const submit = async (e) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) return;
    try {
      await onSubmit(values);
    } catch (err) {
      setErrors(err.fieldErrors || {}); // show server-side validation messages
    }
  };

  const field = (name, label, props = {}) => (
    <label className={`field ${props.wide ? 'wide' : ''}`}>
      <span>{label}{props.required && <em> *</em>}</span>
      <input name={name} value={values[name]} onChange={change} className={errors[name] ? 'invalid' : ''} {...props} wide={undefined} />
      {errors[name] && <small className="error">{errors[name]}</small>}
    </label>
  );

  const select = (name, label, options) => (
    <label className="field">
      <span>{label}</span>
      <select name={name} value={values[name]} onChange={change}>{options.map((o) => <option key={o}>{o}</option>)}</select>
    </label>
  );

  return (
    <form className="form-grid" onSubmit={submit} noValidate>
      {field('company', 'Company name', { required: true, maxLength: 100, placeholder: 'e.g. Frigga Cloud Labs' })}
      {field('role', 'Job role', { required: true, maxLength: 100, placeholder: 'e.g. Software Developer Intern' })}
      {field('location', 'Location', { maxLength: 100, placeholder: 'e.g. Bengaluru / Remote' })}
      {select('jobType', 'Job type', JOB_TYPES)}
      {field('applicationDate', 'Application date', { type: 'date', required: true })}
      {field('package', 'Package / salary / stipend', { maxLength: 50, placeholder: 'e.g. ₹25,000 / month' })}
      {field('jobUrl', 'Job application URL', { type: 'url', placeholder: 'https://…', wide: true })}
      {select('status', 'Current status', STATUSES)}
      {field('followUpDate', 'Follow-up date', { type: 'date' })}
      <label className="field wide">
        <span>Additional notes</span>
        <textarea name="notes" rows="3" maxLength="1000" value={values.notes} onChange={change} placeholder="Referral, recruiter name, interview topics…" />
      </label>
      <div className="form-actions wide">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : application ? 'Save changes' : 'Add application'}</button>
      </div>
    </form>
  );
}
