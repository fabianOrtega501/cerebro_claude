---
name: widgets-blade-y-listados
description: Layout, directivas y widgets Blade que ya existen (campos de formulario, select remoto, alertas, modales, datatables, paginador) y cuál usar en cada tipo de listado
metadata:
  type: project
---

- **Layout:** `@extends('layouts.menu')` con secciones `title`, `page_heading` y `section`; pilas `head`, `scripts` y `modals` (`resources/views/layouts/plane.blade.php`).
- **Directivas** (`app/Providers/AppServiceProvider.php`): `@rinclude('form-inputs')` incluye una vista hermana sin repetir la ruta (crear y editar comparten `form-inputs`, como `resources/views/cnfg-contratos/cargos/create.blade.php`); `@datetime($fecha)`. Permisos en vista: `@permission('<modulo>-<accion>')` de Entrust.
- **Campos:** `@include('widgets.forms.input', ['type' => ..., 'name', 'label', 'data', 'options', 'column'])` con un `input-<tipo>.blade.php` por tipo en `resources/views/widgets/forms/` (text, select, number, date, textarea, checkbox, email, file, password, time, color, icon, select-search). `select-search` con `url` es un select2 remoto (uso en `resources/views/gestion-humana/vacunas/create.blade.php`). Botones: `widgets.forms.buttons`; error de campo: `widgets.forms.alerta`.
- **Alertas y modales:** `flash_alert($msg, 'success|info|warning|danger')` y `flash_modal`; confirmación de borrar, restaurar o anular con `widgets.modals.modal-withaction` y los botones `buttonDelete` / `buttonRestore`; más modales en `resources/views/widgets/modals/`.
- **Listados:**
  - Legado con filtro en el servidor: `widgets.datatable.datatable-ajax` (ver `CLAUDE.md`).
  - Pequeño, todo en cliente y con exportación: `widgets.datatable.datatable-export` (`resources/views/cnfg-organizacionales/grupos/index.blade.php`).
  - Nuevo, paginado y con búsqueda en el servidor: el servicio llama `aplicarBusqueda` y `paginar`; la vista usa `widgets.filtro-busqueda`, `widgets.paginador` (`['paginator' => $paginador]`) y `datatable-sin-paginador` (`resources/views/gestion-humana/vacunas/index.blade.php`). Exportar con los filtros activos: `VacunaController::exportar` más `VacunaService::exportarListado`.

**Why:** casi toda pantalla nueva se arma con estos widgets; escribir el HTML a mano rompe la apariencia y duplica scripts.

**How to apply:** antes de escribir una vista, revisar `resources/views/widgets/` y la vista de referencia del tipo de listado que corresponde.
