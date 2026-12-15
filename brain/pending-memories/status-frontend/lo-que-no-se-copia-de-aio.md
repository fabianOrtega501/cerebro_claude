---
name: lo-que-no-se-copia-de-aio
description: AIO es la referencia del estándar, pero no se copian su split('/api') para armar URLs ni su cifrado en el navegador
metadata:
  type: feedback
---

AIO es la referencia de las reglas y componentes del front (`docs/estandar-codigo.md`). Dos cosas de `aio-app` no se traen: armar la URL base con `baseApiUrl.split('/api')[0]` (está en varias tablas de `src/views/pages/mobile/` de aio-app) y el cifrado AES del lado del navegador (`src/services/login/CryptographyService.ts` de aio-app, con la llave global `globalSecretKey`): una llave que usa el navegador no es secreta.

En Status la URL sale de `src/axios.js`, que la lee en tiempo de ejecución de `window.__APP_CONFIG__`: una misma imagen sirve a cada servidor sin recompilar.

**Why:** son prácticas de AIO que no conviene repetir; en Status ya hay una forma correcta.

**How to apply:** al tomar una pieza de AIO, quitarle esas dos cosas; la URL de la API sale siempre de `apiClient` (`src/axios.js`).
