export interface Producto {
  id: number;
  cooperativaId: number;
  nombre: string;
  categoria: string;
  precio: number;
  stock: number;
  activo: boolean;
}

export interface ProductoEntrada {
  nombre: string;
  categoria: string;
  precio: number;
  stock: number;
}
