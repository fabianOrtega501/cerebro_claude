# Decisiones del cerebro: por que existe cada regla

Historia y porques de las reglas de `~/.claude/CLAUDE.md`. El CLAUDE.md dice **que** se hace y se
carga en cada sesion; este archivo dice **por que** y **desde cuando**, y solo se lee cuando se duda
de una regla o se quiere cambiarla. Al agregar o cambiar una regla del CLAUDE.md, su porque y su
fecha van aqui.

## Cerebro, repos y main-brain

- **2026-09-14 — Memorias del equipo en el repo.** Viven en `<repo>/.claude/memory/` para que las
  consuman todos y viajen en el MR; el cerebro solo las enlaza.
- **2026-10-19 — Modelo mixto con main-brain.** Lo personal en `~/.claude`, lo que describe un repo
  en su `.claude/`, lo que sirve en varios proyectos en main-brain. Se sigue trabajando en el cerebro.
- **2026-12-03 — Configuracion de los repos para main-brain.** Paso 1b de la migracion: con el si de
  Fabian se escriben en el `.claude/` de un repo los archivos del estandar de main-brain
  (`settings.json`, `standards.json`, `tech-docs.json`, `app/`). Se empezo por Status.
- **2026-12-03 — Adelgazamiento del CLAUDE.md.** Pesaba 45 KB (unos 12.000 tokens en cada sesion de
  cada proyecto). Quedo solo lo que rige sin skill cargada; los procedimientos pasaron a sus skills y
  la historia a este archivo.
- **2026-12-04 — Se retiro el `i18n-keys-guard` del cerebro.** `development` 0.16.1 trae
  `i18n-order-guard` (niega la clave intercalada y el texto repetido) e `i18n-review-notice` (JSON,
  repetidas, paridad). Se pierde el recordatorio de la politica fuera de AIO; las dos reglas que
  importan las sigue negando el plugin.
- **2026-12-07 — `standards.json` de cada repo, con su primer desarrollo.** AIO, AMI, Epsilon y los
  demas no se configuran por adelantado: el `.claude/standards.json` se crea cuando haya un desarrollo
  en ese proyecto. Hasta entonces el `code-standards-guard` del cerebro sigue con sus `rules.json`.
- **2026-12-14 — Se retiro `code-standards-guard`.** `development` 0.21.0 trae `docblock-params` y
  `docblock-void-return`; aio-app, aio-backend, app-movil, epsilon y epsilon-backend declaran sus
  reglas en su `.claude/standards.json`. Se acepto la regla del equipo de 3 parametros sin contar
  constructores. Status, SGH, SIPA y Ruta+ pierden `docblock-params` hasta tener su `standards.json`.
- **2026-12-15 — Se retiro la `peer-review` propia a favor de `development:peer-review`.** `development`
  0.23.0 trae el lint por linea, el modo propio sin pasos repetidos y el si antes de cambiar de rama.
  `finish-development` revisa encima las reglas personales, que mandan si chocan.
  `development` 0.24.0 fija las rutas en lugar de pedir claves: el mapa de proyectos en
  `~/.claude/projects.json`, que genera `sync-directories.mjs` desde `brain/projects.json`, y los
  informes en `cache/peer-reviews/`. Queda fuera la regla de constantes y propiedades sin docblock: se
  propuso al equipo en el MR.
- **2026-12-17 — Se retiraron `explore-module`, `exploration-memory`, `module-explorer` y `update-manual`
  propios.** `development` 0.27.0 trae `explore-module` con los mapas en `mapas/` de manual-tecnico, y
  `manuals` 0.10.0 lee los guiones de `capturas/` de manua-web y del `.claude/manual` de cada repo; los
  dos MR ya estan en `qa`. Se compararon archivo por archivo antes de borrar: el unico guion sin copia,
  `public/citizen-portal/capture-verification.mjs` de AIO, resulto obsoleto el 2026-12-18: sus dos capturas
  las toman `capture-requests.mjs` de aio-app. El mapa del repo `soporte` paso a memoria propia.
- **2026-12-18 — Se retiraron `start-development`, `fullstack-ticket`, `finish-development` y `branch-starter`
  a favor de `development:develop-ticket`** (0.27.0), que ya cubre arranque, contrato entre repos y cierre.
  Pasaron a `CLAUDE.md` lo que el plugin no trae: las reglas propias mandan en la revision del cierre y
  `sync-brain` sobre main-brain al arrancar un ticket. En el control de cambios y el set de pruebas se
  adopto el criterio del plugin: Fabian confirma los niveles y aprueba la lista antes de redactar.
  `update-branches.mjs` paso a `sync-brain/lib/`; la cola `brain/testing/pending.md` paso al
  `pendiente-desa.md` de cada ticket. `brain/projects/*/stack/` sigue: lo lee `sync-directories`.
- **2026-12-18 — Se retiro `brain/projects/`.** Las notas de AIO y AMI ya estaban en el `CLAUDE.md`, el
  contrato y las memorias de sus repos. Las de SGH son de esta maquina (contenedor PHP 7.1) y pasaron a
  la memoria propia `projects/-datos-proyectos-sgh/`, con su `Dockerfile`. De los `stack.json` solo se
  usaba el nombre de cada repo y el backend que AMI comparte: quedo en `paths` de `brain/projects.json`,
  y el `projects.json` de los plugins sale identico.
- **2026-12-07 — Se retiro `prueba-integral` a favor de `development:impact-test`**, que es la misma
  skill con el inventario mejorado y el ciclo del dato. La regla de verificar en el codigo el camino de
  cada paso sigue en el CLAUDE.md hasta que entre al plugin.

## Idioma y textos

- **2026-09-09 — Espanol de Colombia en todo.** Un texto con giros de otro pais suena prestado en una
  reunion del equipo y distrae de lo que se cuenta. Es correccion de dialecto, no de tono.
- **2026-09-28 — Ingles en el cerebro.** Para que Fabian practique, solo en sesiones cuyo directorio
  es `~/.claude`.
- **2026-12-09 — Ingles tambien a pedido.** Fabian quiso practicar en sesiones de otros directorios:
  se activa con una frase y dura hasta que pida volver al espanol. Lo del equipo sigue en espanol.
- **2026-09-29 — Textos para pegar sin bloque de codigo.** Un bloque no parte las lineas y obliga a
  desplazarse de lado.
- **2026-09-03 — Explicar como a un principiante** en modo practica: analogias y el porque antes que
  el nombre.

## Forma del codigo

- **2026-09-07 — Sin trailer de coautoria.** El historial es del equipo; la atribucion a la
  herramienta no le sirve a nadie y ensucia el `git log` y los MR.
- **2026-11-27 — Commit con titulo corto y cuerpo.** Tras el commit del ajuste del 11687: un commit sin
  cuerpo no dice nada en el `git log` ni en el MR.
- **2026-09-30 — Nombres de maximo 5 palabras.**
- **2026-11-24 — Maximo 3 parametros.** Punto 3 de las reglas del equipo, tras el comentario de Andres
  en el MR del 11934.
- **2026-12-07 — Los constructores tambien cuentan en el maximo de 3 parametros.** Victor marco en el MR
  3035 (11629) el constructor de la liquidacion con seis; la regla del equipo los contaba y el guardia
  propio los exceptuaba. Fabian: «nada puede tener mas de tres parametros».
- **2026-10-08 — Claves i18n al final.** Insertar en medio cambia el contexto de lineas que nadie toco
  y provoca conflictos entre ramas. Paso tres veces en el 10615. El hook no ve los merges, de ahi el
  `i18n-tail` despues de cada merge con la base.
- **2026-12-07 — El `--fix` de `i18n-tail` no espera confirmacion.** En el merge de desa del 11629 las
  claves del ticket quedaron encima de las de desa al resolver el conflicto a mano, y se pregunto antes
  de ordenarlas. Fabian pidio que siempre se corrija sin esperar su si.
- **2026-12-30 — Se retira `brain/lib/i18n-tail.mjs`.** development 0.39.0 trae el hook
  `i18n-merge-tail-notice`, que revisa el orden despues de cada merge y da el `--fix`; la regla queda igual.
- **2026-10-08 — Lo que queda sin uso se borra en el mismo cambio.** Dos comentarios del MR del 11254:
  un `getAllNoPagination` y una clave de traduccion huerfanos.
- **2026-11-12 — Buscar el nombre viejo tambien en `tests/`.** En el 11549 la busqueda se limito a
  `src/` y la prueba unitaria quedo llamando un nombre que ya no existia.
- **2026-10-05 — La escalera de lo minimo.** Se tomo de Ponytail sin instalar el plugin, que choca con
  el modo plan, con la regla de comentarios y con las suites de pruebas.
- **2026-12-28 — Visibilidad minima y empresa decidida por el servidor.** La revision del MR de la
  devolucion del 11789 devolvio una constante publica sin uso externo, un Crear que no validaba la
  empresa del cuerpo y un `include_ids` que volvia a abrir el listado a otras empresas. Fabian pidio
  que todo comentario de GitLab se vuelva una regla general para cada desarrollo.

## Documentar funciones

- **2026-09-04 — Limite del docblock en todas partes.** En Status se escribieron bloques largos en dos
  revisiones. Sin limite, la prosa tapa el codigo y lo importante (que un retorno vacio significa
  algo) queda enterrado.
- **Limite: 3 → 2 (2026-10-09, revision de pares del 11041) → 1,5 (2026-10-20) → 1,5 recomendado y
  2 maximo (2026-11-11)**, igual que el punto 2 de las reglas del equipo.
- **2026-09-16 — Excepcion de Swagger.** En status-api la prosa de un PHPDoc se colo dentro del `@OA`
  y el generador la publico como `description` de la propiedad `status`. Aplica desde que se escribe
  el metodo; no cubre los metodos que ninguna ruta alcanza (en status-api, 762 contra 723 que si).
- **2026-09-29 — Nada de comentarios sueltos.** Fabian tuvo que borrar a mano los del 11308.
- **2026-11-05 — `@param` siempre, `@return` si devuelve algo.**
- **2026-11-19 — Constantes y propiedades sin docblock.** La revision de pares del 11730 devolvio dos.
- **2026-11-20 — Docblock de clase en toda clase nueva.** La revision del 11730 devolvio tres.
- **2026-12-03 — Las clases de prueba quedan exentas** del docblock de clase, por el punto 40 de las
  reglas del equipo, al retirar el `update-tech-docs` del cerebro.
- **2026-12-28 — Las clases de prueba no llevan docblock**, no solo quedan exentas: el revisor del MR
  del 11789 pidio quitar el de `BillingPeriodCompanyScopeTest` por la regla del equipo.
- **2026-12-07 — `@param` y `@return void` pasan al hook.** En la revision de pares propia del 12027
  salieron tres pruebas sin `@return void` (regla del AIO desde el 11787) y cuatro ayudantes sin
  `@param` (regla de 2026-11-05): estaban escritas y se escaparon porque nada las revisaba al
  escribir. `code-standards-guard` las niega desde entonces (`docblock-params` en todos los
  proyectos, `docblock-void-return` en AIO), solo cuando el docblock y la firma estan en la edicion,
  para no obligar a reescribir lo heredado. El casteo de booleanos de una consulta quedo solo en el
  inventario: un patron no lo distingue de un `(bool)` legitimo.
- **El codigo viejo del cerebro no cumple el limite** (25 % de comentarios, bloques de quince
  renglones). Se dejo asi a proposito: no se copia su estilo ni se abre una limpieza por tanda.

## Probar

- **Al probar, solo lecturas.** Un `PUT`/`POST`/`DELETE` "de control" ejecuta la accion de verdad, y
  las tablas de auditoria guardan la peticion pero no el estado anterior. En algunos proyectos
  `migrate --pretend` ejecuta los cambios.
- **2026-10-08 — El dato en todo su ciclo.** En el 11254 la observacion por tecnico paso build,
  pruebas y "se guarda" una vez, y el MR volvio con cuatro fallas que solo se veian en pantalla.
- **2026-10-27 — `prueba-integral`.** El 7433 volvio cuatro veces de QA y con una segunda revision de
  cincuenta archivos; se recorrieron 65 rutas y ninguna se rompia al abrir la pantalla, sino al usarla.
- **2026-11-04 — Pantalla y set propio antes de `finish-development`.** En el 11549 la prueba en
  pantalla destapo un auto-import roto que el typecheck no vio.
- **2026-11-25 — Camino, vista y condicion antes de dar un paso.** En el 12016, «Calcular Campos en la
  captura normal de FR35TEC» costo dos intentos: esa vista esconde el boton en los formatos con PDF.
- **2026-11-27 — Informe separado del set propio.** En el 11629 solo se entrego el informe.
- **2026-11-25 — Sonar al escribir.** Aparecieron alertas en una prueba recien escrita.
- **2026-12-07 — Fuente comprobada en todo lo que se informa.** En el 12027 el codigo y las pruebas
  estaban bien, pero se informo que `users.document` era bigint (lo decia un comentario; una
  migracion lo paso a varchar), se llamo «operario» a un tripulante sin pedir su cargo, se dio por
  hecha una consecuencia sin seguir el codigo y se exagero lo que la HU preferia.
- **2026-12-28 — El cierre cubre la rama entera.** En el 12114 Sergio dejo 39 puntos que la revision
  propia no vio: Sonar y lint corrieron solo sobre la ultima tanda, el encargo a los revisores no llevaba
  los criterios de la HU ni las reglas, se probo la pantalla pero no la API y lo distinto a la HU no quedo
  en el MR. Fabian pidio que no se repita en ningun aplicativo.

## Cierre y entrega

- **2026-11-19 — El cierre corre entero sin preguntar entre pasos**, con el commit y el push pidiendo
  su si.
- **2026-11-24 — Set de pruebas y comentarios para QA en la Fase 9** («Ticket en desa»), contra lo que
  de verdad quedo en desa.
- **2026-11-25 — Control de cambios al final del cierre, despues del push**: sin el no se pasa el
  ticket a desa.
- **2026-12-29 — Los comentarios de un MR se vuelven regla en todos los repos.** La regla vivia solo en
  la memoria de aio-backend y no se aplico en el MR 758 de app-movil; Fabian pidio que desde ahora se
  guarden de forma generica para que no se repitan.
- **2026-12-29 — Toda revision deja reglas del equipo, con cuatro fuentes** (propia, de terceros,
  comentarios de git y comentarios en archivo, como el informe del front de Status). El proceso paso a
  `development:peer-review` 0.38.0 («Que se aprende»): lo del equipo se redacta de una vez en forma
  generica; lo que no parezca del equipo se pregunta. Las listas `revision-de-pares-propia` dejan de
  crecer: las lentes las reemplazan. Lo pidio Fabian despues de que Victor devolviera cinco comentarios
  del 12090 que la revision no vio.

## El cerebro como repo

- **2026-09-14 — Commit y push del cerebro siempre pedidos.** El historial es de Fabian; un commit que
  el no aprobo, con trabajo de otra sesion y un mensaje que no leyo, no tiene por que estar ahi. Los
  permisos de `add` y `commit` sobre `~/.claude` se quitaron de la lista blanca a proposito.
- **2026-09-28 — Doctor antes de proponer el commit**, para que Fabian sepa que esta aprobando.
- **2026-10-07 — Nunca `git add -A`.** Otra sesion tenia cambios a medias en el cerebro y entraron en
  un commit con un mensaje que no los describia.
- **2026-11-19 — Aviso del cerebro callado durante un desarrollo**; el commit se ofrece una vez al
  terminar.
- **2026-12-29 — Commit y push, un si por tanda.** Un solo desarrollo toca main-brain, el cerebro y a
  veces un repo de trabajo, y pedir cada commit y cada push por separado (cinco o seis preguntas por
  tanda) interrumpia sin dar mas control. El si sigue siendo explicito; solo cubre la tanda completa.
- **2026-12-30 — `docker compose *` sale de la lista blanca.** Aprobaba solo un `down -v`, que borra las
  bases locales. Quedan los subcomandos de consulta y de encender o apagar; `exec` y `down` ya no van preaprobados.
- **2026-12-30 — `credentials.mjs`, `secrets.mjs` y `environments.mjs` se quedan** aunque casi nadie los importe
  dentro del repo: los usan los scripts del scratchpad. Antes de retirar un motor se busca tambien ahi.

## Ambientes y red

- **2026-09-28 — Ambientes con local por omision**, PRE como ambiente propio y produccion solo por
  comando.
- **2026-11-10 — Lectura de prod con `psql` directo.** Al copiar SGH de produccion a local:
  `dbConnection` desde un script no puede pedir la aprobacion que la guarda exige en prod.
- **2026-09-18 — VPN y bases locales.** Comprobado en status-api: con la VPN encendida funcionan las
  cinco conexiones por esquema, la suite completa, `fetch` y `push`.

## Modelos

- El modelo mas capaz no mejora una tarea mecanica (build, ramas, grep); ahorrar en el diseno de un
  contrato entre repos sale carisimo en trabajo rehecho. Lo que mas ahorra es no meter la salida
  ruidosa en la sesion: un `npm run production` son miles de tokens que un subagente resume en tres
  lineas.

## Modo practica

- **2026-10-16 — Clase en HTML y solucion de referencia escrita antes del ejercicio**, para que cada
  paso llegue completo y con su ubicacion exacta.
- **2026-12-15 — El modo practica paso a main-brain** (`development:practice` y el modo guiado de
  `develop-ticket`). Se retiraron `practice-ticket`, `brain/learning/` y su hook; el avance, las bitacoras
  y los planes quedaron en `~/.claude/learning/`.
- Sin registro al cerrar, a la tercera sesion se repiten los mismos errores sin que nadie lo note.

## `pkill`

- **2026-09-03** — `pkill -f "laravel-mix/setup"` mato la sesion dos veces (exit 143/144 sin salida).
- **2026-09-15** — Dos `pkill` encadenados mataron la sesion aunque los dos llevaban corchete: el
  segundo patron `[v]ite.*5173` encontro el literal `vite` del primero en la misma linea.
