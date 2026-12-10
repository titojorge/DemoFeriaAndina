import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { ListadoPedidos } from '../componentes/ListadoPedidos/ListadoPedidos';
import { cargarPedidos } from '../features/pedidos/pedidosSlice';
import estilos from './PaginaSeccion.module.css';

export function PedidosCompradorPagina() {
  const dispatch = useAppDispatch();
  const { lista: pedidos, estadoLista, actualizandoId, errorLista } = useAppSelector(
    (state) => state.pedidos,
  );

  useEffect(() => {
    void dispatch(cargarPedidos());
  }, [dispatch]);

  return (
    <section className={estilos.seccion} aria-labelledby="titulo-pedidos-comprador">
      <div className={estilos.encabezadoSeccion}>
        <p className={estilos.eyebrow}>Comprador</p>
        <h1 id="titulo-pedidos-comprador" className={estilos.titulo}>
          Mis pedidos
        </h1>
        <p className={estilos.descripcion}>
          Seguí el estado de tus pedidos y consultá su detalle.
        </p>
      </div>

      <ListadoPedidos
        pedidos={pedidos}
        cargando={estadoLista === 'cargando'}
        actualizandoId={actualizandoId}
        mensajeError={errorLista}
        esCooperativa={false}
        onCambiarEstado={() => {}}
      />
    </section>
  );
}
