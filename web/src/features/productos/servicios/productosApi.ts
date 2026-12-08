import { solicitarJson } from '../../../servicios/http';
import type { Producto, ProductoEntrada } from '../tipos';

export async function listarProductosApi(cooperativaId?: number): Promise<Producto[]> {
  const ruta =
    typeof cooperativaId === 'number'
      ? `/productos?cooperativaId=${String(cooperativaId)}`
      : '/productos';

  return solicitarJson<Producto[]>(ruta, {
    method: 'GET',
  });
}

export async function crearProductoApi(entrada: ProductoEntrada): Promise<Producto> {
  return solicitarJson<Producto>('/productos', {
    method: 'POST',
    body: JSON.stringify(entrada),
  });
}

export async function actualizarProductoApi(
  id: number,
  entrada: ProductoEntrada,
): Promise<Producto> {
  return solicitarJson<Producto>(`/productos/${String(id)}`, {
    method: 'PUT',
    body: JSON.stringify(entrada),
  });
}

export async function darDeBajaProductoApi(id: number): Promise<Producto> {
  return solicitarJson<Producto>(`/productos/${String(id)}`, {
    method: 'DELETE',
  });
}
