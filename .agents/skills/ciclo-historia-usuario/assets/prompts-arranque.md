# Prompts de arranque · Ciclo de Historia de Usuario

Usar estos prompts al iniciar cada una de las 5 fases de una historia (`RF1`–`RF5`).

---

## 1. Diseño · Antes del código: el contrato y los datos
- Actualizar `docs/openapi.yaml` con los endpoints nuevos.
- Definir el modelo y las operaciones de datos necesarias en `api/data/`.

**Prompt de arranque:**
```text
Con el brief, el AGENTS.md y docs/openapi.yaml, proponé los endpoints que faltan para <RFx>: ruta, método, parámetros, respuestas y códigos de error. Después, el modelo y operaciones necesarias en api/data/. No escribas código todavía.
```

**Checkpoint:** El equipo aprobó el OpenAPI en un PR.

---

## 2. Código · Una historia por rama, un PR por historia
- Usar las skills del equipo para arrancar cada pieza.
- Revisar antes de commitear: tipos, estado, consultas y códigos HTTP.

**Prompt de arranque:**
```text
Implementá la historia #<issue> siguiendo AGENTS.md y docs/openapi.yaml.
Primero mostrame el plan (archivos que vas a tocar y por qué); después el código.
Acceso a datos en api/data/ tipado y aislado, sin dependencias nuevas, sin any.
```

**Checkpoint:** La historia cumple sus criterios de aceptación en tu máquina.

---

## 3. Tests · Cada regla de negocio, con sus bordes
- Pedir a la IA los casos borde y validar la lista antes de escribir los tests.
- Sumar un test de integración por endpoint nuevo, con la base de prueba.

**Prompt de arranque:**
```text
Listá los casos borde de <regla de negocio / historia> (ej. transiciones inválidas, pedidos de otra cooperativa, recursos inexistentes, parámetros inválidos).
No escribas los tests todavía.
```

**Checkpoint:** Rompés la regla a propósito y algún test falla.

---

## 4. Docs · Que la documentación diga la verdad
- Actualizar `README`, `CHANGELOG` y `docs/bitacora.md` en el mismo PR que cambia el comportamiento.
- Comparar `docs/openapi.yaml` con las rutas reales antes de cerrar cada sprint.

**Prompt de arranque:**
```text
Compará docs/openapi.yaml con las rutas reales de api/ y listá cada diferencia.
No cambies nada: primero quiero la lista.
```

**Checkpoint:** Alguien que no escribió el código sigue el `README` y levanta el proyecto.

---

## 5. Review y CI · Nada entra a `main` sin revisión y sin verde
- Cada PR lo revisa otra persona del equipo, con la IA como segunda opinión y un veredicto por comentario (`aceptar`, `ajustar`, `descartar`).
- El pipeline corre lint y tests; `main` exige el check en verde.

**Prompt de arranque:**
```text
/describir-pr con el issue #<issue>
```

**Checkpoint:** El PR tiene descripción, una revisión humana y el check en verde.
