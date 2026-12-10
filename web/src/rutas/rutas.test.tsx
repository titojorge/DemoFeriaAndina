import { configureStore } from '@reduxjs/toolkit';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import App from '../App';
import pedidosReducer from '../features/pedidos/pedidosSlice';
import productosReducer from '../features/productos/productosSlice';
import sesionReducer, { type SesionState } from '../features/sesion/sesionSlice';
import ventasReducer from '../features/ventas/ventasSlice';

vi.mock('../features/pedidos/servicios/pedidosApi', () => ({
  listarPedidosApi: vi.fn(() => Promise.resolve([])),
  confirmarPedidoApi: vi.fn(),
  cambiarEstadoPedidoApi: vi.fn(),
}));

vi.mock('../features/sesion/servicios/sesionApi', () => ({
  iniciarSesionApi: vi.fn(),
  obtenerSesionActualApi: vi.fn(() => new Promise<never>(() => {})),
  cerrarSesionApi: vi.fn(),
}));

vi.mock('../features/productos/servicios/productosApi', () => ({
  listarProductosApi: vi.fn(() => Promise.resolve([])),
  crearProductoApi: vi.fn(),
  actualizarProductoApi: vi.fn(),
  darDeBajaProductoApi: vi.fn(),
}));

vi.mock('../features/ventas/servicios/ventasApi', () => ({
  obtenerResumenVentasApi: vi.fn(() => Promise.resolve([])),
}));

function crearStoreSesion(sesion: SesionState) {
  return configureStore({
    reducer: {
      sesion: sesionReducer,
      productos: productosReducer,
      pedidos: pedidosReducer,
      ventas: ventasReducer,
    },
    preloadedState: { sesion },
  });
}

function renderizarApp(rutaInicial: string, sesion: SesionState) {
  const store = crearStoreSesion(sesion);
  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[rutaInicial]}>
        <App />
      </MemoryRouter>
    </Provider>,
  );
}

describe('Rutas de la app', () => {
  it('redirige a /iniciar-sesion cuando no hay sesión en ruta protegida', async () => {
    renderizarApp('/', {
      usuario: null,
      estado: 'no-autenticado',
      mensajeError: null,
      sesionVerificada: true,
    });

    expect(await screen.findByRole('heading', { name: 'Feria Andina' })).toBeInTheDocument();
    expect(screen.getByLabelText('Correo electrónico')).toBeInTheDocument();
  });

  it('redirige a la sección por defecto cuando ya hay sesión en /iniciar-sesion', async () => {
    renderizarApp('/iniciar-sesion', {
      usuario: { id: 1, nombre: 'Rosa Vilte', email: 'rosa@manosquebrada.demo', rol: 'cooperativa', cooperativaId: 1 },
      estado: 'autenticado',
      mensajeError: null,
      sesionVerificada: true,
    });

    expect(await screen.findByRole('heading', { name: 'Gestión de productos' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cerrar sesión' })).toBeInTheDocument();
  });

  it('muestra página 404 con enlace para volver al inicio en ruta desconocida', async () => {
    renderizarApp('/ruta-que-no-existe', {
      usuario: null,
      estado: 'no-autenticado',
      mensajeError: null,
      sesionVerificada: true,
    });

    expect(await screen.findByRole('heading', { name: 'Página no encontrada' })).toBeInTheDocument();
    const enlace = screen.getByRole('link', { name: 'Volver al inicio' });
    expect(enlace).toHaveAttribute('href', '/');
  });
});
