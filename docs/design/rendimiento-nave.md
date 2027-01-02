# Rendimiento: presupuestos, cómo medir y la nave

La primera parte, «Antes de añadir algo a una escena», vale para **todas** las escenas. El resto es el historial medido
de la nave: la del santuario 3 hasta D61 y, desde el 2026-12-11, la del **santuario 2** (la nave de agua, la misma
`aerial-sanctuary.ts` con `nivelEscena() === 2`; [montana-hueca.md](montana-hueca.md)). Las lecciones generales están
en [conocimiento/three.md](../conocimiento/three.md), [conocimiento/chromium-movil.md](../conocimiento/chromium-movil.md)
y [conocimiento/simulacion.md](../conocimiento/simulacion.md).

## Antes de añadir algo a una escena

**1. El presupuesto.** Se mira en la peor vista de la escena, en el iPhone 13 emulado. Llamadas de dibujo y triángulos
salen de `renderer.info` y son los del teléfono aunque se dibuje sin GPU:

| Escena | Llamadas | Triángulos | Se comprueba con |
| --- | --- | --- | --- |
| Cualquiera (cada recorrido PX) | ≤ 600 | ≤ 2 000 k | `tools/experiencia/presupuestos.mjs` ([testing.md](../testing.md) §Rendimiento) |
| Santuario 1 | ≤ 500 | ≤ 550 k | (la herramienta se fue con el glaciar, 2026-12-26) recuentos en `src/modules/sanctuary-one/data/rendimiento.test.ts` ([santuario1.md](santuario1.md) §Rendimiento) |
| La nave (santuario 2) | ≤ 400 | ≤ 1 000 k | `node tools/rendimiento-nave.mjs`; recuentos en `src/adapters/three/rendimiento-nave.test.ts` (abajo) |

Con GPU real, además: fotograma p95 ≤ 33 ms, ≤ 10 % de fotogramas de más de 33 ms, carga hasta el primer fotograma
≤ 8 s; y siempre, memoria JS ≤ 350 MB ([testing.md](../testing.md)). La memoria JS no cuenta texturas ni geometrías en
la GPU: un lienzo o una textura grande se mira aparte (`renderer.info.memory`). Un sistema nuevo que dibuja mucho lleva
su prueba de recuentos en Vitest (triángulos y llamadas contados de sus mallas, como `rendimiento-nave.test.ts`), que
corre siempre y no depende de la máquina.

**2. Cómo se hace barato** (medido aquí; detalle y cifras en [three.md](../conocimiento/three.md)):

- Lo repetido, una `InstancedMesh`; lo quieto, fundido por material (`mergeGeometries`): una llamada por material, no
  por pieza.
- Una figura articulada cuesta una llamada por pieza (~21 una persona de cubos); de lejos, su doble fundido
  (`figura-lejana.ts`). Animarla es barato (~2 µs en el servidor, 10–20 µs en un móvil); dibujarla, no.
- El nivel de detalle se decide por el tamaño en píxeles en pantalla, no por una distancia fija.
- Ni luces nuevas ni sombras: una luz recompila los materiales; los sombreadores se compilan tras la pantalla de carga
  (`precalentar.ts`, `warmUp`).
- Lambert en vez de PBR (`MeshStandardMaterial`) donde no se ve la diferencia.
- Lo que se mueve lejos se actualiza cada 2–4 fotogramas ([simulacion.md](../conocimiento/simulacion.md)).
- Lo que se regenera se libera con `dispose`.

**3. Cómo se mide.** Antes y después en la misma máquina y la misma tanda, sobre el build:
`npx vite build --base=./ && npx vite preview --port 4173` y la herramienta de la escena (piden Playwright:
`npm install --no-save playwright@1`). En la nube Chromium dibuja con SwiftShader (por software): las llamadas, los
triángulos, los programas, las texturas y la memoria JS valen; los fps y los ms solo se comparan consigo mismos, con
±20–30 % de ruido entre pasadas (otros agentes en la máquina). Para un tiempo, `--ab` de `rendimiento-nave.mjs`
(intercalado) o dos tandas que digan lo mismo. Las herramientas `rendimiento-*` no frenan la CPU (×1); los recorridos PX,
solo los que no llevan `throttle: 1` (×4). En vivo, con `?prueba` en la URL: `window.__codeshipFrame` (llamadas y
triángulos del último fotograma, en los santuarios 2, 3 y 6), `codeshipS3.renderer.info`, `codeshipS1.renderer.info`.
El resultado, antes → después, va al documento del sistema y una línea al CHANGELOG.

## La nave: cómo se mide

Berón, 2026-12-07 13:15: «¿Cómo podemos mejorar el rendimiento dentro de la pirámide?» (T17 de
[plan-2026-12-07.md](../plan-2026-12-07.md)). Se midió qué cuesta, se aplicó lo que más rinde sin cambiar lo que se ve
de cerca y se dejó un presupuesto para que no vuelva a subir. No se pierde nada del inventario
([santuario3-estructura.md](santuario3-estructura.md)): lo de lejos se dibuja más simple, nunca se quita.

`node tools/rendimiento-nave.mjs [--url …] [--shots] [--partes] [--ab] [--pr 1] [--profundidad log|normal] [--vista <nombre>]`
(sobre el build): iPhone 13 emulado, cuatro vistas fijas de la nave y, en cada una, llamadas de dibujo, triángulos,
programas, texturas, fps, la CPU del hilo principal por fotograma y la de sus partes (`renderer.render`, la fauna, los
maestros, la abeja, los entrenadores) y el tiempo de GPU de un fotograma (consulta de tiempo
`EXT_disjoint_timer_query_webgl2`). `--partes` esconde cada parte por separado (humanos, árboles, maestros y el centro
galáctico; la isla salió con T35) y da lo que ahorra; `--ab` compara, intercalando un render de cada uno ronda tras
ronda, cada parte escondida, `pixelRatio` 1,5 y 1 y la profundidad logarítmica de antes (`?profundidad=log`, en otra
página); `--vista` mide una sola. **Falla si alguna vista pasa de 400 llamadas o de 1 000 000 de triángulos** (el
presupuesto de la nave, más estricto que el general de 600 y 2 000 k). Además, `rendimiento-nave.test.ts` pide que los
cedros de la pared y las raíces a flote quepan en menos de 58 600 triángulos y 6 llamadas (hoy ~36 600 y 6; T52).

> **Ojo (2026-12-15, medido leyendo el código):** la herramienta aún entra por la tarjeta del santuario 3
> (`data-pick="aereo"`), que desde D61/T62 está sobre las nubes y no construye la nave; la nave se carga desde la del 2
> (`data-pick="marino"`). Hasta cambiarlo, sus cifras no son las de la nave. La última medición válida es la del
> 2026-12-11 (T50 + T52, abajo); la nave de agua (T60), el giro del sistema solar (T131) y los maestros y la planta del 2
> no se han medido con ella.

| Vista | Dónde | Mira a |
| --- | --- | --- |
| centro | en el lago bajo el panal (desde T43; antes «isla», la estación de alfombras) | al centro |
| borde-tunel | el borde del túnel de la compuerta sur (desde T35; antes «muelle-sur») | al norte: toda la nave; la peor vista desde T46 |
| arbol | en el lago al pie del cedro de la abeja (desde T52) | arriba, a su raíz y su copa |
| piso-esfera | rellano del piso 1 de Campos en su esfera (desde T51; antes «piso-muro») | al centro |

En la nube Chromium dibuja con SwiftShader (~2 fps en la nave): sus fps y tiempos solo se comparan consigo mismos y
varían mucho con la carga de la máquina. Las llamadas, los triángulos y los programas son los del teléfono.

## Qué costaba (antes, 2026-12-07, con T16 y T11 ya fusionados)

Escondiendo cada grupo y midiendo la diferencia (`renderer.info`), desde el muelle sur / el piso del muro:

| Grupo | Llamadas | Triángulos | Nota |
| --- | --- | --- | --- |
| **Árboles colosales** | 21 | **887 000** | racimos 598 000 (16 600 racimos × 36), hojas 228 000 (19 000 bloques), madera 61 000 |
| Edificios del santuario 1 (pisos, muebles) | 27–50 | 134 000–283 000 | ya fundidos por material (`merge: true`) |
| **Entrenadores** (personas de cubos) | **168–209** | 39 000–47 000 | ~21 mallas cada uno: el 40 % de las llamadas |
| Equipamiento (máquinas de los puestos) | 29–47 | 51 000 | |
| Carteles (sprites) | 48 | 100 | uno por llamada |
| Carbonífero (plantas, LOD de T2) | 5–9 | 13 000–44 000 | ya bien |
| Insectos gigantes (T11) | 15 | 5 000 | |
| Muros, techo, cielo, pinturas (T16) | ~12 | ~700 | barato |
| Luces y sombras | — | — | sin sombras (`shadowMap` apagado), una hemisférica y un sol: nada que ahorrar |

CPU por fotograma (SwiftShader, sin freno): `renderer.render` 5–18 ms (lo pagan las llamadas), fauna 1–11 ms (picos en
el muelle), entrenadores < 1 ms. Carga: `floorWay` (los caminos de los pisos del muro) eran 2,3 s de los 4 s de
`buildLayout` en Node; al entrar por primera vez se compilaban 29 sombreadores.

## Qué se cambió

1. **Racimos con nivel de detalle** (`s3-giant-trees.ts`, `GiantTrees.update`): a menos de 250 m de la cámara, sus tres
   bloques sin las dos tapas que tapa el bloque de encima (32 triángulos en vez de 36: se ve igual); más lejos, un solo
   bloque que se estrecha de la rama a la punta, rosa pálido arriba y púrpura abajo (12), donde un escalón de los tres
   bloques mide menos de dos píxeles en el teléfono. Se reordenan cuando la cámara se mueve 15 m; los dos juegos
   comparten límites, así que un árbol fuera de pantalla sigue sin dibujarse.
2. **Entrenadores lejanos en una llamada** (`figura-lejana.ts`, `TrainerCrowd.lod`): a más de 150 m (~15 px de alto),
   la figura fundida en una malla con los colores de sus piezas, de pie; cerca, la articulada de siempre. Y solo los del
   lugar que se dibuja: los de las islas ya no se dibujan (con niebla, tras los muros) dentro de la nave ni al revés. Las
   aves del cielo pasan al grupo de fuera.
3. **Caminos de los pisos más rápidos** (`domain/floor-way.ts`, `openGrid`): una celda a medio cuerpo dentro de un piso ya
   no se compara con los 58 rectángulos del muro; mismo grafo (comprobado con su huella), `buildLayout` 4,0 → 1,75 s en
   Node.
4. **Sombreadores de la nave hechos durante la carga** (`precalentar.ts`): `compileAsync` de la nave con sus luces tras
   la pantalla de carga; al entrar ya no se compila ninguno (29 → 0).
5. **Resolución dinámica** (`resolucion-dinamica.ts`): si la media pasa de 40 ms (< 25 fps) dos segundos, el `pixelRatio`
   baja un paso (2 → 1,75 → 1,5 → 1,25 → 1); si va por debajo de 22 ms seis segundos, sube, pero no a uno que fue lento
   en el último minuto. Apagada con GPU por software (SwiftShader), para que las capturas de los recorridos no cambien.
   El `pixelRatio` ya estaba limitado a 2. **Rehecha en T32** (abajo): dejaba el 3 borroso.

## Antes y después

`tools/rendimiento-nave.mjs`, build de `integracion` frente a esta rama, la misma máquina:

| Vista | Llamadas antes → después | Triángulos antes → después |
| --- | --- | --- |
| isla | 195 → 140 | 853 000 → 597 000 |
| muelle-sur | 412 → 260 | 1 172 000 → 774 000 |
| arbol | 145 → 128 | 1 129 000 → 739 000 |
| piso-muro | 484 → **295** | 1 325 000 → **926 000** |

Un 30–40 % menos de llamadas y de triángulos. El tiempo de CPU de `renderer.render` (3–7 ms) y la carga hasta el
primer fotograma (9,2 → 7,2 s) no se pueden juzgar aquí: varían más con la carga de la máquina que con el cambio. Lo que se ve no cambia: [captura del muelle sur, antes a la izquierda y
después a la derecha](../screenshots/s3t17-muelle-antes-despues.jpg) (las bandas y el disco del cielo se mueven).

## Lo que no se hizo (recomendaciones)

- ~~**Búfer de profundidad logarítmico**~~: hecho en T32 (profundidad invertida donde hay `EXT_clip_control`, abajo).
- ~~**Hojas de los árboles** (228 000 triángulos): de lejos, menos bloques y más grandes cambia la silueta; mejor un
  impostor (una imagen por árbol y ángulo) a más de ~500 m, si hace falta.~~ (2026-12-09: ya no, T37 y T43 quitan hojas
  y placas: los cedros de la pared, ~36 600 triángulos todos.)
- ~~**Para T11 (fauna)**: `biome.update` llega a 11 ms por fotograma en el muelle sur (de 1 a 4 en el resto): actualizar
  los insectos lejanos (> 150 m) uno de cada 2–4 fotogramas y sus rutinas a menos frecuencia. Dibujarlos es barato
  (15 llamadas, 5 000 triángulos).~~ (Hecho en T26: los maestros lejanos, cada 2–4 fotogramas; `biome.update` 4,8 →
  2,3 ms en la isla, [maestros-s3.md](maestros-s3.md).)
- **Para T16 (cielo, muros, pinturas)**: dibujarlos es barato (~12 llamadas, < 1 000 triángulos). Solo las texturas: los
  lienzos de 2560 × 2048 suben ~0,2 s al entrar por primera vez y ocupan memoria de GPU; con mipmaps o a la mitad de
  tamaño en móvil se ahorra.
- **Carteles**: 48 llamadas (un sprite cada uno); juntarlos en un atlas o no dibujar los de más de ~300 m (ilegibles).
- **Edificios del santuario 1 desde un muro**: 50 llamadas y 283 000 triángulos; los muebles de pisos lejanos podrían
  tener su propio nivel de detalle.
- **Carga** (fuera de la nave): `filledHoles` de los pisos del santuario 1 (~3 s en desarrollo), `carpetStations`
  (~2 s), las sendas de la montaña (~2 s) y la muestra del terreno de la isla de las alturas (~3 s) son lo siguiente.
- **Al entrar**: aún se suben las geometrías y texturas de la nave en su primer fotograma (tras la pantalla de cambio de
  escena); se podría repartir en los primeros segundos fuera.

## T32 (2026-12-08): por qué se veía borroso y qué cuesta cada parte

Berón (D11): «el santuario 3 se ve borroso por la resolución dinámica. Mide con números qué cuesta: isla, humanos,
árboles, maestros y logarithmicDepthBuffer»; «¿subiría si retiramos la isla de dentro de la pirámide?, ¿y si retiramos
algún humano?».

**Por qué borroso.** La regla de T17 bajaba el `pixelRatio` hasta 1 (un tercio de los píxeles del iPhone, que tiene 3)
con dos segundos por encima de 40 ms, y solo volvía a subir con seis seguidos por debajo de 22 ms (45 fps). Al entrar en
la nave los primeros segundos suben al teléfono la geometría y las texturas (fotogramas de 50–200 ms, que contaban): bajaba
ahí y, con el teléfono a 25–40 fps, ya no subía nunca. Además bajaba aunque la lentitud fuera de CPU (la fauna, las
llamadas), donde menos píxeles no ganan nada y solo emborronan.

**Qué cuesta cada parte** (`--partes` y `--ab`, iPhone 13 emulado, `pixelRatio` 2, las cuatro vistas; la nave entera
dibuja 122–290 llamadas y 603 000–932 000 triángulos):

| Parte | Llamadas | Triángulos | GPU (SwiftShader) | CPU propia por fotograma |
| --- | --- | --- | --- | --- |
| **Árboles colosales** | 15–22 | **333 000–493 000** (53–66 %) | **−37 a −62 %** escondidos (salvo desde la isla, −7 a −13 %) | — (su LOD < 0,1 ms) |
| Isla (hierba y plantas del Carbonífero) | 9–18 | 13 000–50 000 | −27 a −51 % **desde la isla** (plantas que llenan la pantalla); de lejos, dentro del ruido | — |
| Humanos (16 entrenadores, ~21 mallas cada uno cerca) | 2–20 | 10 000–47 000 | dentro del ruido (≤ 15 %) | 0,2–0,6 ms |
| **Maestros** | 3–4 | 24 000 | dentro del ruido | **3–12 ms** (`maestros.update`: lo más caro de la CPU tras el render) |
| Insectos naturales (cadena de la nave, T26 los quita) | 0 (no se dibujan con maestros) | 0 | 0 | 0,2–0,6 ms (`life.tick`) |
| `logarithmicDepthBuffer` | 0 | 0 | dentro del ruido en SwiftShader | — |
| `pixelRatio` 2 → 1,5 / → 1 | 0 | 0 | −19 a −36 % / −49 a −62 % | — |

CPU del hilo principal por fotograma, todo junto: 7–24 ms (`renderer.render` 4–10, fauna 3–12, casi toda de los
maestros). Madera de los árboles en PBR (`MeshStandardMaterial`): desde el pie de un árbol, ~37 % del tiempo de GPU; en
Lambert, 13 % menos del fotograma.

**Qué números fiar.** Las llamadas y los triángulos son los del teléfono (fiables). Los tiempos son de SwiftShader (GPU por
software en una máquina de 2 núcleos compartida con otros agentes): solo relativos, con ±20–30 % de ruido entre rondas;
fiables solo los efectos grandes y repetidos en dos tandas (árboles, `pixelRatio`, la isla vista de cerca, la CPU de los
maestros). La profundidad logarítmica no se puede medir aquí: SwiftShader no tiene el descarte de lo tapado (HSR) de la
GPU de Apple, que es lo que apaga escribir la profundidad en cada píxel; en el iPhone es probablemente lo que más cuesta
con las hojas solapadas.

**Respuestas.** ¿Qué afecta tanto? Los árboles colosales (la mitad o más de la GPU y de los triángulos) y, en la CPU, los
maestros; el `logarithmicDepthBuffer`, en el iPhone. ¿Subiría quitando la isla? Solo mirando a la isla (sus plantas de cerca):
de lejos casi nada (≤ 18 llamadas, ≤ 50 000 triángulos). ¿Y quitando humanos? Poco: cada uno son ~21 llamadas de cerca y una
de lejos, < 1 ms de CPU entre todos; no compensa quitarlos.

**Qué se cambió** (sin quitar nada de la nave):

1. **Resolución dinámica** (`resolucion-dinamica.ts`, `stepResolution`): baja solo por encima de **45 ms** (< 22 fps),
   **nunca por debajo de 1,5** (la mitad de los píxeles del iPhone, no un tercio), y cada bajada es **una prueba**: si la
   siguiente ventana no gana un 10 %, la lentitud no eran los píxeles, vuelve a la nitidez y no lo intenta en un minuto.
   Sube con seis segundos por debajo de 30 ms (antes 22). Los segundos tras un cambio de escena y los primeros 5 tras la
   carga no cuentan (`DynamicResolution.pause`).
2. **Profundidad invertida** (`depthOptions`: `reversedDepthBuffer` con `EXT_clip_control`, Safari 17.4+ en iOS y Chrome
   122+): no escribe la profundidad en cada píxel, así la GPU de Apple vuelve a descartar lo tapado antes de sombrearlo; sin
   la extensión three.js cae en la logarítmica de antes. En el iPhone el búfer de profundidad de WebGL es flotante (Metal
   no tiene 24 bits en iOS), y la invertida da precisión de sobra a lo lejos; en SwiftShader las capturas son iguales (sin
   parpadeos). `?profundidad=log` en una página de prueba deja la de antes para comparar.
3. **Madera de los árboles en Lambert** (`s3-giant-trees.ts`): corteza gris rugosa sin metal ni mapa de entorno, se ve
   igual; −13 % del fotograma desde el pie de un árbol (SwiftShader).
4. **Niebla de la nave del oscuro del espacio** (`HALL_SKY` 0x0a0d1c, de 1200 a 4800 m; antes crema de 900 a 3600 m, que
   aclaraba lo lejano sobre el espacio de T24); y el alcance de la niebla ya no se pierde al pasar por el agua
   (`UnderwaterView.setSky` lleva el alcance: antes la nave se quedaba con 900–5200 m de fuera).

Nitidez: [antes con `pixelRatio` 1 (al bajar) y ahora con 2](../screenshots/s3t32-nitidez-antes-despues.jpg), muelle sur.

**Lo que queda** (recomendaciones):

- ~~**Maestros** (T26, su archivo `s3-maestros.ts`): 3–12 ms de CPU por fotograma: actualizar los lejanos (> 150 m) uno de
  cada 2–4 fotogramas; con los insectos naturales fuera se ahorran además 0,2–0,6 ms.~~ (2026-12-09: hecho en T26,
  [maestros-s3.md](maestros-s3.md).)
- ~~**Árboles**: siguen siendo la mitad de la GPU; las hojas (228 000 triángulos) a más de ~500 m como impostor, si el
  teléfono lo pide tras estos cambios.~~ (2026-12-09: ya no, T37: 13–30 % de los triángulos; T52: ~36 600 todos.)
- **Medir en el iPhone de Berón** con `?prueba`: `codeshipS3.dynRes.pixelRatio` y `codeshipS3.renderer.capabilities.reversedDepthBuffer`.

## T35 (2026-12-09): el rombo, sin isla ni muelles

Medido con `tools/rendimiento-nave.mjs` (sus vistas «isla» y «muelle-sur» pasan a «centro» y «borde-tunel»): llamadas
130 → 66, 252 → 246, 122 → 122 y 289 → 284; triángulos 598 k → 401 k, 780 k → 748 k, 745 k → 739 k y 932 k → 924 k.
En la escena de dentro, 198 → 197 mallas y 1,60 M → 1,16 M triángulos: se van las plantas del Carbonífero (~440 k), la
hierba de la isla y los muelles; la mitad de abajo del rombo cuesta 3 llamadas, ~5 700 triángulos y un lienzo de 1024²
(`adapters/three/s3-rombo.ts`). Detalle: [montana-hueca.md](montana-hueca.md) «Rendimiento».

## T37 (2026-12-09): los cedros, sin hojas ni flores

Los árboles colosales pasan de glicinias (madera, ~19 000 bloques de hojas y ~16 600 racimos con nivel de detalle) a
cedros del Líbano ([montana-hueca.md](montana-hueca.md)): por árbol, ~610 bloques de madera fundidos en una malla y
~180 placas planas del follaje instanciadas, **dos llamadas y ~9 500 triángulos**; los siete, ~67 000 (prueba:
`rendimiento-nave.test.ts`, < 150 000 y 2 llamadas por árbol). Ya no hay racimos que reordenar al mover la cámara
(`GiantTrees.update` retirado). La vista «arbol» de `tools/rendimiento-nave.mjs` sigue al cedro de Ciencias en su sitio
nuevo (a 320 m del centro).

Medido con `tools/rendimiento-nave.mjs --partes` (SwiftShader, pixelRatio 2), antes → después:

| Vista | Llamadas | Triángulos | Los árboles: llamadas | Los árboles: triángulos | GPU ms |
| --- | --- | --- | --- | --- | --- |
| centro | 66 → 67 | 401 k → 225 k | 8 → 9 | 235 k → 58 k | 194 → 170 |
| borde-tunel | 246 → 254 | 748 k → 340 k | 21 → 13 | 489 k → 67 k | 346 → 298 |
| arbol (otro sitio) | 123 → 35 | 739 k → 142 k | 22 → 8 | 489 k → 44 k | 445 → 124 |
| piso-muro | 287 → 293 | 934 k → 515 k | 19 → 15 | 488 k → 67 k | 375 → 331 |

Los árboles pasan de la mitad o más de los triángulos de cada vista a ~13–30 %. Las llamadas de la escena suben un poco
en dos vistas porque, más cerca del centro, entran más cosas en pantalla a la vez (tarima, pisos de enfrente).

## T43 (2026-12-09): cedros sin placas, sin tarima ni Carbonífero

D32 quita las placas del follaje de los cedros y pone dos ramillas finas por rama (cada rama, un solo bloque; los brazos,
en bloques algo más largos; las ramillas, sin sus dos tapas: 8 triángulos). Los siete: **58 600 triángulos y 7 llamadas**
(antes 66 800 y 14; prueba: `rendimiento-nave.test.ts`, < 67 000 y una llamada por árbol). D33 quita la escena del
Carbonífero (vacía desde T35) y su cadena, y la de las plantas de la nave que solo contaba el censo; D34, la tarima del
centro con su escuela y sus muebles (una malla instanciada; queda la de los nidos). La vista «centro» de
`tools/rendimiento-nave.mjs` pasa de la estación de la tarima al lago bajo el panal (no se compara).

Medido con `tools/rendimiento-nave.mjs` (SwiftShader, pixelRatio 2), antes → después:

| Vista | Llamadas | Triángulos | CPU ms | GPU ms |
| --- | --- | --- | --- | --- |
| borde-tunel | 252 → 234 | 344 k → 334 k | 12,3 → 9,4 | 448 → 297 |
| arbol | 36 → 33 | 140 k → 134 k | 7,6 → 7,4 | 198 → 159 |
| piso-muro | 287 → 275 | 508 k → 495 k | 12,4 → 17,9 | 298 → 458 |

(Los tiempos de SwiftShader varían mucho de una pasada a otra; las llamadas y los triángulos son los del móvil.)

## T46 (2026-12-10): la esfera (D36)

La nave pasa del rombo a una esfera de 1025 m ([montana-hueca.md](montana-hueca.md) «La esfera»): el cielo de muros y
caras (~6 400 triángulos) y la mitad de abajo del rombo (~5 700) pasan a dos semiesferas de 32 × 96 (~6 100 cada una, una
llamada cada una); los cedros, ~823 m de alto en vez de ~604, alargan sus bloques y sus ramas en proporción
(`CEDRO.blocks`): los siete siguen por debajo de 67 000 triángulos y una llamada cada uno (`rendimiento-nave.test.ts`). Los
pisos se apilan en el medio de cada lado: desde la vista «piso-muro» se ven muchos menos; desde el centro y desde las
compuertas, mirando al norte, la pila del norte (el piso especial y Servicios) queda delante.

Medido con `tools/rendimiento-nave.mjs` (SwiftShader, pixelRatio 2), las dos compilaciones seguidas, sin otra carga,
antes → después:

| Vista | Llamadas | Triángulos | GPU ms |
| --- | --- | --- | --- |
| centro | 71 → 246 | 274 k → 334 k | 380 → 262 |
| borde-tunel | 238 → 278 | 353 k → 419 k | 418 → 313 |
| arbol (su cedro, en su sitio nuevo) | 34 → 32 | 134 k → 141 k | — |
| piso-muro | 275 → 106 | 495 k → 400 k | 437 → 282 |
| **la peor vista** | **275 → 278** | **495 k → 419 k** | **437 → 313** |

La peor vista queda igual en llamadas (dentro del presupuesto de 400) y mejor en triángulos y en GPU. `buildLayout`
tarda ~1,3× lo de antes (el anillo de sólidos de la pared y los tramos de `floorWay` que miran las cosas).

## T51 (2026-12-11): sin alfombras, los pisos en esferas de cristal (D42, D43)

Fuera las estaciones de alfombras (cada una con su andén, sus dos alfombras y su planetario) y las repisas de la pared;
entran las 20 esferas de los pisos ([montana-hueca.md](montana-hueca.md) «Los pisos en esferas»): tres llamadas para
todas (cáscaras de 40 × 24 sin el hueco de la puerta, aros de las puertas, suelos y bordes de cristal), ~67 000
triángulos, transparentes. Para andar, ~2 300 cajas del borde de cristal y ~1 070 tiras del suelo de cristal (escala 1,5);
`buildLayout` tarda lo mismo (~1,7 s en `node`, sin los carriles de las alfombras). Cada vuelo planeado, ~0,1 ms.

Medido con `tools/rendimiento-nave.mjs` (SwiftShader, pixelRatio 2; con un recorrido PX corriendo a la vez: los ms no
se comparan), T46 → T51:

| Vista | Llamadas | Triángulos |
| --- | --- | --- |
| centro | 246 → 209 | 334 k → 380 k |
| borde-tunel | 278 → 265 | 419 k → 455 k |
| arbol | 32 → 32 | 141 k → 197 k (las esferas detrás de su cedro) |
| piso-muro → piso-esfera (el rellano del piso 1 de los Campos, mirando al centro) | 106 → 112 | 400 k → 427 k |
| **la peor vista** | **278 → 265** | **419 k → 455 k** |

Menos llamadas (las estaciones eran varias cada una) y ~36 000 triángulos más en la peor vista: dentro del presupuesto
de 400 llamadas.

**Con T50 y T52 fusionados** (el centro galáctico, los cedros de la pared, las esferas-piso y sin alfombras ni raíces a
flote), la misma herramienta, el 2026-12-11: centro 211 llamadas y 351 k triángulos; borde-tunel **286** y **475 k** (la
peor vista; T50 solo, con las estaciones, 313 y 461 k); arbol 25 y 62 k; piso-esfera 140 y 447 k. Dentro del presupuesto.

## T50 (2026-12-10): el centro galáctico (D43)

Los murales de la pared (una malla con un atlas de 3072 × 1536 dibujado al cargar, ~10 000 triángulos y sus órbitas de
hilo) pasan a Sagitario A\* en el centro y el sistema solar en esferas con estatuas ([montana-hueca.md](montana-hueca.md)
«El centro galáctico»): el agujero negro, 3 llamadas (sombra, anillo y disco, sin texturas); cada esfera, sus estatuas en
una geometría (vertex colors, un sombreador propio que las ilumina desde el Sol) y su vidrio de luz sumada (sin ordenar);
Saturno, sus anillos; el brillo del Sol; los hilos de las órbitas y el camino del Sol; los nombres (sprites de 512 × 128).
Las ~200 estatuas, ~1 300 bloques: unos 50 000 triángulos.

Medido con `tools/rendimiento-nave.mjs` (SwiftShader, pixelRatio 2; nueva parte `centro` en `--partes`), T46 → T50, y lo
que cuesta el centro en cada vista (escondiéndolo):

| Vista | Llamadas | Triángulos | el centro: llamadas | el centro: triángulos |
| --- | --- | --- | --- | --- |
| centro | 246 → 251 | 334 k → 326 k | 6 | 2 k |
| borde-tunel | 278 → 313 | 419 k → 461 k | 29 | 41 k |
| arbol | 32 → 35 | 141 k → 131 k | 4 | 0 |
| piso-muro | 106 → 141 | 400 k → 441 k | 36 | 51 k |
| **la peor vista** | **278 → 313** | **419 k → 461 k** | **36** | **51 k** |

Dentro del presupuesto (400 llamadas, 1 M de triángulos). El tiempo de GPU del centro, en el ruido de SwiftShader con la
máquina cargada (±100 ms entre pasadas); su CPU, la de 9 cuerpos por fotograma (despreciable). La carga deja de dibujar el
atlas de los murales.

## T52 (2026-12-11): los cedros nacen de la pared (D44)

Fuera los siete cedros de pie en el lago (~8 400 triángulos y una llamada cada uno: 58 600 y 7); en su lugar, 20 cedros
que nacen de la pared ([montana-hueca.md](montana-hueca.md) «Árboles colosales»), cada uno de 75–210 bloques (bloques
el doble de largos, tres pisos de cuatro brazos y una ramilla por rama), y las siete raíces a flote de los edificios.
Todo va en **una malla por cara** hacia la que mira el pie (arriba, abajo y los cuatro lados): **6 llamadas y ~36 600
triángulos** (`rendimiento-nave.test.ts`: menos de 58 600 y 6 llamadas). Una cara fuera de pantalla no se dibuja.

Medido con `tools/rendimiento-nave.mjs --partes` (SwiftShader, pixelRatio 2; la vista «arbol» pasa al pie del cedro de
la abeja, mirando a su raíz y su copa), lo que cuestan los árboles en cada vista, antes (lo medido en T46, con los siete cedros; no en la misma tanda) →
después:

| Vista | Llamadas de la vista | Triángulos de la vista | Los árboles: llamadas | Los árboles: triángulos |
| --- | --- | --- | --- | --- |
| centro | 246 → 245 | 334 k → 310 k | 7 → 6 | 58,6 k → 36,4 k |
| borde-tunel | 278 → 273 | 419 k → 352 k | 7 → 6 | 58,6 k → 36,6 k |
| arbol (otro sitio) | 32 → 30 | 141 k → 123 k | — → 4 | — → 24,7 k |
| piso-muro | 106 → 99 | 400 k → 317 k | 7 → 6 | 58,6 k → 36,6 k |
| **la peor vista** | **278 → 273** | **419 k → 352 k** | | |

En GPU (SwiftShader, ruidoso), quitar los árboles ahorra 5–135 ms según la vista (antes, desde el pie de un cedro,
~37 % del tiempo). `colossalTrees` tarda ~0,15 s la primera vez (dos pasadas: la segunda con el sitio de la abeja).
