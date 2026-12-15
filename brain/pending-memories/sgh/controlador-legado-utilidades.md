---
name: controlador-legado-utilidades
description: Qué trae ya el Controller base, los traits de modelo y AppServiceProvider (borrado, botones, excepciones, select2, unicidad, reglas propias) antes de escribirlo de nuevo
metadata:
  type: project
---

Piezas que ya existen para el código legado y que no están en `CLAUDE.md`:

- `app/Http/Controllers/Controller.php`: borrado y papelera con `destroyModel`, `destroyModelAjax`, `forceDelete`, `restore`, `emptyTrash`, gancho `preDestroy`; relaciones muchos a muchos con `storeRelations`; botones de fila `buttonShow`, `buttonEdit`, `buttonDelete`, `buttonRestore`; `capturaExcepcion` para traducir una excepción a mensaje; `ajax()` responde un select2 genérico con `?model=&column=&q=`.
- Regla de negocio que debe llegar como mensaje: `throw new AlertaException($mensaje)` (`app/Exceptions/AlertaException.php`), atrapada en el controlador con `flash_alert(..., 'danger')` o un JSON 422, como `VacunaController`.
- Select2 con paginación propia (`{results:[{id,text}], pagination:{more}}`): `VacunaController::buscarEmpleados`.
- Unicidad en `rules($id)` del modelo: `static::unique($id, 'COLUMNA')` y `static::uniqueWith($id, [...])` (`app/Traits/ModelRulesTrait.php`).
- Reglas de validación propias ya registradas con `Validator::extend` en `app/Providers/AppServiceProvider.php` (`overlapping`, `greater_than_field`, `salario`, `eps`, `arl`, `cargo`, `validar_tarjeta`, entre otras).
- Relaciones de un modelo con su conteo, para impedir borrar con hijos: `RelationshipsTrait::relationships('HasMany')` (`app/Traits/RelationshipsTrait.php`).
- No sirven de ejemplo: `app/Http/Controllers/GestionHumana/ActualizarControllerxx.php` (sin ruta; declara otra vez `EncuestaController`) y `app/Http/Controllers/Reportes/RptXxxxxxController.php` (plantilla sin ruta).

**Why:** el `Controller` base y los traits ya cubren casi todo el CRUD legado; reescribirlo duplica lógica y se aparta del resto del módulo.

**How to apply:** antes de escribir un método en un controlador legado, buscarlo en `Controller.php`, `app/Traits/` y `AppServiceProvider`; no copiar los dos archivos huérfanos.
