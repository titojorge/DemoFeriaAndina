import { Navigate, Outlet } from 'react-router-dom';
import { useAppSelector } from '../app/hooks';

export function RutaProtegida() {
  const { usuario, estado, sesionVerificada } = useAppSelector((state) => state.sesion);

  if (!sesionVerificada && (estado === 'inicial' || estado === 'cargando')) {
    return (
      <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
        <p aria-live="polite">Cargando sesión…</p>
      </main>
    );
  }

  if (!usuario) {
    return <Navigate to="/iniciar-sesion" replace />;
  }

  return <Outlet />;
}
