import { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { CatalogoProductos } from '../componentes/CatalogoProductos/CatalogoProductos';
import { ProductoFormulario } from '../componentes/ProductoFormulario/ProductoFormulario';
import {
  actualizarProducto,
  cargarProductos,
  crearProducto,
  darDeBajaProducto,
} from '../features/productos/productosSlice';
import type { Producto, ProductoEntrada } from '../features/productos/tipos';
import estilos from './PaginaSeccion.module.css';

export function ProductosCooperativaPagina() {
  const dispatch = useAppDispatch();
  const usuario = useAppSelector((state) => state.sesion.usuario);
  const {
    items: productos,
    estado: estadoProductos,
    guardando,
    mensajeError: errorProductos,
  } = useAppSelector((state) => state.productos);
  const [productoEnEdicion, setProductoEnEdicion] = useState<Producto | null>(null);

  const cooperativaId = usuario?.cooperativaId;

  useEffect(() => {
    if (typeof cooperativaId === 'number') {
      void dispatch(cargarProductos(cooperativaId));
    }
  }, [dispatch, cooperativaId]);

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

  return (
    <section className={estilos.seccion} aria-labelledby="titulo-productos-cooperativa">
      <div className={estilos.encabezadoSeccion}>
        <p className={estilos.eyebrow}>Cooperativa</p>
        <h1 id="titulo-productos-cooperativa" className={estilos.titulo}>
          Gestión de productos
        </h1>
        <p className={estilos.descripcion}>
          Cargá, actualizá y administrá el stock de los productos de tu cooperativa.
        </p>
      </div>

      <ProductoFormulario
        productoEnEdicion={productoEnEdicion}
        guardando={guardando}
        mensajeError={errorProductos}
        onGuardar={manejarGuardarProducto}
        onCancelarEdicion={() => {
          setProductoEnEdicion(null);
        }}
      />

      <CatalogoProductos
        productos={productos}
        cargando={estadoProductos === 'cargando'}
        guardando={guardando}
        esCooperativa={true}
        onEditar={(producto) => {
          setProductoEnEdicion(producto);
        }}
        onDarDeBaja={manejarDarDeBaja}
      />
    </section>
  );
}
