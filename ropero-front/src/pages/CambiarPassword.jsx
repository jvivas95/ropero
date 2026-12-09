import { useState } from 'react';
import { authApi } from '../api/services';
import Field from '../components/Field';
import Alert from '../components/Alert';

const empty = { current_password: '', password: '', password_confirmation: '' };

export default function CambiarPassword() {
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');
  const [sending, setSending] = useState(false);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function onSubmit(e) {
    e.preventDefault();
    setSending(true);
    setErrors({});
    setError('');
    setOk('');
    try {
      await authApi.changePassword(form);
      setForm(empty);
      setOk('Contraseña cambiada.');
    } catch (err) {
      setErrors(err.errors);
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="narrow">
      <h1>Cambiar contraseña</h1>
      <form className="card form" onSubmit={onSubmit}>
        <Alert>{error}</Alert>
        <Alert type="ok">{ok}</Alert>
        <Field label="Contraseña actual" error={errors.current_password}>
          <input type="password" value={form.current_password} onChange={set('current_password')} autoComplete="current-password" required />
        </Field>
        <Field label="Contraseña nueva" error={errors.password}>
          <input type="password" value={form.password} onChange={set('password')} autoComplete="new-password" required />
        </Field>
        <Field label="Repite la contraseña nueva" error={errors.password_confirmation}>
          <input type="password" value={form.password_confirmation} onChange={set('password_confirmation')} autoComplete="new-password" required />
        </Field>
        <button className="btn btn-primary" disabled={sending}>Guardar contraseña</button>
      </form>
    </section>
  );
}
