import { access, copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { BaseDatosFeria } from '../src/types/dominio.js';

const DIRECTORIO_DATA = path.dirname(fileURLToPath(import.meta.url));
export const RUTA_SEMILLA_POR_DEFECTO = path.join(DIRECTORIO_DATA, 'feria.seed.json');
export const RUTA_DATOS_POR_DEFECTO = path.join(DIRECTORIO_DATA, 'feria.json');

const BASE_VACIA: BaseDatosFeria = {
  cooperativas: [],
  usuarios: [],
  productos: [],
  pedidos: [],
};

/**
 * Valida en tiempo de ejecución que el contenido parseado tenga las colecciones esperadas.
 */
function validarEstructuraBaseDatos(contenido: unknown): BaseDatosFeria {
  if (typeof contenido !== 'object' || contenido === null) {
    throw new Error('El archivo de datos JSON no contiene un objeto válido');
  }

  const registro = contenido as Record<string, unknown>;
  const claves: Array<keyof BaseDatosFeria> = [
    'cooperativas',
    'usuarios',
    'productos',
    'pedidos',
  ];

  for (const clave of claves) {
    if (!Array.isArray(registro[clave])) {
      throw new Error(`El archivo de datos JSON debe incluir el arreglo "${clave}"`);
    }
  }

  return contenido as BaseDatosFeria;
}

/**
 * Capa de persistencia desacoplada basada en archivos JSON tipados.
 * Serializa las operaciones de escritura para evitar corrupción por concurrencia
 * y permite inyectar rutas temporales aisladas en pruebas de integración.
 */
export class RepositorioJson {
  private readonly rutaArchivo: string;
  private readonly rutaSemilla: string | null;
  private colaEscritura: Promise<void> = Promise.resolve();

  constructor(rutaArchivo: string, rutaSemilla: string | null = null) {
    this.rutaArchivo = path.resolve(rutaArchivo);
    this.rutaSemilla = rutaSemilla ? path.resolve(rutaSemilla) : null;
  }

  /**
   * Garantiza que el archivo JSON exista; si falta, lo inicializa desde la semilla o vacío.
   */
  async inicializar(): Promise<void> {
    await mkdir(path.dirname(this.rutaArchivo), { recursive: true });

    try {
      await access(this.rutaArchivo);
    } catch {
      if (this.rutaSemilla) {
        await copyFile(this.rutaSemilla, this.rutaArchivo);
      } else {
        await writeFile(
          this.rutaArchivo,
          `${JSON.stringify(BASE_VACIA, null, 2)}\n`,
          'utf-8',
        );
      }
    }
  }

  /**
   * Lee y devuelve una copia profunda tipada de toda la base JSON.
   */
  async leer(): Promise<BaseDatosFeria> {
    await this.inicializar();
    const texto = await readFile(this.rutaArchivo, 'utf-8');
    const datos = validarEstructuraBaseDatos(JSON.parse(texto) as unknown);
    return structuredClone(datos);
  }

  /**
   * Persiste una nueva instantánea completa en el archivo JSON de forma serializada.
   */
  async guardar(datos: BaseDatosFeria): Promise<void> {
    const validados = validarEstructuraBaseDatos(datos);
    const copia = structuredClone(validados);

    await this.encolar(async () => {
      await mkdir(path.dirname(this.rutaArchivo), { recursive: true });
      await writeFile(
        this.rutaArchivo,
        `${JSON.stringify(copia, null, 2)}\n`,
        'utf-8',
      );
    });
  }

  /**
   * Ejecuta lectura, transformación y escritura de forma atómica dentro de la cola.
   * Si la función de actualización lanza un error, el archivo JSON no se modifica.
   */
  async actualizar<TResultado>(
    operacion: (datos: BaseDatosFeria) => TResultado | Promise<TResultado>,
  ): Promise<TResultado> {
    let resultado!: TResultado;

    await this.encolar(async () => {
      const datos = await this.leer();
      resultado = await operacion(datos);
      const validados = validarEstructuraBaseDatos(datos);
      await writeFile(
        this.rutaArchivo,
        `${JSON.stringify(validados, null, 2)}\n`,
        'utf-8',
      );
    });

    return resultado;
  }

  /**
   * Restaura el archivo JSON a partir de la semilla configurada (o base vacía).
   */
  async reiniciar(): Promise<void> {
    await this.encolar(async () => {
      await mkdir(path.dirname(this.rutaArchivo), { recursive: true });
      if (this.rutaSemilla) {
        await copyFile(this.rutaSemilla, this.rutaArchivo);
      } else {
        await writeFile(
          this.rutaArchivo,
          `${JSON.stringify(BASE_VACIA, null, 2)}\n`,
          'utf-8',
        );
      }
    });
  }

  private encolar(tarea: () => Promise<void>): Promise<void> {
    const siguiente = this.colaEscritura.then(tarea, tarea);
    this.colaEscritura = siguiente.catch(() => undefined);
    return siguiente;
  }
}

/**
 * Crea una instancia del repositorio JSON lista para producción o tests.
 * Pasá `null` en `rutaSemilla` para inicializar una base vacía sin datos semilla.
 */
export function crearRepositorioJson(
  rutaArchivo: string = RUTA_DATOS_POR_DEFECTO,
  rutaSemilla: string | null = RUTA_SEMILLA_POR_DEFECTO,
): RepositorioJson {
  return new RepositorioJson(rutaArchivo, rutaSemilla);
}
