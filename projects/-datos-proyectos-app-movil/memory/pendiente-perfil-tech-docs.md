---
name: pendiente-perfil-tech-docs
description: TAREA PENDIENTE en app-movil — .claude/tech-docs.json ya está creado en la rama del 11687 sin commit; incluirlo en el commit de esa rama
metadata:
  type: project
---

**Tarea pendiente (2026-11-27):** `.claude/tech-docs.json` ya está creado, sin commit, en la rama `feature/11687-fabian-originDesa-CorrecionPermisoRastreoAMI`. Fabian pidió agregarlo ahí porque está trabajando en esa rama. Recordárselo al cerrar ese desarrollo, para que vaya en su commit. Parte de [[main-brain-independent-of-brain]]: la skill `development:update-tech-docs` de main-brain lee este perfil (`techDocs: false`, solo docblocks de `.ts` y `.vue` en `src/`).

**Why:** un archivo sin seguimiento acompaña a cualquier cambio de rama; si no entra en el commit del 11687, termina en otro MR o se pierde.

**How to apply:** al proponer el commit de esa rama, incluir `.claude/tech-docs.json` en la lista de archivos y decir qué es. Si cambió de rama sin commitearlo, preguntar dónde va. Cuando llegue a `desa`, borrar esta memoria.
