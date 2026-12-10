import { useEffect, useState } from 'react';
import estilos from './CarruselJujuy.module.css';

interface DiapositivaJujuy {
  src: string;
  titulo: string;
  descripcion: string;
  alt: string;
}

const DIAPOSITIVAS: DiapositivaJujuy[] = [
  {
    src: '/purmamarca1.png',
    titulo: 'Purmamarca',
    descripcion: 'Cerros de colores y paisaje de la Quebrada.',
    alt: 'Paisaje de Purmamarca, Jujuy, con cerros de colores.',
  },
  {
    src: '/tilcara1.png',
    titulo: 'Tilcara',
    descripcion: 'Cultura viva y tradición del norte jujeño.',
    alt: 'Vista de Tilcara, Jujuy, entre cerros y construcciones tradicionales.',
  },
  {
    src: '/tilcara2.png',
    titulo: 'Tilcara',
    descripcion: 'Artesanía y territorio que inspiran a la feria.',
    alt: 'Paisaje de Tilcara, Jujuy, representando la cultura local.',
  },
  {
    src: '/humahuaca1.png',
    titulo: 'Humahuaca',
    descripcion: 'Patrimonio, historia y colores de altura.',
    alt: 'Vista de Humahuaca, Jujuy, con su entorno serrano.',
  },
  {
    src: '/humahuaca2.png',
    titulo: 'Humahuaca',
    descripcion: 'Identidad andina en cada rincón.',
    alt: 'Paisaje urbano y natural de Humahuaca, Jujuy.',
  },
  {
    src: '/salinas1.png',
    titulo: 'Salinas Grandes',
    descripcion: 'Horizonte blanco y luz abierta de Jujuy.',
    alt: 'Salinas Grandes de Jujuy con horizonte amplio.',
  },
  {
    src: '/salinas2.png',
    titulo: 'Salinas Grandes',
    descripcion: 'Un paisaje único de la Puna jujeña.',
    alt: 'Vista de las Salinas Grandes en Jujuy.',
  },
  {
    src: '/huancar1.png',
    titulo: 'Hornocal de Huancar',
    descripcion: 'Montañas y texturas que acompañan nuestra tierra.',
    alt: 'Paisaje del Hornocal en Huancar, Jujuy.',
  },
];

const INTERVALO_AUTOMATICO_MS = 5000;

export function CarruselJujuy() {
  const [indiceActivo, setIndiceActivo] = useState(0);
  const [prefiereMovimientoReducido, setPrefiereMovimientoReducido] = useState(false);

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') {
      return;
    }

    const consulta = window.matchMedia('(prefers-reduced-motion: reduce)');
    const actualizarPreferencia = (): void => {
      setPrefiereMovimientoReducido(consulta.matches);
    };

    actualizarPreferencia();
    consulta.addEventListener('change', actualizarPreferencia);
    return () => {
      consulta.removeEventListener('change', actualizarPreferencia);
    };
  }, []);

  useEffect(() => {
    if (prefiereMovimientoReducido) {
      return;
    }

    const id = window.setInterval(() => {
      setIndiceActivo((actual) => (actual + 1) % DIAPOSITIVAS.length);
    }, INTERVALO_AUTOMATICO_MS);

    return () => {
      window.clearInterval(id);
    };
  }, [prefiereMovimientoReducido]);

  function irA(indice: number): void {
    setIndiceActivo(indice);
  }

  function irAnterior(): void {
    setIndiceActivo((actual) => (actual - 1 + DIAPOSITIVAS.length) % DIAPOSITIVAS.length);
  }

  function irSiguiente(): void {
    setIndiceActivo((actual) => (actual + 1) % DIAPOSITIVAS.length);
  }

  const diapositivaActual = DIAPOSITIVAS[indiceActivo];

  return (
    <section className={estilos.carrusel} aria-roledescription="carrusel" aria-label="Paisajes de Jujuy">
      <div className={estilos.encabezado}>
        <p className={estilos.eyebrow}>Jujuy, Argentina</p>
        <h2 className={estilos.titulo}>Paisajes que acompañan nuestra feria</h2>
      </div>

      <div className={estilos.marco}>
        <div className={estilos.ventana}>
          <div
            className={estilos.pista}
            style={{ transform: `translateX(-${String(indiceActivo * 100)}%)` }}
          >
            {DIAPOSITIVAS.map((diapositiva, indice) => (
              <figure className={estilos.diapositiva} key={diapositiva.src}>
                <img
                  src={diapositiva.src}
                  alt={diapositiva.alt}
                  className={estilos.imagen}
                  loading={indice === 0 ? 'eager' : 'lazy'}
                  draggable={false}
                />
                <figcaption className={estilos.pieImagen}>
                  <p className={estilos.lugar}>{diapositiva.titulo}</p>
                  <p className={estilos.descripcion}>{diapositiva.descripcion}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>

      <div className={estilos.controles}>
        <button type="button" className={estilos.botonControl} onClick={irAnterior}>
          Anterior
        </button>
        <p className={estilos.contador} aria-live="polite">
          Imagen {indiceActivo + 1} de {DIAPOSITIVAS.length}
        </p>
        <button type="button" className={estilos.botonControl} onClick={irSiguiente}>
          Siguiente
        </button>
      </div>

      <div className={estilos.indicadores} aria-label="Elegir imagen">
        {DIAPOSITIVAS.map((diapositiva, indice) => {
          const esActiva = indice === indiceActivo;
          return (
            <button
              key={diapositiva.src}
              type="button"
              className={esActiva ? `${estilos.indicador} ${estilos.indicadorActivo}` : estilos.indicador}
              aria-label={`Ver imagen ${String(indice + 1)}: ${diapositiva.titulo}`}
              aria-pressed={esActiva}
              onClick={() => {
                irA(indice);
              }}
            />
          );
        })}
      </div>

      <p className={estilos.notaMovimiento} aria-live="polite">
        {prefiereMovimientoReducido
          ? 'Reproducción automática desactivada por preferencia de movimiento reducido.'
          : `Mostrando ${diapositivaActual.titulo}. La imagen cambia automáticamente cada 5 segundos.`}
      </p>
    </section>
  );
}
