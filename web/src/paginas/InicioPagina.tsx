import { useAppDispatch, useAppSelector } from '../app/hooks';
import { cerrarSesion } from '../features/sesion/sesionSlice';
import estilos from './InicioPagina.module.css';

export function InicioPagina() {
  const dispatch = useAppDispatch();
  const { usuario, mensajeError } = useAppSelector((state) => state.sesion);

  if (!usuario) {
    return null;
  }

  return (
    <main className={estilos.contenedor}>
      <section className={estilos.panel} aria-labelledby="titulo-inicio">
        <h1 id="titulo-inicio" className={estilos.titulo}>
          Feria Andina
        </h1>
        <p>
          Sesión iniciada como <strong>{usuario.nombre}</strong> ({usuario.rol}).
        </p>
        <p>
          <strong>Email:</strong> {usuario.email}
        </p>
        {typeof usuario.cooperativaId === 'number' ? (
          <p>
            <strong>Cooperativa ID:</strong> {usuario.cooperativaId}
          </p>
        ) : null}
        {mensajeError ? (
          <p role="alert" className={estilos.error}>
            {mensajeError}
          </p>
        ) : null}
        <button
          type="button"
          className={estilos.boton}
          onClick={() => {
            void dispatch(cerrarSesion());
          }}
        >
          Cerrar sesión
        </button>
      </section>
    </main>
  );
}
