export default function Badge({ active }) {
  return <span className={`badge ${active ? 'badge-on' : 'badge-off'}`}>{active ? 'Activo' : 'Inactivo'}</span>;
}
