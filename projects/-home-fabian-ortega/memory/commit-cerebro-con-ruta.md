---
name: commit-cerebro-con-ruta
description: En ~/.claude el commit va con la ruta explícita porque el índice suele traer cambios staged de otras sesiones
metadata:
  node_type: memory
  type: feedback
  originSessionId: d6bf2c85-c979-45f0-b7e2-68900d960244
  modified: 2026-12-06T20:16:58.048Z
---

En el cerebro (`~/.claude`), el commit se hace con la ruta explícita (`git commit -m "…" -- <archivos>`) cuando el índice tiene cosas de otras sesiones, y antes se revisa `git diff --cached --name-only`.

**Why:** el 2026-12-06 un `git add brain/main-brain.json` seguido de `git commit` sin ruta arrastró 11 borrados de skills y hooks que otra sesión había dejado staged; hubo que deshacerlo con `git reset --soft` antes del push.

**How to apply:** en todo commit del cerebro (y en cualquier repo con índice ajeno), commit con `-- <archivos>` y mostrar el `--cached` antes de proponerlo.
