# La Sabana del Santuario 01 (SAB-MAP-001)

> Berón, 2026-12-25: «ya tenemos diseño para la sabana, reemplazará el que teníamos más antiguo, de ese modo conservamos
> el último que ya tiene edificios y el dragón […] esta sabana se está diseñando para optimizar, siendo que los edificios
> son tan pesados se colocan separados entre sí y el nuevo edificio de estudio se ha diseñado para poder ofrecer más
> realismo para las simulaciones, a cambio el interior no se renderiza desde fuera y el exterior no se renderiza desde
> dentro […] debe haber una puerta para entrar en el edificio y una salida además del mapa».

Su base escrita es el maestro de la Sabana V4.8, §20–§22 ([../canon/sabana.md](../canon/sabana.md)): escala, coordenadas,
relieve, emplazamientos, FAU-001–022 y producción 3D. Lo que choque, en [../canon/contradicciones.md](../canon/contradicciones.md).

El diseño es el dossier **SAB-MAP-001 V1.0** de Berón (carpeta `sabana-modelo-3d`, láminas 05 a 13): un mapa nuestro de
8 × 8 km, no un lugar real. En el mapa del mundo es el escenario `sabana` («La Sabana (Santuario 01)»), que antes abría
la sabana del Serengeti. La sabana recreada (`lengai`) se retiró el 2026-12-26, cuando esta lo tuvo todo.

## Qué hay

- **Relieve** (lámina 07): las mesetas escalonadas del noroeste, la cordillera del noreste con su valle colgado, el
  valle central, las colinas del borde y seis kopjes.
- **Agua** (lámina 10): el lago central, el río principal que le llega por el oeste, el desagüe del sur, la cascada que
  salta del valle colgado y su río hasta el lago, los humedales del este con su arroyo y cinco charcas de temporada.
- **Sectores** (lámina 09): 64 de 1 km (A1 a H8), con subceldas de 250 m.
- **Emplazamientos** (lámina 11): un claro llano para cada edificio-árbol (SAB-001 a SAB-008 y BIO-001), lejos unos de
  otros. Donde la lámina 06 da otro sitio (SAB-003, BIO-001) se guarda como alternativa, sin decidir: en el juego, una
  banderola clara.
- **Flora**: unos 20 000 árboles de siete tipos según la zona (acacia de copa plana, sicómoro de ribera, palmera
  datilera silvestre, baobab, euforbia candelabro, árbol del bosque de montaña y matorral), a escala ×2 como todo lo
  vivo, cada especie real con su fuente (`domain/flora.ts`).
- **Dos estaciones** (la seca y las lluvias: el verde, el nivel del agua, las charcas, las nubes y la altura del sol) y
  el día completo, con el sol real de 2,3° S. La latitud es hipótesis nuestra: el diseño no la fija.
- **SAB-002**, la variación nueva del edificio de estudio, en su sector D2.

## Cómo está hecho (para rendir)

| Pieza | Dónde | Idea |
| --- | --- | --- |
| Datos del diseño | `modules/sabana/data/sab-map.ts` | Sectores, estaciones, emplazamientos y hábitats; todo «nuestro» |
| Relieve y agua | `modules/sabana/domain/relieve.ts`, `hidro.ts`, `ruido.ts` | Una función pura `altura(x, z)`; el agua talla sus cauces y da su nivel |
| Horneado | `domain/horneado.ts`, `tools/sabana/hornear.ts` | El relieve se evalúa una vez y se guarda en `public/modelos/sabana-relieve.bin.gz` (2,1 MB): alturas finas de los 8 km (3,9 m), alturas lejanas hasta 16 km y cuatro máscaras (humedad, arbolado, suelo desnudo, roca) |
| Terreno | `adapters/three/sabana-terreno.ts` | Siete anillos de detalle alrededor de la cámara que leen la altura de una textura; el suelo que se pisa lee los mismos datos, así que coincide con lo que se ve |
| Agua | `adapters/three/sabana-agua.ts` | Una sola malla; la profundidad sale de la textura de alturas |
| Cielo | `adapters/three/sabana-cielo.ts` | Bóveda con el sol, la calima y las nubes; `DayNight` pone la luz, las estrellas y la luna |
| Flora | `domain/flora.ts`, `adapters/three/sabana-flora.ts` | Sembrada siempre igual desde las máscaras; tres niveles: a unos pasos, mallas con detalle (`sabana-arbol-detalle.ts`: ramaje, hojas sueltas que mece el viento, dos árboles distintos por especie; un dibujo por especie y variante, solo los de alrededor); cerca, mallas sencillas (un dibujo por especie); lejos, siluetas de punto (un dibujo para todas). Hierba que acompaña a la cámara y sombra de cada copa en una textura |
| Edificios | `domain/edificios.ts`, `adapters/three/sabana-hitos.ts` | El plano y las puertas de SAB-002 en su sitio; hitos en los sitios reservados |
| Fauna | `data/fauna.ts`, `domain/habitats.ts`, `src/sabana-fauna.ts` | Una familia por especie en su hábitat; cada una se dibuja solo cuando ella anda cerca |
| Detalle | `adapters/three/sabana-detalle.ts` | Carrizos en las orillas (una malla por cuerpo de agua), bruma en la cascada y el dibujo de las rocas |
| Refugios | `domain/refugios.ts`, `adapters/three/sabana-refugios.ts` | Las madrigueras de licaones y facóqueros y la cueva de la leoparda: de la misma lista salen el dibujo, la roca que se pisa y la tierra desnuda a su pie |
| Rocas | `domain/rocas.ts` | Los bloques de los kopjes y el pedregal al pie de los cantiles: de la misma lista sale lo que se dibuja y lo que se pisa |
| Orillas y nubes | `domain/hidro.ts` (`nivelCerca`), `adapters/three/sabana-terreno.ts` | El nivel del agua cerca de cada punto (una textura de 257², calculada poco a poco después de abrir: el agua de todo el año y la de las lluvias, aparte) moja la orilla; la sombra de las nubes es la misma capa que el cielo dibuja |
| Escena | `src/sabana.ts` | Lo junta todo: paseo, Mapa, barrera, estaciones, puertas |

**Si cambia el relieve, el agua o un emplazamiento hay que volver a hornear** (unos 40 s; `horneado.test.ts` falla si el
archivo quedó viejo):

```
REPO="$(pwd -W)" node --no-warnings --experimental-transform-types --import "file:///$REPO/tools/pruebas-sin-npm/reg.mjs" tools/sabana/hornear.ts
```

`tools/sabana/vista.ts` saca un plano desde arriba (relieve o máscaras) para comparar con las láminas sin abrir el juego.

En un móvil se dibuja menos de todo (anillos de 96 celdas en vez de 128, árboles en malla hasta 300 m en vez de 520 y
con detalle hasta 70 m en vez de 120, 20 000 matas de hierba en vez de 70 000).

### Árboles con detalle de cerca (séptima tanda)

De lejos un árbol es un punto y a media distancia una malla sencilla (un tronco y una copa de pocas caras). A unos
pasos esa malla se ve pobre, así que los de alrededor se dibujan con otra (`adapters/three/sabana-arbol-detalle.ts`):

- **Qué tiene cada especie**: la acacia, su tronco, cuatro ramas madre que se abren en abanico, ramas finas y la copa
  plana hecha de capas de hojas; el baobab, el tronco de botella acanalado y ramas cortas con penachos; la palmera, el
  tronco anillado y trece frondes con su raquis y sus foliolos; la euforbia, brazos acostillados que suben en
  candelabro; el sicómoro, el árbol de montaña y el matorral, un corazón oscuro cubierto de hojas sueltas. Dos
  árboles distintos por especie (`VARIANTES`), repartidos siempre igual. La forma es nuestra: parte de las mismas
  medidas reales de `domain/flora.ts`.
- **Las hojas** son tarjetas con el borde recortado por el ruido de siempre (sin texturas nuevas) y las mece el viento:
  la copa entera se balancea y cada hoja tiembla a su aire.
- **Cuántos**: los que están a menos de 120 m (70 en un móvil), con un cupo por especie y variante (90, o 40 en un
  móvil); si en un bosque hay más, el radio se acorta hasta que quepan. La lista se rehace cuando ella anda 8 m.
  En la llanura son de 10 a 50 árboles y de 20 000 a 110 000 triángulos.
- **El cambio de una malla a la otra** va en una franja de 18 m, punteado (una malla aparece mientras la otra se
  va, píxel a píxel), y las dos tienen el mismo tono: no hay salto.
- Las mallas con detalle se hacen después de abrir, una por fotograma (catorce): juntas retrasaban la apertura 0,15 s.

Comprobado en vivo en un portátil, también con la vista de un móvil: los fotogramas por segundo son los mismos con
los árboles de detalle y sin ellos (30, el tope de ese equipo). Sin medir en un teléfono de verdad.

## SAB-002 y la regla de los edificios

- Su exterior (tres niveles de detalle, 4 + 5,5 MB) solo se trae al acercarse a menos de 1 500 m (el radio medio de la
  lámina 09); hasta entonces se ve su bulto de tres árboles.
- Se anda por sus rampas y terrazas con su plano (`PLANO_SAB002`).
- **Interiores unidos (de serie) o aparte** (Berón 2026-12-27; ajuste «Interiores unidos», también en el Mapa): unidos, las
  salas están amuebladas en las terrazas y cúpulas del edificio y no hay «Entrar»; aparte, vale lo que sigue.
  El mismo ajuste vale en los polos ([rendimiento-mundo.md](rendimiento-mundo.md)).
- **Una entrada y una salida por edificio** (Berón 2026-12-26: «solo hay una entrada y una salida»): la puerta del suelo,
  con el aro y la luz naranjas, es la única que ofrece «Entrar». Dentro solo hay un «Salir», donde se entró, que deja en
  esa misma puerta. En las cubiertas altas ya no hay puertas ni luces.
- **Por dentro se anda de sala en sala** por pasillos y puertas abiertas, sin botones
  ([../edificios-arbol/README.md](../edificios-arbol/README.md)). Es una escena aparte (`escena-interior.ts`): dentro no se
  dibuja nada del exterior, ni fuera nada de dentro; y dentro, solo la sala actual y las contiguas. En el Mapa,
  «Interiores» deja en cualquiera de las salas.
- Sale de la tabla común `CATALOGO_EDIFICIOS` (`adapters/three/catalogo-edificios.ts`): un edificio nuevo es una entrada
  allí, marcar `hecho` en `EMPLAZAMIENTOS`, su entrada en `EDIFICIOS_SABANA` (`domain/edificios.ts`: puertas, lo que se
  pisa y el mirador donde deja el Mapa) y su bulto de lejos en `sabana-hitos.ts`. La escena (`sabana.ts`) los recorre
  todos: no hay nada escrito para uno solo.

### SAB-006, el Centro de Alimentación (quinta tanda)

- En su claro del sector G3 (2050, −1250), mirando al sur, a 2,8 km de SAB-002: nunca hay dos exteriores pesados cerca
  (Berón: «siendo que los edificios son tan pesados se colocan separados entre sí»). Su exterior (5,7 MB el de lejos) se
  trae al acercarse a menos de 1 500 m; antes se ve su bulto: tres manzanos y la manzana roja.
- **Puerta** (`PUERTAS_SAB006`): la reja del caracol bajo el salón, en el suelo, abre el comedor comunitario; de ahí se
  anda a las otras diez salas.
- **Se anda por él** (`PLANO_SAB006`, el plano que escribe `tools/blender/sab006.py` leyendo la malla): el caracol sube
  del suelo a N0 y otro de N0 a N1; de terraza en terraza por las pasarelas y por donde se solapan; de N1 a los
  invernaderos y a la terraza alta por sus escaleras. Los barandales, las mesas y las cúpulas paran, y en el suelo las
  raíces, las rocas y el lago (no se vadea). Los tres troncos (`TRONCOS_SAB006`) siguen siendo pared.
  `edificios.test.ts` lo anda a pasos de 15 cm desde la puerta del suelo y llega a todas las terrazas.

### La Matriz, las Residencias y la Convivencia (octava tanda)

Berón (2026-12-26) dio por buena la propuesta de llevar a su sitio de este mapa los tres edificios que ya estaban hechos
en la sabana de Lengai; aquella, con su dragón, se conserva tal cual mientras tanto.

- **No se rehace nada**: son el mismo modelo y el mismo plano de pisar, movidos (`EDIFICIOS_TRAIDOS` en
  `domain/edificios.ts`, función `traer`). La prueba compara punto por punto que aquí se pisa lo mismo que en Lengai.
- **Dónde**: la Matriz Fundacional (SAB-003) en B2, sobre la gran meseta (−2500, −2450), el sitio de la lámina 11; el
  de la lámina 06 (E5) sigue marcado con su banderola clara, sin decidir. Las Residencias (SAB-004) en B4 (−2500, −250)
  y el Centro de Convivencia (SAB-005) en F7 (1500, 2500). Los tres con la entrada al sur.
- **Tres crecieron enteros** (Berón 2026-12-27) para que quepan sus muebles: Convivencia y Alimentación ×2 (claro llano de
  210 m), Residencias ×1,4 (170 m).
- **El claro de la Matriz** (200 m de radio llano, antes 120): sus tres árboles abarcan 260 m y lo que
  su modelo tiene en el suelo (raíces, manantial y lago) llega a 185 m. Por eso hubo que volver a hornear el relieve.
  La meseta es llana ahí (±3 m), así que apenas cambia. El lugar «La gran meseta» del Mapa, que caía dentro del claro,
  pasa a 320 m al sur de la Matriz: desde ahí se la ve entera.
- **Puerta**: está donde el Mapa de Lengai deja a Doménica ante cada uno. La Matriz se abre por su salón central; las
  Residencias y la Convivencia, por el vestíbulo de una galería a la que dan todas sus salas (qué se abre es nuestro: las
  láminas no dibujan puerta en el suelo, y a cada sala de estos dos le dan una sola). Las 32 salas están también en
  «Interiores» del Mapa.
- **Mirador**: el Mapa deja a 192 m de la Matriz y mirando más arriba (mide 180 m); ante las Residencias, frente a la
  mitad de su fila de tres árboles, que queda al oeste de su origen.
- **De lejos** se ve su bulto (`sabana-hitos.ts`): el de la Matriz, con su árbol central de 185 m, asoma sobre la
  meseta desde media sabana.
- **Nunca dos exteriores a la vez** (`exteriorCerca`): SAB-002 y la Matriz están a 2 km, así que hay una franja donde
  las dos quedan a menos de 1 500 m. Solo se trae y se dibuja el del edificio más cercano; del otro se ve su bulto. Al
  cruzar la mitad del camino cambia (con 40 m de holgura para que no parpadee). Vale para todos los edificios.
- **Peso**: los tres visten las texturas del centro de entrenamiento, así que el primero que se trae descarga además
  ese modelo (9 MB, más 14 MB de su detalle, que aquí no se dibuja). La Matriz son 17 + 18 MB; las Residencias, 9 + 8;
  la Convivencia, 7 + 5. Queda apuntado en SM6b: traer solo las texturas.

## Rocas, orillas mojadas y sombras de nube (tercera tanda)

- **Rocas que se pisan.** Un bloque bajo se sube de un paso (hasta 45 cm, como cualquier escalón), uno alto la detiene
  como un talud y desde el aire se posa encima; los animales los rodean. Lo que estorba de cada bloque es un elipsoide
  un poco por dentro de su dibujo. El **pedregal** sale del propio relieve: de cada pared de verdad (pendiente mayor de
  0,7) baja ladera abajo hasta donde afloja y deja ahí de una a tres piedras, casi todas pequeñas y alguna como una
  choza. Unas 1 300 en todo el mapa, dentro de la barrera, fuera del agua y de los claros de los edificios.
- **Orillas mojadas.** El suelo que queda bajo el nivel del agua de al lado, o hasta medio metro por encima, es más
  oscuro y barroso. La franja la dibuja la altura del propio suelo (ancha en una orilla llana, un hilo en un talud) y
  se mueve sola con la estación: en la seca el lago baja y deja su cerco de barro; una charca seca no moja nada.
- **Sombras de las nubes.** Las nubes son una sola capa a 1 000 m sobre el suelo, la misma para el cielo y para el
  suelo: al andar pasan por encima, y su sombra cae donde toca según el sol. Se apagan con el sol bajo y de noche.
  Oscurecen el suelo, la hierba y los árboles (cada árbol entero, leído a su pie) y, desde la cuarta tanda, todo lo
  que hay encima: rocas, termiteros, troncos, carrizos, animales y el edificio (`conNubes`, cada cosa entera, leída
  donde está). Los materiales de los animales son de la librería y los comparten las demás escenas: aquí llevan copias.
- **«Ir» a un lugar nunca la deja junto a una familia** (`juntoAFauna`), ni junto al padre que anda fuera, esté donde
  esté de su vuelta: el kopje del centro es el de los leones, y el Mapa la deja al otro lado. «Ir» a la familia misma sí la lleva a su distancia segura.

## Termiteros, troncos caídos y hierba por zonas (cuarta tanda)

- **Termiteros** (`sabana/domain/sueltos.ts`). El dossier los pide en los hábitats FAU-014 a 020 (aves, reptiles,
  insectos y facóqueros). Talla real al doble, como todo lo vivo: los de *Macrotermes michaelseni* miden unos 2,1 m
  de alto y 2,4 m de base, un cono con una aguja gruesa encima (según PubMed: R. Soc. Open Sci. 2020,
  [doi:10.1098/rsos.191332](https://doi.org/10.1098/rsos.191332)). Uno como mucho en cada cuadro de 200 m de pasto
  seco y llano, así guardan sus distancias; unos 1 000 en el mapa. Son menos que los reales (de 1 a 4 por hectárea,
  Pomeroy 1977): nuestro, por rendimiento. Se sube por su falda y la aguja es una pared; desde el aire se posa encima.
  El costado de la aguja es un escalón de verdad (más alto que su paso en el termitero más pequeño), así que la para
  por despacio que llegue. Toda su base cabe donde está: ningún árbol sale de ella ni toca el agua.
- **Troncos caídos.** Los elefantes matan cerca del 6 % de los árboles adultos del Serengeti al año (Morrison, Holdo y
  Anderson 2016). Aquí hay un tronco en el suelo por cada 12 árboles en pie de los que tienen tronco (acacia, higuera,
  árbol de montaña y palmera): unos 900, junto a uno de su especie, con su grosor, de hasta 12 m, sin cruzar otro
  tronco (por fino que sea), un termitero ni el agua. Uno fino se salta de un paso; uno grueso se rodea: su flanco
  también es un escalón. Se afina hacia su cabo (`TRONCO_CAIDO.anillos`), y lo que se pisa se afina igual.
- **Donde no hay nada suelto** (`despejado`): los claros de los edificios, donde ella aparece al abrir la sabana
  (`LLEGADA`) y 30 m alrededor de donde se sienta cada familia.
- **La hierba no los atraviesa** y a su pie la tierra está desnuda. El sombreador lo lee de una rejilla de cuadros de
  16 m (`rejillaSueltos`): cada cuadro lleva el termitero o el tronco que lo pisa.
- **La cámara no se mete dentro** de un termitero, un tronco grueso o un bloque: se acerca a ella por su línea hasta
  quedar fuera (`camaraFuera`). No se sube a su cima, que haría saltar la vista.
- **Hierba por zonas** (`HIERBA` en `sabana/domain/flora.ts`). Tres clases, como en las llanuras del Serengeti
  (Watson y Kerfoot 1964): rasos de hierba corta, pastada hasta quedar en césped (10 cm reales); pasto medio (hasta
  60 cm); y manchas de hierba larga de *Pennisetum* y *Themeda* que tras las lluvias llegan a 1,2 m y en la seca
  quedan más bajas. En el juego, al doble. Dónde cae cada zona es nuestro: un ruido lento, más corta en suelo seco
  y desnudo. De lejos se leen por el color: la larga seca tira a paja rojiza, el raso es más pálido. En el claro
  de un edificio ya puesto la hierba es siempre corta: el aro de su puerta está en el suelo.
- **Tiempo de apertura, por partes** (`prueba.carga.partes`, en ms, portátil con Intel HD 620). Hasta la sexta
  tanda: texturas del suelo unos 700, siembra 270, carrizos 325, orillas mojadas 210, árboles 170, agua 85, rocas 90
  y termiteros con troncos 155; el mundo entero, 1,9 s. Desde la séptima, **0,9 s**:
  - **Las normales del suelo las hace la gráfica** (`sabana-terreno.ts` `normalesEnGrafica`): un dibujo sobre un
    cuadrado del tamaño de la rejilla, la primera vez que se dibuja el suelo (40 a 60 ms), con el mismo cifrado y el
    mismo punteado que antes. Viven solo en la gráfica: si un móvil pierde su contexto y lo recupera, se rehacen. A mano eran cuatro millones de raíces cuadradas: 0,25 s en el portátil. Las texturas
    quedan en unos 120 ms (el ruido se saca de sus rejillas ya calculadas: 20 ms en vez de 85).
  - **Lo que puede esperar se hace después de abrir**, unos 5 ms por fotograma (`luego` en `src/sabana.ts`): los
    carrizos (no se pisan, y no hay ninguno a la vista donde empieza), la textura que moja las orillas y las mallas
    de detalle de los árboles. Termina en menos de dos segundos; las pruebas en vivo lo leen en
    `prueba.carga.luego` (`quedan`: 0).
  - Lo que queda: siembra 215, termiteros con troncos y refugios 160, texturas 120, rocas 90, agua 85, sombras 50.
  - Sin medir en un teléfono de verdad.

## Fauna y hábitats

> Berón, 2026-12-25: «además del mapa que permite movimiento directo a muchos lugares del mapa y el mapa de fauna».

La lámina 04 del dossier («Hábitats y corredores», provisional) reparte el mapa: leones junto a las mesetas, elefantes
al norte, jirafas en el arbolado del centro-este, cebras al oeste, ñus y búfalos en el centro, hienas al suroeste y
cocodrilos e hipopótamos en las aguas del este. Aquí cada familia tiene su sitio sobre el relieve de verdad:

| Código | Especie | Dónde |
| --- | --- | --- |
| FAU-001 | León | El pie sur del kopje del centro (D3) |
| FAU-002 | Elefante africano | La orilla de la charca de la llanura (E3); el macho da la vuelta a la charca |
| FAU-003 | Hipopótamo | Una poza de la orilla este del lago, con agua todo el año (E5) |
| FAU-004 | Ñu azul | La pradera al sur del lago (E7) |
| FAU-005 | Cebra de llanura | La pradera del oeste (C6) |
| FAU-006 | Hiena manchada | La madriguera del suroeste (B7) |
| FAU-007 | Cocodrilo del Nilo | La orilla de los humedales del sur (G6) |
| FAU-008 | Jirafa masái | El bosque de acacias al este del lago (F5); el macho ronda alrededor |
| FAU-009 | Rinoceronte negro | El matorral de la charca del sureste (G7): la madre con su cría; el macho, solo, más al norte |
| FAU-010 | Búfalo cafre | La hierba alta del suroeste del lago (D6) |
| FAU-011 | Guepardo | El llano abierto del sureste (E7) |
| FAU-012 | Leopardo africano | El kopje del este (F6): la hembra con dos cachorros al pie de las rocas; el macho, solo, en el arbolado del noroeste |
| FAU-013 | Gacela de Thomson | La hierba corta del sur (D7) |
| FAU-014 | Babuino oliva | El risco del norte (E1), el kopje más alto: una tropa de ocho, dos machos con melena, tres hembras, dos jóvenes y una cría |
| FAU-020 | Facóquero común | Las madrigueras de la charca del oeste (B5): dos hembras con tres crías; el macho, aparte |
| FAU-021 | Licaón | La madriguera del llano del norte (E2): la pareja dominante, tres adultos y tres cachorros |
| FAU-022 | Avestruz masái | El llano abierto del oeste (C4): el macho, negro, con dos hembras pardas y tres pollos |

- Las familias son las de la sabana recreada (`lengai/domain/hogares.ts`), nunca copias; los cocodrilos llevan la suya.
  Una familia por especie, como allí. Los sitios son nuestros: el dossier no fija posiciones.
- Las pruebas (`habitats.test.ts`) guardan que cada hogar esté dentro de la barrera, a más de 250 m del claro de
  cualquier edificio, en suelo donde su especie puede estar en las dos estaciones (el hipopótamo, con metro y medio de
  agua en la seca), los cazadores a más de 400 m de sus presas y las jirafas entre acacias.
- Cada familia se dibuja al acercarse (de 360 m una gacela a 1 200 m un elefante; menos en móvil) y se suelta al
  alejarse. Los animales rodean los troncos y no entran en el agua, en los cantiles ni en los claros de los edificios.
- En el juego: botón y ventana de **Fauna** (quién está dónde, «Ir» y «Seguir») y la categoría «Fauna» del Mapa. Los
  tratos con las personas son los de la sabana del Serengeti (la elefanta con su cría avisa y carga); el aviso sale en
  la línea de estado.
- Mientras **sigue** a un animal, ninguno la toma en cuenta: va a su lado sin dar un paso, y una gacela seguida huiría
  de ella sin fin. En cuanto se mueve, deja de seguirlo y vuelven a tratarla. Ninguno sale de la barrera, y al cambiar
  de estación el que queda donde su especie no puede estar (el agua subió o bajó) sale de ahí.
- **Las tres primeras sin ficha** (quinta tanda; `fauna/data/morfologia/sabana-map.ts` y `conductas-sabana-map.ts`,
  con Wikipedia y Animal Diversity Web como fuentes): el facóquero común, el rinoceronte negro y el avestruz masái, cada
  uno con su forma por huesos, sus conductas, su comida, su grupo y su trato con las personas (`sabana/data/fauna.ts`:
  los tres se apartan; cargan la facóquera con crías o acorralada, el rinoceronte al que se le acerca, que ve mal, y el
  avestruz acorralado o con pollos, de una patada hacia delante).
  - **Rinoceronte negro** y no blanco: es el del Serengeti y el Ngorongoro (`Diceros bicornis michaeli`). El dossier no
    tiene lámina de FAU-009 («pastos cortos y revolcaderos»): si Berón quiere el blanco, que pace, cambia la especie y
    el sitio.
  - **El facóquero come de rodillas** y **el avestruz baja el pico hasta el suelo**: dos modos de comer nuevos en la
    librería (`pacer-de-rodillas`, `picotear-erguida`), que salen del esqueleto de cada uno.
  - **El avestruz tiene dos figuras**: el macho (`avestruz`, 2,4 m) y la hembra (`avestruz-hembra`, 1,85 m, parda), que
    también visten los pollos. Un hábitat puede dar la figura de cada miembro (`miembros[].figura`).
  - El Mapa deja a Doménica más lejos de lo que cada uno avisa (el rinoceronte, a 110 m: avisa a 30 m de su tamaño,
    que en el juego, con los animales al doble, son 72).
- **Leopardo, licaón y babuino** (sexta tanda; `fauna/data/morfologia/sabana-map-2.ts` y
  `conductas-sabana-map-2.ts`, con Wikipedia y Animal Diversity Web como fuentes): el leopardo africano (rosetas, cola
  larga blanca por debajo), el licaón (cada costado con sus manchas, orejas enormes) y el babuino oliva, con dos
  figuras (`babuino`, el macho con melena y colmillos, y `babuino-hembra`, que visten también jóvenes y crías).
  - **Dónde viven**: el leopardo y los babuinos, al pie de un kopje cada uno (rocas donde esconder cachorros y donde
    dormir; los dos suben a ellas, como los leones al suyo); los licaones, en el llano más abierto y seco que queda a
    más de 1,5 km de los leones, que los matan, y de las hienas, que les quitan las presas (lo vigila
    `habitats.test.ts`; la esquina noreste, la primera idea, es el pie arbolado de la cordillera).
  - **Cómo la tratan**: el leopardo y el licaón se apartan de la gente; avisan (y cargan si no se aleja) solo junto a
    sus crías. De los ataques del licaón no hablan Wikipedia ni Animal Diversity Web: el trato sale de IFAW y de
    National Geographic (raros; de un animal acorralado o que defiende su madriguera). El babuino no es tímido: la
    deja acercarse, avisa con un bostezo que enseña los colmillos y muerde si lo agobia.
  - **Las madres defienden a sus crías**: hasta esta tanda ninguna lo hacía en esta sabana, porque no se le decía al
    motor de tratos quién tenía crías cerca (`sabana-fauna.ts`, `CRIAS_M`: una cría de su grupo a menos de 60 m,
    como en el santuario 1). Vale para todas: la leona, la facóquera, la rinoceronte, el avestruz. El Mapa la deja
    fuera de su aviso: a las familias de la sabana recreada, que allí no defienden a nadie, hubo que alejarla
    (`vistaM` propio en `habitats.ts`: leones 130 m, elefantes 170, hipopótamos y búfalos 125, jirafas 115, hienas
    65), y una prueba vigila que ninguna familia que avisa sin más la tenga dentro al llegar (`habitats.test.ts`). Para
    verlos de cerca, «seguir» a uno: mientras lo sigue no la toman en cuenta.
  - **El babuino se sienta en cuclillas** para comer y para dormir (`fauna/data/morfologia/cuclillas.ts`): el
    sentado de los pequeños no le cabe, por sus piernas largas. Lo hace quien tiene piernas largas y juego de cadera
    para ello; los giros salen de su esqueleto.
  - **Sus refugios** (séptima tanda; `domain/refugios.ts`, con su prueba): la madriguera de los cachorros de los
    licaones, en medio de su hogar; tres de los facóqueros alrededor de donde pace la piara, con la boca hacia ella;
    y la cueva de la leoparda, al pie de su kopje y mirando a donde descansa la familia. Real: los facóqueros ocupan
    madrigueras abandonadas de cerdo hormiguero y entran marcha atrás (Wikipedia: Common warthog); la del licaón
    suele ser también una de cerdo hormiguero (Animal Diversity Web); la leoparda pare en una cueva o entre bloques
    (Wikipedia: Leopard). Nuestro: las medidas y la forma. Una madriguera es un montón bajo de tierra con la boca a
    oscuras (el relieve no está excavado: no se entra); la cueva, dos bloques de granito, una losa encima y otro
    detrás, que se pisan como los del kopje (los cuatro a un mismo nivel, el del suelo de la cueva: el pie del kopje
    está en cuesta), y lo oscuro dentro. El montón de una madriguera también se pisa: se rodea, como un termitero. A su pie la tierra está desnuda y no crece hierba
    (van en la rejilla de lo suelto, cada uno en sus cuadros: `refugios.test.ts`).
  - **Recién llegada por el Mapa, no la toman en cuenta mientras no se mueva** (séptima tanda; `habitats.ts`
    `sigueQuieta`, 2 m). Ñus, gacelas y guepardos huyen de quien tienen dentro de su distancia de huida, que con
    los animales al doble son de 80 a 160 m, y el Mapa la deja más cerca que eso para que los vea: se iban al llegar.
    Alejarla hasta ahí los dejaba en puntos. En cuanto da un par de pasos vuelven a tratarla como siempre, y huyen
    si está así de cerca. Vale solo para la familia a la que ha ido (las demás la tratan como siempre) y se acaba
    también si echa a volar o se defiende con un hechizo. Es una regla del juego, nuestra.
- **Faltan** (sin ficha en la librería de morfología): aves (015), reptiles (016), insectos (017), fauna acuática (018)
  y anfibios (019). La guarda de fauna no deja poner un animal sin forma ni conducta.

## Los suyos: humanos, maestros, guardián e insignia

- **Humanos** (`src/sabana-personas.ts`): los del santuario 1 con la jornada de `lengai/domain/jornada-sabana.ts`; sus cuatro
  edificios son aquí SAB-001 (entrenamiento), SAB-002 (estudio), SAB-003 (Matriz) y SAB-004 (Residencias):
  `sabana/domain/pisos-edificios.ts`. Dentro de un edificio van andando por sus escaleras; de uno a otro, a 2–3 km, viajan
  por el Mapa, de puerta a puerta. Solo se dibujan los del edificio cuyo exterior está cargado; en una sala cortada del
  modelo de su edificio se ve a quien está en ella.
- **SAB-001** en C7: el centro de entrenamiento, con su plano de siempre y sin salas aparte (todo se anda al aire). El Mapa
  lleva a sus pisos y a los de los demás («Pisos»).
- **Maestros** (`modules/maestros`, `src/maestros-escena.ts`): uno por especie, a la distancia segura del hogar de los suyos.
  De 6:00 a 19:00 en forma humana; de noche, en la de animal. «Aprender» abre su lección, los pasos de lo que su especie
  hace de verdad (con su fuente); al superarla enseña su hechizo.
- **Guardián** (`sabana/domain/guardian.ts`): el dragón, por fuera de las esquinas de la tormenta (~7,7 km del centro) y por
  encima de las montañas de fuera.
- **Insignia** (*propuesta nuestra*): el pangolín, el mamífero salvaje más traficado del mundo, junto a la cabeza del dragón
  (`adapters/three/insignia-vuelo.ts`, pareja en `fauna/application/guardias.ts`); la cría siguiente, en el lago del Comandante ([comandante-colosal.md](comandante-colosal.md)).
  Con él van las otras cinco (elefante, rinoceronte negro, león, licaón, guepardo), de hasta 700 m:
  [emblemas-y-protectores.md](emblemas-y-protectores.md) «Seis insignias por santuario».
- **Jefes finales** (`src/jefes-escena.ts`, [jefes-finales.md](jefes-finales.md)): la mujer y el hombre, juntos entre la
  llegada y el kopje de los leones, a unos 120 m de su hogar; en paz, humanos; ante una amenaza o si se les pide, liberados.

## Barrera

La tormenta de polvo del borde (`protecciones.ts`, `sab-map`): un cuadrado de esquinas redondas de 3,76 km de medio lado
(caben las esquinas del mapa) y un techo a 1 400 m para verlo entero volando.

## Tandas

1. **2026-12-25, primera**: relieve, agua, cielo, flora, SAB-002 y registro. Con una vuelta de realismo: nubes, sombra de
   los árboles, follaje con claros y bordes rotos, agua turbia en los humedales y verde más natural en las lluvias.
   Comprobado en vivo: salir nadando del lago, cruzar el río, el tronco del baobab como pared, la barrera, la puerta y
   las salas; 30 fps en un portátil con gráfica integrada (Intel HD 620).

2. **2026-12-25, segunda**: la fauna en sus hábitats con su ventana; bloques de granito en los kopjes, carrizos en los
   humedales y en el lago, espuma y bruma al pie de la cascada, y el agua menos lechosa vista de lado. El Mapa ya no deja
   a Doménica con un tronco delante de la cara.

3. **2026-12-25, tercera**: rocas que se pisan y pedregal al pie de los cantiles, orillas mojadas que siguen a la
   estación y sombras de las nubes sobre la llanura.

4. **2026-12-25, cuarta**: termiteros y troncos caídos que se pisan o se rodean, hierba corta, media y larga por
   zonas, y la sombra de las nubes sobre todo lo que hay en el suelo. Tiempo de apertura medido por partes.

5. **2026-12-25, quinta**: las tres primeras especies sin ficha (facóquero, rinoceronte negro y avestruz), con su
   familia en su hábitat, y el Centro de Alimentación (SAB-006) en su claro de G3, con su puerta y sus once salas.

6. **2026-12-25, sexta**: leopardos, licaones y babuinos, con su familia en su hábitat; las madres de la sabana
   defienden a sus crías.

7. **2026-12-25, séptima**: árboles con detalle a unos pasos, la apertura en la mitad de tiempo (las normales del
   suelo, en la gráfica; carrizos y orillas, después de abrir), las madrigueras y la cueva de la leoparda, y las
   familias tímidas ya no huyen al llegar por el Mapa.

8. **2026-12-26, octava**: la Matriz Fundacional, las Residencias y el Centro de Convivencia en su sitio (B2, B4 y
   F7), con su puerta, sus 32 salas en el Mapa y su bulto de lejos; el claro de la Matriz, ensanchado a 200 m.

Lo que queda está en [pendientes.md](../pendientes.md) (sección SM).

## Diferencias con el dossier

- El dossier pedía modelar el terreno en Blender. Aquí el relieve es una función del juego horneada a un archivo: pesa
  2 MB, se pisa exactamente lo que se ve y se retoca cambiando números. Los originales de Berón no se tocan.
- Los 8 × 8 km, los radios de detalle y los emplazamientos son las hipótesis del dossier; se cambian en `sab-map.ts`.
- La sabana del Serengeti (`s1-segunda-area.ts`) ya no se abre desde el mapa del mundo; su código y sus guardas siguen
  ahí hasta que Berón diga si se retira del todo.
