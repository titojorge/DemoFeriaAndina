import { useAppDispatch, useAppSelector } from '../app/hooks';
import { LoginFormulario } from '../componentes/LoginFormulario/LoginFormulario';
import { iniciarSesion } from '../features/sesion/sesionSlice';
import estilos from './LoginPagina.module.css';

export function LoginPagina() {
  const dispatch = useAppDispatch();
  const estado = useAppSelector((state) => state.sesion.estado);
  const mensajeError = useAppSelector((state) => state.sesion.mensajeError);
  const cargando = estado === 'cargando';

  function manejarEnvio(credenciales: { email: string; clave: string }): void {
    void dispatch(iniciarSesion(credenciales));
  }

  return (
    <main className={estilos.contenedor}>
      <section className={estilos.panel} aria-labelledby="titulo-login">
        <h1 id="titulo-login" className={estilos.titulo}>
          Feria Andina
        </h1>
        <p className={estilos.subtitulo}>Ingresá con tu cuenta para continuar.</p>
        <LoginFormulario cargando={cargando} mensajeError={mensajeError} onEnviar={manejarEnvio} />
      </section>
    </main>
  );
}
