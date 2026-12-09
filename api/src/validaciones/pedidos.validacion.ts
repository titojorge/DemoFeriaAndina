import { ErrorHttp } from '../middlewares/manejadorErrores.js';
import type {
  CambiarEstadoPedidoSolicitud,
  CrearPedidoSolicitud,
  EstadoPedido,
  ItemPedidoSolicitud,
} from '../types/dominio.js';

const ESTADOS_PEDIDO_VALIDOS = new Set<EstadoPedido>(['recibido', 'preparado', 'entregado']);

function esEnteroPositivoSeguro(valor: unknown): valor is number {
  return typeof valor === 'number' && Number.isInteger(valor) && Number.isSafeInteger(valor) && valor > 0;
}

/**
 * Valida el cuerpo JSON para confirmar un pedido (RF3).
 */
export function validarCrearPedido(cuerpo: unknown): CrearPedidoSolicitud {
  if (typeof cuerpo !== 'object' || cuerpo === null || Array.isArray(cuerpo)) {
    throw new ErrorHttp(400, 'El cuerpo de la solicitud debe ser un objeto JSON válido');
  }

  const registro = cuerpo as Record<string, unknown>;
  const clavesPermitidas = new Set(['cooperativaId', 'items']);
  for (const clave of Object.keys(registro)) {
    if (!clavesPermitidas.has(clave)) {
      throw new ErrorHttp(400, `El campo "${clave}" no está permitido`);
    }
  }

  if (!esEnteroPositivoSeguro(registro.cooperativaId)) {
    throw new ErrorHttp(400, 'El campo cooperativaId debe ser un entero positivo');
  }

  if (!Array.isArray(registro.items) || registro.items.length === 0) {
    throw new ErrorHttp(400, 'El pedido debe incluir al menos un item');
  }

  const idsVistos = new Set<number>();
  const items: ItemPedidoSolicitud[] = registro.items.map((item, indice) => {
    if (typeof item !== 'object' || item === null || Array.isArray(item)) {
      throw new ErrorHttp(400, `El item ${indice + 1} debe ser un objeto válido`);
    }

    const regItem = item as Record<string, unknown>;
    const clavesItem = new Set(['productoId', 'cantidad']);
    for (const clave of Object.keys(regItem)) {
      if (!clavesItem.has(clave)) {
        throw new ErrorHttp(400, `El campo "${clave}" no está permitido en items`);
      }
    }

    if (!esEnteroPositivoSeguro(regItem.productoId)) {
      throw new ErrorHttp(400, 'El productoId de cada item debe ser un entero positivo');
    }
    if (!esEnteroPositivoSeguro(regItem.cantidad)) {
      throw new ErrorHttp(400, 'La cantidad de cada item debe ser un entero positivo');
    }
    if (idsVistos.has(regItem.productoId)) {
      throw new ErrorHttp(400, 'No se permiten productos duplicados en el pedido');
    }
    idsVistos.add(regItem.productoId);

    return {
      productoId: regItem.productoId,
      cantidad: regItem.cantidad,
    };
  });

  return {
    cooperativaId: registro.cooperativaId,
    items,
  };
}

/**
 * Valida el parámetro de ruta :id para endpoints de pedidos (RF4).
 */
export function validarIdPedido(valor: unknown): number {
  if (typeof valor !== 'string' || !/^\d+$/.test(valor.trim())) {
    throw new ErrorHttp(400, 'El identificador de pedido debe ser un entero positivo');
  }

  const numero = Number(valor.trim());
  if (!esEnteroPositivoSeguro(numero)) {
    throw new ErrorHttp(400, 'El identificador de pedido debe ser un entero positivo');
  }

  return numero;
}

/**
 * Valida el cuerpo JSON para cambiar el estado de un pedido (RF4).
 */
export function validarCambiarEstadoPedido(cuerpo: unknown): CambiarEstadoPedidoSolicitud {
  if (typeof cuerpo !== 'object' || cuerpo === null || Array.isArray(cuerpo)) {
    throw new ErrorHttp(400, 'El cuerpo de la solicitud debe ser un objeto JSON válido');
  }

  const registro = cuerpo as Record<string, unknown>;
  const clavesPermitidas = new Set(['estado']);
  for (const clave of Object.keys(registro)) {
    if (!clavesPermitidas.has(clave)) {
      throw new ErrorHttp(400, `El campo "${clave}" no está permitido`);
    }
  }

  if (
    typeof registro.estado !== 'string' ||
    !ESTADOS_PEDIDO_VALIDOS.has(registro.estado as EstadoPedido)
  ) {
    throw new ErrorHttp(400, 'El campo estado debe ser recibido, preparado o entregado');
  }

  return {
    estado: registro.estado as EstadoPedido,
  };
}
