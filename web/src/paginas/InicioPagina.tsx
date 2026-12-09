import { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { CatalogoProductos } from '../componentes/CatalogoProductos/CatalogoProductos';
import { ListadoPedidos } from '../componentes/ListadoPedidos/ListadoPedidos';
import { PanelVentas } from '../componentes/PanelVentas/PanelVentas';
import { PedidoCarrito } from '../componentes/PedidoCarrito/PedidoCarrito';
import { ProductoFormulario } from '../componentes/ProductoFormulario/ProductoFormulario';
import {
  cambiarEstadoPedido,
  cargarPedidos,
} from '../features/pedidos/pedidosSlice';
import type { EstadoPedido } from '../features/pedidos/tipos';
import {
  actualizarProducto,
  cargarProductos,
  crearProducto,
  darDeBajaProducto,
} from '../features/productos/productosSlice';
import type { Producto, ProductoEntrada } from '../features/productos/tipos';
import { cerrarSesion } from '../features/sesion/sesionSlice';
import { cargarResumenVentas } from '../features/ventas/ventasSlice';
import estilos from './InicioPagina.module.css';

export function InicioPagina() {
  const dispatch = useAppDispatch();
  const { usuario, mensajeError } = useAppSelector((state) => state.sesion);
  const {
    items: productos,
    estado: estadoProductos,
    guardando,
    mensajeError: errorProductos,
  } = useAppSelector((state) => state.productos);
  const {
    lista: pedidos,
    estadoLista: estadoListaPedidos,
    actualizandoId,
    errorLista: errorPedidos,
  } = useAppSelector((state) => state.pedidos);
  const {
    items: ventas,
    estado: estadoVentas,
    mensajeError: errorVentas,
  } = useAppSelector((state) => state.ventas);

  const [productoEnEdicion, setProductoEnEdicion] = useState<Producto | null>(null);

  const esCooperativa = usuario?.rol === 'cooperativa';
  const cooperativaFiltro = esCooperativa ? usuario.cooperativaId : undefined;

  useEffect(() => {
    if (!usuario) {
      return;
    }
    void dispatch(cargarProductos(cooperativaFiltro));
    void dispatch(cargarPedidos());
    if (esCooperativa) {
      void dispatch(cargarResumenVentas());
    }
  }, [dispatch, usuario, cooperativaFiltro, esCooperativa]);

  if (!usuario) {
    return null;
  }

  async function manejarGuardarProducto(entrada: ProductoEntrada): Promise<boolean> {
    if (productoEnEdicion) {
      const resultado = await dispatch(
        actualizarProducto({ id: productoEnEdicion.id, entrada }),
      );
      if (actualizarProducto.fulfilled.match(resultado)) {
        setProductoEnEdicion(null);
        return true;
      }
      return false;
    }

    const resultado = await dispatch(crearProducto(entrada));
    return crearProducto.fulfilled.match(resultado);
  }

  function manejarDarDeBaja(id: number): void {
    if (productoEnEdicion?.id === id) {
      setProductoEnEdicion(null);
    }
    void dispatch(darDeBajaProducto(id));
  }

  function manejarCambiarEstadoPedido(pedidoId: number, nuevoEstado: EstadoPedido): void {
    void dispatch(cambiarEstadoPedido({ id: pedidoId, solicitud: { estado: nuevoEstado } }));
  }

  return (
    <main className={estilos.contenedor}>
      <section className={estilos.panel} aria-labelledby="titulo-inicio">
        <header className={estilos.cabecera}>
          <div>
            <h1 id="titulo-inicio" className={estilos.titulo}>
              Feria Andina
            </h1>
            <p className={estilos.subtexto}>
              Sesión iniciada como <strong>{usuario.nombre}</strong> ({usuario.rol}).
            </p>
            <p className={estilos.subtexto}>
              <strong>Email:</strong> {usuario.email}
            </p>
            {typeof usuario.cooperativaId === 'number' ? (
              <p className={estilos.subtexto}>
                <strong>Cooperativa ID:</strong> {usuario.cooperativaId}
              </p>
            ) : null}
          </div>

          <button
            type="button"
            className={estilos.boton}
            onClick={() => {
              void dispatch(cerrarSesion());
            }}
          >
            Cerrar sesión
          </button>
        </header>

        {mensajeError ? (
          <p role="alert" className={estilos.error}>
            {mensajeError}
          </p>
        ) : null}

        <section className={estilos.seccionProductos} aria-labelledby="titulo-productos">
          <h2 id="titulo-productos" className={estilos.tituloSeccion}>
            {esCooperativa ? 'Gestión de productos' : 'Catálogo de productos'}
          </h2>

          {esCooperativa ? (
            <ProductoFormulario
              productoEnEdicion={productoEnEdicion}
              guardando={guardando}
              mensajeError={errorProductos}
              onGuardar={manejarGuardarProducto}
              onCancelarEdicion={() => {
                setProductoEnEdicion(null);
              }}
            />
          ) : null}

          {!esCooperativa && errorProductos ? (
            <p role="alert" className={estilos.error}>
              {errorProductos}
            </p>
          ) : null}

          <CatalogoProductos
            productos={productos}
            cargando={estadoProductos === 'cargando'}
            guardando={guardando}
            esCooperativa={esCooperativa}
            onEditar={(producto) => {
              setProductoEnEdicion(producto);
            }}
            onDarDeBaja={manejarDarDeBaja}
          />

          {!esCooperativa ? <PedidoCarrito productos={productos} /> : null}
        </section>

        {esCooperativa ? (
          <section className={estilos.seccionProductos} aria-labelledby="titulo-ventas">
            <h2 id="titulo-ventas" className={estilos.tituloSeccion}>
              Panel de ventas por producto y por mes
            </h2>
            <PanelVentas
              ventas={ventas}
              cargando={estadoVentas === 'cargando' || estadoVentas === 'inicial'}
              mensajeError={errorVentas}
            />
          </section>
        ) : null}

        <section className={estilos.seccionProductos} aria-labelledby="titulo-pedidos">
          <h2 id="titulo-pedidos" className={estilos.tituloSeccion}>
            {esCooperativa ? 'Pedidos recibidos' : 'Mis pedidos'}
          </h2>
          <ListadoPedidos
            pedidos={pedidos}
            cargando={estadoListaPedidos === 'cargando'}
            actualizandoId={actualizandoId}
            mensajeError={errorPedidos}
            esCooperativa={esCooperativa}
            onCambiarEstado={manejarCambiarEstadoPedido}
          />
        </section>
      </section>
    </main>
  );
}
