# Reglas comunes de los agentes (subagentes en paralelo)

Lo que la sesión principal pasa a cada agente que lanza (además de su fila del plan). El porqué y el relevo, en
[relevo.md](relevo.md) § «Varios agentes a la vez»; dónde chocan las ramas, en [conocimiento/ramas.md](conocimiento/ramas.md).

## Hilos del proyecto o subagentes

En Claude (proyecto con coordinador) hay dos formas de trabajar en paralelo; se elige así:

| | Hilos del proyecto | Subagentes dentro de una sesión |
| --- | --- | --- |
| Para qué | Trabajo **largo e independiente** que Berón sigue por separado: una ronda o un ítem de `pendientes.md` (J1, J2…), un santuario | Partes **cortas** de una sola tarea: revisar o editar archivos distintos, buscar, medir |
| Quién lo abre | El coordinador (se le pide desde el chat del proyecto o con un mensaje) | La sesión del hilo, con la herramienta Agent |
| Rama y PR | Cada hilo, su rama `claude/…` desde `integracion` y **su PR**; marca sus ítems `[x]` en el mismo PR | Trabajan en la rama del hilo (o en un worktree, como abajo); un solo PR, el del hilo |
| Contexto | Cada hilo tiene su conversación con Berón, sus preguntas y su checklist | No hablan con Berón: devuelven un informe a la sesión |
| Choques | Un hilo no toca los archivos ni los ítems de otro hilo abierto; si debe, se lo dice a ese hilo | Cada subagente, solo sus archivos |

- Una ronda de Berón con varios ítems independientes: **un hilo por ítem o grupo** (como mucho 4 a la vez, como los
  agentes); los que dependen de otro, en el mismo hilo o después.
- Dentro de un hilo, subagentes solo si su tarea se parte en trozos independientes por archivo; si no, lo hace él.
- Antes de abrir el PR, cada hilo pasa el revisor (abajo).

## Ramas y CI

Acordado con Berón el 2026-12-16:

| Rama | Qué es | Cómo se fusiona en ella | CI |
| --- | --- | --- | --- |
| `claude/…` y ramas de tema | Una tarea, desde `integracion` | — | No corre |
| `integracion` | **Rama paraguas**: todo lo revisado; se publica en la web de pruebas en cada push (`pages.yml`, https://catravcul.github.io/CodeShip/) | PR de tema: **en cuanto pasa el revisor y las comprobaciones locales**, sin esperar al CI y sin pedir permiso | No corre |
| `main` | Lo que pasó el CI | Solo el PR `integracion` → `main`, **con el CI en verde** (todos los trabajos `success` o `skipped`), sin pedir permiso | Corre en ese PR y en cada push a `main` (`ci.yml`) |

- Hay **un PR abierto `integracion` → `main`** a la vez. Quien fusiona en `integracion` y no lo ve abierto, lo abre
  (`gh api repos/Catravcul/CodeShip/pulls -f head=integracion -f base=main -f title="integracion → main" -f body=…`).
  Cada push a `integracion` lo actualiza y cancela el CI anterior; se fusiona el último commit que sale en verde.
- Comprobar el CI antes de fusionar en `main`:
  `gh api "repos/Catravcul/CodeShip/commits/<sha de la cabeza del PR>/check-runs?per_page=100" --jq '.check_runs[]|[.name,.status,.conclusion]|@tsv'`;
  con todo `completed` y `success`/`skipped`, `gh api -X PUT repos/Catravcul/CodeShip/pulls/<n>/merge -f merge_method=merge -f sha=<ese sha>`
  (con `sha`, GitHub no fusiona si entró otro commit). Nunca squash: `main` debe seguir siendo antecesora de `integracion`.
- CI en rojo: se arregla con un PR de tema a `integracion` (no en `main`), y el PR a `main` vuelve a correr solo.
- `master` es el código JS de 2021: no se toca.

## Cuándo repartir y cuándo no

- Repartir ahorra tiempo, no tokens: cada agente relee el contexto desde cero.
- Sí: tareas **independientes por archivo** (sistemas, santuarios o edificios distintos), cada una con su fila del plan.
- No: una tarea corta o de un par de archivos (la hace la sesión principal); dos tareas que tocan el mismo archivo
  grande (`src/aerial-sanctuary.ts`, `src/main.ts`): una espera al PR de la otra; una tarea que necesita el resultado de
  otra (T58 esperó a T57 por el tamaño del agujero negro): se lanza al fusionar la primera.
- **Como mucho 4 a la vez**, en tandas: con más se agotó el límite de uso de Berón (2026-12-10 22:30). Si el límite corta
  a un agente, se retoma con SendMessage (su trabajo queda en su worktree).

## La sesión principal

- **Worktrees a mano** (el aislamiento automático del Agent está denegado), desde la raíz del repo:
  `git worktree add ../codeship-<rama> -b <rama> integracion && ln -s "$PWD/node_modules" ../codeship-<rama>/node_modules`.
- Un **puerto de vite** distinto por agente (5201, 5202…). Nunca `pkill` amplio: hay servidores de otros agentes; se para
  cada proceso por su id.
- **Los PR se fusionan solos, sin pedir permiso a Berón** (Berón, 2026-12-15: «las PR se pueden mergear automáticamente pues salen después de un review»): en cuanto han pasado el revisor (`/code-review`, sin hallazgos o con ellos arreglados), no tienen choques y pasan las comprobaciones locales. Lo hace la sesión del hilo con su propio PR, o la principal con los de sus agentes.
- **Fusiona** cada PR a `integracion` sin esperar al CI (el CI solo corre hacia `main`: «Ramas y CI» arriba): en el worktree de la rama,
  `git fetch origin integracion && git merge FETCH_HEAD`. Los choques casi siempre son en `CHANGELOG.md`,
  `docs/pendientes.md` y el plan ([ramas.md](conocimiento/ramas.md)):
  - `python3 tools/fusionar-docs.py <Tid> <n.º PR>` resuelve `CHANGELOG.md` (los dos lados, una sola sección del día) y el
    último `docs/plan-*.md`. **Ojo:** solo reconoce filas `| **Tnn** …`; desde `plan-2026-12-14.md` las filas son
    `| Tnn | …`, así que en el plan deja las dos versiones de cada fila que choca: quitar a mano la menos avanzada y poner
    la de la tarea en «🟩 PR #n».
  - `docs/pendientes.md` y `docs/relevo.md`, a mano: los dos lados; un ítem marcado `[x]` gana a su `[ ]`.
  - Otros choques, a mano mirando ambos lados.
- Después: **comprobar que no quedan marcas** (`git grep -l '^<<<<<<< '`) en ningún archivo; `npx tsc --noEmit`,
  `npm run lint:arch`, `npm run check:docs` y las pruebas de lo tocado (`npx vitest run <rutas>`; la suite entera tarda
  más de 10 min con agentes corriendo) **mirando que pasen de verdad** (no encadenar con `| grep`, que oculta el fallo).
  Commit, push y `gh api -X PUT repos/Catravcul/CodeShip/pulls/<n>/merge -f merge_method=merge` (si da 405 justo tras
  empujar, esperar unos segundos y repetir: GitHub recalcula). Fila del plan a «🟩 PR #n».
- Al fusionar, una vez comprobado que todo está empujado:
  `git worktree remove --force ../codeship-<rama> && git branch -D <rama>` (`--force` porque quedan el enlace y archivos
  sin seguimiento; `-D` porque la fusión se hizo en GitHub y la rama local no aparece fusionada).
- Si una rama no tiene PR ni avances recientes, el agente se perdió: relanzarlo con su fila del plan y este archivo.

## Cada agente

- Responde y documenta en español. Ahorra tokens: lee solo lo necesario, no repitas exploración.
- Trabaja SOLO en su worktree (`/…/codeship-<rama>`): cada comando empieza con `cd <worktree> &&` y usa rutas absolutas de
  ese directorio con Read/Edit/Write. No toca el repo principal ni otros worktrees.
- Lee antes: `CLAUDE.md`, `docs/pendientes.md`, su fila y las decisiones del plan vigente, el último relevo de
  `docs/relevo.md` y el documento de diseño de su sistema.
- TDD en domain/application. Toca solo sus archivos; si necesita otro, cambio mínimo y lo dice en su relevo o respuesta
  («Cambios mínimos fuera de lo mío»).
- Antes del PR: `git fetch origin integracion && git merge FETCH_HEAD`; solo las pruebas de lo tocado
  (`npx vitest run <rutas>`), `npx tsc --noEmit`, `npm run lint:arch`, `npm run check:docs`. Una prueba que agota los 5 s
  con la máquina cargada se repite sola antes de darla por rota.
- **Antes de abrir el PR, el revisor** (Berón, 2026-12-15): correr `/code-review` sobre la rama, arreglar lo que encuentre
  y decir en el PR qué encontró. Un PR sin revisor no se abre.
- En vivo con Playwright (iPhone 13), `npx vite --port <su puerto> --strictPort`:
  - Playwright ya está instalado (fuera de `node_modules`): se carga con `require("playwright")`; en un `.mjs`, con
    `createRequire(import.meta.url)` como `tools/experiencia/lib.mjs` (`import … from "playwright"` falla). Si no
    estuviera, `npm install --no-save playwright@1`.
  - Navegador: el Chromium de Playwright (en `/opt/pw-browsers`, el que abre `chromium.launch()` sin
    `executablePath`). Solo si falta, `/usr/bin/google-chrome` con `executablePath`. En los dos, args
    `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist`.
  - Ganchos en `window.codeshipS1` / `window.codeshipS3`; scripts temporales en `tools/zz-*.mjs` (borrados antes del
    commit); captura entera y recorte con PIL; mira las capturas (Read) y juzga como lo vería Berón; las que se enseñan, a
    `docs/screenshots/`. Para su vite al acabar.
- Commits y PR con las líneas de atribución que dé el sistema de la sesión. Push con `git -c push.negotiate=true push -u
  origin <rama>`; PR hacia `integracion` con `gh api repos/Catravcul/CodeShip/pulls` (REST; GraphQL no funciona).
  **No lo fusiona.**
- En el mismo PR: su fila del plan a «🟨 PR #n, para fusionar», sus ítems de `docs/pendientes.md` a `[x]`, una línea en
  `CHANGELOG.md` dentro de la sección del día (no crea otra), los docs de diseño al día; **si deja algo pendiente**, su
  relevo al final de `docs/relevo.md` (con la plantilla, cerrando antes sus procesos).
- Respuesta final para la sesión principal: 5–10 líneas en español: qué hizo, PR, qué vio en vivo, qué queda.
