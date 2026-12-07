# Feria Andina · MVP

Plataforma web para la cooperativa **Manos de la Quebrada** (y otras cooperativas de la feria) que permite gestionar catálogo, stock, pedidos con validación de inventario, seguimiento de estados y panel de ventas.

## Estado actual del setup (`#1`)
- **Backend (`/api`):** Inicializado con Node.js, Express, TypeScript estricto, persistencia en archivos JSON (`api/data/`), ESLint, Vitest y Supertest.
- **Frontend (`/web`) y Pipeline CI (`.github/workflows/`):** Pendiente de incorporar en la segunda parte del issue `#1`.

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
3. *(Opcional)* Copiar las variables de entorno de ejemplo:
   ```bash
   cp .env.example .env
   ```
   Si no se define `.env`, el servidor usa valores por defecto (`PORT=3000`, `CORS_ORIGIN=http://localhost:5173`, `DATA_FILE=./data/feria.json`). Al iniciar, si `api/data/feria.json` no existe, se genera automáticamente desde `api/data/feria.seed.json`.
4. Iniciar el servidor en modo desarrollo:
   ```bash
   npm run dev
   ```
5. Verificar que la API responde:
   - `GET http://localhost:3000/api/salud` → `200 OK`

## Comandos disponibles en `/api`
| Comando | Descripción |
|---|---|
| `npm run dev` | Levanta la API en modo desarrollo con recarga automática (`tsx watch`) |
| `npm run build` | Compila TypeScript en modo estricto hacia `api/dist/` |
| `npm start` | Ejecuta el servidor compilado (`node dist/src/server.js`) |
| `npm test` | Corre toda la suite de tests unitarios y de integración (Vitest + Supertest) |
| `npm run lint` | Verifica estilo y reglas estrictas (ESLint, prohibido `any`) |

## Estructura actual del repositorio
```text
DemoFeriaAndina/
├── .agents/skills/             # Skills del equipo (ciclo-historia-usuario)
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
