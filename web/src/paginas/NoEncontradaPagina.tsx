import { Link } from 'react-router-dom';
import estilos from './NoEncontradaPagina.module.css';

export function NoEncontradaPagina() {
  return (
    <section className={estilos.panel} aria-labelledby="titulo-no-encontrada">
      <p className={estilos.eyebrow}>Error 404</p>
      <h1 id="titulo-no-encontrada" className={estilos.titulo}>
        Página no encontrada
      </h1>
      <p className={estilos.mensaje}>La ruta que buscás no existe o fue movida.</p>
      <Link className={estilos.enlace} to="/">
        Volver al inicio
      </Link>
    </section>
  );
}
