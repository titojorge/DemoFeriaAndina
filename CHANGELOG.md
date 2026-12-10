# Changelog

Todos los cambios relevantes del proyecto **Feria Andina** se documentan en este archivo siguiendo [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added
- Layout web compartido con encabezado, navegación por rol y pie de página, y rutas dedicadas por función para cooperativa (`/cooperativa/productos|pedidos|ventas`) y comprador (`/comprador/catalogo|pedidos`) con redirecciones según sesión/rol.
- Carrusel de paisajes de Jujuy en la pantalla de inicio de sesión con 8 imágenes locales, controles manuales, indicadores y reproducción automática continua con transición tipo slide (desactivada ante `prefers-reduced-motion`).

### Changed
- Login y páginas autenticadas reorganizadas en secciones por rol para mejorar la navegación y la visualización de catálogo, pedidos y ventas.
- Estilos del carrito de pedido alineados a tokens globales y agregado de tokens semánticos de éxito en `web/src/estilos/global.css`.

## [0.4.0] - 2026-12-09

### Added
- Contrato OpenAPI de pedidos RF3 en `docs/openapi.yaml` (`POST /api/pedidos`, esquemas `CrearPedidoSolicitud` e `ItemPedidoSolicitud`) (#4).
- Endpoint de confirmación de pedido en `api/` (ruta/controlador/servicio/validación) con middleware de rol `comprador` y creación atómica en `api/data/pedidos.datos.ts`: valida referencias y stock, crea pedido en estado `recibido` con snapshot/total calculado en servidor y descuenta stock; ante `409` no crea pedido ni modifica stock (#4).
- Flujo mínimo de armado/confirmación de pedido para comprador en `web/` (slice Redux, cliente API y componente `PedidoCarrito`) integrado en la página de inicio (#4).
- Pruebas de integración API para RF3 con casos borde (401/403, validaciones 400, referencias inválidas, stock insuficiente/stock 0, límite cantidad==stock, atomicidad multi-item y producto inactivo) (#4).
- Contrato OpenAPI de pedidos RF4 en `docs/openapi.yaml` (`GET /api/pedidos`, `PATCH /api/pedidos/{id}/estado` y esquema `CambiarEstadoPedidoSolicitud`) (#5).
- Endpoints `GET /api/pedidos` (aislado por cooperativa o comprador autenticado) y `PATCH /api/pedidos/:id/estado` (solo cooperativa dueña, transición estricta `recibido → preparado → entregado`, registro de `actualizadoEn`, `400` fuera de orden y `404` ante pedido inexistente o ajeno) en `api/` (#5).
- Listado responsivo de pedidos y avance de estado en `web/` (`cargarPedidos` y `cambiarEstadoPedido` en `pedidosSlice`, componente `ListadoPedidos` con CSS Modules integrado en `InicioPagina`) (#5).
- Pruebas de integración API con casos borde (`400`, `401`, `403`, `404`, transiciones válidas e inválidas y aislamiento entre cooperativas) y pruebas web de `ListadoPedidos` e `InicioPagina` para RF4 (#5).
- Contrato OpenAPI de ventas RF5 en `docs/openapi.yaml` (`GET /api/ventas/resumen` y esquema `VentaProductoMes`) (#6).
- Endpoint `GET /api/ventas/resumen` en `api/` (ruta/controlador/servicio/datos) con middleware de rol `cooperativa` y agregación tipada en `api/data/ventas.datos.ts` por producto y mes (`AAAA-MM`), con aislamiento estricto por `cooperativaId`, `200 []` sin ventas y solo los campos consumidos por el frontend (#6).
- Panel de ventas responsive en `web/` (`ventasSlice`, `ventasApi`, componente `PanelVentas` con CSS Modules) integrado en `InicioPagina` únicamente para `cooperativa`, con estados de carga, error y vacío (#6).
- Pruebas de integración API para RF5 (401/403, estado vacío, agrupación por producto/mes, aislamiento entre cooperativas, conservación de ventas históricas e integración con `POST /api/pedidos`) y pruebas web del slice y del panel (#6).
- Panel de ventas enriquecido en `web/` con filtros combinables por producto, año y mes, indicadores (total vendido, unidades, productos y meses) y línea de tiempo interactiva con Chart.js + `react-chartjs-2`, manteniendo el detalle mensual accesible (#6).

### Changed
- `README.md` actualizado con estado, endpoint y flujo web de RF3 (#4).
- `README.md`, `docs/bitacora.md`, `docs/impacto.md` y `docs/plan.md` actualizados con los endpoints, flujo web y decisiones de RF4 (#5).
- `README.md` y `docs/bitacora.md` actualizados con el contrato, la agregación y el panel responsive de RF5 (#6).
- `web/` incorpora las dependencias `chart.js` y `react-chartjs-2` para la línea de tiempo del panel de ventas (#6).

## [0.3.0] - 2026-12-09

### Added
- Contrato OpenAPI de productos RF2 en `docs/openapi.yaml` (`GET /api/productos`, `POST /api/productos`, `PUT /api/productos/{id}`, `DELETE /api/productos/{id}` y esquema `ProductoEntrada`) (#3).
- Capa de datos JSON tipada en `api/data/productos.datos.ts` y endpoints de catálogo y ABM de productos en `api/` con validación en la puerta, middleware de rol `cooperativa` y aislamiento estricto por `cooperativaId` (#3).
- Estado Redux (`productosSlice`) y componentes accesibles con CSS Modules (`ProductoFormulario`, `CatalogoProductos`, integración en `InicioPagina`) en `web/` para gestión ABM por cooperativa y catálogo en solo lectura para comprador (#3).
- Pruebas unitarias y de integración con casos límite en `api/tests/productos.validacion.test.ts`, `api/tests/productos.test.ts` y `web/` (#3).

### Changed
- `README.md` y `docs/bitacora.md` actualizados con los endpoints, flujos web y decisiones de RF2 (#3).

## [0.2.0] - 2026-12-08

### Added
- Contrato OpenAPI de sesión RF1 en `docs/openapi.yaml` (`POST /api/sesion/iniciar`, `POST /api/sesion/cerrar`, `GET /api/sesion/actual`, cookie `sesion`) (#2).
- Endpoints de sesión en `api/` con validación en la puerta, JWT (`JWT_SECRETO`, 1h) en cookie httpOnly (`SameSite=Lax`) y contraseñas hasheadas con bcryptjs (#2).
- Scaffold de frontend en `web/` (React + TypeScript + Redux Toolkit + CSS Modules) con login funcional mínimo e hidratación de sesión por cookie (#2).
- Enrutado web con `react-router-dom` (`/iniciar-sesion`, `/` protegida y página 404 con retorno al inicio) (#2).
- Pruebas de integración API para sesión (casos felices y bordes P0/P1) y pruebas web de formulario/slice/rutas (#2).
- Cobertura en validaciones de configuración para rechazar `JWT_SECRETO` ausente o vacío (#2).

### Changed
- `api/data/feria.seed.json` ahora almacena hashes bcrypt de las claves demo; las claves en texto plano quedan documentadas en `README.md` para pruebas (#2).
- `README.md` actualizado con setup de API/web, variables de entorno (`JWT_SECRETO`, `VITE_API_URL`), datos de prueba y rutas web (#2).
- Scripts de `api/` (`dev`, `start`) cargan `api/.env` con `--env-file` de Node 22; `api/.env.example` deja `JWT_SECRETO` vacío y `README.md` documenta cómo generarlo por desarrollador (#2).

### Fixed
- `api/tests/sesion.test.ts`: envío de body JSON `null` compatible con Supertest/TypeScript estricto, corrigiendo el fallo de `npm run build` en `api/` (#2).

## [0.1.0] - 2026-12-07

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
