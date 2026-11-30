# Aviso de actualización de la app

## `capture.mjs`

Genera las capturas del aviso de actualización de app-movil para el manual de usuario.

Uso:

    node <runner> run flows/app-update/capture.mjs --salida <carpeta> --token <token>
    [--base http://localhost:5180] [--companyName "<empresa>"]
    [--solo aviso|contando|borradores|envio|actualizacion|resultado]

Requiere el dev server de app-movil arriba. No necesita datos en el backend: todo lo que
cuenta el aviso sale de la base local, que este flujo siembra.

En navegador la tienda nunca ofrece actualización, así que el aviso se apoya en la otra vía
que tiene: la bandera `current` de la tabla local `versions`. Por eso el flujo la pone en cero
y simula la consulta de versión, que si no la revive en cada arranque.
