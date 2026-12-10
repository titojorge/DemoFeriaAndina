# Cheatsheet del equipo · Feria Andina

> Guía rápida de una página para alguien que se suma al proyecto mañana. Completar con aprendizajes reales del equipo a medida que avanzan los sprints (evitar listas genéricas).

## 1. Los 5 prompts o skills que más usamos
1. **Skill `ciclo-historia-usuario`** ([SKILL.md](../.agents/skills/ciclo-historia-usuario/SKILL.md) y [prompts-arranque.md](../.agents/skills/ciclo-historia-usuario/assets/prompts-arranque.md)) — ejecuta las 5 fases (`Diseño → Código → Tests → Docs → Review y CI`) con checkpoints obligatorios.
2. **Skill `debug-error`** ([SKILL.md](../.agents/skills/debug-error/SKILL.md)) — diagnóstico por stack trace, causa raíz, fix mínimo y test de regresión.
3. **Skill `describir-pr`** ([SKILL.md](../.agents/skills/describir-pr/SKILL.md)) — redacta la descripción del PR (qué cambia, por qué, cómo probarlo, riesgos).
4. **Skill `diseño-ui-feria-andina`** ([SKILL.md](../.agents/skills/diseño-ui-feria-andina/SKILL.md)) — Analiza y propone UI/UX que sean compatibles con la estetica definida de feria andina.
5. **Prompt `Sos un dev senior con experiencia en testing y QA, necesito que me listes casos bordes no contemplados en el desarrollo de la fase 2 actual de @ciclo-historia-usuario, y categorizalos dependiendo del nivel de urgencia e importancia, ejecuta modo plan`** — lista los casos bordes no contemplados en el desarrollo del codigo de la fase 2 de `ciclo-historia-usuario`.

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

## 5. Cuándo no conviene usar la IA
- Al crear un PR en Github. La pagina de Github te ofrece una interfaz intuitiva para realizar el PR de manera rapida.
- Al testear el funcionamiento de la pagina web funcional. Es mejor inicializar el servidor /api y /web y uno mismo revisar que el flujo de las funcionalidades funcionen correctamente.
- Toma de decisiones del contrato de endpoints `docs/openapi.yaml` y de respuestas a errores.
- Manejo de tableros en Github Projects.
