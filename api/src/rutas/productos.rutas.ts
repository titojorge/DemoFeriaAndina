import { Router } from 'express';
import type { RepositorioJson } from '../../data/repositorioJson.js';
import { crearProductosControlador } from '../controladores/productos.controlador.js';
import { crearMiddlewareRequiereCooperativa } from '../middlewares/autenticacion.js';

export interface ProductosRutasDependencias {
  repositorio: RepositorioJson;
  jwtSecreto: string;
}

/**
 * Define las rutas del catálogo público y ABM de productos por cooperativa (RF2).
 */
export function crearRutasProductos(deps: ProductosRutasDependencias): Router {
  const router = Router();
  const controlador = crearProductosControlador({ repositorio: deps.repositorio });
  const requiereCooperativa = crearMiddlewareRequiereCooperativa({
    repositorio: deps.repositorio,
    jwtSecreto: deps.jwtSecreto,
  });

  router.get('/productos', controlador.listarProductosHandler);
  router.post('/productos', requiereCooperativa, controlador.crearProductoHandler);
  router.put('/productos/:id', requiereCooperativa, controlador.actualizarProductoHandler);
  router.delete('/productos/:id', requiereCooperativa, controlador.darDeBajaProductoHandler);

  return router;
}
