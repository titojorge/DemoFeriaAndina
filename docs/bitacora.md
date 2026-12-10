# Bitácora de sesiones con IA · Feria Andina

> **Convención:** una entrada por decisión importante (no por cada prompt). Indicar en `Quién` el nombre y apellido de la persona que completa el registro y documentar también ajustes o descartes.

<details>
<summary>Plantilla para nuevas entradas</summary>

```markdown
## AAAA-MM-DD · Título de la decisión (#issue)
- Quién: Nombre Apellido
- Herramienta: Copilot / Cursor / Antigravity / ...
- Prompt (resumido o link a la skill): ...
- Qué propuso la IA: ...
- Decisión: 🟢 aceptado / 🟡 ajustado / 🔴 descartado
- Por qué: ...
- Cómo lo verificamos: test, review, prueba manual
```

</details>

## 2026-12-04 · Historias de usuario RF1–RF5 y backlog inicial (RF1–RF5)
- Quién: Todo el equipo de trabajo
- Herramienta: Antigravity
- Prompt (resumido o link a la skill): Como Product Owner de Feria Andina, convertir los requerimientos RF1 a RF5 de `docs/Requerimientos-funcionales.docx` en historias de usuario («Como [rol], quiero [acción], para [beneficio]») con 2 o 3 criterios de aceptación verificables y estimación (`S`, `M` o `L`), sin agregar funcionalidades fuera del documento y alineado a `AGENTS.md` (`/plan`).
- Qué propuso la IA: Un plan de implementación con 5 historias de usuario (RF1–RF5), 3 criterios verificables por historia alineados a `AGENTS.md` (códigos HTTP `400 { error }`, `404`, `409`, `200 []`, aislamiento por cooperativa, SQL parametrizado y usabilidad móvil) y estimaciones (`RF1: S`, `RF2: M`, `RF3: L`, `RF4: S`, `RF5: M`), junto con la creación de `docs/historias-usuario.md`, actualización del backlog en `docs/plan.md` y registro en `docs/bitacora.md`.
- Decisión: 🟢 aceptado
- Por qué: Respetó estrictamente el alcance del MVP definido en `Requerimientos-funcionales.docx` sin inventar funcionalidades adicionales y cumplió con las convenciones de dominio, seguridad y documentación de `AGENTS.md`.
- Cómo lo verificamos: review (revisión manual de trazabilidad 1:1 contra `docs/Requerimientos-funcionales.docx` y `AGENTS.md`, lectura de `docs/historias-usuario.md`, `docs/plan.md` y `docs/bitacora.md`, y control de enlaces Markdown; no aplicaron `npm test` ni `npm run lint` por estar vacíos `api/` y `web/`).

## 2026-12-06 · Plan de trabajo (roles, sprints, gitflow), skill de ciclo HU y estructura de bitácora
- Quién: Fabián Choque
- Herramienta: Antigravity
- Prompt (resumido o link a la skill): Incorporar roles del equipo, planificación de Sprint 1/2, gitflow con checkpoints y contrato OpenAPI en `docs/plan.md`; crear la skill del repositorio `.agents/skills/ciclo-historia-usuario/SKILL.md` para estandarizar las 5 fases de cada historia; y definir los artefactos de bitácora (`docs/bitacora.md`, `docs/impacto.md`, `docs/cheatsheet.md`).
- Qué propuso la IA: Definición de los 6 roles y tabla de asignación en `docs/plan.md`, división en 2 sprints (Opción A: setup + RF1–RF2 en Sprint 1 y RF3–RF5 en Sprint 2 sin asumir fechas), incorporación del gitflow/checkpoints/OpenAPI, creación de `.agents/skills/ciclo-historia-usuario/SKILL.md` + `assets/prompts-arranque.md` con registro en `AGENTS.md`, creación de `docs/impacto.md` y `docs/cheatsheet.md` sin rellenar datos ficticios, y unificación de la bitácora eliminando el archivo redundante anterior para centralizar todo en `docs/bitacora.md`.
- Decisión: 🟡 ajustado
- Por qué: Se aceptó la estructura propuesta, pero las personas responsables en `Asignación del equipo` fueron ajustadas manualmente por el equipo, se decidió dejar pendientes fechas de sprints, métricas de impacto y errores típicos de la IA hasta contar con datos reales de desarrollo, y se acordó eliminar la bitácora duplicada para mantener únicamente `docs/bitacora.md`.
- Cómo lo verificamos: review (contraste manual contra las capturas de roles, gitflow, ciclo HU y bitácora, lectura de `docs/plan.md`, `AGENTS.md`, `.agents/skills/ciclo-historia-usuario/SKILL.md`, `docs/impacto.md` y `docs/cheatsheet.md`).

## 2026-12-06 · Configuración de tablero en GitHub Projects, milestones e issues (#1–#6)
- Quién: Fabián Choque
- Herramienta: Antigravity
- Prompt (resumido o link a la skill): Configurar el tablero de GitHub Projects (`@titojorge's FeriaAndinaProject`) según `projects.png`, creando los milestones `Sprint 1` y `Sprint 2`, el issue inicial de setup (`#1`) y los issues `RF1`–`RF5` (`#2`–`#6`) con sus campos (`Status`, `Size`, `Priority`) y enlaces en `docs/plan.md`.
- Qué propuso la IA: Reutilizar el Project `#1` ya vinculado al repositorio (con sus 7 workflows automáticos activos), crear milestones `Sprint 1` y `Sprint 2`, cargar 6 issues (`#1` Setup inicial + `#2`–`#6` `RF1`–`RF5`), asociarlos al tablero con `Size` (`S`/`M`/`L`), `Priority` (`P0` Sprint 1 / `P1` Sprint 2) y `Status` (`Ready` Sprint 1 / `Backlog` Sprint 2), y enlazar cada issue en `docs/plan.md`.
- Decisión: 🟢 aceptado
- Por qué: Deja el backlog trazable de punta a punta entre `docs/historias-usuario.md`, `docs/plan.md`, GitHub Issues y el tablero de GitHub Projects sin duplicar tableros.
- Cómo lo verificamos: prueba manual y review (consulta vía `gh project item-list` y `gh issue list`, verificación de milestones, campos `Status`/`Size`/`Priority` y enlaces en `docs/plan.md`).

## 2026-12-07 · Setup inicial del backend (`/api`), persistencia JSON y contrato base OpenAPI (#1)
- Quién: Darío Mamani
- Herramienta: Antigravity
- Prompt (resumido o link a la skill): Siguiendo `.agents/skills/ciclo-historia-usuario/SKILL.md` (Fases 1–4), adaptar la persistencia acordada a archivos JSON en `api/data/`, proponer el contrato base `docs/openapi.yaml` y el diseño de `api/` antes de codear, implementar Express + TypeScript estricto + capa JSON + manejo seguro de errores y cubrirlo con tests de Vitest y Supertest.
- Qué propuso la IA: Contrato base `docs/openapi.yaml` con `/api/salud` y esquemas del dominio en español, adaptación de `AGENTS.md`/skill a JSON, estructura desacoplada en `api/` (`rutas`, `controladores`, `servicios`, `validaciones`, `middlewares`, `data/`), `RepositorioJson` con cola de escrituras y datos semilla (`feria.seed.json`), 39 tests con casos borde e inicialización de `README.md` y `CHANGELOG.md`.
- Decisión: 🟡 ajustado
- Por qué: Se aceptó la arquitectura en capas y el desacople de persistencia JSON en `api/data/` (avalado por el docente para simplificar el entorno local y CI, dejando lista una migración futura a SQL). Al correr los tests de integración, fallaron 2 pruebas porque pasar `undefined` en `crearRepositorioJson(ruta, undefined)` disparaba el valor por defecto de la semilla; se ajustó la firma para aceptar `string | null` explícito y los 39 tests pasaron.
- Cómo lo verificamos: test (`npm test`: 39/39 en verde con Vitest y Supertest), lint (`npm run lint` sin errores ni `any`), build (`npm run build` con TypeScript estricto) y revisión de coincidencia 1:1 entre `docs/openapi.yaml` y `api/src/rutas/salud.rutas.ts`.

## 2026-12-08 · RF1 login simple por rol (sesión JWT + cookie) y web mínima (#2)
- Quién: Lucas Ramos
- Herramienta: OpenCode (agente de código)
- Prompt (resumido o link a la skill): `.agents/skills/ciclo-historia-usuario/SKILL.md` — Fases 1-4 para RF1 (#2), con decisiones de diseño confirmadas por el usuario.
- Qué propuso la IA: Contrato OpenAPI para sesión (`/api/sesion/iniciar|cerrar|actual`), login con `email+clave` y respuesta 400 genérica `Credenciales inválidas`, sesión por JWT en cookie `sesion` httpOnly (1h, SameSite=Lax), verificación con `/sesion/actual` (401 sin sesión), bcryptjs para hashes en seed, frontend React+Redux con login funcional mínimo y router (`/iniciar-sesion`, `/`, 404).
- Decisión: 🟡 ajustado
- Por qué: Se aceptó la propuesta base y se fijaron decisiones explícitas: email normalizado (`trim`+lowercase), clave comparada tal cual (sin recorte; vacía/espacios rechazada), `/sesion/cerrar` idempotente aun con token inválido/expirado, cobertura de bordes P0/P1 y evidencia de gate de tests (regresión controlada: se forzó bypass de comparación y falló el test; se revirtió y pasó).
- Cómo lo verificamos: test/lint (`api`: `npm run lint` y `npm test` — 65 tests; `web`: `npm run lint`, `npm test` — 9 tests, `npm run build`), revisión OpenAPI↔rutas reales sin diferencias para RF1 y prueba manual local pendiente/indicada en README.

## 2026-12-08 · Carga local de `JWT_SECRETO` desde `.env` (#2)
- Quién: Lucas Ramos
- Herramienta: Copilot SDK en VS Code
- Prompt (resumido o link a la skill): Resolver el error de inicio por `JWT_SECRETO` ausente y permitir que los scripts de API carguen la configuración local sin agregar dependencias.
- Qué propuso la IA: Usar `--env-file=.env` nativo de Node 22 en los scripts `dev` y `start`, dejar `JWT_SECRETO` vacío en `.env.example` para que cada desarrollador configure su propio valor, y documentar cómo generarlo.
- Decisión: 🟢 aceptado
- Por qué: Node 22 ya carga archivos de entorno de forma nativa; así se evita una dependencia adicional y no se comparte una clave JWT entre desarrolladores.
- Cómo lo verificamos: carga de `JWT_SECRETO` con `node --env-file` desde un archivo temporal; `npm test` (68/68), `npm run lint` y `npm run build` en verde en `api/`.

## 2026-12-08 · RF2 ABM de productos con stock, persistencia JSON y web (#3)
- Quién: Jorge Zoto
- Herramienta: Antigravity
- Prompt (resumido o link a la skill): `.agents/skills/ciclo-historia-usuario/SKILL.md` — Fases 1–4 para RF2 (#3), usando JSON en `api/data/` sin base de datos externa, incluyendo `/web` y tests con casos límite.
- Qué propuso la IA: Rama `feature/3-abm-productos` sobre RF1 (`origin/feature/2-login-simple-roles`), contrato OpenAPI (`GET/POST /productos`, `PUT/DELETE /productos/{id}`), capa `api/data/productos.datos.ts` sobre `RepositorioJson`, middleware `requiereCooperativa` (401/403), baja lógica (`activo = false`) con `404` ante productos ajenos/inexistentes, UI móvil en `web/` (`productosSlice`, `ProductoFormulario`, `CatalogoProductos`) y batería de tests de casos límite.
- Decisión: 🟢 aceptado
- Por qué: Se integró directamente con la sesión JWT de RF1 sin duplicar autenticación, la baja lógica preserva la integridad de los pedidos históricos en `feria.seed.json` y se aislaron los datos por `cooperativaId` con cobertura de bordes numéricos, concurrencia y roles.
- Cómo lo verificamos: test/lint/build (`api`: `npm run lint`, `npm run build`, `npm test` — 118/118 tests; `web`: `npm run lint`, `npm run build`, `npm test` — 16/16 tests), prueba de regresión rompiendo aislamiento por `cooperativaId` (fallaron 2 tests esperados y luego se restauró) y revisión 1:1 `docs/openapi.yaml` ↔ `api/src/rutas/productos.rutas.ts`.

## 2026-12-08 · Propuesta de CI para API y web
- Quién: Fabián Choque
- Herramienta: Codex
- Prompt (resumido o link a la skill): Actuar como ingeniero DevOps especializado en GitHub Actions y analizar `AGENTS.md`, los `package.json` y `package-lock.json`, scripts y configuración de tests de las aplicaciones independientes `api/` (Express/TypeScript) y `web/` (React/TypeScript/Redux). Proponer `.github/workflows/ci.yml` llamado `CI`, ejecutado en cada PR hacia `main` y push a `main`, con dos jobs paralelos en `ubuntu-latest` usando Node.js 24, `actions/checkout` y `actions/setup-node` con versiones verificadas en sus repositorios oficiales, caché npm ligada al lockfile de cada aplicación, `working-directory` propio y pasos `npm ci`, `npm run lint`, `npm test` y `npm run build`. Configurar permisos mínimos (`contents: read`), explicar los pasos con comentarios YAML, no inventar scripts, añadir dependencias, usar secretos ni ocultar errores, y excluir CD/despliegues. Incluir instrucciones para proteger `main`, exigir ambos checks en verde y demostrar el gate fallando un test intencionalmente y restaurándolo. Presentar plan, archivos afectados, YAML y justificación técnica.
- Qué propuso la IA: Dos jobs independientes en `ubuntu-latest`, permisos mínimos `contents: read`, `npm ci` y scripts existentes `lint`, `test` y `build`, explicados con comentarios en YAML; protección de rama para exigir ambos checks.
- Decisión: 🟢 aceptado
- Por qué: Se aprobó implementar CI para validar automáticamente ambas aplicaciones con checks independientes y facilitar el bloqueo de merges cuando lint, tests o build fallen; no incluye despliegues.
- Cómo lo verificamos: Inspección de `AGENTS.md`, scripts y lockfiles de `api/` y `web/`, configuración de tests y consulta de versiones oficiales de `actions/checkout@v7` y `actions/setup-node@v7`. Se agregó `.github/workflows/ci.yml`; la validación remota del workflow queda pendiente de ejecución en GitHub.

## 2026-12-09 · RF3 armado y confirmación de pedido validando stock (#4)
- Quién: Lucas Ramos
- Herramienta: OpenCode
- Prompt (resumido o link a la skill): `.agents/skills/ciclo-historia-usuario/SKILL.md` — Fases 1-4 para RF3 (#4), con decisiones de diseño aprobadas por el usuario antes de implementar.
- Qué propuso la IA: Contrato OpenAPI `POST /api/pedidos` (rol comprador, cookie sesión) con `CrearPedidoSolicitud` (`cooperativaId` + `items[]` sin duplicados), respuestas 201/400/401/403/409/500; validación en puerta; confirmación atómica en `api/data/pedidos.datos.ts` usando `RepositorioJson.actualizar` (verifica cooperativa/productos activos de la misma cooperativa, valida stock total antes de mutar, descuenta stock, crea pedido `recibido` con snapshot y total calculado en servidor). En web, slice/cliente de pedidos y componente `PedidoCarrito` para comprador. Se dejó fuera `GET /pedidos` por no estar en RF3 (acordado para RF4).
- Decisión: 🟢 aceptado
- Por qué: Cumple criterios de aceptación de RF3 y decisiones aprobadas (400 para referencias inválidas en body, 404 reservado a path; pedido de una sola cooperativa; sin carrito API; duplicados 400; total en servidor; descuento atómico solo en confirmación exitosa). No se agregaron dependencias ni se reescribió historial publicado del changelog.
- Cómo lo verificamos: comparación OpenAPI↔rutas reales sin diferencias; `api`: `npm run lint`, `npm test -- --run` (123/123, incluye 9 tests RF3) y `npm run build`; regresión controlada (se omitió validación de stock) => 3 tests RF3 fallaron, luego se revirtió y volvieron a pasar; `web`: `npm run lint`, `npm test -- --run` (16/16) y `npm run build`.

## 2026-12-09 · RF4 listado y cambio de estado del pedido (#5)
- Quién: Darío Mamani
- Herramienta: Antigravity
- Prompt (resumido o link a la skill): `.agents/skills/ciclo-historia-usuario/SKILL.md` — Fases 1–5 para RF4 (#5), sumando `GET /api/pedidos` (acordado al cerrar RF3) y `PATCH /api/pedidos/:id/estado` con transición estricta `recibido → preparado → entregado`, UI móvil en `web/` y cobertura de casos borde.
- Qué propuso la IA: Contrato OpenAPI para `GET /pedidos` y `PATCH /pedidos/{id}/estado`, middleware `crearMiddlewareRequiereAutenticacion` para permitir ambos roles en el listado con aislamiento por `cooperativaId`/`compradorId`, validación estricta en `api/src/validaciones/pedidos.validacion.ts` y transición atómica con registro de `actualizadoEn` en `api/data/pedidos.datos.ts`, thunks `cargarPedidos`/`cambiarEstadoPedido` en `pedidosSlice`, componente responsivo `ListadoPedidos` integrado en `InicioPagina` y batería de tests de integración y componentes.
- Decisión: 🟡 ajustado
- Por qué: Se aprobó el diseño y la lógica de negocio sin dependencias nuevas ni cambios sobre rutas existentes. Al ejecutar las validaciones estrictas de `web/` (`npm run lint` y `npm run build`) aparecieron 6 errores de tipado/ESLint (`@typescript-eslint/restrict-template-expressions` con IDs numéricos, `no-invalid-void-type` en `cargarPedidos` e indexación con `EstadoPedido` sobre el mapa de etiquetas de acción) y hubo que registrar `pedidosReducer` en `rutas.test.tsx`; se corrigieron los tipos de forma explícita sin usar `any`.
- Cómo lo verificamos: comparación 1:1 `docs/openapi.yaml` ↔ `api/src/rutas/pedidos.rutas.ts` sin diferencias; `api`: `npm run lint`, `npm run build` y `npm test` (133/133, incluidos 6 bloques nuevos de RF4); regresión controlada desactivando la validación de transición en `actualizarEstadoPedidoEnDatos` => falló el test de transiciones fuera de orden (`expected 200 to be 400`), luego se restauró y volvió a verde; `web`: `npm run lint`, `npm run build` y `npm test` (20/20).

## 2026-12-09 · RF5 panel de ventas por producto y por mes (#6)
- Quién: Tito Jorge
- Herramienta: OpenCode
- Prompt (resumido o link a la skill): `.agents/skills/ciclo-historia-usuario/SKILL.md` — Fases 1–5 para RF5 (#6), con el brief de la historia y los criterios de aceptación de `docs/historias-usuario.md#rf5`.
- Qué propuso la IA: Contrato OpenAPI `GET /api/ventas/resumen` (rol `cooperativa`, cookie de sesión, respuestas 200/401/403/500 y esquema `VentaProductoMes`); agregación en `api/data/ventas.datos.ts` sobre `RepositorioJson` agrupando por mes `AAAA-MM` y producto, con aislamiento estricto por `cooperativaId` y proyección de solo los campos consumidos por el frontend; endpoint en capas (ruta → controlador → servicio); en `web/`, `ventasSlice` con estados de carga/éxito/error, cliente API y componente `PanelVentas` responsive con CSS Modules (tarjetas apiladas y sin scroll horizontal), integrado en `InicioPagina` solo para cooperativa. Al ejecutar los tests se detectó que la capa de datos omitía el filtro por `cooperativaId` (regresión controlada por el equipo): fallaron 3 tests de aislamiento y se restauró el filtro antes de cerrar la fase.
- Decisión: 🟡 ajustado
- Por qué: Se aceptó la propuesta funcional y el aislamiento por cooperativa. Se mantiene la capa JSON tipada acordada en #1 en lugar de una consulta SQL parametrizada (no hay motor SQL en el stack del MVP; la migración futura a PostgreSQL está prevista sin cambiar rutas ni servicios). Se descartó exponer `cooperativaId`/`compradorId` y se fijó el orden de filas (mes y total descendentes, `productoId` ascendente).
- Cómo lo verificamos: comparación `docs/openapi.yaml` ↔ `api/src/rutas/ventas.rutas.ts` sin diferencias; regresión controlada (sin el filtro por `cooperativaId` fallaron 3 tests de `api/tests/ventas.test.ts`; restaurado el filtro pasaron 132/132); `api`: `npm run lint`, `npm test` (132/132) y `npm run build`; `web`: `npm run lint`, `npm test` (20/20) y `npm run build`. Tras integrar `main` con RF4: `api` 138/138 y `web` 27/27.

## 2026-12-09 · RF5 · Filtros y línea de tiempo con Chart.js en el panel de ventas (#6)
- Quién: Tito Jorge
- Herramienta: OpenCode
- Prompt (resumido o link a la skill): Mejorar el panel de ventas de RF5 con filtros por producto, año y mes, indicadores y una línea de tiempo más vistosa; recomendar una librería de gráficos o usar Chart.js.
- Qué propuso la IA: Filtros combinables en el cliente (producto, año y mes) sin modificar el contrato de `GET /api/ventas/resumen`; indicadores de total vendido, unidades, productos y meses; gráfico de líneas con Chart.js 4 (`chart.js` + `react-chartjs-2`, registro tree-shaking de escalas/puntos/tooltip/leyenda) con una serie por producto y tooltips en pesos; detalle mensual en tarjetas como respaldo accesible del canvas y estados de carga, error, sin ventas y sin resultados.
- Decisión: 🟡 ajustado
- Por qué: Se aceptó Chart.js por pedido explícito del usuario y por su equilibrio entre tamaño, mantenimiento y comportamiento responsive; se registraron solo los módulos necesarios. Las alternativas evaluadas fueron un SVG propio (sin dependencias pero más código y menos interactividad) y Recharts (más peso). Los filtros se resolvieron en el cliente para no alterar el contrato ni la agregación aislada por cooperativa. Impacto asumido: +60 KB gzip aproximados en el bundle web.
- Cómo lo verificamos: test/lint/build (`web`: `npm run lint`, `npm test` — 23/23 con 5 tests del panel, y `npm run build`); `api` sin cambios (132/132, lint y build ya en verde); revisión manual de responsive (filtros en una columna y altura fluida del gráfico, sin scroll horizontal) y de accesibilidad (labels asociados, `role="img"` con resumen y detalle en texto). Tras integrar `main` con RF4: `web` 27/27.

## 2026-12-09 · Integración de `main` (RF4) en la rama de RF5 (#6)
- Quién: Tito Jorge
- Herramienta: OpenCode
- Prompt (resumido o link a la skill): Resolver los conflictos del merge de `origin/main` en `feature/6-panel-ventas-producto-mes` conservando los cambios de RF4 (#5) y de RF5 (#6).
- Qué propuso la IA: Resolver a mano los 6 archivos en conflicto conservando ambas historias: en `InicioPagina.tsx` se mantienen el listado/cambio de estado de pedidos (RF4) y el panel de ventas (RF5), con ambos `dispatch` en el `useEffect` y ambos slices en el store; en `docs/openapi.yaml` conviven `/pedidos/{id}/estado` y `/ventas/resumen` con sus respuestas 401/403/404/500; en `CHANGELOG.md`, `README.md` y `docs/bitacora.md` se suman las entradas de RF4 y RF5. Se agregó el mock por defecto de `obtenerResumenVentasApi` en `InicioPagina.test.tsx`, porque el test de RF4 no lo definía y el panel recibía `undefined`.
- Decisión: 🟢 aceptado
- Por qué: La integración conserva el comportamiento de ambas historias sin cambios de contrato ni dependencias nuevas; el único ajuste de código fue en un test, no en la lógica de producción.
- Cómo lo verificamos: sin marcadores de conflicto en el árbol; `api`: `npm run lint`, `npm test` (138/138) y `npm run build`; `web`: `npm run lint`, `npm test` (27/27) y `npm run build`; revisión 1:1 de `docs/openapi.yaml` contra `api/src/rutas/pedidos.rutas.ts` y `api/src/rutas/ventas.rutas.ts`.

## 2026-12-09 · Rediseño web por rol con rutas, layout y carrusel de Jujuy (UI)
- Quién: Lucas Ramos
- Herramienta: OpenCode
- Prompt (resumido o link a la skill): `.agents/skills/diseno-ui-feria-andina/SKILL.md` — mejorar interfaces existentes separando secciones por rutas según rol/función, agregar header/footer y carrusel de imágenes de Jujuy en login; luego ajustar carrusel a animación tipo slide y autoplay continuo.
- Qué propuso la IA: Layout común (`DisenoPagina`, `EncabezadoPrincipal`, `PieDePagina`) y rutas por rol (`/cooperativa/productos|pedidos|ventas`, `/comprador/catalogo|pedidos`, redirecciones desde `/` y `/iniciar-sesion`); login con carrusel de 8 imágenes locales de Jujuy (`web/public/*.png`) con controles e indicadores; migración local de hardcodes a tokens en `PedidoCarrito` y tokens semánticos de éxito en `global.css`; actualización de tests de rutas/páginas por rol.
- Decisión: 🟡 ajustado
- Por qué: Se aceptó la separación por rol y el layout compartido para mejorar navegación y claridad. Se ajustó el carrusel a pedido del usuario: transición tipo slide y autoplay continuo (sin pausa por hover/foco), manteniendo controles manuales y desactivación por `prefers-reduced-motion` para accesibilidad.
- Cómo lo verificamos: `web`: `npm run lint` y `npm test -- --run` (28/28) tras el ajuste del carrusel; verificación manual visual pendiente en navegador (mobile 320px/escritorio) para validar encuadre de fotos y ritmo del autoplay.

## 2026-12-09 · Propuestas descartadas: PostgreSQL externo en MVP, JWT en `localStorage` y Recharts (#1, #2, #6)
- Quién: Todo el equipo (registrado por Darío Mamani)
- Herramienta: Antigravity / OpenCode
- Prompt (resumido o link a la skill): Evaluar alternativas técnicas propuestas por los asistentes de IA para persistencia (`PostgreSQL` + ORM en Docker), almacenamiento del token de sesión (`localStorage` con header `Authorization: Bearer`) y librería de gráficos (`Recharts` / SVG manual) en el MVP de Feria Andina.
- Qué propuso la IA: Levantar un contenedor PostgreSQL con cliente SQL desde el setup inicial `#1`, guardar el JWT en `localStorage` del navegador en `#2` para simplificar CORS, y usar `Recharts` como librería de gráficos en `#6`.
- Decisión: 🔴 descartado
- Por qué: Se descartó **PostgreSQL externo** en el MVP para eliminar fricción de entorno local y en GitHub Actions (dejando la persistencia JSON tipada y aislada en `api/data/` para migrar a SQL sin tocar rutas ni servicios); se descartó **JWT en `localStorage`** por seguridad (riesgo de exposición ante XSS), optando por cookie `httpOnly` + `SameSite=Lax`; y se descartó **Recharts** por mayor peso de bundle, eligiendo `Chart.js` con registro tree-shaking solo de los módulos necesarios.
- Cómo lo verificamos: review en equipo, ejecución en limpio de `npm test` (`138/138` en `api/` y `28/28` en `web/`), verificación del tamaño de bundle en `npm run build` y validación visual completa en la demo técnica (escritorio y móvil `390×844`).
