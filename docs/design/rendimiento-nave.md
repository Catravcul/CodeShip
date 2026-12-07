# Rendimiento de la nave (santuario 3, dentro de la montaña)

Berón, 2026-12-07 13:15: «¿Cómo podemos mejorar el rendimiento dentro de la pirámide?» (T17 de
[plan-2026-12-07.md](../plan-2026-12-07.md)). Se midió qué cuesta, se aplicó lo que más rinde sin cambiar lo que se ve
de cerca y se dejó un presupuesto para que no vuelva a subir. No se pierde nada del inventario
([santuario3-estructura.md](santuario3-estructura.md)): lo de lejos se dibuja más simple, nunca se quita.

## Cómo se mide

`node tools/rendimiento-nave.mjs [--url …] [--shots]` (sobre el build: `npx vite build --base=./ && npx vite preview
--port 4173`): iPhone 13 emulado, cuatro vistas fijas de la nave y, en cada una, llamadas de dibujo, triángulos,
programas, texturas, fps y el tiempo de CPU por fotograma de `renderer.render`, de la fauna (`biome.update`) y de los
entrenadores. **Falla si alguna vista pasa de 400 llamadas o de 1 000 000 de triángulos** (el presupuesto de la nave,
más estricto que el general de 600 y 2 000 k de [testing.md](../testing.md)). Además, `rendimiento-nave.test.ts` pide que
los siete árboles colosales vistos de lejos quepan en 550 000 triángulos (hoy ~490 000).

| Vista | Dónde | Mira a |
| --- | --- | --- |
| isla | estación de alfombras de la isla | al norte, por la isla |
| muelle-sur | muelle de la compuerta sur | al norte: toda la nave, los siete árboles |
| arbol | en el lago al pie del árbol de Ciencias | arriba, a su copa |
| piso-muro | estación del piso 1 de Campos (muro este, 12 m) | al centro: la peor vista |

En la nube Chromium dibuja con SwiftShader (por software, ~2 fps): sus fps y tiempos solo se comparan consigo mismos y
varían mucho con la carga de la máquina (otros agentes en paralelo). Las llamadas, los triángulos y los programas son
los del teléfono.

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
   El `pixelRatio` ya estaba limitado a 2.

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

- **Búfer de profundidad logarítmico** (`logarithmicDepthBuffer: true`): cada fragmento escribe su profundidad, y en la
  GPU de Apple (TBDR) eso apaga el descarte de lo tapado antes de sombrear (HSR): con los 19 000 bloques de hojas
  solapados, es probablemente lo que más cuesta en un iPhone. En SwiftShader no se nota (allí manda el número de
  vértices). El cambio limpio es profundidad invertida (`reversedDepthBuffer`, EXT_clip_control) con un búfer de
  profundidad flotante (render target + copia); sin búfer flotante, invertir no da precisión y saldrían parpadeos a lo
  lejos. Probar en el teléfono de Berón antes.
- **Hojas de los árboles** (228 000 triángulos): de lejos, menos bloques y más grandes cambia la silueta; mejor un
  impostor (una imagen por árbol y ángulo) a más de ~500 m, si hace falta.
- **Para T11 (fauna)**: `biome.update` llega a 11 ms por fotograma en el muelle sur (de 1 a 4 en el resto): actualizar
  los insectos lejanos (> 150 m) uno de cada 2–4 fotogramas y sus rutinas a menos frecuencia. Dibujarlos es barato
  (15 llamadas, 5 000 triángulos).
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
