# Supervisión > Cumplimiento de Ruta

Capturas de la pantalla en línea del cumplimiento de recorrido de los despachos del día (Mantis 11772),
para `docs/AMI/Supervision/CumplimientoDeRuta.md` del manual.

| Captura | Qué muestra |
|---|---|
| `filtros.png` | La pantalla vacía al entrar: centro y turno obligatorios, búsqueda y Recargar, numerados 1-4 |
| `lista.png` | La pantalla con centro y turno elegidos y la primera tarjeta |
| `tarjeta.png` | Recorte de una tarjeta de despacho |
| `tripulacion.png` | Tarjeta con la tripulación desplegada («Ver n más») |
| `detalle.png` | El detalle con el mapa |
| `ubicacion.png` | El botón «Mi ubicación» encendido, con el punto del supervisor (ubicación simulada en Chapinero) |
| `viajes.png` | Un viaje resaltado y su leyenda |
| `completa.png` | El mapa en pantalla completa |

```bash
node <runner> run adapter/api.mjs token
node <runner> run flows/supervision/route-compliance/capture.mjs --salida <carpeta> --token "<token>"
node <runner> copy --origen <carpeta> --vista route-compliance
```

- `--centro` y `--turno` (por omisión «BOG2- PA2» y «Turno 1») son los filtros que el flujo elige antes de
  capturar la lista: sin ellos la pantalla queda vacía.
- `--viewport 800x1280` (o `1280x800`) y `--tema light` sirven para **revisar el diseño en tablet y en tema
  claro**; las capturas del manual van con el tamaño y el tema por omisión (teléfono, oscuro).

## Datos que necesita

No importa nada: consulta el backend en el momento. El backend local tiene que tener:

- La opción `/supervision/route-compliance` con permiso para el rol del usuario de pruebas (la carga
  `MenusSeeder` desde `menus/mobile.json`).
- **Despachos de hoy** (o de la noche anterior) del centro y el turno elegidos, con cumplimiento
  calculado (`dispatch_route_coverages`), al menos uno con varios viajes o un viaje y la segunda tarjeta
  con más de tres personas en la tripulación (para «Ver n más»).

Sin despachos de hoy la lista sale vacía: **no captures** y prepara los datos primero. Para la 11772 se
crearon copiando rutas y geometrías reales de desa y calculando el cumplimiento con
`CustomDispatchRouteCoverageService::calculate`.

## Trampas

- Va en modo oscuro: el flujo emula `prefers-color-scheme: dark`.
- El mapa tarda en pintar las teselas: el flujo espera unos segundos tras abrir el detalle y tras encender
  la ubicación (el mapa se vuelve a encuadrar).
- En navegador el aviso de permiso de ubicación sale unos segundos después de cargar: el flujo lo espera y
  lo acepta antes de capturar los filtros.
- Los datos de prueba son de un día fijo. Para capturar otro día hay que mover a ese día los despachos, sus
  movimientos **y las tramas GPS** (`gps.vehicle_locations` de los dispositivos de prueba) y recalcular el
  cumplimiento; si solo se mueven los despachos, el recorrido sale en 0 %.
