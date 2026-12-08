import type { LoginSolicitud } from '../types/dominio.js';
import { ErrorHttp } from '../middlewares/manejadorErrores.js';

const MENSAJE_CREDENCIALES_INVALIDAS = 'Credenciales inválidas';

function esObjetoPlano(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === 'object' && valor !== null && !Array.isArray(valor);
}

function esEmailValido(valor: string): boolean {
  // Validación simple y estricta para entrada de login.
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor);
}

/**
 * Valida el cuerpo de POST /sesion/iniciar en la puerta.
 * Ante cualquier parámetro faltante o inválido responde con un único 400 genérico
 * para no dar pistas (según decisión de RF1).
 */
export function validarLoginSolicitud(cuerpo: unknown): LoginSolicitud {
  if (!esObjetoPlano(cuerpo)) {
    throw new ErrorHttp(400, MENSAJE_CREDENCIALES_INVALIDAS);
  }

  const claves = Object.keys(cuerpo);
  if (claves.length !== 2 || !('email' in cuerpo) || !('clave' in cuerpo)) {
    throw new ErrorHttp(400, MENSAJE_CREDENCIALES_INVALIDAS);
  }

  const { email, clave } = cuerpo;

  if (typeof email !== 'string') {
    throw new ErrorHttp(400, MENSAJE_CREDENCIALES_INVALIDAS);
  }

  const emailNormalizado = email.trim().toLowerCase();
  if (!esEmailValido(emailNormalizado)) {
    throw new ErrorHttp(400, MENSAJE_CREDENCIALES_INVALIDAS);
  }

  if (typeof clave !== 'string' || clave.trim().length === 0) {
    throw new ErrorHttp(400, MENSAJE_CREDENCIALES_INVALIDAS);
  }

  return { email: emailNormalizado, clave };
}

export { MENSAJE_CREDENCIALES_INVALIDAS };
