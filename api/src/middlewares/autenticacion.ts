import type { NextFunction, Request, Response } from 'express';
import type { RepositorioJson } from '../../data/repositorioJson.js';
import { obtenerSesionActual } from '../servicios/sesion.servicio.js';
import type { UsuarioPublico } from '../types/dominio.js';
import { ErrorHttp } from './manejadorErrores.js';

export interface SolicitudAutenticada extends Request {
  usuario?: UsuarioPublico;
}

export interface AutenticacionDependencias {
  repositorio: RepositorioJson;
  jwtSecreto: string;
}

/**
 * Verifica que la petición cuente con una sesión válida para cualquiera de los roles del MVP.
 */
export function crearMiddlewareRequiereAutenticacion(deps: AutenticacionDependencias) {
  return async function requiereAutenticacion(
    req: Request,
    _res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const cookies = req.cookies as Record<string, unknown> | undefined;
      const token = typeof cookies?.sesion === 'string' ? cookies.sesion : undefined;
      const usuario = await obtenerSesionActual(deps.repositorio, deps.jwtSecreto, token);

      if (
        usuario.rol === 'cooperativa' &&
        (typeof usuario.cooperativaId !== 'number' ||
          !Number.isInteger(usuario.cooperativaId) ||
          usuario.cooperativaId <= 0)
      ) {
        throw new ErrorHttp(401, 'No autenticado');
      }

      (req as SolicitudAutenticada).usuario = usuario;
      next();
    } catch (error) {
      next(error);
    }
  };
}

/**
 * Verifica que la petición cuente con una sesión válida de rol cooperativa.
 */
export function crearMiddlewareRequiereCooperativa(deps: AutenticacionDependencias) {
  return async function requiereCooperativa(
    req: Request,
    _res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const cookies = req.cookies as Record<string, unknown> | undefined;
      const token = typeof cookies?.sesion === 'string' ? cookies.sesion : undefined;
      const usuario = await obtenerSesionActual(deps.repositorio, deps.jwtSecreto, token);

      if (usuario.rol !== 'cooperativa') {
        throw new ErrorHttp(403, 'Acceso restringido a usuarios con rol cooperativa');
      }

      if (
        typeof usuario.cooperativaId !== 'number' ||
        !Number.isInteger(usuario.cooperativaId) ||
        usuario.cooperativaId <= 0
      ) {
        throw new ErrorHttp(401, 'No autenticado');
      }

      (req as SolicitudAutenticada).usuario = usuario;
      next();
    } catch (error) {
      next(error);
    }
  };
}

/**
 * Verifica que la petición cuente con una sesión válida de rol comprador.
 */
export function crearMiddlewareRequiereComprador(deps: AutenticacionDependencias) {
  return async function requiereComprador(
    req: Request,
    _res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const cookies = req.cookies as Record<string, unknown> | undefined;
      const token = typeof cookies?.sesion === 'string' ? cookies.sesion : undefined;
      const usuario = await obtenerSesionActual(deps.repositorio, deps.jwtSecreto, token);

      if (usuario.rol !== 'comprador') {
        throw new ErrorHttp(403, 'Acceso restringido a usuarios con rol comprador');
      }

      (req as SolicitudAutenticada).usuario = usuario;
      next();
    } catch (error) {
      next(error);
    }
  };
}
