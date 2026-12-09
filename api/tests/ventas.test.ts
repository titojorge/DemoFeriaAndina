import { mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import type { Express } from 'express';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { crearRepositorioJson, RUTA_SEMILLA_POR_DEFECTO } from '../data/repositorioJson.js';
import { crearApp } from '../src/app.js';

const JWT_SECRETO_PRUEBA = 'secreto-de-prueba-rf5';

function extraerCookieSesion(cabecera: string[] | string | undefined): string {
  const cabeceras = Array.isArray(cabecera) ? cabecera : cabecera ? [cabecera] : [];
  const linea = cabeceras.find((item) => item.startsWith('sesion='));
  if (!linea) {
    throw new Error('No se encontró la cookie de sesión en Set-Cookie');
  }
  return linea.split(';')[0];
}

async function iniciarSesionComo(
  app: Express,
  email: string,
  clave: string,
): Promise<string> {
  const respuesta = await request(app)
    .post('/api/sesion/iniciar')
    .send({ email, clave });

  expect(respuesta.status).toBe(200);
  return extraerCookieSesion(respuesta.headers['set-cookie']);
}

describe('RF5 · Panel de ventas por producto y por mes (GET /api/ventas/resumen)', () => {
  let directorioTemporal = '';
  let rutaDatosPrueba = '';

  beforeEach(async () => {
    directorioTemporal = await mkdtemp(path.join(os.tmpdir(), 'feria-andina-ventas-'));
    rutaDatosPrueba = path.join(directorioTemporal, 'feria.json');
    const repositorio = crearRepositorioJson(rutaDatosPrueba, RUTA_SEMILLA_POR_DEFECTO);
    await repositorio.inicializar();
  });

  afterEach(async () => {
    if (directorioTemporal) {
      await rm(directorioTemporal, { recursive: true, force: true });
    }
  });

  function crearAppConSemilla() {
    const repositorio = crearRepositorioJson(rutaDatosPrueba, RUTA_SEMILLA_POR_DEFECTO);
    return {
      repositorio,
      app: crearApp({
        repositorio,
        jwtSecreto: JWT_SECRETO_PRUEBA,
        entorno: 'test',
      }),
    };
  }

  it('rechaza con 401 sin sesión o token inválido y con 403 si el rol es comprador', async () => {
    const { app } = crearAppConSemilla();

    const sinSesion = await request(app).get('/api/ventas/resumen');
    expect(sinSesion.status).toBe(401);
    expect(typeof sinSesion.body.error).toBe('string');

    const tokenInvalido = await request(app)
      .get('/api/ventas/resumen')
      .set('Cookie', 'sesion=token.invalido.firmado');
    expect(tokenInvalido.status).toBe(401);

    const cookieComprador = await iniciarSesionComo(
      app,
      'martin@comprador.demo',
      'demo-comprador-1',
    );
    const comprador = await request(app)
      .get('/api/ventas/resumen')
      .set('Cookie', cookieComprador);
    expect(comprador.status).toBe(403);
    expect(typeof comprador.body.error).toBe('string');
  });

  it('devuelve 200 con [] cuando la cooperativa no tiene ventas registradas', async () => {
    const { app } = crearAppConSemilla();
    const cookieCoop2 = await iniciarSesionComo(
      app,
      'carmen@tejedoraspuna.demo',
      'demo-cooperativa-2',
    );

    const respuesta = await request(app)
      .get('/api/ventas/resumen')
      .set('Cookie', cookieCoop2);

    expect(respuesta.status).toBe(200);
    expect(respuesta.body).toEqual([]);
  });

  it('agrupa por producto y por mes todos los pedidos (recibido, preparado, entregado) con campos estrictos', async () => {
    const { app } = crearAppConSemilla();
    const cookieCoop1 = await iniciarSesionComo(
      app,
      'rosa@manosquebrada.demo',
      'demo-cooperativa-1',
    );

    const respuesta = await request(app)
      .get('/api/ventas/resumen')
      .set('Cookie', cookieCoop1);

    expect(respuesta.status).toBe(200);
    expect(respuesta.body).toEqual([
      {
        mes: '2026-12',
        productoId: 1,
        nombreProducto: 'Poncho de llama tejido a mano',
        cantidadVendida: 1,
        totalVendido: 45000,
      },
      {
        mes: '2026-11',
        productoId: 2,
        nombreProducto: 'Quinua orgánica 1 kg',
        cantidadVendida: 3,
        totalVendido: 19500,
      },
      {
        mes: '2026-10',
        productoId: 1,
        nombreProducto: 'Poncho de llama tejido a mano',
        cantidadVendida: 2,
        totalVendido: 90000,
      },
      {
        mes: '2026-10',
        productoId: 2,
        nombreProducto: 'Quinua orgánica 1 kg',
        cantidadVendida: 2,
        totalVendido: 13000,
      },
    ]);

    for (const fila of respuesta.body as Array<Record<string, unknown>>) {
      expect(Object.keys(fila).sort()).toEqual([
        'cantidadVendida',
        'mes',
        'nombreProducto',
        'productoId',
        'totalVendido',
      ]);
      expect(fila).not.toHaveProperty('cooperativaId');
      expect(fila).not.toHaveProperty('compradorId');
    }
  });

  it('aisla estrictamente por cooperativa y suma múltiples ventas del mismo producto en el mismo mes', async () => {
    const { app, repositorio } = crearAppConSemilla();

    await repositorio.actualizar((datos) => {
      // Cooperativa 1: suma otro pedido en 2026-12 para producto 1 con distinto precio unitario
      // y da de baja lógica al producto 1 para verificar que la venta histórica se conserva.
      datos.pedidos.push({
        id: 10,
        cooperativaId: 1,
        compradorId: 3,
        estado: 'entregado',
        items: [
          {
            productoId: 1,
            nombreProducto: 'Poncho de llama tejido a mano',
            cantidad: 2,
            precioUnitario: 50000,
          },
          {
            productoId: 2,
            nombreProducto: 'Quinua orgánica 1 kg',
            cantidad: 4,
            precioUnitario: 6500,
          },
        ],
        total: 126000,
        creadoEn: '2026-12-18T12:00:00.000Z',
        actualizadoEn: '2026-12-18T12:00:00.000Z',
      });

      const prod1 = datos.productos.find((p) => p.id === 1);
      if (prod1) {
        prod1.activo = false;
      }

      // Cooperativa 2: registra ventas en el mismo mes 2026-12 para validar aislamiento estricto.
      datos.pedidos.push({
        id: 11,
        cooperativaId: 2,
        compradorId: 3,
        estado: 'recibido',
        items: [
          {
            productoId: 4,
            nombreProducto: 'Bufanda de lana de oveja',
            cantidad: 3,
            precioUnitario: 15000,
          },
        ],
        total: 45000,
        creadoEn: '2026-12-20T09:00:00.000Z',
        actualizadoEn: '2026-12-20T09:00:00.000Z',
      });
    });

    const cookieCoop1 = await iniciarSesionComo(
      app,
      'rosa@manosquebrada.demo',
      'demo-cooperativa-1',
    );
    const cookieCoop2 = await iniciarSesionComo(
      app,
      'carmen@tejedoraspuna.demo',
      'demo-cooperativa-2',
    );

    const resCoop1 = await request(app)
      .get('/api/ventas/resumen')
      .set('Cookie', cookieCoop1);
    expect(resCoop1.status).toBe(200);
    expect(resCoop1.body[0]).toEqual({
      mes: '2026-12',
      productoId: 1,
      nombreProducto: 'Poncho de llama tejido a mano',
      cantidadVendida: 3,
      totalVendido: 145000,
    });
    expect(resCoop1.body[1]).toEqual({
      mes: '2026-12',
      productoId: 2,
      nombreProducto: 'Quinua orgánica 1 kg',
      cantidadVendida: 4,
      totalVendido: 26000,
    });
    expect(
      (resCoop1.body as Array<{ productoId: number }>).some((v) => v.productoId === 4),
    ).toBe(false);

    const resCoop2 = await request(app)
      .get('/api/ventas/resumen')
      .set('Cookie', cookieCoop2);
    expect(resCoop2.status).toBe(200);
    expect(resCoop2.body).toEqual([
      {
        mes: '2026-12',
        productoId: 4,
        nombreProducto: 'Bufanda de lana de oveja',
        cantidadVendida: 3,
        totalVendido: 45000,
      },
    ]);
  });

  it('refleja un nuevo pedido confirmado vía POST /api/pedidos en el resumen de la cooperativa', async () => {
    const { app } = crearAppConSemilla();
    const cookieComprador = await iniciarSesionComo(
      app,
      'martin@comprador.demo',
      'demo-comprador-1',
    );

    const pedidoCreado = await request(app)
      .post('/api/pedidos')
      .set('Cookie', cookieComprador)
      .send({
        cooperativaId: 2,
        items: [{ productoId: 4, cantidad: 2 }],
      });
    expect(pedidoCreado.status).toBe(201);

    const mesEsperado = (pedidoCreado.body.creadoEn as string).slice(0, 7);
    const cookieCoop2 = await iniciarSesionComo(
      app,
      'carmen@tejedoraspuna.demo',
      'demo-cooperativa-2',
    );

    const resumen = await request(app)
      .get('/api/ventas/resumen')
      .set('Cookie', cookieCoop2);

    expect(resumen.status).toBe(200);
    expect(resumen.body).toEqual([
      {
        mes: mesEsperado,
        productoId: 4,
        nombreProducto: 'Bufanda de lana de oveja',
        cantidadVendida: 2,
        totalVendido: 30000,
      },
    ]);
  });
});
