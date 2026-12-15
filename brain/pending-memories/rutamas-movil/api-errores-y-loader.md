---
name: api-errores-y-loader
description: rutamas-movil ya resuelve la petición autenticada (HttpService.request), el tipo de respuesta, los query params, el manejo de errores (handleError, notify) y el loader global
metadata:
  type: feedback
---

- Petición autenticada con token, timeout y 401: `HttpService.request<T>()` (`src/services/http/HttpService.ts`); de bajo nivel, `$api.fetchApi()` (`src/utils/api.ts`).
- Un cliente de API por módulo en `src/modules/<modulo>/api/`, por ejemplo `src/modules/agreements/api/AgreementApi.ts`.
- Tipo de la respuesta: `IApiResponse<T>` (`src/modules/common/interfaces/IApiResponse.ts`); query params: `toQueryParams()` (`src/utils/helpers.ts`).
- Errores: `handleError()` (`src/helpers/handleError.ts`) como manejador de los `catch`; `notificationService.notify()` (`src/modules/common/services/NotificationService.ts`) muestra la alerta y registra el error. Errores tipados en `src/modules/common/errors/` (`GeoLocationError` y `UserWithoutCompaniesError` en `TypeError.ts`, `UnauthenticatedError`).
- Loader global: `useLoadingStore` (`src/modules/common/store/LoadingStore.ts`) con `AppLoading` (`src/components/AppLoading/AppLoading.vue`).

**Why:** el repo no documenta un estándar; la referencia es este patrón, que es consistente.

**How to apply:** un endpoint nuevo va como método del cliente de su módulo usando `HttpService`, tipado con `IApiResponse<T>`, y su `catch` pasa por `handleError()`.
