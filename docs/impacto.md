# Medición del impacto de la IA · Feria Andina

> **Criterio:** «La IA nos ayudó mucho» no es una medición. Registrar **al menos 5 tareas reales** del proyecto y medir con honestidad (incluir también los casos donde la IA no ayudó o generó retrabajo).

## Qué medimos en cada tarea
- **Tiempo:** cuánto estimábamos sin IA y cuánto llevó realmente con IA, incluida la revisión.
- **Calidad:** errores encontrados en review o en tests en lo que propuso la IA.
- **Retrabajo:** veces que hubo que rehacer o corregir lo que la IA generó.

## Registro de tareas

| Tarea | Estimado sin IA | Real con IA | Errores encontrados | Retrabajo | ¿Valió la pena? |
|---|---|---|---|---|---|
| Setup inicial `/api`, capa JSON y tests base (`#1`) | 3 h | 45 min | 1 (parámetro opcional con `undefined` activaba semilla por defecto en `crearRepositorioJson`) | 1 ajuste | Sí |
| RF1 · Login simple con dos roles (cooperativa y comprador) (`#2`) | 48 h | 8h | 4 (`api/tests/sesion.test.ts`: fallo de tipado en envío de body JSON `null`, fallo de `npm run build` en `api/`; Falta de configuracion de archivos `.env` en el proyecto y error de inicio por `JWT_SECRETO` ausente; Falta de contemplación de casos borde en la validación; Falta de configuracion de versionado SemVer de `CHANGELOG.md`  ) | 4 ajustes | Sí |
| RF4 · Listado y cambio de estado del pedido en `/api` y `/web` (`#5`) | 4 h | 40 min | 3 (errores de ESLint/TypeScript estricto en `web/`: `restrict-template-expressions`, `no-invalid-void-type` en `cargarPedidos` e indexación de mapa de acciones en `ListadoPedidos.tsx`; falta de `pedidosReducer` en `rutas.test.tsx`) | 1 ajuste | Sí |
| RF2 · ABM de productos con stock en `/api` y `/web` (`#3`) | 6 h | 1 h 30 min | 1 (regresión controlada rompiendo aislamiento por `cooperativaId` detectó correctamente 2 fallos en tests de integración) | 1 ajuste | Sí |
| RF3 · Armado y confirmación de pedido validando stock (`#4`) | 8 h | 2 h | 1 (alcance inicial proponía incluir `GET /pedidos` dentro de RF3; se reordenó para dejarlo en RF4 y mantener los PRs acotados) | 1 ajuste | Sí |
| RF5 · Panel de ventas por producto y por mes + Chart.js (`#6`) | 6 h | 1 h 45 min | 2 (regresión controlada en filtro por `cooperativaId` y falta de mock de `obtenerResumenVentasApi` en `InicioPagina.test.tsx` al integrar `main`) | 2 ajustes | Sí |
| Pipeline de CI en GitHub Actions y protección de rama `main` | 2 h | 35 min | 2 (al activar protección en GitHub se tildaron por error *Require signed commits* y *Code Scanning*, bloqueando todos los PRs hasta destildarlos) | 1 ajuste | Sí |

## Conclusión

- **Dónde la IA ahorró más tiempo:** en el armado de capas tipadas repetitivas (`rutas → controladores → servicios → validaciones → data/`), la generación sincronizada de pruebas de integración con Supertest y casos borde, y el respeto a un contrato único (`docs/openapi.yaml`), logrando reducciones de tiempo de entre el **70 % y el 83 %** frente a la estimación sin IA.
- **Dónde exigió revisión crítica humana (y generó retrabajo):** en reglas estrictas de TypeScript/ESLint en el frontend, en los mocks compartidos al integrar ramas paralelas (`RF4` + `RF5`), en decisiones de configuración de entorno (`.env`, `JWT_SECRETO`) y en la configuración de protección de rama en GitHub.
- **Aprendizaje del equipo:** el salto de calidad no vino de pedir «todo en un prompt», sino de trabajar con **`AGENTS.md`**, la skill **`ciclo-historia-usuario`** en 5 fases, pruebas de regresión controlada (romper una regla a propósito para comprobar que el test falla) y el pipeline de CI bloqueando merges rotos en `main`.
