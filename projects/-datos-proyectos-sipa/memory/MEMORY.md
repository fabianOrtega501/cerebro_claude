- [No trabajar en el monolito](no-trabajar-en-el-monolito.md) — backend de SIPA/Status solo en status-api; el monolito solo si Fabian lo pide.

## Del equipo (enlaces al repo)

- [componentes-estandar](componentes-estandar.md) — sipa ya tiene tabla, modal, botones, card con pestañas, firma, selector de APS y gráficos reutilizables en src/components y src/@core/components
- [documentacion-tecnica-en-manual-tecnico](documentacion-tecnica-en-manual-tecnico.md) — La documentación técnica de SIPA no está en este repo sino en el repo manual-tecnico, carpeta docs/Sipa/
- [estilo-del-codigo-nuevo](estilo-del-codigo-nuevo.md) — El código nuevo de sipa sigue airbnb más las reglas de .eslintrc.js (sin punto y coma, comillas simples, 2 espacios); en archivos existentes se respeta lo que ya traen
- [lint-roto-verificar-solo-la-rama](lint-roto-verificar-solo-la-rama.md) — En sipa `npm run lint` corrige archivos por defecto y todo `eslint` falla por la config "prettier" que no está instalada; se verifica solo lo de la rama con una copia de la config
- [servicios-api-y-avisos](servicios-api-y-avisos.md) — En sipa las llamadas van por axiosIns dentro de un servicio por recurso que hace console.error y relanza, y los avisos al usuario salen de fnNotificar
- [sesion-cifrada-y-permisos](sesion-cifrada-y-permisos.md) — El usuario, la empresa y el menú IMEC de sipa se leen del localStorage cifrado con leerCifrado; los permisos IMEC por ruta los da DatosSesion y la botonera Botones
- [utilidades-formato-y-validacion](utilidades-formato-y-validacion.md) — Fechas, números, porcentajes, base64 y reglas de vee-validate de sipa ya tienen helper en src/@core/utils y src/composables/useFunction.js; exportar a Excel no
