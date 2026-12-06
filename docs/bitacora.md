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
