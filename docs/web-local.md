# La web en local

Ver el juego en el propio ordenador, sin esperar a que se publique la web de pruebas.

## Uso (Windows)

Doble clic en `web-local.cmd`. Baja lo último de `integracion`, instala las dependencias si han cambiado y abre
http://localhost:5173. Se cierra cerrando la ventana negra; para actualizar, se cierra y se vuelve a abrir.

Para ver una rama antes de fusionarla, en una terminal: `web-local.cmd claude/mi-rama` (en Mac o Linux,
`node scripts/web-local.mjs claude/mi-rama`).

## Qué hace falta

- Node 22.12 o posterior, o 24 (lo que piden Vite y Vitest), y Git. En Windows, `winget install --id OpenJS.NodeJS.24 -e`
  (el paquete `OpenJS.NodeJS.LTS` ya instala Node 26).
- Una copia aparte de la carpeta donde trabajan los chats, sin rama:
  `git worktree add --detach ../CodeShip-local origin/integracion`.

El lanzador ([scripts/web-local.mjs](../scripts/web-local.mjs)) solo actualiza una copia sin rama y sin cambios ni commits por subir. En
cualquier otra carpeta abre lo que haya, para no pisar el trabajo de nadie. Tampoco pasa a una rama anterior al
lanzador (sin `web-local.cmd`): primero hay que traerle `integracion`.

## En el PC de Berón (2026-12-27)

Node 24.22.3 en el sistema, la copia en `Documents/GitHub/CodeShip-local` y el acceso directo «CodeShip en local» en el
Escritorio. Tarda unos 17 s en abrir (98 s la primera vez). Los chats que trabajan allí ya pueden correr en su worktree
`npm ci`, `npx tsc --noEmit` (28 s) y `npx vitest run <ruta>`; `CodeShip-local` es solo para ver el juego.
