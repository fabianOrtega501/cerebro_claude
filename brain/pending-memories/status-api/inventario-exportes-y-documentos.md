---
name: inventario-exportes-y-documentos
description: Excel, PDF, Word y archivos a binario o base64 ya tienen pieza: CustomExport/EstilosExcel, ActaService, DocumentosDeReversionService y FileBinaryService
metadata:
  type: project
---

- Excel: `CustomExport` y `EstilosExcel` (`app/Exports/Utilities/`); formatos numéricos en `app/Const/NumberFormat.php`.
- PDF con dompdf: el patrón `Pdf::loadView` de `app/Services/Sipa/Acta/ActaService.php`.
- Word desde plantilla (`TemplateProcessor` de PhpWord): `app/Services/Status/GestorTransaccional/Reversion/DocumentosDeReversionService.php`.
- Archivo a binario y binario a base64: `FileBinaryService::archivoABinario()` y `binarioABase64()` (`app/Services/Common/Base/FileBinaryService.php`).
- Exportación en segundo plano y correo: ya documentados en `docs/modules/Configuracion/Buzon/README.md` y `docs/modules/Configuracion/Correo/README.md`.

**Why:** ya existen; una exportación escrita desde cero duplica lo que estas piezas resuelven.

**How to apply:** una exportación o un documento nuevo parte de la pieza de esta lista y de su ejemplo.
