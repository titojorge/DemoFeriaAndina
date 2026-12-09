import { solicitarJson } from '../../../servicios/http';
import type {
  CambiarEstadoPedidoSolicitud,
  CrearPedidoSolicitud,
  Pedido,
} from '../tipos';

export async function listarPedidosApi(): Promise<Pedido[]> {
  return solicitarJson<Pedido[]>('/pedidos');
}

export async function confirmarPedidoApi(solicitud: CrearPedidoSolicitud): Promise<Pedido> {
  return solicitarJson<Pedido>('/pedidos', {
    method: 'POST',
    body: JSON.stringify(solicitud),
  });
}

export async function cambiarEstadoPedidoApi(
  id: number,
  solicitud: CambiarEstadoPedidoSolicitud,
): Promise<Pedido> {
  return solicitarJson<Pedido>(`/pedidos/${String(id)}/estado`, {
    method: 'PATCH',
    body: JSON.stringify(solicitud),
  });
}
