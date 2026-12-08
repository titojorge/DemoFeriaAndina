import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { ErrorApi } from '../../servicios/http';
import {
  actualizarProductoApi,
  crearProductoApi,
  darDeBajaProductoApi,
  listarProductosApi,
} from './servicios/productosApi';
import type { Producto, ProductoEntrada } from './tipos';

export type EstadoProductos = 'inicial' | 'cargando' | 'exito' | 'error';

export interface ProductosState {
  items: Producto[];
  estado: EstadoProductos;
  guardando: boolean;
  mensajeError: string | null;
}

const estadoInicial: ProductosState = {
  items: [],
  estado: 'inicial',
  guardando: false,
  mensajeError: null,
};

function obtenerMensajeError(error: unknown, respaldo: string): string {
  if (error instanceof ErrorApi) {
    return error.message;
  }
  return respaldo;
}

export const cargarProductos = createAsyncThunk<
  Producto[],
  number | undefined,
  { rejectValue: string }
>('productos/cargar', async (cooperativaId, { rejectWithValue }) => {
  try {
    return await listarProductosApi(cooperativaId);
  } catch (error) {
    return rejectWithValue(obtenerMensajeError(error, 'No se pudieron cargar los productos'));
  }
});

export const crearProducto = createAsyncThunk<
  Producto,
  ProductoEntrada,
  { rejectValue: string }
>('productos/crear', async (entrada, { rejectWithValue }) => {
  try {
    return await crearProductoApi(entrada);
  } catch (error) {
    return rejectWithValue(obtenerMensajeError(error, 'No se pudo crear el producto'));
  }
});

export const actualizarProducto = createAsyncThunk<
  Producto,
  { id: number; entrada: ProductoEntrada },
  { rejectValue: string }
>('productos/actualizar', async ({ id, entrada }, { rejectWithValue }) => {
  try {
    return await actualizarProductoApi(id, entrada);
  } catch (error) {
    return rejectWithValue(obtenerMensajeError(error, 'No se pudo actualizar el producto'));
  }
});

export const darDeBajaProducto = createAsyncThunk<
  Producto,
  number,
  { rejectValue: string }
>('productos/darDeBaja', async (id, { rejectWithValue }) => {
  try {
    return await darDeBajaProductoApi(id);
  } catch (error) {
    return rejectWithValue(obtenerMensajeError(error, 'No se pudo dar de baja el producto'));
  }
});

const productosSlice = createSlice({
  name: 'productos',
  initialState: estadoInicial,
  reducers: {
    limpiarErrorProductos(state) {
      state.mensajeError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(cargarProductos.pending, (state) => {
        state.estado = 'cargando';
        state.mensajeError = null;
      })
      .addCase(cargarProductos.fulfilled, (state, action) => {
        state.estado = 'exito';
        state.items = action.payload;
        state.mensajeError = null;
      })
      .addCase(cargarProductos.rejected, (state, action) => {
        state.estado = 'error';
        state.mensajeError = action.payload ?? 'No se pudieron cargar los productos';
      })
      .addCase(crearProducto.pending, (state) => {
        state.guardando = true;
        state.mensajeError = null;
      })
      .addCase(crearProducto.fulfilled, (state, action) => {
        state.guardando = false;
        state.estado = 'exito';
        state.items.push(action.payload);
        state.mensajeError = null;
      })
      .addCase(crearProducto.rejected, (state, action) => {
        state.guardando = false;
        state.mensajeError = action.payload ?? 'No se pudo crear el producto';
      })
      .addCase(actualizarProducto.pending, (state) => {
        state.guardando = true;
        state.mensajeError = null;
      })
      .addCase(actualizarProducto.fulfilled, (state, action) => {
        state.guardando = false;
        state.estado = 'exito';
        const indice = state.items.findIndex((item) => item.id === action.payload.id);
        if (indice !== -1) {
          state.items[indice] = action.payload;
        }
        state.mensajeError = null;
      })
      .addCase(actualizarProducto.rejected, (state, action) => {
        state.guardando = false;
        state.mensajeError = action.payload ?? 'No se pudo actualizar el producto';
      })
      .addCase(darDeBajaProducto.pending, (state) => {
        state.guardando = true;
        state.mensajeError = null;
      })
      .addCase(darDeBajaProducto.fulfilled, (state, action) => {
        state.guardando = false;
        state.estado = 'exito';
        state.items = state.items.filter((item) => item.id !== action.payload.id);
        state.mensajeError = null;
      })
      .addCase(darDeBajaProducto.rejected, (state, action) => {
        state.guardando = false;
        state.mensajeError = action.payload ?? 'No se pudo dar de baja el producto';
      });
  },
});

export const { limpiarErrorProductos } = productosSlice.actions;
export default productosSlice.reducer;
