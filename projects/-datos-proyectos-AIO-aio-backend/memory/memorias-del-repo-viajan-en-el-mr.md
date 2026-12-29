---
name: memorias-del-repo-viajan-en-el-mr
description: Las memorias del repo (.claude/memory/) pendientes al cerrar un ticket viajan en el MR de ese ticket, en su commit o en uno aparte
metadata:
  type: feedback
---

Las memorias del repo (`<repo>/.claude/memory/`) que estén sin commitear al cerrar un ticket viajan en
el MR de ese ticket: entran en su commit, o en uno aparte si se escribieron después, y se suben con la
rama. No se dejan en el disco para «después».

**Why:** Fabian, 2026-12-21, en el 11877: «siempre se deben enviar».

**How to apply:** en el cierre de `develop-ticket`, al armar la lista del commit, incluir los archivos
de `.claude/memory/` que estén pendientes y nombrarlos en la propuesta. El commit y el push siguen
pidiendo su sí, uno por uno. Relacionado: [[comentarios-mr-alimentan-reglas]].
