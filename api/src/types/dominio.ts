/**
 * Roles admitidos en el MVP de Feria Andina (RF1).
 */
export type RolUsuario = 'cooperativa' | 'comprador';

/**
 * Estados permitidos para el seguimiento de un pedido (RF4).
 */
export type EstadoPedido = 'recibido' | 'preparado' | 'entregado';

/**
 * Cooperativa productora participante de Feria Andina.
 */
export interface Cooperativa {
  id: number;
  nombre: string;
  localidad: string;
}

/**
 * Registro interno de usuario persistido en el archivo JSON.
 * Nunca debe exponerse directamente en respuestas HTTP.
 */
export interface UsuarioRegistro {
  id: number;
  nombre: string;
  email: string;
  clave: string;
  rol: RolUsuario;
  cooperativaId?: number;
}

/**
 * Representación pública de usuario para respuestas de la API.
 */
export interface UsuarioPublico {
  id: number;
  nombre: string;
  email: string;
  rol: RolUsuario;
  cooperativaId?: number;
}

/**
 * Producto publicado por una cooperativa con control de stock (RF2).
 */
export interface Producto {
  id: number;
  cooperativaId: number;
  nombre: string;
  categoria: string;
  precio: number;
  stock: number;
  activo: boolean;
}

/**
 * Datos de entrada validados para alta y actualización de productos (RF2).
 */
export interface ProductoEntrada {
  nombre: string;
  categoria: string;
  precio: number;
  stock: number;
}

/**
 * Ítem individual dentro de un pedido (RF3).
 */
export interface ItemPedido {
  productoId: number;
  nombreProducto: string;
  cantidad: number;
  precioUnitario: number;
}

/**
 * Ítem de entrada para confirmar un pedido (RF3).
 */
export interface ItemPedidoSolicitud {
  productoId: number;
  cantidad: number;
}

/**
 * Datos de entrada validados para confirmar un pedido (RF3).
 */
export interface CrearPedidoSolicitud {
  cooperativaId: number;
  items: ItemPedidoSolicitud[];
}

/**
 * Datos de entrada validados para cambiar el estado de un pedido (RF4).
 */
export interface CambiarEstadoPedidoSolicitud {
  estado: EstadoPedido;
}

/**
 * Pedido realizado por un comprador a una única cooperativa (RF3–RF5).
 */
export interface Pedido {
  id: number;
  cooperativaId: number;
  compradorId: number;
  estado: EstadoPedido;
  items: ItemPedido[];
  total: number;
  creadoEn: string;
  actualizadoEn: string;
}

/**
 * Estructura raíz del archivo JSON persistido en api/data/.
 */
export interface BaseDatosFeria {
  cooperativas: Cooperativa[];
  usuarios: UsuarioRegistro[];
  productos: Producto[];
  pedidos: Pedido[];
}

/**
 * Respuesta estándar de verificación de estado del servicio.
 */
export interface SaludRespuesta {
  estado: 'ok';
  servicio: string;
  timestamp: string;
}

/**
 * Formato estándar de error de la API según AGENTS.md.
 */
export interface ErrorRespuesta {
  error: string;
}

/**
 * Solicitud de inicio de sesión (RF1).
 */
export interface LoginSolicitud {
  email: string;
  clave: string;
}

/**
 * Respuesta de sesión con identidad pública del usuario (RF1).
 */
export interface SesionRespuesta {
  usuario: UsuarioPublico;
}

/**
 * Respuesta de cierre de sesión (RF1).
 */
export interface CierreSesionRespuesta {
  sesionCerrada: true;
}

/**
 * Payload mínimo del JWT de sesión (RF1). No incluye datos sensibles.
 */
export interface SesionJwtPayload {
  id: number;
  rol: RolUsuario;
  cooperativaId?: number;
}

/**
 * Resumen de ventas agregado por producto y por mes para una cooperativa (RF5).
 */
export interface VentaProductoMes {
  mes: string;
  productoId: number;
  nombreProducto: string;
  cantidadVendida: number;
  totalVendido: number;
}
