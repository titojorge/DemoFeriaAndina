# Bitácora de Decisiones y Validaciones · Feria Andina

## 2026-12-04 · Descomposición de requerimientos funcionales RF1–RF5 en historias de usuario

### Contexto
Se relevaron los requerimientos funcionales del MVP en [Requerimientos funcionales.docx](./Requerimientos%20funcionales.docx) y las reglas del proyecto en [AGENTS.md](../AGENTS.md) para definir el backlog inicial de producto.

### Decisiones tomadas
1. **Alcance estricto al documento base:** Cada requerimiento (RF1 a RF5) se transformó en una historia de usuario con el formato «Como [rol], quiero [acción], para [beneficio]», sin incorporar funcionalidades externas al documento de requerimientos (por ejemplo, registro de usuarios, recuperación de contraseña, pasarelas de pago o exportación de reportes).
2. **Alineación con RNF y contratos HTTP de `AGENTS.md`:** Los criterios de aceptación incorporaron de forma verificable el aislamiento por cooperativa, el uso de consultas SQL parametrizadas, la usabilidad móvil (RF5), los códigos HTTP estándar (`400` con `{ error }`, `404`, `409` en conflicto de stock y `200` con `[]` para listas vacías) y el registro con fecha y hora en cambios de estado (RF4).
3. **Criterio de estimación (`S`, `M`, `L`):**
   - `S` para RF1 (login simple ya iniciado en M1–M2) y RF4 (transición de estado lineal con control de acceso ya iniciado en M4).
   - `M` para RF2 (ABM completo de productos con stock + `GET /productos`) y RF5 (nuevo panel de ventas por producto y por mes con adaptación móvil).
   - `L` para RF3 (armado y confirmación de pedido con validación atómica de stock y manejo de conflicto `409`).
4. **Registro documental:** Se creó [historias-usuario.md](./historias-usuario.md) y se completó la tabla `## Backlog priorizado` en [plan.md](./plan.md).

### Validación realizada
- Verificación manual de trazabilidad 1:1 entre `RF1`–`RF5` de [Requerimientos funcionales.docx](./Requerimientos%20funcionales.docx), [historias-usuario.md](./historias-usuario.md) y [plan.md](./plan.md).
- Confirmación de ausencia de código ejecutable o `package.json` en la etapa actual (solo documentación en `docs/`).
