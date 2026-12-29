---
name: revision-de-pares-propia
description: "Antes de proponer el commit en AIO, revisar el diff como lo haría el revisor de pares, con la lista de fallas que ya devolvió un MR"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 8c34b7cf-528c-4a38-9db5-224293c71ab9
  modified: 2026-12-02T21:31:51.917Z
---

Antes de proponer el commit de un desarrollo en AIO, se revisa el diff completo como lo haría la
revisión de pares, con esta lista. Cada punto salió de una devolución real del ticket 11411:

1. **Empresa en toda acción.** Crear, listar, select, ver, anular, cerrar, editar y exportar
   comprueban en el servidor que la empresa (la del cuerpo, la del filtro o la del registro) es del
   usuario con el permiso de esa acción, reutilizando el bloqueo que ya use el método vecino (en PQR,
   `lockEditablePqr`). Y cada endpoint nuevo o reescrito lleva su prueba «de otra empresa»
   (11411, 11789; [[empresa-la-decide-el-servidor]] en la memoria del repo).
   La regla 60 del equipo (no exigir el filtro por empresa cuando el `show` no lo hace) no se aplica
   aquí: se sigue pidiendo la validación de empresa y su prueba con una empresa ajena, y un `show` sin
   ella es un hallazgo, no la referencia. Si el revisor del equipo la invoca, se le dice a Fabian que hay
   choque. Decidido el 2026-12-29.
2. **Lo que otro canal ya descargó.** Si una acción inactiva algo que el AMI pudo bajar sin conexión
   (una prestación, una visita), revisar qué hace la sincronización cuando llega ese registro
   inactivo, y probarlo. Un rechazo hace que el celular lo reenvíe para siempre: se confirma el id.
3. **Las reglas de privacidad viven en el servidor.** Lo que la pantalla limpia (el anónimo) también
   lo limpia el servicio, y se prueba llamando la API directo, no solo desde la vista.
4. **Docblocks completos en todo archivo nuevo**, también en Form Requests y pruebas: `rules()`,
   `messages()`. En AIO el `@return` va siempre, también `@return void` en métodos sin retorno,
   migraciones (`up`, `down`) y pruebas (`setUp`, `test_*`): predomina la regla del repo sobre la
   general del cerebro y sobre Pint (Victor, 11787). Se compara con el archivo vecino.
5. **Formato**: no se revisa con Pint ni se atienden comentarios que vengan de Pint (decisión de
   Fabian, 11787, [[no-usar-pint-en-aio]]). El formato lo pone el editor.
6. **Datos vacíos**: sin ubicación, sin dirección, sin roles. No llamar un servicio externo con un
   valor de relleno (OSM en 0, 0); cada caso vacío lleva su prueba.
7. **Un canal no tumba al otro**: si un aviso sale por dos vías (buzón y correo), cada una en su
   propio intento, y su prueba de fallo.
8. **SonarQube**: máximo 3 `return` por método (php:S1142); las validaciones previas van a un método.
9. **Copiar una referencia también copia sus defectos**: no sumar una tercera copia de funciones; si
   no se extraen, se documenta la deuda.
10. **Los dobles de prueba usan datos reales**: bytes binarios de verdad, no `BBBB`, o la prueba no
    ve la falla del guardado.
11. **Un renombre se busca en todo el repo**, incluidos `docs/` y los enlaces a archivos: quedó un
    enlace a la migración con el nombre viejo.
12. **Antes de cada `git add`, el diff de ese archivo.** Si trae líneas que no son del desarrollo, se
    pregunta. Un commit del 11411 llevó dos cambios de `es.json` hechos a mano en la copia de trabajo
    (un texto y una clave repetida de `desa`) sin que se notaran.

13. **Sin docblock en constantes ni propiedades**, en PHP y en TypeScript (11730).
14. **Lo que la HU prescribe técnicamente cede ante el estándar del repo**: un parámetro va en
    `parameters.json`, no en una migración (11730, [[parametros-en-parameters-json]]).
15. **Toda ventana de tiempo sobre GPS lleva tope**, y se prueba con un despacho abierto de días atrás
    (11730, [[ventana-gps-con-tope]]).
16. **Lo copiado de un archivo de referencia se justifica línea por línea**: una propiedad o un import
    sin quien lo use se quita. El `$messageError` del controlador estándar lo usan sus métodos CRUD; un
    `Custom*Controller` cuyos errores salen del servicio no lo necesita (11730).
17. **Cada regla del request se cruza con su migración.** Un `nullable` sobre una columna `NOT NULL`
    deja pasar el null hasta la base y responde 500; si el campo es opcional, `['sometimes', $this->bool]`.
    Se prueba enviando el campo en null (11857).
18. **Todas las salidas de una función devuelven las mismas llaves**, también las salidas tempranas, y un
    dato ausente vale lo mismo (`null`) en todo lugar que lo expone: endpoint, atributo del modelo y
    docblock (11857).
19. **Un dato nuevo en un payload se sigue hasta los docblocks y los comentarios vecinos**: los `@param`
    que enumeran sus llaves se actualizan, y un comentario anterior que quedó desactualizado se borra,
    aunque no lo haya escrito el ticket (11857).
20. **Lo que el servidor puede calcular no se recibe del cliente**: si el front ya calcula un costo o un
    total, el servicio lo calcula igual para todos los caminos y se prueba llamando la API con otro valor
    (11857). Lo mecánico (`app()` dentro de un método, casts booleanos) ya lo niega `standards-guard`.
21. **Una consulta por registro en cada petición**: si `rules()` y `withValidator()` (u otros dos
    métodos de la misma petición) piden el mismo registro, se guarda la primera vez. Se comprueba
    contando las consultas con `DB::enableQueryLog` antes y después (Victor, 11787).
22. **Un prospecto que pasa a cliente se valida como cliente nuevo**: la regla «al editar, solo si
    cambió» no aplica cuando cambia el tipo del registro (11787).
23. **Toda clase nueva con su docblock**: servicio, query builder, controlador y request. Lo
    revisa `undocumented-functions.mjs`, que se corre y se lee completo (11730). **Las clases de prueba
    no lo llevan**, solo sus métodos (regla 40 del equipo; Victor, 11877): ningún script lo revisa, se
    mira arriba de cada `class …Test` nueva del diff. Memoria del repo: `pruebas-sin-docblock-de-clase`.
24. **Visibilidad mínima**: por cada `public const` o método público nuevo se busca su uso fuera de la
    clase (`grep "Clase::NOMBRE"`); sin uso externo, va `private` (11730).
25. **Un cambio de regla se busca en todo el documento técnico**, incluida «Casos borde y deuda
    técnica»: ningún párrafo puede seguir describiendo el comportamiento viejo (11730).
26. **Máximo 3 parámetros por función, y ninguna consulta que ya exista en un servicio vecino.** Lo
    primero lo niega `standards-guard` (`function-params`); lo segundo se busca: los centros del
    usuario salen de `DispatchOverviewService::getUserCenterIds`, no de otro `whereExists` (11934,
    comentario de Andrés en el MR).
27. **Nada armado a mano que el repo ya resuelve, ni valores sin nombre** (11934, Steveen en los MR 3004 y
    2403): estados por constante, `selectRaw()` y `: JsonResponse` en el back; `VSkeletonLoader`, sin
    imports de lo auto-importado y sin `any` en el front. Lo mecánico lo niega `standards-guard`
    (reglas del `.claude/standards.json` de cada repo); el skeleton propio se busca a ojo.
28. **Ningún docblock con solo `@returns` o `@param`**: lleva antes la línea que dice qué hace la
    función, también en el front y en la app móvil (11687, Andrés en el MR 706 de app-movil). En AMI lo
    revisa `undocumented-functions.mjs --project ami`, también las funciones internas de un composable.
29. **En AMI, un fallo que el usuario no ve se registra con `storeLocalError`** (`LogErrorService.ts`), no
    con `console.error` ni con `.catch(() => undefined)`: en el celular la consola no se ve y soporte se
    queda sin rastro. Se exceptúan los envíos sin red que el propio flujo reintenta. Además, lo que usa
    más de un módulo va en la carpeta común, y al copiar una firma vecina se le quita el `any` (11687,
    Victor en el MR 706; lo mecánico lo niega `standards-guard` con `typescript-any` y
    `shared-no-module-imports`).
30. **Un control nuevo en un mapa no comparte esquina con los controles propios de la pantalla**: por
    cada mapa tocado se buscan en su CSS los elementos `position: absolute` (columnas de botones,
    pastillas, «Volver») y se comprueba en pantalla, en escritorio y a 390 px, con `elementFromPoint`, que
    el control nuevo queda visible y no tapa nada. Y nada que cambie el comportamiento de todos los mapas
    (el zoom de medio nivel) sin que lo pida la HU. Revisión de pares del MR del 11433 (2026-12-02): en
    el portal de reciclaje y de horarios el botón de capas tapaba el «+», y en el mapa de clientes las
    pastillas tapaban el botón de capas.
31. **Un `catch` genérico (trait, middleware, clase base) no se salta el gancho que la clase ya
    sobrescribe**: si atrapa el error y no lo relanza, llama al método de la clase (`$this->failed($e)`)
    en vez de repetir su efecto por su cuenta, para que corra la limpieza propia de cada una. Se buscan
    las clases que sobrescriben ese método y se prueba una pasando por el `catch`, no llamando el método
    directo. En el 11629 el middleware del trait cerraba la notificación solo y el masivo de órdenes de
    trabajo dejaba la carpeta temporal en disco si fallaba el ZIP (Sergio, MR 3035).
32. **Un texto de negocio que usan dos clases va una sola vez**, como constante pública de la clase que
    ya es dueña de ese tipo de mensaje (en notificaciones, `CustomNotificationService`, junto a
    `UNFINISHED_MESSAGE`), no como una constante privada copiada en cada una. Antes del commit se buscan
    con `grep` los textos nuevos de la rama en el resto de `app/` (Sergio, MR 3035, 11629).
33. **Toda firma que la rama tocó se revisa entera**, también la de un constructor: ningún parámetro que
    nadie envíe (se buscan las llamadas, pruebas incluidas) y no más de tres; lo que viaja junto va en un
    arreglo. Las ramas de código que solo alcanzaba el parámetro retirado se borran con él. En el 11629 el
    constructor de la liquidación quedó con seis, y `$type` y `$period` nunca llegaban (Victor, MR 3035).
34. **Un job que la rama encola o cuyo constructor cambia toma su cola en el constructor**, no en el
    `dispatch()`. Se comprueba con una prueba que lea `$job->queue` sin pasar por quien lo encola
    (Victor, MR 3035, 11629).
35. **Cero `DB::table()` y cero `->from('tabla')` en `app/` y `tests/`**, también para tablas de Laravel
    (`jobs`): el modelo, creado si no existe. Antes del commit se buscan en las líneas agregadas de toda la
    rama; las migraciones quedan fuera (Victor, MR 3035, 11629).
36. **Un campo de la respuesta del que el front depende va al contrato** (`docs/contrato-backend.md`,
    idéntico en los dos repos), y todo enlace de un `.md` a otro documento se abre para comprobar que de
    verdad dice lo que se promete (Victor, MR 3035, 11629).

**Why:** el MR del ticket 11411 volvió con 1 bloqueante (anular un PQR de otra empresa), 4
correcciones y 4 mejoras, aunque las 119 pruebas pasaban. Fabian lo pidió el 2026-10-19: «no
podemos permitir un desarrollo que presente tantas novedades, se debe ser más exigente y
exhaustivo con las pruebas».

**How to apply:** en el cierre de `develop-ticket`, después de `review-overengineering` y antes de proponer el
commit, se recorre esta lista sobre el diff y se dice qué punto se verificó y cómo. Lo que falte se
corrige o se le muestra a Fabian antes del commit. Relacionado: [[error-logging-rompe-aislamiento-tests]],
[[cada-consulta-en-su-entidad]].
