import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { PanelVentas } from '../componentes/PanelVentas/PanelVentas';
import { cargarResumenVentas } from '../features/ventas/ventasSlice';
import estilos from './PaginaSeccion.module.css';

export function VentasCooperativaPagina() {
  const dispatch = useAppDispatch();
  const { items: ventas, estado, mensajeError } = useAppSelector((state) => state.ventas);

  useEffect(() => {
    void dispatch(cargarResumenVentas());
  }, [dispatch]);

  return (
    <section className={estilos.seccion} aria-labelledby="titulo-ventas-cooperativa">
      <div className={estilos.encabezadoSeccion}>
        <p className={estilos.eyebrow}>Cooperativa</p>
        <h1 id="titulo-ventas-cooperativa" className={estilos.titulo}>
          Ventas por producto y mes
        </h1>
        <p className={estilos.descripcion}>
          Consultá la evolución de tus ventas y revisá el detalle por período.
        </p>
      </div>

      <PanelVentas
        ventas={ventas}
        cargando={estado === 'cargando' || estado === 'inicial'}
        mensajeError={mensajeError}
      />
    </section>
  );
}
