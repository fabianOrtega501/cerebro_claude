---
name: sin-i18n-acl-ni-mixins
description: vue-i18n y vue-acl están en package.json pero no se usan; no hay mixins ni carpetas utils/, http/ o acl/; los permisos salen de DatosSesion (IMEC)
metadata:
  type: project
---

`package.json` declara `vue-i18n` y `vue-acl`, pero `src/` no los registra ni los usa (`src/layouts/components/navbar/components/I18n.vue` es un resto de la plantilla y nadie lo importa). No hay `mixins` ni carpetas `src/utils`, `src/http` o `src/acl`. Las ayudas comunes viven en `src/composables/useFunction.js`.

Los permisos de una pantalla (`i`, `m`, `e`, `c` y otros) los entrega `src/views/GestorInformacion/Estandar/DatosSesion.vue`, que busca la ruta en `MenuIMEC` del `localStorage` con `findIndex` y acepta `>= 0`: la posición 0 es válida.

**Why:** buscar esas librerías o carpetas, como en otros proyectos, lleva a montar algo que el repo no usa.

**How to apply:** textos en español directo, permisos por `DatosSesion`, ayudas en `useFunction.js`. Al comparar un índice de `findIndex`, `>= 0`, nunca `> 0`.
