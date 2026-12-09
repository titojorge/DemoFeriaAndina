import { Router } from 'express';
import type { RepositorioJson } from '../../data/repositorioJson.js';
import { crearVentasControlador } from '../controladores/ventas.controlador.js';
import { crearMiddlewareRequiereCooperativa } from '../middlewares/autenticacion.js';

export interface VentasRutasDependencias {
  repositorio: RepositorioJson;
  jwtSecreto: string;
}

/**
 * Define las rutas del panel de ventas por producto y por mes (RF5).
 */
export function crearRutasVentas(deps: VentasRutasDependencias): Router {
  const router = Router();
  const controlador = crearVentasControlador({ repositorio: deps.repositorio });
  const requiereCooperativa = crearMiddlewareRequiereCooperativa({
    repositorio: deps.repositorio,
    jwtSecreto: deps.jwtSecreto,
  });

  router.get('/ventas/resumen', requiereCooperativa, controlador.obtenerResumenVentasHandler);

  return router;
}
