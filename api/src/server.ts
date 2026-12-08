import { crearRepositorioJson } from '../data/repositorioJson.js';
import { crearApp } from './app.js';
import { obtenerConfiguracionEntorno } from './config/entorno.js';

async function iniciarServidor(): Promise<void> {
  const config = obtenerConfiguracionEntorno();
  const repositorio = crearRepositorioJson(config.rutaDatos);

  await repositorio.inicializar();

  const app = crearApp({
    origenCors: config.origenCors,
    repositorio,
    jwtSecreto: config.jwtSecreto,
    entorno: config.entorno,
  });

  app.listen(config.puerto, () => {
    console.log(
      `[feria-andina-api] Servidor escuchando en http://localhost:${config.puerto}`,
    );
  });
}

void iniciarServidor().catch((error: unknown) => {
  console.error('[feria-andina-api] No se pudo iniciar el servidor:', error);
  process.exit(1);
});
