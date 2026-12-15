---
name: sesion-cifrada-y-permisos
description: El usuario, la empresa y el menú IMEC de sipa se leen del localStorage cifrado con leerCifrado; los permisos IMEC por ruta los da DatosSesion y la botonera Botones
metadata:
  type: feedback
---

- `leerCifrado(clave)` (`src/@core/utils/general/sesionCifrada.js`) descifra con AES y `window.secretKey` y devuelve el objeto, o `null` si la clave no existe o no se puede descifrar.
- Las claves están en `src/global-components.js`: `window.storeAppActiveUser`, `window.storeEmpresa`, `window.storeMenuIMEC`.
- Permisos IMEC de una ruta: el componente `DatosSesion` (`src/views/Estandar/DatosSesion.vue`) se incluye en la vista con la ruta y devuelve los datos por evento; ejemplo en `src/views/aprovechamiento/consultarActas/tabs/ConsultarActas.vue`: `<DatosSesion :permisosRuta="'/Aprovechamiento/MT/ConsultarActas'" @RetornaDatosSesion="fnSesion($event)" />`.
- Botonera según IMEC: `Botones` (`src/views/Estandar/Botones.vue`). Protección de rutas y ACL: `canNavigate` (`src/libs/acl/routeProtection.js`) y `ability` (`src/libs/acl/ability.js`).

**Why:** el contenido del `localStorage` va cifrado; leerlo con `localStorage.getItem` directo da texto cifrado, y descifrar un valor ausente rompe el render.

**How to apply:** en código nuevo, nunca `localStorage.getItem` para usuario, empresa o menú: usar `leerCifrado` con la clave de `src/global-components.js`. Para permisos de pantalla, reutilizar `DatosSesion` y `Botones` en vez de leer el menú a mano.
