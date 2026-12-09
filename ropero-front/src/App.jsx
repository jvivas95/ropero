import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Personas from './pages/Personas';
import Categorias from './pages/Categorias';
import Prendas from './pages/Prendas';
import Voluntarios  from './pages/Voluntarios';
import NuevaEntrega  from './pages/NuevaEntrega';
import Entregas  from './pages/Entregas';
import PersonaDetalle  from './pages/PersonaDetalle';
import CambiarPassword  from './pages/CambiarPassword';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route index element={<Navigate to="/personas" replace />} />
          <Route path="/personas" element={<Personas />} />
          <Route path="/categorias" element={<Categorias />} />
          <Route path="/prendas" element={<Prendas />} />
          <Route path="/voluntarios" element={<Voluntarios />} />
          <Route path="/entregas/nueva" element={<NuevaEntrega />} />
          <Route path="/personas/:id" element={<PersonaDetalle />} />
          <Route path="/entregas" element={<Entregas />} />
          <Route path="/password" element={<CambiarPassword />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}