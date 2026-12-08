import type { NextFunction, Request, Response } from 'express';
import type { RepositorioJson } from '../../data/repositorioJson.js';
import { cerrarCookieSesion, establecerCookieSesion } from '../middlewares/sesionCookie.js';
import { iniciarSesion, obtenerSesionActual as obtenerSesionActualServicio } from '../servicios/sesion.servicio.js';
import type { CierreSesionRespuesta, SesionRespuesta } from '../types/dominio.js';
import { validarLoginSolicitud } from '../validaciones/sesion.validacion.js';

export interface SesionControladorDependencias {
  repositorio: RepositorioJson;
  jwtSecreto: string;
  entorno: string;
}

export function crearSesionControlador(deps: SesionControladorDependencias) {
  async function iniciarSesionHandler(
    req: Request,
    res: Response<SesionRespuesta>,
    next: NextFunction,
  ): Promise<void> {
    try {
      const solicitud = validarLoginSolicitud(req.body);
      const resultado = await iniciarSesion(deps.repositorio, deps.jwtSecreto, solicitud);
      establecerCookieSesion(res, resultado.token, deps.entorno);
      res.status(200).json({ usuario: resultado.usuario });
    } catch (error) {
      next(error);
    }
  }

  async function cerrarSesionHandler(
    _req: Request,
    res: Response<CierreSesionRespuesta>,
    next: NextFunction,
  ): Promise<void> {
    try {
      cerrarCookieSesion(res, deps.entorno);
      res.status(200).json({ sesionCerrada: true });
    } catch (error) {
      next(error);
    }
  }

  async function obtenerSesionActualHandler(
    req: Request,
    res: Response<SesionRespuesta>,
    next: NextFunction,
  ): Promise<void> {
    try {
      const token = req.cookies?.sesion as string | undefined;
      const usuario = await obtenerSesionActualServicio(deps.repositorio, deps.jwtSecreto, token);
      res.status(200).json({ usuario });
    } catch (error) {
      next(error);
    }
  }

  return { iniciarSesionHandler, cerrarSesionHandler, obtenerSesionActualHandler };
}
