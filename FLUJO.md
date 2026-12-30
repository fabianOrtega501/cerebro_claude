# Flujo del cerebro — mapa mental

> Complementa el [README](README.md). Aqui esta **como se encadenan** las piezas; alla, que es
> cada una.

## La respuesta corta

**Las skills no se llaman solas.** Lo que existe es:

| Mecanismo | Quien decide | Ejemplo |
|---|---|---|
| **Automatico** | El programa | Un hook salta con `git pull` o `git push`, sin que nadie lo pida |
| **Bloqueante** | El programa | `development:i18n-order-guard` **deniega** la edicion de un locale que rompe la regla, antes de que se escriba |
| **Encadenado** | Claude, leyendo el `SKILL.md` | `development:develop-ticket` llega al cierre y corre `development:impact-test` |
| **Delegado** | Claude, dentro de una skill | Los pasos mecanicos se van a un subagente en Sonnet (`development:branch-starter`, `development:build-runner`) |
| **Manual** | Tu | `/development:gen-changes-controls` solo corre si lo pides |

Un encadenamiento **no es automatico**: se propone y tu puedes decir que no. La unica pieza que
actua sin preguntar es el hook, y ninguno escribe nada por su cuenta: avisan, y
`development:i18n-order-guard` deniega la edicion que incumple la regla de los locales —tampoco la corrige, la
devuelve para que se haga bien—.

---

## El recorrido de un ticket

```mermaid
flowchart TD
    U(["Tu"]) -->|"/sync-brain"| SB["<b>sync-brain</b><br/>main-brain al dia"]
    SB --> DT["<b>development:develop-ticket</b><br/>Fase 0: HU, modo, mapa del modulo"]
    DT --> PL["Fase 1: plan<br/><i>espera tu si</i>"]
    PL ==>|"entrega"| IA["Fase 2A: rama y codigo<br/><i>uno o varios repos, contrato antes</i>"]
    PL ==>|"practica"| IB["Fase 2B: modo guiado<br/><i>tu escribes, yo guio</i>"]
    IA --> RV["Fase 3: revision y verificacion<br/>peer-review propio, Sonar, impact-test"]
    IB --> RV
    RV --> DOC["Fase 4: docs tecnicas y manual"]
    DOC --> CM[["Fase 5: commit, merge de la base y push<br/><i>cada uno con tu si</i>"]]
    CM --> CC["control de cambios"]
    CM -.->|"«Ticket en desa»"| QA["Fase 6: set de pruebas y comentarios para QA<br/><i>lee pendiente-desa.md del ticket</i>"]
```

Lo que manda encima del plugin, en `CLAUDE.md`: las pruebas en pantalla y el informe antes del
cierre, las reglas propias en la revision, el `--fix` que pide `i18n-merge-tail-notice` despues de cada merge y que el ambiente
lo activa Fabian.

---

## Cuando interviene cada skill

| Momento | Skill | Como llega |
|---|---|---|
| Antes de arrancar un ticket | `sync-brain` sobre main-brain | La pides tu; lo pide `CLAUDE.md` |
| Desarrollar un ticket, de la HU al push | `development:develop-ticket` | La pides tu |
| Hay que ubicarse en un modulo | `development:explore-module` | La consulta `develop-ticket` al empezar; ofrece actualizarla al cerrar |
| El ticket se hace como ejercicio | `development:develop-ticket`, modo guiado, con `development:practice` | Eliges el modo al empezar |
| A mitad del desarrollo aparece el otro lado | `development:develop-ticket` | Se avisa, se crea la rama que falta y se fija el contrato |
| Cambio una regla de negocio del back | `development:update-tech-docs` | En el cierre, o el hook del push |
| Cambio algo que el usuario ve | `manuals:update-manual` | En el cierre, o el hook del push |
| Un pull trajo cambios en `.claude/` | `sync-brain` | Hook del pull |
| Un `fetch` de main-brain trajo cambios en sus plugins | `sync-brain` | Hook del fetch, o la pides |
| Algo del cerebro debe compartirse con el equipo | `contribute-main-brain` | La pides tu |
| Se cierra una sincronizacion o se va a commitear el cerebro | `brain-doctor` | Solo, desde `settle.mjs`; o la pides |
| Hay que revisar el desarrollo de un companero | `development:peer-review` | La pides tu, con el numero del ticket |
| Hay que entregar el control de cambios | `development:gen-changes-controls` | Al final del cierre, o a mano |
| Hay que entregar el set de pruebas | `development:gen-test-set` | Con «Ticket en desa», o a mano |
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
