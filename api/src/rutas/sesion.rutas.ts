import { Router } from 'express';
import type { RepositorioJson } from '../../data/repositorioJson.js';
import { crearSesionControlador } from '../controladores/sesion.controlador.js';

export interface SesionRutasDependencias {
  repositorio: RepositorioJson;
  jwtSecreto: string;
  entorno: string;
}

export function crearRutasSesion(deps: SesionRutasDependencias): Router {
  const router = Router();
  const controlador = crearSesionControlador(deps);

  router.post('/sesion/iniciar', controlador.iniciarSesionHandler);
  router.post('/sesion/cerrar', controlador.cerrarSesionHandler);
  router.get('/sesion/actual', controlador.obtenerSesionActualHandler);

  return router;
}
