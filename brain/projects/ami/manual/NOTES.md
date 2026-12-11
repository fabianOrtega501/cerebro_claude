# AMI — perfil del manual

Lo específico de la app móvil para la skill `update-manual`. El procedimiento general está en
`~/.claude/skills/update-manual/SKILL.md`. Cada punto costó al menos una corrida fallida.

## Lo que hay que saber de la app para automatizarla

- **El servidor al que habla el AMI no sale solo del `.env`.** En el login, el campo «Código
  Identificación Empresa» busca una fila de `company_endpoints` y guarda su `api` en
  `CapacitorStorage.API_URL`. Ese código **no es el NIT**: en local, `123456789-2` apunta a
  `localhost:8085`. Si un navegador ya tenía guardado el de desa o QA, importa de allá y la lista sale
  vacía sin ningún error.
- **El conductor de las programaciones de prueba es el usuario de pruebas del AIO**, no el del AMI:
  los flujos de Green toman `credentialsFor("aio")`.
- **En un perfil de navegador nuevo, el login puede dejar al usuario sin menús**
  (`authUserMenus` vacío) y la importación de Green no muestra «Prestación de Servicio» ni
  «Inspecciones», aunque `menus/v0/mobile/{user}/{company}` sí devuelve los menús. Cambiar de empresa
  desde la barra superior tampoco lo arregló. El flujo `respel/service-provision/capture-sequence.mjs`
  acepta `--puerto` para conectarse a un navegador con una sesión que ya funcione. Pasó el
  2026-11-05; la causa no se encontró.
- **La importación tiene copias ocultas de la pantalla** (las páginas anteriores de Ionic siguen en el
  DOM). Un `element.click()` sobre el primer «Prestación de Servicio» que aparece cae en una copia
  invisible y no importa nada: hay que hacer clic de ratón real sobre el elemento visible.
- **El AMI solo descarga las programaciones aprobadas de hoy** (en la hora de la empresa), con su
  inspección aprobada. Datos de prueba de otro día no aparecen.

## Capturas desde un celular real (adb + CDP)

Lo que solo existe en nativo —permisos, ubicación apagada, notificaciones— se captura del celular
conectado: `adb forward tcp:9333 localabstract:webview_devtools_remote_<pid>` y CDP sobre el webview.
Lo aprendido en el 11687 (2026-11-26):

- **`Page.captureScreenshot` se cuelga con la pantalla apagada o bloqueada.** Despertar con
  `input keyevent KEYCODE_WAKEUP` y deslizar para desbloquear; `adb screencap` sirve para ver los
  diálogos del sistema, que el webview no ve.
- **Ubicación apagada**: `cmd location set-location-enabled false|true`.
- **Permiso en «preguntar»**: `pm revoke` (cierra la app). Tras dos negativas Android marca
  `USER_FIXED`, que `pm grant` no borra: se limpia concediéndolo desde Ajustes > Permisos.
- **Capacitor recuerda la negativa aparte**, en `shared_prefs/PluginPermStates.xml`, y sigue
  respondiendo `denied`. Con la APK de depuración se borra con `run-as <paquete> rm …` y la app detenida.
- **El nombre de la compilación sale en pantalla** (`AMI-LOCAL`): se reemplaza en el DOM antes de
  capturar, porque en producción dice AMI.
- **Cerrar sesión con `router.push('/logout')` deja montadas las páginas anteriores** y sus alertas se
  ven encima del ingreso. El menú real usa `href="/logout"`, que recarga: recargar antes de capturar.

Lo aprendido en el set de pruebas del 11687 contra desa (2026-11-30):

- **El diálogo de huella no se captura**: Android lo protege y `screencap` sale negro. Se ve con
  `dumpsys window | grep BiometricPrompt`; en el informe se describe, no se adjunta.
- **Las notificaciones de AMI pueden venir apagadas** en una instalación (la app no pide
  `POST_NOTIFICATIONS`): para capturar la del rastreo, `pm grant <paquete> android.permission.POST_NOTIFICATIONS`.
- **Esperar 2 s después de `cmd statusbar collapse`** antes de tocar la pantalla: el panel aún cerrándose
  se lleva el toque y abre la notificación que haya debajo.
- **No matar la app justo después de cerrar sesión**: Android guarda las cookies en disco cada ~30 s y,
  si se mata antes, al reabrir vuelve la sesión. Esperar 40 s antes de `am force-stop`.
- **Una API distinta se elige con el código de empresa**, no solo con `Preferences.API_URL`: sin fila
  por defecto en `company_endpoints`, el ingreso pide el código, y «Buscar» consulta el backend con que
  se compiló la APK (`123456789-0` es API DESA en el backend local).

## Módulos

`censo`, `settings`, `respel/service-provision` y, desde el 2026-11-30, `app-update`,
`respel/prospectos` y `supervision/route-compliance`, tomados del `.claude/manual/flows/` de app-movil
con las importaciones cambiadas a `lib/`. Sus README traen los comandos del plugin `manuals`
(`node <runner> run <flujo>`); en el cerebro se corren con `node modules/<flujo>/capture.mjs` y se
copian con `node copy-to-manual.mjs --modulo <vista>`.

`maintenance/work-orders` (12060, 2026-12-10) no tiene `capture.mjs`: sus capturas salen del celular
con `adb exec-out screencap -p` durante la prueba en pantalla. Para que queden como las publicadas
(390 px de ancho, sin barras de Android) se recortan con Pillow —en esta máquina no hay ImageMagick—:
`crop((0, 72, 1080, 1776))` y `resize((390, 615))` en un celular de 1080×1920.

Escenario que da las 14 capturas en una pasada (2026-12-11), con una OT propia de dos actividades del técnico:
- **Sin señal** es `adb reverse --remove tcp:8085`; se vuelve con `adb reverse tcp:8085 tcp:8085`. Con eso salen
  `iniciar`, `trabajando`, `reemplazar`, `marca`, `validacion`, `finalizar`, `por-enviar`, `detalle` y `por-enviar-lista`.
- `quedarme-ami`: iniciar la segunda sin señal, poner su `work_staffs` en `En Proceso` con `executed_from='AIO'` y un
  `started_at` anterior, reconectar y **Enviar**; la actividad queda «Iniciada en AIO» con los dos botones.
- `rechazo` y `descartar`: quedarse con la de AIO, finalizar sin señal, poner la parte `Finalizada` en la base y enviar.
- `conflicto` (el aviso con tres botones) solo sale al **iniciar con señal**: devolver la parte a `Pendiente`,
  **Actualizar**, ponerla `En Proceso` desde AIO e iniciar en el celular. Enviado en segundo plano sale como tarjeta.
- Antes de borrar la OT, finalizar con señal lo pendiente; si no, el celular queda con una ejecución que bloquea
  **Actualizar**.
