---
name: revision-de-pares-propia
description: "Antes de proponer el commit en AMI (app-movil), revisar el diff como lo haría el revisor de pares, con la lista de lo que ya devolvió un MR"
metadata:
  type: feedback
---

Antes de proponer el commit de un desarrollo en AMI se revisa el diff completo con esta lista. Cada
punto salió de un comentario real; el detalle y el porqué están en las memorias de app-movil
(`.claude/memory/`; mientras no entren, en `brain/pending-memories/app-movil/`), y lo mecánico lo
niega `standards-guard` con el `.claude/standards.json` de app-movil.

Del MR 734 (ticket 12060, Steveen, 2026-12-10):

1. **Datos locales por usuario.** Lo importado lleva `user_id` en la llave y se borra por empresa y
   usuario; prueba con dos usuarios en la misma base (sql.js) que se vea fallar sin el arreglo.
2. **Sin promesas sueltas.** Toda llamada async se espera o lleva `.catch(storeLocalError)`; las
   acciones del técnico pasan por `runOnce`, incluidas las de borrar.
3. **«Hoy» de la empresa**, no del celular, igual en todas las pantallas del módulo.
4. **Mismos límites que el AIO** en la validación local y en el campo.
5. **Reutilizar** `localDatetime`/`datetimeMs`; no crear métodos que solo delegan.
6. **i18n**: números como parámetro; armar con claves existentes antes de crear una.
7. **Vista delgada**: lógica de negocio en un composable del módulo.
8. **Estructura de pantalla**: `MainLayout` + `FormCard`, detalle en `ModalComponent`, sin rutas
   `/:id`, sin `IonModal` directo, componentes de Ionic en PascalCase y sin `<button>` nativo.
9. **Interfaces en `src/interfaces/`**, una por archivo `I<Algo>.ts`.
10. **Menús en `MenuSeeder`**, sin `position`; nunca en una migración.
11. **Migraciones nuevas al final** de `NewMigrations.ts`.
12. **La descripción del MR** nombra los MR de aio-backend y aio-app de los que depende y el orden de
    mezcla.

Del MR 758 (ticket 12060, Sergio Cifuentes, 2026-12-29):

13. **Un aviso por causa.** Si un botón se oculta por varias razones, el texto que lo explica se elige
    por causa, con una prueba por cada una ([[un-aviso-por-cada-causa]]).
14. **`runOnce` también en las páginas**, para los botones de las tarjetas, no solo en los modales.
15. **Nada de copiar el marco de otra tarjeta** ni colores fijos: componente común y el naranja del
    módulo en variable ([[marco-comun-entre-tarjetas]]).

**Why:** Fabian pidió el 2026-12-11 alimentar las reglas de AMI con los 14 comentarios del MR 734,
para que no vuelvan en el siguiente MR ([[comentarios-mr-alimentan-reglas]]).

**How to apply:** en la revisión del cierre de `develop-ticket` (pares en modo propio) sobre un repo de
AMI, se recorre la lista punto por punto; cada comentario nuevo de un MR de AMI agrega un punto aquí.
