# Flujo del cerebro — mapa mental

> Complementa el [README](README.md). Aqui esta **como se encadenan** las piezas; alla, que es
> cada una.

## La respuesta corta

**Las skills no se llaman solas.** `start-development` no dispara a las demas. Lo que existe es:

| Mecanismo | Quien decide | Ejemplo |
|---|---|---|
| **Automatico** | El programa | Un hook salta con `git pull` o `git push`, sin que nadie lo pida |
| **Bloqueante** | El programa | `development:i18n-order-guard` **deniega** la edicion de un locale que rompe la regla, antes de que se escriba |
| **Encadenado** | Claude, leyendo el `SKILL.md` | `start-development` termina y dice "sigue con `fullstack-ticket`" |
| **Delegado** | Claude, dentro de una skill | Los pasos mecanicos se van a un subagente en Sonnet |
| **Manual** | Tu | `/development:gen-changes-controls` solo corre si lo pides |

Un encadenamiento **no es automatico**: se propone y tu puedes decir que no. La unica pieza que
actua sin preguntar es el hook, y ninguno escribe nada por su cuenta: tres avisan, y
`development:i18n-order-guard` deniega la edicion que incumple la regla de los locales —tampoco la corrige, la
devuelve para que se haga bien—.

---

## Mapa

```mermaid
flowchart TD
    U(["Tu"]) -->|"/start-development"| SD["<b>start-development</b><br/>proyecto, ramas al dia,<br/>crear rama, enunciado"]
    U -->|"/fullstack-ticket aio"| FT
    U -->|"/development:gen-changes-controls"| GC["<b>development:gen-changes-controls</b><br/>texto del control de cambios"]

    SD -.->|"delega pasos 2 y 3"| BS["<b>branch-starter</b><br/><i>subagente · Sonnet</i>"]
    BS -.->|"rama creada"| SD

    SD --> M{{"modo del ticket?<br/><i>lo elige el usuario</i>"}}
    M ==>|"entrega"| Q
    M ==>|"practica"| PT["<b>development:develop-ticket</b><br/><i>modo guiado</i><br/>1. clase de los temas<br/>2. el escribe, yo guio<br/>3. review exigente"]
    PT ==> Q
    PT <-.->|"clase y registro con development:practice"| LRN[("learning<br/><i>que sabe hacer</i>")]

    Q{{"que lado toca?<br/><i>lo declara el usuario</i>"}}
    Q ==>|"front"| DEVF["Desarrollo normal<br/><i>solo el repo del front</i>"]
    Q ==>|"back"| DEVB["Desarrollo normal<br/><i>solo el repo del back</i>"]
    Q ==>|"los dos · no lo se"| FT["<b>fullstack-ticket</b><br/>contrato antes de codificar"]
    DEVF -.->|"aparece que falta el otro lado"| FT
    DEVB -.->|"aparece que falta el otro lado"| FT
    FT -.->|"si esta en rama protegida"| SD

    FT ==> DEV["Desarrollo<br/><i>codigo en los dos repos</i>"]

    DEV ==> FD["<b>finish-development</b><br/>limpiar, verificar, commitear,<br/>integrar la base y subir"]
    DEVF ==> FD
    DEVB ==> FD
    FD -.->|"si el set de pruebas se deja para despues"| PEND[("brain/testing/pending.md")]
    PEND -.->|"lo consume"| GTS["<b>gen-test-set</b><br/>set de pruebas del diff"]

    FD --> PUSH[["git push"]]
    DEV --> PULL[["git pull / merge"]]
    DEV -->|"al editar un locale"| H0{{"clave intercalada<br/>o texto duplicado?"}}
    H0 ==>|"hook i18n-order-guard: DENIEGA"| DEV

    PUSH -->|"hook<br/>docs-on-push"| H1{{"Quedo documentacion<br/>sin actualizar?"}}
    H1 ==>|"cambio regla de negocio"| UTD["<b>update-tech-docs</b><br/>docs/ del backend"]
    H1 ==>|"cambio una pantalla"| UM["<b>manuals:update-manual</b><br/>manual web, capturas reales"]

    PULL -->|"hook<br/>claude-upstream-notice"| H2{{"Cambio el .claude/<br/>del repo?"}}
    H2 ==> SB["<b>sync-brain</b><br/>clasifica y recomienda"]
    SB -.->|"solo lo aprobado"| BRAIN[("~/.claude<br/><i>el cerebro</i>")]
    SB ==>|"al cerrar, siempre"| DOC["<b>brain-doctor</b><br/>diagnostica, no corrige"]

    APR{{"aparecio algo que<br/>vale para la proxima?"}} -.->|"se propone, tu apruebas"| BRAIN
    DEV -.-> APR
    DEVF -.-> APR
    DEVB -.-> APR

    BRAIN -->|"hook<br/>brain-unpushed-notice"| H3{{"queda algo sin<br/>commitear o sin subir?"}}
    H3 ==> DOC
    DOC ==>|"resultado + tu si"| RESP[["commit, y push a<br/>backup y github"]]

    UTD -.->|"si tambien cambio la UI"| UM

    classDef skill fill:#1f6feb,stroke:#1f6feb,color:#fff
    classDef agent fill:#8250df,stroke:#8250df,color:#fff
    classDef hook fill:#bf8700,stroke:#bf8700,color:#fff
    classDef user fill:#1a7f37,stroke:#1a7f37,color:#fff
    class SD,FT,UM,UTD,SB,GC,PT,FD,GTS skill
    class BS agent
    class H1,H2,H0,Q,M hook
    class U user
```

**Leyenda de las flechas**

- `===>` encadenado: se propone y puedes decir que no.
- `- - >` delegado o de vuelta.
- `--->` disparo automatico del hook.

> El diagrama es Mermaid. GitLab lo renderiza solo; **la vista previa de VS Code no**, hace falta
> la extension *Markdown Preview Mermaid Support*. Debajo esta el mismo mapa en texto plano, que
> se ve en cualquier sitio.

---

## El mismo mapa, sin extensiones

```
  TU
   │
   ├── /start-development ─────────────────────────────────┐
   │        1. que proyecto            (pregunta)          │
   │        2. ramas al dia      ─┐                        │
   │        3. crear rama         ├─► branch-starter       │
   │                              │   (subagente, Sonnet)  │
   │        4. enunciado + QUE LADO TOCA + QUE MODO        │
   │              │                                        │
   │      modo practica ──► develop-ticket, modo guiado    │
   │        1. CLASE de los temas del ticket               │
   │           (con development:practice)                  │
   │        2. tu escribes, yo guio con pistas             │
   │        3. review exigente, tu corriges                │
   │        4. bitacora y avance en learning/              │
   │              │                                        │
   │      front ──┼── back ── los dos / no lo se            │
   │        │     │     │           │                       │
   │        ▼     │     ▼           │                       │
   │   desarrollo solo un repo      │                       │
   │        │                       │                       │
   │        └── aparece que falta ──┤                       │
   │            el otro lado        │                       │
   │                              │                        │
   │                              ▼                        │
   ├── /fullstack-ticket aio ◄────┘                        │
   │        0. situarse ── en rama protegida? ─► vuelve a start-development
   │        1. encuadrar                                   │
   │        2. reconocer                                   │
   │        3. FIJAR EL CONTRATO   ◄── punto de control    │
   │        4. ejecutar los dos lados                      │
   │        5. verificacion cruzada                        │
   │        6. cierre                                      │
   │                              │                        │
   │                              ▼                        │
   │                        DESARROLLO                     │
   │                              │                        │
   ├── /finish-development ◄──────┘                        │
   │        limpiar, verificar que compila y arranca,      │
   │        revisar que se sube, commitear, integrar       │
   │        la base, manual si cambio la interfaz, push    │
   │                         /        \                    │
   │                 git push          git pull            │
   │                    │                  │               │
   │       [hook docs-on-push]   [hook claude-upstream]    │
   │                    │                  │               │
   │        ┌───────────┴──────┐           ▼               │
   │        ▼                  ▼      /sync-brain          │
   │  /update-tech-docs  /update-manual    │               │
   │   docs/ del back     manual web       ▼               │
   │                                  absorbe al cerebro   │
   │                                                       │
   └── /development:gen-changes-controls  (cuando la pidas)┘
```

---

## Que pasa exactamente al escribir `/start-development`

1. **Lee lo que ya dijiste.** Si escribiste `/start-development aio feature desa 10842 Descripcion`,
   reconoce los cinco datos en cualquier orden y no pregunta nada.
2. **Pregunta lo que falte.** Proyecto siempre primero, y **nunca deducido** del directorio.
3. **Delega a `branch-starter`** (Sonnet) actualizar ramas y crear la rama, si no falta ningun dato.
4. **Te pide el contexto**: enunciado, recurso nuevo o ajuste, modulo de referencia.
5. **Se detiene y enruta segun el lado que declaraste:** los dos o "no lo se" -> propone
   `fullstack-ticket`; un solo lado -> desarrollo normal en ese repo. **Propone; no arranca solo.**
6. **Y segun el modo:** en `practica`, encadena `development:develop-ticket` en modo guiado, que conduce el desarrollo
   entero —clase primero, luego tu tecleas y yo guio y reviso—. En `entrega`, todo sigue como
   siempre.

Lo que **no** hace: no commitea, no empuja, no resuelve divergencias, no borra ramas.

---

## Cuando interviene cada skill

| Momento | Skill | Como llega |
|---|---|---|
| Antes de escribir codigo | `start-development` | La pides tu |
| Hay que ubicarse en un modulo | `development:explore-module` | Se consulta al empezar; se actualiza al cerrar |
| El modulo del ticket no esta mapeado | `development:explore-module` | La propone `start-development`, o la pides |
| El ticket se hace como ejercicio (clase + desarrollo tuyo) | `development:develop-ticket`, modo guiado | Encadenada si elegiste modo practica |
| El ticket cruza front y back | `fullstack-ticket` | Encadenada, o la pides |
| A mitad del desarrollo aparece el otro lado | `fullstack-ticket` | Reclasificacion: se avisa, se crea la rama que falta y se entra por la Fase 3 |
| Cambio una regla de negocio del back | `update-tech-docs` | Hook del push, o la pides |
| Cambio algo que el usuario ve | `manuals:update-manual` | Hook del push, o al cerrar `fullstack-ticket` |
| Un pull trajo cambios en `.claude/` | `sync-brain` | Hook del pull |
| Un `fetch` de main-brain trajo cambios en sus plugins | `sync-brain` | Hook del fetch, o la pides |
| Algo del cerebro debe compartirse con el equipo | `contribute-main-brain` | La pides tu |
| Se cierra una sincronizacion o se va a commitear el cerebro | `brain-doctor` | Solo, desde `settle.mjs`; o la pides |
| El codigo ya funciona y toca subirlo | `finish-development` | La pides tu. Es la pareja de `start-development` |
| Antes del commit de cierre | `development:peer-review` (modo propio) | Siempre, desde la Fase 1b de `finish-development` |
| Hay que revisar el desarrollo de un companero | `development:peer-review` | La pides tu, con el numero del ticket |
| Hay que entregar el control de cambios | `development:gen-changes-controls` | Solo manual |
| Hay que entregar el set de pruebas | `gen-test-set` | Solo manual. Lee la cola de `brain/testing/pending.md` |
| Se cierra el sprint | `development:gen-sprint-summary` | Solo manual |

---

## Lo que ningun automatismo hace por ti

- **Redactar la documentacion.** Los hooks avisan; escribir exige entender *por que* cambio algo,
  y eso muchas veces solo lo sabes tu.
- **Generar el manual en un push.** Necesita Chrome, dev server, backend con datos y **revisar las
  capturas**. Tarda de 2 a 4 minutos y una corrida puede salir con el mapa a medio dimensionar.
- **Absorber cambios del equipo.** `sync-brain` clasifica y recomienda; aprobar es tuyo.
- **Abrir el merge request en main-brain.** `contribute-main-brain` deja la rama subida y el texto; el MR lo abres tu y lo mergea un Maintainer.
- **Commitear.** Ninguna skill commitea en un repo de trabajo sin que lo pidas.
- **Aprender por ti.** En modo practica hay clase antes del codigo, pero el codigo lo escribes tu:
  la skill da pistas graduadas y revisa, y no teclea. Salirse del modo lo decides tu, en cualquier
  momento.
