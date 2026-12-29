# Memory Index

**TAREA PENDIENTE — recordarla al arrancar:** [pendiente-perfil-tech-docs](pendiente-perfil-tech-docs.md) — `.claude/tech-docs.json` ya creado sin commit en la rama del 11687: incluirlo en su commit (2026-11-27)

## Del equipo (enlaces al repo)

- [Versión nueva requiere sembrarla en el backend](version-nueva-requiere-seeder-backend.md) — Code:0001 al ingresar = falta la versión en `mobile.app_versions`; correr `AppVersionSeeder`
- [acciones-del-tecnico-sin-promesas-sueltas](acciones-del-tecnico-sin-promesas-sueltas.md) — Ninguna promesa queda suelta: lo que corre por detrás lleva .catch(storeLocalError) y las acciones del técnico pasan por un runOnce de la vista
- [android-se-regenera-desde-la-raiz](android-se-regenera-desde-la-raiz.md) — android/ está en .gitignore y se regenera; las personalizaciones nativas se editan en las copias de la raíz, no dentro de android/
- [fechas-con-hora-de-la-empresa](fechas-con-hora-de-la-empresa.md) — «Hoy» de la empresa sale de companyDay() con serverOffsetMs(), y las conversiones de fecha usan localDatetime/datetimeMs; no se reescriben
- [formato-y-lint-sin-formateador](formato-y-lint-sin-formateador.md) — No hay Prettier, .editorconfig ni hooks de git y el CI no corre lint: el estilo se imita del archivo y el lint se corre solo sobre lo de la rama
- [inventario-piezas-reutilizables](inventario-piezas-reutilizables.md) — Qué pieza existente resuelve permisos, SQL paginado, lotes, importación, resultado del envío, campos, alertas, fotos y borradores
- [marco-comun-entre-tarjetas](marco-comun-entre-tarjetas.md) — Una tarjeta que se parece a otra no copia su marco ni sus colores fijos; reusa o extrae el componente común, con el color del módulo en una variable
- [mr-con-dependencias-del-aio](mr-con-dependencias-del-aio.md) — El MR de AMI que consume endpoints nuevos del AIO dice qué MR de aio-backend y aio-app dependen y en qué orden se mezclan
- [tablas-importadas-por-empresa-y-usuario](tablas-importadas-por-empresa-y-usuario.md) — Toda tabla local que se llena al importar lleva user_id en la llave y su borrado filtra por empresa y usuario; las migraciones nuevas van al final de NewMigrations.ts
- [un-aviso-por-cada-causa](un-aviso-por-cada-causa.md) — Si una condición que oculta o niega una acción tiene varias causas, el texto que ve el técnico se elige por causa, no por el booleano, y cada causa lleva su prueba
- [validacion-local-igual-al-aio](validacion-local-igual-al-aio.md) — Los máximos y formatos del Form Request del endpoint de aio-backend se copian a la validación local y al campo (:max)
- [vista-delgada-y-textos-con-parametros](vista-delgada-y-textos-con-parametros.md) — La lógica de negocio va en un composable del módulo, y los números de una constante entran al texto como parámetro de t()

## Propias

- [Regenerar android/ siempre](regenerar-android-siempre.md) — Antes de compilar el APK, borrar `android/` y regenerarla con `scripts/build-apk.sh`, sin preguntar
