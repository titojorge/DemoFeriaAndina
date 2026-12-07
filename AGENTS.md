# Feria Andina · Instrucciones para Agentes de IA

## 1. Stack Tecnológico
- *Frontend (/web):* React, TypeScript (modo estricto), Redux Toolkit, CSS Modules, Testing Library.
- *Backend (/api):* Node.js, Express, TypeScript (modo estricto), persistencia en archivos JSON tipados (capa de datos desacoplada en api/data/).
- *Testing:* Vitest y Supertest.

## 2. Comandos Habituales
- *Instalar dependencias:* npm install
- *Ejecutar pruebas:* npm test
- *Revisar estilo y linter:* npm run lint

## 3. Convenciones Generales y de Dominio
- *Idioma del dominio:* Nombres de variables, funciones, rutas y entidades en español (producto, pedido, cooperativa).
- *TypeScript estricto:* Prohibido el uso de any. Tipar explícitamente props, hooks, parámetros y todas las interfaces de respuesta de los endpoints.
- *Commits:* Seguir el estándar Conventional Commits (feat:, fix:, docs:, test:).
- *Documentación:* Documentar el código de manera clara y mantener actualizados los contratos y decisiones en docs/ (incluyendo docs/bitacora.md).
- *Estructura:* Ubicar los tests en carpetas dedicadas a pruebas y respetar estrictamente la arquitectura de carpetas existente.

## 4. Reglas del Backend (/api)
- *Separación de responsabilidades:* Mantener desacopladas las capas de rutas, controladores, servicios, validaciones y acceso a datos (api/data/).
- *Validación en la puerta:* Validar todos los parámetros en la ruta (ej. cooperativaId, pagina) antes de invocar servicios o datos. Si son inválidos, responder 400 con formato { error }.
- *Respuestas HTTP estándar:*
  - Lista vacía: 200 con [].
  - Recurso inexistente: 404.
  - Error interno (500): devolver un mensaje genérico al cliente y registrar el detalle en el log; nunca exponer stack ni error.message.
- *Seguridad y acceso:*
  - Acceder y modificar datos únicamente a través de la capa tipada en `api/data/`, devolviendo solo los campos que consume el frontend y asegurando aislamiento estricto por `cooperativaId`.
  - Leer secretos y configuraciones exclusivamente desde variables de entorno (process.env).

## 5. Reglas del Frontend (/web)
- *Estado global:* Usar Redux Toolkit para datos compartidos; los thunks deben manejar los estados de carga, éxito y error. No almacenar datos derivados en el estado.
- *Componentes y Hooks:* Usar hooks tipados, incluir dependencias completas en useEffect, utilizar key estables en listas y garantizar HTML accesible (alt, roles ARIA).
- *Estilos:* Utilizar CSS Modules.

## 6. Flujo de Trabajo, Testing y Revisión
- *Ciclo de historia de usuario (skill del equipo):* Para trabajar cualquier historia (`RF1`–`RF5`), issue o rama `feature/<issue>-<nombre>`, seguir obligatoriamente la skill `.agents/skills/ciclo-historia-usuario/SKILL.md` (5 fases: Diseño → Código → Tests → Docs → Review y CI) y sus prompts en `.agents/skills/ciclo-historia-usuario/assets/prompts-arranque.md`.
- *Desarrollo incremental:* Construir funcionalidades paso a paso, tomando los documentos aprobados en docs/ como fuente de contexto. No avanzar sin validar el resultado del paso anterior.
- *Protocolo de revisión de código:*
  1. Analizar y comprender el código antes de modificar archivos.
  2. Documentar cada hallazgo con evidencia y emitir un veredicto: aceptar, ajustar o descartar.
  3. Al corregir un bug, escribir primero un test que reproduzca el fallo, aplicar el cambio mínimo necesario y volver a verificar.
- *Calidad de los tests:* Incluir pruebas de API, componentes y reglas de negocio (no limitarse a verificar que un endpoint devuelve 200 o que un componente renderiza).
- *Verificación y bitácora:* Ejecutar npm test y npm run lint antes de dar por cerrado cualquier cambio, y registrar las decisiones importantes y pruebas de validación en docs/bitacora.md.

## 7. Prohibiciones (No hacer)
- *No* usar any, key={index}, ni dejar props o respuestas HTTP sin tipar.
- *No* acceder a archivos de datos sin pasar por `api/data/` ni omitir la validación de pertenencia por `cooperativaId`.
- *No* cambiar contratos públicos de la API para forzar que pase un test.
- *No* agregar dependencias nuevas sin avisar, justificarlo y acordarlo previamente.
- *No* leer ni modificar archivos .env, ni hardcodear secretos en el código.
- *No* modificar la estructura de carpetas del proyecto.
- *No* hacer git push al repositorio.
- *No* asumir requerimientos no solicitados ni implementar módulos completos en un solo paso.