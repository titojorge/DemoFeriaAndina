import type { NextFunction, Request, Response } from 'express';
import { obtenerEstadoSalud } from '../servicios/salud.servicio.js';
import type { SaludRespuesta } from '../types/dominio.js';

/**
 * Controlador de GET /api/salud.
 */
export function obtenerSaludHandler(
  _req: Request,
  res: Response<SaludRespuesta>,
  next: NextFunction,
): void {
  try {
    res.status(200).json(obtenerEstadoSalud());
  } catch (error) {
    next(error);
  }
}
