---
name: exportar-excel-word
description: Excel con diseño va por el motor ServicioReporteExcel, Word por ExportsService.fnExportFilesServiceWord; no hay generador de PDF
metadata:
  type: project
---

- Excel desde plantilla: el motor de `src/App/Services/Common/Excel/` (`ServicioReporteExcel.generar(definicion, datos)`), documentado en `docs/App/Services/Common/Excel/generacion-excel.md`; ejemplo en `src/App/Services/Modules/informesComerciales/reporteTarifaRS/`. El camino anterior, `ExportsService.fnExportFilesService` (`src/services/exportService/exportService.js`), sigue en uso (por ejemplo `ServicioReporteTarifaET.js`, `ServicioReporteIngresos.js`).
- Word desde plantilla: `ExportsService.fnExportFilesServiceWord` en el mismo archivo (lo usa `ServicioCartasActualizacionIndices.js`).
- PDF: no hay librería ni servicio que lo genere (`package.json` no trae ninguna).

**Why:** el `CLAUDE.md` lista las librerías de Excel y Word pero no dice qué pieza del repo ya las envuelve.

**How to apply:** un reporte nuevo reutiliza una de estas piezas y responde `{ fileName, fileData }` en base64; si la HU pide PDF, decirlo antes de planear porque no hay nada que reutilizar.
