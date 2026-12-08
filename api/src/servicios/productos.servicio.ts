import {
  actualizarProductoEnDatos,
  crearProductoEnDatos,
  darDeBajaProductoEnDatos,
  listarProductosActivos,
} from '../../data/productos.datos.js';
import type { RepositorioJson } from '../../data/repositorioJson.js';
import { ErrorHttp } from '../middlewares/manejadorErrores.js';
import type { Producto, ProductoEntrada } from '../types/dominio.js';

const MENSAJE_PRODUCTO_NO_ENCONTRADO = 'Producto no encontrado';

/**
 * Devuelve el catálogo de productos activos (opcionalmente filtrado por cooperativa).
 */
export async function listarCatalogoProductos(
  repositorio: RepositorioJson,
  cooperativaId?: number,
): Promise<Producto[]> {
  return listarProductosActivos(repositorio, cooperativaId);
}

/**
 * Crea un producto asociado a la cooperativa autenticada.
 */
export async function crearProducto(
  repositorio: RepositorioJson,
  cooperativaId: number,
  entrada: ProductoEntrada,
): Promise<Producto> {
  return crearProductoEnDatos(repositorio, cooperativaId, entrada);
}

/**
 * Actualiza un producto propio de la cooperativa; responde 404 si no existe o pertenece a otra.
 */
export async function actualizarProducto(
  repositorio: RepositorioJson,
  id: number,
  cooperativaId: number,
  entrada: ProductoEntrada,
): Promise<Producto> {
  const actualizado = await actualizarProductoEnDatos(repositorio, id, cooperativaId, entrada);
  if (!actualizado) {
    throw new ErrorHttp(404, MENSAJE_PRODUCTO_NO_ENCONTRADO);
  }
  return actualizado;
}

/**
 * Da de baja lógica un producto propio de la cooperativa; responde 404 si no existe o pertenece a otra.
 */
export async function darDeBajaProducto(
  repositorio: RepositorioJson,
  id: number,
  cooperativaId: number,
): Promise<Producto> {
  const dadoDeBaja = await darDeBajaProductoEnDatos(repositorio, id, cooperativaId);
  if (!dadoDeBaja) {
    throw new ErrorHttp(404, MENSAJE_PRODUCTO_NO_ENCONTRADO);
  }
  return dadoDeBaja;
}
