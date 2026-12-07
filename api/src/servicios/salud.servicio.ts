import type { SaludRespuesta } from '../types/dominio.js';

const NOMBRE_SERVICIO = 'feria-andina-api';

/**
 * Construye la respuesta de estado operativo del servicio.
 */
export function obtenerEstadoSalud(): SaludRespuesta {
  return {
    estado: 'ok',
    servicio: NOMBRE_SERVICIO,
    timestamp: new Date().toISOString(),
  };
}
