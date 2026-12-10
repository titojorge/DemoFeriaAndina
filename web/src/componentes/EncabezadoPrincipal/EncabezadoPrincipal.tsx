import { NavLink } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { cerrarSesion } from '../../features/sesion/sesionSlice';
import estilos from './EncabezadoPrincipal.module.css';

interface EnlaceNavegacion {
  ruta: string;
  etiqueta: string;
}

export function EncabezadoPrincipal() {
  const dispatch = useAppDispatch();
  const usuario = useAppSelector((state) => state.sesion.usuario);

  const enlaces: EnlaceNavegacion[] = usuario?.rol === 'cooperativa'
    ? [
        { ruta: '/cooperativa/productos', etiqueta: 'Productos' },
        { ruta: '/cooperativa/pedidos', etiqueta: 'Pedidos' },
        { ruta: '/cooperativa/ventas', etiqueta: 'Ventas' },
      ]
    : usuario?.rol === 'comprador'
      ? [
          { ruta: '/comprador/catalogo', etiqueta: 'Catálogo' },
          { ruta: '/comprador/pedidos', etiqueta: 'Mis pedidos' },
        ]
      : [];

  return (
    <header className={estilos.encabezado}>
      <div className={estilos.contenido}>
        <div className={estilos.marcaBloque}>
          <p className={estilos.marca}>Feria Andina</p>
          <p className={estilos.contexto}>Cooperativa Manos de la Quebrada · Jujuy</p>
        </div>

        {enlaces.length > 0 ? (
          <nav className={estilos.navegacion} aria-label="Secciones principales">
            {enlaces.map((enlace) => (
              <NavLink
                key={enlace.ruta}
                to={enlace.ruta}
                className={({ isActive }) =>
                  isActive ? `${estilos.enlace} ${estilos.enlaceActivo}` : estilos.enlace
                }
              >
                {enlace.etiqueta}
              </NavLink>
            ))}
          </nav>
        ) : null}

        <div className={estilos.usuarioBloque}>
          {usuario ? (
            <>
              <p className={estilos.usuario}>
                <span className={estilos.usuarioNombre}>{usuario.nombre}</span>
                <span className={estilos.usuarioRol}>
                  {usuario.rol === 'cooperativa' ? 'Cooperativa' : 'Comprador'}
                </span>
              </p>
              <button
                type="button"
                className={estilos.botonSalir}
                onClick={() => {
                  void dispatch(cerrarSesion());
                }}
              >
                Cerrar sesión
              </button>
            </>
          ) : (
            <p className={estilos.usuarioInvitado}>Ingreso a la plataforma</p>
          )}
        </div>
      </div>
    </header>
  );
}
