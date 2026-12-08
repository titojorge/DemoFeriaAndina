import { useState, type SyntheticEvent } from 'react';
import estilos from './LoginFormulario.module.css';

export interface LoginFormularioProps {
  cargando: boolean;
  mensajeError: string | null;
  onEnviar: (credenciales: { email: string; clave: string }) => void;
}

export function LoginFormulario({ cargando, mensajeError, onEnviar }: LoginFormularioProps) {
  const [email, setEmail] = useState('');
  const [clave, setClave] = useState('');

  function manejarEnvio(evento: SyntheticEvent<HTMLFormElement>): void {
    evento.preventDefault();
    onEnviar({ email, clave });
  }

  return (
    <form className={estilos.formulario} onSubmit={manejarEnvio} noValidate>
      <div className={estilos.campo}>
        <label htmlFor="email">Correo electrónico</label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(evento) => { setEmail(evento.target.value); }}
          required
          disabled={cargando}
        />
      </div>

      <div className={estilos.campo}>
        <label htmlFor="clave">Contraseña</label>
        <input
          id="clave"
          name="clave"
          type="password"
          autoComplete="current-password"
          value={clave}
          onChange={(evento) => { setClave(evento.target.value); }}
          required
          disabled={cargando}
        />
      </div>

      {mensajeError ? (
        <p className={estilos.error} role="alert">
          {mensajeError}
        </p>
      ) : null}

      <button className={estilos.boton} type="submit" disabled={cargando}>
        {cargando ? 'Ingresando…' : 'Ingresar'}
      </button>
    </form>
  );
}
