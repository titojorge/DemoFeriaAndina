import type { ItemPedido, ItemPedidoSolicitud, Pedido } from '../src/types/dominio.js';
import type { RepositorioJson } from './repositorioJson.js';
import { ErrorHttp } from '../src/middlewares/manejadorErrores.js';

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
