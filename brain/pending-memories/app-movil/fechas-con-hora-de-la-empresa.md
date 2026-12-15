---
name: fechas-con-hora-de-la-empresa
description: «Hoy» de la empresa sale de companyDay() con serverOffsetMs(), y las conversiones de fecha usan localDatetime/datetimeMs; no se reescriben
metadata:
  type: feedback
---

El reloj del celular puede estar desfasado respecto a AIO. Cuando la fecha es de la empresa se usa
`companyDay(days)` (`src/composables/Modules/Maintenance/maintenanceFormat.ts`), que suma
`serverOffsetMs()` (`src/composables/Modules/Operations/dispatch/serverClock.ts`). Para convertir:
`localDatetime(epochMs)` da `YYYY-MM-DD HH:mm:ss` como lo guarda AIO y `datetimeMs(texto)` hace lo
inverso, ambos en `src/composables/Modules/Operations/dispatch/dispatchSequence.ts`.

**Why:** revisión de pares del MR 734 (ticket 12060): se reescribieron utilidades de fecha que ya
existían y se tomó «hoy» del celular en una pantalla del módulo. También se pidió no crear un método
que solo delega en otro.

**How to apply:** antes de escribir un formateo o un cálculo de fecha, buscar estas funciones; usar la
misma fuente de «hoy» en todas las pantallas del módulo.
