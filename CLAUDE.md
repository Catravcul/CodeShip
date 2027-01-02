# CastLove (repositorio Codeship)

Juego Three.js + TypeScript (móvil primero) del mismo mundo que Cold Sanctuary (`videnacry/Cold-Sanctuary`, Unity).
El diseñador es Berón; escribe en español: responder en español, corto.

## Antes de trabajar (ahorra tokens: leer esto en vez de explorar)

0. [docs/pendientes.md](docs/pendientes.md) (plan vigente: [docs/plan-2026-12-15.md](docs/plan-2026-12-15.md)): la checklist de lo que queda; marca `[x]` cada ítem al terminarlo.
1. [docs/architecture.md](docs/architecture.md): mapa del código, comandos y patrones.
2. [docs/design/reglas.md](docs/design/reglas.md): reglas de diseño sin excepciones; su lista se revisa en cada rama.
3. [CHANGELOG.md](CHANGELOG.md): qué cambió últimamente. Añade una línea al terminar algo visible.
4. El canon del mundo ([docs/canon/README.md](docs/canon/README.md)): los documentos maestros de Berón (Universo, Sabana,
   BIO-001) y sus [contradicciones](docs/canon/contradicciones.md) con lo construido, que no se resuelven en silencio.
5. El documento de diseño del sistema que toques (`docs/design/<sistema>.md`); en el santuario 3, primero
   [docs/design/santuario3-estructura.md](docs/design/santuario3-estructura.md) (todo lo que debe tener, con su prueba de inventario).

## Cómo se trabaja aquí

- Rama por tema desde `integracion` (la rama paraguas); se fusiona en `integracion` sin esperar al CI y se publica en
  la web de pruebas (`npx vite build --base=./` → rama `gh-pages`, https://catravcul.github.io/CodeShip/; lo hace solo
  `.github/workflows/pages.yml` en cada push a `integracion`). Solo Berón la usa: siempre lo último.
- El CI (Playwright en vivo) corre solo en el PR `integracion` → `main` y en `main`; ese PR se fusiona solo con el CI
  en verde ([docs/agentes.md](docs/agentes.md) «Ramas y CI»).
- TDD en `domain/` y `application/`; cada dato real con fuente y etiqueta (real, en desarrollo, licencia, ficción).
- Correr solo las pruebas de lo tocado; `npx tsc --noEmit` y `npm run lint:arch` antes de publicar.
- Antes de abrir un PR, correr el revisor (`/code-review` sobre la rama) y arreglar lo que encuentre. Con el revisor pasado,
  sin choques y con las comprobaciones locales en verde, el PR a `integracion` se fusiona solo, sin pedir permiso ([docs/agentes.md](docs/agentes.md)).
- Revisar en vivo con Playwright (iPhone 13) lo que se ve; capturas a `docs/screenshots/` solo si se van a enseñar.
- Al cambiar un sistema, actualizar su `docs/design/*.md`. Mantener este archivo corto.
- Escenario nuevo y realista (como el polo): seguir [docs/receta-escenario.md](docs/receta-escenario.md).
- Edificio-árbol (nuevo o retoques): empezar por [docs/edificios-arbol/README.md](docs/edificios-arbol/README.md).
- Dragón 3D (nuevo o retoques): empezar por [docs/dragones-3d/README.md](docs/dragones-3d/README.md), el plan con su índice.
- Relevo ([docs/relevo.md](docs/relevo.md)): al pasar de ~400k tokens, cerrar los procesos que se dejaron corriendo y
  escribir el relevo; una sesión nueva lee primero el último relevo (los terminados, en `docs/relevos-archivo.md`).
- Trabajo largo e independiente (un ítem de una ronda): un hilo del proyecto con su rama y su PR; partes cortas de una
  tarea: subagentes ([docs/agentes.md](docs/agentes.md) «Hilos del proyecto o subagentes»).
- Varios agentes solo para tareas independientes por archivo, como mucho 4 a la vez, cada uno en su worktree con su PR a
  `integracion` (lo fusiona la sesión principal); reglas y comandos en [docs/agentes.md](docs/agentes.md).
- Al añadir algo, mira qué catálogo actualizar y qué prueba lo vigila: [docs/guardas.md](docs/guardas.md); lo aprendido
  que volverá a morder, en [docs/conocimiento/](docs/conocimiento/README.md).
