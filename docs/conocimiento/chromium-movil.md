# Chromium, móvil y navegador sin GPU

### Sin GPU (SwiftShader) la escena va a 2–6 fps y el juego entero va más lento que el reloj de pared

- **Síntoma:** un viaje de «75 s» tarda varios minutos en un recorrido de Playwright en el contenedor;
  las esperas por tiempo fallan.
- **Medido:** 2–6 fps con Chromium por software (`--use-angle=swiftshader`) en el contenedor
  ([testing.md](../testing.md)); ~2 fps en la nave del santuario 2 ([rendimiento-nave.md](../design/rendimiento-nave.md)). **Medido (código):** `main.ts` limita el paso del
  fotograma a `Math.min(dt, 0,1)`, así que por debajo de 10 fps cada segundo de pared avanza solo
  fps × 0,1 s de juego: a 4 fps, 0,4 s. El tope de 75 s de un viaje se cuenta en ese tiempo, no en el de
  pared (≈ 190 s a 4 fps).
- **Cómo se evita:** en los recorridos, esperar a un estado del juego (`window.codeship…`, un texto en
  pantalla), nunca un número de segundos. Los presupuestos de fotograma solo se aplican con GPU real.
- **Dónde:** `src/main.ts` (bucle), [testing.md](../testing.md); relacionado con B-02.

### La vista de retos (HUD o panel) se lee de `localStorage` una vez, al crear `DuelView`

- **Síntoma:** escribir `codeship.retos-ui` en `localStorage` desde una prueba con la página ya
  cargada no cambia la vista; el botón «Vista HUD» sí la cambia al momento.
- **Medido (código):** 2026-11-13. El constructor de `DuelView` pone la clase `ui-compact` en `body`
  según `localStorage`; después solo la cambia `setCompactUi` (el botón). Sin recargar, un valor
  escrito por fuera no llega a la clase.
- **Cómo se evita:** en Playwright, `addInitScript` para fijar el valor antes de cargar, o recargar; en
  el juego, cambiar siempre por `setCompactUi`.
- **Dónde:** `src/ui/duel-view.ts`; caso UI-01.

### En modo privado `localStorage` puede lanzar

- **Hipótesis:** Safari en modo privado (antiguo) lanza al escribir en `localStorage`.
- **Cómo se evita:** todo acceso va en `try/catch` y el ajuste vale solo para la sesión, como en
  `compactUi`/`setCompactUi`.
- **Dónde:** `src/ui/duel-view.ts`.

~~### El perfil de referencia es iPhone 13 con la CPU ×4~~ (2026-12-15: ya no para todo; 36 de los 46 recorridos de
`presupuestos.mjs` llevan `throttle: 1` y las herramientas `rendimiento-*` no frenan la CPU: entrada de abajo)

- **Medido:** rama `jugabilidad-ux`: Playwright con el perfil iPhone 13 y
  `Emulation.setCPUThrottlingRate` ×4 por CDP. Las capturas del repo usan iPhone 13 y 1280 × 800.
- **Cómo se evita:** los run logs dicen el perfil; un número de rendimiento sin perfil no vale.
- **Dónde:** `docs/testing.md` y `tools/experiencia/lib.mjs` ; plantilla de run log.

### El perfil es siempre iPhone 13; el freno de CPU depende de quién mide

- **Medido (código):** 2026-12-15. `tools/experiencia/lib.mjs` frena la CPU a `EXPERIENCIA_CPU` (×4 por defecto), pero
  cada recorrido puede fijar `throttle` en `presupuestos.mjs`, y 36 de 46 llevan `throttle: 1` (sin freno, para que
  quepan en el tiempo del CI). `tools/rendimiento-nave.mjs` y `tools/rendimiento-s1.mjs` usan el perfil iPhone 13 sin
  freno. Las capturas del repo, iPhone 13 y 1280 × 800.
- **Cómo se evita:** un ms de CPU se da con su freno (×1 o ×4) y su herramienta; solo se comparan dos medidas con el
  mismo. Las llamadas y los triángulos no dependen del freno.
- **Dónde:** `tools/experiencia/lib.mjs` (`throttle`), `tools/experiencia/presupuestos.mjs`, `tools/rendimiento-*.mjs`.

### En SwiftShader valen los recuentos; los tiempos, solo relativos y con ±20–30 % de ruido

- **Síntoma:** la misma vista da 300 ms de GPU en una pasada y 450 en la siguiente; un cambio parece empeorar algo que
  no toca.
- **Medido:** 2026-12-08 a 2026-12-11 (T32–T52, `tools/rendimiento-nave.mjs`): ±20–30 % entre rondas, hasta ±100 ms de
  GPU con otros agentes en la máquina (2 núcleos compartidos). `EXT_disjoint_timer_query_webgl2` sí existe en
  SwiftShader y da el tiempo de GPU de un fotograma. SwiftShader no descarta lo tapado como la GPU de Apple (HSR): lo que
  depende de eso (la profundidad logarítmica) no se mide aquí.
- **Cómo se evita:** se fían las llamadas, los triángulos, los programas, las texturas y la memoria; un tiempo se mide
  intercalando antes y después en la misma tanda (`--ab`: un render de cada uno, ronda tras ronda, medianas) y solo se
  cree un efecto grande que salga igual en dos tandas. El fps de verdad, en el iPhone de Berón con `?prueba`.
- **Dónde:** `tools/rendimiento-nave.mjs` (`--ab`), [rendimiento-nave.md](../design/rendimiento-nave.md).

### La memoria JS no es la memoria de la página: las texturas y geometrías van aparte

- **Síntoma:** el presupuesto de memoria JS (350 MB) pasa holgado y aun así la página pesa cerca del límite de Safari.
- **Medido:** 2026-11-28, PX-51 en la nave (CDP `Performance.getMetrics` y `renderer.info`): montón JS 40–80 MB (el recolector lo
  baja), 431–510 geometrías y 95–110 texturas; el proceso de la página ~410 MB y la GPU ~190 MB
  ([montana-hueca.md](../design/montana-hueca.md) «Memoria»). Una fuga se ve como `renderer.info.memory` que crece al
  andar y no vuelve; aquí no crecía por fotograma (la caché de `WalkIndex` tiene tope, `WALK_CACHE_MAX`).
- **Hipótesis:** el límite de unos 400 MB de Safari en iPhone se aplica al proceso, no al montón JS: las texturas
  grandes (lienzos de 2048², atlas) cuentan aunque `performance.memory` no las vea.
- **Cómo se evita:** al añadir texturas o lienzos, mirar `renderer.info.memory` antes y después y preferir mitades de
  tamaño en móvil; toda caché lleva tope.
- **Dónde:** `docs/testing.md` §Rendimiento, `src/modules/sanctuary-one/data/walk-index.ts` (`WALK_CACHE_MAX`).
