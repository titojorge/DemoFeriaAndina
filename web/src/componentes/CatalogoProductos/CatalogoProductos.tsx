import type { Producto } from '../../features/productos/tipos';
import estilos from './CatalogoProductos.module.css';

export interface CatalogoProductosProps {
  productos: Producto[];
  cargando: boolean;
  guardando: boolean;
  esCooperativa: boolean;
  onEditar: (producto: Producto) => void;
  onDarDeBaja: (id: number) => void;
}

export function CatalogoProductos({
  productos,
  cargando,
  guardando,
  esCooperativa,
  onEditar,
  onDarDeBaja,
}: CatalogoProductosProps) {
  if (cargando) {
    return (
      <p className={estilos.estado} aria-live="polite">
        Cargando productos…
      </p>
    );
  }

  if (productos.length === 0) {
    return <p className={estilos.estado}>No hay productos disponibles.</p>;
  }

  return (
    <ul className={estilos.lista} aria-label="Listado de productos">
      {productos.map((producto) => (
        <li key={producto.id} className={estilos.tarjeta}>
          <div className={estilos.info}>
            <strong className={estilos.nombre}>{producto.nombre}</strong>
            <span className={estilos.meta}>Categoría: {producto.categoria}</span>
            <span className={estilos.meta}>Precio: ${String(producto.precio)}</span>
            <span
              className={producto.stock === 0 ? estilos.sinStock : estilos.stock}
            >
              {producto.stock === 0 ? 'Sin stock' : `Stock: ${String(producto.stock)}`}
            </span>
          </div>

          {esCooperativa ? (
            <div className={estilos.acciones}>
              <button
                type="button"
                className={estilos.botonEditar}
                disabled={guardando}
                aria-label={`Editar ${producto.nombre}`}
                onClick={() => {
                  onEditar(producto);
                }}
              >
                Editar
              </button>
              <button
                type="button"
                className={estilos.botonBaja}
                disabled={guardando}
                aria-label={`Dar de baja ${producto.nombre}`}
                onClick={() => {
                  onDarDeBaja(producto.id);
                }}
              >
                Dar de baja
              </button>
            </div>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
