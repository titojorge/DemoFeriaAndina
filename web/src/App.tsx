import { useEffect } from 'react';
import { Route, Routes } from 'react-router-dom';
import { useAppDispatch } from './app/hooks';
import { obtenerSesionActual } from './features/sesion/sesionSlice';
import { InicioPagina } from './paginas/InicioPagina';
import { LoginPagina } from './paginas/LoginPagina';
import { NoEncontradaPagina } from './paginas/NoEncontradaPagina';
import { RutaProtegida } from './rutas/RutaProtegida';
import { RutaPublica } from './rutas/RutaPublica';

function App() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    void dispatch(obtenerSesionActual());
  }, [dispatch]);

  return (
    <Routes>
      <Route element={<RutaPublica />}>
        <Route path="/iniciar-sesion" element={<LoginPagina />} />
      </Route>
      <Route element={<RutaProtegida />}>
        <Route path="/" element={<InicioPagina />} />
      </Route>
      <Route path="*" element={<NoEncontradaPagina />} />
    </Routes>
  );
}

export default App;
