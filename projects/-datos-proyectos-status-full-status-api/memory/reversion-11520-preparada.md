---
name: reversion-11520-preparada
description: La reversión del 11520 quedó preparada y no aplicada (2026-12-29); se conserva sin commit en copias aparte
metadata:
  type: project
---

Fabian decidió el 2026-12-29 no revertir el 11520 en prod, pero conservar el trabajo. Está en las copias aparte `/datos/proyectos/status-full/status-api-reversion-11520` (44 archivos) y `/datos/proyectos/status-full/status-frontend-reversion-11520` (16 archivos), rama `hotfix/11520-fabian-originProd-ReversionVariablesTecnicas`, sin commit y sin upstream. Partió de `origin/prod` `999f234` (API) y `dda1ccd` (front).

Incluye, además del revert de Var. Técnicas APS: el endpoint `GET api/plantillas-cargue/show/variables-tecnicas-aps` conservado con la plantilla del monolito (18 columnas, Latin-1) y las correcciones de Guardar (`$request->merge`) y Editar (`revision` nulo) de Var. Comerciales, con sus pruebas. La suite completa dio 904 pasan y 2 fallas heredadas de `MenusSeederTest`.

**Why:** el 11520 llegó a prod por error y se preparó la reversión, pero se resolvió dejarlo en prod. Las correcciones de Comerciales siguen siendo válidas para llevarlas por otro ticket.

**How to apply:** no se borra ni se sube a ningún ambiente sin que Fabian lo pida. Si se retoma, primero comparar contra el `origin/prod` de ese momento. Relacionado: [[status-bases-en-es-co]].
