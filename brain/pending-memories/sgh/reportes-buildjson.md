---
name: reportes-buildjson
description: Un reporte extiende ReporteController y responde con buildJson, que pasa a CSV en public/storage/<usuario> desde 2000 filas; la lógica extensa va a un servicio suelto con execute()
metadata:
  type: project
---

Complementa la sección de reportes de `CLAUDE.md`:

- El controlador extiende `ReporteController`, arma el query con joins, aplica `get_permisosgenerales($query)` y devuelve `$this->buildJson($query, $columnaGrafico, $columnasExcluidas)`. Modelo corto: `app/Http/Controllers/Reportes/RptTicketsController.php`.
- `buildJson` (`app/Http/Controllers/Reportes/ReporteController.php`) responde JSON; si el resultado pasa de 2000 filas escribe un CSV (separador `;`, con BOM UTF-8) en `public/storage/<id del usuario>/`, borrando antes esa carpeta.
- Reporte con lógica extensa: servicio suelto en `app/Services/Modules/Reportes/<Tema>/` con `execute(array $data)` que devuelve el query, sin `BaseService` (`ContratosCompensacionService`, usado en `RptContratosController::repContratosCompensacion`).
- PDF: `Barryvdh\DomPDF` mediante la fachada `PDF` (`app/Http/Controllers/GestionHumana/CertificadoContratoController.php`; `buildPdf` en `app/Services/Modules/GestionHumana/NovedadesLaborales/NovedadesLaboralesService.php`).

**Why:** `buildJson` ya resuelve el volumen alto y el formato de salida, y los controladores de reportes ya son muy largos (`RptContratosController.php` pasa de 4000 líneas).

**How to apply:** un reporte nuevo usa `buildJson` (no arma su propio Excel ni CSV); si la consulta es larga, va a un servicio de `app/Services/Modules/Reportes/`.
