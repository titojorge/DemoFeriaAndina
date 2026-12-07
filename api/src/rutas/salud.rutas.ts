import { Router } from 'express';
import { obtenerSaludHandler } from '../controladores/salud.controlador.js';

/**
 * Crea el enrutador del recurso de salud del sistema.
 */
export function crearRutasSalud(): Router {
  const router = Router();
  router.get('/salud', obtenerSaludHandler);
  return router;
}
