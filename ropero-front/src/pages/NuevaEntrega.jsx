import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { categoriasApi, entregasApi, personasApi, prendasApi, voluntariosApi } from '../api/services';
import { unwrap } from '../api/client';
import { inputToApi, nombreCompleto, nowForInput } from '../api/format';
import Field from '../components/Field';
import Alert from '../components/Alert';

export default function NuevaEntrega() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const personaId = params.get('persona');

  const [persona, setPersona] = useState(null);
  const [voluntarios, setVoluntarios] = useState([]);
  const [prendas, setPrendas] = useState([]);
  const [categorias, setCategorias] = useState([]);

  const [voluntarioId, setVoluntarioId] = useState('');
  const [fecha, setFecha] = useState(nowForInput());
  const [lineas, setLineas] = useState([]); // [{ prenda_id, cantidad }]
  const [prendaSel, setPrendaSel] = useState('');
  const [cantidadSel, setCantidadSel] = useState(1);

  const [error, setError] = useState('');
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);

  useEffect(() => {
    Promise.all([
      voluntariosApi.activos(),
      prendasApi.list({ per_page: 200 }),
      categoriasApi.list({ per_page: 200 }),
    ])
      .then(([v, p, c]) => {
        setVoluntarios(unwrap(v).items.filter((x) => x.activo !== false && x.activo !== 0));
        setPrendas(unwrap(p).items);
        setCategorias(unwrap(c).items);
      })
      .catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    if (!personaId) return;
    personasApi
      .get(personaId)
      .then((res) => setPersona(res?.data ?? res))
      .catch((err) => setError(err.message));
  }, [personaId]);

  // Prendas de categorías activas, agrupadas por categoría
  const grupos = useMemo(() => {
    return categorias
      .filter((c) => c.activo !== false && c.activo !== 0)
      .map((c) => ({
        ...c,
        prendas: prendas.filter((p) => (p.categoria_id ?? p.categoria?.id) === c.id),
      }))
      .filter((g) => g.prendas.length > 0);
  }, [categorias, prendas]);

  const nombrePrenda = (id) => prendas.find((p) => String(p.id) === String(id))?.nombre ?? `Prenda ${id}`;
  const total = lineas.reduce((sum, l) => sum + l.cantidad, 0);

  function addLinea() {
    if (!prendaSel || cantidadSel < 1) return;
    setLineas((prev) => {
      const existing = prev.find((l) => String(l.prenda_id) === String(prendaSel));
      if (existing) {
        return prev.map((l) => (l === existing ? { ...l, cantidad: l.cantidad + Number(cantidadSel) } : l));
      }
      return [...prev, { prenda_id: Number(prendaSel), cantidad: Number(cantidadSel) }];
    });
    setPrendaSel('');
    setCantidadSel(1);
  }

  const removeLinea = (id) => setLineas((prev) => prev.filter((l) => l.prenda_id !== id));

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    setErrors({});
    if (!persona) return setError('Elige la persona que recibe la ropa.');
    if (lineas.length === 0) return setError('Añade al menos una prenda.');

    setSending(true);
    try {
      await entregasApi.create({
        persona_id: persona.id,
        voluntario_id: Number(voluntarioId),
        entregada_en: inputToApi(fecha),
        items: lineas,
      });
      navigate(`/personas/${persona.id}`);
    } catch (err) {
      setErrors(err.errors);
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="narrow">
      <p><Link to={persona ? `/personas/${persona.id}` : '/entregas'}>← Volver</Link></p>
      <h1>Nueva entrega</h1>
      <form className="form" onSubmit={onSubmit}>
        <Alert>{error}</Alert>

        <div className="card">
          <h2>Persona</h2>
          {persona ? (
            <p className="persona-sel">
              <strong>{nombreCompleto(persona)}</strong> · {persona.telefono}
              <button type="button" className="btn btn-ghost" onClick={() => setPersona(null)}>Cambiar</button>
            </p>
          ) : (
            <PersonaPicker onPick={setPersona} />
          )}
          {errors.persona_id && <small className="field-error">{errors.persona_id[0]}</small>}
        </div>

        <div className="card form">
          <Field label="Voluntario que atiende" error={errors.voluntario_id}>
            <select value={voluntarioId} onChange={(e) => setVoluntarioId(e.target.value)} required>
              <option value="">Elige un voluntario</option>
              {voluntarios.map((v) => (
                <option key={v.id} value={v.id}>{nombreCompleto(v)}</option>
              ))}
            </select>
          </Field>
          <Field label="Fecha y hora" error={errors.entregada_en}>
            <input type="datetime-local" value={fecha} onChange={(e) => setFecha(e.target.value)} required />
          </Field>
        </div>

        <div className="card">
          <h2>Prendas entregadas</h2>
          <div className="linea-add">
            <Field label="Prenda">
              <select value={prendaSel} onChange={(e) => setPrendaSel(e.target.value)}>
                <option value="">Elige una prenda</option>
                {grupos.map((g) => (
                  <optgroup key={g.id} label={g.nombre}>
                    {g.prendas.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
                  </optgroup>
                ))}
              </select>
            </Field>
            <Field label="Cantidad">
              <input type="number" min="1" value={cantidadSel} onChange={(e) => setCantidadSel(Number(e.target.value))} />
            </Field>
            <button type="button" className="btn" onClick={addLinea} disabled={!prendaSel}>Añadir</button>
          </div>

          {lineas.length === 0 ? (
            <p className="muted">Aún no has añadido prendas.</p>
          ) : (
            <ul className="lineas editable">
              {lineas.map((l) => (
                <li key={l.prenda_id}>
                  <span>{l.cantidad} × {nombrePrenda(l.prenda_id)}</span>
                  <button type="button" className="btn btn-ghost" onClick={() => removeLinea(l.prenda_id)}>Quitar</button>
                </li>
              ))}
            </ul>
          )}
          {errors.items && <small className="field-error">{errors.items[0]}</small>}
          <p className="total">Total: {total} {total === 1 ? 'prenda' : 'prendas'}</p>
        </div>

        <div className="form-actions">
          <button className="btn btn-primary" disabled={sending}>Registrar entrega</button>
        </div>
      </form>
    </section>
  );
}

function PersonaPicker({ onPick }) {
  const [q, setQ] = useState({ nombre: '', apellido: '', telefono: '' });
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');

  async function onSearch(e) {
    e.preventDefault();
    setError('');
    try {
      const res = await personasApi.search(q);
      setResults(unwrap(res).items);
    } catch (err) {
      setError(err.message);
    }
  }

  const set = (key) => (e) => setQ({ ...q, [key]: e.target.value });

  return (
    <div>
      <div
        className="filters"
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            onSearch(e);
          }
        }}
      >
        <Field label="Nombre"><input value={q.nombre} onChange={set('nombre')} /></Field>
        <Field label="Apellido"><input value={q.apellido} onChange={set('apellido')} /></Field>
        <Field label="Teléfono"><input value={q.telefono} onChange={set('telefono')} inputMode="tel" /></Field>
        <div className="filters-actions">
          <button type="button" className="btn" onClick={onSearch}>Buscar persona</button>
        </div>
      </div>
      <Alert>{error}</Alert>
      {results && results.length === 0 && (
        <p className="muted">No se encontró a nadie. <Link to="/personas">Crea la persona</Link> y vuelve aquí.</p>
      )}
      {results && results.length > 0 && (
        <ul className="lineas editable">
          {results.map((p) => (
            <li key={p.id}>
              <span>{nombreCompleto(p)} · {p.telefono}</span>
              <button type="button" className="btn" onClick={() => onPick(p)}>Elegir</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
