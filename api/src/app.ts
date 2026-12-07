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
import { crearRutasSalud } from './rutas/salud.rutas.js';

export interface OpcionesApp {
  origenCors?: string;
  repositorio?: RepositorioJson;
}

/**
 * Construye y configura la instancia de Express sin abrir el puerto de red,
 * permitiendo pruebas de integración directas con Supertest.
 */
export function crearApp(opciones: OpcionesApp = {}): Express {
  const app = express();
  const origenCors = opciones.origenCors ?? 'http://localhost:5173';
  const repositorio = opciones.repositorio ?? crearRepositorioJson();

  app.locals.repositorio = repositorio;

  app.use(cors({ origin: origenCors }));
  app.use(express.json());

  app.use('/api', crearRutasSalud());

  app.use(rutaNoEncontrada);
  app.use(manejadorErrores);

  return app;
}
