import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { type Express } from 'express';
import {
  crearRepositorioJson,
  type RepositorioJson,
} from '../data/repositorioJson.js';
import {
  manejadorErrores,
  rutaNoEncontrada,
} from './middlewares/manejadorErrores.js';
import { crearRutasPedidos } from './rutas/pedidos.rutas.js';
import { crearRutasProductos } from './rutas/productos.rutas.js';
import { crearRutasSalud } from './rutas/salud.rutas.js';
import { crearRutasSesion } from './rutas/sesion.rutas.js';
import { crearRutasVentas } from './rutas/ventas.rutas.js';

export interface OpcionesApp {
  origenCors?: string;
  repositorio?: RepositorioJson;
  jwtSecreto?: string;
  entorno?: string;
}

/**
 * Construye y configura la instancia de Express sin abrir el puerto de red,
 * permitiendo pruebas de integración directas con Supertest.
 */
export function crearApp(opciones: OpcionesApp = {}): Express {
  const app = express();
  const origenCors = opciones.origenCors ?? 'http://localhost:5173';
  const repositorio = opciones.repositorio ?? crearRepositorioJson();
  const jwtSecreto = opciones.jwtSecreto ?? process.env.JWT_SECRETO ?? '';
  const entorno = opciones.entorno ?? process.env.NODE_ENV ?? 'development';

  app.locals.repositorio = repositorio;
  app.locals.jwtSecreto = jwtSecreto;
  app.locals.entorno = entorno;

  app.use(cors({ origin: origenCors, credentials: true }));
  app.use(express.json());
  app.use(cookieParser());

  app.use('/api', crearRutasSalud());
  app.use('/api', crearRutasSesion({ repositorio, jwtSecreto, entorno }));
  app.use('/api', crearRutasProductos({ repositorio, jwtSecreto }));
  app.use('/api', crearRutasPedidos({ repositorio, jwtSecreto }));
  app.use('/api', crearRutasVentas({ repositorio, jwtSecreto }));

  app.use(rutaNoEncontrada);
  app.use(manejadorErrores);

  return app;
}
