import type { VentaProductoMes } from '../src/types/dominio.js';
import type { RepositorioJson } from './repositorioJson.js';

/**
 * Devuelve una copia limpia con únicamente los campos consumidos por el frontend.
 */
function aVentaProductoMesContrato(venta: VentaProductoMes): VentaProductoMes {
  return {
    mes: venta.mes,
    productoId: venta.productoId,
    nombreProducto: venta.nombreProducto,
    cantidadVendida: venta.cantidadVendida,
    totalVendido: venta.totalVendido,
  };
}

/**
 * Agrega las ventas de la cooperativa indicada por producto y por mes (AAAA-MM).
 * Contabiliza todos los pedidos confirmados (recibido, preparado y entregado)
 * filtrando estrictamente por cooperativaId y sin exponer datos de otras cooperativas.
 */
export async function obtenerVentasPorProductoYMes(
  repositorio: RepositorioJson,
  cooperativaId: number,
): Promise<VentaProductoMes[]> {
  const datos = await repositorio.leer();
  const agrupado = new Map<string, VentaProductoMes>();

  for (const pedido of datos.pedidos) {
    if (pedido.cooperativaId !== cooperativaId) {
      continue;
    }

    const mes = pedido.creadoEn.slice(0, 7);
    for (const item of pedido.items) {
      const clave = `${mes}:${String(item.productoId)}`;
      const subtotal = item.cantidad * item.precioUnitario;
      const existente = agrupado.get(clave);

      if (existente) {
        existente.cantidadVendida += item.cantidad;
        existente.totalVendido += subtotal;
      } else {
        agrupado.set(clave, {
          mes,
          productoId: item.productoId,
          nombreProducto: item.nombreProducto,
          cantidadVendida: item.cantidad,
          totalVendido: subtotal,
        });
      }
    }
  }

  return Array.from(agrupado.values())
    .sort((a, b) => {
      if (a.mes !== b.mes) {
        return b.mes.localeCompare(a.mes);
      }
      if (a.totalVendido !== b.totalVendido) {
        return b.totalVendido - a.totalVendido;
      }
      return a.productoId - b.productoId;
    })
    .map(aVentaProductoMesContrato);
}
