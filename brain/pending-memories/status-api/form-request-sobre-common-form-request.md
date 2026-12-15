---
name: form-request-sobre-common-form-request
description: Los Form Requests extienden CommonFormRequest, sobrescriben su failedValidation (responde HTTP 200) con ApiResponse::warning y llevan un mensaje por regla
metadata:
  type: feedback
---

`CommonFormRequest` (`app/Http/Requests/Common/CommonFormRequest.php`) trae `mergeRules`, `validateString`, `validarDecimal` y `validarArchivo`. Su `failedValidation` responde con `response()->json(['code' => 500, 'success' => false, ...])`, es decir HTTP 200. Los requests nuevos la sobrescriben con `ApiResponse::warning(...)`, como `app/Http/Requests/Sipa/Aprovechamiento/ArchivoSui/PlanCargueSuiRequest.php`.

Otras piezas: `ForeignKeyExists` (`app/Rules/Common/ForeignKeyExists.php`) para una llave foránea en un esquema.

Con FormData, un booleano llega como "true"/"false" y un archivo vacío como cadena: se normaliza en `prepareForValidation`, como `app/Http/Requests/Status/GestionTramites/CrearSeguimientoRequest.php`. Las reglas se sacan de la tabla, no del controlador viejo.

**Why:** un error de validación con HTTP 200 se cuela como éxito en el front. Un request con `messages()` y una regla sin su mensaje quedó señalado en la revisión de Sergio del 11520.

**How to apply:** request nuevo = extiende `CommonFormRequest`, sobrescribe `failedValidation` con `ApiResponse::warning`, y cada regla lleva su mensaje en español en `messages()`.
