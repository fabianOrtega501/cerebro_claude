---
name: grep-es-ugrep
description: "En esta maquina grep es ugrep; un patron que empieza con - se lee como opcion y, en una tuberia, corta el comando anterior sin aviso"
metadata:
  node_type: memory
  type: project
  originSessionId: 0688bcdd-7dc8-424b-ad53-fdf5537e8399
  modified: 2026-11-25T21:08:05.641Z
---

En esta maquina `grep` es **ugrep**. Un patron que empieza con `-` (por ejemplo `grep -E "->|error"`)
se interpreta como opcion: ugrep sale con «invalid option» y cierra la tuberia, y el comando de la
izquierda puede quedar a medias sin que se note. Paso el 2026-11-25 en el cierre del 11787: el
`git push -u origin <rama> | grep -E "->|..."` subio los commits pero no registro el upstream, y la
salida no mostraba ningun error del push.

**Why:** el fallo no lo reporta el comando que importa (el push), sino el filtro; parece que todo
salio bien o que nada se hizo, y hay que verificar a mano.

**How to apply:**
- No filtrar con `grep` la salida de un comando que escribe (push, commit, migraciones). Se corre sin
  tuberia y se lee completa, o se recorta con `tail`.
- Si el patron empieza con `-`, pasarlo con `-e` (`grep -E -e "->|error"`) o reordenarlo.
- Despues de un push, confirmar con `git status -sb` que la rama sigue a `origin/<rama>`.
