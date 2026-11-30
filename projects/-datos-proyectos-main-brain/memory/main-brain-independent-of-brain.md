---
name: main-brain-independent-of-brain
description: main-brain debe quedar totalmente independiente del cerebro (~/.claude/brain); la migracion reemplaza al modelo mixto
metadata:
  node_type: memory
  type: project
  originSessionId: 715334a3-bf39-4692-9399-b98beda6d0f2
  modified: 2026-11-27T20:45:10.395Z
---

main-brain debe quedar totalmente independiente del cerebro: ningún plugin lee `~/.claude/brain`, perfiles ni librerías propias; lo de cada proyecto va al `.claude/` de su repo y lo de cada desarrollador a `~/.claude/main-brain/`. Decidido por Fabian el 2026-11-27, como paso para dejar de usar el cerebro.

**Why:** Fabian quiere dejar de usar el cerebro y trabajar solo con main-brain; una dependencia del cerebro dejaría el plugin roto para el resto del equipo y para él al retirarlo.

**How to apply:** al portar una pieza del cerebro, todo lo que lea de `brain/` (perfiles, `projectOf`, `projects.json`) se reemplaza por el repo de la sesión (`<repo>/.claude/...`) o por `~/.claude/main-brain/`. Hooks incluidos. Reemplaza al «modelo mixto» del 2026-10-19 del `CLAUDE.md` cuando la migración termine; esa sección se reescribe al final, no antes. La regla técnica quedó en el README de main-brain («Ningún plugin depende de lo que tenga un desarrollador en particular»).
