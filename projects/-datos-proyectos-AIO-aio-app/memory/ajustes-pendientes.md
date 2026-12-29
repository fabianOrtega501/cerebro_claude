---
name: ajustes-pendientes
description: Ajustes de aio-app sin rama propia, que se agregan en el próximo desarrollo del repo; ofrecerlos al arrancarlo
metadata:
  type: project
---

Ajustes encontrados fuera de un ticket. Fabian decidió el 2026-12-11 no abrirles rama: se agregan en
el **próximo desarrollo** que se inicie en aio-app, con su sí, y se borran de aquí al quedar en un
commit.

1. **Tres flujos del manual cierran con `chrome.process.kill()`** en lugar de `closeBrowser(cdp, chrome)`:
   `.claude/manual/flows/avl/capture.mjs`, `capture-plate-label.mjs` y `capture-map-tools.mjs`. Con el
   navegador de snap la señal falla con `EACCES`: deja el navegador vivo en el puerto y el error del
   `finally` pisa el real. Se cambia por `closeBrowser`, copiando el cierre de un flujo que ya lo use.
   El motor (`core` 0.5.0) cierra el huérfano en la corrida siguiente, pero el flujo debe cerrar bien.
2. **Índice de contexto.** Los 4 `@docs/` del `CLAUDE.md` (`contrato-backend`, `mapa-estandar`,
   `tablero-estandar`, `traducciones-regionales`) pasan a ruta entre comillas invertidas, y cada uno va a
   una regla a mano en `.claude/rules/` con paths confirmados en el código: el contrato sobre
   `src/services/**`; el mapa sobre `src/components/Standard/Map/**` y `src/composables/useBaseMap.ts`;
   el tablero y las traducciones sobre sus carpetas. Medir con Doctor antes y después.

**Why:** los huérfanos hacían que la corrida siguiente se conectara a la pestaña vieja y fallara con
un timeout que no tenía que ver con la app.

**How to apply:** al arrancar un desarrollo en aio-app, ofrecer el punto en el plan como un cambio
aparte del ticket, en el mismo MR.
