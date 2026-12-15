---
name: http-por-apiclient-y-servicios
description: Toda llamada HTTP va por un servicio que usa apiClient de @/axios y devuelve respuesta.data; la vista no vuelve a leer .data
metadata:
  type: feedback
---

`src/axios.js` es la instancia única: toma la URL de `window.__APP_CONFIG__.VUE_APP_API_URL` (lo escribe el contenedor al arrancar) y su interceptor atiende el 401 (borra la sesión y lleva al login). Se importa como `import apiClient from '@/axios'`.

La capa de servicios espeja `app/Services` del back y cada método devuelve `respuesta.data`, como `src/services/Status/GestorMaestros/MtListaMaestro/MtListaMaestrosService.js`. Quien llama ya recibe el cuerpo: leer `data.data` en la vista es leerlo dos veces. El store no lleva lógica de negocio ni llamadas HTTP.

**Why:** una llamada por fuera de la instancia pierde el manejo del 401 y la URL por ambiente; desenvolver la respuesta en dos sitios rompe cuando cambia el servicio.

**How to apply:** endpoint nuevo = método en `src/services/<Producto>/<Modulo>/<Nombre>Service.js` con `apiClient` que devuelve `respuesta.data`; la vista usa lo que recibe.
