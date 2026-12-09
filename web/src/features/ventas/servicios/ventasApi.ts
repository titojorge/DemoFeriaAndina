import { solicitarJson } from '../../../servicios/http';
import type { VentaProductoMes } from '../tipos';

export async function obtenerResumenVentasApi(): Promise<VentaProductoMes[]> {
  return solicitarJson<VentaProductoMes[]>('/ventas/resumen', {
    method: 'GET',
  });
}
