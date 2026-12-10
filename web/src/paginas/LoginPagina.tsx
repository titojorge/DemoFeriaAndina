import { useAppDispatch, useAppSelector } from '../app/hooks';
import { CarruselJujuy } from '../componentes/CarruselJujuy/CarruselJujuy';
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
    <div className={estilos.contenedor}>
      <section className={estilos.panelAcceso} aria-labelledby="titulo-login">
        <p className={estilos.eyebrow}>Ingreso</p>
        <h1 id="titulo-login" className={estilos.titulo}>
          Feria Andina
        </h1>
        <p className={estilos.subtitulo}>
          Ingresá con tu cuenta.
        </p>
        <LoginFormulario cargando={cargando} mensajeError={mensajeError} onEnviar={manejarEnvio} />
      </section>

      <CarruselJujuy />
    </div>
  );
}
