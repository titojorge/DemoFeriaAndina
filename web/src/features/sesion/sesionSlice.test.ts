import { describe, expect, it } from 'vitest';
import reducer, { cerrarSesion, iniciarSesion, obtenerSesionActual } from './sesionSlice';

describe('sesionSlice', () => {
  it('maneja iniciarSesion.fulfilled', () => {
    const estado = reducer(undefined, {
      type: iniciarSesion.fulfilled.type,
      payload: { id: 1, nombre: 'Rosa', email: 'rosa@demo.test', rol: 'cooperativa', cooperativaId: 1 },
    });

    expect(estado.estado).toBe('autenticado');
    expect(estado.usuario?.rol).toBe('cooperativa');
    expect(estado.mensajeError).toBeNull();
  });

  it('maneja iniciarSesion.rejected con mensaje genérico', () => {
    const estado = reducer(undefined, {
      type: iniciarSesion.rejected.type,
      payload: 'Credenciales inválidas',
    });

    expect(estado.estado).toBe('error');
    expect(estado.usuario).toBeNull();
    expect(estado.mensajeError).toBe('Credenciales inválidas');
  });

  it('maneja obtenerSesionActual.fulfilled sin sesión', () => {
    const estado = reducer(undefined, {
      type: obtenerSesionActual.fulfilled.type,
      payload: null,
    });

    expect(estado.estado).toBe('no-autenticado');
    expect(estado.usuario).toBeNull();
  });

  it('maneja cerrarSesion.fulfilled', () => {
    const autenticado = reducer(undefined, {
      type: iniciarSesion.fulfilled.type,
      payload: { id: 3, nombre: 'Martín', email: 'martin@demo.test', rol: 'comprador' },
    });

    const estado = reducer(autenticado, { type: cerrarSesion.fulfilled.type });

    expect(estado.estado).toBe('no-autenticado');
    expect(estado.usuario).toBeNull();
  });
});
