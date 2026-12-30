# Memory Index


Dos origenes, y la diferencia importa al escribir uno nuevo.

**Del equipo** — viven en `/datos/proyectos/AIO/aio-backend/.claude/memory/`, versionadas y visibles para todos. Aqui solo
hay un enlace: **no se editan desde el cerebro, se editan en el repo**. Las mantiene `plug.mjs`.

- [commit-sin-numero-de-ticket](commit-sin-numero-de-ticket.md) — Formato del mensaje de commit en AIO cuando el desarrollo no tiene número de ticket GLPI
- [error-logging-rompe-aislamiento-tests](error-logging-rompe-aislamiento-tests.md) — En aio-backend un test que provoque un error manejado confirma la transaccion de RefreshDatabase y contamina los siguientes
- [pint-solo-archivos-del-ticket](pint-solo-archivos-del-ticket.md) — En aio-backend pint se invoca con `php vendor/bin/pint` y solo sobre los archivos de la rama; el repo entero no cumple su estilo
- [run-artisan-via-sail](run-artisan-via-sail.md) — En los repos del AIO, ejecutar comandos artisan con sail, no con php artisan del host ni docker exec
- [cada-consulta-en-su-entidad](cada-consulta-en-su-entidad.md) — Una consulta vive en las capas de la tabla que consulta; los datos de otra entidad se piden a su servicio y endpoint
- [validaciones-con-el-estandar](validaciones-con-el-estandar.md) — Llaves foráneas con mergeRules + ForeignKeyExists y tipos con CommonFormRequest; nada armado a mano
- [buscar-antes-de-crear](buscar-antes-de-crear.md) — Antes de escribir una función, buscarla en CustomCompanyService, BaseService, BaseRepository, CommonFormRequest y traits
- [fecha-de-la-empresa](fecha-de-la-empresa.md) — Nunca now() para una fecha de negocio; la fecha de la empresa sale de CustomCompanyService
- [estandar-intacto](estandar-intacto.md) — El Service, la interfaz y el Controller del estándar no se modifican; la lógica va en Custom* o applyFilters()
- [booleanos-ya-llegan-de-postgres](booleanos-ya-llegan-de-postgres.md) — En el AIO no se fuerza (bool) ni se rearma la fila con map; PostgreSQL ya entrega boolean, exists() y coalesce como bool de PHP
- [catch-llama-al-gancho](catch-llama-al-gancho.md) — Un catch genérico del AIO (trait, middleware, clase base) que no relanza llama al gancho de la clase, como $this->failed($e)
- [centros-del-usuario-ya-resueltos](centros-del-usuario-ya-resueltos.md) — Para acotar por los centros operativos del usuario se usa DispatchOverviewService::getUserCenterIds, no otro join sobre user_operational_centers
- [constante-de-texto-en-su-dueno](constante-de-texto-en-su-dueno.md) — En el AIO un texto que se usa en dos clases va una sola vez, como constante pública de la clase dueña del mensaje
- [el-servidor-calcula-sus-valores](el-servidor-calcula-sus-valores.md) — En el AIO un valor que el servidor puede calcular (un costo, un total) lo calcula el servicio, aunque el front ya lo calcule
- [empresa-la-decide-el-servidor](empresa-la-decide-el-servidor.md) — En el AIO toda acción sobre datos de una empresa valida en el servidor que la empresa sea del usuario con el permiso de la pantalla
- [filtro-de-tecnicos-en-actividades](filtro-de-tecnicos-en-actividades.md) — Un usuario con cargo técnico solo ve las actividades de OT donde su personal está asignado; para ver una OT ajena hace falta un cargo no técnico
- [form-request-consulta-una-vez](form-request-consulta-una-vez.md) — En un Form Request del AIO el registro que se usa en rules() y withValidator() se consulta una vez y se guarda en una propiedad, también si es nulo
- [migraciones-de-datos-con-modelo](migraciones-de-datos-con-modelo.md) — Las migraciones de datos del AIO (menús, permisos, módulos) usan el modelo, no DB::table; las de esquema siguen con Schema y DB::statement
- [pdf-de-ot-en-storage-publico](pdf-de-ot-en-storage-publico.md) — El PDF de una OT de mantenimiento queda público en <api>/storage/pdfs/workOrders/Orden No.<n>.pdf y se puede bajar con curl
- [permiso-de-una-casilla-con-read](permiso-de-una-casilla-con-read.md) — Un menú con crud = false es un permiso de una sola casilla (Leer); toda ruta que dependa de él, también las que escriben, se protege con Permissions::READ
- [pruebas-sin-docblock-de-clase](pruebas-sin-docblock-de-clase.md) — Una clase de prueba nueva no lleva docblock de clase; solo sus métodos (setUp, test_*, ayudantes) llevan el suyo
- [request-sin-nullable-en-not-null](request-sin-nullable-en-not-null.md) — En el AIO una columna NOT NULL no se declara nullable en el Form Request; si es opcional pero con valor, va sometimes

**Propias** — se quedan aqui porque no le sirven a nadie mas: preferencias de como quiero que se
trabaje, o hechos que solo valen en esta maquina o en este clon.

- [docker-exec-rompe-el-log-del-dia](docker-exec-rompe-el-log-del-dia.md) — Correr artisan con docker exec crea el log del dia como root y deja el backend devolviendo 500 en toda peticion, sin rastro en ningun log
- [conflictos-los-resuelve-el-usuario](conflictos-los-resuelve-el-usuario.md) — Los conflictos del merge con la rama origen los resuelve el usuario; hay que parar y esperar su orden para seguir
- [env-testing-skip-worktree](env-testing-skip-worktree.md) — .env.testing está marcado con skip-worktree en este clon; sus cambios locales no entran a commits
- [lint-del-aio-reformatea-todo](lint-del-aio-reformatea-todo.md) — En aio-app `pnpm lint` lleva --fix y reformatea todo el repo; nunca usarlo para verificar
- [navegador-para-cdp-es-brave](navegador-para-cdp-es-brave.md) — Manejar el navegador por CDP en esta maquina exige CHROME_PATH=/snap/bin/brave; no hay Chrome ni Chromium instalados
- [no-usar-pint-en-aio](no-usar-pint-en-aio.md) — No correr pint en aio-backend: el formato lo pone Intelephense y sus defaults contradicen el CLAUDE.md; los comentarios de revisión que vienen de Pint no se atienden; si una herramienta o un revisor choca con una regla del AIO, predomina la del AIO y se avisa
- [no-usar-stash-para-comparar-con-la-base](no-usar-stash-para-comparar-con-la-base.md) — No usar git stash para comparar la rama contra su base; aplica stashes ajenos y deja conflictos en archivos de otros tickets
- [solo-lo-pedido](solo-lo-pedido.md) — No agregar trabajo, validaciones ni protecciones que no se pidieron; lo que parezca necesario se propone, no se agrega
- [repetir-revision-tras-corregir](repetir-revision-tras-corregir.md) — Si la revisión de pares propia lleva a corregir algo, se vuelve a correr completa antes de seguir
- [comentarios-mr-alimentan-reglas](comentarios-mr-alimentan-reglas.md) — Tras resolver comentarios de un MR, cada uno se vuelve regla (guarda, reuse.md y revisión propia) sin que se pida
- [vscode-autoguardado-pisa-cambios](vscode-autoguardado-pisa-cambios.md) — El autoguardado de VS Code deshace los cambios hechos con git checkout o git apply; confirmar con git diff antes del add
- [glpi-es-el-codigo-glpi-de-mantis](glpi-es-el-codigo-glpi-de-mantis.md) — El GLPI de un ticket es solo el campo "Codigo GLPI" de Mantis; el id de un adjunto es un docid, no un caso
- [cierre-con-todas-las-documentaciones](cierre-con-todas-las-documentaciones.md) — Orden fijo del cierre sin preguntar entre pasos, hasta el push (lo único aprobado) y el control de cambios; set y comentarios para QA solo con «Ticket en desa»
- [adaptar-lo-nuevo-al-manejo-existente](adaptar-lo-nuevo-al-manejo-existente.md) — Si el ticket choca con un manejo global existente, no se cambia ese manejo; se adapta lo nuevo solo para los campos del ticket
- [auditoria-local-sin-particion](auditoria-local-sin-particion.md) — En la base local las tablas particionadas (auditoría y GPS) se quedan sin partición del mes y la secuencia de gps.events va atrasada
- [rutas-de-menu-completas](rutas-de-menu-completas.md) — Al indicar dónde está algo en el AIO, dar la ruta completa del menú verificada contra la tabla menus
- [conteos-del-set-con-sql](conteos-del-set-con-sql.md) — Si un caso del set de pruebas obliga a contar datos de varias pantallas, se entrega el SQL para tomar la evidencia de la base
- [sin-actions-van-como-servicios](sin-actions-van-como-servicios.md) — En el AIO no se crean clases nuevas en app/Actions; una operación de negocio con nombre propio va como servicio en la carpeta de su entidad
- [worker-sail-sigue-vivo](worker-sail-sigue-vivo.md) — Detener sail artisan queue:work no mata el worker del contenedor; matar los viejos por PID y dejar uno solo
- [congelamiento-de-desa](congelamiento-de-desa.md) — Desde el día 8 del sprint no se sube nada a desa ni se abren MR hacia desa; la reapertura varía y se pregunta
- [dblink-local-apunta-a-desa](dblink-local-apunta-a-desa.md) — En local, database_connections puede tener filas hacia desa (el ETL lee desa sin avisar); la contraseña se cifra con el database_name de la fila
- [borrar-ramas-sin-uso](borrar-ramas-sin-uso.md) — Una rama del ticket que queda sin cambios se borra sin pedir autorización
- [cierre-tras-pruebas-en-pantalla](cierre-tras-pruebas-en-pantalla.md) — Desde el 2026-11-18: terminadas las pruebas en pantalla de Claude, se cierran con el cierre de develop-ticket todos los tickets abiertos
- [cada-rn-con-su-caso](cada-rn-con-su-caso.md) — Cada RN de la HU con su fila en el plan y su caso en el set; una condición heredada que la contradiga se decide antes de editar
- [practica-por-partes](practica-por-partes.md) — Modo práctica por partes funcionales de a una; docs/ la escribe Claude, Swagger y docblocks guiados
- [parametros-en-parameters-json](parametros-en-parameters-json.md) — Un parámetro nuevo del AIO va en database/initialData/parameters.json, no en una migración, aunque la HU la pida
- [ventana-gps-con-tope](ventana-gps-con-tope.md) — Toda ventana de tiempo que se cruza con tramas GPS lleva tope, también la de un despacho que sigue abierto
- [grep-es-ugrep](grep-es-ugrep.md) — En esta maquina grep es ugrep: un patron con - inicial se lee como opcion y, en una tuberia, corta el push sin aviso
- [rama-del-ticket-antes-del-cierre](rama-del-ticket-antes-del-cierre.md) — Antes del cierre, confirmar que cada repo sigue en la rama del ticket; otra sesión puede haber hecho checkout en el mismo clon
- [memorias-del-repo-viajan-en-el-mr](memorias-del-repo-viajan-en-el-mr.md) — Las memorias de .claude/memory/ pendientes al cerrar un ticket van en su MR, en su commit o en uno aparte
