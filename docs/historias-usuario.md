# Historias de Usuario (RF1–RF5) · Feria Andina

Fuente de requerimientos: [Requerimientos-funcionales.docx](./Requerimientos-funcionales.docx)
Reglas técnicas y de dominio: [AGENTS.md](../AGENTS.md)

---

## RF1 · Login simple con dos roles (`cooperativa` y `comprador`)

**Historia:**
Como cooperativa o comprador, quiero iniciar sesión con un login simple según mi rol, para acceder únicamente a las funcionalidades habilitadas para mi perfil.

**Criterios de aceptación:**
- [x] El endpoint de autenticación distingue exclusivamente los roles `cooperativa` y `comprador`, y ante parámetros faltantes o inválidos responde `400` con formato `{ error }`.
- [x] Una `cooperativa` autenticada solo puede visualizar y modificar recursos pertenecientes a su propia cooperativa (aislamiento entre cooperativas).
- [x] Un `comprador` autenticado no puede ejecutar operaciones de administración de productos ni cambiar estados de pedidos.

**Estimación:** `S` · **Estado:** ✅ Completado ([Issue `#2`](https://github.com/titojorge/DemoFeriaAndina/issues/2) · `POST /api/sesion/iniciar`, `POST /api/sesion/cerrar`, `GET /api/sesion/actual`, cookie `httpOnly` y rutas web por rol)

---

## RF2 · ABM de productos con stock

**Historia:**
Como cooperativa, quiero dar de alta, modificar y dar de baja mis productos con su stock, para mantener actualizado el catálogo disponible en la feria.

**Criterios de aceptación:**
- [x] La cooperativa puede crear, editar y eliminar sus propios productos con su stock; los parámetros inválidos o stock negativo devuelven `400` con formato `{ error }`.
- [x] `GET /productos` devuelve el catálogo de productos con las columnas requeridas por el frontend (`200` con `[]` cuando no existan productos).
- [x] Si una cooperativa intenta modificar o dar de baja un producto inexistente o de otra cooperativa, responde `404`.

**Estimación:** `M` · **Estado:** ✅ Completado ([Issue `#3`](https://github.com/titojorge/DemoFeriaAndina/issues/3) · `GET/POST /api/productos`, `PUT/DELETE /api/productos/:id` y `/cooperativa/productos`)

---

## RF3 · Armado y confirmación de pedido validando stock

**Historia:**
Como comprador, quiero armar un pedido y confirmarlo, para adquirir productos disponibles sin superar el stock existente.

**Criterios de aceptación:**
- [x] El comprador puede seleccionar productos y cantidades válidas para armar su pedido; cantidades o identificadores inválidos responden `400` con formato `{ error }`.
- [x] Al confirmar mediante `POST /pedidos`, si la cantidad solicitada de algún producto supera su stock actual, la API responde `409` y no crea el pedido ni modifica el stock.
- [x] Si el stock es suficiente para todos los ítems, el pedido queda creado en estado inicial `recibido` y se descuenta el stock correspondiente.

**Estimación:** `L` · **Estado:** ✅ Completado ([Issue `#4`](https://github.com/titojorge/DemoFeriaAndina/issues/4) · `POST /api/pedidos` con descuento atómico y `/comprador/catalogo`)

---

## RF4 · Cambio de estado del pedido

**Historia:**
Como cooperativa, quiero cambiar el estado de un pedido, para que el comprador sepa en qué etapa está.

**Criterios de aceptación:**
- [x] Solo puede pasar de `recibido` → `preparado` → `entregado`, en ese orden (cualquier transición inválida o parámetro incorrecto responde `400` con formato `{ error }`).
- [x] Si el pedido no existe o es de otra cooperativa, responde `404`.
- [x] El cambio queda registrado con fecha y hora.

**Estimación:** `S` · **Estado:** ✅ Completado ([Issue `#5`](https://github.com/titojorge/DemoFeriaAndina/issues/5) · `GET /api/pedidos`, `PATCH /api/pedidos/:id/estado`, `/cooperativa/pedidos` y `/comprador/pedidos`)

---

## RF5 · Panel con ventas por producto y por mes

**Historia:**
Como cooperativa, quiero consultar un panel con mis ventas agrupadas por producto y por mes, para conocer la evolución de mis ventas en la feria.

**Criterios de aceptación:**
- [x] El panel muestra únicamente las ventas de la cooperativa autenticada agrupadas por producto y por mes; si no tiene ventas, la API responde `200` con `[]` y la interfaz informa el estado vacío.
- [x] La consulta de agregación opera sobre la capa tipada en `api/data/` filtrando por la cooperativa autenticada y devuelve solo los campos consumidos por el frontend, sin exponer datos de otras cooperativas.
- [x] La vista del panel es responsiva y usable desde un teléfono celular sin perder legibilidad ni requerir desplazamiento horizontal.

**Estimación:** `M` · **Estado:** ✅ Completado ([Issue `#6`](https://github.com/titojorge/DemoFeriaAndina/issues/6) · `GET /api/ventas/resumen` y `/cooperativa/ventas` con filtros y Chart.js)
