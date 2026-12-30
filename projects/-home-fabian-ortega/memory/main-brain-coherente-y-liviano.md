---
name: main-brain-coherente-y-liviano
description: Todo cambio en main-brain se revisa por coherencia entre skills y por su costo en tokens antes de entregarlo
metadata:
  node_type: memory
  type: feedback
  originSessionId: 27292b16-5b09-461e-a8e2-3cab9da96b94
  modified: 2026-12-30T17:42:29.439Z
---

En cada cambio a main-brain se revisa que las skills sigan siendo coherentes entre sí y que el gasto de tokens no crezca sin necesidad. Fabian lo pidió como norma permanente el 2026-12-30.

**Why:** varias skills repetían las mismas tablas, y cada una se carga completa en la sesión.
**How to apply:** antes de agregar texto, buscar si otra skill ya lo dice y dejarlo en un solo archivo de `references/`; medir el tamaño de cada SKILL.md antes y después, y decirlo en el resumen; los documentos grandes se leen por secciones.
