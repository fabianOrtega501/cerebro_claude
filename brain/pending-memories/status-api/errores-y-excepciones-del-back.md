---
name: errores-y-excepciones-del-back
description: Para traducir y registrar errores ya existen Controller::verificarExcepciones, CustomException, ErrorService::logError y ManejoErrores::capturarError
metadata:
  type: feedback
---

Piezas que ya resuelven el manejo de errores:

- Traducir una excepción o un código de Postgres y registrarla: `Controller::verificarExcepciones()` (`app/Http/Controllers/Controller.php`).
- Excepción de negocio: `CustomException` (`app/Exceptions/CustomException.php`); subclase de ejemplo: `app/Exceptions/Status/GestorTransaccional/CargueDeArchivoException.php`.
- Registrar un error en base y en el log: `ErrorService::logError()` (`app/Services/Common/Base/ErrorService.php`) o el trait `ManejoErrores::capturarError()` (`app/Traits/Common/ManejoErrores.php`).

**Why:** ya existen y las usa el código actual; reescribirlas duplica el manejo de errores.

**How to apply:** antes de escribir un manejo de errores nuevo, usar estas piezas; una excepción de negocio nueva extiende `CustomException` en la carpeta de su módulo.
