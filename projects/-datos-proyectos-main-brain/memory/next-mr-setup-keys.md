---
name: next-mr-setup-keys
description: "Correcciones de configuración acordadas el 2026-11-30 para el próximo MR de main-brain (setup, plantilla de secrets, MANUAL_WEB)"
metadata:
  node_type: memory
  type: project
  originSessionId: 715334a3-bf39-4692-9399-b98beda6d0f2
  modified: 2026-11-30T19:12:26.279Z
---

Fabian aprobó el 2026-11-30 incluir en el próximo MR de main-brain (rama feature/* desde origin/qa):

1. `core/skills/setup/setup.mjs`: separar claves obligatorias de opcionales. Hoy marca "Sin valor" todas las del prefijo del proyecto, incluidas `AIO_FRONT`/`AIO_BACKEND` (solo hacen falta si el repo hermano no está en la misma carpeta) y URL con valor por defecto.
2. `core/templates/secrets.example.env`: quitar claves que ningún código lee: `*_MANUAL_TECNICO` y `EPSILON_FRONT`/`EPSILON_BACKEND`/`EPSILON_MANUAL_WEB`.
3. Manual de usuario: una sola clave transversal **`MANUAL_WEB`** (nombre elegido por Fabian), en vez de `AIO_MANUAL_WEB` por proyecto. Hoy la nombran `manualRootSetting` en `.claude/manual/manual.json` de aio-app y app-movil, y `manuals/skills/update-manual/lib/manual.mjs`. Cambio aditivo: aceptar `MANUAL_WEB` y seguir leyendo la clave vieja como respaldo, porque hay ramas vivas con el `manual.json` viejo.

**Why:** las rutas de repos no son secretos y la misma ruta (`manua-web`) se repetía por proyecto; el setup hacía creer que faltaba configuración.

**How to apply:** al abrir el próximo aporte a main-brain, incluir estos tres puntos junto con lo que siga del plan de migración ([[main-brain-independent-of-brain]]).
