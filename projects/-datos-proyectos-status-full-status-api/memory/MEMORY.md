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

## Del equipo (enlaces al repo)

- [errores-y-excepciones-del-back](errores-y-excepciones-del-back.md) — Para traducir y registrar errores ya existen Controller::verificarExcepciones, CustomException, ErrorService::logError y ManejoErrores::capturarError
- [form-request-sobre-common-form-request](form-request-sobre-common-form-request.md) — Los Form Requests extienden CommonFormRequest, sobrescriben su failedValidation (responde HTTP 200) con ApiResponse::warning y llevan un mensaje por regla
- [inventario-datos-y-usuario](inventario-datos-y-usuario.md) — Piezas ya hechas para parámetros, periodos y tasas, empresas del usuario, superusuario, auditoría en migraciones y filtro de transacciones bloqueadas
- [inventario-exportes-y-documentos](inventario-exportes-y-documentos.md) — Excel, PDF, Word y archivos a binario o base64 ya tienen pieza: CustomExport/EstilosExcel, ActaService, DocumentosDeReversionService y FileBinaryService
- [pint-con-test-por-sail](pint-con-test-por-sail.md) — Pint se corre solo con --test, por Sail y sobre los archivos PHP de la rama; nada en el repo lo hace cumplir
- [pruebas-crean-sus-propios-datos](pruebas-crean-sus-propios-datos.md) — Una prueba no depende de datos que la base de pruebas no trae; crea los suyos con los traits de tests/Support o se salta con markTestSkipped
- [servicio-lee-por-la-conexion-del-modelo](servicio-lee-por-la-conexion-del-modelo.md) — Un servicio no usa DB::table ni DB::select ni el literal de la conexión; consulta por el modelo y por una sola conexión, y su prueba inserta por esa misma
- [status-bases-en-es-co](status-bases-en-es-co.md) — Las bases de Status deben estar en lc_numeric es_CO.UTF-8; en en_US fallan resúmenes y el dashboard y Epsilon calculan mal
