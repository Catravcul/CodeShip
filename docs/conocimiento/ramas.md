# Ramas, worktrees y fusiones

~~### Las fusiones chocan sobre todo en `src/main.ts`~~ (2026-12-15: ya no; ahora chocan los docs de seguimiento, ver la
entrada siguiente. La regla del fichero de pegamento sigue valiendo.)

- **Síntoma:** casi cada `Merge integracion en <rama>` resuelve conflictos a mano en `main.ts`.
- **Medido:** 2026-11-13, sobre las 34 fusiones de la historia: en 22 las dos ramas habían tocado
  `src/main.ts` desde su base común; después `src/ui/style.css` (8), `chores/domain/chore.ts` (5),
  `README.md` (5), `ui/nav-map.ts` e `interior.ts` (4). Cálculo: `git merge-base` de los dos padres y
  ficheros cambiados en ambos lados.
- **Cómo se evita:** el cableado nuevo va en su propio fichero de pegamento (`src/<proceso>.ts`, como
  `subjugation-levels.ts` o `wrath-mode.ts`) y en `main.ts` queda una línea; la lógica entre procesos va
  en funciones puras con test (`frameClocks`). Fusionar `integracion` en la rama a menudo.
- **Dónde:** `src/main.ts`; [entrelazamiento.md](../qa/entrelazamiento.md).

### Las fusiones de ahora chocan en `CHANGELOG.md`, `docs/pendientes.md` y el plan, no en el código

- **Síntoma:** casi cada `Fusiona integracion en <rama>` resuelve a mano el CHANGELOG, la checklist y la fila del plan.
- **Medido:** 2026-12-15, con el mismo cálculo que la entrada anterior sobre las 27 fusiones de `origin/integracion` con
  base común en el clon (superficial: desde el 2026-12-14). Las 7 `Fusiona integracion…` tocaron en los dos lados
  `CHANGELOG.md` y `docs/pendientes.md`, 4 el plan (`docs/plan-2026-12-15.md`) y una sola algo de código
  (`src/aerial-sanctuary.ts`); `src/main.ts`, ninguna. De las 20 de PR, solo una tocó código en los dos lados.
- **Cómo se evita:** el CHANGELOG con `tools/fusionar-docs.py`; la checklist y el plan a mano (el script solo reconoce
  filas `| **Tnn** …` y desde `plan-2026-12-14.md` son `| Tnn | …`), ver [agentes.md](../agentes.md). Dos tareas que
  tocan `src/aerial-sanctuary.ts` no van a la vez.
- **Dónde:** `CHANGELOG.md`, `docs/pendientes.md`, `docs/plan-*.md`, `tools/fusionar-docs.py`.

### Un worktree comparte `node_modules` con un enlace, y git lo ignora

- **Medido:** 2026-11-13, `git check-ignore -v node_modules` en un worktree con
  `ln -s /home/user/codeship/node_modules node_modules`: lo ignora la línea `node_modules` (sin barra
  final) de `.gitignore`. Con `node_modules/` no ignoraría un enlace.
- **Cómo se evita:** no cambiar esa línea a `node_modules/`; no commitear el enlace. El repo vive ahora en
  `/home/user/CodeShip` (con mayúsculas): el enlace se hace con `"$PWD/node_modules"` desde la raíz, como en
  [agentes.md](../agentes.md), y no con una ruta escrita. Comprobado de nuevo el 2026-12-15: `.gitignore` sigue con
  `node_modules` sin barra.
- **Dónde:** `.gitignore`.

### Antes de fusionar, los casos de las áreas tocadas y los CV que las cruzan

- **Hipótesis:** los choques entre procesos aparecen al fusionar dos ramas que tocan el mismo estado
  compartido (por ejemplo, `viajes-retos` y `niveles-subyugacion` juntaron la cámara rápida con los
  paquetes de nivel y nadie vio B-01 hasta los CV).
- **Cómo se evita:** el paso «antes de fusionar» de [docs/qa/README.md](../qa/README.md).
- **Dónde:** `c93f1cd` (fusión de `viajes-retos`), B-01.

### Una prueba común de registros falla al fusionar lo nuevo de otra rama, y eso es lo que se quiere

- **Síntoma:** tras fusionar una rama que añade una especie, un sitio o un personaje, falla una prueba común que esa rama
  no tocó (`catalogos.test.ts`, `especies-en-escena.test.ts`, `guardias.test.ts`, `personajes.test.ts`).
- **Medido (código):** 2026-12-15, T135: `catalogos/data/en-escena.ts` lee los mismos registros que la escena
  (`ESPECIES_HADAL`, `sitiosFondo()`, los censos…), así que lo que añade otra rama en paralelo (J1, el fondo) aparece allí
  solo y pide su entrada en `catalogos.ts`, que esa rama no conocía.
- **Cómo se evita:** al fusionar, correr las pruebas comunes además de las de lo tocado y añadir la entrada que piden (una
  especie: su id en la lista de su área; un sitio del fondo: su fila en `FONDO_FUENTE`). Diseñar estas pruebas para que lo
  nuevo solo necesite una línea: la fuente y el enlace salen de sus datos (`fichas.ts`), y el documento se genera.
- **Dónde:** [design/catalogos.md](../design/catalogos.md), reglas.md §1.9.
