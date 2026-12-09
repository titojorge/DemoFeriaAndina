import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { ErrorApi } from '../../servicios/http';
import { obtenerResumenVentasApi } from './servicios/ventasApi';
import type { VentaProductoMes } from './tipos';

export type EstadoVentas = 'inicial' | 'cargando' | 'exito' | 'error';

export interface VentasState {
  items: VentaProductoMes[];
  estado: EstadoVentas;
  mensajeError: string | null;
}

const estadoInicial: VentasState = {
  items: [],
  estado: 'inicial',
  mensajeError: null,
};

function obtenerMensajeError(error: unknown): string {
  if (error instanceof ErrorApi) {
    return error.message;
  }
  return 'No se pudo cargar el panel de ventas';
}

export const cargarResumenVentas = createAsyncThunk<
  VentaProductoMes[],
  undefined,
  { rejectValue: string }
>('ventas/cargarResumen', async (_arg, { rejectWithValue }) => {
  try {
    return await obtenerResumenVentasApi();
  } catch (error) {
    return rejectWithValue(obtenerMensajeError(error));
  }
});

const ventasSlice = createSlice({
  name: 'ventas',
  initialState: estadoInicial,
  reducers: {
    limpiarVentas(state) {
      state.items = [];
      state.estado = 'inicial';
      state.mensajeError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(cargarResumenVentas.pending, (state) => {
        state.estado = 'cargando';
        state.mensajeError = null;
      })
      .addCase(cargarResumenVentas.fulfilled, (state, action) => {
        state.estado = 'exito';
        state.items = action.payload;
        state.mensajeError = null;
      })
      .addCase(cargarResumenVentas.rejected, (state, action) => {
        state.estado = 'error';
        state.mensajeError = action.payload ?? 'No se pudo cargar el panel de ventas';
      });
  },
});

export const { limpiarVentas } = ventasSlice.actions;
export default ventasSlice.reducer;
