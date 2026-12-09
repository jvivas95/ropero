import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const links = [
  ['/personas', 'Personas'],
  ['/categorias', 'Categorias'],
  ['/prendas', 'Prendas'],
  ['/voluntarios', 'Voluntarios'],
  ['/entregas', 'Entregas'],
];

export default function Layout() {
  const { user, logout } = useAuth();

  return (
    <div className="shell">
      <header className="topbar">
        <NavLink to="/" className="brand">Ropero</NavLink>
        <nav aria-label="Principal">
          {links.map(([to, label]) => (
            <NavLink key={to} to={to} className={({ isActive }) => (isActive ? 'active' : '')}>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="topbar-user">
          <span>{user?.name ?? 'Mi cuenta'}</span>
          <button className="btn btn-ghost" onClick={logout}>Cerrar sesión</button>
        </div>
      </header>
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}