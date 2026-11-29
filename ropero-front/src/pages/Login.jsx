import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Field from '../components/Field';
import Alert from '../components/Alert';

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [sending, setSending] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function onSubmit(e) {
    e.preventDefault();
    setSending(true);
    setError('');
    setFieldErrors({});
    try {
      await login(form);
      navigate(location.state?.from?.pathname ?? '/', { replace: true });
    } catch (err) {
      setFieldErrors(err.errors);
      setError(err.status === 401 || err.status === 422 ? 'Email o contraseña incorrectos.' : err.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="login-wrap">
      <form className="login-card" onSubmit={onSubmit}>
        <h1>Ropero</h1>
        <p className="muted">Entra para registrar personas y entregas de ropa.</p>
        <Alert>{error}</Alert>
        <Field label="Email" error={fieldErrors.email}>
          <input type="email" value={form.email} onChange={set('email')} autoComplete="username" required autoFocus />
        </Field>
        <Field label="Contraseña" error={fieldErrors.password}>
          <input type="password" value={form.password} onChange={set('password')} autoComplete="current-password" required />
        </Field>
        <button className="btn btn-primary" disabled={sending}>{sending ? 'Entrando…' : 'Entrar'}</button>
      </form>
    </div>
  );
}
