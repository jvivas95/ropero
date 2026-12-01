import { useCallback, useEffect, useState } from 'react';
import { categoriasApi } from '../api/services';
import { unwrap } from '../api/client';
import Modal from '../components/Modal';
import Field from '../components/Field';
import Alert from '../components/Alert';
import Badge from '../components/Badge';

export default function Categorias() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await categoriasApi.list({ per_page: 200 });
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

  async function toggle(cat) {
    setError('');
    try {
      await categoriasApi.update(cat.id, { nombre: cat.nombre, activo: !cat.activo });
      load();
    } catch (err) {
      // La API rechaza desactivar una categoría que tiene prendas
      setError(err.errors?.activo?.[0] ?? err.message);
    }
  }

  return (
    <section>
      <div className="page-head">
        <h1>Categorías</h1>
        <button className="btn btn-primary" onClick={() => setEditing({})}>Añadir categoría</button>
      </div>
      <Alert>{error}</Alert>
      <div className="card table-wrap">
        <table>
          <thead><tr><th>Nombre</th><th>Estado</th><th /></tr></thead>
          <tbody>
            {loading && <tr><td colSpan="3" className="muted">Cargando…</td></tr>}
            {!loading && items.length === 0 && (
              <tr><td colSpan="3" className="muted">No hay categorías. Crea la primera, por ejemplo “Parte superior”.</td></tr>
            )}
            {!loading && items.map((c) => (
              <tr key={c.id}>
                <td>{c.nombre}</td>
                <td><Badge active={Boolean(c.activo)} /></td>
                <td className="row-actions">
                  <button className="btn" onClick={() => setEditing(c)}>Editar</button>
                  <button className="btn" onClick={() => toggle(c)}>{c.activo ? 'Desactivar' : 'Activar'}</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {editing && (
        <CategoriaForm
          categoria={editing}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); load(); }}
        />
      )}
    </section>
  );
}

function CategoriaForm({ categoria, onClose, onSaved }) {
  const isNew = !categoria.id;
  const [nombre, setNombre] = useState(categoria.nombre ?? '');
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setSending(true);
    setErrors({});
    setError('');
    try {
      if (isNew) await categoriasApi.create({ nombre, activo: true });
      else await categoriasApi.update(categoria.id, { nombre, activo: categoria.activo });
      onSaved();
    } catch (err) {
      setErrors(err.errors);
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <Modal title={isNew ? 'Añadir categoría' : 'Editar categoría'} onClose={onClose}>
      <form className="form" onSubmit={onSubmit}>
        <Alert>{error}</Alert>
        <Field label="Nombre" error={errors.nombre}>
          <input value={nombre} onChange={(e) => setNombre(e.target.value)} required autoFocus />
        </Field>
        <div className="form-actions">
          <button type="button" className="btn" onClick={onClose}>Cancelar</button>
          <button className="btn btn-primary" disabled={sending}>Guardar categoría</button>
        </div>
      </form>
    </Modal>
  );
}
