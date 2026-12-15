---
name: utilidades-comunes-front
description: Fechas, empresa de la APS, capitalizar y chequeos de vacio ya existen en src/utils/commonFunctions.js y src/utils/helpers/helpers.js
metadata:
  type: project
---

Antes de escribir un ayudante en un componente, mirar estos dos archivos:

- `src/utils/commonFunctions.js`: `dateFormatted(stDate)` (fecha y semestre a partir de `stDate`), `empresaAps(apsId, ApsService, CompanyService)` (devuelve `{ apsnuap, empreId, apsId }` con la empresa propia de la APS) y `capitalizeText(text)`. Ahí también está `fnNotificar`, que es legado: para avisos nuevos va `notify()`.
- `src/utils/helpers/helpers.js`: `isEmpty` (null, undefined o texto en blanco), `isEmptyArray` e `isNullOrUndefined`.

**Why:** el `CLAUDE.md` nombra `commonFunctions.js` solo por el cálculo del semestre; las demás funciones no aparecen y se terminan reescribiendo dentro de cada vista.

**How to apply:** importar de esos archivos en vez de duplicar la lógica. Con `dateFormatted` recordar que calcula el semestre distinto que `src/store.js` (ver `CLAUDE.md` §3): usar el mismo cálculo que ya usa la pantalla.
