---
name: modulo-nuevo-piezas-de-vacunas
description: Un módulo nuevo copia de Vacunas el request sin FormRequest, la anulación por estado, la tabla en minúsculas, los permisos por ruta y los seeders de permisos y menú
metadata:
  type: feedback
---

Detalles del estándar nuevo que no están en `CLAUDE.md`, tomados del módulo Vacunas:

- **Validación:** clase `StoreXxxRequest` en `app/Http/Requests/Modules/<Área>/<Módulo>/` que **no extiende `FormRequest`**: trae `rules()`, `messages()`, `validador(array)` (JSON, responde 422) y `validate($request)` (formulario, redirige con errores). Ejemplo: `app/Http/Requests/Modules/GestionHumana/Vacunas/StoreVacunaRequest.php`.
- **Servicio:** `BaseService` (`app/Services/BaseService.php`) ya trae `paginar($query, $porPaginaDefecto)` (lee `per_page`, acepta 10/25/50/100), `aplicarBusqueda($query, $columnas)` (lee `buscar`, `ILIKE` sobre `CAST(... AS TEXT)`) y `auditoriaCreacion` / `auditoriaModificacion`, que `store` y `update` usan por herencia.
- **Modelo:** bajo `app/Models/Modules/`, tabla `sgh.NOMBRE` con `CREATED_AT = 'fecha_creacion'` y `UPDATED_AT = 'fecha_modificacion'` (`app/Models/Modules/GestionHumana/Vacunas/Vacuna.php`).
- **Tabla:** columnas en minúscula `id`, `estado` (default 1), `creado_por`, `fecha_creacion`, `modificado_por`, `fecha_modificacion` (`database/migrations/2026_07_25_000001_create_vacunas_table.php`).
- **Borrado:** no se borra; se anula con `estado` (`Vacuna::ACTIVA = 1`, `Vacuna::ANULADA = 2`), como `VacunaService::anular`.
- **Rutas:** cada ruta lleva su `->middleware('permission:<modulo>-<accion>')` y `where` numérico en los ids (`app/Http/Routes/Modules/GestionHumana/vacunas.php`).
- **Permisos y menú:** `database/seeds/VacunasModuloSeeder.php` crea `vacuna-index|create|edit|delete` y los asigna a `admin` (todos) y `gesthum` (sin delete); la opción de menú va aparte, en `database/seeds/MenuVacunasSeeder.php`. Un catálogo nuevo se siembra como maestro y detalles (`database/seeds/CatalogoVacunasSeeder.php`).

**Why:** Vacunas es el único módulo completo del estándar nuevo; otros servicios de `app/Services/Modules/` (por ejemplo `NovedadesLaboralesService`) no extienden `BaseService` y no sirven de modelo.

**How to apply:** al crear un módulo nuevo, abrir los archivos de Vacunas citados y seguir esas piezas; no usar `FormRequest`, `delete()` ni `SoftDeletes` en tablas del esquema nuevo.
