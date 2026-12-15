---
name: lint-roto-verificar-solo-la-rama
description: En sipa `npm run lint` corrige archivos por defecto y todo `eslint` falla por la config "prettier" que no está instalada; se verifica solo lo de la rama con una copia de la config
metadata:
  type: project
---

- `npm run lint` es `vue-cli-service lint` (`package.json`), que **corrige por defecto**: correrlo reescribe gran parte del repo.
- `.eslintrc.js` extiende `"prettier"` (eslint-config-prettier), que no está en `package.json` ni en `node_modules`: cualquier `eslint` falla con *ESLint couldn't find the config "prettier" to extend from*.
- Prettier no tiene configuración ni dependencia; solo existe `.prettierignore`. Nada lo invoca.
- Nada hace cumplir el estilo: `.gitlab-ci.yml` no corre lint (solo build, despliegue y SonarQube) y `package.json` no declara `gitHooks`.

Para revisar solo los archivos de la rama, con una copia de `.eslintrc.js` sin `"prettier"` en `extends`, guardada **fuera del repo**:

git diff --name-only --diff-filter=ACMR origin/desa...HEAD -- '*.js' '*.vue' | xargs -r npx eslint --no-fix --no-eslintrc -c <copia>.js --resolve-plugins-relative-to .

**Why:** el repo tiene miles de problemas heredados (tabs, sangría, punto y coma); un lint sobre todo `src` no dice nada de la rama y uno con corrección mete cambios ajenos al ticket.

**How to apply:** no correr `npm run lint` ni nada con `--fix`; no instalar eslint-config-prettier dentro de un ticket. Verificar con el comando de arriba y leer los fallos como «puede ser heredado», no como algo que trajo la rama.
