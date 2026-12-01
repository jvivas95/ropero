export default function Pagination({ meta, onPage }) {
  if (!meta || meta.last_page <= 1) return null;
  return (
    <div className="pagination">
      <button className="btn" disabled={meta.current_page <= 1} onClick={() => onPage(meta.current_page - 1)}>
        Anterior
      </button>
      <span>Página {meta.current_page} de {meta.last_page}</span>
      <button className="btn" disabled={meta.current_page >= meta.last_page} onClick={() => onPage(meta.current_page + 1)}>
        Siguiente
      </button>
    </div>
  );
}
