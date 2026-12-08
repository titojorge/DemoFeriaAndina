import { RUTA_DATOS_POR_DEFECTO } from '../../data/repositorioJson.js';

/**
 * Configuración de ejecución leída exclusivamente desde variables de entorno.
 */
export interface ConfiguracionEntorno {
  puerto: number;
  origenCors: string;
  rutaDatos: string;
  entorno: string;
  jwtSecreto: string;
}

const PUERTO_POR_DEFECTO = 3000;
const ORIGEN_CORS_POR_DEFECTO = 'http://localhost:5173';

/**
 * Obtiene y valida la configuración del servidor desde process.env.
 */
export function obtenerConfiguracionEntorno(): ConfiguracionEntorno {
  const puertoCrudo = process.env.PORT;
  const puerto = puertoCrudo ? Number(puertoCrudo) : PUERTO_POR_DEFECTO;

  if (!Number.isInteger(puerto) || puerto <= 0 || puerto > 65535) {
    throw new Error('La variable de entorno PORT debe ser un entero válido entre 1 y 65535');
  }

  const jwtSecreto = process.env.JWT_SECRETO;
  if (!jwtSecreto || jwtSecreto.trim().length === 0) {
    throw new Error('La variable de entorno JWT_SECRETO es obligatoria');
  }

  return {
    puerto,
    origenCors: process.env.CORS_ORIGIN ?? ORIGEN_CORS_POR_DEFECTO,
    rutaDatos: process.env.DATA_FILE ?? RUTA_DATOS_POR_DEFECTO,
    entorno: process.env.NODE_ENV ?? 'development',
    jwtSecreto,
  };
}
