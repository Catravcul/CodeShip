# Nubes de los santuarios 1 y 3 (D8, T29, 2026-12-08)

Berón (D8): «nubes en los santuarios 1 y 3.» Nubes reales para el clima de cada uno, baratas de dibujar en el móvil.
Dentro de la pirámide del 3 no hay nubes (es el espacio, D2): solo fuera de la montaña. **Desde D62 (2026-12-11) el 3 está
sobre las nubes**, desde D73 alrededor de la cumbre, con el mar de agua (abajo); la nave, sin nubes, pasa al santuario 2 (D61).
**Desde D110–D113 (T88, T89, 2026-12-13) el 3 son dos escenas**: en el reino (~40 km) los pisos ya no van sobre nubes y
abajo está el mar de nubes; en la isla, las del Karakórum y la capa de nubes encima (ver el final).

## Qué nubes y por qué (todas **reales**, con su fuente en `modules/nubes/data/nubes.ts`)

| Santuario | Nube | Dónde | Por qué / fuente |
|---|---|---|---|
| 1 · Antártida | **Estratocúmulos** | Capa rota a 1 150–1 390 m (desde T39, por el globo de 944 m): 22 celdas de 450–800 m con cielo entre ellas | Las nubes bajas son las más frecuentes en la costa antártica y el océano Austral (Bromwich et al. 2012, *Rev. Geophys.* 50, RG1004); bancos de elementos redondeados con huecos (Atlas Internacional de Nubes de la OMM) |
| 1 · Antártida | **Altoestratos** | 6 láminas gris azuladas de 1,1–1,6 km a 2,2–2,5 km | Nube media de los frentes del océano Austral; en las regiones polares el piso medio va de 2 a 4 km (OMM, «Levels») |
| 3 · Karakórum | **Lenticulares** (altocúmulos lenticulares) | 3 lentes apiladas sobre la cumbre, algo al este | Ondas de montaña a sotavento: lentes lisas, a veces apiladas, quietas mientras dura el viento (OMM, «Lenticularis», «Orographic influence on the leeward side») |
| 3 · Karakórum | **Nube estandarte** | Pegada a la cumbre por el este, 300 m a favor del viento, más gruesa cuanto más lejos | Se forma a sotavento de cumbres empinadas (Schween et al. 2007, *ACP* 7, 2047; Voigt y Wirth, Maguncia) |
| 3 · Karakórum | **Cúmulos orográficos** | 5 en la ladera oeste (barlovento), a 170–330 m de la cumbre y 18 m sobre el suelo | El aire forzado a subir por la ladera se condensa (OMM, «Orographic influence on the windward side») |

- **Viento del oeste en el 3**: las perturbaciones del oeste traen la nieve del Karakórum en invierno (Kapnick et al.
  2014, *Nature Geoscience* 7, 834): barlovento al oeste, estandarte y lentes al este.
- **Escala**: el 1 es de tamaño real (1 m = 1 m); en el 3 las nubes van a la escala de la montaña (1 m de altura = 9 m
  reales, `data/bioma-island.ts`): la lente más baja a 75 m sobre la cumbre (≈ 700 m reales).
- **Quietas en el 3, a la deriva en el 1**: las del 3 están ancladas a la cumbre (lentes y estandarte no se mueven
  mientras sopla el viento); las del 1 son un mosaico de 6 km que se repite alrededor de ella y deriva a 4 m/s (nuestro).
- **Sobre todo lo que ella alcanza** en el 1: el globo (656 m desde T27), el cielo de las alfombras sobre él (665 m), las
  copas y la vista del mapa (420 m): base a 1 150 m (T39: el globo cabeza de pulpo mide 944 m) (la prueba lo mide contra el globo tal como se construye).

## El 3: los pisos en nubes alrededor de la cumbre (D62, T62; D73–D76, T67, 2026-12-11)

Berón (D62): «sanctuary3 debería ser temática de aire… pasamos los pisos a sus propias nubes, y los edificios árbol y
demás estructuras que veo sobre el mar también deben migrarse a nubes». Y (07:29, D73–D76): «las nubes deben estar todas
alrededor de la punta de la montaña; los edificio-árbol se supone que se desmontan, y sus pisos que no estén vacíos
pasan a nubes; las nubes ya ofrecen un suelo adecuado… la pista de aterrizaje también… pasa a una nube; podemos tener
nubes colosales para estructuras grandes… el agua que rodeaba la isla se convirtió en nubes y eso no está contemplado,
debe volver a ser agua». Datos en `data/nubes.ts` (`SOBRE_LAS_NUBES`, `cieloSobreLasNubes`), formas en
`domain/nubes.ts` (`cumuloBajoPiso`, `nubeRodillo`), dónde va cada una en
[`aerial-sanctuary/data/pisos-nube.ts`](../../src/modules/aerial-sanctuary/data/pisos-nube.ts) (detalle:
[santuario3-estructura.md §4b](santuario3-estructura.md)).

| Qué | Nube (real) | Cómo | Fuente / etiqueta |
|---|---|---|---|
| Bajo cada piso (20), en una corona de 640 m alrededor de la cumbre, a 400–470 m | **Cúmulo** (mediocris) | Cima plana justo bajo el suelo del piso (se anda; el piso **sin losa**; desde D105 su borde en bultos, no un disco), un cerco de 16 bultos redondos en su borde, cuerpo de bultos a toda la hondura, base plana y gris; 70–95 m de hondo (0,6–0,9 km reales a la escala 1:9 de la montaña) | OMM, «Cumulus», «Mediocris»; que sostenga un piso, **ficción** |
| La abeja (D64), en la corona junto a la cima de Ciencias, cima a 500 m | **Cúmulo congesto** | Más hondo (280 m) que ancho | OMM, «Congestus» |
| Casquetes de la lanzadera y del parque, plataforma de tripulación (anillo de 1 050 m, 330–360 m) | **Nubes colosales** (congesto, cumulonimbo calvo) | El mismo cúmulo, de 170–240 m de hondo y hasta ~270 m de radio (2–3 km reales) | OMM, «Congestus», «Calvus»; **ficción** que sostengan una estructura |
| Muelle aéreo, control de misión y control de energía (mismo anillo, 380–390 m) | **Cúmulo** | 85–90 m de hondo | Igual |
| La pista de hielo azul (3 km) y su plataforma con el Il-76MDK, 1 300 m al norte de la cumbre, a 340 m | **Nube en rodillo** (volutus, la Morning Glory) | Un tubo largo: una fila de bultos cada ~100 m bajo toda la pista, su cima plana (se anda) y su vientre gris; 110 m de hondo | OMM, «Volutus»; **ficción** |

- **El mar vuelve a ser agua** (D76): fuera el mar de nubes de T62 (el plano del mar blanco con lomas) y los bancos de
  estratocúmulo alrededor de las bases (no se pidieron). Si ella cae al mar, **nada** como en los otros niveles (T62
  lanzaba «Volar» solo al tocarlo).
- **Si ella cae de una nube**: andando no cae: su borde la para como el de una isla (no se salta más de 10 m,
  `montana.ts` `dropLimit`); la cima de cada nube alrededor de su cubierta también se anda (suelos `…:cubierta-n`).
- **Barato**: todas las nubes van en **la misma malla instanciada** que las del Karakórum (**1 llamada**; ≤ 1 000
  instancias, `data/nubes.test.ts`), más 1 llamada de las cimas planas (`adapters/three/s3-pisos-nube.ts`: discos y el
  rectángulo de la pista, fundidos). Las losas de los pisos, las cubiertas de lo que se subió a nubes, los troncos y los
  ascensores ya no se dibujan.

## Dibujo (barato)

`adapters/three/nubes.ts` (`Nubes`, `nubesS1`, `nubesS3`); forma pura en `modules/nubes/domain/nubes.ts` (celdas,
lentes, estandarte, orográficas, el mosaico que se repite: `wrapAround`).

- Cada santuario: **1 malla instanciada = 1 llamada de dibujo**; cada bocanada es una instancia de un mismo elipsoide de
  **140 triángulos** (esfera de 14 × 6), opaco, **sin transparencias** ni texturas.
  - Santuario 1: 144 instancias = **~20 200 triángulos** (medido en vivo, con y sin nubes en la misma vista: +1 llamada, ~+20 000 triángulos).
  - Santuario 3: 36 instancias = **~5 000 triángulos** (medido: +1 llamada, +5 040 triángulos); en la raíz `fuera`, así
    que dentro de la montaña no se dibujan.
- Luz: Lambert con las luces de la escena (en el 1, el día, el atardecer y la noche las tiñen solas) más un brillo propio
  (`glow`, la luz que dispersa una nube) por el gris de cada bocanada: su base es gris y nunca negra como una piedra; de
  noche el brillo baja con la luz del cielo (`update(dt, camera, hemi.intensity / 1.4)`).
- Niebla propia: en el 1 la del suelo acaba a 1,4 km; las nubes la usan a un tercio de la distancia (`fogScale` 0,33) y
  se funden con el color del cielo hacia los ~4 km en lugar de desaparecer o recortarse.

## Un cuerpo de nube con rayos (D149, T114)

El dragón del 3 está hecho de nube: `domain/cuerpo-nube.ts` rellena cada bloque de un esqueleto de la librería de
morfología con bocanadas (con su coliflor, como un cúmulo congesto) y `domain/rayos.ts` da sus destellos (descarga
intranube de 0,2 s con 3–4 golpes, a intervalos al azar deterministas) y la forma quebrada de cada rayo; lo real, en
`data/rayos.ts` (NOAA NSSL). Se dibuja como el cielo (una malla instanciada, Lambert, opaca, con su brillo propio) en
`adapters/three/cuerpo-nube.ts`. Su boca llena de rayos (D159, T122: la luz de dentro que late con los destellos y los
arcos entre colmillos): `domain/boca.ts`. Detalle: [dragon.md §Su aspecto](dragon.md#su-aspecto-de-nubes-y-eléctrico-d149-t114).

## Pruebas

`modules/nubes/domain/nubes.test.ts` (capas deterministas, entre su base y su techo, planas, con cielo entre celdas
también al repetirse; lentes sobre la cumbre y a sotavento; estandarte a sotavento, pegado a la cumbre y creciendo;
orográficas a barlovento y separadas del suelo) y `data/nubes.test.ts` (fuentes; el 1 en los pisos polares de la OMM y
sobre los 420 m; el 3 con viento del oeste, todo junto a la cumbre y lejos de la nave; ≤ 160 y ≤ 60 instancias; D62: el
cúmulo bajo cada piso con su cima bajo el suelo y 70–95 m de hondo; D73–D76: las colosales y la de rodillo, sin
estratocúmulos (ni mar de nubes ni bancos), ≤ 1 000 instancias en total).

## Capturas

![Santuario 1: estratocúmulos y altoestratos de día, al atardecer y de noche](../screenshots/s1t29-nubes-antartida.jpg)
![Santuario 3: lentes sobre la cumbre, estandarte al este y cúmulos orográficos al oeste](../screenshots/s3t29-nubes-karakorum.jpg)
![Santuario 3 (D73–D76): las nubes con los pisos alrededor de la cumbre, las de las estructuras más fuera, el mar de agua](../screenshots/s3t67-nubes-alrededor-cumbre.png)
![Santuario 3 (D74): la pista de hielo azul con el Il-76MDK en su nube en rodillo](../screenshots/s3t67-pista-nube-rodillo.png)
Antes (T62, retirado): ![Santuario 3 (D62): los pisos sobre sus nubes al sur, sobre el mar de nubes](../screenshots/s3t62-pisos-en-nubes.png)

## Pendiente

- El tiempo no cambia: siempre el mismo cielo (sin días cubiertos, ventisca ni cielo despejado).
- El 3 no tiene día y noche (su cielo es fijo); las nubes tampoco.
- Desde muy cerca (en vuelo dentro de una nube) las bocanadas se ven por dentro como nada: no hay niebla de nube. En el
  3, desde T80 los vuelos rodean el cuerpo de la nube de cada piso (`cuerposDeNube`: una bola sin puerta bajo su burbuja,
  tan honda como su cúmulo; antes 143 de 1326 vuelos entre entradas y perchas la cruzaban).
- Desde T80 la cima de la nube en rodillo tiene forma de nube (`contornoNube`: bultos redondos alrededor de la pista),
  no un rectángulo.

![La cima de la nube en rodillo con su borde de bultos (T80)](../screenshots/t80-s3-cima-rodillo.jpg)

## D105 (T84): sin anillos alrededor de los pisos

Berón (2026-12-11 18:19): «los anillos de pisos del 3 pasan a ser nubes». Interpretado así (visto en vivo): la cima de
cada nube de piso era un **disco blanco plano** (`CircleGeometry`) más ancho que el piso, sobre un bulto plano del
cúmulo; de cerca y de lejos se leía como un aro o plato rígido alrededor de cada piso. Ahora la cima tiene el contorno
de una nube (`nubes/domain/nubes.ts` `contornoNubeRedonda`, `aerial-sanctuary/data/pisos-nube.ts` `cimaDeNube`: todo el
suelo del piso dentro y bultos de ~0,3 del radio que salen hasta un bulto más) y el cúmulo acaba en un cerco de
`BORDE_BULTOS` (16) bultos redondos que asoman bajo ella (`cumuloBajoPiso`), así que de lado se ve el borde de una nube,
no el canto de un plato. Lo mismo las nubes redondas de las estructuras del anillo de 1 050 m. Sin llamadas de dibujo de
más (los bultos son instancias; la cima, ~120 triángulos por piso). Pruebas: `nubes.test.ts` (D105), inventario §4b.

![Antes (el disco, un anillo alrededor del piso) y después: la cima y el borde de nube (iPhone 13)](../screenshots/t84-pisos-nube-sin-anillos.png)

## D142 (T109, 2026-12-14): el cielo de la isla, cubierto y realista

Berón (2026-12-14): «el cielo de la isla está raro, ¿es realista? ¿Por qué no es de nubes como el mar de nubes bajo el
reino de las nubes?». Antes era un plano gris liso con agujeros redondos de cielo claro (una textura de lienzo) y el
cielo del horizonte azul claro, de día despejado: nada de eso se ve bajo una capa de nubes.

| Qué | Cómo | Fuente / etiqueta |
|---|---|---|
| **Qué nube es** | Una lámina con la base a 10,8 km y la cima a 12 km sobre el trópico: un **altoestrato** que llega al piso alto (en el trópico el piso medio va de 2 a 8 km y el alto de 6 a 18); visto desde abajo, una lámina gris o azulada, estriada o uniforme, con partes que dejan ver el Sol como tras un vidrio esmerilado (variedad *translucidus*), sin halo | OMM, Atlas Internacional de Nubes, «Altostratus», «Translucidus» y los pisos: **real**; que la capa sea una lámina continua a esa altura, **nuestro** (la escala 1:9 de la isla) |
| **El mismo mar de nubes** | Su patrón es el del mar de nubes que se ve desde el reino (`data/reino-nubes.ts` `MAR_DE_NUBES`, el mismo GLSL `MAR_DE_NUBES_GLSL` en `adapters/three/reino-cielo.ts`): mismas celdas (~22 km, detalle de ~4 km) y mismos huecos sobre el mismo plano; donde desde arriba hay un hueco al mar, desde abajo hay un hueco al cielo, con el azul hondo de 12 km | **nuestro** (el patrón) |
| **Cómo se ve** | Gris claro donde es fino (la luz pasa) y gris oscuro donde es espeso; ondulaciones de ~1 km y estrías a lo largo del viento (del oeste); el Sol, un brillo difuso donde la nube es fina | OMM (las variedades *undulatus*, *translucidus*, *opacus*): **real** el aspecto |
| **La luz del cielo cubierto** | La base es más clara en el cénit que hacia el horizonte (L(θ) = Lz (1 + 2 sen θ)/3, el cielo cubierto normalizado de la CIE, suavizado); horizonte y niebla grises (`HORIZONTE_ISLA`); el Sol más débil (1,05) y más luz del cielo entero (1,55): luz difusa | CIE S 011/E:2003 (ISO 15469); Moon y Spencer 1942: **real** la ley; los números de la luz, **nuestros** |
| **Dibujo** | Un plano de 40 km a 1 200 m con su sombreador (1 llamada, sin texturas); se funde con el horizonte de 1,5 a 6,8 km | — |

![La isla bajo su cielo cubierto (iPhone 13)](../screenshots/t109-isla-cielo-cubierto-dragon.jpg)

## D110–D113 (T88, T89, 2026-12-13): el mar de nubes del reino y la capa sobre la isla

Berón (2026-12-12): «el reino se recrea a ~40 km… abajo solo el mar de nubes (~12 km) y, entre sus huecos, el mar y los
continentes»; «El mar de nubes es la puerta»; «Los pisos dejan las nubes».

| Qué | Dónde | Cómo | Fuente / etiqueta |
|---|---|---|---|
| **Mar de nubes** visto desde el reino | Cima a 12 km sobre el mar, 28 km bajo los pisos; un 22 % de huecos | Una sola pasada a pantalla completa detrás de todo (`adapters/three/reino-cielo.ts` `CieloReino`): cada píxel busca su rayo contra la esfera de la Tierra (6 371 km) y la del mar de nubes; la nube es ruido de valor (fbm, celdas de ~22 km y detalle de ~4 km), blanca al sol con un borde suave en los huecos; por los huecos, el mar y alguna costa; la bruma azul crece con la distancia y una franja azul marca la curva del horizonte; el cielo, negro, con el Sol. Sin geometría (a 700 km del horizonte una esfera de triángulos se combaría) | Las cimas de las capas profundas y los yunques llegan a la tropopausa, 12–16 km en el trópico (OMM, «Cumulonimbus», «Cirrostratus»): **real** el orden; la capa plana y su dibujo, **nuestro** |
| **Capa de nubes sobre la isla** | Base a 1 200 m y cima a 1 333 m de la escena (10,8 y 12 km a la escala 1:9 de la montaña), 14 km de lado alrededor de la cumbre | Dos planos (`capaNubesIsla`): la base gris vista desde abajo y la cima blanca, con huecos redondos al cielo (una textura de lienzo repetida como máscara); su base es el techo del vuelo: al llegar, la pregunta de la puerta | **nuestro** (la escala, la de la montaña) |
| **Nubes de los pisos** (cúmulos, cimas) | Retiradas del reino (D113): los pisos, en su madera | `aerial-sanctuary.ts` no dibuja `buildCimasNube` ni los cúmulos de los pisos en ninguna zona; el reino solo dibuja la nube de la abeja (`nubesS3(…, karakorum=false)`), la isla solo las del Karakórum | — |

Pruebas: `aerial-sanctuary/data/reino-nubes.test.ts`, inventario §14. Captura:

![Cayendo del reino al mar de nubes: la curva de la Tierra, el cielo negro y los huecos al mar (iPhone 13)](../screenshots/s3t88-caida-mar-de-nubes.png)

