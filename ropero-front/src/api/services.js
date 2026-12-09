import { request } from './client';

/**
 * Todas las rutas de la API están aquí. Si alguna no coincide con tu
 * routes/api.php, es el único archivo que hay que tocar.
 */
const crud = (base) => ({
  list: (params) => request(base, { params }),
  get: (id) => request(`${base}/${id}`),
  create: (body) => request(base, { method: 'POST', body }),
  update: (id, body) => request(`${base}/${id}`, { method: 'PUT', body }),
  remove: (id) => request(`${base}/${id}`, { method: 'DELETE' }),
});

export const authApi = {
  login: (credentials) => request('/login', { method: 'POST', body: credentials }),
  logout: () => request('/logout', { method: 'POST' }),
  me: () => request('/user'),
  changePassword: (body) => request('/change-password', { method: 'POST', body }),
};

export const personasApi = {
  ...crud('/personas'),
  // GET /personas/search?nombre=&apellido=&telefono=&page=
  search: (params) => request('/personas/find', { params }),
};

export const voluntariosApi = {
  ...crud('/voluntarios'),
  // Solo activos, para elegir voluntario al crear una entrega
  activos: () => request('/voluntarios', { params: { activo: 1 } }),
};

export const categoriasApi = crud('/categorias');
export const prendasApi = crud('/prendas');
export const entregasApi = crud('/entregas');
