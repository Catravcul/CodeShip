# La montaña del santuario 3 por dentro: la nave excavada (Berón, 2026-11-25; rehecha el 2026-11-28)

> **v4 (2026-11-28, tarde)**: paredes y techo con paneles de estación espacial, techo de pirámide en punta, luz ambiental
> de todos lados, agua clara con las larvas a la vista, jardín de helechos alrededor de la pupa, plantas por toda la orilla,
> columnas hasta el techo y sin Starship. La lista completa de lo que debe haber: [santuario3-estructura.md](santuario3-estructura.md).

> «Los edificios de sanctuary3 no veo que se parezcan a los de coldsanctuary1… tomar los de sanctuary1 y migrarlos tal
> cual dentro de la montaña, y luego… agregar los pisos especiales de sanctuary3… los de entrenamiento para ser
> astronauta… el interior baja más del nivel del mar, como si se hubiera excavado… más ancho para que exista mayor
> espacio entre edificios y con la abeja… el interior de la montaña podría ser un cambio de escena? En lugar de cuevas se
> colocarían compuertas, y todos los insectos gigantes estarían dentro… volver a dejar sobre la montaña su flora y
> fauna real… las alfombras de las entradas… llevan a cualquier edificio directamente.» (Berón, 2026-11-28)

Todo es **ficción** (la nave, los edificios-árbol de Cold Sanctuary); las salas de entrenamiento y los servicios son
**reales** (cada uno con su fuente en `data/layout.ts` y `data/campus.ts`). Código: `data/montana.ts` (la nave, sus
edificios, compuertas, orilla, alfombras, columnas), `data/bioma-island.ts` (las compuertas en la cara sur),
`sanctuary-one/data/layout.ts` `buildTowers` (los edificios del santuario 1, el mismo código), `data/campus.ts`
(`CAMPUS_IN_S1`), `adapters/three/s3-mountain.ts` (muros y techo de paneles, fondo, remates de las columnas), `data/muros-nave.ts` y `adapters/three/s3-wall-art.ts` (jeroglíficos, olímpicos, greca, sol y planetas), `data/plantas-nave.ts` (las plantas) y `adapters/three/s1-models.ts` (los
edificios, dibujados por el santuario 1). Pruebas: `data/montana.test.ts`, `data/caidas.test.ts`, `data/layout.test.ts`,
`application/hall-geo.test.ts`.

## Otra escena

La nave está en una parte del plano solo suya (`NAVE`, centro en (9000, 9000), a más de 2 km de toda isla): fuera se ven
las islas y la montaña **maciza**; dentro, solo la nave. `aerial-sanctuary.ts` tiene dos raíces (`fuera`, `dentro`) y
**solo dibuja la de donde está ella** (la otra, oculta, no se pinta): al pasar una compuerta, teletransportarse o cargar
una partida, sale la pantalla de carga un momento (la de siempre, `ui/loading-screen.ts`) y cambian el fondo, la niebla y
la luz. Ella, las alfombras, los entrenadores y los escenarios de los puestos siguen en la escena, cada uno donde está.
No se copió el patrón de escenas separadas de la nave espacial (`main.ts` `present`): habría que reparentar a ella y todo
lo que la acompaña en cada paso; ocultar la otra raíz cuesta lo mismo al dibujar.

## La nave

- **1280 m de lado** (`INNER_HALF` 640: más que los 520 m de la pirámide; Berón: «más ancho»), muros hasta 200 m y techo
  de **pirámide que acaba en punta** a ~1025 m, con las caras a ~52° como la pirámide de fuera (`CORE_DEF`: 335 m sobre
  260 m; `ceilingAt`). Antes llegaba a 330 m (11°) y parecía plano (Berón: «no veo que su cima sea una punta»).
- **Paneles de estación espacial** en muros y techo (Berón: «este es un entorno artificial, las paredes deben parecerse a
  las de la estación espacial»): bastidores blanco roto con su junta y un tornillo en cada esquina, un asidero amarillo
  (el color de los de la estación, `zero-g-body.ts`) y una rejilla, **un panel de 40 m por baldosa** (`PANEL_M` =
  `WALL_ART.panelM`; antes 2 × 2 paneles en 24 m, con placa: Berón, 2026-11-28, «los paneles de las paredes pueden ser
  más grandes para que la pared no se vea tan cargada»). Arte en muros y techo: ver «Muros: registros y el sol».
- **Excavada 40 m bajo el mar** (`bottomY` −40): el lago (`lago-montana`) es tan hondo como el mar del santuario 1 bajo
  sus edificios, y se dibuja como ese mar.
- **Luz**: ambiental, la misma de arriba y de abajo (hemisférica casi blanca ×2,4 con el suelo casi del mismo color, sol
  casi apagado), sin focos a la vista ni sombras, también bajo el agua (Berón: «luz siendo emitida de todas direcciones…
  no es visible que haya emisión de luz pero se ve todo claro»); niebla del color de los muros de 900 a 3600 m.
- **Agua clara**: el lago se dibuja con el mar del santuario 1 en modo claro (`buildS1Scene` `sea.clear`): desde arriba se
  ve el fondo de arena y las larvas; bajo el agua, la vista «claro».
- **Centro libre** (`CENTRE_FREE_M` 45 m, E16): ahí está la pupa de la abeja ([pupa-abeja.md](pupa-abeja.md)).
- **Orilla** (`SHORE`): una franja de tierra al nivel del lago a lo largo de los muros (de 520 m del centro al muro), fuera
  del anillo de edificios: el suelo de los insectos gigantes, con plantas en tres filas por sus cuatro lados y el bosque
  del Carbonífero más espeso ([santuario3-estructura.md](santuario3-estructura.md) §9); en ella atracan las compuertas.
- **Caídas**: dentro, sin límite (`dropLimit`): de un piso se cae al de abajo o al agua (`caidas.test.ts`); fuera, 10 m.

## Muros: registros y el sol (2026-11-28)

> «podemos usar algunas áreas de las paredes de la pirámide con geroglíficos… ¿quedaría mejor llenar todas las paredes
> o juntarlos con los paneles de ventilación?… ¿se juntarían los paneles para formar soles y planetas?… geroglíficos
> gigantes para ser visibles a la distancia, también se pueden colocar pinturas o florituras griegas… sus dioses
> olímpicos» (Berón, 2026-11-28)

**Decisión de composición** (nuestra; `data/muros-nave.ts`, dibujo en `adapters/three/s3-wall-art.ts`):

- **No toda la pared**: un solo **registro** de dos filas de paneles (80–160 m sobre el mar: por encima de las
  compuertas, de 13 m, y de los árboles de la orilla, de hasta ~40 m) rodea la nave **a intervalos**: tres placas por muro
  de 4 × 2 paneles (160 × 80 m) con 5 paneles de pared desnuda (200 m) entre ellas, alineadas con las juntas. La pared
  sigue siendo de estación; el arte va en «registros», como en un templo.
- **Alternan**: en cada muro, la placa del centro es **egipcia** y las de los lados **griegas**. En el muro norte la
  residencia ocupa el centro, así que la flanquean dos placas egipcias, bajo el sol. 11 placas: 5 egipcias, 6 griegas.
- **Jeroglíficos** (real): 24 signos de la lista de Gardiner (`GARDINER`, con su código, qué muestran y su valor) en
  columnas, dibujados por nuestro código sobre arenisca con los colores de los pintores egipcios y una cenefa de bloques;
  11 frases reales (`GLYPH_PHRASES`): ꜥnḫ ḏd wꜣs «vida, estabilidad, dominio», Ra y Amón en cartucho, ḥtp dỉ nswt (la
  fórmula de ofrendas), nb tꜣwy «señor de las Dos Tierras», nṯr nfr, pt, sbꜣ, pr, ḥqꜣ, ỉr. Fuente: Gardiner, *Egyptian
  Grammar* (1957) y Allen, *Middle Egyptian* (2014). Cada signo mide ~19 m: se lee de lejos.
- **Griegas** (real): los **doce olímpicos del friso este del Partenón** (`OLYMPIANS`: Zeus, Hera, Poseidón, Deméter,
  Atenea, Ares, Apolo, Artemisa, Hermes, Afrodita, Hefesto, Dioniso), dos por placa, de pie en relieve de mármol (su
  sombra hace el relieve) sobre **fondo azul** (el friso estaba pintado: restos de azul egipcio, Verri 2009) con sus
  atributos dorados (el friso los llevaba de bronce), su nombre en griego, palmetas (antemion) y **greca** arriba y abajo.
- **Cornisa**: una greca de 12 m corre por lo alto de los cuatro muros, cortada donde algo está en el muro.
- **El sol y los planetas**: en la **cara norte del techo**, la que se ve de frente al entrar por las compuertas del sur
  (de 1,1 km), por encima de la residencia: paneles juntos (sectores de anillo con su junta) forman el sol (r 56 m, 4
  anillos y 16 rayos) y sus **ocho planetas** en su orden real, cada uno en su órbita de paneles a trazos (de 100 a 282 m);
  Saturno con su anillo. Diámetros y colores reales (NASA), tamaños dibujados `8 + 5·√diámetro` m y órbitas: nuestro.
- **Lo que está en un muro manda**: `wallArt(keepOut)` deja fuera la placa o el tramo de cornisa que tocaría algo
  (la residencia; un piso que se construya contra un muro, de su suelo a 8 m encima); las frases y los dioses se reparten
  entre las placas que quedan, así ninguno se pierde.
- **Rendimiento**: todas las placas y la cornisa son **una malla** sobre **un lienzo** (atlas de 2048 × 800, una celda de
  512 × 256 por placa) y el sol con sus planetas, otra malla de colores por vértice: dos llamadas de dibujo más; ninguna
  imagen externa.
- Prueba: `data/muros-nave.test.ts` (paneles mayores y en junta, intervalos, alternancia, los 12 dioses y las frases,
  signos de Gardiner, el sol dentro de la cara y sobre la residencia), inventario §3.

![Al entrar por la compuerta sur: el sol y sus planetas en la cara norte](../screenshots/s3-glifos-entrada.png) ![El sol de paneles de cerca](../screenshots/s3-glifos-sol.png)
![Placa griega en el muro este](../screenshots/s3-glifos-muro.png) ![Atenea y Ares](../screenshots/s3-glifos-griego.png) ![Jeroglíficos en el muro este](../screenshots/s3-glifos-egipcio.png)

## Los edificios del santuario 1, tal cual

Los cinco edificios-árbol del santuario 1 (Servicios, Entrenamiento, Ciencias con su cima, Producción y el Árbol de los
Campos) con **sus pisos, muebles, troncos de agua, anillos, bases y estaciones**, a sus mismas distancias del centro:
`buildTowers` (el mismo código que construye el santuario 1, sin casquetes, mar ni globo) y `buildS1Scene` los dibuja.
`montana.test.ts` comprueba que son los mismos (pisos, alturas, cima). Sus reglas: [edificios-y-pisos.md](edificios-y-pisos.md).
El hielo al pie de cada tronco (`<torre>:tronco` en el santuario 1) es aquí su base en el lago,
`entrenamiento:<torre>:pie` («Base de …»), y así lo dice el cartel. Los servicios del campus (Clínica, Laboratorio…) llevan
a su piso del santuario 1, y el cartel dice el nombre de ese piso (Hospital, Laboratorios…); la residencia está en el muro norte.

**Columnas** (Berón: «los árboles edificio que no tienen un piso gigante deben llegar al techo para servir de columnas»):
los edificios sin cima siguen con su tronco de agua, su acrílico y sus postes hasta el techo (`buildTowers` `trunkTo`,
`columnTop`: la parte más baja del techo sobre su cuadrado; un remate de paneles lo une con la cara inclinada). No tienen
techo ni estación de copa propios; las alfombras los rodean (`carpetRoute`). Ciencias, con la residencia en su cima, no
es columna (tiene su cima del santuario 1; el servicio de dormir está en la residencia del muro norte).

**Pisos de entrenamiento** (los «pisos especiales» del santuario 3): dos edificios-árbol más con las reglas del santuario
1 (`TRAINING_TOWERS`), al oeste, en el hueco del anillo. Cada piso crece a la medida de su sala (`TowerSpec.square`) y la
sala real se construye encima (`buildRoom`; el suelo del piso se abre donde está: la piscina de la NBL baja por él).

| Edificio | Pisos (de abajo arriba) |
|---|---|
| Entrenamiento de astronautas | NBL · SVMF (maquetas) · centrífuga · supervivencia |
| Simuladores y control | gimnasio + trajes · simuladores Dragon + LM · robótica + control · centro médico · criadero |

**Criadero de insectos gigantes** (la sala «crianza», Berón: «el criadero será para domesticar a estos insectos
gigantes»): insectario, colmenas y cámaras de cría; aquí se crían y amansan los insectos de la nave (ficción sobre salas
reales de cría de insectos).

**Residencia en el muro norte** (Berón 2026-11-28; [gravedad-s3.md](gravedad-s3.md), regla E17): un piso gigante sobre
el muro, del suelo de la orilla al techo, con las habitaciones de la residencia del santuario 1 tal cual (litera,
mesilla, armario, esterilla) giradas para que su suelo sea el muro. Se llega volando o andando por la pared con el
control gravitatorio; su estación de alfombras está en su pie. Allí se duerme (+8 h) en una litera de una habitación libre.

**Servicios del campus en los pisos del santuario 1 que los hacen** (`CAMPUS_IN_S1`): comer en el comedor del piso 1 de Servicios (sentada a la mesa),
clínica en el hospital de aislamiento, aulas y biblioteca en la cima de Ciencias, laboratorio en sus laboratorios,
huerto en el piso de textil y huerto de Producción, taller en su mecánica, asambleas en la sala de comisión de
Servicios. Sus retos son los de siempre (`CAMPUS_RETOS`).

**Caminos por un piso amueblado** (`domain/floor-way.ts`): rodean los muebles por una rejilla de 0,5 m con medio cuerpo de
margen y guardan solo las esquinas; así «Ir» llega de la estación a cada sala o mueble sin atravesar nada.

## Compuertas (regla E14)

Tres compuertas de acero en la cara sur (sur, con el helipuerto del campus en su explanada; suroeste; sureste), en lugar
de las cuevas: la montaña ya no tiene túneles. **Tamaño**: el mayor animal del santuario + 2 m a cada lado y por encima,
nunca menos que la puerta de un tronco del santuario 1 (`GATE_PASSAGE`, de `LARGEST_S3_ANIMAL`). Fuera, ante la hoja, el
botón naranja dice **«Entrar»**; dentro, cada compuerta abre a su muelle en el muro sur de la nave, con **«Salir»**. En el
grafo, los dos lados son un paso con `gate` (coste 20): «Ir» desde fuera entra solo por la compuerta.

## Alfombras: dos tipos

El mismo código del santuario 1 (`carpetRoute`, `ui/carpet-stations.ts`, `adapters/three/carpet-stations.ts`).

- **De un piso**: el botón «Volar» abre la ventana de alfombras con las estaciones **de su edificio** (pisos, pie, copa).
- **Entre edificios** (las de los muelles de las compuertas, los pies y las copas, `reach: "santuario"`):
  «Volar» abre **Áreas de la nave, con sus filtros** (categorías, edificio y piso) y vuela **directo** a la estación de lo
  elegido, y de ahí andando; nunca saltos encadenados a la vista (`frameRoute` vuela de una vez una serie de estaciones).
  Si una columna está en medio, rodean por uno o dos puntos junto a ella (a 26, 50 o 90 m de su eje).
- **Coste** (medido el 2026-11-28 con las columnas, `node` sin freno, escala 1,5, las 440 rutas de las 11 estaciones
  entre edificios a todas; ya no hay copas en las columnas ni Starship): mediana 0,04 ms, p95 2,4 ms, peor 8,3 ms (un
  desvío por dos puntos junto a una columna). Con el freno ×4 del iPhone 13 (`tools/experiencia`), ≤ 35 ms **una
  vez por viaje**: se calcula al pedirlo, sin tablas precalculadas. Todas las rutas se prueban sin tocar nada ni el techo
  (`flightTouches`).

## Fauna dentro y fuera

- **Dentro** (en la orilla y sobre el lago): los insectos gigantes de Gilgit-Baltistán ×400 (`airBiome`, geometría
  `hallGeo`: cada zona de la isla es el tramo de orilla en su dirección), el bosque del Carbonífero con sus gigantes
  ([carbonifero.md](carbonifero.md)), las larvas del lago ([larvas-lago.md](larvas-lago.md)) y la pupa. Las colonias
  (colmenas, nidos, hormigueros y sus obreras) en la orilla, como fuera antes. En el **criadero** (piso 5 de
  «Simuladores y control») el **tablón del censo de la nave**: insectos gigantes, Carbonífero y larvas por etapa.
- **Fuera**, el tablón de la cabaña cuenta solo la fauna y la flora reales.
- **Fuera**: la flora y la **fauna real** de la montaña, a tamaño real (`data/bioma-real.ts`, la de Khunjerab de antes de
  los insectos: íbices, markhores, bharales, leopardo de las nieves, buitres, quebrantahuesos, marmotas, pikas…, cada una
  con su fuente), [bioma-s3.md](bioma-s3.md).

## Memoria (PX-51)

Medido con Playwright (CPU ×4, CDP `Performance.getMetrics` y `renderer.info`): fuera, montón JS ~45 MB y 34
geometrías; al entrar ~50–70 MB, 431 geometrías y 95 texturas; andando hacia la pupa sube a ~510 geometrías y 110
texturas (los letreros y pisos que se ven al acercarse; no crece por fotograma) y el montón oscila entre 40 y 80 MB
(el recolector lo baja). Proceso de la página ~410 MB, GPU ~190 MB. Sin fugas: la caché de `WalkIndex` tiene tope
(`WALK_CACHE_MAX`, con prueba) y dentro no se mueven los pájaros de fuera ni se posa su fauna. El «cierre de página» de
PX-51 era el corte de 25 min del recorrido (`timeout` cerraba el navegador), no memoria.

## Retirado: el Starship inundado

Hasta la v3 había una Starship de pie en el lago, con pasarela, esclusa y estación de alfombras. Berón, 2026-11-28:
«retira la nodriza». Se quitó con sus áreas, aguas, bloques y estación; `montana.test.ts` e `inventario.test.ts` comprueban
que no vuelve.

![La nave desde el muelle de la compuerta sur](../screenshots/s3m-nave-movil.png) ![Alfombras entre edificios: Áreas de la nave](../screenshots/s3m-alfombras-areas-movil.png)
![La NBL en su piso](../screenshots/s3m-nbl-piso-movil.png) ![La residencia en el muro norte](../screenshots/s3g-posada-pared-movil.png)
![El bosque del Carbonífero en la orilla](../screenshots/s3m-orilla-insectos-movil.png) ![La compuerta sur desde el sendero](../screenshots/s3m-compuerta-fuera-movil.png)
