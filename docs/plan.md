# Plan de trabajo · Feria Andina

## Equipo y roles

> En un equipo chico, una persona puede tener más de un rol, pero **cada responsabilidad tiene dueño**.

### Definición de roles
| Rol | Responsabilidades |
|---|---|
| Tech lead | Arquitectura, revisión final de PRs y desempates técnicos |
| Front | Pantallas en React + TypeScript + Redux |
| Back | Endpoints con Express y persistencia JSON (`api/data/`) |
| QA | Casos borde, tests de integración y prueba del recorrido completo |
| DevOps | Pipeline, README y que `main` esté siempre en verde |
| Bitácora | Que se registren las decisiones y el impacto de la IA |

### Asignación del equipo
| Persona | Rol(es) | Herramienta de IA principal |
|---|---|---|
| Todos | Tech lead | Pendiente |
| Jorge Zoto, Lucas Ramos | Front | Pendiente |
| Darío Mamani, Jorge Zoto | Back | Antigravity (Darío) / Pendiente (Jorge) |
| Fabián Choque | DevOps | Pendiente |
| Todos | QA | Pendiente |
| Todos | Bitácora | Pendiente |

## Backlog priorizado

> Tablero del equipo: [FeriaAndinaProject (#1)](https://github.com/users/titojorge/projects/1)

| # | Historia (link al issue) | Estimación | Responsable | Sprint |
|---|---|---|---|---|
| Setup | [#1 · Setup inicial del proyecto (`api/`, `web/`, base de datos, tests y pipeline)](https://github.com/titojorge/DemoFeriaAndina/issues/1) | M | Fabián Choque, Darío Mamani | Sprint 1 |
| RF1 | [#2 · Login simple con dos roles (`cooperativa` y `comprador`)](https://github.com/titojorge/DemoFeriaAndina/issues/2) ([detalle](./historias-usuario.md#rf1--login-simple-con-dos-roles-cooperativa-y-comprador)) | S | Lucas Ramos | Sprint 1 |
| RF2 | [#3 · ABM de productos con stock](https://github.com/titojorge/DemoFeriaAndina/issues/3) ([detalle](./historias-usuario.md#rf2--abm-de-productos-con-stock)) | M | Jorge Zoto | Sprint 1 |
| RF3 | [#4 · Armado y confirmación de pedido validando stock](https://github.com/titojorge/DemoFeriaAndina/issues/4) ([detalle](./historias-usuario.md#rf3--armado-y-confirmaci%C3%B3n-de-pedido-validando-stock)) | L | Lucas Ramos | Sprint 2 |
| RF4 | [#5 · Cambio de estado del pedido](https://github.com/titojorge/DemoFeriaAndina/issues/5) ([detalle](./historias-usuario.md#rf4--cambio-de-estado-del-pedido)) | S | Darío Mamani | Sprint 2 |
| RF5 | [#6 · Panel con ventas por producto y por mes](https://github.com/titojorge/DemoFeriaAndina/issues/6) ([detalle](./historias-usuario.md#rf5--panel-con-ventas-por-producto-y-por-mes)) | M | Jorge Zoto | Sprint 2 |

## Sprints
- **Sprint 1** (fechas por definir) — *Base técnica, acceso y catálogo:* configuración inicial del proyecto (`api/`, `web/`, base de datos, tests y pipeline) + **RF1** (`S`) + **RF2** (`M`).
- **Sprint 2** (fechas por definir) — *Flujo de pedidos y analítica:* **RF3** (`L`) + **RF4** (`S`) + **RF5** (`M`).

### Checkpoints del sprint
| Momento | Qué tiene que estar | Quién lo verifica |
|---|---|---|
| Inicio | Backlog priorizado en el tablero y `docs/plan.md` commiteado | Tech lead |
| Mitad | Al menos la mitad de las historias en «En revisión» o «Hecho»; `main` en verde | Todo el equipo, en la reunión de seguimiento |
| Cierre | Recorrido completo funcionando, `README` verificado, bitácora al día | QA prueba el recorrido; DevOps el `README` |

## Acuerdos del equipo
- **Ramas:** `feature/<issue>-<nombre>` creada siempre desde `main` actualizado.
- **Commits:** seguir Conventional Commits (`feat:`, `fix:`, `docs:`, `test:`).
- **Pull Requests:** abrir el PR enlazado al issue correspondiente (`#<issue>`), con al menos una revisión de otra persona.
- **Calidad en `main`:** nadie mergea con el pipeline en rojo (`review → check en verde → merge`).
- **Contrato API (OpenAPI):** el contrato entre Front y Back es el OpenAPI; cualquier cambio al contrato se propone en un PR revisado por Front y Back.
- **Reunión de seguimiento:** Pendiente (se utiliza también para el checkpoint de mitad de sprint).

### Flujo de Git (una historia, de punta a punta)
```bash
git switch main && git pull
git switch -c feature/<issue>-<nombre>
# ... commits con Conventional Commits ...
git push -u origin feature/<issue>-<nombre>
# abrir el PR enlazado al issue #<issue> -> review -> check en verde -> merge
```

## Riesgos y cómo los manejamos
| Riesgo | Qué hacemos si pasa |
|---|---|
| Desacople en la integración Front–Back (ej. diferencia en nombres de campos como `precio` vs `precioUnitario`) | Usar OpenAPI como contrato único; si hace falta modificarlo, se hace en un PR revisado por Front y Back antes de integrar |