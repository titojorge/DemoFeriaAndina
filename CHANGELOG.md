# Changelog

Todos los cambios relevantes del proyecto **Feria Andina** se documentan en este archivo siguiendo [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added
- Contrato base OpenAPI 3.1.0 en `docs/openapi.yaml` con endpoint `/api/salud` y esquemas de dominio (`Cooperativa`, `UsuarioPublico`, `Producto`, `Pedido`) (#1).
- Estructura inicial del backend en `api/` con Express, TypeScript en modo estricto, ESLint, Vitest y Supertest (#1).
- Capa de persistencia JSON tipada y serializada en `api/data/repositorioJson.ts` junto con datos semilla de prueba en `api/data/feria.seed.json` (#1).
- Suite inicial de 39 pruebas unitarias y de integración (salud, manejo seguro de errores 400/404/500, persistencia JSON y validaciones) (#1).
- Documentación inicial en `README.md` y `CHANGELOG.md` (#1).

### Changed
- Actualización de `AGENTS.md`, `docs/historias-usuario.md`, `docs/cheatsheet.md` y `.agents/skills/ciclo-historia-usuario/` para reflejar la decisión del equipo de usar archivos JSON en `api/data/` para el MVP (#1).

### Fixed
- `crearRepositorioJson` ahora acepta `null` explícitamente como `rutaSemilla` para permitir bases vacías aisladas en tests sin caer en la semilla por defecto (#1).
