---
name: lint-no-se-hace-cumplir
description: Nada en el repo corre ESLint (ni CI, ni hooks de git, ni lintOnSave); revisarlo es tarea de quien desarrolla, sin instalar ni configurar nada
metadata:
  type: project
---

`.gitlab-ci.yml` no tiene ningún paso de lint, `package.json` no declara `gitHooks` (yorkie no hace nada) y `vue.config.js` trae `lintOnSave: false`. Prettier está en `node_modules` pero nada lo configura ni lo llama. La forma de revisar la rama está en `docs/estandar-codigo.md`, «Cómo verificar lo de la rama».

**Why:** si no se revisa a mano antes del MR, los errores de ESLint en líneas nuevas llegan a `desa` sin que nadie lo note.

**How to apply:** antes del MR correr la verificación de `docs/estandar-codigo.md` sobre los archivos de la rama. No instalar paquetes, no activar Prettier ni cambiar `.eslintrc.js` dentro de un ticket.
