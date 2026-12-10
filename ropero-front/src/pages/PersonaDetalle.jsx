import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { entregasApi, personasApi } from '../api/services';
import { unwrap } from '../api/client';
import { entregaLineas, entregaTotal, formatDateTime, nombreCompleto } from '../api/format';
import Alert from '../components/Alert';
import Pagination from '../components/Pagination';
import { PersonaForm } from './Personas';

export default function PersonaDetalle() {
  const { id } = useParams();
  const [persona, setPersona] = useState(null);
  const [entregas, setEntregas] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);

  const loadPersona = useCallback(async () => {
    try {
      const res = await personasApi.get(id);
      setPersona(res?.data ?? res);
    } catch (err) {
      setError(err.message);
    }
  }, [id]);

  useEffect(() => {
    loadPersona();
  }, [loadPersona]);

  useEffect(() => {
    entregasApi
      .list({ persona_id: id, page })
      .then((res) => {
        const { items, meta } = unwrap(res);
        setEntregas(items);
        setMeta(meta);
      })
      .catch((err) => setError(err.message));
  }, [id, page]);

  if (!persona) return error ? <Alert>{error}</Alert> : <p className="muted">Cargando…</p>;

  return (
    <section>
      <p><Link to="/personas">← Personas</Link></p>
      <div className="page-head">
        <h1>{nombreCompleto(persona)}</h1>
        <div className="row-actions">
          <button className="btn" onClick={() => setEditing(true)}>Editar</button>
          <Link className="btn btn-primary" to={`/entregas/nueva?persona=${persona.id}`}>Nueva entrega</Link>
        </div>
      </div>

      <div className="card">
        <dl className="datalist">
          <dt>Teléfono</dt><dd>{persona.telefono}</dd>
        </dl>
      </div>

      <h2>Entregas de ropa</h2>
      <Alert>{error}</Alert>

      {entregas.length === 0 ? (
        <p className="muted">Todavía no se ha entregado ropa a esta persona.</p>
      ) : (
        <div className="stack">
          {entregas.map((e) => (
            <article className="card" key={e.id}>
              <header className="entrega-head">
                <strong>{formatDateTime(e.entregada_en ?? e.fecha ?? e.created_at)}</strong>
                <span className="muted">Atendió: {e.voluntario?.nombre ?? '—'} · {entregaTotal(e)} prendas</span>
              </header>
              <ul className="lineas">
                {entregaLineas(e).map((l) => (
                  <li key={l.id}>{l.cantidad} × {l.nombre}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      )}

      <Pagination meta={meta} onPage={setPage} />

      {editing && (
        <PersonaForm
          persona={persona}
          onClose={() => setEditing(false)}
          onSaved={() => { setEditing(false); loadPersona(); }}
        />
      )}
    </section>
  );
}
