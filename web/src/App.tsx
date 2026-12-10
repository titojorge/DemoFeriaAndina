import { useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useAppDispatch } from './app/hooks';
import { DisenoPagina } from './componentes/DisenoPagina/DisenoPagina';
import { obtenerSesionActual } from './features/sesion/sesionSlice';
import { CatalogoCompradorPagina } from './paginas/CatalogoCompradorPagina';
import { LoginPagina } from './paginas/LoginPagina';
import { NoEncontradaPagina } from './paginas/NoEncontradaPagina';
import { PedidosCompradorPagina } from './paginas/PedidosCompradorPagina';
import { PedidosCooperativaPagina } from './paginas/PedidosCooperativaPagina';
import { ProductosCooperativaPagina } from './paginas/ProductosCooperativaPagina';
import { RedireccionInicio } from './paginas/RedireccionInicio';
import { VentasCooperativaPagina } from './paginas/VentasCooperativaPagina';
import { RutaPorRol } from './rutas/RutaPorRol';
import { RutaProtegida } from './rutas/RutaProtegida';
import { RutaPublica } from './rutas/RutaPublica';

function App() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    void dispatch(obtenerSesionActual());
  }, [dispatch]);

  return (
    <Routes>
      <Route element={<DisenoPagina />}>
        <Route element={<RutaPublica />}>
          <Route path="/iniciar-sesion" element={<LoginPagina />} />
        </Route>

        <Route element={<RutaProtegida />}>
          <Route path="/" element={<RedireccionInicio />} />

          <Route path="/cooperativa" element={<RutaPorRol rolPermitido="cooperativa" />}>
            <Route index element={<Navigate to="/cooperativa/productos" replace />} />
            <Route path="productos" element={<ProductosCooperativaPagina />} />
            <Route path="pedidos" element={<PedidosCooperativaPagina />} />
            <Route path="ventas" element={<VentasCooperativaPagina />} />
          </Route>

          <Route path="/comprador" element={<RutaPorRol rolPermitido="comprador" />}>
            <Route index element={<Navigate to="/comprador/catalogo" replace />} />
            <Route path="catalogo" element={<CatalogoCompradorPagina />} />
            <Route path="pedidos" element={<PedidosCompradorPagina />} />
          </Route>
        </Route>

        <Route path="*" element={<NoEncontradaPagina />} />
      </Route>
    </Routes>
  );
}

export default App;
