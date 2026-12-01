import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { personasApi } from '../api/services';
import { unwrap } from '../api/client';
import Modal from '../components/Modal';
import Field from '../components/Field';
import Alert from '../components/Alert';
import Pagination from '../components/Pagination';

const emptyFilters = { nombre: '', apellido: '', telefono: '' };
const emptyPersona = { nombre: '', apellido: '', telefono: '' };

export default function Personas() {
  const [filters, setFilters] = useState(emptyFilters);
  const [applied, setApplied] = useState(emptyFilters);
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null); // null | {} (nueva) | persona

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const hasFilters = Object.values(applied).some(Boolean);
      const res = hasFilters
        ? await personasApi.search({ ...applied, page })
        : await personasApi.list({ page });
      const { items, meta } = unwrap(res);
      setItems(items);
      setMeta(meta);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [applied, page]);

  useEffect(() => {
    load();
  }, [load]);

  const onSearch = (e) => {
    e.preventDefault();
    setPage(1);
    setApplied(filters);
  };

  const onClear = () => {
    setFilters(emptyFilters);
    setApplied(emptyFilters);
    setPage(1);
  };

  async function onDelete(persona) {
    if (!window.confirm(`¿Eliminar a ${persona.nombre} ${persona.apellido}?`)) return;
    try {
      await personasApi.remove(persona.id);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  const setFilter = (key) => (e) => setFilters({ ...filters, [key]: e.target.value });

  return (
    <section>
      <div className="page-head">
        <h1>Personas</h1>
        <button className="btn btn-primary" onClick={() => setEditing({})}>Añadir persona</button>
      </div>

      <form className="card filters" onSubmit={onSearch}>
        <Field label="Nombre"><input value={filters.nombre} onChange={setFilter('nombre')} /></Field>
        <Field label="Apellido"><input value={filters.apellido} onChange={setFilter('apellido')} /></Field>
        <Field label="Teléfono"><input value={filters.telefono} onChange={setFilter('telefono')} inputMode="tel" /></Field>
        <div className="filters-actions">
          <button className="btn btn-primary">Buscar</button>
          <button type="button" className="btn" onClick={onClear}>Limpiar</button>
        </div>
      </form>

      <Alert>{error}</Alert>

      <div className="card table-wrap">
        <table>
          <thead>
            <tr><th>Nombre</th><th>Apellido</th><th>Teléfono</th><th /></tr>
          </thead>
          <tbody>
            {loading && <tr><td colSpan="4" className="muted">Cargando…</td></tr>}
            {!loading && items.length === 0 && (
              <tr><td colSpan="4" className="muted">No hay personas con estos criterios. Añade una con “Añadir persona”.</td></tr>
            )}
            {!loading && items.map((p) => (
              <tr key={p.id}>
                <td><Link to={`/personas/${p.id}`}>{p.nombre}</Link></td>
                <td>{p.apellido}</td>
                <td>{p.telefono}</td>
                <td className="row-actions">
                  <Link className="btn" to={`/entregas/nueva?persona=${p.id}`}>Nueva entrega</Link>
                  <button className="btn" onClick={() => setEditing(p)}>Editar</button>
                  <button className="btn btn-danger" onClick={() => onDelete(p)}>Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pagination meta={meta} onPage={setPage} />

      {editing && (
        <PersonaForm
          persona={editing}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); load(); }}
        />
      )}
    </section>
  );
}

export function PersonaForm({ persona, onClose, onSaved }) {
  const isNew = !persona.id;
  const [form, setForm] = useState({ ...emptyPersona, ...pick(persona) });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function onSubmit(e) {
    e.preventDefault();
    setSending(true);
    setErrors({});
    setError('');
    try {
      if (isNew) await personasApi.create(form);
      else await personasApi.update(persona.id, form);
      onSaved();
    } catch (err) {
      setErrors(err.errors);
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <Modal title={isNew ? 'Añadir persona' : 'Editar persona'} onClose={onClose}>
      <form className="form" onSubmit={onSubmit}>
        <Alert>{error}</Alert>
        <Field label="Nombre" error={errors.nombre}><input value={form.nombre} onChange={set('nombre')} required autoFocus /></Field>
        <Field label="Apellido" error={errors.apellido}><input value={form.apellido} onChange={set('apellido')} required /></Field>
        <Field label="Teléfono" error={errors.telefono}><input value={form.telefono} onChange={set('telefono')} inputMode="tel" required /></Field>
        <div className="form-actions">
          <button type="button" className="btn" onClick={onClose}>Cancelar</button>
          <button className="btn btn-primary" disabled={sending}>Guardar persona</button>
        </div>
      </form>
    </Modal>
  );
}

function pick({ nombre, apellido, telefono }) {
  return { nombre: nombre ?? '', apellido: apellido ?? '', telefono: telefono ?? '' };
}
