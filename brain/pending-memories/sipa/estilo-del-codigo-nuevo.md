---
name: estilo-del-codigo-nuevo
description: El código nuevo de sipa sigue airbnb más las reglas de .eslintrc.js (sin punto y coma, comillas simples, 2 espacios); en archivos existentes se respeta lo que ya traen
metadata:
  type: feedback
---

Las reglas salen de `.eslintrc.js` (`plugin:vue/recommended` + `@vue/airbnb`, parser `babel-eslint`) y sus reglas propias:

- Sin punto y coma (`semi: never`), sin límite de ancho (`max-len: off`), `x => x` (`arrow-parens: as-needed`), `camelcase` sin exigirlo en propiedades.
- De airbnb-base: comillas simples, 2 espacios sin tabs (`no-tabs`), comas finales `always-multiline`, llaves `1tbs` (el `else` en la misma línea de la `}`), `{ a: 1 }` con espacios, `import/first`, `import/order` e imports sin extensión `.js`.

El código existente no lo cumple: hay tabs y estilo mezclado en muchos archivos (por ejemplo `src/composables/useFunction.js` usa tabs y punto y coma).

**Why:** reformatear un archivo entero mete en el diff cambios que no son del ticket y dificulta la revisión.

**How to apply:** las líneas nuevas siguen la lista de arriba; en un archivo que ya existe se respeta el estilo que trae, sin reformatear lo que no se toca.
