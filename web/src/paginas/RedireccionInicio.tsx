import { Navigate } from 'react-router-dom';
import { useAppSelector } from '../app/hooks';
import { obtenerRutaPorDefecto } from '../rutas/rutasPorRol';

export function RedireccionInicio() {
  const usuario = useAppSelector((state) => state.sesion.usuario);

  if (!usuario) {
    return <Navigate to="/iniciar-sesion" replace />;
  }

  return <Navigate to={obtenerRutaPorDefecto(usuario.rol)} replace />;
}
