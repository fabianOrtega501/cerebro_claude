---
name: comentarios-mr-alimentan-reglas
description: "Después de resolver los comentarios de un MR, cada comentario se convierte en regla de los desarrollos para que no se repita"
metadata:
  node_type: memory
  type: feedback
  originSessionId: a3aa6fbf-6bb2-456a-984b-2fe9fe8169f1
  modified: 2026-11-27T16:15:28.783Z
---

Después de resolver los comentarios de revisión de un MR (de Andrés, Steveen o quien sea), **siempre**
se alimentan las reglas de los desarrollos con cada comentario, en el mismo turno y sin esperar a que
se pida:

- Lo mecánico (un patrón que se puede reconocer en la línea): regla nueva en
  el `.claude/standards.json` del repo (si vale para todos los proyectos, se propone como regla del
  equipo en `development` con `contribute-main-brain`), probada con casos que deben negarse y casos
  que deben pasar.
- Lo que pide criterio: una memoria en el `.claude/memory/` del repo, con su línea en `MEMORY.md`
  (va con el commit del ticket).
- Un punto en la lista de [[revision-de-pares-propia]], citando el ticket y el revisor.

Después se pasan las reglas nuevas sobre todo el diff de la rama, para encontrar otros casos que el
revisor no marcó.

Aplica a todo comentario de Git que proceda, de cualquier revisor y en cualquier ronda, también cuando
solo se atiende una parte de los comentarios. Fabian lo reiteró el 2026-11-27 (ticket 11787): lo que se
corrige y no queda en las reglas o memorias de la aplicación vuelve a aparecer en el siguiente MR. Un
comentario que choca con una regla del AIO no se vuelve regla: predomina la del AIO
([[no-usar-pint-en-aio]]).

**Why:** Fabian lo pidió el 2026-11-25, con los comentarios de los MR 3004 y 2403 del ticket 11934: los
mismos comentarios no deben volver en otro MR.

**How to apply:** es el último paso de resolver comentarios de un MR, antes de proponer el commit. Una regla
nueva en `standards.json` es un archivo del equipo dentro del repo: va con el sí de Fabian.
