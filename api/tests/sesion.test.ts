import { mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { crearRepositorioJson, RUTA_SEMILLA_POR_DEFECTO } from '../data/repositorioJson.js';
import { crearApp } from '../src/app.js';

const JWT_SECRETO_PRUEBA = 'secreto-de-prueba-rf1';

function extraerCookieSetCookie(cabecera: string[] | string | undefined, nombre: string): string | undefined {
  const cabeceras = Array.isArray(cabecera) ? cabecera : cabecera ? [cabecera] : [];
  const linea = cabeceras.find((item) => item.startsWith(`${nombre}=`));
  if (!linea) return undefined;
  return linea.split(';')[0];
}

function obtenerLineaSetCookie(cabecera: string[] | string | undefined, nombre: string): string | undefined {
  const cabeceras = Array.isArray(cabecera) ? cabecera : cabecera ? [cabecera] : [];
  return cabeceras.find((item) => item.startsWith(`${nombre}=`));
}

describe('RF1 · Sesión (login simple por roles)', () => {
  let directorioTemporal = '';
  let rutaDatosPrueba = '';

  beforeEach(async () => {
    directorioTemporal = await mkdtemp(path.join(os.tmpdir(), 'feria-andina-sesion-'));
    rutaDatosPrueba = path.join(directorioTemporal, 'feria.json');
    const repositorio = crearRepositorioJson(rutaDatosPrueba, RUTA_SEMILLA_POR_DEFECTO);
    await repositorio.inicializar();
  });

  afterEach(async () => {
    if (directorioTemporal) {
      await rm(directorioTemporal, { recursive: true, force: true });
    }
  });

  function crearAppPrueba() {
    const repositorio = crearRepositorioJson(rutaDatosPrueba, RUTA_SEMILLA_POR_DEFECTO);
    return crearApp({
      repositorio,
      jwtSecreto: JWT_SECRETO_PRUEBA,
      entorno: 'test',
      origenCors: 'http://localhost:5173',
    });
  }

  it('POST /api/sesion/iniciar devuelve 200, usuario público y cookie httpOnly para cooperativa', async () => {
    const app = crearAppPrueba();

    const respuesta = await request(app)
      .post('/api/sesion/iniciar')
      .send({ email: 'rosa@manosquebrada.demo', clave: 'demo-cooperativa-1' });

    expect(respuesta.status).toBe(200);
    expect(respuesta.body).toEqual({
      usuario: {
        id: 1,
        nombre: 'Rosa Vilte',
        email: 'rosa@manosquebrada.demo',
        rol: 'cooperativa',
        cooperativaId: 1,
      },
    });
    expect(respuesta.body.usuario).not.toHaveProperty('clave');

    const setCookie = respuesta.headers['set-cookie'];
    const cookieSesion = extraerCookieSetCookie(setCookie, 'sesion');
    expect(cookieSesion).toBeDefined();
    const linea = obtenerLineaSetCookie(setCookie, 'sesion');
    expect(linea).toContain('HttpOnly');
    expect(linea).toContain('SameSite=Lax');
    expect(linea).toContain('Path=/');
  });

  it('POST /api/sesion/iniciar devuelve 200 y usuario público para comprador (sin cooperativaId)', async () => {
    const app = crearAppPrueba();

    const respuesta = await request(app)
      .post('/api/sesion/iniciar')
      .send({ email: 'martin@comprador.demo', clave: 'demo-comprador-1' });

    expect(respuesta.status).toBe(200);
    expect(respuesta.body).toEqual({
      usuario: {
        id: 3,
        nombre: 'Martín Quispe',
        email: 'martin@comprador.demo',
        rol: 'comprador',
      },
    });
    expect(respuesta.body.usuario).not.toHaveProperty('cooperativaId');
  });

  it('POST /api/sesion/iniciar normaliza email (trim + lowercase) y permite login', async () => {
    const app = crearAppPrueba();

    const respuesta = await request(app)
      .post('/api/sesion/iniciar')
      .send({ email: '  ROSA@MANOSQUEBRADA.DEMO  ', clave: 'demo-cooperativa-1' });

    expect(respuesta.status).toBe(200);
    expect(respuesta.body).toEqual({
      usuario: {
        id: 1,
        nombre: 'Rosa Vilte',
        email: 'rosa@manosquebrada.demo',
        rol: 'cooperativa',
        cooperativaId: 1,
      },
    });
  });

  it('POST /api/sesion/iniciar responde 400 genérico cuando falta clave', async () => {
    const app = crearAppPrueba();

    const respuesta = await request(app).post('/api/sesion/iniciar').send({ email: 'rosa@manosquebrada.demo' });

    expect(respuesta.status).toBe(400);
    expect(respuesta.body).toEqual({ error: 'Credenciales inválidas' });
  });

  it('POST /api/sesion/iniciar responde 400 genérico cuando falta email', async () => {
    const app = crearAppPrueba();

    const respuesta = await request(app).post('/api/sesion/iniciar').send({ clave: 'demo-cooperativa-1' });

    expect(respuesta.status).toBe(400);
    expect(respuesta.body).toEqual({ error: 'Credenciales inválidas' });
  });

  it('POST /api/sesion/iniciar responde 400 genérico cuando el body está vacío', async () => {
    const app = crearAppPrueba();

    const respuesta = await request(app).post('/api/sesion/iniciar').send({});

    expect(respuesta.status).toBe(400);
    expect(respuesta.body).toEqual({ error: 'Credenciales inválidas' });
  });

  it('POST /api/sesion/iniciar responde 400 genérico cuando no se envía body', async () => {
    const app = crearAppPrueba();

    const respuesta = await request(app).post('/api/sesion/iniciar');

    expect(respuesta.status).toBe(400);
    expect(respuesta.body).toEqual({ error: 'Credenciales inválidas' });
  });

  it('POST /api/sesion/iniciar responde 400 genérico cuando el body no es un objeto plano', async () => {
    const app = crearAppPrueba();

    const respuestas = await Promise.all([
      request(app).post('/api/sesion/iniciar').send([]),
      request(app).post('/api/sesion/iniciar').send('texto'),
      request(app).post('/api/sesion/iniciar').set('Content-Type', 'application/json').send('null'),
    ]);

    for (const respuesta of respuestas) {
      expect(respuesta.status).toBe(400);
      expect(respuesta.body).toEqual({ error: 'Credenciales inválidas' });
    }
  });

  it('POST /api/sesion/iniciar responde 400 genérico cuando email o clave no son string', async () => {
    const app = crearAppPrueba();

    const casos = [
      { email: 123, clave: 'demo-cooperativa-1' },
      { email: 'rosa@manosquebrada.demo', clave: 123 },
      { email: null, clave: 'demo-cooperativa-1' },
      { email: 'rosa@manosquebrada.demo', clave: null },
      { email: {}, clave: 'demo-cooperativa-1' },
      { email: 'rosa@manosquebrada.demo', clave: {} },
    ];

    for (const cuerpo of casos) {
      const respuesta = await request(app).post('/api/sesion/iniciar').send(cuerpo);
      expect(respuesta.status).toBe(400);
      expect(respuesta.body).toEqual({ error: 'Credenciales inválidas' });
    }
  });

  it('POST /api/sesion/iniciar responde 400 genérico cuando el email es inválido', async () => {
    const app = crearAppPrueba();

    const respuesta = await request(app)
      .post('/api/sesion/iniciar')
      .send({ email: 'no-es-email', clave: 'demo-cooperativa-1' });

    expect(respuesta.status).toBe(400);
    expect(respuesta.body).toEqual({ error: 'Credenciales inválidas' });
  });

  it('POST /api/sesion/iniciar responde 400 genérico cuando la clave es vacía', async () => {
    const app = crearAppPrueba();

    const respuesta = await request(app)
      .post('/api/sesion/iniciar')
      .send({ email: 'rosa@manosquebrada.demo', clave: '   ' });

    expect(respuesta.status).toBe(400);
    expect(respuesta.body).toEqual({ error: 'Credenciales inválidas' });
  });

  it('POST /api/sesion/iniciar responde 400 genérico cuando hay propiedades extra', async () => {
    const app = crearAppPrueba();

    const respuesta = await request(app)
      .post('/api/sesion/iniciar')
      .send({ email: 'rosa@manosquebrada.demo', clave: 'demo-cooperativa-1', rol: 'cooperativa' });

    expect(respuesta.status).toBe(400);
    expect(respuesta.body).toEqual({ error: 'Credenciales inválidas' });
  });

  it('POST /api/sesion/iniciar responde 400 genérico cuando las credenciales no coinciden (no da pistas)', async () => {
    const app = crearAppPrueba();

    const respuesta = await request(app)
      .post('/api/sesion/iniciar')
      .send({ email: 'rosa@manosquebrada.demo', clave: 'clave-incorrecta' });

    expect(respuesta.status).toBe(400);
    expect(respuesta.body).toEqual({ error: 'Credenciales inválidas' });
  });

  it('POST /api/sesion/iniciar responde 400 genérico cuando el usuario no existe (mismo mensaje)', async () => {
    const app = crearAppPrueba();

    const respuesta = await request(app)
      .post('/api/sesion/iniciar')
      .send({ email: 'noexiste@demo.test', clave: 'cualquier-clave' });

    expect(respuesta.status).toBe(400);
    expect(respuesta.body).toEqual({ error: 'Credenciales inválidas' });
  });

  it('POST /api/sesion/iniciar responde 400 genérico cuando el JSON es malformado', async () => {
    const app = crearAppPrueba();

    const respuesta = await request(app)
      .post('/api/sesion/iniciar')
      .set('Content-Type', 'application/json')
      .send('{"email":');

    expect(respuesta.status).toBe(400);
    expect(respuesta.body).toEqual({ error: 'Credenciales inválidas' });
  });

  it('GET /api/sesion/actual devuelve 200 con el usuario cuando la cookie de sesión es válida', async () => {
    const app = crearAppPrueba();

    const login = await request(app)
      .post('/api/sesion/iniciar')
      .send({ email: 'rosa@manosquebrada.demo', clave: 'demo-cooperativa-1' });
    const cookie = extraerCookieSetCookie(login.headers['set-cookie'], 'sesion');
    expect(cookie).toBeDefined();

    const respuesta = await request(app).get('/api/sesion/actual').set('Cookie', cookie as string);

    expect(respuesta.status).toBe(200);
    expect(respuesta.body).toEqual({
      usuario: {
        id: 1,
        nombre: 'Rosa Vilte',
        email: 'rosa@manosquebrada.demo',
        rol: 'cooperativa',
        cooperativaId: 1,
      },
    });
  });

  it('GET /api/sesion/actual responde 401 cuando no hay sesión', async () => {
    const app = crearAppPrueba();

    const respuesta = await request(app).get('/api/sesion/actual');

    expect(respuesta.status).toBe(401);
    expect(respuesta.body).toEqual({ error: 'No autenticado' });
  });

  it('GET /api/sesion/actual responde 401 cuando el token es inválido', async () => {
    const app = crearAppPrueba();

    const respuesta = await request(app).get('/api/sesion/actual').set('Cookie', 'sesion=token-invalido');

    expect(respuesta.status).toBe(401);
    expect(respuesta.body).toEqual({ error: 'No autenticado' });
  });

  it('GET /api/sesion/actual responde 401 cuando el token está firmado con otro secreto', async () => {
    const app = crearAppPrueba();
    const token = jwt.sign({ id: 1, rol: 'cooperativa', cooperativaId: 1 }, 'otro-secreto', { expiresIn: '1h' });

    const respuesta = await request(app).get('/api/sesion/actual').set('Cookie', `sesion=${token}`);

    expect(respuesta.status).toBe(401);
    expect(respuesta.body).toEqual({ error: 'No autenticado' });
  });

  it('GET /api/sesion/actual responde 401 cuando el token está expirado', async () => {
    const app = crearAppPrueba();
    const token = jwt.sign({ id: 1, rol: 'cooperativa', cooperativaId: 1 }, JWT_SECRETO_PRUEBA, { expiresIn: -10 });

    const respuesta = await request(app).get('/api/sesion/actual').set('Cookie', `sesion=${token}`);

    expect(respuesta.status).toBe(401);
    expect(respuesta.body).toEqual({ error: 'No autenticado' });
  });

  it('GET /api/sesion/actual responde 401 cuando el payload del token es inválido o manipulado', async () => {
    const app = crearAppPrueba();
    const tokensInvalidos = [
      jwt.sign({ rol: 'cooperativa', cooperativaId: 1 }, JWT_SECRETO_PRUEBA, { expiresIn: '1h' }), // sin id
      jwt.sign({ id: 1, rol: 'admin' }, JWT_SECRETO_PRUEBA, { expiresIn: '1h' }), // rol inválido
      jwt.sign({ id: 1, rol: 'cooperativa' }, JWT_SECRETO_PRUEBA, { expiresIn: '1h' }), // cooperativa sin cooperativaId
      jwt.sign({ id: 1, rol: 'comprador', cooperativaId: 1 }, JWT_SECRETO_PRUEBA, { expiresIn: '1h' }), // comprador con cooperativaId
      jwt.sign({ id: 0, rol: 'comprador' }, JWT_SECRETO_PRUEBA, { expiresIn: '1h' }), // id inválido
    ];

    for (const token of tokensInvalidos) {
      const respuesta = await request(app).get('/api/sesion/actual').set('Cookie', `sesion=${token}`);
      expect(respuesta.status).toBe(401);
      expect(respuesta.body).toEqual({ error: 'No autenticado' });
    }
  });

  it('GET /api/sesion/actual responde 401 cuando el token es válido pero el usuario no existe', async () => {
    const app = crearAppPrueba();
    const token = jwt.sign({ id: 999, rol: 'comprador' }, JWT_SECRETO_PRUEBA, { expiresIn: '1h' });

    const respuesta = await request(app).get('/api/sesion/actual').set('Cookie', `sesion=${token}`);

    expect(respuesta.status).toBe(401);
    expect(respuesta.body).toEqual({ error: 'No autenticado' });
  });

  it('GET /api/sesion/actual responde 401 cuando el token es válido pero inconsistente con el registro', async () => {
    const app = crearAppPrueba();
    const tokensInconsistentes = [
      jwt.sign({ id: 1, rol: 'comprador' }, JWT_SECRETO_PRUEBA, { expiresIn: '1h' }), // rosa es cooperativa
      jwt.sign({ id: 1, rol: 'cooperativa', cooperativaId: 2 }, JWT_SECRETO_PRUEBA, { expiresIn: '1h' }), // cooperativaId incorrecta
    ];

    for (const token of tokensInconsistentes) {
      const respuesta = await request(app).get('/api/sesion/actual').set('Cookie', `sesion=${token}`);
      expect(respuesta.status).toBe(401);
      expect(respuesta.body).toEqual({ error: 'No autenticado' });
    }
  });

  it('POST /api/sesion/cerrar limpia la cookie y responde 200 idempotente', async () => {
    const app = crearAppPrueba();

    const login = await request(app)
      .post('/api/sesion/iniciar')
      .send({ email: 'martin@comprador.demo', clave: 'demo-comprador-1' });
    const cookie = extraerCookieSetCookie(login.headers['set-cookie'], 'sesion');

    const respuesta = await request(app).post('/api/sesion/cerrar').set('Cookie', cookie as string);

    expect(respuesta.status).toBe(200);
    expect(respuesta.body).toEqual({ sesionCerrada: true });
    const linea = obtenerLineaSetCookie(respuesta.headers['set-cookie'], 'sesion');
    expect(linea).toBeDefined();
    expect(linea).toMatch(/sesion=;|Max-Age=0|Expires=/);
  });

  it('POST /api/sesion/cerrar responde 200 aunque no haya sesión (idempotente)', async () => {
    const app = crearAppPrueba();

    const respuesta = await request(app).post('/api/sesion/cerrar');

    expect(respuesta.status).toBe(200);
    expect(respuesta.body).toEqual({ sesionCerrada: true });
  });

  it('POST /api/sesion/cerrar responde 200 aunque el token sea inválido o expirado (idempotente)', async () => {
    const app = crearAppPrueba();
    const tokenExpirado = jwt.sign({ id: 1, rol: 'cooperativa', cooperativaId: 1 }, JWT_SECRETO_PRUEBA, { expiresIn: -10 });

    const respuestas = await Promise.all([
      request(app).post('/api/sesion/cerrar').set('Cookie', 'sesion=token-invalido'),
      request(app).post('/api/sesion/cerrar').set('Cookie', `sesion=${tokenExpirado}`),
    ]);

    for (const respuesta of respuestas) {
      expect(respuesta.status).toBe(200);
      expect(respuesta.body).toEqual({ sesionCerrada: true });
    }
  });
});
