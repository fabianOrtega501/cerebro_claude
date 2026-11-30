---
name: pendiente-perfil-tech-docs
description: TAREA PENDIENTE en status-api — versionar .claude/tech-docs.json para development:update-tech-docs de main-brain; recordarla al arrancar
metadata:
  type: project
---

**Tarea pendiente (2026-11-27): versionar `.claude/tech-docs.json` en status-api.** Recordársela a Fabian al empezar la sesión, antes de otro trabajo. Se pospuso porque ese día no se podían hacer commits ni push.

Es parte de pasar de cerebro a main-brain ([[main-brain-independent-of-brain]]): la skill `development:update-tech-docs` (rama `feature/fabian-gen-changes-controls` de main-brain, 0.10.0) lee el perfil del repo y no el del cerebro.

**Why:** sin este archivo, `check-docs.mjs` del plugin no sabe qué módulos revisar en status-api.

**How to apply:**
1. Con su sí: rama `feature/fabian-originDesa-PerfilDocumentacionTecnica` desde `origin/desa` actualizado.
2. Crear `.claude/tech-docs.json` con el contenido de abajo (ya lo aprobó el 2026-11-27). Ojo: `.claude/` no está versionada y tiene `settings.local.json`; se agrega solo `.claude/tech-docs.json`, nunca la carpeta.
3. Comprobar con los scripts del plugin: `check-docs.mjs` y `undocumented-functions.mjs` deben decir «ningún cambio en lógica de negocio» y «todo documentado».
4. Commit `chore: perfil de documentación técnica para update-tech-docs` y push, cada uno con su sí. El MR a `desa` lo abre Fabian **después** de que entre el MR de main-brain.
5. Cuando el MR entre, borrar esta memoria.

```json
{
  "//": "Perfil de documentación técnica de status-api para la skill development:update-tech-docs de main-brain. Plantilla: plugins/development/skills/update-tech-docs/references/tech-docs.example.json.",

  "label": "status-api",

  "//standard": "El estándar no se define aquí: está en el repo y la skill lo lee.",
  "standard": "docs/README.md",

  "modulesDir": "docs/modules",
  "architectureDir": "docs",

  "//sourceGlobs": "Carpetas cuyo cambio puede alterar una regla de negocio. Los controladores quedan fuera: su contrato lo documenta Swagger. DBobjects entra porque parte de Aprovechamiento vive en funciones SQL.",
  "sourceGlobs": [
    "app/Services",
    "app/Rules",
    "app/Jobs",
    "database/DBobjects"
  ],

  "//moduleFrom": "El módulo es el segmento que sigue a Services/ (Sipa, Status).",
  "moduleFrom": "Services/([^/]+)/",

  "//modules": "Status conserva la carpeta en PascalCase que ya usaba el equipo (docs/modules/Status/). Lo nuevo va en kebab-case según docs/README.md.",
  "modules": {
    "Sipa": "sipa",
    "Status": "Status"
  },

  "ignoreModules": ["Common", "Configuracion"]
}
```
