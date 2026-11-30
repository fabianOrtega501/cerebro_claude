---
name: no-usar-pint-en-aio
description: En aio-backend no se corre pint; el formato lo pone Intelephense y el estilo lo manda el CLAUDE.md del repo
metadata:
  node_type: memory
  type: feedback
  originSessionId: 8fdca9ab-57cd-401b-8c04-10c339bd8ff3
  modified: 2026-11-27T17:04:11.189Z
---

No correr `pint` sobre los archivos del ticket en aio-backend. Fabian formatea con PHP
Intelephense desde el editor, y el estilo que rige es el que exige el `CLAUDE.md` del repo.

**Why:** pint no tiene archivo de configuración en este repo, así que corren sus defaults, y dos
de ellos contradicen la norma escrita: `no_superfluous_phpdoc_tags` borra el `@return` que el
`CLAUDE.md` exige siempre, y `php_unit_method_casing` renombra los métodos de prueba a
`snake_case` cuando todas las pruebas del repo usan `camelCase`. Pint no está en el CI, así que
la divergencia no la delata nada. Intelephense no toca docblocks ni nombres de métodos, por eso
no choca.

**How to apply:** al cerrar un desarrollo, omitir el paso de pint y verificar solo con phpstan y
las pruebas. Si hace falta ver qué opinaría, `php vendor/bin/pint --test`, que no escribe. Ver
[[pint-solo-archivos-del-ticket]], la memoria del equipo que sigue describiendo cómo invocarlo
para quien sí lo use.

**Los comentarios de revisión que vienen de Pint no se tienen en cuenta**, tampoco en archivos nuevos:
ni se corre Pint ni se corrige a mano lo que marca (constructor vacío en una línea, orden de imports,
alineación de `@param`, espacios en concatenaciones). Al responder el hilo en el MR se dice que el
formato lo pone el editor y las reglas del AIO. Lo decidió Fabian el 2026-11-27 (ticket 11787) y
reemplaza la excepción del ticket 11041, que pasaba Pint a los archivos nuevos.

**Siempre predominan las reglas del AIO.** Cuando una herramienta (Pint, el linter, el editor) o un
revisor pide algo que choca con las reglas del AIO, se le dice a Fabian que hay choque, pero se sigue
la regla de la aplicación. Ejemplo: Pint quita el `@return void` y el AIO lo exige, así que `pint --test`
seguirá marcándolo y se deja. Lo pidió Fabian el 2026-11-27 (ticket 11787), después de que una ronda
quitara el `@return void` de una migración para que Pint pasara y otro revisor lo devolviera.
