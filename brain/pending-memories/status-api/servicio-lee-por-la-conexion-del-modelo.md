---
name: servicio-lee-por-la-conexion-del-modelo
description: Un servicio no usa DB::table ni DB::select ni el literal de la conexión; consulta por el modelo y por una sola conexión, y su prueba inserta por esa misma
metadata:
  type: feedback
---

La conexión sale del modelo: `Modelo::query()` o, para SQL crudo, `Modelo::query()->getConnection()->select(...)`. Ejemplo real: `app/Services/Status/GestorTransaccional/VariableTecnicaAps/FuentesVariablesTecnicasAps.php` usa `transacciones::query()->getConnection()->select($sql, $parametros)`. Un servicio lee todo por una sola conexión.

Complementa la regla de `CLAUDE.md` (sección 7: el nombre de la conexión se declara una vez, en el modelo). En `app/Services` todavía hay usos heredados de `DB::table` / `DB::select`: no se imitan.

**Why:** cada una de las cinco conexiones tiene su propia transacción de prueba; lo que una inserta sin confirmar, la otra no lo ve, y la prueba falla o pasa por casualidad (revisión de Sergio en el 11520).

**How to apply:** en código nuevo, nada de `DB::` en servicios; la prueba inserta sus datos por la misma conexión que lee el servicio.
