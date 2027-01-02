# Three.js

### Una segunda cámara (la vista en directo) dibuja la escena tal como la dejó la vista principal

- **Síntoma:** en la vista en directo de un viaje, el módulo de aterrizaje se queda donde estaba la
  última vez que se vio la cabina.
- **Medido (código):** el modelo del módulo solo sigue al vuelo en la vista de cabina; `present()` en
  `main.ts` lo coloca a mano antes de `tripPreview.render`.
- **Cómo se evita:** antes de dibujar la escena con otra cámara, colocar todo lo que solo se actualiza
  en la vista principal.
- **Dónde:** `src/main.ts` (`present`), `src/adapters/three/trip-preview.ts`.

### Lo que se regenera (la estación que crece, los rieles, las trazas) se libera con `dispose`

- **Síntoma (hipótesis):** sin liberar, la memoria de GPU crece cada vez que la estación crece.
- **Medido (código):** `station-model.ts`, `station-interior.ts`, `ship-model.ts`, `wrath-view.ts` y
  `nano-net-view.ts` llaman a `geometry.dispose()` (y a `material.dispose()` donde el material es suyo).
- **Cómo se evita:** al reconstruir un modelo, `dispose` de geometrías y materiales propios; los
  materiales compartidos no.
- **Dónde:** los ficheros citados.

### Escala de 5 cm a 2 000 km en una sola escena: búfer de profundidad logarítmico

- **Hipótesis:** sin `logarithmicDepthBuffer` habría z-fighting entre la cabina (plano cercano 0,05 m)
  y el asteroide y la estación (plano lejano 2·10⁶ m).
- **Medido (código):** `main.ts` crea el renderer con `logarithmicDepthBuffer: true` y la cámara con
  `near = 0,05`, `far = 2e6`. El Sol y los planetas son impostores (docs/research/sistema-solar.md).
- **Cómo se evita:** no bajar `near` ni subir `far` sin mirar la profundidad. Sigue así en el santuario 6 (`main.ts`); la
  escena de los santuarios 2 y 3 usa la profundidad invertida desde T32 (entrada de abajo).
- **Dónde:** `src/main.ts`.

### Miles de piezas iguales: `InstancedMesh`

- **Medido (código):** las rocas cercanas, los cantos de Bennu, los cultivos, los peldaños y los
  asideros son `InstancedMesh`; las 5000 rocas lejanas son puntos en un solo draw call
  (docs/research/sistema-solar.md: el LOD cuesta ~0,3 ms cada 4 fotogramas).
- **Cómo se evita:** lo repetido entra como instancias; el presupuesto de llamadas de dibujo
  (600 por fotograma en general, menos en el 1 y en la nave) está en
  [rendimiento-nave.md](../design/rendimiento-nave.md) «Antes de añadir algo a una escena». Si de lejos se dibujan
  menos, se recorta el número de instancias en vez de esconderlas: lo que no se dibuja no se envía (el dragón de nubes,
  ~1 400 bultos en una malla, [dragon.md](../design/dragon.md)).
- **Dónde:** `asteroid-field.ts`, `asteroid-mesh.ts`, `interior/farm-deck.ts`, `interior/zero-g-body.ts`.

### Una lámina de puntos vista de canto no se ve si no es densa

- **Síntoma:** las olas internas del fondo (J1), una rejilla de 34 × 34 puntos de 9 cm en 150 m, no se veían: puntos
  sueltos sin forma de lámina, sobre todo con la niebla exponencial.
- **Medido:** 2026-12-15, Playwright iPhone 13 con SwiftShader (`src/fondo-hadal.ts` `capasOlas`): coloreados de rojo y
  de 1,5 m se veían en su sitio; la lámina se lee con ~2 m entre puntos (56 × 56 en 110 m), 0,3 m de tamaño con
  `sizeAttenuation` y tope de 5 px, y la rejilla desordenada con un hash por punto (con `i·φ mod 1` se ven filas).
- **Cómo se evita:** para enseñar una superficie con partículas, densidad alta cerca de la cámara (una rejilla que la
  sigue, como la nieve marina) en vez de pocas repartidas lejos.
- **Dónde:** `src/fondo-hadal.ts` (`OLA_LADO`, `OLA_ANCHO`).

### Lo quieto, fundido por material: una llamada por material, no por pieza

- **Síntoma:** cientos de llamadas de dibujo en una sala con muebles o bastidores hechos de muchas cajas.
- **Medido:** 2026-11-29, PX-30: juntas, tiras de luz y marcos de las escotillas juntos, de 653 a 412 llamadas en el
  soporte vital. Los edificios del santuario 1 dentro de la nave, cocidos por edificio y material: de 662 a ~400 en una
  sala (2026-11-29, CHANGELOG «recorridos del CI al día»).
- **Cómo se evita:** lo que no se mueve por separado se funde con `mergeGeometries` agrupado por material o color
  (`aerial-models.ts`, `s1-models.ts`); el color va en los vértices si hace falta.
- **Dónde:** `src/adapters/three/aerial-models.ts`, `s1-models.ts`, `interior/console-kit.ts`.

### Una figura articulada cuesta una llamada por pieza; de lejos, su doble fundido

- **Síntoma:** pocas personas en pantalla y muchas llamadas de dibujo.
- **Medido:** 2026-12-07 (T17): ~21 mallas por entrenador de cubos, 168–209 llamadas los de la nave (el 40 %); fundidos
  a más de 150 m (~15 px de alto), una llamada cada uno. T85 (2026-12-11): ~100 llamadas por forma humana de una
  entrenadora, por eso hay como mucho 5 a la vez, a menos de 70 m. Animar una figura cuesta ~2 µs por fotograma en el
  servidor (10–20 µs en un móvil, [microcosmos.md](../design/microcosmos.md)).
- **Cómo se evita:** lo caro es dibujar, no animar: una figura nueva lleva su doble fundido para lejos
  (`figura-lejana.ts`) o un tope de cuántas se dibujan cerca.
- **Dónde:** `src/adapters/three/figura-lejana.ts` (`TrainerCrowd.lod`), `rendimiento-nave.test.ts`.

### El nivel de detalle se decide por píxeles en pantalla, no por una distancia fija

- **Síntoma:** un cuerpo enorme que nunca se aleja «lo bastante» va siempre al máximo detalle.
- **Medido:** 2026-12-14 (T116): el dragón de nubes contaba largos de su figura y siempre dibujaba ~110 000
  triángulos; midiendo la bocanada media en píxeles físicos (≥ 24 px entera, ≥ 10 px sin coliflor…), ~66 000 desde los
  pisos. Los racimos de T17 pasaban a un bloque donde un escalón medía menos de dos píxeles.
- **Cómo se evita:** el umbral es un tamaño en píxeles de la pantalla del teléfono (con su `pixelRatio`), calculado cada
  fotograma o al moverse la cámara.
- **Dónde:** `src/modules/nubes/domain/cuerpo-nube.ts` (`detalleNube`), [dragon.md](../design/dragon.md).

### Una luz nueva recompila los materiales; los sombreadores se compilan tras la pantalla de carga

- **Síntoma:** tirones de cientos de ms al entrar en una escena o al encender algo por primera vez.
- **Medido:** 2026-12-07 (T17): al entrar en la nave se compilaban 29 sombreadores; con `compileAsync` tras la pantalla
  de carga, 0. Los primeros segundos tras un cambio de escena suben geometría y texturas: fotogramas de 50–200 ms (T32).
- **Cómo se evita:** sin luces ni sombras nuevas (un destello es brillo del propio material, como el del dragón);
  la escena nueva pasa por `warmUp` antes de verse; lo que mide fotogramas descuenta los primeros segundos tras cargar
  (`DynamicResolution.pause`).
- **Dónde:** `src/adapters/three/precalentar.ts`, `resolucion-dinamica.ts`, `src/aerial-sanctuary.ts`.

### La profundidad logarítmica apaga el descarte de lo tapado en la GPU de Apple; la invertida no

- **Hipótesis:** `logarithmicDepthBuffer` escribe la profundidad en cada píxel (`gl_FragDepth`), y la GPU de Apple deja
  de descartar lo tapado antes de sombrearlo (HSR); con hojas o capas solapadas sería lo que más cuesta en el iPhone. No
  se puede medir en SwiftShader (no tiene HSR): en T32 salió dentro del ruido.
- **Medido (código):** desde T32 (2026-12-08) la escena de los santuarios 2 y 3 pide `reversedDepthBuffer` donde hay
  `EXT_clip_control` (Safari 17.4+, Chrome 122+) y cae en la logarítmica sin ella; las capturas son iguales.
  `?profundidad=log|normal` la cambia para comparar; `codeshipS3.renderer.capabilities.reversedDepthBuffer` dice cuál hay.
- **Cómo se evita:** una escena nueva de gran escala usa `depthOptions` y no la logarítmica a secas.
- **Dónde:** `src/adapters/three/resolucion-dinamica.ts` (`depthOptions`), `rendimiento-nave.test.ts`.

### El coste de GPU sigue a los píxeles y al material: `pixelRatio` y Lambert

- **Medido:** 2026-12-08 (T32, `rendimiento-nave.mjs --ab`, SwiftShader): `pixelRatio` 2 → 1,5 ahorra 19–36 % de la GPU y
  → 1, 49–62 %; la madera de los árboles en Lambert en vez de `MeshStandardMaterial`, 13 % del fotograma desde el pie
  de un árbol, igual a la vista. Bajar el `pixelRatio` cuando la lentitud es de CPU no gana nada y emborrona: así se veía
  borroso el santuario 3.
- **Cómo se evita:** `pixelRatio` como mucho 2; la resolución dinámica baja un paso solo por encima de 45 ms, nunca de
  1,5, y vuelve si la bajada no gana un 10 %. Materiales sin metal ni mapa de entorno donde no se note.
- **Dónde:** `src/adapters/three/resolucion-dinamica.ts` (`stepResolution`), [rendimiento-nave.md](../design/rendimiento-nave.md) §T32.

### Una persona pesa por su pelo, y un tope «los n más cercanos» con margen de distancia no es un tope

- **Síntoma:** los mundos abiertos iban lentos en el móvil sin nadie cerca; parecían las sombras (no hay ninguna en tiempo real).
- **Medido:** 2027-01-02, contando triángulos de cada hijo de la escena. 977 000 de los 2,1 millones del oasis eran la gente:
  melenas de 70 000 a 270 000 triángulos. El tope de diez enteros dejaba seguir a quien ya lo estaba hasta unos metros más
  lejos, y un corro visto desde fuera está entero a la misma distancia: se quedaban todos.
- **Cómo se evita:** el margen va en el orden (quien estaba cuenta un 10 % menos), nunca en la cuenta; y el pelo, aligerado a
  partir de unos metros. `bakeFigure` no pone la piel en su postura: una malla con huesos necesita `applyBoneTransform`, y antes
  `updateMatrixWorld`, porque `updateWorldMatrix` no renueva `bindMatrixInverse`.
- **Dónde:** `settings/domain/detalle.ts` (`enteros`), `adapters/three/persona-ligera.ts`, [rendimiento-mundo.md](../design/rendimiento-mundo.md).
