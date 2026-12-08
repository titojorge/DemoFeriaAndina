import type { NextFunction, Request, Response } from 'express';
import type { RepositorioJson } from '../../data/repositorioJson.js';
import { ErrorHttp } from '../middlewares/manejadorErrores.js';
import type { SolicitudAutenticada } from '../middlewares/autenticacion.js';
import {
  actualizarProducto,
  crearProducto,
  darDeBajaProducto,
  listarCatalogoProductos,
} from '../servicios/productos.servicio.js';
import type { Producto } from '../types/dominio.js';
import {
  validarFiltroCooperativaQuery,
  validarIdProductoParam,
  validarProductoEntrada,
} from '../validaciones/productos.validacion.js';

export interface ProductosControladorDependencias {
  repositorio: RepositorioJson;
}

function obtenerCooperativaIdAutenticada(req: Request): number {
  const usuario = (req as SolicitudAutenticada).usuario;
  if (!usuario || typeof usuario.cooperativaId !== 'number') {
    throw new ErrorHttp(401, 'No autenticado');
  }
  return usuario.cooperativaId;
}

/**
 * Construye los handlers HTTP para catálogo y ABM de productos (RF2).
 */
export function crearProductosControlador(deps: ProductosControladorDependencias) {
  async function listarProductosHandler(
    req: Request,
    res: Response<Producto[]>,
    next: NextFunction,
  ): Promise<void> {
    try {
      const cooperativaId = validarFiltroCooperativaQuery(req.query.cooperativaId);
      const productos = await listarCatalogoProductos(deps.repositorio, cooperativaId);
      res.status(200).json(productos);
    } catch (error) {
      next(error);
    }
  }

  async function crearProductoHandler(
    req: Request,
    res: Response<Producto>,
    next: NextFunction,
  ): Promise<void> {
    try {
      const cooperativaId = obtenerCooperativaIdAutenticada(req);
      const entrada = validarProductoEntrada(req.body);
      const creado = await crearProducto(deps.repositorio, cooperativaId, entrada);
      res.status(201).json(creado);
    } catch (error) {
      next(error);
    }
  }

  async function actualizarProductoHandler(
    req: Request,
    res: Response<Producto>,
    next: NextFunction,
  ): Promise<void> {
    try {
      const cooperativaId = obtenerCooperativaIdAutenticada(req);
      const id = validarIdProductoParam(req.params.id);
      const entrada = validarProductoEntrada(req.body);
      const actualizado = await actualizarProducto(deps.repositorio, id, cooperativaId, entrada);
      res.status(200).json(actualizado);
    } catch (error) {
      next(error);
    }
  }

  async function darDeBajaProductoHandler(
    req: Request,
    res: Response<Producto>,
    next: NextFunction,
  ): Promise<void> {
    try {
      const cooperativaId = obtenerCooperativaIdAutenticada(req);
      const id = validarIdProductoParam(req.params.id);
      const dadoDeBaja = await darDeBajaProducto(deps.repositorio, id, cooperativaId);
      res.status(200).json(dadoDeBaja);
    } catch (error) {
      next(error);
    }
  }

  return {
    listarProductosHandler,
    crearProductoHandler,
    actualizarProductoHandler,
    darDeBajaProductoHandler,
  };
}
