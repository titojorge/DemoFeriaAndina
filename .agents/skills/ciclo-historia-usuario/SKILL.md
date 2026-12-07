---
name: ciclo-historia-usuario
description: "Trigger: historia de usuario, RF1, RF2, RF3, RF4, RF5, issue, feature, PR, ciclo HU. Ejecuta el ciclo de 5 fases (Diseño, Código, Tests, Docs, Review y CI)."
license: Apache-2.0
metadata:
  author: "FabianChoque"
  version: "1.0"
---

## Activation Contract

Activar al diseñar, implementar, probar, documentar o revisar cualquier historia de usuario (`RF1`–`RF5`), issue o rama `feature/<issue>-<nombre>` de Feria Andina.

No activar para consultas conceptuales aisladas sin cambios sobre una historia.

## Hard Rules

- Respetar el orden de fases: **1. Diseño → 2. Código → 3. Tests → 4. Docs → 5. Review y CI**.
- No escribir código antes de aprobar el contrato `docs/openapi.yaml` y el diseño del modelo de datos en `api/data/`.
- No implementar sin mostrar primero el plan (archivos a tocar y por qué) alineado a `AGENTS.md`.
- Trabajar una historia por rama (`feature/<issue>-<nombre>`) y un PR por historia enlazado a `#<issue>`.
- Listar y validar casos borde antes de escribir los tests; cubrir cada endpoint nuevo con test de integración.
- Actualizar `README`, `CHANGELOG` y `docs/bitacora.md` en el mismo PR; listar diferencias entre `docs/openapi.yaml` y las rutas reales antes de modificarlas.
- Cumplir `AGENTS.md`: acceso a datos tipado y aislado en `api/data/`, sin `any`, sin dependencias nuevas no acordadas, sin `git push` desde el agente.
- No aprobar ni mergear a `main` sin descripción del PR, revisión humana con veredicto (`aceptar`, `ajustar`, `descartar`) y checks en verde (`npm run lint` y `npm test`).

## Decision Gates

| Fase | Checkpoint para avanzar | Si falta |
|---|---|---|
| 1. Diseño | Equipo aprobó `docs/openapi.yaml` en PR | Proponer endpoints, errores y modelo JSON sin código |
| 2. Código | Cumple criterios de aceptación en local | Mostrar plan y revisar tipos, estado, datos y HTTP |
| 3. Tests | Al romper la regla a propósito, falla un test | Validar lista de bordes y sumar integración |
| 4. Docs | Un tercero levanta el proyecto con `README` | Comparar OpenAPI vs rutas y actualizar docs |
| 5. Review y CI | PR descrito, revisión humana y CI en verde | Completar PR, resolver veredictos y correr CI |

## Execution Steps

1. **Ubicar contexto:** Leer `AGENTS.md`, `docs/historias-usuario.md`, `docs/plan.md` y `docs/openapi.yaml` (si existe); confirmar fase actual.
2. **Fase 1 · Diseño:** Actualizar `docs/openapi.yaml` (ruta, método, parámetros, respuestas, errores) y definir el modelo/operaciones de datos en `api/data/` sin escribir código. Esperar aprobación en PR.
3. **Fase 2 · Código:** Confirmar rama `feature/<issue>-<nombre>`. Mostrar plan de archivos y luego implementar según `AGENTS.md` y OpenAPI. Revisar tipos, estado, persistencia JSON y códigos HTTP; usar Conventional Commits.
4. **Fase 3 · Tests:** Listar casos borde por regla de negocio y validarlos antes de escribir tests. Sumar test de integración por endpoint nuevo con base de prueba y comprobar que detecta la ruptura de la regla.
5. **Fase 4 · Docs:** Actualizar `README`, `CHANGELOG` y `docs/bitacora.md` en el mismo PR. Comparar `docs/openapi.yaml` contra las rutas reales y listar diferencias antes de editar.
6. **Fase 5 · Review y CI:** Generar descripción del PR con `#<issue>`. En code review, documentar cada hallazgo con evidencia y veredicto (`aceptar`, `ajustar`, `descartar`). Verificar `npm run lint` y `npm test` en verde.

## Output Contract

Devolver siempre:
- **Historia y fase actual** (1 a 5).
- **Entregable de la fase** (contrato/modelo de datos, plan/código, lista de bordes/tests, diferencias de docs o descripción/veredictos de PR).
- **Estado del checkpoint** (`Cumplido` o `Pendiente` + faltante).
- **Verificación ejecutada** (`npm run lint`, `npm test` o revisión documental).

## References

- `assets/prompts-arranque.md` — prompts de arranque y checkpoints por fase.
- `../../../AGENTS.md` — reglas técnicas, dominio y prohibiciones.
- `../../../docs/plan.md` — sprints, gitflow y acuerdos del equipo.
- `../../../docs/historias-usuario.md` — historias `RF1`–`RF5` y criterios de aceptación.
