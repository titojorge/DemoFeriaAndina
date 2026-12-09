import type { RepositorioJson } from '../../data/repositorioJson.js';
import { confirmarPedidoEnDatos } from '../../data/pedidos.datos.js';
import type { CrearPedidoSolicitud, Pedido } from '../types/dominio.js';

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
