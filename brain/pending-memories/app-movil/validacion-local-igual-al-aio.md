---
name: validacion-local-igual-al-aio
description: Los máximos y formatos del Form Request del endpoint de aio-backend se copian a la validación local y al campo (:max)
metadata:
  type: feedback
---

Lo capturado sin conexión se valida en el celular; si el celular acepta algo que el Form Request del
endpoint de `aio-backend` rechaza, el AIO rechaza la parte entera al enviar, después de capturada.

**Why:** revisión de pares del MR 734 (ticket 12060).

**How to apply:** al armar un formulario que termina en un endpoint, abrir su Form Request en
`aio-backend` y replicar longitudes, máximos y formatos en la validación local y en el atributo del
campo (`:max`).
