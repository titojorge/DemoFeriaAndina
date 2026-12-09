import { useMemo, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { confirmarPedido, limpiarEstadoPedido } from '../../features/pedidos/pedidosSlice';
import { cargarProductos } from '../../features/productos/productosSlice';
import type { Producto } from '../../features/productos/tipos';
import estilos from './PedidoCarrito.module.css';

interface Props {
  productos: Producto[];
}

export function PedidoCarrito({ productos }: Props) {
  const dispatch = useAppDispatch();
  const { estado, mensajeError, ultimoPedido } = useAppSelector((state) => state.pedidos);
  const [cooperativaId, setCooperativaId] = useState<number | ''>('');
  const [cantidades, setCantidades] = useState<Record<number, number>>({});
  const [mensajeLocal, setMensajeLocal] = useState<string | null>(null);

  const cooperativas = useMemo(() => {
    const ids = Array.from(new Set(productos.map((p) => p.cooperativaId)));
    return ids.sort((a, b) => a - b);
  }, [productos]);

  const productosVisibles = useMemo(() => {
    if (cooperativaId === '') return productos;
    return productos.filter((p) => p.cooperativaId === cooperativaId);
  }, [productos, cooperativaId]);

  const itemsSeleccionados = productosVisibles
    .map((p) => ({ producto: p, cantidad: cantidades[p.id] ?? 0 }))
    .filter((item) => item.cantidad > 0);

  const total = itemsSeleccionados.reduce(
    (acc, item) => acc + item.cantidad * item.producto.precio,
    0,
  );

  function actualizarCantidad(productoId: number, valor: string): void {
    const cantidad = Number(valor);
    setCantidades((prev) => ({
      ...prev,
      [productoId]: Number.isFinite(cantidad) && cantidad > 0 ? Math.floor(cantidad) : 0,
    }));
  }

  async function manejarConfirmar(): Promise<void> {
    setMensajeLocal(null);
    dispatch(limpiarEstadoPedido());

    if (cooperativaId === '') {
      setMensajeLocal('Seleccioná una cooperativa.');
      return;
    }
    if (itemsSeleccionados.length === 0) {
      setMensajeLocal('Seleccioná al menos un producto con cantidad mayor a 0.');
      return;
    }
    const hayCantidadInvalida = itemsSeleccionados.some(
      (item) => !Number.isInteger(item.cantidad) || item.cantidad <= 0,
    );
    if (hayCantidadInvalida) {
      setMensajeLocal('Las cantidades deben ser enteros positivos.');
      return;
    }

    const resultado = await dispatch(
      confirmarPedido({
        cooperativaId,
        items: itemsSeleccionados.map((item) => ({
          productoId: item.producto.id,
          cantidad: item.cantidad,
        })),
      }),
    );

    if (confirmarPedido.fulfilled.match(resultado)) {
      setCantidades({});
      void dispatch(cargarProductos(undefined));
    }
  }

  return (
    <section className={estilos.contenedor} aria-labelledby="titulo-pedido">
      <h3 id="titulo-pedido" className={estilos.titulo}>Armar pedido</h3>
      <p className={estilos.ayuda}>Elegí una cooperativa, indicá cantidades y confirmá el pedido.</p>

      <label className={estilos.campo}>
        <span>Cooperativa</span>
        <select
          value={cooperativaId}
          onChange={(e) => {
            const valor = e.target.value;
            setCooperativaId(valor === '' ? '' : Number(valor));
            setCantidades({});
            setMensajeLocal(null);
            dispatch(limpiarEstadoPedido());
          }}
          aria-label="Cooperativa"
        >
          <option value="">Seleccionar...</option>
          {cooperativas.map((id) => (
            <option key={id} value={id}>Cooperativa {id}</option>
          ))}
        </select>
      </label>

      {productosVisibles.length === 0 ? (
        <p className={estilos.vacio}>No hay productos disponibles para seleccionar.</p>
      ) : (
        <ul className={estilos.lista}>
          {productosVisibles.map((producto) => (
            <li key={producto.id} className={estilos.item}>
              <div className={estilos.info}>
                <span className={estilos.nombre}>{producto.nombre}</span>
                <span className={estilos.detalle}>
                  ${producto.precio} · stock: {producto.stock}
                </span>
              </div>
              <label className={estilos.cantidad}>
                <span className={estilos.srOnly}>Cantidad de {producto.nombre}</span>
                <input
                  type="number"
                  min={0}
                  max={producto.stock}
                  step={1}
                  inputMode="numeric"
                  value={cantidades[producto.id] ?? 0}
                  onChange={(e) => {
                    actualizarCantidad(producto.id, e.target.value);
                  }}
                  aria-label={`Cantidad de ${producto.nombre}`}
                />
              </label>
            </li>
          ))}
        </ul>
      )}

      <div className={estilos.resumen}>
        <span>Total estimado: <strong>${total}</strong></span>
        <button
          type="button"
          className={estilos.boton}
          onClick={() => { void manejarConfirmar(); }}
          disabled={estado === 'cargando'}
        >
          {estado === 'cargando' ? 'Confirmando...' : 'Confirmar pedido'}
        </button>
      </div>

      {mensajeLocal ? <p role="alert" className={estilos.error}>{mensajeLocal}</p> : null}
      {mensajeError ? <p role="alert" className={estilos.error}>{mensajeError}</p> : null}
      {estado === 'exito' && ultimoPedido ? (
        <p role="status" className={estilos.exito}>
          Pedido #{ultimoPedido.id} confirmado (estado: {ultimoPedido.estado}, total: ${ultimoPedido.total}).
        </p>
      ) : null}
    </section>
  );
}
