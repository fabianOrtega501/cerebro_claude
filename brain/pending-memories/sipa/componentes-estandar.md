---
name: componentes-estandar
description: sipa ya tiene tabla, modal, botones, card con pestañas, firma, selector de APS y gráficos reutilizables en src/components y src/@core/components
metadata:
  type: feedback
---

- Tabla con slots, paginado y orden: `TablaComponente` (`src/components/standard/tablas/TablaComponente.vue`).
- Modal con sus botones: `ModalComponent` (`src/components/modal/ModalComponent.vue`) y `ButtonsAction` (`src/components/standard/buttons/ButtonsAction.vue`).
- Card con pestañas: `CardTabsComponente` (`src/components/standard/card/CardTabsComponente/CardTabsComponente.vue`).
- Firma: `FirmaComponente` (`src/components/firma/FirmaComponente.vue`) y `FirmaArchivo` (`src/components/firma/FirmaArchivo.vue`).
- Selector de APS: `SelectAps` (`src/@core/components/empresa/SelectAps.vue`); cargue de toneladas y recaudo: `src/@core/components/cargue-toneladas/`.
- Gráficos: `src/components/charts/` (Chart.js) y `src/@core/components/charts/echart/` (ECharts).

**Why:** el repo no documenta un estándar (el README es el de la plantilla Vuexy); la referencia es lo que ya existe en el código.

**How to apply:** antes de crear un componente de tabla, modal, pestañas, firma o selector de APS, reutilizar el de la lista y seguir cómo lo usan las vistas existentes.
