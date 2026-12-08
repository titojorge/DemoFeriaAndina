export class ErrorApi extends Error {
  public readonly estado: number;

  constructor(estado: number, mensaje: string) {
    super(mensaje);
    this.name = 'ErrorApi';
    this.estado = estado;
  }
}

interface CuerpoError {
  error?: unknown;
}

const URL_API_POR_DEFECTO = 'http://localhost:3000/api';

export function obtenerUrlApi(): string {
  const valor = import.meta.env.VITE_API_URL;
  if (typeof valor === 'string' && valor.trim().length > 0) {
    return valor.replace(/\/$/, '');
  }
  return URL_API_POR_DEFECTO;
}

async function leerError(respuesta: Response): Promise<string> {
  try {
    const datos = (await respuesta.json()) as CuerpoError;
    if (typeof datos.error === 'string' && datos.error.trim().length > 0) {
      return datos.error;
    }
  } catch {
    // Se usa mensaje genérico si no hay JSON de error válido.
  }
  return 'Error de comunicación con el servidor';
}

export async function solicitarJson<T>(ruta: string, opciones: RequestInit = {}): Promise<T> {
  const cabeceras = new Headers(opciones.headers);
  cabeceras.set('Accept', 'application/json');
  if (opciones.body) {
    cabeceras.set('Content-Type', 'application/json');
  }

  const respuesta = await fetch(`${obtenerUrlApi()}${ruta}`, {
    ...opciones,
    credentials: 'include',
    headers: cabeceras,
  });

  if (!respuesta.ok) {
    throw new ErrorApi(respuesta.status, await leerError(respuesta));
  }

  return (await respuesta.json()) as T;
}
