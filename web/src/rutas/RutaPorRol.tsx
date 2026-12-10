import { Navigate, Outlet } from 'react-router-dom';
import { useAppSelector } from '../app/hooks';
import type { RolUsuario } from '../features/sesion/tipos';
import { obtenerRutaPorDefecto } from './rutasPorRol';

interface Props {
  rolPermitido: RolUsuario;
}

export function RutaPorRol({ rolPermitido }: Props) {
  const usuario = useAppSelector((state) => state.sesion.usuario);

  if (!usuario) {
    return <Navigate to="/iniciar-sesion" replace />;
  }

  if (usuario.rol !== rolPermitido) {
    return <Navigate to={obtenerRutaPorDefecto(usuario.rol)} replace />;
  }

  return <Outlet />;
}
