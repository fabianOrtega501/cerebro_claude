---
name: pruebas-crean-sus-propios-datos
description: Una prueba no depende de datos que la base de pruebas no trae; crea los suyos con los traits de tests/Support o se salta con markTestSkipped
metadata:
  type: feedback
---

Nada de tomar «el primer formulario» o una tabla `dfr*` que solo existe si alguien creó el formulario. Para crear datos están los traits de `tests/Support/`: `GestorTransaccional/CreaTransaccionDePrueba.php` (`crearTransaccionDePrueba`, `crearApsDePrueba`), `GestionTramites/CreaTramitesDePrueba.php` y `GestorMaestros/CreaFormulariosDePrueba.php`. Si el dato no se puede crear, `markTestSkipped` con el motivo (ya se usa en esos soportes).

El payload de una prueba de endpoint se copia de lo que envía el front, no se inventa.

**Why:** una prueba que pasa en la base de un desarrollador falla en una base recién migrada y sembrada (señalado por Sergio en el 11520).

**How to apply:** antes de dar una prueba por buena, correrla contra una base recién migrada y sembrada (`status_testing`); si depende de un dato que no sembró ella, crearlo o saltarla.
