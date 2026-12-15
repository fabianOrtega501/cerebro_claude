---
name: vista-delgada-y-textos-con-parametros
description: La lógica de negocio va en un composable del módulo, y los números de una constante entran al texto como parámetro de t()
metadata:
  type: feedback
---

La vista solo llama: armar el registro, leer y convertir archivos va en un composable del módulo
(`src/composables/Modules/<Modulo>/`). En los textos, un número que viene de una constante va como
parámetro, no escrito en la traducción: `t("workedTimeAndPhotos", { max: MAX_PHOTOS })` en
`src/views/pages/modules/maintenance/components/ActivityDetailModal.vue`, con `MAX_PHOTOS` de
`src/services/app/modules/maintenance/maintenanceRules.ts`. Un texto que se arma con claves que ya
existen no lleva clave nueva.

**Why:** revisión de pares del MR 734 (ticket 12060).

**How to apply:** al escribir una vista, mover a un composable todo lo que no sea presentación; antes
de agregar una clave a `src/plugins/i18n/locales/es.json` y `en.json`, buscar si se arma con las
existentes y pasar los números como parámetro.
