import { solicitarJson } from '../../../servicios/http';
import type { CrearPedidoSolicitud, Pedido } from '../tipos';

export async function confirmarPedidoApi(solicitud: CrearPedidoSolicitud): Promise<Pedido> {
  return solicitarJson<Pedido>('/pedidos', {
    method: 'POST',
    body: JSON.stringify(solicitud),
  });
}
