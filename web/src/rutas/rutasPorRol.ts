import type { RolUsuario } from '../features/sesion/tipos';

export function obtenerRutaPorDefecto(rol: RolUsuario): string {
  return rol === 'cooperativa' ? '/cooperativa/productos' : '/comprador/catalogo';
}
