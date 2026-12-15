# Reglas comunes de los agentes (subagentes en paralelo)

Lo que la sesión principal pasa a cada agente que lanza (además de su fila del plan). Ver también
[relevo.md](relevo.md) § «Varios agentes a la vez».

## La sesión principal

- **Worktrees a mano** (el aislamiento automático del Agent está denegado):
  `git worktree add ../codeship-<rama> -b <rama> integracion && ln -s "$PWD/node_modules" ../codeship-<rama>/node_modules`.
- Un **puerto de vite** distinto por agente (5201, 5202…).
- **Fusionar** cada PR: en su worktree, `git fetch origin integracion && git merge FETCH_HEAD`; los choques en
  `CHANGELOG.md` y en el plan se resuelven con `python3 tools/fusionar-docs.py <Tid> <n.º PR>` (se queda con los dos lados,
  una sola sección del día, la fila del plan al estado más avanzado y la suya en 🟩); **comprobar que no quedan marcas**
  (`git grep -l '^<<<<<<< '`) en ningún archivo (relevo incluido); `npx tsc --noEmit`, `npm run lint:arch`,
  `npm run check:docs` y las pruebas de lo tocado **mirando que pasen de verdad** (no encadenar con `| grep`, que oculta el
  fallo); commit, push y `gh api -X PUT repos/Catravcul/CodeShip/pulls/<n>/merge -f merge_method=merge`; luego
  `git worktree remove --force ../codeship-<rama> && git branch -D <rama>`.
- Si el límite de uso corta a los agentes, se retoman con SendMessage (guardan su trabajo); con más de 4–5 a la vez el
  límite se agota pronto: mejor en tandas.

## Cada agente

- Responde y documenta en español. Ahorra tokens: lee solo lo necesario, no repitas exploración.
- Trabaja SOLO en su worktree (`/…/codeship-<rama>`): cada comando empieza con `cd <worktree> &&` y usa rutas absolutas de
  ese directorio con Read/Edit/Write. No toca el repo principal ni otros worktrees.
- Lee antes: `CLAUDE.md`, su fila y las decisiones del plan vigente, el último relevo de `docs/relevo.md` y el documento de
  diseño de su sistema.
- TDD en domain/application. Toca solo sus archivos; si necesita otro, cambio mínimo y lo dice.
- Antes del PR: `git fetch origin integracion && git merge FETCH_HEAD`; pruebas de lo tocado (`npx vitest run <rutas>`),
  `npx tsc --noEmit`, `npm run lint:arch`, `npm run check:docs`.
- **Antes de abrir el PR, el revisor** (Berón 2026-12-15): `/code-review` sobre la rama (o un agente revisor con el diff,
  sin las conclusiones propias); se arregla lo que encuentre o se explica en el PR por qué no.
- En vivo con Playwright (iPhone 13): Playwright está en node_modules (si no, `npm install --no-save playwright@1`);
  `npx vite --port <su puerto> --strictPort`; Chrome `/usr/bin/google-chrome` con `--use-gl=angle --use-angle=swiftshader
  --enable-unsafe-swiftshader --ignore-gpu-blocklist`; ganchos en `window.codeshipS1` / `window.codeshipS3`; scripts
  temporales en `tools/zz-*.mjs` (borrados antes del commit); captura entera y recorte con PIL; mira las capturas (Read) y
  juzga como lo vería Berón; las que se enseñan, a `docs/screenshots/`. Para su vite al acabar.
- Commits y PR con las líneas de atribución que dé el sistema de la sesión. Push con `git -c push.negotiate=true push -u
  origin <rama>`; PR hacia `integracion` con `gh api repos/Catravcul/CodeShip/pulls` (REST; GraphQL no funciona).
  **No lo fusiona.**
- En el mismo PR: su fila del plan a «🟨 PR #n, para fusionar», una línea en `CHANGELOG.md` dentro de la sección del día
  (no crea otra), los docs de diseño al día; si queda algo, su relevo en `docs/relevo.md`.
- Respuesta final para la sesión principal: 5–10 líneas en español: qué hizo, PR, qué vio en vivo, qué queda.
