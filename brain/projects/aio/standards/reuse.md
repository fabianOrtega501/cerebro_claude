# AIO — inventario de lo reutilizable

Qué pieza ya resuelve cada necesidad común en `aio-backend` y `aio-app`, y qué no se hace en estos
repos. Se lee **antes de armar el plan**: el plan dice qué se reutiliza de aquí y qué se escribe
nuevo. Las rutas son relativas a cada repo; Doctor avisa si una deja de existir.

Fuentes: el `CLAUDE.md` de cada repo, sus memorias de estándar (`buscar-antes-de-crear`,
`validaciones-con-el-estandar`, `estandar-intacto`, `cada-consulta-en-su-entidad`,
`fecha-de-la-empresa`, `solo-lo-pedido`) y lo aprendido en los tickets. Cuando
`review-overengineering` encuentre un `reusar` que no esté aquí, se agrega.

## No se hace

- **Backend**
  - Modificar el `<Entidad>Service`, su interfaz o el `<Entidad>Controller` del estándar: la lógica va en `Custom*`, en `applyFilters()` o en una Action.
  - Consultar el modelo de otra entidad desde el servicio propio: se pide a su `Custom<Entidad>Service` y a su endpoint.
  - `Rule::exists` o validaciones armadas a mano: llaves con `mergeRules` + `ForeignKeyExists`, tipos con las propiedades de `CommonFormRequest`.
  - `now()` o la hora del servidor para una fecha de negocio: sale de `CustomCompanyService`.
  - Validaciones, protecciones, cachés o métodos que no pidió la HU ni el usuario: se proponen, no se agregan.
  - `env()` fuera de `config/`, `public $queue` en un Job, colas escritas a mano, `SoftDeletes`, queries en el controlador, listados sin `company_id`, PHPDoc encima de un método con `@OA`, comentarios sueltos dentro del código.
  - Correr `pint` (el formato lo pone el editor) o `php artisan` desde el host: siempre con Sail.
  - Pedir un servicio con `app(X::class)` dentro de un método: va al constructor. Si la clase es la `Custom*` de un `<Entidad>Service`, el constructor del estándar solo reenvía el parámetro (11385, 11857).
  - `$casts` que repite el tipo que ya entrega PostgreSQL (`boolean`, `integer`): la columna va solo en `$fillable` (11857).
  - `nullable` en el request de una columna `NOT NULL`: llega null, la base lo rechaza y sale un 500. Opcional pero con valor: `['sometimes', $this->bool]` (11857).
  - Confiar en un valor que el servidor puede calcular (un costo, un total) solo porque el front ya lo calcula: el servicio lo calcula para todos los caminos, también por API (11857).
  - Funciones de más de 3 parámetros (los constructores no cuentan): se reutiliza lo que ya resuelve una parte o se agrupa en un arreglo o DTO. Lo niega `code-standards-guard` (11934).
  - Armar otro `whereExists` o `join` sobre `user_operational_centers` para acotar por los centros del usuario: se piden a `DispatchOverviewService::getUserCenterIds($companyId)` y se filtra con `whereIn` (11934).
  - Estados como número suelto (`dispatch_status = 2`, `[1, 2]`): la constante con nombre que ya exista (`DispatchOverviewQueryBuilder::STATUS_OPERATING` / `STATUS_CLOSED`); `DB::raw` dentro de `select([...])`: columnas calculadas con `selectRaw()`; método de controlador sin `: JsonResponse`. Los tres los niega `code-standards-guard` (11934).
  - Docblock de un método `void` sin `@return void`, también en `up()`/`down()` de una migración, `setUp()` y cada `test_*`: en AIO es obligatorio aunque Pint lo quite y aunque la regla general del cerebro lo deje opcional; predomina la regla del AIO (11787). Lo niega `code-standards-guard` (`docblock-void-return`), y el `@param` que falta, `docblock-params` (12027).
  - `(bool)` o un `map` que rearma la fila solo para forzar booleanos en el resultado de una consulta: PostgreSQL ya entrega `boolean`, `exists()` y `coalesce(..., false)` como `bool` de PHP; basta `(array) $fila` (12027).
  - Atender un comentario de revisión que viene de Pint (orden de imports, alineación de `@param`, constructor vacío en una línea, espacios en concatenaciones): no se corre Pint ni se corrige; el formato lo pone el editor (decisión de Fabian, 11787).
  - Consultar el mismo registro dos veces en un Form Request (`rules()` y `withValidator()`): se guarda en una propiedad la primera vez, también cuando es nulo (`array_key_exists`) (11787).
  - Un `catch` genérico (trait, middleware, clase base) que atrapa sin relanzar y repite por su cuenta lo que hace el gancho de la clase: llama a ese gancho (`$this->failed($e)`), para que corra la limpieza de las clases que lo sobrescriben (11629).
  - La misma constante de texto copiada en dos clases: va una sola vez, pública, en la clase dueña de ese mensaje (`CustomNotificationService::EMPTY_FILE_MESSAGE`) (11629).
  - Tocar la firma de una función o de un constructor y dejarla con parámetros que nadie envía, o con más de tres: lo que viaja junto va en un arreglo (`['year', 'month', 'company_id']`), y el parámetro sin uso se borra junto con las ramas que solo él alcanzaba. Antes se buscan todas las llamadas, pruebas incluidas (Victor, 11629).
  - Asignar la cola al encolar (`Job::dispatch(...)->onQueue(...)`) en un servicio o controlador: la cola va en el constructor del job con `$this->onQueue()` (Victor, 11629).
  - `DB::table()` o una subconsulta con `->from('tabla')` en `app/` o `tests/`, también sobre tablas de Laravel como `jobs`: se usa el modelo y, si no existe, se crea (`QueuedJob`) (Victor, 11629). Las migraciones de datos (menús, permisos, módulos) también van con el modelo (`Menu::firstOrCreate`, `Permission::create`), como pide la regla 35 del equipo; las de esquema siguen con `Schema` y `DB::statement` (Sergio, 12060).
  - Agregar a una respuesta un campo del que el front depende para decidir (un estado, una bandera) sin escribirlo en `docs/contrato-backend.md`, que va idéntico en los dos repos (Victor, 11629).
- **Frontend**
  - Skeleton, loader o estado de carga hechos desde cero (barras con `@keyframes` propios): `VSkeletonLoader` (`type="list-item-avatar-two-line"`, como en `views/home/modulos.vue`) o `components/Standard/Loader` (11934). En Vuetify 3.3 está en labs: se importa con `import { VSkeletonLoader } from 'vuetify/lib/labs/components.mjs'`; sin eso el build pasa y en pantalla no aparece.
  - `import` de lo que se auto-importa (`vue` salvo `render`, `vue-i18n`, `pinia`, `@vueuse/core`, `src/composables/`, `src/utils/`), `any` en código nuevo (se usa la interfaz de `src/interfaces/`, y si le falta un campo real se agrega opcional) y estados como número suelto (`DISPATCH_STATUS_META`). Los niega `code-standards-guard` (11934).
  - Llamar a la API desde un componente: siempre una clase de `src/services/` con `$api`.
  - `VTextField` / `VTextarea` directos en formularios: `AppTextField` / `AppTextarea` con la etiqueta arriba, `persistent-placeholder` y placeholder `` `${$t('enter')} ${etiqueta}` ``.
  - Una clave i18n nueva cuando ya existe una equivalente; las nuevas, al final de `es.json` y `en.json`.
  - Tablas, diálogos o botones hechos desde cero cuando hay uno en `src/components/Standard/` o `src/components/dialogs/`.
  - `defineModel` (Vue 3.3 sin la opción activada en Vite): `modelValue` + `update:modelValue`.
  - `useApi`, imports de `@db/` o `@api-utils/`, `console.log`, y `pnpm lint` (reformatea todo el repo).
  - Un control de Leaflet nuevo (botón de capas, medición…) en una esquina que la pantalla ya ocupa con controles propios: se buscan en su CSS los elementos `position: absolute` del mapa y se elige otra esquina (`addBaseLayersControl(map, opciones, 'bottomright')`). Los controles de Leaflet van en el nivel 1000: tapan una columna propia de nivel 500 y quedan debajo de unas pastillas del mismo nivel. Se confirma en pantalla, en escritorio y a 390 px (11433).
  - Cambiar de paso un comportamiento de todos los mapas o componentes (zoom, animación, estilos) que la HU no pide: se propone, no se agrega (11433).

## Backend (`aio-backend`)

### CRUD, listados y filtros
- CRUD, select del front, duplicar y exportar sin escribir nada: `BaseService` (`app/Services/Common/Base/BaseService.php`) y `BaseRepository` (`app/Repositories/Eloquent/Common/Base/BaseRepository.php`).
- Filtro de un listado: `applyFilters()` del repositorio. Un array da `whereIn`, `'null'` / `'not_null'` dan `whereNull` / `whereNotNull`, los `*_id` van por igualdad y el texto por `LIKE`; `per_page=all`, `get_columns` e `include_ids` ya existen.
- Escritura en varias tablas: `BaseService::executeInTransaction(callable)`.
- Entidad sin `company_id` que filtra por empresa a través de una relación: trait `app/Traits/Modules/Maintenance/FiltersByCompanyRelation.php`.
- Búsqueda de texto sin tildes ni mayúsculas, por palabras: trait `app/Traits/Functions/NormalizesTextSearch.php`.
- Duplicar numerando el código: `DuplicatorByCode::duplicate` (`app/Services/Common/Base/DuplicatorByCode.php`).

### Validación
- Base de todo Form Request: `app/Http/Requests/Common/CommonFormRequest.php`. Propiedades `$requiredString`, `$nullableString`, `$requiredDate`, `$requiredBool`, `$requiredNumeric`, `$nullableArray`…; métodos `validateString(max, 'nullable')`, `validateNumeric`, `mergeRules`, `validateFile`, `requiredAlphaNumericCode`. Los comodines (`'*.staffs.*.observation'`) funcionan con estas mismas reglas.
- Llave foránea: `ForeignKeyExists` (`app/Rules/Common/ForeignKeyExists.php`); si además debe estar activa, `ActiveForeignKeyExists` (`app/Rules/Common/ActiveForeignKeyExists.php`).
- Unicidad, opcionalmente por empresa e ignorando el propio id: `ColumnValueExists`, `ColumnValueExistsWithId` y, compuesta, `ColumnValueUniqueByColumns` (`app/Rules/Common/`).
- Token cifrado de un portal público: `ValidEncryptedIdRule` (`app/Http/Rules/Common/ValidEncryptedIdRule.php`) y `QrIdCodec` (`app/Helpers/QrIdCodec.php`).

### Respuestas, errores y controlador
- Toda acción de controlador: `executeWithHandling` de `app/Http/Controllers/Common/Base/BaseController.php`; respuesta con `ApiResponse::success/warning/error` (`app/Http/Responses/ApiResponse.php`).
- Rechazo de negocio con detalle por campo: `CustomException(['Campo' => ['mensaje']])` (422 warning); con un solo mensaje: `ValidationException` (`app/Exceptions/Common/`).
- Registrar un error dentro de un Job o servicio: `ErrorLoggingService::logError` (`app/Services/Common/Base/ErrorLoggingService.php`).

### Empresa, fechas, usuario y parámetros
- Fecha y hora actual de la empresa: `CustomCompanyService::getActuallyDateByCountryCompany($companyId)`; de UTC a la hora de la empresa: `formatDateByCountryCompany`; al revés, para guardar: `toUtcFromCountryCompany` (`app/Services/Modules/Settings/Company/CustomCompanyService.php`).
- Publicar las fechas de un modelo en la hora de su empresa: trait `app/Traits/Functions/FormatDateByCompany.php`. Lo que compare instantes se lee con `getRawOriginal`.
- Encabezado oficial (código, versión, fechas) de un PDF por empresa: trait `app/Traits/Functions/FormatHeader.php`.
- Colaborador del usuario en sesión: `Auth::user()?->staff?->id` (relación `User::staff()`, por documento). No hace falta `User::find(Auth::id())`.
- Centros operativos activos del usuario en sesión dentro de una empresa (asignación y centro activos): `DispatchOverviewService::getUserCenterIds($companyId)` (`app/Services/Modules/Operation/Dispatch/DispatchOverviewService.php`). Ya lo usan el Dashboard de despachos, el cumplimiento por puntos de control y los despachos de 24 horas de Seguimiento GPS.
- Parámetro por empresa: `CustomParameterService::getParameterByCompany($companyId, $key)` (`app/Services/Modules/Settings/Parameter/CustomParameterService.php`).
- Sembrar un parámetro nuevo: al final de `database/initialData/parameters.json` (lo inserta `ParameterSeeder` si la llave no existe). Nunca una migración, aunque la HU la pida.
- Comprobar un permiso por código: `PermissionCheckerService::userHasPermission` (`app/Services/Common/Auth/PermissionCheckerService.php`).

### Exportaciones, PDF, archivos y notificaciones
- Exportación asíncrona estándar con notificación: `CustomNotificationService::generateExportNotificaction` (`app/Services/Modules/Settings/Notification/CustomNotificationService.php`); síncrona: `DataExporter::export` (`app/Services/Common/Base/DataExporter.php`).
- PDF desde una vista Blade: `TcpdfGenerator::RenderViewToPdfBytes` (`app/Services/Common/Base/TcpdfGenerator.php`); reporte o dashboard con visibilidad por cargo: `ReportBaseService` (`app/Services/Common/Base/ReportBaseService.php`).
- Marca de agua en una imagen base64: `ImageWatermarkService` (`app/Services/Common/Base/ImageWatermarkService.php`); código de barras o QR: `BarcodeService` (`app/Services/Common/Base/BarcodeService.php`).
- Dirección a partir de latitud y longitud: `OsmService::getAddress` (`app/Services/Modules/Osm/OsmService.php`); punto PostGIS: trait `app/Traits/Functions/GpsPoint.php`; formatear un punto o geometría para el front: `GpsPointFormatService` (`app/Services/Modules/Standard/GpsPointFormatService.php`).
- Enlace absoluto al front: `FrontendUrl::to` (`app/Helpers/FrontendUrl.php`).
- Correo con adjunto: `MailService::sendEmailAttachment` (`app/Services/Modules/Settings/Mail/MailService.php`); logo de la empresa para un correo: `EmailLogoResolver` (`app/Services/Common/Base/EmailLogoResolver.php`).
- Nombre de una cola: `QueueNames` (`app/Enums/QueueNames.php`); acción de permiso: `Permissions` (`app/Enums/Settings/Permissions.php`); ruta sin auditoría: `ExcludedRoutes` (`app/Enums/Settings/ExcludedRoutes.php`).
- Columnas de auditoría o código y nombre en una migración: traits de `app/Traits/Migrations/` (`AddsAuditActiveAndTimestamps`, `AddsCodeAndName`…).

## Frontend (`aio-app`)

### Recursos y tablas
- Recurso nuevo: `*Model.json` en `src/models/` y `pnpm CreateResourceFlow`, que genera interface, service y vista. Un ajuste sobre un recurso existente no pasa por el generador.
- Tabla CRUD completa: `DataTable` (`src/components/Standard/Table/DataTable.vue`), con acciones propias por `rowActions(item)` (`src/interfaces/standard/IRowAction.ts`) o los slots `customAction` / `customActionEnd`.
- Formulario dinámico desde `formFields`: `Forms` (`src/components/Standard/Forms/Forms.vue`); modal con ese formulario: `DinamicFormAction` (`src/components/Standard/Action/DinamicFormAction.vue`).
- Pestañas por permiso: `Tabs` (`src/components/Standard/Tabs/Tabs.vue`); asistente por pasos: `Wizard` (`src/components/Standard/Wizard/Wizard.vue`).

### Diálogos y botones
- Diálogo de formulario: `DialogComponent` (`src/components/dialogs/DialogComponent.vue`); confirmación sí / no: `ConfirmDialog` (`src/components/dialogs/ConfirmDialog.vue`); botón X: `DialogCloseBtn`.
- Botón de pie de diálogo con color e ícono según la acción: `ButtonsAction` (`src/components/Standard/Buttons/ButtonsAction.vue`).
- Acción de fila con ícono y tooltip: `IconBtn` dentro de `VTooltip`, como en `src/components/Standard/Table/Buttons/RowActionButton.vue`.
- Carga: `Loading` (`src/components/Standard/Loader/Loading.vue`).

### Campos
- Texto, texto largo, select y autocompletado: `AppTextField`, `AppTextarea`, `AppSelect`, `AppAutocomplete` (`src/@core/components/app-form-elements/`), con la etiqueta arriba.
- Select paginado contra un service: `AioDataFetcherSelect` (`src/@core/components/app-form-elements/AioDataFetcherSelect.vue`); número o moneda: `AppNumberField`; fecha: `AppDateTimePicker`.
- Dirección estructurada: `AddressInput` (`src/components/Standard/AddressInput/AddressInput.vue`); cliente: `ClientSelectorDialog` (`src/components/Standard/ClientSelector/ClientSelectorDialog.vue`); periodo año-mes: `PeriodSelector` (`src/components/Standard/Forms/PeriodSelector.vue`).
- Validadores: `src/@core/utils/validators.ts` (`requiredValidator`, `maxLengthValidator`, `betweenValidator`, `doubleValidator`, `notFutureDate`…); desde el `Model.json`, `src/utils/transformRulesForms.ts`; rango de fechas: `useValidation()` (`src/composables/useValidation.ts`).

### Utilidades
- Mostrar la respuesta de un service: `notify(response)` (`src/utils/notify.ts`); en el `catch` del service: `handleResponseErrors` (`src/utils/handleResponseErrors.ts`).
- Usuario y empresa actuales (no reactivos): `dataCurrentUser`, `dataCurrentUserCompany` (`src/utils/UserDataUtils .ts`, con espacio en el nombre).
- Formato de cifras del Dashboard de despachos: `formatOverviewNumber` (miles y hasta un decimal) y `formatOverviewPercent` (`src/utils/dispatchOverviewUtils.ts`).
- Permiso en el script: `const { can } = useAbility()` (`src/plugins/casl/composables/useAbility.ts`); en la plantilla, `$can(action, subject)`.
- Fecha actual de la empresa: `CustomCompanyService.getActuallyDateByCompany` (`src/services/settings/companies/CustomCompanyService.ts`); formatos de fecha y número: `src/composables/useFunction.ts`.
- Cifra con separador de miles y decimales opcionales: `formatQuantity(value, maxDecimals)` (`src/composables/useFunction.ts`); vacío si no es número.
- Chip de estado: `StatusChip` (`src/components/Standard/chips.vue/StatusChip.vue`); color de estado de una actividad: `src/utils/activityStatusUtils.ts`; estados de una OT: `useWorkOrderStatuses()` (`src/composables/useWorkOrderStatuses.ts`).
- Constantes de negocio del front (estados de vehículo, despacho…): `src/utils/constants.ts`.
- Iniciales de un nombre para un avatar: `avatarText(nombre)` de `src/@core/utils/formatters.ts`, autoimportado. No se arma con `split` y `charAt` a mano.

### Claves i18n que ya existen
`add` Agregar · `edit` Editar · `view` Ver · `store` Guardar · `close` Cerrar · `cancel` Cancelar · `confirm` Confirmar · `enter` Ingrese · `select` Seleccione · `search` Buscar · `clearFilters` Limpiar filtros · `noInformation` No existe información · `status` Estado · `active` Activo · `observation` Observación · `observations` Observaciones · `description` Descripción · `executedTime` Tiempo Ejecutado · `noObservation` Sin observación · `observationsOf` Observaciones de {name}.

No existen `save`, `clear`, `noData`, `details`, `error`, `refresh`, `reset`, `selectAll` ni `requiredField`. Ojo: `required` es "Solicitado", no "obligatorio".
