import { configureStore } from '@reduxjs/toolkit';
import pedidosReducer from '../features/pedidos/pedidosSlice';
import productosReducer from '../features/productos/productosSlice';
import sesionReducer from '../features/sesion/sesionSlice';

export const store = configureStore({
  reducer: {
    sesion: sesionReducer,
    productos: productosReducer,
    pedidos: pedidosReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
