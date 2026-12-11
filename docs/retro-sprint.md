# Retro · Sprint del proyecto integrador

Fecha: 11/12/2026 · Formato: Empezar · Dejar · Seguir

## Empezar
- **Control de versiones y Pull Requests:**
  - Asignar cada PR a una persona al abrirlo (revisado por el Scrum Master en la próxima retro).
  - Documentar las resoluciones de un merge en un comentario de la review.
- **Diseño, interfaces y UX/UI:**
  - Prestar más atención a los estilos y la organización visual de las interfaces.
  - Optimizar UX/UI.
- **Ceremonias y gestión de historias de usuario:**
  - Incorporar daily.
  - Añadir subtareas dentro de las historias de usuario de complejidad M y L.
  - Reunirse por chat a las 11:00 AM para repartir las historias de usuario (controlado por el Scrum Master).
- **Datos y lógica de negocio:**
  - Reforzar la lógica de los datos empleados.
- **Uso de IA y prompts:**
  - Refinar los prompts para la IA con otras IA para que el pedido sea más específico y no produzca ambigüedad.

## Dejar
- **Control de versiones y Pull Requests:**
  - Mantener ramas paralelas por mucho tiempo sin ser mergeadas a `main`.
- **Diseño, interfaces y UX/UI:**
  - Asumir que la IA diseña bien las pantallas.
  - Usar el estilo genérico de IA.
- **Datos y lógica de negocio:**
  - Usar JSON.
- **Uso de IA y prompts:**
  - Realizar pedidos ambiguos en el prompt.

## Seguir
- **Control de versiones y Pull Requests:**
  - Revisar los PR de los compañeros en local antes de aceptar los cambios.
  - Documentar los cambios implementados en los PR con el formato de la skill `/describir-pr`.
- **Ceremonias y gestión de historias de usuario:**
  - Mantener el ciclo de historia de usuario e ir anotando en bitácora las decisiones importantes.
- **Datos y lógica de negocio:**
  - Implementar SQL.
  - Cuidar la lógica del negocio.
- **Uso de IA y prompts:**
  - Pedir a la IA reformulación de las interfaces cuando presenten información de distintas temáticas.
- **Testing y calidad:**
  - Continuar con los test manuales a pesar de que se corran los test automáticos.

## Acuerdos de acción
| Acuerdo | Responsable | Se revisa |
|---|---|---|
| Asignar cada PR a una persona al abrirlo, evitar ramas paralelas prolongadas, revisar en local y documentar cambios (`/describir-pr`) y resoluciones de merge en comentarios. | Todo el equipo / Scrum Master | En cada PR y próxima retro |
| Realizar daily y reunirse por chat a las 11:00 AM para repartir historias de usuario. | Scrum Master / Todo el equipo | Próxima daily |
| Añadir subtareas a las historias de usuario de complejidad M y L y mantener la bitácora de decisiones importantes. | Todo el equipo | Próximo planning |
| Migrar de JSON a SQL y reforzar/cuidar la lógica de datos y de negocio. | Equipo de desarrollo / Backend | Próxima revisión de sprint |
| Rediseñar y optimizar las interfaces (UX/UI) evitando estilos genéricos de IA y refinando prompts antes de generar pantallas. | Equipo de desarrollo / Frontend | Próxima demo / review |
| Mantener la ejecución de pruebas manuales en complemento a los tests automáticos. | Todo el equipo / QA | Antes de cerrar cada historia |