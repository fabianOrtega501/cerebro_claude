---
name: modulo-referencia-tipo-productividad
description: TipoProductividad es el modulo de referencia de la capa nueva del backend, con archivo en cada una de las capas
metadata:
  type: project
---

Para un recurso nuevo se copia TipoProductividad, que tiene todas las capas:

- `src/routes/api/Modules/Suministros/tipos-productividad/v0.js`
- `src/App/Controllers/Modules/Suministros/TipoProductividad/ControladorTipoProductividad.js`
- `src/App/Services/Modules/Suministros/TipoProductividad/ServicioTipoProductividad.js` (extiende `BaseService`)
- `src/App/Requests/Modules/Suministros/TipoProductividad/ReglasTipoProductividad.js`
- `src/App/Rules/Modules/Suministros/TipoProductividad/` (`ReglaFactorProductividad.js`, `ReglaInicioVigencia.js`)
- `src/App/Models/Modules/Suministros/TipoProductividad/TipoProductividad.js`

**Why:** el front ya declara `tipos-productividad` como su módulo de referencia; en el backend el `CLAUDE.md` da la estructura de carpetas pero no un ejemplo completo.

**How to apply:** al crear una entidad nueva en `src/App` + `src/routes`, abrir estos archivos y seguir su forma, con la nomenclatura que ya use el área.
