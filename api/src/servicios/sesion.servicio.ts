import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import type { RepositorioJson } from '../../data/repositorioJson.js';
import { buscarUsuarioPorEmail, obtenerUsuarioPublicoPorId, aUsuarioPublico } from '../../data/usuarios.datos.js';
import { ErrorHttp } from '../middlewares/manejadorErrores.js';
import type { LoginSolicitud, SesionJwtPayload, UsuarioPublico } from '../types/dominio.js';
import { MENSAJE_CREDENCIALES_INVALIDAS } from '../validaciones/sesion.validacion.js';

const DURACION_SESION = '1h';
const DURACION_SESION_SEGUNDOS = 60 * 60;

export interface ResultadoInicioSesion {
  usuario: UsuarioPublico;
  token: string;
}

export function obtenerDuracionSesionSegundos(): number {
  return DURACION_SESION_SEGUNDOS;
}

export async function iniciarSesion(
  repositorio: RepositorioJson,
  jwtSecreto: string,
  solicitud: LoginSolicitud,
): Promise<ResultadoInicioSesion> {
  const usuario = await buscarUsuarioPorEmail(repositorio, solicitud.email);

  // Mensaje genérico único para no dar pistas.
  if (!usuario) {
    throw new ErrorHttp(400, MENSAJE_CREDENCIALES_INVALIDAS);
  }

  const coincide = await bcrypt.compare(solicitud.clave, usuario.clave);
  if (!coincide) {
    throw new ErrorHttp(400, MENSAJE_CREDENCIALES_INVALIDAS);
  }

  const payload: SesionJwtPayload = {
    id: usuario.id,
    rol: usuario.rol,
  };
  if (usuario.rol === 'cooperativa' && typeof usuario.cooperativaId === 'number') {
    payload.cooperativaId = usuario.cooperativaId;
  }

  const token = jwt.sign(payload, jwtSecreto, { expiresIn: DURACION_SESION });

  return {
    usuario: aUsuarioPublico(usuario),
    token,
  };
}

export function verificarTokenSesion(token: string, jwtSecreto: string): SesionJwtPayload {
  try {
    const payload = jwt.verify(token, jwtSecreto);
    if (typeof payload !== 'object' || payload === null) {
      throw new ErrorHttp(401, 'No autenticado');
    }

    const registro = payload as Record<string, unknown>;
    const id = registro.id;
    const rol = registro.rol;
    const cooperativaId = registro.cooperativaId;

    const rolValido = rol === 'cooperativa' || rol === 'comprador';
    if (typeof id !== 'number' || !Number.isInteger(id) || id <= 0 || !rolValido) {
      throw new ErrorHttp(401, 'No autenticado');
    }

    if (rol === 'cooperativa') {
      if (typeof cooperativaId !== 'number' || !Number.isInteger(cooperativaId) || cooperativaId <= 0) {
        throw new ErrorHttp(401, 'No autenticado');
      }
      return { id, rol, cooperativaId };
    }

    if (cooperativaId !== undefined) {
      throw new ErrorHttp(401, 'No autenticado');
    }

    return { id, rol };
  } catch (error) {
    if (error instanceof ErrorHttp) {
      throw error;
    }
    throw new ErrorHttp(401, 'No autenticado');
  }
}

export async function obtenerSesionActual(
  repositorio: RepositorioJson,
  jwtSecreto: string,
  token: string | undefined,
): Promise<UsuarioPublico> {
  if (!token) {
    throw new ErrorHttp(401, 'No autenticado');
  }

  const payload = verificarTokenSesion(token, jwtSecreto);
  const usuario = await obtenerUsuarioPublicoPorId(repositorio, payload.id);
  if (!usuario) {
    throw new ErrorHttp(401, 'No autenticado');
  }

  // Reafirma coherencia del rol/cooperativaId con el registro actual.
  if (usuario.rol !== payload.rol) {
    throw new ErrorHttp(401, 'No autenticado');
  }
  if (payload.rol === 'cooperativa' && usuario.cooperativaId !== payload.cooperativaId) {
    throw new ErrorHttp(401, 'No autenticado');
  }

  return usuario;
}
