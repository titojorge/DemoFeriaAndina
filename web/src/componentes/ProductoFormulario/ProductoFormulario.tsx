import { useEffect, useState, type SyntheticEvent } from 'react';
import type { Producto, ProductoEntrada } from '../../features/productos/tipos';
import estilos from './ProductoFormulario.module.css';

export interface ProductoFormularioProps {
  productoEnEdicion: Producto | null;
  guardando: boolean;
  mensajeError: string | null;
  onGuardar: (entrada: ProductoEntrada) => Promise<boolean>;
  onCancelarEdicion: () => void;
}

export function ProductoFormulario({
  productoEnEdicion,
  guardando,
  mensajeError,
  onGuardar,
  onCancelarEdicion,
}: ProductoFormularioProps) {
  const [nombre, setNombre] = useState(productoEnEdicion?.nombre ?? '');
  const [categoria, setCategoria] = useState(productoEnEdicion?.categoria ?? '');
  const [precioTexto, setPrecioTexto] = useState(
    productoEnEdicion ? String(productoEnEdicion.precio) : '',
  );
  const [stockTexto, setStockTexto] = useState(
    productoEnEdicion ? String(productoEnEdicion.stock) : '',
  );
  const [errorValidacion, setErrorValidacion] = useState<string | null>(null);

  useEffect(() => {
    setNombre(productoEnEdicion?.nombre ?? '');
    setCategoria(productoEnEdicion?.categoria ?? '');
    setPrecioTexto(productoEnEdicion ? String(productoEnEdicion.precio) : '');
    setStockTexto(productoEnEdicion ? String(productoEnEdicion.stock) : '');
    setErrorValidacion(null);
  }, [productoEnEdicion]);

  async function manejarEnvio(evento: SyntheticEvent<HTMLFormElement>): Promise<void> {
    evento.preventDefault();
    setErrorValidacion(null);

    const nombreLimpio = nombre.trim();
    const categoriaLimpia = categoria.trim();
    const precio = Number(precioTexto);
    const stock = Number(stockTexto);

    if (!nombreLimpio) {
      setErrorValidacion('El nombre del producto es obligatorio');
      return;
    }

    if (!categoriaLimpia) {
      setErrorValidacion('La categoría del producto es obligatoria');
      return;
    }

    if (precioTexto.trim().length === 0 || !Number.isFinite(precio) || precio < 0) {
      setErrorValidacion('El precio debe ser un número mayor o igual a cero');
      return;
    }

    if (
      stockTexto.trim().length === 0 ||
      !Number.isInteger(stock) ||
      stock < 0
    ) {
      setErrorValidacion('El stock debe ser un entero mayor o igual a cero');
      return;
    }

    const exito = await onGuardar({
      nombre: nombreLimpio,
      categoria: categoriaLimpia,
      precio,
      stock,
    });

    if (exito && !productoEnEdicion) {
      setNombre('');
      setCategoria('');
      setPrecioTexto('');
      setStockTexto('');
    }
  }

  const errorVisible = errorValidacion ?? mensajeError;

  return (
    <form
      className={estilos.formulario}
      onSubmit={(evento) => {
        void manejarEnvio(evento);
      }}
      noValidate
      aria-label={productoEnEdicion ? 'Editar producto' : 'Nuevo producto'}
    >
      <h2 className={estilos.subtitulo}>
        {productoEnEdicion ? 'Editar producto' : 'Agregar producto'}
      </h2>

      <div className={estilos.grilla}>
        <div className={estilos.campo}>
          <label htmlFor="producto-nombre">Nombre</label>
          <input
            id="producto-nombre"
            name="nombre"
            type="text"
            value={nombre}
            onChange={(evento) => {
              setNombre(evento.target.value);
            }}
            disabled={guardando}
            required
          />
        </div>

        <div className={estilos.campo}>
          <label htmlFor="producto-categoria">Categoría</label>
          <input
            id="producto-categoria"
            name="categoria"
            type="text"
            value={categoria}
            onChange={(evento) => {
              setCategoria(evento.target.value);
            }}
            disabled={guardando}
            required
          />
        </div>

        <div className={estilos.campo}>
          <label htmlFor="producto-precio">Precio</label>
          <input
            id="producto-precio"
            name="precio"
            type="number"
            min="0"
            step="0.01"
            value={precioTexto}
            onChange={(evento) => {
              setPrecioTexto(evento.target.value);
            }}
            disabled={guardando}
            required
          />
        </div>

        <div className={estilos.campo}>
          <label htmlFor="producto-stock">Stock</label>
          <input
            id="producto-stock"
            name="stock"
            type="number"
            min="0"
            step="1"
            value={stockTexto}
            onChange={(evento) => {
              setStockTexto(evento.target.value);
            }}
            disabled={guardando}
            required
          />
        </div>
      </div>

      {errorVisible ? (
        <p className={estilos.error} role="alert">
          {errorVisible}
        </p>
      ) : null}

      <div className={estilos.acciones}>
        <button className={estilos.boton} type="submit" disabled={guardando}>
          {guardando
            ? 'Guardando…'
            : productoEnEdicion
              ? 'Guardar cambios'
              : 'Crear producto'}
        </button>

        {productoEnEdicion ? (
          <button
            className={estilos.botonSecundario}
            type="button"
            disabled={guardando}
            onClick={onCancelarEdicion}
          >
            Cancelar
          </button>
        ) : null}
      </div>
    </form>
  );
}
