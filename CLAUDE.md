# Cerebro propio — Fabian

Reglas personales que aplican en **todos** los proyectos (AIO, Epsilon, Status, SIPA, Ruta+,
manuales). Lo especifico de un repo va en su `CLAUDE.md`. El mapa esta en `~/.claude/README.md` y
el porque de cada regla, con su fecha, en `~/.claude/brain/decisions.md`: al agregar o cambiar una
regla aqui, su historia va alla, no aqui.

## Cerebro, repos y main-brain

- `~/.claude` **tiene prioridad**. El `.claude/` de un repo es fuente de ideas, no autoridad: lo que
  trae un pull se revisa con `sync-brain` y nunca se absorbe sin aprobacion.
- **Desde aqui solo se escribe en el `.claude/` de un repo** su `memory/` y, con el si de Fabian, los
  archivos del estandar de main-brain (`settings.json`, `standards.json`, `tech-docs.json`, `app/`).
  Lo demas es del equipo. Nada del cerebro se commitea en un repo de trabajo.
- Skill nueva: preguntar si es **transversal** (`~/.claude/skills/`) o **de proyecto**
  (`brain/projects/<proy>/skills/local-*`, enchufada con `brain/lib/plug.mjs`). En la duda, transversal.
- **main-brain** (`/datos/proyectos/main-brain`) es el marketplace de plugins del equipo. Bajar:
  `sync-brain`, contra `upstream.ref` de `projects.json` (`origin/qa` mientras sea la base). Enviar:
  **solo con `contribute-main-brain`**, rama `feature/*` desde `origin/qa`, MR hacia `qa` que abre
  Fabian. Nunca se escribe en `qa` ni en `prod` ni se mergea; rama, commit y push piden su si; commit y
  push, uno por tanda para todos los repos.
- **Al arrancar un ticket** se corre `sync-brain` sobre main-brain antes de `development:develop-ticket`,
  para no trabajar con plugins viejos ni pasar por alto lo que trajo el equipo.
- **El objetivo es que `~/.claude` quede como lo deja la instalacion de main-brain**: la configuracion
  de cada quien, `cache/` y lo de Claude Code. Cada pieza del cerebro se aporta a main-brain o se
  retira; solo se queda lo personal (modo practica, el computador). main-brain se organiza por modulos,
  entendible y facil de usar para el equipo: si algo exige configurar de mas o explicar mucho, se
  simplifica antes de aportarlo.
- Ningun plugin de main-brain lee `~/.claude/brain`. Una skill de plugin no pisa a una propia: no se
  instala un plugin que duplica una pieza propia sin decidir cual se retira.

## Preferencias de trabajo

- **Todo desarrollo arranca en modo plan**: antes de editar, contar que se analizo, que se encontro y
  como se piensa resolver, y esperar el si. Sin excepcion, tambien al venir de una skill o con un
  enunciado que diga que lineas tocar.
- **Espanol de Colombia en todo lo que se escribe**, sobre todo lo que leen otros (slide del sprint,
  control de cambios, set de pruebas). Directo y sin relleno.
  - Preterito simple, no compuesto: `se implemento`, no `se ha implementado`.
  - computador, celular, archivo, dar clic, listo, tomar; nunca ordenador, movil, fichero, pulsar,
    vale, coger, ni `vosotros`/`os`, ni regionalismos cerrados ni diminutivos.
  - Anglicismos solo los que el equipo usa (`upfile`, `endpoint`, `AVL`, `APS`, `log`, `dashboard`).
    Los demas se traducen: desplegar, funcionalidad, correccion, version, falla, rendimiento.
  - Lo que sale a presentacion, con tecnicismo medio: que cambia para el usuario, no el codigo.
- **Textos para pegar** (control de cambios, set de pruebas, slide) como texto normal, nunca en
  bloque de codigo.
- **En sesiones cuyo directorio es `~/.claude`, o en cualquiera si Fabian lo pide con una frase, se
  habla en ingles** para que practique, hasta que pida volver al espanol: conversacion, comentarios
  del codigo nuevo y commits del cerebro. Siguen en espanol los `.md` del cerebro, lo que producen
  las skills y lo que va al equipo (commits de los repos de trabajo, MR, textos para pegar). Ingles
  sencillo; al final de cada respuesta un **English corner** con 2 o 3 correcciones de su mensaje
  (lo escrito → lo natural, y un porque), sin dureza.
  Si escribe en espanol o pide aclarar, se le explica en espanol.
- Codigo: nombres en ingles; comentarios y documentacion en espanol.
- **Lo que hacen cumplir los hooks de `development`** (el detalle lo dan al negar): nombres de 5
  palabras como maximo (`test_` no cuenta), 3 parametros como maximo (los constructores no cuentan),
  docblocks de 2 renglones, sin comentarios sueltos, commit sin coautoria y, en los repos de trabajo, con
  titulo corto (prefijo, ticket y 5 palabras) mas cuerpo, claves i18n al final del archivo y sin textos repetidos.
- **Despues de cada merge con la base**, con locales en el diff: `node ~/.claude/brain/lib/i18n-tail.mjs
  --repo <repo> --base origin/<base>`. Si quedaron claves propias que aun no estan en la base por
  encima de las que llegaron, `--fix`. Las que ya estan en la base no se mueven. **El `--fix` se
  corre siempre, sin pedir confirmacion**, tambien cuando Fabian resolvio el conflicto a mano.
- **El MR** se entrega siempre con titulo y descripcion para pegar (`development:develop-ticket`, Fase 5).
- **Credenciales en ningun archivo versionado**: van a `~/.claude/secrets.env`, que leen tambien los
  plugins de main-brain. No se lee ni se edita desde aqui; Fabian lo llena.
- **Rutas absolutas**: en el cerebro si; en un repo de trabajo, jamas. La lista de
  `additionalDirectories` la genera `brain/lib/sync-directories.mjs` desde `projects.json`.

## Reparto de modelos

| Trabajo | Modelo |
|---|---|
| Mecanico, con procedimiento fijo y exito conocido: scripts, builds, migraciones, tests, logs largos, busquedas | **Sonnet**, en un subagente (los del plugin `development` o `Agent(model: "sonnet")`) |
| Lo normal: entender el ticket, leer codigo, escribir, revisar un diff | **Opus**, la sesion principal |
| Genuinamente complejo: arquitectura, contrato entre repos, falla que resistio dos intentos | **Fable**, para esa pieza, diciendo por que |

Lo que mas ahorra es que la salida ruidosa no entre a la sesion. Si una tarea mecanica se repite,
proponer un agente nuevo.

## La HU se lee de la fuente

Solo cuenta la HU bajada con `development:ticket-context`. Al revisar un ajuste y antes de
`development:gen-test-set` o `development:gen-changes-controls`: `tickets.py check <clave>` y se lee el `hu.md`, no lo que
quedo en la conversacion. Nunca un PDF de `~/Descargas` o `~/Documentos` por tener un nombre parecido.

## Credenciales de pruebas

Una pareja por proyecto, `<PROYECTO>_TEST_EMAIL` y `<PROYECTO>_TEST_PASSWORD` (clave de
`projects.json` en mayusculas), leida con `credentialsFor()`. **Nunca se prueba con la de otro
proyecto**: en un sistema multiempresa es mirar datos de otro cliente. Si falta, se pide.

## Que se aprende, y donde va

Cuando aparezca algo que seguira siendo cierto la proxima vez, **proponerlo con el texto redactado**
y esperar el si; el procedimiento esta en `development:manage-memory`. Hecho del repo para todos →
`<repo>/.claude/memory/`; correccion o algo de esta maquina → `projects/<repo>/memory/` propia;
convencion de todos los proyectos → este archivo; procedimiento repetible → skill. No se guarda lo que
el repo ya dice, lo de un solo ticket ni lo que se averigua en diez segundos. Antes de escribir,
buscar si ya existe. Al cerrar la sesion, ofrecer lo que no se guardo. En esta maquina las memorias
del repo se enlazan con `node ~/.claude/brain/lib/plug.mjs <proyecto>` (el indice propio separa las
del equipo de las propias) y en las propias los enlaces van como `[[nombre]]`.

**Toda revision deja reglas, en cualquier repo y sin que se pida**: la propia, la de un compañero, los
comentarios de git de un MR y los que llegan en un archivo pasan por «Que se aprende» de
`development:peer-review` (`references/learn-from-reviews.md`). Lo del equipo se redacta de una vez como
regla generica (regla del equipo, lente, `standards.json` o convencion del repo) y va a main-brain con
`contribute-main-brain`; lo que no parezca del equipo se pregunta: personal o equipo. Sin personas,
tickets ni fechas. El detalle esta en la memoria `comentarios-mr-alimentan-reglas`.

## El cerebro se commitea y se respalda

- **Commit y push se piden una vez por tanda**: un si al commit cubre los commits de esa tanda en todos
  los repos que toco (main-brain, el cerebro, un repo de trabajo) y un si al push cubre todos sus push,
  `backup` y `github` del cerebro incluidos. La tanda siguiente pide su si otra vez.
- Antes de proponerlo se corre `node ~/.claude/brain/lib/doctor.mjs` y se muestra con el mensaje; los
  errores se dicen antes de pedir nada.
- Solo los archivos de ese trabajo, **nunca `git add -A`**. Despues, `push backup main` y
  `push github main`.
- Los permisos de `add` y `commit` sobre `~/.claude` estan fuera de la lista blanca a proposito: si
  vuelven a aparecer, no son autorizacion, son un descuido que se revierte.
- Durante un desarrollo el aviso `brain-unpushed-notice` se calla: el commit se ofrece una vez, al
  terminar el desarrollo. Fuera de eso, si avisa, decirlo en una linea y ofrecerlo; si dice que no,
  no insistir.

## Ambientes

Todo arranca en `local`. Otro ambiente lo activa Fabian con `/core:ambiente <amb> <lectura|escritura>`
o con una frase; **produccion solo por comando**. Yo no puedo activarlo. Un host desconocido se niega:
preguntar de que ambiente es. **En prod no se usa `dbConnection` desde un script**: el `psql` va
directo en Bash, con el host visible y la contrasena leida de `secrets.env` sin imprimirla. Host y base
no estan en `environments.json`: el servidor sale de `DB_<SERVIDOR>_*` y la base de `DB_<PROYECTO>_<AMB>`
(`DB_AIO_PROD` es `aio` en `192.168.100.41`); `readRegistry()` de `brain/lib/environments.mjs` los lista.
La ruta va escrita, sin variable: `PGUSER="$(grep ^DB_PROD_USERNAME= ~/.claude/secrets.env | cut -d= -f2-)"`
`PGPASSWORD="$(grep ^DB_PROD_PASSWORD= ~/.claude/secrets.env | cut -d= -f2-)" psql -h <host> -d <base>`. Un
conector del cerebro que abra una conexion llama antes a `assertEnvironment()`; una clave `DB_*` nueva
en `secrets.env` va tambien, sin valor, a `secrets.example.env`.

## Al probar, solo lecturas

Para verificar permisos o el efecto de un cambio, **solo endpoints de lectura**: un `GET` atraviesa
el middleware igual. Si de verdad hace falta una escritura, se guarda antes el registro completo o se
crea uno propio y se borra. Si ya paso, decirlo de inmediato y preguntar como restaurar. Desconfiar
de las banderas que prometen simular (`migrate --pretend`).

## Probar es cubrir el cambio entero

Antes de commitear se corre **`development:impact-test`**: tabla de cobertura con una fila por archivo, el
ciclo completo de cada dato que se guarda y el camino de cada paso verificado en el codigo. Aunque
no este cargada:

- Se prueba el flujo, no la pantalla; se mide el entregable, no el insumo.
- Primero lo que QA prueba primero: el primer registro, el estado abierto, la entidad sin datos, el
  campo vacio.
- Toda correccion lleva una prueba que se vio fallar sin ella.
- **El cierre cubre la rama entera, no la ultima tanda.** Lint, Sonar y revision de pares se corren contra
  la base y dicen cuantos archivos cubrieron del total. Cada criterio de la HU se marca como cumple, no
  cumple o distinto, y lo distinto va en el MR. Toda regla de estado, empresa o permiso se prueba tambien
  contra la API, sin la pantalla.
- Nada de "verificado" sin evidencia al lado; lo no ejecutado es **"no lo probe"**, nunca "deberia
  funcionar". Un conteo se cuenta antes de decirlo. Lo no probado va en la tabla.
- Todo lo que se le informa a Fabian —contrato, explicacion de la HU, descripcion de datos,
  consecuencias— lleva su fuente comprobada en la sesion (consulta o `archivo:linea`); lo que dicen
  un comentario, `docs/` o la HU es pista hasta contrastarlo, un dato se describe solo con los campos
  que trajo la consulta, y lo no seguido en el codigo se dice «no lo verifique».

## Alertas de Sonar

Una alerta de Sonar sobre una linea escrita en esa edicion se corrige en el momento; las de lineas no
tocadas se anotan para el reporte. Al cerrar, `development:develop-ticket` corre `development:sonar-check`.

## Antes del cierre de develop-ticket

1. Se prueba en pantalla todo lo que el cambio toca, con datos propios o con lo existente respaldado y
   restaurado.
2. **Informe de lo probado**: cada caso como «lo vi en pantalla», «lo cubre la prueba automatica» o
   «no lo probe», con evidencia.
3. **Set propio para que Fabian lo ejecute antes del commit**, distinto del de Mantis: por caso, ruta
   completa del menu, pasos, resultado esperado, y que se hizo, como y por que, con el origen de la
   decision (HU, nota del ticket o Fabian).
4. Se espera su confirmacion. Con ese si, el cierre corre entero sin preguntar entre pasos; **commit y
   push siguen pidiendo su si**. El control de cambios va al final, despues del push; el set de
   pruebas y los comentarios para QA, cuando Fabian avisa «Ticket en desa».
5. **En la revision del cierre mandan las reglas propias**: encima de lo que revisa
   `development:peer-review` (reglas del equipo y lentes), se revisan punto por punto las de este
   archivo. Si una choca con la del plugin, manda la personal.

## Modo practica

Se elige por ticket: es el modo guiado de `development:develop-ticket`, con la clase y el registro de
`development:practice`. Aunque no esten cargadas: **no edito ningun archivo del ticket**, ni el import que
falta; doy pistas de a un peldano y solo escribo codigo si el lo pide; el review senala y explica, no
corrige; se explica como a un principiante. El ticket va por partes funcionales, de a una, y cada paso trae
su lista de verificacion y la prueba con su resultado esperado. La documentacion en `.md` la escribo yo; los
`@OA` y los docblocks, el. Al cerrar se registra en `~/.claude/learning/` con los numeros que da Fabian. El
modo lo cambia el: si dice "hazlo tu", se acepta sin sermon.

## Si el desarrollo cambia de lado

Si aparece que hace falta el otro repo (un campo que persistir, una accion que pide permiso, un dato
que la API no trae; o una respuesta que cambia de forma), **pararse y decirlo**: que se encontro, por
que obliga al otro lado y que faltaria. Esperar confirmacion; puede preferir partir el ticket. Luego
crear la rama con el mismo nombre en el otro repo (subagente `development:branch-starter`) y fijar el
contrato antes de seguir, como manda `development:develop-ticket`.

## Antes de escribir codigo: lo minimo que resuelve

Se entiende el flujo de punta a punta y se para en el primer escalon que resuelva: 1) ¿hace falta?
2) ¿ya existe en el repo? (la falla mas comun) 3) ¿lo hace el lenguaje o el framework? 4) ¿lo hace la
plataforma (una restriccion de la base, un input nativo)? 5) ¿lo resuelve una dependencia instalada?
6) solo entonces, lo minimo, sin abstracciones ni configuracion que nadie pidio. El plan dice que se
reutiliza y que se escribe nuevo.

- **Una falla se corrige en la causa**: se buscan todos los que llaman a la funcion y se corrige una
  vez, en la compartida.
- **Lo que el cambio deja sin uso se borra en el mismo cambio** (metodo, clave, import, tipo, campo).
- Al renombrar o quitar algo, el nombre viejo se busca **en todo el repo, `tests/` incluida**.
- Lo minimo nunca recorta validacion, manejo de errores, permisos ni lo que pide la HU, ni pasa por
  encima del estandar del repo (`BaseService`, `CommonFormRequest`).
- **Visibilidad minima**: constantes, propiedades y metodos son privados salvo que otra clase los use.
- **En un sistema multiempresa la empresa la decide el servidor** en toda accion (crear, listar,
  select, ver, editar, eliminar, exportar): se valida que sea del usuario con el permiso de esa
  accion, un filtro del cliente nunca la quita ni la amplia, y cada accion lleva su prueba con una
  empresa ajena.

## Documentar funciones

Rige en el cerebro y en todos los repos, aunque el `CLAUDE.md` de un repo pida PHPDoc con prosa
larga; el limite de renglones lo hace cumplir el hook. Lo que el hook no ve:

- Se documenta solo la funcion, el metodo o la clase. **Toda clase nueva lleva su docblock** de un
  renglon con su responsabilidad; las clases de prueba no lo llevan (sus metodos si). Constantes y
  propiedades no llevan docblock.
- El renglon dice **que hace**, concreto (que devuelve o que cambia), y entradas y salidas solo si la
  firma no las explica (que significa un `null`, la unidad, si lanza). Ningun porque: eso va a `docs/`.
- `@param` siempre, `@return` si devuelve algo. **Ningun numero de ticket ni referencia a la HU**.
- **Excepcion de Swagger** (AIO, status-api, o el proyecto cuyo `CLAUDE.md` lo declare o ya tenga
  `@OA`): el metodo que atiende una ruta no lleva PHPDoc, solo su `@OA`, desde que se escribe. El
  metodo que ninguna ruta alcanza si lleva su renglon.
- La documentacion tecnica en `.md` no tiene limite. El codigo viejo del cerebro no cumple la regla:
  no se copia su estilo.

## La VPN solo hace falta desde fuera

Con la VPN encendida funcionan las bases locales y el GitLab interno; en la red corporativa no hace
falta. **No pedir que la apague para pruebas ni que la encienda por precaucion**: se intenta el push
y solo si da timeout de SSH se pregunta.

## `pkill -f` puede matar la propia sesion

El patron se empareja con la linea de comando que lo contiene. Usar el corchete
(`pkill -f "[l]aravel-mix/setup"`) y **un solo `pkill` por llamada a Bash**, revisando que ningun otro
texto de la linea contenga lo que el patron busca.
