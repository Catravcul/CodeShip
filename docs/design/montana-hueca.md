# La montaña del santuario 3 por dentro: la nave excavada (Berón, 2026-11-25; rehecha el 2026-11-28)

> **v4 (2026-11-28, tarde)**: paredes y techo con paneles de estación espacial, techo de pirámide en punta, luz ambiental
> de todos lados, agua clara con las larvas a la vista, jardín de helechos alrededor de la pupa, plantas por toda la orilla,
> columnas hasta el techo y sin Starship. La lista completa de lo que debe haber: [santuario3-estructura.md](santuario3-estructura.md).

> **v5 (2026-11-28, noche)**: los pisos nacen de los muros de la pirámide y los edificios son árboles colosales que sirven
> de columnas; las salas de entrenamiento, juntas en un piso especial lleno; la fauna y la flora, en una isla central;
> sin tabiques entre áreas (tarimas). Berón: «los pisos se deben pasar a nacer directamente de las paredes de la
> pirámide y los edificios vuelven a reemplazarse por árboles colosales que sirven de columnas… en el centro existe una
> isla con toda la flora y fauna por lo cual puede crecer mucho».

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
- **Al pie de los muros, agua** (`SHORE`, la franja de 600 m del centro al muro): el andén de roca se retiró (2026-11-28,
  «he visto que quedó en anillos de tierra en el borde la pirámide, quitarlo»); solo los muelles de las compuertas. Sin
  fauna ni plantas.
- **Isla central** (`ISLE`, área `entrenamiento:isla`): una isla artificial redonda de 280 m de radio alrededor de la
  pupa, al nivel del lago, hecha de franjas de **hierba** de 8 m (2026-11-28: «debería ser de hierba no?»): el suelo de los insectos gigantes con sus colonias, las
  plantas en seis anillos, el bosque del Carbonífero más espeso y el criadero ([santuario3-estructura.md](santuario3-estructura.md)
  §9–§10); su estación de alfombras en la orilla sur. El lago queda como un anillo claro entre la isla y los árboles
  (las larvas, en él). Islas así no existen dentro de montañas: es ficción, como la nave.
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

**Árboles colosales, columnas** (Berón: «los edificios vuelven a reemplazarse por árboles colosales que sirven de
columnas»): los siete árboles (los cinco del santuario 1 y los dos del entrenamiento, `TRAINING_TOWERS`) siguen con su
tronco de agua, su acrílico y sus postes hasta el techo (`buildTowers` `trunkTo`, `columnTop`), con su puerta del suelo,
su base y la estación del pie; **sin ramas de agua ni puntas frutales** (2026-11-28: «los árboles colosales no tiene eso
y nacen de la tierra bajo todo el agua»; `FloorPlacer.noBranches`). Por fuera los dibuja `adapters/three/s3-giant-trees.ts`:
una corteza (cuadrado redondeado con estrías y textura de corteza) **desde el fondo del lago** hasta el techo, abierta como
un capitel donde lo toca; raíces en el fondo, y a lo largo de todo el tronco **ramas de glicinia** (cada 22 m, 4–5 que
suben, salen y se arquean hacia abajo) con hojas, racimos colgantes de flores lilas y vainas («estilo wisteria»). No tienen
techo ni estación de copa propios; las alfombras los rodean (`carpetRoute`).

**Los pisos nacen de los muros** (`data/pisos-pared.ts`; regla E2 en el santuario 3): `buildTowers` acepta un colocador
(`FloorPlacer`) que pone cada piso, en vez de en la cara de su tronco, en la del muro: su centro, su altura y el lado al
que mira (su +z, hacia la nave). Todo lo demás es lo del santuario 1 (plano, muebles, anillo, tornapuntas desde el muro,
estación de alfombras como apéndice del borde de fuera), sin puerta de tronco. Cada edificio en un bloque de su muro
(`WALL_BLOCKS`): 4 columnas a 6 m, 2 pisos por nivel en molinete (el de arriba sobre el hueco), 22 m por nivel desde
12 m. Servicios en el muro norte (al este de la residencia), Entrenamiento y el Árbol de los Campos en el este, Ciencias
en el sur (al oeste de las compuertas), Producción en el oeste; la cima de Ciencias (los castillos), en el oeste a 30 m
(`WALL_CROWNS`). Las placas de jeroglíficos y olímpicos de los muros se apartan solas de lo que está contra un muro.

**El piso especial del entrenamiento** (`SPECIAL_FLOOR`, regla E18; Berón: «los pisos especiales se creasen como pisos
especiales de modo que pueden tener su plataforma especial… lo ideal es agregar maquinaria o juntar mas pisos para
llenar el piso… reducir la necesidad de los humanos de tener que moverse entre pisos»): todas las salas reales de la
formación en **un solo piso** nacido del muro norte, al oeste de la residencia, a 14 m (la piscina de la NBL, 12 m
honda, queda sobre el andén). Su plataforma es suya, de acero sobre ménsulas, hecha de sus salas en cuatro columnas
(cada columna sus filas de salas, la primera contra el muro) con pasillos de 3 m (4 m contra el muro) y un frente de
6 m con su estación de alfombras (vuela a las del edificio «Entrenamiento de astronautas»). Las salas ocupan más de dos
tercios de la plataforma (`specialFloorPlan`):

| Columna (oeste → este) | Salas (del muro hacia la nave) |
|---|---|
| 1 | NBL · simuladores de Dragon, del LM y robótica |
| 2 | centrífuga · centro médico |
| 3 | SVMF (maquetas) · supervivencia |
| 4 | control de misión · gimnasio · trajes |

**Sin paredes ni puertas entre áreas** (Berón 2026-11-28): donde una sala tenía un tabique con puerta (el centro médico,
la sala de control de la NBL en su entreplanta) hay una tarima de 0,18 m que se pisa en cualquier punto
(`fixtures.ts` `partition`, `TARIMA`). Las cabinas que son máquinas reales (cámaras hipobárica e hiperbárica, la cabina de
audiometría, las maquetas y los simuladores) siguen.

**Criadero de insectos gigantes** (desde 2026-11-28 en el piso de cría del santuario 1 adaptado: [santuario3-estructura.md](santuario3-estructura.md) §5; antes, la sala «crianza», Berón: «el criadero será para domesticar a estos insectos
gigantes»): insectario, colmenas y cámaras de cría, **en la isla central**, entre los insectos (`ISLE_ROOMS`); se llega
con la alfombra de la isla.

**Residencia: el piso de los castillos** (Berón 2026-11-28: «la residencia anclada en la pared se puede quitar porque
ahora tenemos el piso de los castillos de dormir naciendo de la pared… volver a importar el piso entero de sanctuary1»):
la cima de Ciencias del santuario 1 entera (losa, plaza, ring de almohadas, jardín y los cuatro castillos), nacida del
muro oeste a 30 m. Se dibujaba alrededor del tronco del árbol y no en su sitio (sin losa ni plaza): ahora en su cuadrado
(`s1-models.ts` `crown`). Allí se duerme (+8 h) en un aposento libre y está el reto de la rutina de sueño
(`CAMPUS_IN_S1.residencia`). La residencia del muro norte se retiró.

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

- **Dentro** (en la isla central y sobre ella): los insectos gigantes de Gilgit-Baltistán ×400 (`airBiome`, geometría
  `hallGeo`: cada zona de la isla de fuera es el tramo del anillo de la isla central en su dirección), el bosque del
  Carbonífero con sus gigantes ([carbonifero.md](carbonifero.md)), las larvas en el lago alrededor de la isla
  ([larvas-lago.md](larvas-lago.md)) y la pupa en su centro. Las colonias (colmenas, nidos, hormigueros y sus obreras) en
  la isla. Ninguna en el andén de los muros. En el **criadero** (el piso de cría del santuario 1, adaptado) el **tablón del censo de la nave**: insectos
  gigantes y larvas por etapa.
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
