---
name: formularios-componentes-y-utilidades
description: rutamas-movil ya tiene validadores, campos estándar, dirección DANE, mapa, estado vacío, utilidades en src/utils/helpers.ts y t() para traducir fuera de componentes; no hay utilidad compartida de fechas ni de moneda
metadata:
  type: feedback
---

- Validación: `validateRules()` (`src/modules/common/composables/useFormValidation.ts`) con `requiredValidator`, `doubleValidator`, `maxLengthValidator` (`src/modules/common/composables/validator.ts`).
- Campos: `TextInputComponent` y `NumberInputComponent` (`src/components/standard/input/`), `SelectComponent` y, con búsqueda remota, `SearchSelectComponent` (`src/components/standard/select/`).
- Dirección DANE: `src/components/AddressComponent/`; mapa: `MapComponent` (`src/components/MapComponent/MapComponent.vue`); estado vacío: `EmptyStateComponent` (`src/modules/common/components/EmptyStateComponent.vue`).
- Utilidades en `src/utils/helpers.ts`: `debounce`, `buildFileUrl`, `toCapitalize`, `parseWkbPoint`, `toQueryParams`, `isEmpty`, `isNullOrUndefined`, `isEmptyArray`.
- Traducir fuera de componentes: `t()` (`src/utils/translate.ts`); textos en `src/plugins/i18n/locales/es.json` y `en.json`.
- No hay utilidad compartida de fechas ni de moneda: el único formateador de moneda es local, en `src/modules/agreements/components/TransactionDetailModal.vue` (`Intl.NumberFormat('es-CO', ...)`).

**Why:** reescribir un validador, un campo o un helper que ya existe es la falla de reutilización más común.

**How to apply:** buscar en esta lista antes de crear un componente o una función; todo texto visible va a `es.json` y `en.json`. Si un segundo lugar necesita formatear moneda o fechas, es el momento de llevarlo a `src/utils/helpers.ts`.
