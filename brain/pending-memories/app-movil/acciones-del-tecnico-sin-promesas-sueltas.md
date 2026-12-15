---
name: acciones-del-tecnico-sin-promesas-sueltas
description: Ninguna promesa queda suelta: lo que corre por detrás lleva .catch(storeLocalError) y las acciones del técnico pasan por un runOnce de la vista
metadata:
  type: feedback
---

Una llamada `algo();` sin `await` ni `.catch` pierde el error (no llega a `log_errors`) y su resultado
puede caer sobre otra pantalla. Lo que deba correr por detrás lleva `.catch(storeLocalError)`
(`src/services/app/modules/settings/log-errors/LogErrorService.ts`, no lanza) y descarta el resultado
si la ventana ya se cerró. Las acciones del técnico de una vista pasan todas por el mismo envoltorio,
como `runOnce` en `src/views/pages/modules/maintenance/components/ActivityDetailModal.vue`, que evita
la doble ejecución y registra y avisa la falla.

**Why:** revisión de pares del MR 734 (ticket 12060).

**How to apply:** al escribir un manejador o una carga en segundo plano, revisar que cada promesa
tenga `await` o `.catch`; en una vista con varias acciones, enrutarlas por un único `runOnce`.
