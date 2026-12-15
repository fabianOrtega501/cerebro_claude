---
name: utilidades-formato-y-validacion
description: Fechas, números, porcentajes, base64 y reglas de vee-validate de sipa ya tienen helper en src/@core/utils y src/composables/useFunction.js; exportar a Excel no
metadata:
  type: feedback
---

- Fechas: `formatoFecha` (periodo YYYYMMDD a "Mes año") y `formatoFechaLargo` en `src/@core/utils/general/formatearFecha.js`.
- Números, porcentajes y archivos: `formatNumber`, `formateoPorcentaje`, `descargarArchivo`, `convertirABase64` en `src/composables/useFunction.js`.
- Validación: reglas de vee-validate registradas con `extend` en `src/@core/utils/validations/validations.js`; validadores puros en `src/@core/utils/validations/validators.js`.
- Exportar a Excel no tiene helper: el único uso de `xlsx` está en `src/@core/components/reliquidacion/toneladas-aprobadas/DiferenciaToneladasTable.vue`.

**Why:** son la falla de reutilización más común: reescribir un formateo de fecha o de número que ya existe.

**How to apply:** antes de escribir un formateo o una regla de validación, buscar en esos archivos. Si hace falta exportar a Excel, tomar como referencia `DiferenciaToneladasTable.vue`.
