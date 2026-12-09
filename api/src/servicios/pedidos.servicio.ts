import type { RepositorioJson } from '../../data/repositorioJson.js';
import {
  actualizarEstadoPedidoEnDatos,
  confirmarPedidoEnDatos,
  listarPedidosPorCompradorEnDatos,
  listarPedidosPorCooperativaEnDatos,
} from '../../data/pedidos.datos.js';
import { ErrorHttp } from '../middlewares/manejadorErrores.js';
import type {
  CambiarEstadoPedidoSolicitud,
  CrearPedidoSolicitud,
  Pedido,
  UsuarioPublico,
} from '../types/dominio.js';

export async function confirmarPedido(
  repositorio: RepositorioJson,
  compradorId: number,
  solicitud: CrearPedidoSolicitud,
): Promise<Pedido> {
  return confirmarPedidoEnDatos(
    repositorio,
    compradorId,
    solicitud.cooperativaId,
    solicitud.items,
  );
}

export async function listarPedidosPorUsuario(
  repositorio: RepositorioJson,
  usuario: UsuarioPublico,
): Promise<Pedido[]> {
  if (usuario.rol === 'cooperativa') {
    if (typeof usuario.cooperativaId !== 'number') {
      throw new ErrorHttp(401, 'No autenticado');
    }
    return listarPedidosPorCooperativaEnDatos(repositorio, usuario.cooperativaId);
  }

  return listarPedidosPorCompradorEnDatos(repositorio, usuario.id);
}

export async function cambiarEstadoPedido(
  repositorio: RepositorioJson,
  cooperativaId: number,
  pedidoId: number,
  solicitud: CambiarEstadoPedidoSolicitud,
): Promise<Pedido> {
  return actualizarEstadoPedidoEnDatos(
    repositorio,
    cooperativaId,
    pedidoId,
    solicitud.estado,
  );
}
