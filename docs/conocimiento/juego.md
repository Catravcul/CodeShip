# Nuestro juego y cómo revisarlo en vivo

Trampas del propio Codeship (escenas, partidas, figuras) y trucos para llegar rápido a lo que se quiere ver. Salen de
los relevos archivados en [relevos-archivo.md](../relevos-archivo.md); cómo se corren las pruebas y los recorridos está
en [testing.md](../testing.md) y [agentes.md](../agentes.md).

### Los ganchos `window.codeshipS1` y `window.codeshipS3` solo existen en desarrollo o con `?prueba`

- **Síntoma:** en un `vite preview` o en la web de pruebas, `window.codeshipS3` es `undefined` y el script de
  Playwright falla al primer gancho.
- **Medido (código):** 2026-12-15. `src/aerial-sanctuary.ts` (`frameStats`) y `src/sanctuary-one.ts` solo los crean
  con `import.meta.env.DEV` o con `?prueba` en la URL. En el iPhone de Berón, `?prueba` enseña además
  `codeshipS3.dynRes.pixelRatio` y `renderer.capabilities`.
- **Cómo se evita:** con un build, abrir siempre con `?prueba`; con `npx vite --port <p> --strictPort` ya están.
- **Dónde:** `src/aerial-sanctuary.ts`, `src/sanctuary-one.ts`.

### Para llegar a un sitio, una hora o una fase se usan los ganchos, no se juega

- **Síntoma:** con GPU por software, llegar andando o esperar a una hora del día lleva minutos y la revisión no
  termina.
- **Medido:** 2026-11-24 a 2026-12-15, en los relevos de casi todas las tareas. Los que más se usan:
  - **El 2 y el 3 (`codeshipS3`):** `placeAt("<área>:<sitio>")` (p. ej. `entrenamiento:pupa:mirador`,
    `servicios:piso-3:rellano`), `putAt(x, y, z)`, `look(yaw, pitch)`, `walkTo(id)` (va por su camino, volando si hace
    falta), `mirador("sol" | "<planeta>")`, `setHour(h)`; `centro.t` y `centro.ritmo` (`ritmo = 0` lo deja quieto), `giro`;
    `grimorio.aprender(id)`, `.lanzar(id)`, `.activos`, `.elegirForma(id)`; `abeja.k` (fase del nacimiento),
    `abeja.abejas = [{ n: 1, nacido: 0 }]`; `faunaAbisal.poses()`, `biome.real.poses()`, `biome.maestros.last`;
    `flyKeys(up, down)`. Tecla V, tercera persona.
  - **El 1 (`codeshipS1`):** `body = {...}`, `setHour(h)`, `wildT` (salta a un momento de los viajes de la fauna),
    `pulpos`, `cerdos`, `iniciacion = new Set([...])`, `iniciacionAqui().run()`, `microAt(k)`, `retoAt(id)`,
    `irPoderoso(i)`, `grimorio`, `vuelo`, `flyKeys`.
  - **El espacio (`codeship`):** `codeship.cabin.enter("acople")`.
- **Cómo se evita:** buscar el gancho en el bloque `codeshipS3 = {` o `codeshipS1 = {` antes de escribir un recorrido; si
  falta uno, añadirlo allí (una línea) mejor que jugar minutos. Los ganchos son preparaciones (`·` en el informe de los
  PX), nunca lo que se prueba.
- **Dónde:** final de `src/aerial-sanctuary.ts` y de `src/sanctuary-one.ts`; [testing.md](../testing.md).

### La galería `?morfologia` enseña una especie, un gesto o una conducta sin cargar un santuario

- **Medido:** 2026-12-07 a 2026-12-11 (T9, T18, T20, T85). `?morfologia=<id>&gesto=<g>`, `&conducta=<c>`, `&humano`,
  `&persona=<nombre>`; gancho `window.codeshipMorfologia` (`ver(id, gesto, t)`, `conducta(id, c, t)`, `filtrar(...)`).
- **Cómo se evita:** revisar ahí la figura o la conducta nueva antes de mirarla en la escena, donde es pequeña y lenta.
- **Dónde:** `src/boot.ts`, `src/morfologia-galeria.ts`.

### Una partida guardada no se comporta como una partida nueva

- **Síntoma:** lo que pasa al empezar (la iniciación, la primera misión) no sale; un ajuste nuevo no cambia nada; un
  estado (el giro del sistema solar) vuelve a 0 al recargar.
- **Medido:** 2026-11-29 (las partidas de antes de la iniciación cuentan como iniciadas), 2026-12-09 (con el grimorio
  magnate, una partida cargada no cambia el ajuste: `withMagnate` en `boot.ts`), 2026-12-10 (`RENOMBRADOS` lee las
  partidas con «forma-humana»), 2026-12-15 (la partida nueva empieza en el 8 y las guardadas siguen con «Continuar»; el
  giro de T131 no se guarda). El 1 guarda solo cada pocos segundos y al ocultar la página (`autoSave`, `pagehide`).
- **Cómo se evita:** para ver un comienzo, partida nueva (o `localStorage` limpio en Playwright). Al cambiar lo que se
  guarda, leer lo viejo y renombrarlo o descartarlo con su prueba, y decir en el relevo qué no se guarda.
- **Dónde:** `src/boot.ts`, `src/modules/saves/`, `src/sanctuary-one.ts` (`saveNow`).

### Con GPU por software lo que se mueve tarda minutos: para una captura, se pone en su sitio

- **Síntoma:** la abeja tarda muchísimo en ir del tronco al panal; un recorrido espera y se corta.
- **Medido:** 2026-12-09 (T25, swiftshader). Ver también la entrada de SwiftShader en
  [chromium-movil.md](chromium-movil.md).
- **Cómo se evita:** para una captura, colocar a quien se mueve con su gancho (p. ej. `vivas.vivas.get(1).at`, `wildT`,
  `abeja.k`); en un recorrido, esperar a un estado y no a unos segundos.
- **Dónde:** los ganchos de la entrada anterior.

### Las capturas con `clip` de Playwright cambian el viewport y la cámara: capturar entero y recortar

- **Síntoma:** la captura recortada no enseña lo que se veía en pantalla.
- **Medido:** 2026-11-24 (retos y microcosmos del 1).
- **Cómo se evita:** `page.screenshot()` de la pantalla entera y recortar la imagen después.
- **Dónde:** scripts de revisión en vivo y `tools/experiencia/`.

### Los botones del mando son `position: fixed`: `offsetParent` es `null` aunque se vean

- **Síntoma:** una comprobación «¿se ve el botón?» con `offsetParent` dice que no está.
- **Medido:** 2026-11-24.
- **Cómo se evita:** mirar `getBoundingClientRect()` y el estilo calculado (`display`, `visibility`), no `offsetParent`.
- **Dónde:** `src/ui/game-pad.ts`, recorridos PX.

### Quitar algo que pidió Berón se hace a la vez en el código, en su documento y en su prueba de inventario

- **Síntoma:** al retirar algo, falla `inventario.test.ts` (o una prueba común de catálogo) aunque el código esté bien.
- **Medido:** 2026-12-07 (santuario 3); las pruebas de catálogo y de guardias (D166, D176) siguen la misma idea. Algunas
  pruebas fallan a propósito cuando cambia otra parte (p. ej. `nubes/data/nubes.test.ts` si el cielo de las alfombras
  sube por encima de la base de las nubes).
- **Cómo se evita:** en el mismo commit, el código, la fila «Retirado» (con fecha y motivo) de
  [santuario3-estructura.md](../design/santuario3-estructura.md) y la prueba. Si falla una prueba de otro módulo,
  leer su comentario antes de tocarla: suele decir qué hay que mover.
- **Dónde:** `src/modules/aerial-sanctuary/data/inventario.test.ts`, [reglas.md](../design/reglas.md).

### El mundo es dextrógiro con y arriba: visto desde abajo, con el norte (z+) arriba, el este (x+) queda a la derecha

- **Síntoma:** un lienzo del cielo o un texto pintado en el techo sale en espejo.
- **Medido:** 2026-12-07 (T5 lo dibujó al revés, T16 lo corrigió).
- **Cómo se evita:** pintar el lienzo del cielo con x a la derecha; comprobar con un texto si se lee sin espejo desde
  donde mira el jugador.
- **Dónde:** `src/modules/aerial-sanctuary/data/cielo-nave.ts`, `src/adapters/three/s3-wall-art.ts`.

### En la morfología, un hueso sin `rango` no se mueve, y el lado izquierdo cambia de signo en y y z

- **Síntoma:** un gesto nuevo no mueve una pata; la del otro lado gira al revés.
- **Medido (código):** 2026-12-07 (T9). Los gestos se recortan al `rango` de cada hueso; el reflejo está en `tipos.ts` e
  `insecto.ts`.
- **Cómo se evita:** dar `rango` a todo hueso que deba moverse y probar el gesto en la galería.
- **Dónde:** `src/modules/fauna/data/morfologia/tipos.ts`.

### Un paso más rápido que la mitad de los fotogramas se ve al azar: se limita su frecuencia

- **Síntoma:** con las marchas (×3–×9) las piernas y el vaivén de la cámara saltan.
- **Medido:** 2026-12-11 (T79). La zancada iba a 7–20 ciclos/s con 30–60 fps.
- **Cómo se evita:** un tope de ciclos por segundo (`STRIDE_MAX_HZ`), un ritmo visible logarítmico y el paso de la figura
  según lo que avanza, con histéresis.
- **Dónde:** `src/modules/aerial-sanctuary/application/free-walk.ts`, `fauna/data/morfologia/gesto-forma.ts`.

### Lo pesado de una escena se calcula la primera vez que se pide

- **Medido:** 2026-12-07 (T7). Al cargar la nave solo se calculaba el esqueleto de los árboles (~0,2–0,3 s los siete);
  ramas, hojas, perchas y nidos, la primera vez que los pedía el dibujo o la fauna.
- **Cómo se evita:** separar lo que hace falta para colocar y andar de lo que solo se dibuja de cerca, y calcularlo
  perezoso.
- **Dónde:** el patrón; medir con `node tools/rendimiento-nave.mjs` ([rendimiento-nave.md](../design/rendimiento-nave.md)).

### El cielo pintado de la nave tapa todo lo que hay más allá de su pared

- **Síntoma:** algo construido fuera de la esfera de la nave no se ve desde dentro.
- **Medido:** 2026-12-11 (T65). El cielo se dibuja a r + 1,1 m; T80 lo abrió en el pozo para ver la esclusa.
- **Cómo se evita:** lo que se tenga que ver desde dentro queda a ras de la roca o dentro de la esfera, o se abre un
  hueco en el cielo.
- **Dónde:** `src/adapters/three/s2-fondo.ts`, [montana-hueca.md](../design/montana-hueca.md).

### Una copia que rompe un ciclo de importación lleva una prueba que la compara con el original

- **Medido:** 2026-12-11 (T68). `SOL_PARA_PISOS` copia las terrazas del Sol para no importar en círculo, y
  `pisos-esfera.test.ts` comprueba que coinciden.
- **Cómo se evita:** el mismo patrón para cualquier dato duplicado entre módulos.
- **Dónde:** `src/modules/aerial-sanctuary/data/pisos-esfera.ts`.

### Algunas pruebas son lentas: se corren solas, no con la suite entera

- **Síntoma:** con otros agentes corriendo, la suite entera tarda más de 10 min y `wildlife.test.ts` agota sus 5 s.
- **Medido:** 2026-12-11. `sanctuary-one/application/wildlife.test.ts` pasa sola; la prueba de `conductas.test.ts` que
  recorre todas las acciones necesita ~30 s.
- **Cómo se evita:** `npx vitest run <lo tocado>` (como pide CLAUDE.md); si una falla por tiempo, repetirla sola antes
  de tocar nada.
- **Dónde:** los ficheros citados.

### El primer arranque de vite puede dar 504 «Outdated Optimize Dep»

- **Síntoma:** la página no carga `aerial-sanctuary.ts` y la consola dice 504.
- **Medido:** 2026-12-11 (T72).
- **Cómo se evita:** reiniciar vite (solo el propio, por su puerto).
- **Dónde:** `npx vite --port <p> --strictPort`.

### Un botón guardado de una tarjeta muere cuando la tarjeta se vuelve a dibujar

- **Síntoma:** en la elección de reto, tocar «Practicar el acople» no hace nada (PX-47 en el CI 50228426346; en
  local pasaba).
- **Medido:** 2026-12-18. `renderCard` (aerial-sanctuary.ts) reescribe `innerHTML` cuando cambia su clave (quien
  está de turno llega o se va); el `click()` de un botón ya fuera de la página no llega al oyente de la tarjeta.
- **Cómo se evita:** no guardar nodos de una tarjeta para después: buscarlos al tocar (`vivo` en ui/machine-panel.ts).
- **Dónde:** `src/ui/machine-panel.ts`.
