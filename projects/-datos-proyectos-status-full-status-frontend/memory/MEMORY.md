# Memory Index

## Del equipo (enlaces al repo)

- [http-por-apiclient-y-servicios](http-por-apiclient-y-servicios.md) — Toda llamada HTTP va por un servicio que usa apiClient de @/axios y devuelve respuesta.data; la vista no vuelve a leer .data
- [lint-no-se-hace-cumplir](lint-no-se-hace-cumplir.md) — Nada en el repo corre ESLint (ni CI, ni hooks de git, ni lintOnSave); revisarlo es tarea de quien desarrolla, sin instalar ni configurar nada
- [lo-que-no-se-copia-de-aio](lo-que-no-se-copia-de-aio.md) — AIO es la referencia del estándar, pero no se copian su split('/api') para armar URLs ni su cifrado en el navegador
- [piezas-estandar-anteriores](piezas-estandar-anteriores.md) — Selectores de empresa y de periodo, moneda, exportar e importar Excel ya existen en views/GestorInformacion/Estandar y components/excel
- [sin-i18n-acl-ni-mixins](sin-i18n-acl-ni-mixins.md) — vue-i18n y vue-acl están en package.json pero no se usan; no hay mixins ni carpetas utils/, http/ o acl/; los permisos salen de DatosSesion (IMEC)
