import { Outlet } from 'react-router-dom';
import { EncabezadoPrincipal } from '../EncabezadoPrincipal/EncabezadoPrincipal';
import { PieDePagina } from '../PieDePagina/PieDePagina';
import estilos from './DisenoPagina.module.css';

export function DisenoPagina() {
  return (
    <div className={estilos.diseno}>
      <EncabezadoPrincipal />
      <main className={estilos.principal}>
        <div className={estilos.contenido}>
          <Outlet />
        </div>
      </main>
      <PieDePagina />
    </div>
  );
}
