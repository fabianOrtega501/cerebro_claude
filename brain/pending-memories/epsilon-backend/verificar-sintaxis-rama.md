---
name: verificar-sintaxis-rama
description: Sin linter en el backend, lo minimo antes de subir es node --check sobre los .js de la rama, ademas de npm test con Node 14
metadata:
  type: feedback
---

El backend no tiene ESLint, Prettier ni `.editorconfig`. Para atrapar al menos errores de sintaxis en lo que cambió la rama:

```bash
git diff --name-only --diff-filter=ACMR origin/desa...HEAD -- '*.js' | xargs -r -n1 node --check
```

`node --check` solo analiza la sintaxis, no ejecuta el archivo. Para que también delate sintaxis posterior a Node 14 (`??=`, `||=`), correrlo con Node 14: `fnm exec --using=14 node --check <archivo>`.

**Why:** el CI no corre `npm test` ni ningún linter (solo despliega y pasa SonarQube sobre `src/modules`), así que un error de sintaxis llega al servidor sin que nada lo frene (`CLAUDE.md` §7).

**How to apply:** correrlo antes de `npm test` en cada rama del backend; no reemplaza las pruebas ni probar el endpoint.
