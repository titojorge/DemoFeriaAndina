import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { ErrorApi } from '../../servicios/http';
import { cerrarSesionApi, iniciarSesionApi, obtenerSesionActualApi } from './servicios/sesionApi';
import type { LoginSolicitud, UsuarioPublico } from './tipos';

export type EstadoSesion = 'inicial' | 'cargando' | 'autenticado' | 'no-autenticado' | 'error';

export interface SesionState {
  usuario: UsuarioPublico | null;
  estado: EstadoSesion;
  mensajeError: string | null;
  sesionVerificada: boolean;
}

const estadoInicial: SesionState = {
  usuario: null,
  estado: 'inicial',
  mensajeError: null,
  sesionVerificada: false,
};

function obtenerMensajeError(error: unknown): string {
  if (error instanceof ErrorApi) {
    return error.message;
  }
  return 'No se pudo completar la operación';
}

export const iniciarSesion = createAsyncThunk<UsuarioPublico, LoginSolicitud, { rejectValue: string }>(
  'sesion/iniciar',
  async (solicitud, { rejectWithValue }) => {
    try {
      return await iniciarSesionApi(solicitud);
    } catch (error) {
      return rejectWithValue(obtenerMensajeError(error));
    }
  },
);

export const obtenerSesionActual = createAsyncThunk<UsuarioPublico | null, undefined, { rejectValue: string }>(
  'sesion/obtenerActual',
  async (_arg, { rejectWithValue }) => {
    try {
      return await obtenerSesionActualApi();
    } catch (error) {
      if (error instanceof ErrorApi && error.estado === 401) {
        return null;
      }
      return rejectWithValue(obtenerMensajeError(error));
    }
  },
);

export const cerrarSesion = createAsyncThunk<undefined, undefined, { rejectValue: string }>(
  'sesion/cerrar',
  async (_arg, { rejectWithValue }) => {
    try {
      await cerrarSesionApi();
      return undefined;
    } catch (error) {
      return rejectWithValue(obtenerMensajeError(error));
    }
  },
);

const sesionSlice = createSlice({
  name: 'sesion',
  initialState: estadoInicial,
  reducers: {
    limpiarErrorSesion(state) {
      state.mensajeError = null;
      if (state.estado === 'error' && !state.usuario) {
        state.estado = 'no-autenticado';
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(iniciarSesion.pending, (state) => {
        state.estado = 'cargando';
        state.mensajeError = null;
      })
      .addCase(iniciarSesion.fulfilled, (state, action) => {
        state.estado = 'autenticado';
        state.usuario = action.payload;
        state.mensajeError = null;
      })
      .addCase(iniciarSesion.rejected, (state, action) => {
        state.estado = 'error';
        state.usuario = null;
        state.mensajeError = action.payload ?? 'Credenciales inválidas';
      })
      .addCase(obtenerSesionActual.pending, (state) => {
        state.estado = 'cargando';
        state.mensajeError = null;
      })
      .addCase(obtenerSesionActual.fulfilled, (state, action) => {
        state.sesionVerificada = true;
        if (action.payload) {
          state.estado = 'autenticado';
          state.usuario = action.payload;
        } else {
          state.estado = 'no-autenticado';
          state.usuario = null;
        }
        state.mensajeError = null;
      })
      .addCase(obtenerSesionActual.rejected, (state, action) => {
        state.sesionVerificada = true;
        state.estado = 'error';
        state.usuario = null;
        state.mensajeError = action.payload ?? 'No se pudo verificar la sesión';
      })
      .addCase(cerrarSesion.pending, (state) => {
        state.estado = 'cargando';
        state.mensajeError = null;
      })
      .addCase(cerrarSesion.fulfilled, (state) => {
        state.estado = 'no-autenticado';
        state.usuario = null;
        state.mensajeError = null;
      })
      .addCase(cerrarSesion.rejected, (state, action) => {
        state.estado = 'error';
        state.mensajeError = action.payload ?? 'No se pudo cerrar la sesión';
      });
  },
});

export const { limpiarErrorSesion } = sesionSlice.actions;
export default sesionSlice.reducer;
