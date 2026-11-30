# Green → Prospectos

## `capture.mjs`

Genera la captura del paso 1 del asistente de prospectos (Datos Generales) con Municipio, Comuna y Barrio completados por la ubicación del celular.

Uso:

    node <runner> run flows/respel/prospectos/capture.mjs --salida <carpeta>
    [--base http://localhost:5180] [--companyName "LA FABRICA DE SOFTWARE S.A.S"]

Genera `pros_4.png`, que reemplaza la captura publicada del mismo nombre. Se copia al manual con:

    node <runner> copy --origen <carpeta> --vista prospectos

## Qué necesita

- Solo el dev server de app-movil (`AMI_WEB_URL`, por defecto `http://localhost:5180`). **No usa el backend ni credenciales**: la sesión es una cookie con un usuario ficticio y un token que no vale.
- Sin red externa. `window.fetch` se parchea para que `nominatim.openstreetmap.org` devuelva una respuesta fija (Carrera 6 # 11-48, San Pedro, Comuna 3, Cali ciudad; en pantalla la dirección sale `KR 6 # 11 - 48`), así que la captura sale igual siempre y no se le hacen peticiones reales a Nominatim. La ubicación se fija con `Emulation.setGeolocationOverride`.
- Modo oscuro (`prefers-color-scheme: dark` emulado), viewport de teléfono del adaptador (390x844) y la barra azul con el nombre de la empresa (`--companyName`).

## Qué siembra

En la base local: la empresa, la versión vigente, los maestros de fuente, etapa y estado del prospecto, y los catálogos de ubicación (CALI, JAMUNDI, YUMBO; comunas y barrios). Hay una `COMUNA 3` y un `SAN PEDRO` repetidos en otra comuna a propósito: si el cruce no respeta el nivel de arriba, la captura sale con valores equivocados y el flujo falla.

## Trampas

- **El flujo valida antes de capturar**: exige el título «Datos Generales», `CALI` / `COMUNA 3` / `SAN PEDRO`, el aviso de ubicación y cero `ion-alert`. Si algo no se cumple, termina con error y no deja la imagen.
- **Corre en `/login` para sembrar**: ahí la app no consulta la base. Sembrar con el formulario abierto produce `Database closed`.
- **En un perfil de Chrome nuevo, las migraciones las corre la propia app al arrancar** y pueden tardar. El flujo espera 15 s, la base y las tablas; no llama a `runLocalMigrations`, porque chocaba con las del arranque (`Cannot read properties of undefined (reading 'close')`). Si falla con `no such table`, vuelve a correrlo.
- **`AMI_WEB_URL` manda sobre el puerto 5180**: si la tienes definida en tu entorno apuntando a otro puerto, la corrida falla con `chrome-error://`. Pasa `--base` para fijarlo.
- **No emules la falta de red con `Network.emulateNetworkConditions` si vas a capturar**: en el dev server de Vite los módulos que se cargan bajo demanda (`md.transition`, el plugin web de Capacitor) no llegan, la transición de Ionic no termina y la captura sale con la pantalla anterior (por ejemplo «Código Identificación Empresa») aunque el DOM diga otra cosa. Para ese caso fuerza `navigator.onLine` en falso y bloquea Nominatim.
- La captura publicada anterior estaba en inglés («General Data»); esta sale en el idioma de la app.
