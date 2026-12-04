# Bitácora de sesiones con IA · Feria Andina

> Convención: indicar en `Quién` el nombre y apellido de la persona que completa el registro.

## 2026-12-04 · Historias de usuario RF1–RF5 y backlog inicial (RF1–RF5)
- Quién: Todo el equipo de trabajo
- Herramienta: Antigravity
- Prompt (resumido o link a la skill): Como Product Owner de Feria Andina, convertir los requerimientos RF1 a RF5 de `docs/Requerimientos-funcionales.docx` en historias de usuario («Como [rol], quiero [acción], para [beneficio]») con 2 o 3 criterios de aceptación verificables y estimación (`S`, `M` o `L`), sin agregar funcionalidades fuera del documento y alineado a `AGENTS.md` (`/plan`).
- Qué propuso la IA: Un plan de implementación con 5 historias de usuario (RF1–RF5), 3 criterios verificables por historia alineados a `AGENTS.md` (códigos HTTP `400 { error }`, `404`, `409`, `200 []`, aislamiento por cooperativa, SQL parametrizado y usabilidad móvil) y estimaciones (`RF1: S`, `RF2: M`, `RF3: L`, `RF4: S`, `RF5: M`), junto con la creación de `docs/historias-usuario.md`, actualización del backlog en `docs/plan.md` y registro en `docs/cadena.md`.
- Decisión: 🟢 aceptado
- Por qué: Respetó estrictamente el alcance del MVP definido en `Requerimientos-funcionales.docx` sin inventar funcionalidades adicionales y cumplió con las convenciones de dominio, seguridad y documentación de `AGENTS.md`.
- Cómo lo verificamos: review (revisión manual de trazabilidad 1:1 contra `docs/Requerimientos-funcionales.docx` y `AGENTS.md`, lectura de `docs/historias-usuario.md`, `docs/plan.md` y `docs/cadena.md`, y control de enlaces Markdown; no aplicaron `npm test` ni `npm run lint` por estar vacíos `api/` y `web/`).
