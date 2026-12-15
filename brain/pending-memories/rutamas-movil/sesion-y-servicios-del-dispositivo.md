---
name: sesion-y-servicios-del-dispositivo
description: Sesión en useAuthStore con rutas protegidas por meta.requiresAuth (sin roles ni permisos por funcionalidad); biometría, ubicación y navegación externa ya tienen servicio
metadata:
  type: feedback
---

- Sesión, usuario y empresa persistidos: `useAuthStore` (`src/modules/auth/store/AuthStore.ts`). Rutas protegidas con `meta.requiresAuth` en `src/router/index.ts`. No hay roles ni permisos por funcionalidad.
- Biometría: `biometricService` (`src/services/biometric/BiometricService.ts`).
- Ubicación: `geolocationService` (`src/services/geolocation/GeolocationService.ts`).
- Abrir una ruta en Google Maps o Waze: `externalNavigationService.openRoute()` (`src/services/navigation/ExternalNavigationService.ts`).

**Why:** son las integraciones con el dispositivo (Capacitor) y ya manejan sus casos; duplicarlas abre comportamientos distintos entre pantallas.

**How to apply:** una pantalla nueva que exige sesión se declara con `meta: { requiresAuth: true }`; para biometría, ubicación o navegación externa se usa el servicio de la lista. Si un ticket pide permisos por funcionalidad, es algo nuevo en la app y hay que diseñarlo.
