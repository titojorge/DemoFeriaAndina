# Bitácora de Decisiones y Validaciones · Feria Andina

## 2026-12-04 · Descomposición de requerimientos funcionales RF1–RF5 en historias de usuario

### Contexto
Se relevaron los requerimientos funcionales del MVP en [Requerimientos-funcionales.docx](./Requerimientos-funcionales.docx) y las reglas del proyecto en [AGENTS.md](../AGENTS.md) para definir el backlog inicial de producto.

### Decisiones tomadas
1. **Alcance estricto al documento base:** Cada requerimiento (RF1 a RF5) se transformó en una historia de usuario con el formato «Como [rol], quiero [acción], para [beneficio]», sin incorporar funcionalidades externas al documento de requerimientos (por ejemplo, registro de usuarios, recuperación de contraseña, pasarelas de pago o exportación de reportes).
2. **Alineación con RNF y contratos HTTP de `AGENTS.md`:** Los criterios de aceptación incorporaron de forma verificable el aislamiento por cooperativa, el uso de consultas SQL parametrizadas, la usabilidad móvil (RF5), los códigos HTTP estándar (`400` con `{ error }`, `404`, `409` en conflicto de stock y `200` con `[]` para listas vacías) y el registro con fecha y hora en cambios de estado (RF4).
3. **Criterio de estimación (`S`, `M`, `L`):**
   - `S` para RF1 (login simple ya iniciado en M1–M2) y RF4 (transición de estado lineal con control de acceso ya iniciado en M4).
   - `M` para RF2 (ABM completo de productos con stock + `GET /productos`) y RF5 (nuevo panel de ventas por producto y por mes con adaptación móvil).
   - `L` para RF3 (armado y confirmación de pedido con validación atómica de stock y manejo de conflicto `409`).
4. **Registro documental:** Se creó [historias-usuario.md](./historias-usuario.md) y se completó la tabla `## Backlog priorizado` en [plan.md](./plan.md).

### Validación realizada
- Verificación manual de trazabilidad 1:1 entre `RF1`–`RF5` de [Requerimientos-funcionales.docx](./Requerimientos-funcionales.docx), [historias-usuario.md](./historias-usuario.md) y [plan.md](./plan.md).
- Confirmación de ausencia de código ejecutable o `package.json` en la etapa actual (solo documentación en `docs/`).

## 2026-12-06 · Definición de roles del equipo en plan.md

### Contexto
Se incorporaron en [plan.md](./plan.md) los roles definidos en [roles.png](../roles.png) para dejar documentadas las responsabilidades del equipo antes de asignar dueños.

### Decisiones tomadas
1. **Separación entre definición y asignación:** Bajo `## Equipo y roles` se incorporó la tabla `### Definición de roles` con los seis roles base (`Tech lead`, `Front`, `Back`, `QA`, `DevOps` y `Bitácora`) y sus responsabilidades exactas, manteniendo `### Asignación del equipo` con el formato original (`Persona | Rol(es) | Herramienta de IA principal`).
2. **Sin asumir integrantes:** Las columnas `Persona` y `Herramienta de IA principal` quedaron en `Pendiente` hasta que el equipo confirme la asignación real (una persona podrá agrupar más de un rol manteniendo un dueño explícito por responsabilidad).

### Validación realizada
- Revisión manual 1:1 de los 6 roles y sus descripciones contra [roles.png](../roles.png).
- Verificación de formato Markdown en [plan.md](./plan.md). No aplican `npm test` ni `npm run lint` por no existir aún `package.json` ni código ejecutable en `api/` o `web/`.

## 2026-12-06 · Planificación de alcance de Sprint 1 y Sprint 2

### Contexto
Se definió la distribución de las historias `RF1`–`RF5` en dos sprints dentro de [plan.md](./plan.md), considerando sus dependencias funcionales y que el repositorio todavía no cuenta con código base en `api/` ni `web/`.

### Decisiones tomadas
1. **Sprint 1 (Base técnica, acceso y catálogo):** Incluye configuración inicial (`api/`, `web/`, base de datos, tests y pipeline), `RF1` (`S`) y `RF2` (`M`), habilitando el aislamiento por rol/cooperativa y el catálogo con stock.
2. **Sprint 2 (Flujo de pedidos y analítica):** Incluye `RF3` (`L`), `RF4` (`S`) y `RF5` (`M`), construyendo el flujo completo de pedidos, transiciones de estado y panel móvil de ventas sobre la base del Sprint 1.
3. **Fechas pendientes:** Se mantuvieron los marcadores `(del … al …)` sin asumir fechas hasta confirmación del equipo; se sincronizó la columna `Sprint` en la tabla `## Backlog priorizado`.

### Validación realizada
- Verificación de consistencia entre `## Backlog priorizado`, `## Sprints` en [plan.md](./plan.md) y las estimaciones de [historias-usuario.md](./historias-usuario.md). No aplican `npm test` ni `npm run lint` por ausencia de código ejecutable.

## 2026-12-06 · Incorporación de flujo de Git, checkpoints del sprint y contrato OpenAPI

### Contexto
Se incorporaron en [plan.md](./plan.md) las definiciones operativas de [gitflow.png](../gitflow.png): flujo de trabajo en Git, checkpoints del sprint y criterio de integración Front–Back mediante contrato OpenAPI.

### Decisiones tomadas
1. **Checkpoints del sprint:** Se agregó la tabla `### Checkpoints del sprint` bajo `## Sprints` cubriendo los hitos `Inicio`, `Mitad` y `Cierre` con sus entregables y responsables de verificación (`Tech lead`, equipo completo, `QA` y `DevOps`).
2. **Flujo de Git y acuerdos:** Se documentó el flujo completo de rama por historia (`main` → `feature/<issue>-<nombre>` → Conventional Commits → PR enlazado al issue → review → check en verde → merge) y el acuerdo de mantener OpenAPI como contrato único revisado por Front y Back.
3. **Riesgo de integración:** Se registró el desacople Front–Back en `## Riesgos y cómo los manejamos` con su mitigación basada en PR de contrato OpenAPI.
4. **Sprints sin fecha:** Se mantuvo el estado `fechas por definir` para Sprint 1 y Sprint 2 según indicación del equipo.

### Validación realizada
- Revisión manual 1:1 contra [gitflow.png](../gitflow.png) y verificación de que se preservaron intactas las asignaciones cargadas en `### Asignación del equipo` de [plan.md](./plan.md). No aplican `npm test` ni `npm run lint` por ausencia de código ejecutable.

## 2026-12-06 · Creación de la skill del equipo `ciclo-historia-usuario`

### Contexto
Se definieron las 5 fases obligatorias para el desarrollo de cada historia de usuario a partir de [ciclo_HU.png](../ciclo_HU.png), [diseño-codigo.png](../diseño-codigo.png), [test-docs.png](../test-docs.png) y [review.png](../review.png), y el equipo acordó versionarla como skill del repositorio para que todos los integrantes y agentes compartan la misma convención.

### Decisiones tomadas
1. **Ubicación estándar cross-agent:** Se creó [.agents/skills/ciclo-historia-usuario/SKILL.md](../.agents/skills/ciclo-historia-usuario/SKILL.md) siguiendo la guía `LLM-first Skill Style Guide` (frontmatter YAML válido en una línea con triggers, secciones ordenadas y cuerpo conciso).
2. **Separación de prompts de arranque:** Se movieron los prompts reutilizables y checkpoints detallados de cada fase a [.agents/skills/ciclo-historia-usuario/assets/prompts-arranque.md](../.agents/skills/ciclo-historia-usuario/assets/prompts-arranque.md) para mantener `SKILL.md` liviano.
3. **Registro universal en `AGENTS.md`:** Se registró la skill en la sección `## 6. Flujo de Trabajo, Testing y Revisión` de [AGENTS.md](../AGENTS.md) para asegurar compatibilidad incluso en agentes que no escanean `.agents/skills/` automáticamente.

### Validación realizada
- Revisión de frontmatter (`description` en una línea, 155 caracteres <= 160, triggers al inicio, sin sección `Keywords`), orden de secciones y enlaces relativos en `SKILL.md`.
- Verificación de correspondencia 1:1 de las 5 fases, checkpoints y prompts contra las 4 capturas base. No aplican `npm test` ni `npm run lint` por ausencia de código ejecutable.
