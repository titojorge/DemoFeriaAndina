import type { NextFunction, Request, Response } from 'express';
import type { RepositorioJson } from '../../data/repositorioJson.js';
import type { SolicitudAutenticada } from '../middlewares/autenticacion.js';
import { ErrorHttp } from '../middlewares/manejadorErrores.js';
import { listarResumenVentasCooperativa } from '../servicios/ventas.servicio.js';
import type { VentaProductoMes } from '../types/dominio.js';

export interface VentasControladorDependencias {
  repositorio: RepositorioJson;
}

/**
 * Construye los handlers HTTP para el panel de ventas de cooperativa (RF5).
 */
export function crearVentasControlador(deps: VentasControladorDependencias) {
  async function obtenerResumenVentasHandler(
    req: Request,
    res: Response<VentaProductoMes[]>,
    next: NextFunction,
  ): Promise<void> {
    try {
      const usuario = (req as SolicitudAutenticada).usuario;
      if (!usuario || typeof usuario.cooperativaId !== 'number') {
        throw new ErrorHttp(401, 'No autenticado');
      }

      const ventas = await listarResumenVentasCooperativa(
        deps.repositorio,
        usuario.cooperativaId,
      );
      res.status(200).json(ventas);
    } catch (error) {
      next(error);
    }
  }

  return {
    obtenerResumenVentasHandler,
  };
}
