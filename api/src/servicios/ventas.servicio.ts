import type { RepositorioJson } from '../../data/repositorioJson.js';
import { obtenerVentasPorProductoYMes } from '../../data/ventas.datos.js';
import type { VentaProductoMes } from '../types/dominio.js';

/**
 * Obtiene el resumen de ventas por producto y por mes de una cooperativa.
 */
export async function listarResumenVentasCooperativa(
  repositorio: RepositorioJson,
  cooperativaId: number,
): Promise<VentaProductoMes[]> {
  return obtenerVentasPorProductoYMes(repositorio, cooperativaId);
}
