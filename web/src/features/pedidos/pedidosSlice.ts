import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { ErrorApi } from '../../servicios/http';
import { confirmarPedidoApi } from './servicios/pedidosApi';
import type { CrearPedidoSolicitud, Pedido } from './tipos';

export type EstadoPedidos = 'inicial' | 'cargando' | 'exito' | 'error';

export interface PedidosState {
  ultimoPedido: Pedido | null;
  estado: EstadoPedidos;
  mensajeError: string | null;
}

const estadoInicial: PedidosState = {
  ultimoPedido: null,
  estado: 'inicial',
  mensajeError: null,
};

function obtenerMensajeError(error: unknown, respaldo: string): string {
  if (error instanceof ErrorApi) {
    return error.message;
  }
  return respaldo;
}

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
      .addCase(confirmarPedido.pending, (state) => {
        state.estado = 'cargando';
        state.mensajeError = null;
      })
      .addCase(confirmarPedido.fulfilled, (state, action) => {
        state.estado = 'exito';
        state.ultimoPedido = action.payload;
        state.mensajeError = null;
      })
      .addCase(confirmarPedido.rejected, (state, action) => {
        state.estado = 'error';
        state.mensajeError = action.payload ?? 'No se pudo confirmar el pedido';
      });
  },
});

export const { limpiarEstadoPedido } = pedidosSlice.actions;
export default pedidosSlice.reducer;
