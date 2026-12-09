export interface ItemPedido {
  productoId: number;
  nombreProducto: string;
  cantidad: number;
  precioUnitario: number;
}

export type EstadoPedido = 'recibido' | 'preparado' | 'entregado';

export interface Pedido {
  id: number;
  cooperativaId: number;
  compradorId: number;
  estado: EstadoPedido;
  items: ItemPedido[];
  total: number;
  creadoEn: string;
  actualizadoEn: string;
}

export interface ItemPedidoSolicitud {
  productoId: number;
  cantidad: number;
}

export interface CrearPedidoSolicitud {
  cooperativaId: number;
  items: ItemPedidoSolicitud[];
}

export interface CambiarEstadoPedidoSolicitud {
  estado: EstadoPedido;
}
