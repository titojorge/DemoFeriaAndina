import { Link } from 'react-router-dom';
import estilos from './NoEncontradaPagina.module.css';

export function NoEncontradaPagina() {
  return (
    <main className={estilos.contenedor}>
      <section className={estilos.panel} aria-labelledby="titulo-no-encontrada">
        <h1 id="titulo-no-encontrada" className={estilos.titulo}>
          Página no encontrada
        </h1>
        <p>La ruta que buscás no existe.</p>
        <Link className={estilos.enlace} to="/">
          Volver al inicio
        </Link>
      </section>
    </main>
  );
}
