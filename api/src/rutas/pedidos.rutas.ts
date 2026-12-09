import { Router } from 'express';
import type { RepositorioJson } from '../../data/repositorioJson.js';
import { crearPedidosControlador } from '../controladores/pedidos.controlador.js';
import { crearMiddlewareRequiereComprador } from '../middlewares/autenticacion.js';

export interface PedidosRutasDependencias {
  repositorio: RepositorioJson;
  jwtSecreto: string;
}

export function crearRutasPedidos(deps: PedidosRutasDependencias): Router {
  const router = Router();
  const controlador = crearPedidosControlador({ repositorio: deps.repositorio });
  const requiereComprador = crearMiddlewareRequiereComprador({
    repositorio: deps.repositorio,
    jwtSecreto: deps.jwtSecreto,
  });

  router.post('/pedidos', requiereComprador, controlador.confirmarPedidoHandler);

  return router;
}
