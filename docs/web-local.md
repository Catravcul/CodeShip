# La web en local

Ver el juego en el propio ordenador, sin esperar a que se publique la web de pruebas.

## Uso (Windows)

Doble clic en `web-local.cmd`. Baja lo último de `integracion`, instala las dependencias si han cambiado y abre
http://localhost:5173. Se cierra cerrando la ventana negra; para actualizar, se cierra y se vuelve a abrir.

Para ver una rama antes de fusionarla, en una terminal: `web-local.cmd claude/mi-rama` (en Mac o Linux,
`node scripts/web-local.mjs claude/mi-rama`).

## Qué hace falta

- Node 22.12 o posterior, o 24 (lo que piden Vite y Vitest), y Git.
- Una copia aparte de la carpeta donde trabajan los chats, sin rama:
  `git worktree add --detach ../CodeShip-local origin/integracion`.

El lanzador ([scripts/web-local.mjs](../scripts/web-local.mjs)) solo actualiza una copia sin rama y sin cambios. En
cualquier otra carpeta abre lo que haya, para no pisar el trabajo de nadie.
