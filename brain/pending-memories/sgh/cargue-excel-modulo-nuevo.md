---
name: cargue-excel-modulo-nuevo
description: El cargue masivo de un módulo nuevo usa un endpoint cargue-fila que responde {status, msg, csrfToken} y una plantilla generada en el servidor, como Vacunas
metadata:
  type: project
---

El cargue de `ModelController::createFromAjax` (descrito en `CLAUDE.md`) es el del legado. En el estándar nuevo, Vacunas lo hace así:

- La vista abre un modal propio (`resources/views/gestion-humana/vacunas/modal-cargue.blade.php`) que lee el Excel en el navegador con `public/assets/scripts/importModelFromExcel.js` y envía **una fila por petición** a la ruta `cargue-fila`.
- `VacunaCargueController::procesarFila` (`app/Http/Controllers/GestionHumana/Vacunas/VacunaCargueController.php`) responde `{status: 'OK'|'ERR', msg, csrfToken}`; el resumen en pantalla lo pinta `public/assets/scripts/vacunas/cargue-log.js`.
- `VacunaCargueService` (`app/Services/Modules/GestionHumana/Vacunas/VacunaCargueService.php`) devuelve uno de tres desenlaces: `CARGADA`, `YA_REGISTRADA`, `RECHAZADA`; un error inesperado deja la fila como rechazada y el cargue sigue.
- La plantilla descargable con lista desplegable y hoja oculta de catálogos la arma `VacunaCargueController::plantilla` con Maatwebsite Excel 2.

**Why:** separar «ya registrada» de «rechazada» permite volver a subir el mismo archivo sin duplicar ni marcar error en lo que ya entró (regla en `docs/modules/GestionHumana/Vacunas/README.md`).

**How to apply:** para un cargue nuevo, copiar esta estructura (modal, endpoint por fila, servicio con los tres desenlaces, plantilla del servidor) en lugar de `createFromAjax`.
