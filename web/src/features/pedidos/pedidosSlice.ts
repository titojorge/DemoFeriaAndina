import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { ErrorApi } from '../../servicios/http';
import {
  cambiarEstadoPedidoApi,
  confirmarPedidoApi,
  listarPedidosApi,
} from './servicios/pedidosApi';
import type {
  CambiarEstadoPedidoSolicitud,
  CrearPedidoSolicitud,
  Pedido,
} from './tipos';

export type EstadoPedidos = 'inicial' | 'cargando' | 'exito' | 'error';

export interface PedidosState {
  ultimoPedido: Pedido | null;
  estado: EstadoPedidos;
  mensajeError: string | null;
  lista: Pedido[];
  estadoLista: EstadoPedidos;
  actualizandoId: number | null;
  errorLista: string | null;
}

const estadoInicial: PedidosState = {
  ultimoPedido: null,
  estado: 'inicial',
  mensajeError: null,
  lista: [],
  estadoLista: 'inicial',
  actualizandoId: null,
  errorLista: null,
};

function obtenerMensajeError(error: unknown, respaldo: string): string {
  if (error instanceof ErrorApi) {
    return error.message;
  }
  return respaldo;
}

export const cargarPedidos = createAsyncThunk<
  Pedido[],
  undefined,
  { rejectValue: string }
>('pedidos/cargar', async (_arg, { rejectWithValue }) => {
  try {
    return await listarPedidosApi();
  } catch (error) {
    return rejectWithValue(obtenerMensajeError(error, 'No se pudieron cargar los pedidos'));
  }
});

export const confirmarPedido = createAsyncThunk<
  Pedido,
  CrearPedidoSolicitud,
  { rejectValue: string }
>('pedidos/confirmar', async (solicitud, { rejectWithValue }) => {
  try {
    return await confirmarPedidoApi(solicitud);
  } catch (error) {
    return rejectWithValue(obtenerMensajeError(error, 'No se pudo confirmar el pedido'));
  }
});

export const cambiarEstadoPedido = createAsyncThunk<
  Pedido,
  { id: number; solicitud: CambiarEstadoPedidoSolicitud },
  { rejectValue: string }
>('pedidos/cambiarEstado', async ({ id, solicitud }, { rejectWithValue }) => {
  try {
    return await cambiarEstadoPedidoApi(id, solicitud);
  } catch (error) {
    return rejectWithValue(
      obtenerMensajeError(error, 'No se pudo actualizar el estado del pedido'),
    );
  }
});

const pedidosSlice = createSlice({
  name: 'pedidos',
  initialState: estadoInicial,
  reducers: {
    limpiarEstadoPedido(state) {
      state.estado = 'inicial';
      state.mensajeError = null;
      state.ultimoPedido = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(cargarPedidos.pending, (state) => {
        state.estadoLista = 'cargando';
        state.errorLista = null;
      })
      .addCase(cargarPedidos.fulfilled, (state, action) => {
        state.estadoLista = 'exito';
        state.lista = action.payload;
        state.errorLista = null;
      })
      .addCase(cargarPedidos.rejected, (state, action) => {
        state.estadoLista = 'error';
        state.errorLista = action.payload ?? 'No se pudieron cargar los pedidos';
      })
      .addCase(confirmarPedido.pending, (state) => {
        state.estado = 'cargando';
        state.mensajeError = null;
      })
      .addCase(confirmarPedido.fulfilled, (state, action) => {
        state.estado = 'exito';
        state.ultimoPedido = action.payload;
        state.mensajeError = null;
        const yaExiste = state.lista.some((pedido) => pedido.id === action.payload.id);
        if (!yaExiste) {
          state.lista.unshift(action.payload);
        }
      })
      .addCase(confirmarPedido.rejected, (state, action) => {
        state.estado = 'error';
        state.mensajeError = action.payload ?? 'No se pudo confirmar el pedido';
      })
      .addCase(cambiarEstadoPedido.pending, (state, action) => {
        state.actualizandoId = action.meta.arg.id;
        state.errorLista = null;
      })
      .addCase(cambiarEstadoPedido.fulfilled, (state, action) => {
        state.actualizandoId = null;
        state.errorLista = null;
        const indice = state.lista.findIndex((pedido) => pedido.id === action.payload.id);
        if (indice >= 0) {
          state.lista[indice] = action.payload;
        }
      })
      .addCase(cambiarEstadoPedido.rejected, (state, action) => {
        state.actualizandoId = null;
        state.errorLista =
          action.payload ?? 'No se pudo actualizar el estado del pedido';
      });
  },
});

export const { limpiarEstadoPedido } = pedidosSlice.actions;
export default pedidosSlice.reducer;
