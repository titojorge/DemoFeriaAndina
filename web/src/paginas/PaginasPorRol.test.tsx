import { configureStore } from '@reduxjs/toolkit';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ReactElement } from 'react';
import { DisenoPagina } from '../componentes/DisenoPagina/DisenoPagina';
import pedidosReducer from '../features/pedidos/pedidosSlice';
import * as pedidosApi from '../features/pedidos/servicios/pedidosApi';
import productosReducer from '../features/productos/productosSlice';
import * as productosApi from '../features/productos/servicios/productosApi';
import sesionReducer, { type SesionState } from '../features/sesion/sesionSlice';
import ventasReducer from '../features/ventas/ventasSlice';
import * as ventasApi from '../features/ventas/servicios/ventasApi';
import { CatalogoCompradorPagina } from './CatalogoCompradorPagina';
import { PedidosCooperativaPagina } from './PedidosCooperativaPagina';
import { ProductosCooperativaPagina } from './ProductosCooperativaPagina';
import { VentasCooperativaPagina } from './VentasCooperativaPagina';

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

function renderizarRuta(sesion: SesionState, ruta: string, contenido: ReactElement) {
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
      <MemoryRouter initialEntries={[ruta]}>
        <Routes>
          <Route element={<DisenoPagina />}>
            <Route path={ruta} element={contenido} />
          </Route>
        </Routes>
      </MemoryRouter>
    </Provider>,
  );
}

describe('Páginas por rol', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(pedidosApi.listarPedidosApi).mockResolvedValue([]);
    vi.mocked(ventasApi.obtenerResumenVentasApi).mockResolvedValue([]);
  });

  it('cooperativa gestiona productos en su sección dedicada', async () => {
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

    renderizarRuta(
      {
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
      },
      '/cooperativa/productos',
      <ProductosCooperativaPagina />,
    );

    expect(await screen.findByText('Vasija de cerámica')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Gestión de productos' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Agregar producto' })).toBeInTheDocument();
    expect(productosApi.listarProductosApi).toHaveBeenCalledWith(1);

    await user.click(screen.getByRole('button', { name: 'Dar de baja Vasija de cerámica' }));

    await waitFor(() => {
      expect(screen.getByText('No hay productos disponibles.')).toBeInTheDocument();
    });
  });

  it('comprador ve catálogo en solo lectura en su sección dedicada', async () => {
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

    renderizarRuta(
      {
        usuario: {
          id: 3,
          nombre: 'Martín Quispe',
          email: 'martin@comprador.demo',
          rol: 'comprador',
        },
        estado: 'autenticado',
        mensajeError: null,
        sesionVerificada: true,
      },
      '/comprador/catalogo',
      <CatalogoCompradorPagina />,
    );

    expect((await screen.findAllByText('Quinua orgánica 1 kg')).length).toBeGreaterThan(0);
    expect(screen.getByRole('heading', { name: 'Catálogo de productos' })).toBeInTheDocument();
    expect(productosApi.listarProductosApi).toHaveBeenCalledWith(undefined);
    expect(screen.queryByRole('button', { name: 'Crear producto' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Editar/i })).not.toBeInTheDocument();
  });

  it('cooperativa cambia estado de pedido desde la sección de pedidos', async () => {
    const user = userEvent.setup();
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

    renderizarRuta(
      {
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
      },
      '/cooperativa/pedidos',
      <PedidosCooperativaPagina />,
    );

    expect(await screen.findByText('Pedido #1')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Marcar como preparado pedido 1' }));

    await waitFor(() => {
      expect(screen.getByText('preparado')).toBeInTheDocument();
    });
  });

  it('cooperativa consulta ventas en su sección dedicada', async () => {
    renderizarRuta(
      {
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
      },
      '/cooperativa/ventas',
      <VentasCooperativaPagina />,
    );

    expect(await screen.findByRole('heading', { name: 'Ventas por producto y mes' })).toBeInTheDocument();
    expect(ventasApi.obtenerResumenVentasApi).toHaveBeenCalledTimes(1);
  });
});
