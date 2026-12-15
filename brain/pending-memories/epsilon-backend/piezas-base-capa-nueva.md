---
name: piezas-base-capa-nueva
description: BaseService traduce filtros JSON a un where de Sequelize, BaseController trae apiResponseWarning y ya registra los errores en base
metadata:
  type: project
---

- `src/App/Services/Common/Base/BaseService.js`: `getSequelizeFilters(filters, model)` arma el `where` a partir de los filtros que manda el front; ignora las claves que no son columnas del modelo (`columnExists`), los `STRING` van con `iLike '%valor%'` y el resto por igualdad. Ejemplo: `src/App/Services/Modules/Suministros/TipoProductividad/ServicioTipoProductividad.js` (`extends BaseService`). No hay repositorio base: el servicio consulta el modelo directo.
- `src/App/Controllers/Common/Base/BaseController.js`: además de `executeWithHandling` y `apiResponseSuccess`, tiene `apiResponseWarning(message)` para un rechazo de negocio con HTTP 200. `executeWithHandling` ya llama a `insertLogError` (que usa `src/Utilidades/insertLog.js`) antes de responder el error.

**Why:** son las piezas que la capa nueva ya resuelve y que se terminan reescribiendo en cada servicio o controlador.

**How to apply:** un servicio nuevo con listado filtrable extiende `BaseService` y usa `getSequelizeFilters`; un controlador nuevo responde advertencias con `this.apiResponseWarning` y no llama a `InsertLogError` a mano.
