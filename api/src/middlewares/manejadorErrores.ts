import type { NextFunction, Request, Response } from 'express';
import type { ErrorRespuesta } from '../types/dominio.js';

/**
 * Error controlado de dominio/HTTP para respuestas 4xx con formato { error }.
 */
export class ErrorHttp extends Error {
  public readonly status: number;

  constructor(status: number, mensaje: string) {
    super(mensaje);
    this.name = 'ErrorHttp';
    this.status = status;
  }
}

/**
 * Detecta errores de parseo JSON producidos por express.json().
 */
function esErrorJsonInvalido(error: unknown): boolean {
  if (!(error instanceof SyntaxError)) {
    return false;
  }

  const conStatus = error as SyntaxError & { status?: number; body?: unknown };
  return conStatus.status === 400 && 'body' in conStatus;
}

/**
 * Middleware para rutas inexistentes: devuelve 404 con formato { error }.
 */
export function rutaNoEncontrada(
  _req: Request,
  res: Response<ErrorRespuesta>,
): void {
  res.status(404).json({ error: 'Recurso no encontrado' });
}

/**
 * Middleware centralizado de errores.
 * - Errores de dominio (ErrorHttp): devuelve su código 4xx y mensaje controlado.
 * - JSON mal formado: devuelve 400 (genérico en login para no dar pistas).
 * - Errores inesperados: registra el detalle internamente y devuelve 500 genérico sin filtrar stack ni error.message.
 */
export function manejadorErrores(
  err: unknown,
  req: Request,
  res: Response<ErrorRespuesta>,
  _next: NextFunction,
): void {
  if (err instanceof ErrorHttp) {
    res.status(err.status).json({ error: err.message });
    return;
  }

  if (esErrorJsonInvalido(err)) {
    const mensaje =
      req.path === '/api/sesion/iniciar'
        ? 'Credenciales inválidas'
        : 'El cuerpo JSON de la solicitud es inválido';
    res.status(400).json({ error: mensaje });
    return;
  }

  console.error('[feria-andina-api] Error interno no controlado:', err);
  res.status(500).json({ error: 'Error interno del servidor' });
}
