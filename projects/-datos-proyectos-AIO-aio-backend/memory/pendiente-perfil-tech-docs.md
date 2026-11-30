---
name: pendiente-perfil-tech-docs
description: TAREA PENDIENTE en aio-backend — .claude/tech-docs.json ya está creado en la rama del 11629 sin commit; incluirlo en el commit de esa rama
metadata:
  type: project
---

**Tarea pendiente (2026-11-27):** `.claude/tech-docs.json` ya está creado, sin commit, en la rama `feature/11629-fabian-originDesa-CierreNotificacionProcesos`. Fabian pidió agregarlo ahí porque está trabajando en esa rama. Recordárselo al cerrar ese desarrollo, para que vaya en su commit. Parte de [[main-brain-independent-of-brain]]: la skill `development:update-tech-docs` de main-brain lee este perfil.

**Why:** un archivo sin seguimiento acompaña a cualquier cambio de rama; si no entra en el commit del 11629, termina en otro MR o se pierde. Ese día `check-docs` del plugin, con el perfil, marcó en el 11629 tres módulos con lógica cambiada y `docs/` sin tocar: Green, Avl y Respel.

**How to apply:** al proponer el commit de esa rama, incluir `.claude/tech-docs.json` en la lista de archivos y decir qué es. Si cambió de rama sin commitearlo, preguntar dónde va. Cuando llegue a `desa`, borrar esta memoria.
