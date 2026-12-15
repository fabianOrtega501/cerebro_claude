---
name: sin-formateador-ni-linter
description: SGH no tiene formateador ni linter; se respeta la sangría del archivo y la única verificación local es php -l sobre lo de la rama
metadata:
  type: project
---

El repo no trae `.editorconfig`, ESLint, Prettier, php-cs-fixer, phpcs ni PHPStan: `composer.json` no los declara, `package.json` solo tiene gulp y laravel-elixir, y `vendor/bin` no los trae. No hay hooks de git. El `.gitlab-ci.yml` despliega y corre SonarQube solo en `desa`, con `allow_failure: true`.

El estilo no es uniforme: en `app/` hay archivos PHP con sangría de tab y otros con 4 espacios. El código del estándar nuevo (Vacunas: contrato, servicio, `QueryBuilder`) usa 4 espacios; muchas vistas Blade y scripts de `public/assets/scripts` usan tab. `.gitattributes` tiene `* text=auto`, así que el repo guarda fin de línea LF.

La verificación disponible es la sintaxis de lo que toca la rama:

`git diff --name-only --diff-filter=AM origin/desa...HEAD -- '*.php' | xargs -r -n1 php -l`

**Why:** instalar o correr un formateador sobre un archivo legado cambia cientos de líneas que no son del ticket y ensucia el diff. Y `php -l` valida con el PHP del computador: si es 8.x, no marca `fn`, `match`, `??=`, `?->`, enums ni propiedades tipadas, que en el servidor (PHP 7.1) rompen.

**How to apply:** no instalar ni correr formateadores en un ticket; seguir la sangría que ya tiene el archivo que se edita; correr `php -l` solo sobre los archivos de la rama y revisar a mano en el diff la sintaxis posterior a PHP 7.1.
