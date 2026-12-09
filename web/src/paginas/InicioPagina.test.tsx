import { configureStore } from '@reduxjs/toolkit';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import pedidosReducer from '../features/pedidos/pedidosSlice';
import * as pedidosApi from '../features/pedidos/servicios/pedidosApi';
import productosReducer from '../features/productos/productosSlice';
import * as productosApi from '../features/productos/servicios/productosApi';
import sesionReducer, { type SesionState } from '../features/sesion/sesionSlice';
import * as ventasApi from '../features/ventas/servicios/ventasApi';
import ventasReducer from '../features/ventas/ventasSlice';
import { InicioPagina } from './InicioPagina';

vi.mock('../features/pedidos/servicios/pedidosApi', () => ({
  listarPedidosApi: vi.fn(),
  confirmarPedidoApi: vi.fn(),
  cambiarEstadoPedidoApi: vi.fn(),
}));

vi.mock('../features/productos/servicios/productosApi', () => ({
  listarProductosApi: vi.fn(),
  crearProductoApi: vi.fn(),
  actualizarProductoApi: vi.fn(),
  darDeBajaProductoApi: vi.fn(),
}));

vi.mock('../features/ventas/servicios/ventasApi', () => ({
  obtenerResumenVentasApi: vi.fn(),
}));

function renderizarInicio(sesion: SesionState) {
  const store = configureStore({
    reducer: {
      sesion: sesionReducer,
      productos: productosReducer,
      pedidos: pedidosReducer,
      ventas: ventasReducer,
    },
    preloadedState: { sesion },
  });

  return render(
    <Provider store={store}>
      <InicioPagina />
    </Provider>,
  );
}

describe('InicioPagina · RF2 catálogo y ABM por rol', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(pedidosApi.listarPedidosApi).mockResolvedValue([]);
    vi.mocked(ventasApi.obtenerResumenVentasApi).mockResolvedValue([]);
  });

  it('para cooperativa muestra formulario ABM, edita y da de baja productos', async () => {
    const user = userEvent.setup();
    vi.mocked(productosApi.listarProductosApi).mockResolvedValueOnce([
      {
        id: 1,
        cooperativaId: 1,
        nombre: 'Vasija de cerámica',
        categoria: 'artesania',
        precio: 18000,
        stock: 0,
        activo: true,
      },
    ]);
    vi.mocked(productosApi.darDeBajaProductoApi).mockResolvedValueOnce({
      id: 1,
      cooperativaId: 1,
      nombre: 'Vasija de cerámica',
      categoria: 'artesania',
      precio: 18000,
      stock: 0,
      activo: false,
    });
    vi.mocked(ventasApi.obtenerResumenVentasApi).mockResolvedValueOnce([]);

    renderizarInicio({
      usuario: {
        id: 1,
        nombre: 'Rosa Vilte',
        email: 'rosa@manosquebrada.demo',
        rol: 'cooperativa',
        cooperativaId: 1,
      },
      estado: 'autenticado',
      mensajeError: null,
      sesionVerificada: true,
    });

    expect(await screen.findByText('Vasija de cerámica')).toBeInTheDocument();
    expect(screen.getByText('Sin stock')).toBeInTheDocument();
    expect(productosApi.listarProductosApi).toHaveBeenCalledWith(1);
    expect(ventasApi.obtenerResumenVentasApi).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('heading', { name: 'Agregar producto' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Panel de ventas por producto y por mes' }),
    ).toBeInTheDocument();
    expect(await screen.findByText('Todavía no registrás ventas.')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Dar de baja Vasija de cerámica' }));

    await waitFor(() => {
      expect(screen.getByText('No hay productos disponibles.')).toBeInTheDocument();
    });
  });

  it('para comprador muestra el catálogo en solo lectura sin botones ABM', async () => {
    vi.mocked(productosApi.listarProductosApi).mockResolvedValueOnce([
      {
        id: 2,
        cooperativaId: 1,
        nombre: 'Quinua orgánica 1 kg',
        categoria: 'alimentos',
        precio: 6500,
        stock: 20,
        activo: true,
      },
    ]);

    renderizarInicio({
      usuario: {
        id: 3,
        nombre: 'Martín Quispe',
        email: 'martin@comprador.demo',
        rol: 'comprador',
      },
      estado: 'autenticado',
      mensajeError: null,
      sesionVerificada: true,
    });

    expect((await screen.findAllByText('Quinua orgánica 1 kg')).length).toBeGreaterThan(0);
    expect(productosApi.listarProductosApi).toHaveBeenCalledWith(undefined);
    expect(ventasApi.obtenerResumenVentasApi).not.toHaveBeenCalled();
    expect(
      screen.queryByRole('heading', { name: 'Panel de ventas por producto y por mes' }),
    ).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Crear producto' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Editar/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Dar de baja/i })).not.toBeInTheDocument();
  });

  it('para cooperativa lista pedidos recibidos y actualiza su estado al avanzar (RF4)', async () => {
    const user = userEvent.setup();
    vi.mocked(productosApi.listarProductosApi).mockResolvedValueOnce([]);
    vi.mocked(pedidosApi.listarPedidosApi).mockResolvedValueOnce([
      {
        id: 1,
        cooperativaId: 1,
        compradorId: 3,
        estado: 'recibido',
        items: [
          {
            productoId: 1,
            nombreProducto: 'Poncho de llama',
            cantidad: 1,
            precioUnitario: 45000,
          },
        ],
        total: 45000,
        creadoEn: '2026-12-01T14:00:00.000Z',
        actualizadoEn: '2026-12-01T14:00:00.000Z',
      },
    ]);
    vi.mocked(pedidosApi.cambiarEstadoPedidoApi).mockResolvedValueOnce({
      id: 1,
      cooperativaId: 1,
      compradorId: 3,
      estado: 'preparado',
      items: [
        {
          productoId: 1,
          nombreProducto: 'Poncho de llama',
          cantidad: 1,
          precioUnitario: 45000,
        },
      ],
      total: 45000,
      creadoEn: '2026-12-01T14:00:00.000Z',
      actualizadoEn: '2026-12-09T12:00:00.000Z',
    });

    renderizarInicio({
      usuario: {
        id: 1,
        nombre: 'Rosa Vilte',
        email: 'rosa@manosquebrada.demo',
        rol: 'cooperativa',
        cooperativaId: 1,
      },
      estado: 'autenticado',
      mensajeError: null,
      sesionVerificada: true,
    });

    expect(await screen.findByText('Pedido #1')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Marcar como preparado pedido 1' }));

    await waitFor(() => {
      expect(screen.getByText('preparado')).toBeInTheDocument();
    });
    expect(pedidosApi.cambiarEstadoPedidoApi).toHaveBeenCalledWith(1, { estado: 'preparado' });
  });
});
