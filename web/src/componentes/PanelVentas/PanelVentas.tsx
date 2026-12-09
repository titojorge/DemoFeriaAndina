import { useMemo, useState } from 'react';
import {
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
  type ChartData,
  type ChartOptions,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import type { VentaProductoMes } from '../../features/ventas/tipos';
import estilos from './PanelVentas.module.css';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend);

export interface PanelVentasProps {
  ventas: VentaProductoMes[];
  cargando: boolean;
  mensajeError: string | null;
}

const NOMBRES_MESES: Record<string, string> = {
  '01': 'Enero',
  '02': 'Febrero',
  '03': 'Marzo',
  '04': 'Abril',
  '05': 'Mayo',
  '06': 'Junio',
  '07': 'Julio',
  '08': 'Agosto',
  '09': 'Septiembre',
  '10': 'Octubre',
  '11': 'Noviembre',
  '12': 'Diciembre',
};

const NOMBRES_MESES_CORTOS: Record<string, string> = {
  '01': 'Ene',
  '02': 'Feb',
  '03': 'Mar',
  '04': 'Abr',
  '05': 'May',
  '06': 'Jun',
  '07': 'Jul',
  '08': 'Ago',
  '09': 'Sep',
  '10': 'Oct',
  '11': 'Nov',
  '12': 'Dic',
};

const PALETA = ['#7a4b2d', '#2f6f4e', '#3b5b8c', '#9b2c2c', '#8a6d1f', '#6b4c8a'];

const FORMATO_NUMERO = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 });

function formatearMoneda(valor: number): string {
  return `$${FORMATO_NUMERO.format(valor)}`;
}

function formatearMes(mesIso: string): string {
  const [anio, numeroMes] = mesIso.split('-');
  const nombreMes = numeroMes ? NOMBRES_MESES[numeroMes] : undefined;
  if (anio && nombreMes) {
    return `${nombreMes} ${anio}`;
  }
  return mesIso;
}

function formatearMesCorto(mesIso: string): string {
  const [anio, numeroMes] = mesIso.split('-');
  const nombreMes = numeroMes ? NOMBRES_MESES_CORTOS[numeroMes] : undefined;
  if (anio && nombreMes) {
    return `${nombreMes} ${anio.slice(2)}`;
  }
  return mesIso;
}

interface GrupoMes {
  mes: string;
  totalMes: number;
  productos: VentaProductoMes[];
}

function agruparPorMes(ventas: VentaProductoMes[]): GrupoMes[] {
  const mapa = new Map<string, GrupoMes>();

  for (const venta of ventas) {
    const grupo = mapa.get(venta.mes);
    if (grupo) {
      grupo.totalMes += venta.totalVendido;
      grupo.productos.push(venta);
    } else {
      mapa.set(venta.mes, {
        mes: venta.mes,
        totalMes: venta.totalVendido,
        productos: [venta],
      });
    }
  }

  return Array.from(mapa.values()).sort((a, b) => b.mes.localeCompare(a.mes));
}

interface FiltrosVentas {
  producto: string;
  anio: string;
  mes: string;
}

const FILTROS_INICIALES: FiltrosVentas = { producto: 'todos', anio: 'todos', mes: 'todos' };

export function PanelVentas({ ventas, cargando, mensajeError }: PanelVentasProps) {
  const [filtros, setFiltros] = useState<FiltrosVentas>(FILTROS_INICIALES);

  const productosDisponibles = useMemo(() => {
    const mapa = new Map<number, string>();
    for (const venta of ventas) {
      mapa.set(venta.productoId, venta.nombreProducto);
    }
    return Array.from(mapa.entries()).sort((a, b) => a[1].localeCompare(b[1]));
  }, [ventas]);

  const aniosDisponibles = useMemo(
    () => Array.from(new Set(ventas.map((venta) => venta.mes.slice(0, 4)))).sort().reverse(),
    [ventas],
  );

  const mesesDisponibles = useMemo(
    () => Array.from(new Set(ventas.map((venta) => venta.mes.slice(5, 7)))).sort(),
    [ventas],
  );

  const ventasFiltradas = useMemo(
    () =>
      ventas.filter((venta) => {
        const coincideProducto =
          filtros.producto === 'todos' || String(venta.productoId) === filtros.producto;
        const coincideAnio = filtros.anio === 'todos' || venta.mes.slice(0, 4) === filtros.anio;
        const coincideMes = filtros.mes === 'todos' || venta.mes.slice(5, 7) === filtros.mes;
        return coincideProducto && coincideAnio && coincideMes;
      }),
    [ventas, filtros],
  );

  const hayFiltrosActivos =
    filtros.producto !== 'todos' || filtros.anio !== 'todos' || filtros.mes !== 'todos';

  const series = useMemo(() => {
    const meses = Array.from(new Set(ventasFiltradas.map((venta) => venta.mes))).sort();
    const porProducto = new Map<number, { nombre: string; filas: VentaProductoMes[] }>();

    for (const venta of ventasFiltradas) {
      const grupo = porProducto.get(venta.productoId);
      if (grupo) {
        grupo.filas.push(venta);
      } else {
        porProducto.set(venta.productoId, {
          nombre: venta.nombreProducto,
          filas: [venta],
        });
      }
    }

    const agrupados = Array.from(porProducto.values()).sort((a, b) =>
      a.nombre.localeCompare(b.nombre),
    );

    const datos: ChartData<'line'> = {
      labels: meses.map(formatearMesCorto),
      datasets: agrupados.map((grupo, indice) => {
        const totalesPorMes = new Map(
          grupo.filas.map((fila) => [fila.mes, fila.totalVendido] as const),
        );
        const color = PALETA[indice % PALETA.length];
        return {
          label: grupo.nombre,
          data: meses.map((mes) => totalesPorMes.get(mes) ?? 0),
          borderColor: color,
          backgroundColor: color,
          tension: 0.35,
          borderWidth: 2,
          pointRadius: 3,
          pointHoverRadius: 5,
        };
      }),
    };

    const opciones: ChartOptions<'line'> = {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: {
          display: true,
          position: 'bottom',
          labels: { usePointStyle: true, boxWidth: 8, padding: 14 },
        },
        tooltip: {
          callbacks: {
            label: (contexto) =>
              `${contexto.dataset.label ?? ''}: ${formatearMoneda(contexto.parsed.y ?? 0)}`,
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { maxRotation: 0, autoSkipPadding: 12 },
        },
        y: {
          beginAtZero: true,
          ticks: { callback: (valor) => formatearMoneda(Number(valor)) },
        },
      },
    };

    const totalVendido = ventasFiltradas.reduce(
      (acumulado, venta) => acumulado + venta.totalVendido,
      0,
    );
    const totalUnidades = ventasFiltradas.reduce(
      (acumulado, venta) => acumulado + venta.cantidadVendida,
      0,
    );

    return {
      datos,
      opciones,
      meses,
      productos: porProducto.size,
      totalVendido,
      totalUnidades,
    };
  }, [ventasFiltradas]);

  function actualizarFiltro(clave: keyof FiltrosVentas, valor: string): void {
    setFiltros((actuales) => ({ ...actuales, [clave]: valor }));
  }

  function limpiarFiltros(): void {
    setFiltros(FILTROS_INICIALES);
  }

  if (cargando) {
    return (
      <p className={estilos.estado} aria-live="polite">
        Cargando panel de ventas…
      </p>
    );
  }

  if (mensajeError) {
    return (
      <p className={estilos.error} role="alert">
        {mensajeError}
      </p>
    );
  }

  if (ventas.length === 0) {
    return <p className={estilos.estado}>Todavía no registrás ventas.</p>;
  }

  const grupos = agruparPorMes(ventasFiltradas);
  const primerMes = series.meses[0];
  const ultimoMes = series.meses[series.meses.length - 1];
  const resumenGrafico =
    primerMes && ultimoMes
      ? `Evolución mensual de ventas entre ${formatearMes(primerMes)} y ${formatearMes(ultimoMes)}: ${formatearMoneda(series.totalVendido)} en total.`
      : 'Evolución mensual de ventas.';

  return (
    <div className={estilos.contenedor} aria-label="Resumen de ventas por producto y por mes">
      <div className={estilos.filtros} role="group" aria-label="Filtros del panel de ventas">
        <label className={estilos.campo}>
          <span className={estilos.etiqueta}>Producto</span>
          <select
            className={estilos.selector}
            value={filtros.producto}
            onChange={(evento) => {
              actualizarFiltro('producto', evento.target.value);
            }}
          >
            <option value="todos">Todos los productos</option>
            {productosDisponibles.map(([id, nombre]) => (
              <option key={id} value={String(id)}>
                {nombre}
              </option>
            ))}
          </select>
        </label>

        <label className={estilos.campo}>
          <span className={estilos.etiqueta}>Año</span>
          <select
            className={estilos.selector}
            value={filtros.anio}
            onChange={(evento) => {
              actualizarFiltro('anio', evento.target.value);
            }}
          >
            <option value="todos">Todos los años</option>
            {aniosDisponibles.map((anio) => (
              <option key={anio} value={anio}>
                {anio}
              </option>
            ))}
          </select>
        </label>

        <label className={estilos.campo}>
          <span className={estilos.etiqueta}>Mes</span>
          <select
            className={estilos.selector}
            value={filtros.mes}
            onChange={(evento) => {
              actualizarFiltro('mes', evento.target.value);
            }}
          >
            <option value="todos">Todos los meses</option>
            {mesesDisponibles.map((mes) => (
              <option key={mes} value={mes}>
                {NOMBRES_MESES[mes] ?? mes}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          className={estilos.botonLimpiar}
          onClick={limpiarFiltros}
          disabled={!hayFiltrosActivos}
        >
          Limpiar filtros
        </button>
      </div>

      {ventasFiltradas.length === 0 ? (
        <div className={estilos.sinResultados} role="status">
          <p className={estilos.sinResultadosTitulo}>No hay ventas para los filtros seleccionados.</p>
          <p className={estilos.sinResultadosTexto}>
            Probá con otro producto, año o mes para ver la evolución de tus ventas.
          </p>
          <button type="button" className={estilos.botonLimpiar} onClick={limpiarFiltros}>
            Limpiar filtros
          </button>
        </div>
      ) : (
        <>
          <dl className={estilos.indicadores}>
            <div className={estilos.indicador}>
              <dt className={estilos.indicadorEtiqueta}>Total vendido</dt>
              <dd className={estilos.indicadorValor}>{formatearMoneda(series.totalVendido)}</dd>
            </div>
            <div className={estilos.indicador}>
              <dt className={estilos.indicadorEtiqueta}>Unidades vendidas</dt>
              <dd className={estilos.indicadorValor}>{FORMATO_NUMERO.format(series.totalUnidades)}</dd>
            </div>
            <div className={estilos.indicador}>
              <dt className={estilos.indicadorEtiqueta}>Productos con ventas</dt>
              <dd className={estilos.indicadorValor}>{series.productos}</dd>
            </div>
            <div className={estilos.indicador}>
              <dt className={estilos.indicadorEtiqueta}>Meses con ventas</dt>
              <dd className={estilos.indicadorValor}>{series.meses.length}</dd>
            </div>
          </dl>

          <figure className={estilos.grafico}>
            <figcaption className={estilos.graficoLeyenda}>
              Línea de tiempo · total vendido por mes
            </figcaption>
            <div className={estilos.lienzo} role="img" aria-label={resumenGrafico}>
              <Line data={series.datos} options={series.opciones} />
            </div>
          </figure>

          {grupos.map((grupo) => (
            <article key={grupo.mes} className={estilos.bloqueMes}>
              <header className={estilos.cabeceraMes}>
                <h3 className={estilos.mesTitulo}>{formatearMes(grupo.mes)}</h3>
                <span className={estilos.totalMes}>
                  Total del mes: {formatearMoneda(grupo.totalMes)}
                </span>
              </header>

              <ul className={estilos.lista}>
                {grupo.productos.map((venta) => (
                  <li
                    key={`${venta.mes}-${String(venta.productoId)}`}
                    className={estilos.tarjeta}
                  >
                    <strong className={estilos.productoNombre}>{venta.nombreProducto}</strong>
                    <div className={estilos.metricas}>
                      <span>Unidades: {String(venta.cantidadVendida)}</span>
                      <span className={estilos.monto}>
                        Subtotal: {formatearMoneda(venta.totalVendido)}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </>
      )}
    </div>
  );
}
