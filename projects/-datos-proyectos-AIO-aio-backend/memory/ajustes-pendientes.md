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
   sigue como índice. **Se queda con `@` solo `docs/contrato-backend.md`**, que el mismo `CLAUDE.md`
   declara de lectura obligada. Los `@` del texto (líneas 75, 99 y 102) pasan igual a ruta sin `@`.
   Medir antes y después con `node ~/.claude/brain/lib/doctor.mjs --only contexto`.

**Why:** el contexto inicial de este repo era el más alto de todos (228k-326k) y bajaba la precisión.

**How to apply:** al arrancar un desarrollo en aio-backend, ofrecer el punto en el plan como un cambio
aparte del ticket, en el mismo MR.
