---
name: mr-con-dependencias-del-aio
description: El MR de AMI que consume endpoints nuevos del AIO dice qué MR de aio-backend y aio-app dependen y en qué orden se mezclan
metadata:
  type: feedback
---

Cuando la app consume endpoints que llegan en el mismo ticket por `aio-backend` (y a veces `aio-app`),
la descripción del MR de AMI enumera esos MR y el orden de mezcla.

**Why:** revisión de pares del MR 734 (ticket 12060): la descripción no decía de qué MR del AIO dependía
ni en qué orden mezclarlos.

**How to apply:** al redactar el MR, agregar una sección de dependencias con el enlace a cada MR del
AIO y el orden en que se mezclan.
