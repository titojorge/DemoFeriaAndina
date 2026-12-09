import { ErrorHttp } from '../middlewares/manejadorErrores.js';
import type { ProductoEntrada } from '../types/dominio.js';
import { esNumeroNoNegativo, esTextoNoVacio } from './comunes.validacion.js';

const LONGITUD_MAXIMA_NOMBRE = 120;
const LONGITUD_MAXIMA_CATEGORIA = 60;
const CLAVES_PERMITIDAS = new Set(['nombre', 'categoria', 'precio', 'stock']);

/**
 * Parsea un entero positivo estricto desde parámetros string (sin decimales ni notación científica).
 */
function parsearEnteroPositivoEstricto(valor: unknown): number | null {
  if (typeof valor !== 'string' || !/^\d+$/.test(valor)) {
    return null;
  }

  const numero = Number(valor);
  if (!Number.isSafeInteger(numero) || numero <= 0) {
    return null;
  }

  return numero;
}

/**
 * Valida el parámetro de ruta :id de producto.
 */
export function validarIdProductoParam(valor: unknown): number {
  const id = parsearEnteroPositivoEstricto(valor);
  if (id === null) {
    throw new ErrorHttp(400, 'El parámetro id debe ser un entero positivo');
  }
  return id;
}

/**
 * Valida el filtro opcional ?cooperativaId en GET /api/productos.
 */
export function validarFiltroCooperativaQuery(valor: unknown): number | undefined {
  if (valor === undefined) {
    return undefined;
  }

  const cooperativaId = parsearEnteroPositivoEstricto(valor);
  if (cooperativaId === null) {
    throw new ErrorHttp(400, 'El parámetro cooperativaId debe ser un entero positivo');
  }

  return cooperativaId;
}

/**
 * Valida el cuerpo JSON de alta o actualización de producto.
 */
export function validarProductoEntrada(cuerpo: unknown): ProductoEntrada {
  if (typeof cuerpo !== 'object' || cuerpo === null || Array.isArray(cuerpo)) {
    throw new ErrorHttp(400, 'El cuerpo de la solicitud debe ser un objeto JSON válido');
  }

  const registro = cuerpo as Record<string, unknown>;
  for (const clave of Object.keys(registro)) {
    if (!CLAVES_PERMITIDAS.has(clave)) {
      throw new ErrorHttp(400, `El campo "${clave}" no está permitido`);
    }
  }

  if (!esTextoNoVacio(registro.nombre)) {
    throw new ErrorHttp(400, 'El nombre del producto es obligatorio');
  }
  const nombre = registro.nombre.trim();
  if (nombre.length > LONGITUD_MAXIMA_NOMBRE) {
    throw new ErrorHttp(
      400,
      `El nombre del producto no puede superar los ${LONGITUD_MAXIMA_NOMBRE} caracteres`,
    );
  }

  if (!esTextoNoVacio(registro.categoria)) {
    throw new ErrorHttp(400, 'La categoría del producto es obligatoria');
  }
  const categoria = registro.categoria.trim();
  if (categoria.length > LONGITUD_MAXIMA_CATEGORIA) {
    throw new ErrorHttp(
      400,
      `La categoría del producto no puede superar los ${LONGITUD_MAXIMA_CATEGORIA} caracteres`,
    );
  }

  if (!esNumeroNoNegativo(registro.precio)) {
    throw new ErrorHttp(400, 'El precio del producto debe ser un número mayor o igual a cero');
  }

  if (
    typeof registro.stock !== 'number' ||
    !Number.isInteger(registro.stock) ||
    !Number.isSafeInteger(registro.stock) ||
    registro.stock < 0
  ) {
    throw new ErrorHttp(400, 'El stock del producto debe ser un entero mayor o igual a cero');
  }

  return {
    nombre,
    categoria,
    precio: registro.precio,
    stock: registro.stock,
  };
}
