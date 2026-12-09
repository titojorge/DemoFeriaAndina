import { mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import type { Express } from 'express';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { crearRepositorioJson, RUTA_SEMILLA_POR_DEFECTO } from '../data/repositorioJson.js';
import { crearApp } from '../src/app.js';

const JWT_SECRETO_PRUEBA = 'secreto-de-prueba-rf3';

function extraerCookieSesion(cabecera: string[] | string | undefined): string {
  const cabeceras = Array.isArray(cabecera) ? cabecera : cabecera ? [cabecera] : [];
  const linea = cabeceras.find((item) => item.startsWith('sesion='));
  if (!linea) {
    throw new Error('No se encontró la cookie de sesión en Set-Cookie');
  }
  return linea.split(';')[0];
}

async function iniciarSesionComo(app: Express, email: string, clave: string): Promise<string> {
  const respuesta = await request(app).post('/api/sesion/iniciar').send({ email, clave });
  expect(respuesta.status).toBe(200);
  return extraerCookieSesion(respuesta.headers['set-cookie']);
}

describe('RF3 · Armado y confirmación de pedido validando stock', () => {
  let directorioTemporal = '';
  let rutaDatosPrueba = '';

  beforeEach(async () => {
    directorioTemporal = await mkdtemp(path.join(os.tmpdir(), 'feria-andina-pedidos-'));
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
      app: crearApp({ repositorio, jwtSecreto: JWT_SECRETO_PRUEBA, entorno: 'test' }),
    };
  }

  it('confirma pedido recibido, descuenta stock y devuelve 201', async () => {
    const { app, repositorio } = crearAppConSemilla();
    const cookieComprador = await iniciarSesionComo(app, 'martin@comprador.demo', 'demo-comprador-1');

    const respuesta = await request(app)
      .post('/api/pedidos')
      .set('Cookie', cookieComprador)
      .send({
        cooperativaId: 1,
        items: [
          { productoId: 1, cantidad: 2 },
          { productoId: 2, cantidad: 1 },
        ],
      });

    expect(respuesta.status).toBe(201);
    expect(respuesta.body).toMatchObject({
      id: 4,
      cooperativaId: 1,
      compradorId: 3,
      estado: 'recibido',
      total: 96500,
    });
    expect(respuesta.body.items).toEqual([
      { productoId: 1, nombreProducto: 'Poncho de llama tejido a mano', cantidad: 2, precioUnitario: 45000 },
      { productoId: 2, nombreProducto: 'Quinua orgánica 1 kg', cantidad: 1, precioUnitario: 6500 },
    ]);
    expect(typeof respuesta.body.creadoEn).toBe('string');
    expect(respuesta.body.actualizadoEn).toBe(respuesta.body.creadoEn);

    const datos = await repositorio.leer();
    expect(datos.pedidos).toHaveLength(4);
    expect(datos.productos.find((p) => p.id === 1)?.stock).toBe(3);
    expect(datos.productos.find((p) => p.id === 2)?.stock).toBe(19);
  });

  it('responde 409 por stock insuficiente y no crea pedido ni modifica stock', async () => {
    const { app, repositorio } = crearAppConSemilla();
    const cookieComprador = await iniciarSesionComo(app, 'martin@comprador.demo', 'demo-comprador-1');
    const antes = await repositorio.leer();

    const respuesta = await request(app)
      .post('/api/pedidos')
      .set('Cookie', cookieComprador)
      .send({ cooperativaId: 1, items: [{ productoId: 1, cantidad: 999 }] });

    expect(respuesta.status).toBe(409);
    expect(typeof respuesta.body.error).toBe('string');

    const despues = await repositorio.leer();
    expect(despues.pedidos).toEqual(antes.pedidos);
    expect(despues.productos).toEqual(antes.productos);
  });

  it('responde 409 cuando el stock es 0 y no modifica estado', async () => {
    const { app, repositorio } = crearAppConSemilla();
    const cookieComprador = await iniciarSesionComo(app, 'martin@comprador.demo', 'demo-comprador-1');
    const antes = await repositorio.leer();

    const respuesta = await request(app)
      .post('/api/pedidos')
      .set('Cookie', cookieComprador)
      .send({ cooperativaId: 1, items: [{ productoId: 3, cantidad: 1 }] });

    expect(respuesta.status).toBe(409);
    expect(typeof respuesta.body.error).toBe('string');

    const despues = await repositorio.leer();
    expect(despues.pedidos).toEqual(antes.pedidos);
    expect(despues.productos).toEqual(antes.productos);
  });

  it('confirma cuando la cantidad es exactamente igual al stock (límite)', async () => {
    const { app, repositorio } = crearAppConSemilla();
    const cookieComprador = await iniciarSesionComo(app, 'martin@comprador.demo', 'demo-comprador-1');

    const respuesta = await request(app)
      .post('/api/pedidos')
      .set('Cookie', cookieComprador)
      .send({ cooperativaId: 1, items: [{ productoId: 1, cantidad: 5 }] });

    expect(respuesta.status).toBe(201);
    expect(respuesta.body.estado).toBe('recibido');

    const datos = await repositorio.leer();
    expect(datos.productos.find((p) => p.id === 1)?.stock).toBe(0);
    expect(datos.pedidos).toHaveLength(4);
  });

  it('garantiza atomicidad multi-item: si un ítem falla por stock no descuenta ninguno ni crea pedido', async () => {
    const { app, repositorio } = crearAppConSemilla();
    const cookieComprador = await iniciarSesionComo(app, 'martin@comprador.demo', 'demo-comprador-1');
    const antes = await repositorio.leer();

    const respuesta = await request(app)
      .post('/api/pedidos')
      .set('Cookie', cookieComprador)
      .send({
        cooperativaId: 1,
        items: [
          { productoId: 2, cantidad: 2 }, // válido
          { productoId: 1, cantidad: 999 }, // excede stock
        ],
      });

    expect(respuesta.status).toBe(409);
    const despues = await repositorio.leer();
    expect(despues.pedidos).toEqual(antes.pedidos);
    expect(despues.productos).toEqual(antes.productos);
  });

  it('garantiza atomicidad multi-item: referencia inválida en segundo ítem no descuenta ni crea pedido', async () => {
    const { app, repositorio } = crearAppConSemilla();
    const cookieComprador = await iniciarSesionComo(app, 'martin@comprador.demo', 'demo-comprador-1');
    const antes = await repositorio.leer();

    const respuesta = await request(app)
      .post('/api/pedidos')
      .set('Cookie', cookieComprador)
      .send({
        cooperativaId: 1,
        items: [
          { productoId: 2, cantidad: 1 }, // válido
          { productoId: 999, cantidad: 1 }, // inexistente
        ],
      });

    expect(respuesta.status).toBe(400);
    const despues = await repositorio.leer();
    expect(despues.pedidos).toEqual(antes.pedidos);
    expect(despues.productos).toEqual(antes.productos);
  });

  it('responde 400 ante referencias inválidas o datos inválidos y no modifica estado', async () => {
    const { app, repositorio } = crearAppConSemilla();
    const cookieComprador = await iniciarSesionComo(app, 'martin@comprador.demo', 'demo-comprador-1');
    const antes = await repositorio.leer();

    const casos: Array<Record<string, unknown>> = [
      { cooperativaId: 1, items: [{ productoId: 999, cantidad: 1 }] }, // producto inexistente
      { cooperativaId: 999, items: [{ productoId: 1, cantidad: 1 }] }, // cooperativa inexistente
      { cooperativaId: 2, items: [{ productoId: 1, cantidad: 1 }] }, // producto de otra cooperativa
      { cooperativaId: 1, items: [{ productoId: 2, cantidad: 0 }] }, // cantidad inválida
      { cooperativaId: 1, items: [{ productoId: 2, cantidad: -1 }] },
      { cooperativaId: 1, items: [{ productoId: 2, cantidad: 1.5 }] },
      { cooperativaId: 1, items: [{ productoId: 2, cantidad: '1' }] },
      { cooperativaId: 1, items: [{ productoId: 2, cantidad: 1 }, { productoId: 2, cantidad: 1 }] }, // duplicado
      { cooperativaId: 1, items: [] },
      { cooperativaId: 0, items: [{ productoId: 2, cantidad: 1 }] },
      { cooperativaId: -1, items: [{ productoId: 2, cantidad: 1 }] },
      { cooperativaId: 1.2, items: [{ productoId: 2, cantidad: 1 }] },
      { cooperativaId: 1, items: [{ productoId: '2', cantidad: 1 }] },
      { cooperativaId: 1, items: [{ productoId: 0, cantidad: 1 }] },
      { cooperativaId: 1, items: [{ productoId: -1, cantidad: 1 }] },
      { cooperativaId: 1, items: [{ productoId: 1.5, cantidad: 1 }] },
      { cooperativaId: 1, items: [{ productoId: 2, cantidad: 1, extra: true }] }, // campo extra en item
      { items: [{ productoId: 2, cantidad: 1 }] },
      { cooperativaId: 1 },
      { cooperativaId: 1, items: [{ productoId: 2, cantidad: 1 }], extra: true },
    ];

    for (const cuerpo of casos) {
      const respuesta = await request(app).post('/api/pedidos').set('Cookie', cookieComprador).send(cuerpo);
      expect(respuesta.status).toBe(400);
      expect(typeof respuesta.body.error).toBe('string');
    }

    const despues = await repositorio.leer();
    expect(despues.pedidos).toEqual(antes.pedidos);
    expect(despues.productos).toEqual(antes.productos);
  });

  it('responde 401 sin sesión y 403 para rol cooperativa', async () => {
    const { app } = crearAppConSemilla();

    const sinSesion = await request(app)
      .post('/api/pedidos')
      .send({ cooperativaId: 1, items: [{ productoId: 1, cantidad: 1 }] });
    expect(sinSesion.status).toBe(401);

    const cookieCoop = await iniciarSesionComo(app, 'rosa@manosquebrada.demo', 'demo-cooperativa-1');
    const comoCoop = await request(app)
      .post('/api/pedidos')
      .set('Cookie', cookieCoop)
      .send({ cooperativaId: 1, items: [{ productoId: 1, cantidad: 1 }] });
    expect(comoCoop.status).toBe(403);
    expect(typeof comoCoop.body.error).toBe('string');
  });

  it('no permite confirmar productos inactivos (baja lógica)', async () => {
    const { app, repositorio } = crearAppConSemilla();
    const cookieCoop = await iniciarSesionComo(app, 'rosa@manosquebrada.demo', 'demo-cooperativa-1');
    const cookieComprador = await iniciarSesionComo(app, 'martin@comprador.demo', 'demo-comprador-1');

    const baja = await request(app).delete('/api/productos/2').set('Cookie', cookieCoop);
    expect(baja.status).toBe(200);

    const antes = await repositorio.leer();
    const respuesta = await request(app)
      .post('/api/pedidos')
      .set('Cookie', cookieComprador)
      .send({ cooperativaId: 1, items: [{ productoId: 2, cantidad: 1 }] });

    expect(respuesta.status).toBe(400);
    const despues = await repositorio.leer();
    expect(despues.pedidos).toEqual(antes.pedidos);
    expect(despues.productos).toEqual(antes.productos);
  });
});

describe('RF4 · Listado y cambio de estado del pedido', () => {
  let directorioTemporal = '';
  let rutaDatosPrueba = '';

  beforeEach(async () => {
    directorioTemporal = await mkdtemp(path.join(os.tmpdir(), 'feria-andina-rf4-'));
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
      app: crearApp({ repositorio, jwtSecreto: JWT_SECRETO_PRUEBA, entorno: 'test' }),
    };
  }

  it('GET /api/pedidos devuelve solo pedidos propios para cooperativa, [] si no tiene y pedidos propios para comprador', async () => {
    const { app } = crearAppConSemilla();
    const cookieCoop1 = await iniciarSesionComo(app, 'rosa@manosquebrada.demo', 'demo-cooperativa-1');
    const cookieCoop2 = await iniciarSesionComo(app, 'carmen@tejedoraspuna.demo', 'demo-cooperativa-2');
    const cookieComprador = await iniciarSesionComo(app, 'martin@comprador.demo', 'demo-comprador-1');

    const resCoop1 = await request(app).get('/api/pedidos').set('Cookie', cookieCoop1);
    expect(resCoop1.status).toBe(200);
    expect(resCoop1.body).toHaveLength(3);
    expect(resCoop1.body.every((p: { cooperativaId: number }) => p.cooperativaId === 1)).toBe(true);

    const resCoop2 = await request(app).get('/api/pedidos').set('Cookie', cookieCoop2);
    expect(resCoop2.status).toBe(200);
    expect(resCoop2.body).toEqual([]);

    const resComprador = await request(app).get('/api/pedidos').set('Cookie', cookieComprador);
    expect(resComprador.status).toBe(200);
    expect(resComprador.body).toHaveLength(3);
    expect(resComprador.body.every((p: { compradorId: number }) => p.compradorId === 3)).toBe(true);

    const sinSesion = await request(app).get('/api/pedidos');
    expect(sinSesion.status).toBe(401);
  });

  it('avanza estado en orden estricto recibido -> preparado -> entregado y registra nueva fecha y hora', async () => {
    const { app, repositorio } = crearAppConSemilla();
    const cookieCoop1 = await iniciarSesionComo(app, 'rosa@manosquebrada.demo', 'demo-cooperativa-1');
    const inicial = (await repositorio.leer()).pedidos.find((p) => p.id === 1);
    expect(inicial?.estado).toBe('recibido');

    const aPreparado = await request(app)
      .patch('/api/pedidos/1/estado')
      .set('Cookie', cookieCoop1)
      .send({ estado: 'preparado' });

    expect(aPreparado.status).toBe(200);
    expect(aPreparado.body.estado).toBe('preparado');
    expect(Number.isNaN(Date.parse(aPreparado.body.actualizadoEn))).toBe(false);
    expect(aPreparado.body.actualizadoEn).not.toBe(inicial?.actualizadoEn);

    const aEntregado = await request(app)
      .patch('/api/pedidos/1/estado')
      .set('Cookie', cookieCoop1)
      .send({ estado: 'entregado' });

    expect(aEntregado.status).toBe(200);
    expect(aEntregado.body.estado).toBe('entregado');
    expect(Date.parse(aEntregado.body.actualizadoEn)).toBeGreaterThanOrEqual(
      Date.parse(aPreparado.body.actualizadoEn),
    );
  });

  it('rechaza con 400 cualquier transición fuera de orden y no altera el pedido', async () => {
    const { app, repositorio } = crearAppConSemilla();
    const cookieCoop1 = await iniciarSesionComo(app, 'rosa@manosquebrada.demo', 'demo-cooperativa-1');
    const antes = await repositorio.leer();

    // Pedido 1 (recibido): no puede saltar a entregado ni repetir recibido
    const salto = await request(app)
      .patch('/api/pedidos/1/estado')
      .set('Cookie', cookieCoop1)
      .send({ estado: 'entregado' });
    expect(salto.status).toBe(400);
    expect(typeof salto.body.error).toBe('string');

    const repetido = await request(app)
      .patch('/api/pedidos/1/estado')
      .set('Cookie', cookieCoop1)
      .send({ estado: 'recibido' });
    expect(repetido.status).toBe(400);

    // Pedido 2 (preparado): no puede retroceder a recibido ni repetir preparado
    const retroceso = await request(app)
      .patch('/api/pedidos/2/estado')
      .set('Cookie', cookieCoop1)
      .send({ estado: 'recibido' });
    expect(retroceso.status).toBe(400);

    // Pedido 3 (entregado): no puede cambiar a ningún estado
    const desdeEntregado = await request(app)
      .patch('/api/pedidos/3/estado')
      .set('Cookie', cookieCoop1)
      .send({ estado: 'preparado' });
    expect(desdeEntregado.status).toBe(400);

    const despues = await repositorio.leer();
    expect(despues.pedidos).toEqual(antes.pedidos);
  });

  it('rechaza con 400 parámetros :id o cuerpos inválidos', async () => {
    const { app } = crearAppConSemilla();
    const cookieCoop1 = await iniciarSesionComo(app, 'rosa@manosquebrada.demo', 'demo-cooperativa-1');

    for (const idInvalido of ['abc', '0', '-1', '1.5']) {
      const res = await request(app)
        .patch(`/api/pedidos/${idInvalido}/estado`)
        .set('Cookie', cookieCoop1)
        .send({ estado: 'preparado' });
      expect(res.status).toBe(400);
      expect(typeof res.body.error).toBe('string');
    }

    const cuerposInvalidos: Array<Record<string, unknown>> = [
      {},
      { estado: 'cancelado' },
      { estado: 123 },
      { estado: 'preparado', extra: true },
    ];
    for (const cuerpo of cuerposInvalidos) {
      const res = await request(app)
        .patch('/api/pedidos/1/estado')
        .set('Cookie', cookieCoop1)
        .send(cuerpo);
      expect(res.status).toBe(400);
      expect(typeof res.body.error).toBe('string');
    }
  });

  it('responde 404 si el pedido no existe o pertenece a otra cooperativa (aislamiento)', async () => {
    const { app, repositorio } = crearAppConSemilla();
    const cookieCoop1 = await iniciarSesionComo(app, 'rosa@manosquebrada.demo', 'demo-cooperativa-1');
    const cookieCoop2 = await iniciarSesionComo(app, 'carmen@tejedoraspuna.demo', 'demo-cooperativa-2');
    const antes = await repositorio.leer();

    const inexistente = await request(app)
      .patch('/api/pedidos/999/estado')
      .set('Cookie', cookieCoop1)
      .send({ estado: 'preparado' });
    expect(inexistente.status).toBe(404);
    expect(inexistente.body).toEqual({ error: 'Pedido no encontrado' });

    const deOtraCooperativa = await request(app)
      .patch('/api/pedidos/1/estado')
      .set('Cookie', cookieCoop2)
      .send({ estado: 'preparado' });
    expect(deOtraCooperativa.status).toBe(404);
    expect(deOtraCooperativa.body).toEqual({ error: 'Pedido no encontrado' });

    const despues = await repositorio.leer();
    expect(despues.pedidos).toEqual(antes.pedidos);
  });

  it('responde 401 sin sesión y 403 si un comprador intenta cambiar el estado', async () => {
    const { app } = crearAppConSemilla();
    const cookieComprador = await iniciarSesionComo(app, 'martin@comprador.demo', 'demo-comprador-1');

    const sinSesion = await request(app)
      .patch('/api/pedidos/1/estado')
      .send({ estado: 'preparado' });
    expect(sinSesion.status).toBe(401);

    const comoComprador = await request(app)
      .patch('/api/pedidos/1/estado')
      .set('Cookie', cookieComprador)
      .send({ estado: 'preparado' });
    expect(comoComprador.status).toBe(403);
    expect(typeof comoComprador.body.error).toBe('string');
  });
});
