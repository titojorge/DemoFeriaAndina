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
| *(Completar al cerrar cada tarea relevante)* | — | — | — | — | — |
