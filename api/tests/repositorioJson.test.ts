import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  crearRepositorioJson,
  RUTA_SEMILLA_POR_DEFECTO,
} from '../data/repositorioJson.js';

describe('RepositorioJson · persistencia en api/data/', () => {
  let directorioTemporal = '';

  beforeEach(async () => {
    directorioTemporal = await mkdtemp(path.join(os.tmpdir(), 'feria-andina-test-'));
  });

  afterEach(async () => {
    if (directorioTemporal) {
      await rm(directorioTemporal, { recursive: true, force: true });
    }
  });

  it('inicializa desde la semilla por defecto con cooperativas, productos y pedidos en los 3 estados', async () => {
    const rutaArchivo = path.join(directorioTemporal, 'feria.json');
    const repo = crearRepositorioJson(rutaArchivo, RUTA_SEMILLA_POR_DEFECTO);

    const datos = await repo.leer();

    expect(datos.cooperativas.length).toBeGreaterThanOrEqual(2);
    expect(datos.productos.length).toBeGreaterThanOrEqual(3);
    const estados = datos.pedidos.map((p) => p.estado);
    expect(estados).toContain('recibido');
    expect(estados).toContain('preparado');
    expect(estados).toContain('entregado');
  });

  it('inicializa una base vacía cuando no se especifica archivo semilla', async () => {
    const rutaArchivo = path.join(directorioTemporal, 'vacia.json');
    const repo = crearRepositorioJson(rutaArchivo, null);

    const datos = await repo.leer();

    expect(datos).toEqual({
      cooperativas: [],
      usuarios: [],
      productos: [],
      pedidos: [],
    });
  });

  it('devuelve copias profundas para evitar mutaciones accidentales sin guardar', async () => {
    const rutaArchivo = path.join(directorioTemporal, 'inmutable.json');
    const repo = crearRepositorioJson(rutaArchivo, RUTA_SEMILLA_POR_DEFECTO);

    const lectura1 = await repo.leer();
    lectura1.productos[0].stock = 9999;

    const lectura2 = await repo.leer();
    expect(lectura2.productos[0].stock).not.toBe(9999);
  });

  it('no altera el archivo JSON si falla una operación dentro de actualizar()', async () => {
    const rutaArchivo = path.join(directorioTemporal, 'atomico.json');
    const repo = crearRepositorioJson(rutaArchivo, RUTA_SEMILLA_POR_DEFECTO);
    const stockOriginal = (await repo.leer()).productos[0].stock;

    await expect(
      repo.actualizar((datos) => {
        datos.productos[0].stock = 0;
        throw new Error('Stock insuficiente simulado');
      }),
    ).rejects.toThrow('Stock insuficiente simulado');

    const despues = await repo.leer();
    expect(despues.productos[0].stock).toBe(stockOriginal);
  });

  it('serializa escrituras concurrentes sin perder cambios ni corromper el JSON', async () => {
    const rutaArchivo = path.join(directorioTemporal, 'concurrencia.json');
    const repo = crearRepositorioJson(rutaArchivo, null);

    await Promise.all([
      repo.actualizar((datos) => {
        datos.cooperativas.push({ id: 1, nombre: 'Coop 1', localidad: 'Tilcara' });
      }),
      repo.actualizar((datos) => {
        datos.cooperativas.push({ id: 2, nombre: 'Coop 2', localidad: 'Humahuaca' });
      }),
      repo.actualizar((datos) => {
        datos.cooperativas.push({ id: 3, nombre: 'Coop 3', localidad: 'Purmamarca' });
      }),
    ]);

    const datos = await repo.leer();
    expect(datos.cooperativas).toHaveLength(3);
  });

  it('lanza error claro si el archivo JSON tiene estructura inválida', async () => {
    const rutaArchivo = path.join(directorioTemporal, 'corrupto.json');
    await writeFile(rutaArchivo, JSON.stringify({ cooperativas: [] }), 'utf-8');
    const repo = crearRepositorioJson(rutaArchivo, null);

    await expect(repo.leer()).rejects.toThrow('debe incluir el arreglo "usuarios"');
  });
});
