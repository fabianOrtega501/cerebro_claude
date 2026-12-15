---
name: helpers-y-consultas-reutilizables
description: Helpers globales de helpers.php y helperModels.php, y consultas ya escritas (último contrato, nombre completo, maestros) que se buscan antes de escribir una nueva
metadata:
  type: project
---

`composer.json` carga como `files` `app/Http/Helpers/helpers.php` y `app/Http/Helpers/helperModels.php`: sus funciones están disponibles en todo el código y las vistas.

- Texto y números: `str_upperspace`, `number_to_letter`, `number_to_ordinal`.
- Fechas: `datetime`, `convert_to_date`, `validaFecha`, `getFechaHabilAdicionada($fecha, $dias)` (suma días hábiles).
- Modelos por nombre: `modelo`, `get_model`, `findId`, `findAll`, `findBy`; consultas del legado por modelo con `repositorio('Ausentismo')` (clases en `app/Repositories/`).
- Listas y selects: `expression_concat([...], 'ALIAS', 'TABLA')` y `model_to_array(Modelo::class, 'COLUMNA', $pk, $whereArr)`.
- Parámetros generales como arreglo: `getGlobalParameterToArrayCombine($parametro, $default)`.
- Otros: `current_route_action`, `get_logo`, `flash_alert`, `flash_modal`.
- `get_permisosgenerales($query)` filtra con `EMPLEADORES.EMPL_ID`, `TEMPORALES.TEMP_ID`, `GERENCIAS.GERE_ID` y `CARGOS.CARG_ID`: el query tiene que traer unidas esas cuatro tablas o PostgreSQL falla. Auxiliares: `get_permisosempresas_user`, `get_permisostemporales_user`, `get_permisosgerencias_user`, `get_permisoscargos_user`.
- SQL ya escrito en `app/Queries/Modules/Vacunas/VacunaQueryBuilder.php`: `SUB_ULTIMOS_CONTRATOS` (último contrato por empleado), `NOMBRE_COMPLETO`, `LETRAS_CON_TILDE` / `LETRAS_SIN_TILDE` para comparar sin tildes (el método `textoComparable` es privado).
- Catálogos (maestros y detalles): `DetalleMaestros::whereHas('maestro', ...)`, como `VacunaService::obtenerTiposVacuna`.

**Why:** la falla más común es reescribir algo que ya está en estos helpers o en el `QueryBuilder` de Vacunas.

**How to apply:** antes de escribir un helper, una consulta de último contrato o un filtro por permisos, buscar en estos dos archivos y en `VacunaQueryBuilder`.
