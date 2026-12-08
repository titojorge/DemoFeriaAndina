import type { UsuarioPublico, UsuarioRegistro } from '../src/types/dominio.js';
import type { RepositorioJson } from './repositorioJson.js';

function aUsuarioPublico(usuario: UsuarioRegistro): UsuarioPublico {
  const publico: UsuarioPublico = {
    id: usuario.id,
    nombre: usuario.nombre,
    email: usuario.email,
    rol: usuario.rol,
  };

  if (usuario.rol === 'cooperativa' && typeof usuario.cooperativaId === 'number') {
    publico.cooperativaId = usuario.cooperativaId;
  }

  return publico;
}

/**
 * Busca un usuario por email para autenticación interna.
 * Devuelve el registro completo (incluye hash de clave) SOLO para uso del servicio de auth.
 */
export async function buscarUsuarioPorEmail(
  repositorio: RepositorioJson,
  email: string,
): Promise<UsuarioRegistro | null> {
  const datos = await repositorio.leer();
  const usuario = datos.usuarios.find((item) => item.email === email);
  return usuario ? structuredClone(usuario) : null;
}

/**
 * Obtiene la identidad pública de un usuario por id (para /sesion/actual).
 * Nunca devuelve la clave.
 */
export async function obtenerUsuarioPublicoPorId(
  repositorio: RepositorioJson,
  id: number,
): Promise<UsuarioPublico | null> {
  const datos = await repositorio.leer();
  const usuario = datos.usuarios.find((item) => item.id === id);
  return usuario ? aUsuarioPublico(usuario) : null;
}

export { aUsuarioPublico };
