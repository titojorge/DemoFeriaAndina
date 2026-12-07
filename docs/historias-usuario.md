# Historias de Usuario (RF1–RF5) · Feria Andina

Fuente de requerimientos: [Requerimientos-funcionales.docx](./Requerimientos-funcionales.docx)
Reglas técnicas y de dominio: [AGENTS.md](../AGENTS.md)

---

## RF1 · Login simple con dos roles (`cooperativa` y `comprador`)

**Historia:**
Como cooperativa o comprador, quiero iniciar sesión con un login simple según mi rol, para acceder únicamente a las funcionalidades habilitadas para mi perfil.

**Criterios de aceptación:**
- El endpoint de autenticación distingue exclusivamente los roles `cooperativa` y `comprador`, y ante parámetros faltantes o inválidos responde `400` con formato `{ error }`.
- Una `cooperativa` autenticada solo puede visualizar y modificar recursos pertenecientes a su propia cooperativa (aislamiento entre cooperativas).
- Un `comprador` autenticado no puede ejecutar operaciones de administración de productos ni cambiar estados de pedidos.

**Estimación:** `S`

---

## RF2 · ABM de productos con stock

**Historia:**
Como cooperativa, quiero dar de alta, modificar y dar de baja mis productos con su stock, para mantener actualizado el catálogo disponible en la feria.

**Criterios de aceptación:**
- La cooperativa puede crear, editar y eliminar sus propios productos con su stock; los parámetros inválidos o stock negativo devuelven `400` con formato `{ error }`.
- `GET /productos` devuelve el catálogo de productos con las columnas requeridas por el frontend (`200` con `[]` cuando no existan productos).
- Si una cooperativa intenta modificar o dar de baja un producto inexistente o de otra cooperativa, responde `404`.

**Estimación:** `M`

---

## RF3 · Armado y confirmación de pedido validando stock

**Historia:**
Como comprador, quiero armar un pedido y confirmarlo, para adquirir productos disponibles sin superar el stock existente.

**Criterios de aceptación:**
- El comprador puede seleccionar productos y cantidades válidas para armar su pedido; cantidades o identificadores inválidos responden `400` con formato `{ error }`.
- Al confirmar mediante `POST /pedidos`, si la cantidad solicitada de algún producto supera su stock actual, la API responde `409` y no crea el pedido ni modifica el stock.
- Si el stock es suficiente para todos los ítems, el pedido queda creado en estado inicial `recibido` y se descuenta el stock correspondiente.

**Estimación:** `L`

---

## RF4 · Cambio de estado del pedido

**Historia:**
Como cooperativa, quiero cambiar el estado de un pedido, para que el comprador sepa en qué etapa está.

**Criterios de aceptación:**
- Solo puede pasar de `recibido` → `preparado` → `entregado`, en ese orden (cualquier transición inválida o parámetro incorrecto responde `400` con formato `{ error }`).
- Si el pedido no existe o es de otra cooperativa, responde `404`.
- El cambio queda registrado con fecha y hora.

**Estimación:** `S`

---

## RF5 · Panel con ventas por producto y por mes

**Historia:**
Como cooperativa, quiero consultar un panel con mis ventas agrupadas por producto y por mes, para conocer la evolución de mis ventas en la feria.

**Criterios de aceptación:**
- El panel muestra únicamente las ventas de la cooperativa autenticada agrupadas por producto y por mes; si no tiene ventas, la API responde `200` con `[]` y la interfaz informa el estado vacío.
- La consulta de agregación opera sobre la capa tipada en `api/data/` filtrando por la cooperativa autenticada y devuelve solo los campos consumidos por el frontend, sin exponer datos de otras cooperativas.
- La vista del panel es responsiva y usable desde un teléfono celular sin perder legibilidad ni requerir desplazamiento horizontal.

**Estimación:** `M`
