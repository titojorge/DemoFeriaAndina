# Cheatsheet del equipo · Feria Andina

> Guía rápida de una página para alguien que se suma al proyecto mañana. Completar con aprendizajes reales del equipo a medida que avanzan los sprints (evitar listas genéricas).

## 1. Los 5 prompts o skills que más usamos
1. **Skill `ciclo-historia-usuario`** ([SKILL.md](../.agents/skills/ciclo-historia-usuario/SKILL.md) y [prompts-arranque.md](../.agents/skills/ciclo-historia-usuario/assets/prompts-arranque.md)) — ejecuta las 5 fases (`Diseño → Código → Tests → Docs → Review y CI`) con checkpoints obligatorios.
2. **Skill `debug-error`** ([SKILL.md](../.agents/skills/debug-error/SKILL.md)) — diagnóstico por stack trace, causa raíz, fix mínimo y test de regresión.
3. **Skill `describir-pr`** ([SKILL.md](../.agents/skills/describir-pr/SKILL.md)) — redacta la descripción del PR (qué cambia, por qué, cómo probarlo, riesgos).
4. *(Pendiente: agregar a medida que el equipo adopte más prompts/skills efectivos).*
5. *(Pendiente)*

## 2. Comandos del proyecto (scripts de `npm`)
Definidos en [AGENTS.md](../AGENTS.md) y en `api/package.json` / `web/package.json`:
- `cd api && npm install` — instalar dependencias del backend.
- `cd api && npm run dev` — levantar la API en desarrollo (carga `api/.env` con `--env-file`; `http://localhost:3000`).
- `cd api && npm run build` — compilar TypeScript en modo estricto (`api/dist/`).
- `cd api && npm start` — ejecutar la API compilada (carga `api/.env`).
- `cd api && npm test` — ejecutar pruebas unitarias y de integración (Vitest y Supertest).
- `cd api && npm run lint` — revisar estilo y reglas estrictas de TypeScript (ESLint).
- `cd web && npm install` — instalar dependencias del frontend.
- `cd web && npm run dev` — levantar la web en desarrollo (Vite; `http://localhost:5173`).
- `cd web && npm run build` — compilar TypeScript y generar build de producción.
- `cd web && npm run preview` — previsualizar el build de producción.
- `cd web && npm run test` — ejecutar pruebas de componentes/estado (Vitest + Testing Library).
- `cd web && npm run lint` — revisar estilo y reglas estrictas de TypeScript (ESLint).

## 3. Reglas clave de `AGENTS.md`
- **Dominio en español:** variables, funciones, rutas y entidades (`producto`, `pedido`, `cooperativa`).
- **TypeScript estricto:** prohibido `any`; tipar props, hooks, parámetros y respuestas HTTP.
- **Backend (`/api`):** validar en la puerta (`400` con `{ error }`), `200` con `[]` en listas vacías, `404` si no existe o es de otra cooperativa, `500` genérico sin exponer stack ni `error.message`; persistencia JSON tipada y aislada en `api/data/`; secretos solo en `process.env`.
- **Frontend (`/web`):** Redux Toolkit para estado global sin datos derivados, CSS Modules, `key` estables (nunca `key={index}`), accesibilidad (`alt`, ARIA).
- **Flujo y Git:** una historia por rama (`feature/<issue>-<nombre>`), Conventional Commits, contrato único en `docs/openapi.yaml` revisado por Front y Back, sin `git push` desde agentes y sin mergear con CI en rojo.

## 4. Errores típicos de la IA en este proyecto y cómo detectarlos
| Error típico detectado | Cómo detectarlo antes de mergear |
|---|---|
| Parámetro con valor por defecto en TS (`param = DEFAULT`) que ignora un `undefined` pasado explícitamente | Test unitario del caso borde (base vacía sin semilla) en `api/tests/repositorioJson.test.ts` |
| Test con `.send(null)` en Supertest que falla en `tsc` (tipado estricto) aunque el caso sea válido en runtime | Correr `npm run build` en `api/`; enviar el body JSON nulo de forma tipada (`set('Content-Type','application/json').send('null')`) |
| Asumir que `.env` se carga solo y dejar `JWT_SECRETO` ausente al iniciar la API | Ejecutar `npm run dev`/`npm start` en `api/` con `.env` local; validar `JWT_SECRETO` en entorno/tests (`api/tests/validaciones.test.ts`) |
| Cubrir solo el camino feliz y omitir casos borde de sesión/validación | Listar bordes antes de testear (skill de ciclo) y agregar tests de integración (400/401, token inválido/expirado, payload inconsistente) |
| Olvidar actualizar versionado/changelog SemVer tras fixes y cambios reales | Revisar `CHANGELOG.md` contra commits de la rama y mantener `Unreleased`/versiones (`0.x.y`) coherentes |

## 6. UI web (navegación y carrusel)
- **Rutas por rol (web):** cooperativa `/cooperativa/productos|pedidos|ventas`; comprador `/comprador/catalogo|pedidos`; `/` y `/iniciar-sesion` redirigen según sesión/rol.
- **Carrusel login:** componente `web/src/componentes/CarruselJujuy/` usa imágenes locales en `web/public/` (rutas `/archivo.png`), autoplay continuo con transición slide, controles/indicadores manuales y desactivación por `prefers-reduced-motion`.
- **Regla visual:** al tocar estilos, reutilizar tokens de `web/src/estilos/global.css` y evitar hex hardcodeados nuevos.

## 5. Cuándo no conviene usar la IA
- *(Registrar casos reales del equipo donde hacerlo manual resultó más rápido o confiable que iterar con la IA).*
