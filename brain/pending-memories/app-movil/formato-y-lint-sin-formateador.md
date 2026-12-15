---
name: formato-y-lint-sin-formateador
description: No hay Prettier, .editorconfig ni hooks de git y el CI no corre lint: el estilo se imita del archivo y el lint se corre solo sobre lo de la rama
metadata:
  type: project
---

`.eslintrc.cjs` solo trae reglas de calidad (`vue3-essential`, `eslint:recommended`,
`@vue/typescript/recommended`); ninguna de comillas, punto y coma, sangría ni largo de línea. No
existen `.prettierrc`, `.editorconfig` ni `.vscode/settings.json`, no hay hooks de git y
`.gitlab-ci.yml` no corre lint. `npm run lint` es `eslint .`, sin `--fix`, y sobre todo el repo trae
errores heredados.

**Why:** reformatear un archivo entero mezcla en el diff cambios que no son del ticket, y un lint de
todo el repo esconde los errores propios entre los heredados.

**How to apply:** imitar el formato del archivo que se toca y verificar solo lo de la rama:
`git diff --name-only --diff-filter=ACMR origin/desa...HEAD -- '*.ts' '*.vue' | xargs -r npx --no-install eslint --no-fix`
