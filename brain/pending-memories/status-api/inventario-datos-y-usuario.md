---
name: inventario-datos-y-usuario
description: Piezas ya hechas para parámetros, periodos y tasas, empresas del usuario, superusuario, auditoría en migraciones y filtro de transacciones bloqueadas
metadata:
  type: project
---

- Parámetros de `parametros`: trait `ConsultaParametros` (`app/Traits/Status/ConsultaParametros.php`), con `debeVisualizar($llave)` y `obtenerParametroNumerico($llave)`.
- Periodos y tasas: trait `UsarFuncion` (`app/Traits/Common/UsarFuncion.php`): `periodoATexto`, `obtenerTasaMensual`, amortización.
- Empresas del usuario: `DashboardService::obtenerEmpresasDelUsuario()` y `obtenerEmpresasDelUsuarioConNombre()` (`app/Services/Status/Dashboard/General/DashboardService.php`).
- Usuario autenticado: `Auth::id()`; no hay helper propio. `esSuperUsuario` está repetido en `MtFormulariosService` (público), `GestionTramitesService` y `ReversionesService` (privados).
- Auditoría en migraciones: `AddAudit`, `AddAuditAndActive`, `AddAuditActiveAndTimestamps` (`app/Traits/Migrations/`).
- Transacciones bloqueadas: macro `whereTransaccionBloqueadas` (`app/Macros/Builder/WhereTransaccionBloqueadasMacro.php`, registrada en `MacroServiceProvider`).

**Why:** la falla más común es reescribir algo que ya existe en el repo.

**How to apply:** buscar aquí antes de escribir la consulta; si un cuarto servicio necesita saber si el usuario es superusuario, proponer extraer `esSuperUsuario` a una pieza común en vez de copiarlo.
