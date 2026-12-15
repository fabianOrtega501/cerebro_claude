---
name: lint-roto-verificar-con-prettier
description: En rutamas-movil `npm run lint` falla porque faltan los paquetes de prettier para eslint; el estilo se verifica con `prettier --check` sobre los archivos de la rama contra origin/prod
metadata:
  type: project
---

- `.eslintrc.cjs` extiende `plugin:prettier/recommended`, pero `eslint-plugin-prettier` y `eslint-config-prettier` no están en `package.json` ni en `node_modules`: `npm run lint` (`eslint .`) falla antes de analizar un archivo.
- Prettier sí funciona con el `.prettierrc` del repo, pero no está declarado: llega como dependencia transitiva de `@capacitor/assets`, igual que `@typescript-eslint`. Un `npm ci` en otra máquina puede cambiarlo o quitarlo.
- El chequeo de tipos va dentro de `npm run build` (`vue-tsc && vite build`).
- Nada hace cumplir el formato: no hay hooks y `.gitlab-ci.yml` solo corre SonarQube en `qa` con `allow_failure: true`.
- El remoto no tiene `desa` ni `qa`: la base para comparar es `origin/prod`.

Verificar solo lo de la rama:

git diff --name-only --diff-filter=ACMR origin/prod...HEAD | grep -E '\.(ts|vue)$' | xargs -r npx --no-install prettier --check

**Why:** varios archivos de `src` ya no cumplen el `.prettierrc`; revisar todo el repo mezcla lo heredado con lo de la rama, y un `--write` mete cambios ajenos al ticket.

**How to apply:** no instalar los paquetes de prettier para eslint dentro de un ticket ni correr nada con `--write` o `--fix`; usar el comando de arriba y `npm run build` para los tipos.
