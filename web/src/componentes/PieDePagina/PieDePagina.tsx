import estilos from './PieDePagina.module.css';

export function PieDePagina() {
  return (
    <footer className={estilos.pie}>
      <div className={estilos.contenido}>
        <p className={estilos.marca}>Feria Andina · Cooperativa Manos de la Quebrada</p>
        <p className={estilos.detalle}>Jujuy, Argentina · Productos locales con identidad cooperativa</p>
      </div>
    </footer>
  );
}
