import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { entregasApi } from '../api/services';
import { unwrap } from '../api/client';
import { entregaLineas, entregaTotal, formatDateTime, nombreCompleto } from '../api/format';
import Alert from '../components/Alert';
import Pagination from '../components/Pagination';

export default function Entregas() {
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    entregasApi
      .list({ page })
      .then((res) => {
        const { items, meta } = unwrap(res);
        setItems(items);
        setMeta(meta);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [page]);

  return (
    <section>
      <div className="page-head">
        <h1>Entregas</h1>
        <Link className="btn btn-primary" to="/entregas/nueva">Nueva entrega</Link>
      </div>
      <Alert>{error}</Alert>
      <div className="card table-wrap">
        <table>
          <thead>
            <tr><th>Fecha</th><th>Persona</th><th>Voluntario</th><th>Prendas</th><th>Total</th></tr>
          </thead>
          <tbody>
            {loading && <tr><td colSpan="5" className="muted">Cargando…</td></tr>}
            {!loading && items.length === 0 && (
              <tr><td colSpan="5" className="muted">Aún no hay entregas registradas.</td></tr>
            )}
            {!loading && items.map((e) => (
              <tr key={e.id}>
                <td>{formatDateTime(e.entregada_en ?? e.fecha ?? e.created_at)}</td>
                <td>
                  {e.persona ? <Link to={`/personas/${e.persona.id}`}>{nombreCompleto(e.persona)}</Link> : '—'}
                </td>
                <td>{e.voluntario?.nombre ?? '—'}</td>
                <td>{entregaLineas(e).map((l) => `${l.cantidad} ${l.nombre}`).join(', ')}</td>
                <td>{entregaTotal(e)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination meta={meta} onPage={setPage} />
    </section>
  );
}
