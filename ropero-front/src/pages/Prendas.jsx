import { useCallback, useEffect, useState } from 'react';
import { categoriasApi, prendasApi } from '../api/services';
import { unwrap } from '../api/client';
import Modal from '../components/Modal';
import Field from '../components/Field';
import Alert from '../components/Alert';

export default function Prendas() {
  const [items, setItems] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [filtro, setFiltro] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [p, c] = await Promise.all([
        prendasApi.list({ per_page: 200 }),
        categoriasApi.list({ per_page: 200 }),
      ]);
      setItems(unwrap(p).items);
      setCategorias(unwrap(c).items);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const categoriaNombre = (p) =>
    p.categoria?.nombre ?? categorias.find((c) => c.id === p.categoria_id)?.nombre ?? '—';

  const visibles = filtro ? items.filter((p) => String(p.categoria_id ?? p.categoria?.id) === filtro) : items;

  async function onDelete(prenda) {
    if (!window.confirm(`¿Eliminar la prenda “${prenda.nombre}”?`)) return;
    setError('');
    try {
      await prendasApi.remove(prenda.id);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section>
      <div className="page-head">
        <h1>Prendas</h1>
        <button className="btn btn-primary" onClick={() => setEditing({})}>Añadir prenda</button>
      </div>

      <div className="card filters">
        <Field label="Filtrar por categoría">
          <select value={filtro} onChange={(e) => setFiltro(e.target.value)}>
            <option value="">Todas</option>
            {categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
          </select>
        </Field>
      </div>

      <Alert>{error}</Alert>
      <div className="card table-wrap">
        <table>
          <thead><tr><th>Nombre</th><th>Categoría</th><th>Descripción</th><th /></tr></thead>
          <tbody>
            {loading && <tr><td colSpan="4" className="muted">Cargando…</td></tr>}
            {!loading && visibles.length === 0 && (
              <tr><td colSpan="4" className="muted">No hay prendas en esta vista.</td></tr>
            )}
            {!loading && visibles.map((p) => (
              <tr key={p.id}>
                <td>{p.nombre}</td>
                <td>{categoriaNombre(p)}</td>
                <td>{p.descripcion}</td>
                <td className="row-actions">
                  <button className="btn" onClick={() => setEditing(p)}>Editar</button>
                  <button className="btn btn-danger" onClick={() => onDelete(p)}>Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <PrendaForm
          prenda={editing}
          categorias={categorias.filter((c) => c.activo || c.id === editing.categoria_id)}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); load(); }}
        />
      )}
    </section>
  );
}

function PrendaForm({ prenda, categorias, onClose, onSaved }) {
  const isNew = !prenda.id;
  const [form, setForm] = useState({
    nombre: prenda.nombre ?? '',
    categoria_id: prenda.categoria_id ?? prenda.categoria?.id ?? '',
    descripcion: prenda.descripcion ?? '',
  });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function onSubmit(e) {
    e.preventDefault();
    setSending(true);
    setErrors({});
    setError('');
    const body = { ...form, categoria_id: Number(form.categoria_id) };
    try {
      if (isNew) await prendasApi.create(body);
      else await prendasApi.update(prenda.id, body);
      onSaved();
    } catch (err) {
      setErrors(err.errors);
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <Modal title={isNew ? 'Añadir prenda' : 'Editar prenda'} onClose={onClose}>
      <form className="form" onSubmit={onSubmit}>
        <Alert>{error}</Alert>
        <Field label="Nombre" error={errors.nombre}>
          <input value={form.nombre} onChange={set('nombre')} required autoFocus />
        </Field>
        <Field label="Categoría" error={errors.categoria_id}>
          <select value={form.categoria_id} onChange={set('categoria_id')} required>
            <option value="">Elige una categoría</option>
            {categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
          </select>
        </Field>
        <Field label="Descripción" error={errors.descripcion}>
          <textarea rows="3" value={form.descripcion} onChange={set('descripcion')} />
        </Field>
        <div className="form-actions">
          <button type="button" className="btn" onClick={onClose}>Cancelar</button>
          <button className="btn btn-primary" disabled={sending}>Guardar prenda</button>
        </div>
      </form>
    </Modal>
  );
}
