import type { Producto, ProductoEntrada } from '../src/types/dominio.js';
import type { RepositorioJson } from './repositorioJson.js';

/**
 * Devuelve una copia pública del producto con únicamente los campos del contrato.
 */
function aProductoContrato(producto: Producto): Producto {
  return {
    id: producto.id,
    cooperativaId: producto.cooperativaId,
    nombre: producto.nombre,
    categoria: producto.categoria,
    precio: producto.precio,
    stock: producto.stock,
    activo: producto.activo,
  };
}

/**
 * Lista los productos activos persistidos en el JSON, con filtro opcional por cooperativa.
 */
export async function listarProductosActivos(
  repositorio: RepositorioJson,
  cooperativaId?: number,
): Promise<Producto[]> {
  const datos = await repositorio.leer();

  return datos.productos
    .filter((producto) => {
      if (!producto.activo) {
        return false;
      }
      if (typeof cooperativaId === 'number') {
        return producto.cooperativaId === cooperativaId;
      }
      return true;
    })
    .map(aProductoContrato);
}

/**
 * Crea y persiste un nuevo producto activo asociado a una cooperativa.
 */
export async function crearProductoEnDatos(
  repositorio: RepositorioJson,
  cooperativaId: number,
  entrada: ProductoEntrada,
): Promise<Producto> {
  return repositorio.actualizar((datos) => {
    const maximoId = datos.productos.reduce(
      (mayor, producto) => (producto.id > mayor ? producto.id : mayor),
      0,
    );

    const nuevoProducto: Producto = {
      id: maximoId + 1,
      cooperativaId,
      nombre: entrada.nombre,
      categoria: entrada.categoria,
      precio: entrada.precio,
      stock: entrada.stock,
      activo: true,
    };

    datos.productos.push(nuevoProducto);
    return aProductoContrato(nuevoProducto);
  });
}

/**
 * Actualiza un producto activo únicamente si pertenece a la cooperativa indicada.
 * Devuelve null si el producto no existe, está inactivo o es de otra cooperativa.
 */
export async function actualizarProductoEnDatos(
  repositorio: RepositorioJson,
  id: number,
  cooperativaId: number,
  entrada: ProductoEntrada,
): Promise<Producto | null> {
  return repositorio.actualizar((datos) => {
    const indice = datos.productos.findIndex(
      (producto) =>
        producto.id === id &&
        producto.activo &&
        producto.cooperativaId === cooperativaId,
    );

    if (indice === -1) {
      return null;
    }

    const actualizado: Producto = {
      id,
      cooperativaId,
      nombre: entrada.nombre,
      categoria: entrada.categoria,
      precio: entrada.precio,
      stock: entrada.stock,
      activo: true,
    };

    datos.productos[indice] = actualizado;
    return aProductoContrato(actualizado);
  });
}

/**
 * Realiza baja lógica (activo = false) de un producto activo propio de la cooperativa.
 * Devuelve null si no existe, ya estaba dado de baja o pertenece a otra cooperativa.
 */
export async function darDeBajaProductoEnDatos(
  repositorio: RepositorioJson,
  id: number,
  cooperativaId: number,
): Promise<Producto | null> {
  return repositorio.actualizar((datos) => {
    const indice = datos.productos.findIndex(
      (producto) =>
        producto.id === id &&
        producto.activo &&
        producto.cooperativaId === cooperativaId,
    );

    if (indice === -1) {
      return null;
    }

    const existente = datos.productos[indice];
    const dadoDeBaja: Producto = {
      ...existente,
      activo: false,
    };

    datos.productos[indice] = dadoDeBaja;
    return aProductoContrato(dadoDeBaja);
  });
}
