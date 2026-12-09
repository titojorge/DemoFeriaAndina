import { configureStore } from '@reduxjs/toolkit';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ErrorApi } from '../../servicios/http';
import * as ventasApi from './servicios/ventasApi';
import type { VentaProductoMes } from './tipos';
import ventasReducer, { cargarResumenVentas, limpiarVentas } from './ventasSlice';

vi.mock('./servicios/ventasApi', () => ({
  obtenerResumenVentasApi: vi.fn(),
}));

const VENTAS_PRUEBA: VentaProductoMes[] = [
  {
    mes: '2026-12',
    productoId: 1,
    nombreProducto: 'Poncho de llama tejido a mano',
    cantidadVendida: 2,
    totalVendido: 90000,
  },
];

function crearStore() {
  return configureStore({
    reducer: { ventas: ventasReducer },
  });
}

describe('ventasSlice (RF5)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('carga ventas vacías y ventas agrupadas correctamente', async () => {
    const store = crearStore();
    vi.mocked(ventasApi.obtenerResumenVentasApi).mockResolvedValueOnce([]);

    await store.dispatch(cargarResumenVentas());
    expect(store.getState().ventas.estado).toBe('exito');
    expect(store.getState().ventas.items).toEqual([]);

    vi.mocked(ventasApi.obtenerResumenVentasApi).mockResolvedValueOnce(VENTAS_PRUEBA);
    await store.dispatch(cargarResumenVentas());
    expect(store.getState().ventas.estado).toBe('exito');
    expect(store.getState().ventas.items).toEqual(VENTAS_PRUEBA);
  });

  it('guarda mensajeError cuando falla la API y permite limpiar el estado', async () => {
    const store = crearStore();
    vi.mocked(ventasApi.obtenerResumenVentasApi).mockRejectedValueOnce(
      new ErrorApi(403, 'Acceso restringido a usuarios con rol cooperativa'),
    );

    await store.dispatch(cargarResumenVentas());
    expect(store.getState().ventas.estado).toBe('error');
    expect(store.getState().ventas.mensajeError).toBe(
      'Acceso restringido a usuarios con rol cooperativa',
    );

    store.dispatch(limpiarVentas());
    expect(store.getState().ventas).toEqual({
      items: [],
      estado: 'inicial',
      mensajeError: null,
    });
  });
});
