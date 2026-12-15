---
name: pint-con-test-por-sail
description: Pint se corre solo con --test, por Sail y sobre los archivos PHP de la rama; nada en el repo lo hace cumplir
metadata:
  type: project
---

El repo trae `laravel/pint` (`composer.json`) sin `pint.json`, así que aplica el preset `laravel`; `.editorconfig` pide 4 espacios. Ningún `.gitlab-ci.yml` corre pint. Se revisa solo lo de la rama, dentro del contenedor:

git diff --name-only --diff-filter=ACMR origin/desa...HEAD -- '*.php' | xargs -r ./vendor/bin/sail bin pint --test

**Why:** pint sin `--test`, o sobre una carpeta, reformatea código ajeno al desarrollo y ensucia el diff. En el host no hace falta PHP (ver `CLAUDE.md`, sección 2) y el `php` del host puede no traer la extensión `xml` que pint necesita.

**How to apply:** nunca `pint` sin `--test` ni sobre una carpeta; solo los archivos que tocó la rama y por `sail bin`. Lo que marque en líneas propias se corrige a mano. No se instala nada para arreglar el formato dentro de un ticket.
