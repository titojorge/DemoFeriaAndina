# Cheatsheet del equipo · Feria Andina

> Guía rápida de una página para alguien que se suma al proyecto mañana. Completar con aprendizajes reales del equipo a medida que avanzan los sprints (evitar listas genéricas).

## 1. Los 5 prompts o skills que más usamos
1. **Skill `ciclo-historia-usuario`** ([SKILL.md](../.agents/skills/ciclo-historia-usuario/SKILL.md) y [prompts-arranque.md](../.agents/skills/ciclo-historia-usuario/assets/prompts-arranque.md)) — ejecuta las 5 fases (`Diseño → Código → Tests → Docs → Review y CI`) con checkpoints obligatorios.
2. *(Pendiente: agregar a medida que el equipo adopte los prompts/skills más efectivos en Sprint 1 y 2).*
3. *(Pendiente)*
4. *(Pendiente)*
5. *(Pendiente)*

## 2. Comandos del proyecto (scripts de `npm`)
Definidos en [AGENTS.md](../AGENTS.md):
- `npm install` — instalar dependencias.
- `npm test` — ejecutar pruebas (Vitest y Supertest).
- `npm run lint` — revisar estilo y linter.

*(Actualizar con scripts específicos de `api/` y `web/` ni bien se cree el código base en Sprint 1).*

## 3. Reglas clave de `AGENTS.md`
- **Dominio en español:** variables, funciones, rutas y entidades (`producto`, `pedido`, `cooperativa`).
- **TypeScript estricto:** prohibido `any`; tipar props, hooks, parámetros y respuestas HTTP.
- **Backend (`/api`):** validar en la puerta (`400` con `{ error }`), `200` con `[]` en listas vacías, `404` si no existe o es de otra cooperativa, `500` genérico sin exponer stack ni `error.message`; persistencia JSON tipada y aislada en `api/data/`; secretos solo en `process.env`.
- **Frontend (`/web`):** Redux Toolkit para estado global sin datos derivados, CSS Modules, `key` estables (nunca `key={index}`), accesibilidad (`alt`, ARIA).
- **Flujo y Git:** una historia por rama (`feature/<issue>-<nombre>`), Conventional Commits, contrato único en `docs/openapi.yaml` revisado por Front y Back, sin `git push` desde agentes y sin mergear con CI en rojo.

## 4. Errores típicos de la IA en este proyecto y cómo detectarlos
| Error típico detectado | Cómo detectarlo antes de mergear |
|---|---|
| *(Registrar errores reales encontrados en review/tests durante el proyecto)* | *(Test, regla de lint o chequeo de review que lo atrapó)* |

## 5. Cuándo no conviene usar la IA
- *(Registrar casos reales del equipo donde hacerlo manual resultó más rápido o confiable que iterar con la IA).*
