---
name: piezas-estandar-anteriores
description: Selectores de empresa y de periodo, moneda, exportar, importar Excel y tabla dinámica ya existen en views/GestorInformacion/Estandar y components/excel
metadata:
  type: project
---

En `src/views/GestorInformacion/Estandar/` (la carpeta anterior a `src/components/Estandar/`):

- Sesión, empresas y permisos: `DatosSesion.vue`.
- Selector de empresa: `Empresas.vue` y sus variantes (`EmpresasC`, `EmpresasEt`, `EmpresasNuap`, `EmpresasNuapSd`, `EmpresasSD`, `EmpresasSDPropietario`).
- Selector de periodo: `Frecuencia.vue`, que emite `fechaInfo` como `AAAAMMDD` (mensual: `AAAAMM01`).
- Moneda: `InputMoneda.vue`; exportar: `ExportarArchivo.vue`; tabla dinámica: `tablaDinamica.vue`.

Importar Excel: `src/components/excel/ImportExcel.vue`.

**Why:** son las piezas que ya usan las pantallas; reescribirlas deja dos versiones del mismo selector.

**How to apply:** usarlas antes de crear una nueva. Si se tocan, siguen la regla de `docs/estandar-visual.md`: pasan a `src/components/Estandar/` cuando son genéricas, y `ExportarArchivo` cede ante `AccionesEncabezado`/`ExportarExcel` en un listado estándar.
