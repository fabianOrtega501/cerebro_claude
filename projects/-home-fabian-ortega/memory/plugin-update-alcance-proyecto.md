---
name: plugin-update-alcance-proyecto
description: "Un plugin instalado en alcance de proyecto se actualiza con `claude plugin update --scope project` desde la carpeta del repo, no con /plugin"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 27292b16-5b09-461e-a8e2-3cab9da96b94
  modified: 2026-12-18T17:58:11.428Z
---

Cuando Doctor avisa que un plugin de main-brain sigue viejo «instalado en el proyecto <repo>», se actualiza
desde la carpeta de ese repo:

`cd <repo> && claude plugin update core@main-brain --scope project && claude plugin update development@main-brain --scope project`

Despues se verifica en `~/.claude/plugins/installed_plugins.json` (entrada con `scope: project` y su
`projectPath`) o con Doctor.

**Why:** el 2026-12-18 le indique a Fabian usar `/plugin` y me corrigio: ese no es el comando de
actualizacion. El `claude plugin update` sin `--scope` solo actualiza el alcance de usuario.

**How to apply:** al cerrar una revision de main-brain con plugins que suben de version, dar este comando
por cada repo con alcance de proyecto (hoy status-api y aio-backend), u ofrecer correrlo.
