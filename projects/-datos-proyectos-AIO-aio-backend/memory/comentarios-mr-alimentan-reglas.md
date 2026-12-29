---
name: comentarios-mr-alimentan-reglas
description: "Toda revisión (propia, de terceros, comentarios de git o en archivo) se evalúa y lo del equipo se vuelve regla genérica de una vez"
metadata:
  node_type: memory
  type: feedback
  originSessionId: a3aa6fbf-6bb2-456a-984b-2fe9fe8169f1
  modified: 2026-12-29T21:00:00.000Z
---

Al cerrar cualquier revisión se sigue «Qué se aprende» de `development:peer-review`
(`references/learn-from-reviews.md`), en el mismo turno y sin esperar a que se pida. Las cuatro fuentes:

- **Propia**: los hallazgos del modo propio antes del commit.
- **De terceros**: lo que se confirma al revisar el MR de un compañero, y lo que otro revisor vio y nosotros no.
- **Comentarios de git**: los de un MR propio devuelto o de uno que se revisa.
- **Comentarios en archivo**: un informe de revisión entregado como archivo o pegado, como pasó con el
  front de Status.

Cada punto: ¿es válido en el código? ¿ya lo cubre una regla del equipo, una lente, el repo o su
`standards.json`? Si no, se redacta de una vez en forma genérica (sin personas, tickets ni fechas) y va a
su lugar: regla del equipo o lente en main-brain con `contribute-main-brain`, regla mecánica en
`standards.json`, convención en la documentación o memoria del repo. Lo que no parezca del equipo se le
pregunta a Fabian: personal o equipo. Después se pasa la regla por toda la rama.

Un comentario que choca con una regla escrita del repo no se vuelve regla: predomina el repo
([[no-usar-pint-en-aio]]). Ya no se agregan puntos a `revision-de-pares-propia`: las lentes la reemplazan.

**Why:** Fabian lo pidió el 2026-11-25 y lo reiteró el 2026-11-27; el 2026-12-29 pidió unificarlo para
todas las revisiones, en forma genérica y como reglas del equipo, para que los comentarios no vuelvan.

**How to apply:** último paso de toda revisión y de resolver comentarios, antes de proponer el commit. Los
pasos de git (rama, commit, push) siguen pidiendo su sí.
