import express from 'express';
import request from 'supertest';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { crearApp } from '../src/app.js';
import {
  ErrorHttp,
  manejadorErrores,
  rutaNoEncontrada,
} from '../src/middlewares/manejadorErrores.js';

describe('API base · salud y manejo de errores', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('GET /api/salud devuelve 200 con formato acorde a OpenAPI', async () => {
    const app = crearApp();

    const respuesta = await request(app).get('/api/salud');

    expect(respuesta.status).toBe(200);
    expect(respuesta.body.estado).toBe('ok');
    expect(respuesta.body.servicio).toBe('feria-andina-api');
    expect(typeof respuesta.body.timestamp).toBe('string');
    expect(Number.isNaN(Date.parse(respuesta.body.timestamp))).toBe(false);
  });

  it('devuelve 404 con formato { error } ante una ruta inexistente', async () => {
    const app = crearApp();

    const respuesta = await request(app).get('/api/ruta-inexistente');

    expect(respuesta.status).toBe(404);
    expect(respuesta.body).toEqual({ error: 'Recurso no encontrado' });
  });

  it('devuelve 400 con formato { error } si el cuerpo JSON está mal formado', async () => {
    const app = crearApp();

    const respuesta = await request(app)
      .post('/api/salud')
      .set('Content-Type', 'application/json')
      .send('{"invalido":');

    expect(respuesta.status).toBe(400);
    expect(respuesta.body).toEqual({
      error: 'El cuerpo JSON de la solicitud es inválido',
    });
  });

  it('devuelve el código y mensaje controlado cuando se lanza ErrorHttp', async () => {
    const appPrueba = express();
    appPrueba.get('/conflicto', () => {
      throw new ErrorHttp(409, 'Sin stock suficiente');
    });
    appPrueba.use(rutaNoEncontrada);
    appPrueba.use(manejadorErrores);

    const respuesta = await request(appPrueba).get('/conflicto');

    expect(respuesta.status).toBe(409);
    expect(respuesta.body).toEqual({ error: 'Sin stock suficiente' });
  });

  it('devuelve 500 genérico y nunca expone error.message ni stack en fallos inesperados', async () => {
    const errorLogSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const appPrueba = express();
    appPrueba.get('/fallo-interno', () => {
      throw new Error('Detalle sensible interno de infraestructura');
    });
    appPrueba.use(manejadorErrores);

    const respuesta = await request(appPrueba).get('/fallo-interno');

    expect(respuesta.status).toBe(500);
    expect(respuesta.body).toEqual({ error: 'Error interno del servidor' });
    expect(JSON.stringify(respuesta.body)).not.toContain('Detalle sensible');
    expect(JSON.stringify(respuesta.body)).not.toContain('stack');
    expect(errorLogSpy).toHaveBeenCalledTimes(1);
  });
});
