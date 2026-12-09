import type {
  EstadoPedido,
  ItemPedido,
  ItemPedidoSolicitud,
  Pedido,
} from '../src/types/dominio.js';
import type { RepositorioJson } from './repositorioJson.js';
import { ErrorHttp } from '../src/middlewares/manejadorErrores.js';

const SIGUIENTE_ESTADO_VALIDO: Readonly<Record<EstadoPedido, EstadoPedido | null>> = {
  recibido: 'preparado',
  preparado: 'entregado',
  entregado: null,
};

function ordenarPedidosRecientesPrimero(pedidos: Pedido[]): Pedido[] {
  return [...pedidos].sort((a, b) => {
    const comparacionFecha = b.actualizadoEn.localeCompare(a.actualizadoEn);
    if (comparacionFecha !== 0) {
      return comparacionFecha;
    }
    return b.id - a.id;
  });
}

function aPedidoContrato(pedido: Pedido): Pedido {
  return {
    id: pedido.id,
    cooperativaId: pedido.cooperativaId,
    compradorId: pedido.compradorId,
    estado: pedido.estado,
    items: pedido.items.map((item) => ({
      productoId: item.productoId,
      nombreProducto: item.nombreProducto,
      cantidad: item.cantidad,
      precioUnitario: item.precioUnitario,
    })),
    total: pedido.total,
    creadoEn: pedido.creadoEn,
    actualizadoEn: pedido.actualizadoEn,
  };
}

/**
 * Confirma un pedido de forma atómica: valida referencias y stock, descuenta stock
 * y crea el pedido en estado recibido. Si hay conflicto de stock o referencia inválida,
 * lanza ErrorHttp y no persiste cambios.
 */
export async function confirmarPedidoEnDatos(
  repositorio: RepositorioJson,
  compradorId: number,
  cooperativaId: number,
  itemsSolicitud: ItemPedidoSolicitud[],
): Promise<Pedido> {
  return repositorio.actualizar((datos) => {
    const cooperativaExiste = datos.cooperativas.some((c) => c.id === cooperativaId);
    if (!cooperativaExiste) {
      throw new ErrorHttp(400, 'La cooperativa indicada no existe');
    }

    const productosSeleccionados = itemsSolicitud.map((item) => {
      const producto = datos.productos.find(
        (p) => p.id === item.productoId && p.cooperativaId === cooperativaId && p.activo,
      );
      if (!producto) {
        throw new ErrorHttp(400, `El producto ${item.productoId} no está disponible para la cooperativa indicada`);
      }
      return { producto, cantidad: item.cantidad };
    });

    const insuficiente = productosSeleccionados.find(
      ({ producto, cantidad }) => cantidad > producto.stock,
    );
    if (insuficiente) {
      throw new ErrorHttp(409, `Stock insuficiente para el producto ${insuficiente.producto.id}`);
    }

    const ahora = new Date().toISOString();
    const itemsPedido: ItemPedido[] = productosSeleccionados.map(({ producto, cantidad }) => {
      producto.stock -= cantidad;
      return {
        productoId: producto.id,
        nombreProducto: producto.nombre,
        cantidad,
        precioUnitario: producto.precio,
      };
    });

    const total = itemsPedido.reduce(
      (acumulado, item) => acumulado + item.cantidad * item.precioUnitario,
      0,
    );

    const maximoId = datos.pedidos.reduce((mayor, pedido) => (pedido.id > mayor ? pedido.id : mayor), 0);
    const nuevoPedido: Pedido = {
      id: maximoId + 1,
      cooperativaId,
      compradorId,
      estado: 'recibido',
      items: itemsPedido,
      total,
      creadoEn: ahora,
      actualizadoEn: ahora,
    };

    datos.pedidos.push(nuevoPedido);
    return aPedidoContrato(nuevoPedido);
  });
}

/**
 * Lista únicamente los pedidos pertenecientes a la cooperativa indicada (RF4).
 */
export async function listarPedidosPorCooperativaEnDatos(
  repositorio: RepositorioJson,
  cooperativaId: number,
): Promise<Pedido[]> {
  const datos = await repositorio.leer();
  const filtrados = datos.pedidos
    .filter((pedido) => pedido.cooperativaId === cooperativaId)
    .map(aPedidoContrato);
  return ordenarPedidosRecientesPrimero(filtrados);
}

/**
 * Lista únicamente los pedidos creados por el comprador indicado (RF4).
 */
export async function listarPedidosPorCompradorEnDatos(
  repositorio: RepositorioJson,
  compradorId: number,
): Promise<Pedido[]> {
  const datos = await repositorio.leer();
  const filtrados = datos.pedidos
    .filter((pedido) => pedido.compradorId === compradorId)
    .map(aPedidoContrato);
  return ordenarPedidosRecientesPrimero(filtrados);
}

/**
 * Cambia el estado de un pedido perteneciente a la cooperativa autenticada siguiendo
 * estrictamente el orden recibido -> preparado -> entregado y registra fecha y hora (RF4).
 */
export async function actualizarEstadoPedidoEnDatos(
  repositorio: RepositorioJson,
  cooperativaId: number,
  pedidoId: number,
  nuevoEstado: EstadoPedido,
): Promise<Pedido> {
  return repositorio.actualizar((datos) => {
    const pedido = datos.pedidos.find(
      (item) => item.id === pedidoId && item.cooperativaId === cooperativaId,
    );
    if (!pedido) {
      throw new ErrorHttp(404, 'Pedido no encontrado');
    }

    const siguienteEsperado = SIGUIENTE_ESTADO_VALIDO[pedido.estado];
    if (siguienteEsperado !== nuevoEstado) {
      throw new ErrorHttp(
        400,
        'Transición de estado inválida: solo se permite recibido → preparado → entregado',
      );
    }

    pedido.estado = nuevoEstado;
    pedido.actualizadoEn = new Date().toISOString();
    return aPedidoContrato(pedido);
  });
}
