import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { ListadoPedidos } from '../componentes/ListadoPedidos/ListadoPedidos';
import { cambiarEstadoPedido, cargarPedidos } from '../features/pedidos/pedidosSlice';
import type { EstadoPedido } from '../features/pedidos/tipos';
import estilos from './PaginaSeccion.module.css';

export function PedidosCooperativaPagina() {
  const dispatch = useAppDispatch();
  const { lista: pedidos, estadoLista, actualizandoId, errorLista } = useAppSelector(
    (state) => state.pedidos,
  );

  useEffect(() => {
    void dispatch(cargarPedidos());
  }, [dispatch]);

  function manejarCambiarEstadoPedido(pedidoId: number, nuevoEstado: EstadoPedido): void {
    void dispatch(cambiarEstadoPedido({ id: pedidoId, solicitud: { estado: nuevoEstado } }));
  }

  return (
    <section className={estilos.seccion} aria-labelledby="titulo-pedidos-cooperativa">
      <div className={estilos.encabezadoSeccion}>
        <p className={estilos.eyebrow}>Cooperativa</p>
        <h1 id="titulo-pedidos-cooperativa" className={estilos.titulo}>
          Pedidos recibidos
        </h1>
        <p className={estilos.descripcion}>
          Revisá los pedidos de tu cooperativa y actualizá su estado en cada etapa.
        </p>
      </div>

      <ListadoPedidos
        pedidos={pedidos}
        cargando={estadoLista === 'cargando'}
        actualizandoId={actualizandoId}
        mensajeError={errorLista}
        esCooperativa={true}
        onCambiarEstado={manejarCambiarEstadoPedido}
      />
    </section>
  );
}
