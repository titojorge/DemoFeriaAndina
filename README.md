# Feria Andina · MVP

Plataforma web para la cooperativa **Manos de la Quebrada** (y otras cooperativas de la feria) que permite gestionar catálogo, stock, pedidos con validación de inventario, seguimiento de estados y panel de ventas.

## Demo técnica en video

[![Ver demo técnica de Feria Andina en YouTube](https://img.youtube.com/vi/AtVP-uXWVIc/hqdefault.jpg)](https://youtu.be/AtVP-uXWVIc)

▶️ **[Ver demo completa en YouTube (02:08)](https://youtu.be/AtVP-uXWVIc)**

- `00:00` — Presentación, arquitectura (`/api` + OpenAPI + `/web`) y pipeline CI *(Fabián Choque)*
- `00:25` — RF2 Catálogo con stock y RF5 Panel de ventas con Chart.js *(Jorge Zoto)*
- `00:51` — RF1 Login por rol (`httpOnly`), interfaz por rol y RF3 Pedidos validando stock *(Lucas Ramos)*
- `01:13` — RF4 Cambio de estado, aislamiento, vista móvil, decisión JSON e impacto de IA *(Darío Mamani)*

## Estado actual (`#1`–`#6`)
- **Backend (`/api`):** Express, TypeScript estricto, persistencia en archivos JSON (`api/data/`), autenticación JWT por cookie (`RF1`), catálogo + ABM de productos con stock (`RF2`), confirmación de pedidos con validación de stock (`RF3`), listado/cambio de estado de pedidos (`RF4`) y panel de ventas agregadas por producto y por mes (`RF5`), ESLint, Vitest y Supertest.
- **Frontend (`/web`):** React + TypeScript + Redux Toolkit + CSS Modules, login funcional (`RF1`), gestión/catálogo de productos (`RF2`), armado/confirmación de pedido para comprador (`RF3`), listado + avance de estado de pedidos (`RF4`) y panel de ventas responsive con filtros y línea de tiempo (Chart.js) para cooperativa (`RF5`). Pipeline CI (`.github/workflows/`) configurado en el repositorio.

## Datos de prueba (RF1)
Usuarios de demo (clave en texto plano solo para pruebas; en `api/data/feria.seed.json` se guarda el hash bcrypt):

| Rol | Email | Clave (demo) | cooperativaId |
|---|---|---|---:|
| cooperativa | `rosa@manosquebrada.demo` | `demo-cooperativa-1` | 1 |
| cooperativa | `carmen@tejedoraspuna.demo` | `demo-cooperativa-2` | 2 |
| comprador | `martin@comprador.demo` | `demo-comprador-1` | — |

> Nota: la API nunca devuelve ni registra contraseñas. Configurar `JWT_SECRETO` en `.env` (ver `api/.env.example`). El login acepta el email sin distinguir mayúsculas/minúsculas y con espacios accidentales; la clave se valida tal cual se ingresa.

## Requisitos previos
- **Node.js** 22 o superior (`node --version`)
- **npm** (`npm --version`)

## Cómo levantar el Backend (`/api`)

1. Clonar el repositorio e ingresar a la carpeta del backend:
   ```bash
   cd api
   ```
2. Instalar dependencias:
   ```bash
   npm install
   ```
3. Copiar las variables de entorno de ejemplo y configurar el secreto JWT:
   ```bash
   cp .env.example .env
   ```
   En PowerShell también podés usar `Copy-Item .env.example .env`. Generá un secreto local:
   ```bash
   node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"
   ```
   Copiá el resultado en `JWT_SECRETO` dentro de `.env`. Cada desarrollador debe usar su propio valor; no lo compartas ni lo commitees. Los scripts `dev` y `start` cargan `api/.env` con la opción nativa `--env-file` de Node 22. Variables relevantes: `PORT` (defecto `3000`), `CORS_ORIGIN` (defecto `http://localhost:5173`), `DATA_FILE` (defecto `./data/feria.json`) y **`JWT_SECRETO` (obligatoria)** para firmar la cookie de sesión (JWT, 1h). Al iniciar, si `api/data/feria.json` no existe, se genera automáticamente desde `api/data/feria.seed.json`.
4. Iniciar el servidor en modo desarrollo:
   ```bash
   npm run dev
   ```
5. Verificar que la API responde:
   - `GET http://localhost:3000/api/salud` → `200 OK`
   - `GET http://localhost:3000/api/productos` → `200 OK` (catálogo inicial desde `api/data/feria.seed.json`)

## Endpoints de productos (`RF2`)
- `GET /api/productos` *(público, query opcional `?cooperativaId=<id>`)*: lista productos activos (`200 []` si no hay resultados).
- `POST /api/productos` *(requiere rol `cooperativa`)*: crea un producto asociado a la cooperativa autenticada (`201`).
- `PUT /api/productos/:id` *(requiere rol `cooperativa` dueña)*: actualiza `nombre`, `categoria`, `precio` y `stock` (`404` si no existe o es de otra cooperativa).
- `DELETE /api/productos/:id` *(requiere rol `cooperativa` dueña)*: baja lógica (`activo = false`, `404` si no existe, ya está inactivo o es de otra cooperativa).

## Endpoints de pedidos (`RF3`–`RF4`)
- `GET /api/pedidos` *(requiere sesión de `cooperativa` o `comprador`)*: devuelve únicamente los pedidos de la cooperativa autenticada o los pedidos creados por el comprador autenticado, ordenados del más reciente al más antiguo (`200 []` si no existen pedidos; `401` sin sesión).
- `POST /api/pedidos` *(requiere rol `comprador`)*: confirma un pedido para una cooperativa. Body: `{ cooperativaId, items: [{ productoId, cantidad }] }`.
  - `201`: pedido creado en estado `recibido`, con snapshot de ítems (`nombreProducto`, `precioUnitario`), `total` calculado en servidor y fechas ISO; descuenta stock de forma atómica.
  - `400 { error }`: body/parámetros inválidos o referencias inválidas (cooperativa/producto inexistente, inactivo, de otra cooperativa, ítems duplicados).
  - `409 { error }`: stock insuficiente para uno o más productos; **no** crea pedido ni modifica stock.
  - `401/403 { error }`: sin sesión o rol distinto de comprador.
- `PATCH /api/pedidos/:id/estado` *(requiere rol `cooperativa` dueña del pedido)*: avanza el estado del pedido siguiendo estrictamente el orden `recibido → preparado → entregado`. Body: `{ estado }`.
  - `200`: pedido actualizado con nueva fecha y hora ISO en `actualizadoEn`.
  - `400 { error }`: parámetro `:id` inválido, cuerpo inválido o transición fuera de orden (salto, retroceso o estado repetido).
  - `404 { error }`: pedido inexistente o perteneciente a otra cooperativa.
  - `401/403 { error }`: sin sesión o rol distinto de cooperativa.

## Endpoint de ventas (`RF5`)
- `GET /api/ventas/resumen` *(requiere rol `cooperativa`)*: devuelve las ventas de la cooperativa autenticada agregadas por producto y por mes (`AAAA-MM`).
  - `200`: arreglo de filas con `{ mes, productoId, nombreProducto, cantidadVendida, totalVendido }`; `[]` si la cooperativa no registra ventas.
  - Agrupa todos los pedidos confirmados (`recibido`, `preparado`, `entregado`), filtra estrictamente por el `cooperativaId` de la sesión y no expone `cooperativaId` ni `compradorId`.
  - Orden: mes descendente, total vendido descendente y `productoId` ascendente.
  - `401/403 { error }`: sin sesión o rol distinto de cooperativa.
  - La agregación se resuelve en la capa tipada `api/data/ventas.datos.ts` (adaptación JSON del MVP; no hay motor SQL en el stack).

## Comandos disponibles en `/api`
| Comando | Descripción |
|---|---|
| `npm run dev` | Levanta la API en modo desarrollo con recarga automática y carga `api/.env` |
| `npm run build` | Compila TypeScript en modo estricto hacia `api/dist/` |
| `npm start` | Ejecuta el servidor compilado y carga `api/.env` |
| `npm test` | Corre toda la suite de tests unitarios y de integración (Vitest + Supertest) |
| `npm run lint` | Verifica estilo y reglas estrictas (ESLint, prohibido `any`) |

## Cómo levantar el Frontend (`/web`)

1. En otra terminal, ingresar a la carpeta del frontend:
   ```bash
   cd web
   ```
2. Instalar dependencias:
   ```bash
   npm install
   ```
3. Copiar las variables de entorno de ejemplo:
   ```bash
   cp .env.example .env
   ```
   (PowerShell: `Copy-Item .env.example .env`)
   Variable relevante: `VITE_API_URL` (defecto `http://localhost:3000/api`).
4. Iniciar la app en modo desarrollo:
   ```bash
   npm run dev
   ```
5. Abrir `http://localhost:5173`.

> Requiere la API levantada (`cd api && npm run dev`) y `JWT_SECRETO` configurado en `api/.env`. El login usa cookie httpOnly (`credentials: 'include'`) y CORS con credenciales habilitado en la API.

Rutas web (`RF1`–`RF5`): `/iniciar-sesion` (login con carrusel de paisajes de Jujuy) y rutas protegidas separadas por rol con barra de navegación común:
- **Cooperativa:** `/cooperativa/productos` (ABM de productos con stock), `/cooperativa/pedidos` (listado y avance de estado `recibido → preparado → entregado`) y `/cooperativa/ventas` (panel de ventas por producto y mes con Chart.js y filtros).
- **Comprador:** `/comprador/catalogo` (catálogo general y armado/confirmación de pedido) y `/comprador/pedidos` (seguimiento de pedidos propios en solo lectura).
- Las rutas desconocidas muestran una página 404 con opción para volver al inicio.

## Panel de ventas (`RF5`)
La vista de `cooperativa` incluye:
- **Filtros combinables por producto, año y mes** resueltos en el cliente sobre la respuesta agregada de la API (sin cambios de contrato ni de endpoint).
- **Indicadores**: total vendido, unidades vendidas, productos con ventas y meses con ventas.
- **Línea de tiempo** con [Chart.js](https://www.chartjs.org/) 4 + `react-chartjs-2`: una serie por producto y tooltips con el monto del mes.
- **Detalle mensual accesible** en tarjetas (mes, unidades y subtotal por producto), con estados de carga, error, sin ventas y sin resultados para los filtros elegidos.
- **Responsive**: filtros en una columna y gráfico de altura fluida en mobile, sin desplazamiento horizontal.

> Justificación de dependencias: se agregaron `chart.js` y `react-chartjs-2` (registro tree-shaking de solo los módulos usados) para el gráfico interactivo y responsivo. Impacto aproximado: +60 KB gzip en el bundle web; se evaluó un SVG propio y Recharts, pero Chart.js ofrece el mejor equilibrio entre tamaño, mantenimiento y accesibilidad. Registrado en `docs/bitacora.md`.

## Comandos disponibles en `/web`
| Comando | Descripción |
|---|---|
| `npm run dev` | Levanta la app web en modo desarrollo (Vite) |
| `npm run build` | Compila TypeScript y genera el build de producción |
| `npm run preview` | Previsualiza el build de producción |
| `npm test` | Corre tests de componentes/estado (Vitest + Testing Library) |
| `npm run lint` | Verifica estilo y reglas estrictas (ESLint, prohibido `any`) |

## Estructura actual del repositorio
```text
DemoFeriaAndina/
├── .agents/skills/             # Skills del equipo (ciclo-historia-usuario, diseno-ui-feria-andina, describir-pr)
├── api/
│   ├── data/                   # Capa de persistencia JSON y datos semilla
│   ├── src/
│   │   ├── config/             # Lectura de variables de entorno (process.env)
│   │   ├── controladores/      # Handlers HTTP
│   │   ├── middlewares/        # Manejo centralizado de errores (400/404/500)
│   │   ├── rutas/              # Definición de rutas Express
│   │   ├── servicios/          # Lógica de negocio
│   │   ├── types/              # Interfaces TypeScript del dominio en español
│   │   ├── validaciones/       # Validación de entrada en la puerta
│   │   ├── app.ts              # Instancia Express exportada para Supertest
│   │   └── server.ts           # Punto de entrada del servidor
│   └── tests/                  # Pruebas unitarias y de integración
├── web/
│   ├── src/
│   │   ├── app/                # Store y hooks tipados de Redux Toolkit
│   │   ├── features/sesion/    # Slice, thunks y servicio API de sesión (RF1)
│   │   ├── features/productos/ # Slice, thunks y servicio API de productos (RF2)
│   │   ├── features/pedidos/   # Slice, thunks y servicio API de pedidos (RF3–RF4)
│   │   ├── features/ventas/    # Slice, thunks y servicio API de ventas (RF5)
│   │   ├── componentes/        # Componentes UI (CSS Modules), incluye ListadoPedidos (RF4) y PanelVentas (RF5)
│   │   ├── paginas/            # Páginas/vistas
│   │   ├── servicios/          # Cliente HTTP base (credentials: include)
│   │   ├── estilos/            # Estilos globales
│   │   └── test/               # Setup de Testing Library
│   └── ...                     # Vite, tsconfig, eslint, vitest
├── docs/
│   ├── openapi.yaml            # Contrato API compartido entre Front y Back
│   ├── plan.md                 # Equipo, sprints, backlog y gitflow
│   ├── historias-usuario.md    # RF1–RF5 y criterios de aceptación
│   ├── bitacora.md             # Registro de decisiones con IA
│   ├── impacto.md              # Medición del impacto de la IA
│   └── cheatsheet.md           # Guía rápida del equipo
├── AGENTS.md                   # Reglas técnicas para agentes de IA
├── CHANGELOG.md                # Historial de cambios
└── README.md                   # Esta guía
```

## Próximos pasos (fuera del MVP)
- Pagos en línea, envíos con seguimiento, notificaciones automáticas y aplicación móvil nativa.
- Migración futura de `api/data/` a PostgreSQL sin alterar rutas ni servicios gracias a la capa desacoplada.
