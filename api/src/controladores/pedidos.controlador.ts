import type { NextFunction, Request, Response } from 'express';
import type { RepositorioJson } from '../../data/repositorioJson.js';
import { ErrorHttp } from '../middlewares/manejadorErrores.js';
import type { SolicitudAutenticada } from '../middlewares/autenticacion.js';
import { confirmarPedido } from '../servicios/pedidos.servicio.js';
import type { Pedido } from '../types/dominio.js';
import { validarCrearPedido } from '../validaciones/pedidos.validacion.js';

export interface PedidosControladorDependencias {
  repositorio: RepositorioJson;
}

function obtenerCompradorId(req: Request): number {
  const usuario = (req as SolicitudAutenticada).usuario;
  if (!usuario || usuario.rol !== 'comprador') {
    throw new ErrorHttp(401, 'No autenticado');
  }
  return usuario.id;
}

export function crearPedidosControlador(deps: PedidosControladorDependencias) {
  async function confirmarPedidoHandler(
    req: Request,
    res: Response<Pedido>,
    next: NextFunction,
  ): Promise<void> {
    try {
      const compradorId = obtenerCompradorId(req);
      const solicitud = validarCrearPedido(req.body);
      const pedido = await confirmarPedido(deps.repositorio, compradorId, solicitud);
      res.status(201).json(pedido);
    } catch (error) {
      next(error);
    }
  }

  return { confirmarPedidoHandler };
}
