import { configureStore } from '@reduxjs/toolkit';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ErrorApi } from '../../servicios/http';
import productosReducer, {
  actualizarProducto,
  cargarProductos,
  crearProducto,
  darDeBajaProducto,
} from './productosSlice';
import * as productosApi from './servicios/productosApi';
import type { Producto } from './tipos';

vi.mock('./servicios/productosApi', () => ({
  listarProductosApi: vi.fn(),
  crearProductoApi: vi.fn(),
  actualizarProductoApi: vi.fn(),
  darDeBajaProductoApi: vi.fn(),
}));

const PRODUCTO_BASE: Producto = {
  id: 1,
  cooperativaId: 1,
  nombre: 'Poncho de llama',
  categoria: 'textil',
  precio: 45000,
  stock: 5,
  activo: true,
};

function crearStore() {
  return configureStore({
    reducer: { productos: productosReducer },
  });
}

describe('productosSlice (RF2)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('carga catálogo vacío y catálogo con productos', async () => {
    const store = crearStore();
    vi.mocked(productosApi.listarProductosApi).mockResolvedValueOnce([]);

    await store.dispatch(cargarProductos(1));
    expect(store.getState().productos.estado).toBe('exito');
    expect(store.getState().productos.items).toEqual([]);

    vi.mocked(productosApi.listarProductosApi).mockResolvedValueOnce([PRODUCTO_BASE]);
    await store.dispatch(cargarProductos(1));
    expect(store.getState().productos.items).toEqual([PRODUCTO_BASE]);
  });

  it('agrega, actualiza y remueve por baja lógica en el estado Redux', async () => {
    const store = crearStore();
    vi.mocked(productosApi.crearProductoApi).mockResolvedValueOnce(PRODUCTO_BASE);

    await store.dispatch(
      crearProducto({ nombre: 'Poncho de llama', categoria: 'textil', precio: 45000, stock: 5 }),
    );
    expect(store.getState().productos.items).toHaveLength(1);

    const actualizado = { ...PRODUCTO_BASE, stock: 0 };
    vi.mocked(productosApi.actualizarProductoApi).mockResolvedValueOnce(actualizado);
    await store.dispatch(
      actualizarProducto({
        id: 1,
        entrada: { nombre: 'Poncho de llama', categoria: 'textil', precio: 45000, stock: 0 },
      }),
    );
    expect(store.getState().productos.items[0].stock).toBe(0);

    vi.mocked(productosApi.darDeBajaProductoApi).mockResolvedValueOnce({
      ...actualizado,
      activo: false,
    });
    await store.dispatch(darDeBajaProducto(1));
    expect(store.getState().productos.items).toEqual([]);
  });

  it('registra mensajeError cuando la API rechaza la operación', async () => {
    const store = crearStore();
    vi.mocked(productosApi.crearProductoApi).mockRejectedValueOnce(
      new ErrorApi(400, 'El stock del producto debe ser un entero mayor o igual a cero'),
    );

    await store.dispatch(
      crearProducto({ nombre: 'Error', categoria: 'textil', precio: 100, stock: -1 }),
    );

    expect(store.getState().productos.guardando).toBe(false);
    expect(store.getState().productos.mensajeError).toBe(
      'El stock del producto debe ser un entero mayor o igual a cero',
    );
  });
});
