**TAREA PENDIENTE — recordarla al arrancar:** [pendiente-perfil-tech-docs](pendiente-perfil-tech-docs.md) — versionar `.claude/tech-docs.json` para `development:update-tech-docs` de main-brain (pospuesta el 2026-11-27)

- [No commitear sin autorización](no-commitear-sin-autorizacion.md) — mostrar archivos y diff, y esperar el sí antes de cada commit.
- [Swagger y estructura AIO en todo controlador tocado](swagger-en-controlador-tocado.md) — si lo tocamos, queda documentado y con la estructura de FormulariosTramitesController.
- [Los servicios del front espejan al back](servicios-front-espejan-al-back.md) — misma estructura de carpetas que app/Services, trasladando de a poco.
- [Selectores sin opciones en español](selectores-sin-opciones-en-espanol.md) — el mensaje ya sale traducido desde main.js, no hay que tocar cada vista.
- [Buscar consumidores de un endpoint](buscar-consumidores-de-un-endpoint.md) — en status-frontend y sipa, y por fragmento de ruta.
- [Monolito status sin desarrollo](monolito-status-sin-desarrollo.md) — desde el 2026-11-25 no se crean ramas ni se toca; solo referencia.
- [Mensaje de commit: qué y dónde](mensaje-de-commit-que-y-donde.md) — qué se hizo y en qué módulo, sin mencionar AIO.
- [Convenciones temporales del ticket 7433](convenciones-temporales-ticket-7433.md) — status al cerrar cada grupo y retoque visual de toda vista tocada; borrar al cerrar el ticket.
- [SIPA y status-api](sipa-roto-por-la-migracion.md) — SIPA desa ya trae el contrato de status-api (7433); el despliegue espera a producción con status-api. Inventario de ajustes.
- [Vigilar en cada prueba exhaustiva](vigilar-en-cada-prueba-exhaustiva.md) — el dueño de /carguepdf y los valores con que se llama GenerateSHP.
- [SQL crudo en GestorTransaccional](sql-crudo-en-gestor-transaccional.md) — mapa de los 40 puntos: 11 cerrados, 29 sin riesgo externo.
- [Reglas al escribir un Form Request](reglas-al-escribir-un-form-request.md) — las saca la tabla, no el controlador viejo; y boolean rompe lo que llega por FormData.
- [Reemplazo masivo de un patrón](reemplazo-masivo-de-un-patron.md) — rompe lo que no debía tocar; revisar sitio por sitio después.
- [Pruebas con datos que el front no envía](pruebas-con-datos-que-el-front-no-envia.md) — el payload se copia de la vista, no se inventa.
- [El storage:link falla en silencio](storage-link-falla-en-silencio.md) — si la ruta ya está ocupada no crea el enlace, y toda descarga pública da 404 sin un error en el log.
- [SIPA arma la URL de descarga](sipa-arma-la-url-de-descarga.md) — el enlace de la API es relativo al servidor, no al prefijo /api; recortar con replace es frágil.
- [Contexto del ticket 7433](contexto-del-ticket-7433.md) — no hay HU; se valida contra la separación del monolito, Laravel 13 y la estandarización tipo AIO.
- [Reversión del 11520 preparada](reversion-11520-preparada.md) — no se aplicó (2026-12-29); se conserva sin commit en las copias status-*-reversion-11520, sin subir a ningún ambiente
