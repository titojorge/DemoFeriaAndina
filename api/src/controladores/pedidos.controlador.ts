import type { NextFunction, Request, Response } from 'express';
import type { RepositorioJson } from '../../data/repositorioJson.js';
import { ErrorHttp } from '../middlewares/manejadorErrores.js';
import type { SolicitudAutenticada } from '../middlewares/autenticacion.js';
import {
  cambiarEstadoPedido,
  confirmarPedido,
  listarPedidosPorUsuario,
} from '../servicios/pedidos.servicio.js';
import type { Pedido, UsuarioPublico } from '../types/dominio.js';
import {
  validarCambiarEstadoPedido,
  validarCrearPedido,
  validarIdPedido,
} from '../validaciones/pedidos.validacion.js';

export interface PedidosControladorDependencias {
  repositorio: RepositorioJson;
}

function obtenerUsuarioAutenticado(req: Request): UsuarioPublico {
  const usuario = (req as SolicitudAutenticada).usuario;
  if (!usuario) {
    throw new ErrorHttp(401, 'No autenticado');
  }
  return usuario;
}

function obtenerCompradorId(req: Request): number {
  const usuario = obtenerUsuarioAutenticado(req);
  if (usuario.rol !== 'comprador') {
    throw new ErrorHttp(403, 'Acceso restringido a usuarios con rol comprador');
  }
  return usuario.id;
}

function obtenerCooperativaId(req: Request): number {
  const usuario = obtenerUsuarioAutenticado(req);
  if (usuario.rol !== 'cooperativa' || typeof usuario.cooperativaId !== 'number') {
    throw new ErrorHttp(403, 'Acceso restringido a usuarios con rol cooperativa');
  }
  return usuario.cooperativaId;
}

export function crearPedidosControlador(deps: PedidosControladorDependencias) {
  async function listarPedidosHandler(
    req: Request,
    res: Response<Pedido[]>,
    next: NextFunction,
  ): Promise<void> {
    try {
      const usuario = obtenerUsuarioAutenticado(req);
      const pedidos = await listarPedidosPorUsuario(deps.repositorio, usuario);
      res.status(200).json(pedidos);
    } catch (error) {
      next(error);
    }
  }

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

  async function cambiarEstadoPedidoHandler(
    req: Request,
    res: Response<Pedido>,
    next: NextFunction,
  ): Promise<void> {
    try {
      const cooperativaId = obtenerCooperativaId(req);
      const pedidoId = validarIdPedido(req.params.id);
      const solicitud = validarCambiarEstadoPedido(req.body);
      const pedido = await cambiarEstadoPedido(
        deps.repositorio,
        cooperativaId,
        pedidoId,
        solicitud,
      );
      res.status(200).json(pedido);
    } catch (error) {
      next(error);
    }
  }

  return {
    listarPedidosHandler,
    confirmarPedidoHandler,
    cambiarEstadoPedidoHandler,
  };
}
