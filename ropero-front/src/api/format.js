export function formatDateTime(value) {
  if (!value) return '—';
  const date = new Date(String(value).replace(' ', 'T'));
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString('es-ES', { dateStyle: 'medium', timeStyle: 'short' });
}

// <input type="datetime-local"> necesita "YYYY-MM-DDTHH:mm" en hora local
export function nowForInput() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
}

// Laravel acepta "YYYY-MM-DD HH:mm:ss"
export function inputToApi(value) {
  return `${value.replace('T', ' ')}:00`;
}

// Normaliza las líneas de una entrega: acepta prendas con pivot.cantidad,
// o un array "lineas" / "prendas" con cantidad directa
export function entregaLineas(entrega) {
  const raw = entrega.items ?? entrega.prendas ?? entrega.lineas ?? [];
  return raw.map((l) => ({
    id: l.prenda_id ?? l.id,
    nombre: l.nombre ?? l.prenda?.nombre ?? `Prenda ${l.prenda_id ?? l.id}`,
    cantidad: l.cantidad ?? l.pivot?.cantidad ?? 0,
  }));
}

export function entregaTotal(entrega) {
  if (entrega.total !== undefined) return entrega.total;
  return entregaLineas(entrega).reduce((sum, l) => sum + Number(l.cantidad), 0);
}

export function nombreCompleto(p) {
  if (!p) return '—';
  return [p.nombre, p.apellido].filter(Boolean).join(' ');
}
