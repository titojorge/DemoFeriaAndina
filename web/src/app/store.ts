import { configureStore } from '@reduxjs/toolkit';
import productosReducer from '../features/productos/productosSlice';
import sesionReducer from '../features/sesion/sesionSlice';

export const store = configureStore({
  reducer: {
    sesion: sesionReducer,
    productos: productosReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
