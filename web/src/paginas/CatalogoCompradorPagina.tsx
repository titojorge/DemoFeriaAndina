import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { CatalogoProductos } from '../componentes/CatalogoProductos/CatalogoProductos';
import { PedidoCarrito } from '../componentes/PedidoCarrito/PedidoCarrito';
import { cargarProductos } from '../features/productos/productosSlice';
import estilos from './PaginaSeccion.module.css';

export function CatalogoCompradorPagina() {
  const dispatch = useAppDispatch();
  const { items: productos, estado, mensajeError } = useAppSelector((state) => state.productos);

  useEffect(() => {
    void dispatch(cargarProductos(undefined));
  }, [dispatch]);

  return (
    <section className={estilos.seccion} aria-labelledby="titulo-catalogo-comprador">
      <div className={estilos.encabezadoSeccion}>
        <p className={estilos.eyebrow}>Comprador</p>
        <h1 id="titulo-catalogo-comprador" className={estilos.titulo}>
          Catálogo de productos
        </h1>
        <p className={estilos.descripcion}>
          Explorá productos de las cooperativas y armá tu pedido cuando estés listo.
        </p>
      </div>

      {mensajeError ? (
        <p role="alert" className={estilos.error}>
          {mensajeError}
        </p>
      ) : null}

      <CatalogoProductos
        productos={productos}
        cargando={estado === 'cargando'}
        guardando={false}
        esCooperativa={false}
        onEditar={() => {}}
        onDarDeBaja={() => {}}
      />

      <PedidoCarrito productos={productos} />
    </section>
  );
}
