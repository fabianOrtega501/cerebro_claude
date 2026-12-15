---
name: android-se-regenera-desde-la-raiz
description: android/ está en .gitignore y se regenera; las personalizaciones nativas se editan en las copias de la raíz, no dentro de android/
metadata:
  type: project
---

`scripts/build-apk.sh` reconstruye `android/` con `npx cap add android` si no existe, corre
`npx cap sync android` y le copia las personalizaciones versionadas de la raíz:
`AndroidManifest.xml`, `build.gradle`, `app.build.gradle` (→ `android/app/build.gradle`) y
`proguard-rules.pro`; `android/local.properties` lo crea el mismo script. Lo que se edite a mano dentro
de `android/` (por ejemplo `variables.gradle`, `gradle/wrapper/gradle-wrapper.properties` o
`app/capacitor.build.gradle`) no se commitea y se pierde en la siguiente regeneración.

**Why:** `/android` está en `.gitignore` (línea 33); el pipeline de release compila con el mismo script.

**How to apply:** un cambio nativo que deba llegar al equipo y al pipeline va en el archivo de la raíz.
Un ajuste temporal para probar en el celular (como el `versionName` del APK de depuración) sí se hace
en `android/`, sabiendo que no viaja.
