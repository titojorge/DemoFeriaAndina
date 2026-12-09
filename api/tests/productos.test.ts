import { mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import type { Express } from 'express';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { crearRepositorioJson, RUTA_SEMILLA_POR_DEFECTO } from '../data/repositorioJson.js';
import { crearApp } from '../src/app.js';

const JWT_SECRETO_PRUEBA = 'secreto-de-prueba-rf2';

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

describe('RF2 · ABM de productos con stock (persistencia JSON)', () => {
  let directorioTemporal = '';
  let rutaDatosPrueba = '';

  beforeEach(async () => {
    directorioTemporal = await mkdtemp(path.join(os.tmpdir(), 'feria-andina-productos-'));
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

  describe('GET /api/productos', () => {
    it('devuelve 200 con [] cuando no existen productos en el archivo JSON', async () => {
      const rutaVacia = path.join(directorioTemporal, 'vacia.json');
      const repositorioVacio = crearRepositorioJson(rutaVacia, null);
      const appVacia = crearApp({
        repositorio: repositorioVacio,
        jwtSecreto: JWT_SECRETO_PRUEBA,
        entorno: 'test',
      });

      const respuesta = await request(appVacia).get('/api/productos');

      expect(respuesta.status).toBe(200);
      expect(respuesta.body).toEqual([]);
    });

    it('devuelve los productos activos incluyendo stock 0 y filtra por cooperativaId', async () => {
      const { app } = crearAppConSemilla();

      const todos = await request(app).get('/api/productos');
      expect(todos.status).toBe(200);
      expect(todos.body).toHaveLength(4);
      expect(todos.body.some((p: { id: number; stock: number }) => p.id === 3 && p.stock === 0)).toBe(
        true,
      );

      const coop2 = await request(app).get('/api/productos?cooperativaId=2');
      expect(coop2.status).toBe(200);
      expect(coop2.body).toHaveLength(1);
      expect(coop2.body[0].cooperativaId).toBe(2);

      const coopInexistente = await request(app).get('/api/productos?cooperativaId=999');
      expect(coopInexistente.status).toBe(200);
      expect(coopInexistente.body).toEqual([]);
    });

    it('devuelve 400 con { error } cuando ?cooperativaId es inválido', async () => {
      const { app } = crearAppConSemilla();

      for (const valor of ['abc', '0', '-1', '1.5']) {
        const respuesta = await request(app).get(`/api/productos?cooperativaId=${valor}`);
        expect(respuesta.status).toBe(400);
        expect(typeof respuesta.body.error).toBe('string');
      }
    });
  });

  describe('POST /api/productos', () => {
    it('crea un producto con valores límite (precio 0, stock 0) y lo persiste en JSON', async () => {
      const { app, repositorio } = crearAppConSemilla();
      const cookieCoop1 = await iniciarSesionComo(
        app,
        'rosa@manosquebrada.demo',
        'demo-cooperativa-1',
      );

      const respuesta = await request(app)
        .post('/api/productos')
        .set('Cookie', cookieCoop1)
        .send({
          nombre: '  Muestra artesanal  ',
          categoria: '  artesania  ',
          precio: 0,
          stock: 0,
        });

      expect(respuesta.status).toBe(201);
      expect(respuesta.body).toEqual({
        id: 5,
        cooperativaId: 1,
        nombre: 'Muestra artesanal',
        categoria: 'artesania',
        precio: 0,
        stock: 0,
        activo: true,
      });

      const datos = await repositorio.leer();
      expect(datos.productos).toHaveLength(5);
      expect(datos.productos[4]).toEqual(respuesta.body);
    });

    it('rechaza con 401 sin sesión y con 403 si el rol es comprador', async () => {
      const { app } = crearAppConSemilla();
      const payload = {
        nombre: 'Queso de cabra',
        categoria: 'alimentos',
        precio: 4200,
        stock: 10,
      };

      const sinSesion = await request(app).post('/api/productos').send(payload);
      expect(sinSesion.status).toBe(401);
      expect(typeof sinSesion.body.error).toBe('string');

      const cookieComprador = await iniciarSesionComo(
        app,
        'martin@comprador.demo',
        'demo-comprador-1',
      );
      const comprador = await request(app)
        .post('/api/productos')
        .set('Cookie', cookieComprador)
        .send(payload);
      expect(comprador.status).toBe(403);
      expect(typeof comprador.body.error).toBe('string');
    });

    it('rechaza con 400 datos inválidos o intento de suplantar cooperativaId sin alterar JSON', async () => {
      const { app, repositorio } = crearAppConSemilla();
      const cookieCoop1 = await iniciarSesionComo(
        app,
        'rosa@manosquebrada.demo',
        'demo-cooperativa-1',
      );

      const inyeccion = await request(app)
        .post('/api/productos')
        .set('Cookie', cookieCoop1)
        .send({
          nombre: 'Tejido ajeno',
          categoria: 'textil',
          precio: 1000,
          stock: 3,
          cooperativaId: 2,
        });
      expect(inyeccion.status).toBe(400);
      expect(typeof inyeccion.body.error).toBe('string');

      const stockNegativo = await request(app)
        .post('/api/productos')
        .set('Cookie', cookieCoop1)
        .send({
          nombre: 'Tejido',
          categoria: 'textil',
          precio: 1000,
          stock: -1,
        });
      expect(stockNegativo.status).toBe(400);

      const datos = await repositorio.leer();
      expect(datos.productos).toHaveLength(4);
    });

    it('serializa altas concurrentes en el archivo JSON asignando IDs únicos', async () => {
      const { app, repositorio } = crearAppConSemilla();
      const cookieCoop1 = await iniciarSesionComo(
        app,
        'rosa@manosquebrada.demo',
        'demo-cooperativa-1',
      );

      const respuestas = await Promise.all([
        request(app)
          .post('/api/productos')
          .set('Cookie', cookieCoop1)
          .send({ nombre: 'Prod A', categoria: 'textil', precio: 100, stock: 1 }),
        request(app)
          .post('/api/productos')
          .set('Cookie', cookieCoop1)
          .send({ nombre: 'Prod B', categoria: 'textil', precio: 200, stock: 2 }),
        request(app)
          .post('/api/productos')
          .set('Cookie', cookieCoop1)
          .send({ nombre: 'Prod C', categoria: 'textil', precio: 300, stock: 3 }),
      ]);

      for (const r of respuestas) {
        expect(r.status).toBe(201);
      }

      const ids = respuestas.map((r) => r.body.id as number).sort((a, b) => a - b);
      expect(ids).toEqual([5, 6, 7]);

      const datos = await repositorio.leer();
      expect(datos.productos).toHaveLength(7);
    });
  });

  describe('PUT /api/productos/:id', () => {
    it('actualiza un producto propio incluyendo stock en 0', async () => {
      const { app, repositorio } = crearAppConSemilla();
      const cookieCoop1 = await iniciarSesionComo(
        app,
        'rosa@manosquebrada.demo',
        'demo-cooperativa-1',
      );

      const respuesta = await request(app)
        .put('/api/productos/1')
        .set('Cookie', cookieCoop1)
        .send({
          nombre: 'Poncho de llama edición feria',
          categoria: 'textil',
          precio: 48000,
          stock: 0,
        });

      expect(respuesta.status).toBe(200);
      expect(respuesta.body).toEqual({
        id: 1,
        cooperativaId: 1,
        nombre: 'Poncho de llama edición feria',
        categoria: 'textil',
        precio: 48000,
        stock: 0,
        activo: true,
      });

      const datos = await repositorio.leer();
      expect(datos.productos.find((p) => p.id === 1)).toEqual(respuesta.body);
    });

    it('responde 404 si el producto es de otra cooperativa o no existe y no modifica el JSON', async () => {
      const { app, repositorio } = crearAppConSemilla();
      const cookieCoop2 = await iniciarSesionComo(
        app,
        'carmen@tejedoraspuna.demo',
        'demo-cooperativa-2',
      );

      const ajeno = await request(app)
        .put('/api/productos/1')
        .set('Cookie', cookieCoop2)
        .send({
          nombre: 'Intento ajeno',
          categoria: 'textil',
          precio: 1,
          stock: 1,
        });
      expect(ajeno.status).toBe(404);
      expect(ajeno.body).toEqual({ error: 'Producto no encontrado' });

      const inexistente = await request(app)
        .put('/api/productos/9999')
        .set('Cookie', cookieCoop2)
        .send({
          nombre: 'No existe',
          categoria: 'textil',
          precio: 1,
          stock: 1,
        });
      expect(inexistente.status).toBe(404);

      const datos = await repositorio.leer();
      expect(datos.productos.find((p) => p.id === 1)?.nombre).toBe('Poncho de llama tejido a mano');
    });

    it('rechaza con 400 parámetros :id inválidos y con 403 al rol comprador', async () => {
      const { app } = crearAppConSemilla();
      const cookieCoop1 = await iniciarSesionComo(
        app,
        'rosa@manosquebrada.demo',
        'demo-cooperativa-1',
      );
      const cookieComprador = await iniciarSesionComo(
        app,
        'martin@comprador.demo',
        'demo-comprador-1',
      );

      const idInvalido = await request(app)
        .put('/api/productos/0')
        .set('Cookie', cookieCoop1)
        .send({ nombre: 'X', categoria: 'textil', precio: 10, stock: 1 });
      expect(idInvalido.status).toBe(400);

      const comprador = await request(app)
        .put('/api/productos/1')
        .set('Cookie', cookieComprador)
        .send({ nombre: 'X', categoria: 'textil', precio: 10, stock: 1 });
      expect(comprador.status).toBe(403);
    });
  });

  describe('DELETE /api/productos/:id', () => {
    it('realiza baja lógica (activo=false), oculta del catálogo y conserva pedidos históricos', async () => {
      const { app, repositorio } = crearAppConSemilla();
      const cookieCoop1 = await iniciarSesionComo(
        app,
        'rosa@manosquebrada.demo',
        'demo-cooperativa-1',
      );

      const baja = await request(app)
        .delete('/api/productos/1')
        .set('Cookie', cookieCoop1);

      expect(baja.status).toBe(200);
      expect(baja.body).toMatchObject({ id: 1, cooperativaId: 1, activo: false });

      const catalogo = await request(app).get('/api/productos');
      expect(catalogo.status).toBe(200);
      expect(catalogo.body.some((p: { id: number }) => p.id === 1)).toBe(false);

      // Reintentar baja o edición sobre producto ya inactivo responde 404.
      const segundaBaja = await request(app)
        .delete('/api/productos/1')
        .set('Cookie', cookieCoop1);
      expect(segundaBaja.status).toBe(404);

      const editarInactivo = await request(app)
        .put('/api/productos/1')
        .set('Cookie', cookieCoop1)
        .send({ nombre: 'Reabrir', categoria: 'textil', precio: 10, stock: 1 });
      expect(editarInactivo.status).toBe(404);

      // Los pedidos históricos siguen intactos en el JSON.
      const datos = await repositorio.leer();
      expect(datos.pedidos).toHaveLength(3);
    });

    it('responde 404 si otra cooperativa intenta dar de baja el producto', async () => {
      const { app, repositorio } = crearAppConSemilla();
      const cookieCoop2 = await iniciarSesionComo(
        app,
        'carmen@tejedoraspuna.demo',
        'demo-cooperativa-2',
      );

      const ajeno = await request(app)
        .delete('/api/productos/2')
        .set('Cookie', cookieCoop2);

      expect(ajeno.status).toBe(404);
      expect(ajeno.body).toEqual({ error: 'Producto no encontrado' });

      const datos = await repositorio.leer();
      expect(datos.productos.find((p) => p.id === 2)?.activo).toBe(true);
    });

    it('responde 401 sin sesión, 403 con comprador y 400 con :id inválido', async () => {
      const { app } = crearAppConSemilla();
      const cookieCoop1 = await iniciarSesionComo(
        app,
        'rosa@manosquebrada.demo',
        'demo-cooperativa-1',
      );
      const cookieComprador = await iniciarSesionComo(
        app,
        'martin@comprador.demo',
        'demo-comprador-1',
      );

      expect((await request(app).delete('/api/productos/1')).status).toBe(401);
      expect((await request(app).delete('/api/productos/1').set('Cookie', cookieComprador)).status).toBe(403);
      expect((await request(app).delete('/api/productos/abc').set('Cookie', cookieCoop1)).status).toBe(400);
    });
  });
});
