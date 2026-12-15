---
name: validar-aps-y-descarga
description: Las APS del usuario salen de ApsService.getLegacyByUser y el permiso de descarga de ValidacionPermisosService.validarPermisoDescarga
metadata:
  type: project
---

- APS asignadas al usuario: `ApsService.getLegacyByUser(userId)` en `src/App/Services/Modules/Settings/Aps/ApsService.js` (consulta `tblapsusuarios`; hoy la usa `ApsController` con `req.SISID`).
- Empresas de una APS: `CompanyService` en `src/App/Services/Modules/Settings/Company/CompanyService.js` (`buscarPorAps`, `obtenerPropiasPorAps`, `obtenerEmpresasPorAps`).
- Permiso de descarga: `validarPermisoDescarga(usuarioId, apsId, annio, mes)` en `src/Utilidades/validacionPermisos.js`; devuelve `{ permitido, motivo }` (super rol o tarifa bloqueada).

**Why:** ningún middleware valida la relación usuario↔APS (`CLAUDE.md` §2) y un exportador sin el permiso de descarga rompe la regla del bloqueo; estas funciones ya hacen esas consultas.

**How to apply:** en un endpoint acotado por APS, validar con `getLegacyByUser(req.SISID)` que el `apsId` recibido esté en la lista; en un exportador nuevo, llamar a `validarPermisoDescarga` y responder el `motivo` si `permitido` es `false`.
