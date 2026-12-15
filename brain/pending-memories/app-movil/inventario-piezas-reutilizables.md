---
name: inventario-piezas-reutilizables
description: Qué pieza existente resuelve permisos, SQL paginado, lotes, importación, resultado del envío, campos, alertas, fotos y borradores
metadata:
  type: project
---

Complementa las bases que ya nombra `CLAUDE.md` (`BaseApi`, `BaseService`, `DraftService`, `SendDataService`…).

- Permiso por URL de menú: `hasPermission(url)` en `src/composables/baseUseFunction.ts`. `BaseApi` lanza `"unauthenticated"` ante un 401.
- Usuario de la sesión: `getUserAth` / `setUserAth`; SQL con `applyPaginate`, `applyOrderBy`, `buildSearchClause`; lotes por cantidad y peso `chunkBySize`; fecha del país `getCurrentCountryDate`: todos en `src/composables/useFunction.ts`.
- Lotes solo por cantidad y vacíos: `src/composables/standard/helpers.ts` (`chunkArray`); validaciones: `src/composables/standard/validators.ts`.
- Resultado del envío: `useSyncResultMessage().showSyncResult`; importación paginada con progreso: `useImportPaginated` (ambos en `src/composables/standard/`); pantalla genérica: `src/components/ImportDataComponent/`.
- Servicios locales: `ParameterService`, `SignatureService` en `src/services/app/`.
- Componentes: `FormComponent` (`src/components/standard/form/`), `FormCard`, campos en `src/components/standard/inputs/`, `selects/`, `textarea/`, `date/DateTimeComponent.vue`, `signature/SignaturePadComponent.vue`, `single-attachment/`, `modal/ModalComponent.vue`, `infinite-scroll/`, `ClientSelector/ClientSelectorModal.vue`; además `MultiEvidencesComponent`, `VideoCaptureComponent`, `MapComponent`, `DaneAddressComponent`, `AppLoading` en `src/components/`.
- Alertas: `useAlert` (`src/composables/useAlert.ts`); toast según la respuesta: `src/utils/notify.ts`; fotos: `usePhotoService(storageKey)` (`src/composables/usePhotoGallery.ts`); borrador: `createLocalStorageEntity` (`src/composables/baseUseFunction.ts`); medidor en cero: `useZeroMeterControl` (`src/composables/standard/`); `t()` fuera de componentes: `src/utils/translate.ts`; dayjs con UTC: `src/utils/dayjs.ts`.

**Why:** la falla más común en revisión es reescribir algo que ya existe en el repo.

**How to apply:** antes de crear una utilidad, un servicio o un componente, buscar aquí y en `CLAUDE.md`.
