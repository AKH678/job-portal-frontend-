import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { getErrorMessage } from '../api/client';
import { Notice } from '../components/ui';
import { useAuth } from '../context/AuthContext';

/** Where to land after signing in: back to the page that asked, else the role's home page. */
function destinationFor(user, from) {
  if (from && from !== '/login' && from !== '/register') return from;
  return user.role === 'JOB_SEEKER' ? '/' : '/employer/jobs';
}

function AuthLayout({ title, intro, children, footer }) {
  return (
    <div className="auth">
      <div className="auth-card">
        <h1 className="display display-small">{title}</h1>
        {intro && <p className="lede">{intro}</p>}
        {children}
        <p className="auth-footer">{footer}</p>
      </div>
    </div>
  );
}

export function LoginPage() {
  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const from = useLocation().state?.from;
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) return <Navigate to={destinationFor(user, from)} replace />;

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const signedIn = await login({ email: form.email.trim(), password: form.password });
      navigate(destinationFor(signedIn, from), { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, "Couldn't sign you in. Try again."));
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Sign in"
      footer={
        <>
          New here? <Link to="/register" state={{ from }}>Create an account</Link>
        </>
      }
    >
      <form className="form" onSubmit={submit}>
        <Notice onDismiss={() => setError('')}>{error}</Notice>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            className="input"
            type="email"
            autoComplete="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            className="input"
            type="password"
            autoComplete="current-password"
            required
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
        </div>
        <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </AuthLayout>
  );
}

const ROLE_OPTIONS = [
  { value: 'JOB_SEEKER', label: "I'm looking for a job", hint: 'Browse roles, apply and track your applications.' },
  { value: 'EMPLOYER', label: "I'm hiring", hint: 'Post jobs and review the people who apply.' },
];

export function RegisterPage() {
  const { register, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const from = useLocation().state?.from;
  const [form, setForm] = useState({ fullName: '', email: '', password: '', role: 'JOB_SEEKER' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) return <Navigate to={destinationFor(user, from)} replace />;

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const created = await register({ ...form, fullName: form.fullName.trim(), email: form.email.trim() });
      navigate(destinationFor(created, from), { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, "Your account wasn't created. Try again."));
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      footer={
        <>
          Already have an account? <Link to="/login" state={{ from }}>Sign in</Link>
        </>
      }
    >
      <form className="form" onSubmit={submit}>
        <Notice onDismiss={() => setError('')}>{error}</Notice>

        <fieldset className="role-picker">
          <legend>What brings you here?</legend>
          {ROLE_OPTIONS.map((option) => (
            <label key={option.value} className="role-option">
              <input
                type="radio"
                name="role"
                value={option.value}
                checked={form.role === option.value}
                onChange={update('role')}
              />
              <span className="role-option-text">
                <span className="role-option-label">{option.label}</span>
                <span className="hint">{option.hint}</span>
              </span>
            </label>
          ))}
        </fieldset>

        <div className="field">
          <label htmlFor="fullName">Full name</label>
          <input id="fullName" className="input" autoComplete="name" required value={form.fullName} onChange={update('fullName')} />
        </div>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            className="input"
            type="email"
            autoComplete="email"
            required
            value={form.email}
            onChange={update('email')}
          />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            className="input"
            type="password"
            autoComplete="new-password"
            minLength={6}
            required
            value={form.password}
            onChange={update('password')}
          />
          <p className="hint">At least 6 characters.</p>
        </div>
        <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>
    </AuthLayout>
  );
}
