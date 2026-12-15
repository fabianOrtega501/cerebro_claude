---
name: lint-sin-fix-solo-rama
description: npm run lint corrige archivos por defecto; para verificar una rama se corre eslint --no-fix solo sobre los .js y .vue cambiados
metadata:
  type: feedback
---

`npm run lint` es `vue-cli-service lint` (`package.json`), y `@vue/cli-plugin-eslint` arranca con `fix: true`: reescribe archivos en vez de solo reportar. Para revisar lo de la rama sin tocar nada:

```bash
git diff --name-only --diff-filter=ACMR origin/desa...HEAD | grep -E '\.(js|vue)$' \
  | xargs -r npx eslint --no-fix --max-warnings 0
```

El filtro de extensiones hace falta: ESLint 6.8 (el del repo) intenta analizar cualquier archivo que reciba, y con `package.json` da `Parsing error`.

**Why:** correr `npm run lint` para "revisar" mete en el diff cambios en archivos que la rama no tocaba, en un repo sin formato unificado.

**How to apply:** antes de subir una rama del front, usar el comando de arriba en lugar de `npm run lint`; si falla, la falla se corrige a mano en el archivo de la rama.
