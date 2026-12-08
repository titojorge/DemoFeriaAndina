export type RolUsuario = 'cooperativa' | 'comprador';

export interface UsuarioPublico {
  id: number;
  nombre: string;
  email: string;
  rol: RolUsuario;
  cooperativaId?: number;
}

export interface LoginSolicitud {
  email: string;
  clave: string;
}

export interface SesionRespuesta {
  usuario: UsuarioPublico;
}

export interface CierreSesionRespuesta {
  sesionCerrada: boolean;
}
