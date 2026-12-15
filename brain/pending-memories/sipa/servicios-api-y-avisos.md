---
name: servicios-api-y-avisos
description: En sipa las llamadas van por axiosIns dentro de un servicio por recurso que hace console.error y relanza, y los avisos al usuario salen de fnNotificar
metadata:
  type: feedback
---

- Cliente HTTP: `axiosIns` (`src/libs/axios.js`), con `baseURL` de la configuración y redirección a `/auth` ante un 401.
- Un servicio por recurso en `src/services/<Recurso>/`, con métodos async que capturan, hacen `console.error` y relanzan el error; ejemplo: `src/services/Suscriptores/SuscriptoresService.js`. Es el patrón de hecho del repo (decenas de usos en `src/services`).
- Aviso estándar a partir de la respuesta, incluidos los 422: `fnNotificar` (`src/@core/utils/general/fnNotificar.js`), llamado como `fnNotificar.call(this, resp)`. Mensaje legible de una excepción: `mensajeDeError` (mismo archivo).
- Constantes: `TIPO_MENSAJE` (`src/@core/utils/general/tiposMensaje.js`) y `TIPO_CARGUE` (`src/@core/utils/general/tipoCargue.js`).

**Why:** el 401, los avisos y los mensajes de error ya están resueltos en esas piezas; un `axios` suelto o un toast propio se salta la redirección y el formato de los avisos.

**How to apply:** un endpoint nuevo va como método del servicio de su recurso, usando `axiosIns` y el patrón de capturar, registrar y relanzar; la vista muestra el resultado con `fnNotificar.call(this, resp)`.
