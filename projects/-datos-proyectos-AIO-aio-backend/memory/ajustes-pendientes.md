---
name: ajustes-pendientes
description: Ajustes de aio-backend sin rama propia, que se agregan en el próximo desarrollo del repo; ofrecerlos al arrancarlo
metadata:
  type: project
---

Ajustes encontrados fuera de un ticket. Fabian decidió el 2026-12-11 no abrirles rama: se agregan en
el **próximo desarrollo** que se inicie en aio-backend, con su sí, y se borran de aquí al quedar en un
commit.

1. **Quitar los `@` de la tabla de documentos del `CLAUDE.md`** (líneas 169 a 227 al 2026-12-11, 58
   imports). Un `@ruta` carga el documento completo en cada sesión: unos 678 KB y ~170.000 tokens por
   llamada (diagnóstico de consumo del 2026-12-10). Cambio: `@docs/...` → `` `docs/...` `` en la tabla, que
   sigue como índice. **`docs/contrato-backend.md` pasa a regla (punto 2)**: el hook
   `claude-md-import-guard` ya niega los `@docs`. Los `@` del texto (líneas 75, 99 y 102) pasan igual a ruta sin `@`.
   Medir antes y después con `node ~/.claude/brain/lib/doctor.mjs --only contexto`.
   **Ya está hecho como parche** (2026-12-28, commit `e525c5db0`, no mezclado): al crear la rama,
   `git am ~/.claude/cache/pendientes/aio-backend-claude-md-enlaces.patch`. Pasa 65 `@docs/` a enlaces
   `[docs/...](docs/...)` y deja el contexto en 58 KB. Si choca porque el inventario creció, se rehace a
   mano con la misma regla; al quedar en un commit se borran el punto y el parche.
2. **Índice de contexto (development 0.33.0).** Después de aplicar el parche del punto 1, desde la raíz
   del repo: `node ~/.claude/plugins/cache/main-brain/development/<versión>/skills/update-tech-docs/lib/sync-context-rules.mjs`.
   Sin opciones escribe (y hasta 0.33.0 una opción desconocida como `--help` también escribe): genera 8
   reglas `.claude/rules/docs-<módulo>.md` desde `tech-docs.json` (avl, flex, maintenance, mobile,
   operation, respel, settings, vehicle-control), que cargan cada documento solo al tocar su código.
   `docs/contrato-backend.md` sale del `@` y va a una regla a mano `.claude/rules/contrato-backend.md`
   con paths `routes/**` y `app/Http/**`. Medir con Doctor antes y después.

**Why:** el contexto inicial de este repo era el más alto de todos (228k-326k) y bajaba la precisión.

**How to apply:** al arrancar un desarrollo en aio-backend, ofrecer el punto en el plan como un cambio
aparte del ticket, en el mismo MR.
