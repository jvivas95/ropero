import { useCallback, useEffect, useState } from 'react';
import { voluntariosApi } from '../api/services';
import { unwrap } from '../api/client';
import Modal from '../components/Modal';
import Field from '../components/Field';
import Alert from '../components/Alert';
import Badge from '../components/Badge';

export default function Voluntarios() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await voluntariosApi.list({ per_page: 200 });
      setItems(unwrap(res).items);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Los voluntarios no se borran: se activan o desactivan para conservar el histórico
  async function toggle(v) {
    setError('');
    try {
      await voluntariosApi.update(v.id, { nombre: v.nombre, activo: !v.activo });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section>
      <div className="page-head">
        <h1>Voluntarios</h1>
        <button className="btn btn-primary" onClick={() => setEditing({})}>Añadir voluntario</button>
      </div>
      <Alert>{error}</Alert>
      <div className="card table-wrap">
        <table>
          <thead><tr><th>Nombre</th><th>Estado</th><th /></tr></thead>
          <tbody>
            {loading && <tr><td colSpan="3" className="muted">Cargando…</td></tr>}
            {!loading && items.length === 0 && (
              <tr><td colSpan="3" className="muted">No hay voluntarios. Añade quien va a atender para poder registrar entregas.</td></tr>
            )}
            {!loading && items.map((v) => (
              <tr key={v.id} className={v.activo ? '' : 'row-off'}>
                <td>{v.nombre}</td>
                <td><Badge active={Boolean(v.activo)} /></td>
                <td className="row-actions">
                  <button className="btn" onClick={() => setEditing(v)}>Editar</button>
                  <button className="btn" onClick={() => toggle(v)}>{v.activo ? 'Desactivar' : 'Activar'}</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {editing && (
        <VoluntarioForm
          voluntario={editing}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); load(); }}
        />
      )}
    </section>
  );
}

function VoluntarioForm({ voluntario, onClose, onSaved }) {
  const isNew = !voluntario.id;
  const [nombre, setNombre] = useState(voluntario.nombre ?? '');
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setSending(true);
    setErrors({});
    setError('');
    try {
      if (isNew) await voluntariosApi.create({ nombre, activo: true });
      else await voluntariosApi.update(voluntario.id, { nombre, activo: voluntario.activo });
      onSaved();
    } catch (err) {
      setErrors(err.errors);
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <Modal title={isNew ? 'Añadir voluntario' : 'Editar voluntario'} onClose={onClose}>
      <form className="form" onSubmit={onSubmit}>
        <Alert>{error}</Alert>
        <Field label="Nombre" error={errors.nombre}>
          <input value={nombre} onChange={(e) => setNombre(e.target.value)} required autoFocus />
        </Field>
        <div className="form-actions">
          <button type="button" className="btn" onClick={onClose}>Cancelar</button>
          <button className="btn btn-primary" disabled={sending}>Guardar voluntario</button>
        </div>
      </form>
    </Modal>
  );
}
