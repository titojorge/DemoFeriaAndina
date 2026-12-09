import { Router } from 'express';
import type { RepositorioJson } from '../../data/repositorioJson.js';
import { crearPedidosControlador } from '../controladores/pedidos.controlador.js';
import {
  crearMiddlewareRequiereAutenticacion,
  crearMiddlewareRequiereComprador,
  crearMiddlewareRequiereCooperativa,
} from '../middlewares/autenticacion.js';

export interface PedidosRutasDependencias {
  repositorio: RepositorioJson;
  jwtSecreto: string;
}

export function crearRutasPedidos(deps: PedidosRutasDependencias): Router {
  const router = Router();
  const controlador = crearPedidosControlador({ repositorio: deps.repositorio });
  const requiereAutenticacion = crearMiddlewareRequiereAutenticacion({
    repositorio: deps.repositorio,
    jwtSecreto: deps.jwtSecreto,
  });
  const requiereComprador = crearMiddlewareRequiereComprador({
    repositorio: deps.repositorio,
    jwtSecreto: deps.jwtSecreto,
  });
  const requiereCooperativa = crearMiddlewareRequiereCooperativa({
    repositorio: deps.repositorio,
    jwtSecreto: deps.jwtSecreto,
  });

  router.get('/pedidos', requiereAutenticacion, controlador.listarPedidosHandler);
  router.post('/pedidos', requiereComprador, controlador.confirmarPedidoHandler);
  router.patch(
    '/pedidos/:id/estado',
    requiereCooperativa,
    controlador.cambiarEstadoPedidoHandler,
  );

  return router;
}
