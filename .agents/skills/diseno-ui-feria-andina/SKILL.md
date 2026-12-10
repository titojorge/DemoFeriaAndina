---
name: diseno-ui-feria-andina
description: "Trigger: organizar, mejorar, rediseñar o estilizar frontend, UI, vistas, componentes o responsive de Feria Andina."
license: Apache-2.0
metadata:
  author: "Equipo Feria Andina"
  version: "1.1"
---

## Activación

Activar al diseñar, maquetar o rediseñar componentes y páginas React de `/web`.

Objetivo: crear una interfaz cálida, artesanal y funcional, alineada con la cooperativa Manos de la Quebrada y con los flujos del MVP RF1-RF5.

## Reglas fundamentales

- Respetar React, TypeScript estricto, Redux Toolkit y CSS Modules.
- Prohibidos `any` y `key={index}`.
- Mantener la arquitectura existente y no reorganizar carpetas.
- Modificar únicamente los componentes necesarios para el cambio visual solicitado.
- Preservar funcionalidad, estados de carga, error, vacío, permisos y contratos existentes (props, rutas, Redux/API).
- No cambiar textos, roles, labels, `name`, `htmlFor` ni semántica HTML/ARIA esperados por tests o accesibilidad sin una razón explícita; si se cambian, actualizar los tests afectados de forma deliberada.
- No tocar slices, thunks, servicios ni contratos API por un motivo visual, salvo necesidad estrictamente ligada y justificada.
- Revisar `AGENTS.md`, `README.md`, `docs/historias-usuario.md`, componentes y tests relacionados antes de diseñar.
- No agregar fuentes remotas, iconos externos ni librerías visuales sin aprobación.
- No leer ni modificar archivos `.env`.

## Alcance proporcional

- **Cambio pequeño** (ajuste de espaciado, foco, contraste, alineación, corrección responsive puntual): inspección acotada, cambio mínimo, verificación del componente/flujo afectado.
- **Rediseño o cambio medio/grande** (nueva composición, refactor visual de sección, varios estados): inventario visual breve, resumen de decisiones antes de modificar, implementación incremental y verificación completa de estados/breakpoints.
- No convertir un ajuste menor en refactor visual masivo. Si se detecta deuda visual fuera de alcance, reportarla como decisión pendiente.

## Identidad visual

La interfaz debe sentirse vinculada a una feria artesanal cooperativa, no a una plataforma SaaS genérica.

Usar como base los tokens existentes en `web/src/estilos/global.css`:

- Fondo cálido: `--color-fondo` (`#f7f3ea`)
- Superficie crema: `--color-superficie` (`#fffaf0`)
- Texto: `--color-texto` (`#2f2a1f`)
- Marrón primario: `--color-primario` (`#7a4b2d`)
- Marrón oscuro: `--color-primario-oscuro` (`#5f3921`)
- Borde: `--color-borde` (`#d8cbb4`)
- Error: `--color-error` (`#9b2c2c`)
- Radio base: `--radio` (`10px`)

Interpretar estos colores como una paleta propia, pero permitir variaciones sutiles derivadas de estados y jerarquía.

### Tokens y consistencia visual

- Reutilizar variables globales existentes antes de introducir valores nuevos.
- Si un componente tocado tiene colores, bordes o espaciados hardcodeados, migrarlos a tokens existentes cuando sea seguro y local al cambio pedido.
- Evitar hex sueltos nuevos. Si hace falta un estado semántico no cubierto (éxito, aviso, info, neutro), preferir reutilizar un token existente; si no alcanza, proponer/agregar un token compartido en `global.css` con nombre semántico y cambio pequeño justificado.
- Mantener consistencia con la paleta actual: no introducir verdes/azules/rojos ajenos salvo que queden justificados y tokenizados.

Evitar:

- Gradientes decorativos
- Sombras excesivas
- Tarjetas dentro de tarjetas sin propósito
- Bordes y contornos indiscriminados
- Esquinas excesivamente redondeadas
- Colorido arcoíris sin relación con los datos
- Iconos abstractos como sustituto de etiquetas importantes
- Disposición centrada repetitiva
- Hero sections grandes en productos administrativos
- Plantillas SaaS reconocibles: menú lateral oscuro, columnas tipo dashboard genérico, glassmorphism o tres tarjetas idénticas
- Texto promocional vacío o demasiado grandilocuente

## Principios de composición

1. Resolver primero la tarea del usuario.
2. Usar jerarquía editorial clara: título, contexto, acción principal y detalle.
3. Preferir una estructura compacta y legible a una pantalla decorativa.
4. Dar mayor importancia a las acciones frecuentes.
5. Agrupar información relacionada con espaciado, no con cajas innecesarias.
6. Usar layouts asimétricos solo cuando mejoren la comprensión.
7. Mantener una longitud de texto adecuada y evitar márgenes excesivos.
8. En móvil, priorizar acciones y datos críticos; evitar desplazamiento horizontal.

## Diseño por contexto

### Comprador

Priorizar:

- Legibilidad del catálogo
- Diferencia clara entre stock disponible y agotado
- Selección de cantidades
- Total del pedido visible
- Confirmación con riesgo de error reducido
- Seguimiento comprensible de pedido y estados

### Cooperativa

Priorizar:

- Gestión rápida del catálogo
- Formularios compactos y claros
- Estados y acciones administrativas
- Pedidos y su transición de estado
- Ventas por producto y mes
- Indicadores sin sacrificar legibilidad del detalle

## CSS Modules

- Mantener estilos en archivos `.module.css` correspondientes al componente.
- Usar variables globales existentes antes de introducir valores nuevos.
- Mantener el estilo de nombres de clases existente en el archivo/componente.
- Al editar una regla, dejar propiedades ordenadas por semántica (layout, dimensión, espaciado, borde/fondo, tipografía, estados). No reordenar archivos completos sin necesidad para evitar diffs ruidosos.
- Definir estados `hover`, `focus-visible`, `disabled`, `error` y `empty` cuando aplique.
- Evitar reglas globales nuevas salvo que sean tokens o resets verdaderamente compartidos.
- Mantener el espaciado en una escala consistente.
- Justificar nuevos breakpoints por el comportamiento del layout, no por tamaños arbitrarios.
- No ocultar contenido crítico con `display: none` solo por espacio; priorizar reflujo legible.

## Accesibilidad

- Usar HTML semántico y labels reales.
- Los botones deben mostrar su acción mediante texto.
- Usar `aria-label` únicamente cuando el texto visible no sea suficiente.
- Mantener contraste y tamaños de interacción adecuados.
- Los iconos decorativos deben ocultarse de lectores de pantalla.
- Los estados vacíos y errores deben comunicarse mediante texto; no depender solo del color para stock, error, éxito o estado.
- Los mensajes dinámicos de error/éxito deben ser anunciables cuando corresponda (`role="status"`, `role="alert"` o `aria-live` según el caso), sin romper la estructura existente.
- Preservar `label`/`htmlFor`, `name`, `required`, `disabled` y asociaciones de formulario reales.
- Cuidar orden de foco en formularios y acciones destructivas; el foco visible no debe eliminarse.
- El gráfico debe acompañarse de una representación textual o tabla.
- Verificar navegación por teclado y foco visible.

## Responsive

- Diseñar primero a 320 px y probar crecimiento hasta escritorio.
- Evitar listas horizontales sin una razón operativa clara.
- Convertir tablas densas a tarjetas o filas adaptables solo si mejora la lectura.
- Mantener títulos, precios, cantidades y acciones visibles.
- No ocultar controles importantes simplemente para ahorrar espacio.

## Flujo de trabajo

1. Inspeccionar `AGENTS.md`, documentos relevantes, componentes, estilos y tests existentes del área afectada.
2. Determinar el alcance (pequeño o rediseño) y limitar el cambio a lo necesario.
3. Para rediseños/cambios medianos: crear un inventario visual breve de duplicaciones, estados faltantes y problemas responsive. Para cambios pequeños: identificar el punto exacto y su impacto.
4. Presentar un resumen breve de decisiones antes de modificar cuando el cambio no sea trivial.
5. Implementar cambios incrementales sobre componentes existentes.
6. Añadir o ajustar pruebas de Testing Library solo cuando el comportamiento/markup accesible observable cambie o cuando haga falta cubrir un estado visual relevante.
7. Ejecutar tests y lint del paquete afectado (`/web` y/o `/api` según corresponda). Si el cambio cruza paquetes, validar ambos.
8. Registrar decisiones visuales importantes en `docs/bitacora.md` cuando el cambio lo amerite.

## Verificación

Verificar explícitamente, según aplique al alcance:

- Estados: carga, éxito, error y vacío
- Roles: cooperativa y comprador
- Mobile (320 px) y escritorio
- Contraste y foco de teclado
- Persistencia del comportamiento y del contrato Redux/API
- Ausencia de scroll horizontal
- Ausencia de cambios funcionales no solicitados
- Sin dependencias nuevas
- Sin hex/valores hardcodeados nuevos innecesarios; tokens coherentes

## Contrato de salida

Devolver:

1. Vista o componentes tratados.
2. Problema visual encontrado.
3. Decisión estética aplicada y fundamento.
4. Archivos modificados.
5. Estados y breakpoints revisados.
6. Resultado de tests y lint (indicando paquete/comando ejecutado).
7. Decisión pendiente que requiera aprobación humana.
