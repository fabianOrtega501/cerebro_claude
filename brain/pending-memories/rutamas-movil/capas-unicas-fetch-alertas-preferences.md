---
name: capas-unicas-fetch-alertas-preferences
description: En rutamas-movil `fetch` solo vive en src/utils/api.ts, las alertas solo en NotificationService y lo persistido va en @capacitor/preferences, nunca en localStorage
metadata:
  type: feedback
---

Es el patrón del código, no una regla escrita, y hoy se cumple en todo `src`:

- `fetch(` aparece solo en `src/utils/api.ts`.
- `alertController`/`toastController` aparecen solo en `src/modules/common/services/NotificationService.ts`.
- No hay ningún uso de `localStorage`; lo persistido usa `@capacitor/preferences` en los stores (`src/modules/auth/store/AuthStore.ts`, `src/modules/common/store/LogErrorStore.ts`) y en `src/services/biometric/BiometricService.ts`.

**Why:** concentrar esas capas deja el token, el timeout, el 401 y el registro de errores en un solo lugar; en la app nativa `localStorage` no es el almacenamiento que usa el resto.

**How to apply:** una petición nueva va por `HttpService`/`$api`, una alerta por `notificationService.notify()` y un dato persistido por un store con `@capacitor/preferences`.
