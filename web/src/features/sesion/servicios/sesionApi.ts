import { solicitarJson } from '../../../servicios/http';
import type { CierreSesionRespuesta, LoginSolicitud, SesionRespuesta, UsuarioPublico } from '../tipos';

export async function iniciarSesionApi(solicitud: LoginSolicitud): Promise<UsuarioPublico> {
  const respuesta = await solicitarJson<SesionRespuesta>('/sesion/iniciar', {
    method: 'POST',
    body: JSON.stringify(solicitud),
  });
  return respuesta.usuario;
}

export async function obtenerSesionActualApi(): Promise<UsuarioPublico> {
  const respuesta = await solicitarJson<SesionRespuesta>('/sesion/actual', {
    method: 'GET',
  });
  return respuesta.usuario;
}

export async function cerrarSesionApi(): Promise<void> {
  await solicitarJson<CierreSesionRespuesta>('/sesion/cerrar', {
    method: 'POST',
  });
}
