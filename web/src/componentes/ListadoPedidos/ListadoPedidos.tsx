import type { EstadoPedido, Pedido } from '../../features/pedidos/tipos';
import estilos from './ListadoPedidos.module.css';

export interface ListadoPedidosProps {
  pedidos: Pedido[];
  cargando: boolean;
  actualizandoId: number | null;
  mensajeError: string | null;
  esCooperativa: boolean;
  onCambiarEstado: (pedidoId: number, nuevoEstado: EstadoPedido) => void;
}

type SiguienteEstado = 'preparado' | 'entregado';

const SIGUIENTE_ESTADO: Readonly<Record<EstadoPedido, SiguienteEstado | null>> = {
  recibido: 'preparado',
  preparado: 'entregado',
  entregado: null,
};

const ETIQUETA_ACCION: Readonly<Record<SiguienteEstado, string>> = {
  preparado: 'Marcar como preparado',
  entregado: 'Marcar como entregado',
};

const CLASE_ESTADO: Readonly<Record<EstadoPedido, string>> = {
  recibido: estilos.estadoRecibido,
  preparado: estilos.estadoPreparado,
  entregado: estilos.estadoEntregado,
};

const formateadorMoneda = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  maximumFractionDigits: 2,
});

function formatearFechaHora(iso: string): string {
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) {
    return iso;
  }
  return fecha.toLocaleString('es-AR', {
    dateStyle: 'short',
    timeStyle: 'short',
  });
}

/**
 * Muestra el listado responsivo de pedidos con su estado actual y fecha/hora de actualización.
 * Para cooperativas habilita avanzar el estado siguiendo el orden recibido → preparado → entregado.
 */
export function ListadoPedidos({
  pedidos,
  cargando,
  actualizandoId,
  mensajeError,
  esCooperativa,
  onCambiarEstado,
}: ListadoPedidosProps) {
  return (
    <div className={estilos.contenedor}>
      {mensajeError ? (
        <p role="alert" className={estilos.error}>
          {mensajeError}
        </p>
      ) : null}

      {cargando ? (
        <p role="status" className={estilos.mensaje}>
          Cargando pedidos...
        </p>
      ) : pedidos.length === 0 ? (
        <p className={estilos.mensaje}>No hay pedidos registrados.</p>
      ) : (
        <ul className={estilos.lista}>
          {pedidos.map((pedido) => {
            const siguienteEstado = SIGUIENTE_ESTADO[pedido.estado];
            const estaActualizando = actualizandoId === pedido.id;

            return (
              <li key={pedido.id} className={estilos.tarjeta}>
                <div className={estilos.encabezado}>
                  <h3 className={estilos.tituloPedido}>Pedido #{pedido.id}</h3>
                  <span className={`${estilos.etiquetaEstado} ${CLASE_ESTADO[pedido.estado]}`}>
                    {pedido.estado}
                  </span>
                </div>

                <ul className={estilos.items}>
                  {pedido.items.map((item) => (
                    <li key={`${String(pedido.id)}-${String(item.productoId)}`}>
                      {item.nombreProducto} × {item.cantidad} ({formateadorMoneda.format(item.precioUnitario)})
                    </li>
                  ))}
                </ul>

                <div className={estilos.pie}>
                  <div>
                    <p className={estilos.total}>
                      Total: {formateadorMoneda.format(pedido.total)}
                    </p>
                    <p className={estilos.meta}>
                      Última actualización: {formatearFechaHora(pedido.actualizadoEn)}
                    </p>
                  </div>

                  {esCooperativa && siguienteEstado ? (
                    <button
                      type="button"
                      className={estilos.botonAccion}
                      disabled={estaActualizando}
                      aria-label={`${ETIQUETA_ACCION[siguienteEstado]} pedido ${String(pedido.id)}`}
                      onClick={() => {
                        onCambiarEstado(pedido.id, siguienteEstado);
                      }}
                    >
                      {estaActualizando
                        ? 'Actualizando...'
                        : ETIQUETA_ACCION[siguienteEstado]}
                    </button>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
