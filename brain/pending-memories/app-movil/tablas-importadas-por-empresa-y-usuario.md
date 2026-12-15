---
name: tablas-importadas-por-empresa-y-usuario
description: Toda tabla local que se llena al importar lleva user_id en la llave y su borrado filtra por empresa y usuario; las migraciones nuevas van al final de NewMigrations.ts
metadata:
  type: feedback
---

Dos técnicos pueden compartir el mismo celular, así que lo importado no se separa solo por empresa.
Ejemplo: `src/database/migrations/CreateMaintenanceWorkOrderTables.ts` declara `PRIMARY KEY (id, user_id)`
en sus tablas, y `src/services/app/modules/operations/dispatch/DispatchOperationLocalService.ts` consulta
y borra con `company_id = ? AND user_id = ?`.

La migración nueva se registra al final del arreglo de `src/database/NewMigrations.ts` y su `import`
al final de la lista de imports, no en medio.

**Why:** lo pidió Steveen en la revisión del MR 734 (ticket 12060): con la llave solo por empresa, la
importación de un técnico pisa o borra lo del otro en el mismo dispositivo.

**How to apply:** al crear una tabla importable, incluir `user_id` en la llave primaria y filtrar por
empresa y usuario al leer y al borrar lo importado; al registrar la migración, agregarla de última.
