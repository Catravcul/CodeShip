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
edificios, compuertas, orilla, alfombras, columnas), `data/bioma-island.ts` (las compuertas en la cara sur y sus portales),
`sanctuary-one/data/layout.ts` `buildTowers` (los edificios del santuario 1, el mismo código), `data/campus.ts`
(`CAMPUS_IN_S1`), `adapters/three/s3-mountain.ts` (muros y techo de paneles, fondo, remates de las columnas), `data/muros-nave.ts`, `data/cielo-nave.ts` y `adapters/three/s3-wall-art.ts` (murales, greca, los sistemas estelares del techo y la Vía Láctea), `data/plantas-nave.ts` (las plantas) y `adapters/three/s1-models.ts` (los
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
- **Paneles de estación espacial** en los muros, **hasta la cornisa de las pinturas** (2026-12-07 13:15: sobre ellas
  y en todo el techo, el cielo; Berón: «este es un entorno artificial, las paredes deben parecerse a las de la estación
  espacial»): bastidores blanco roto con su junta y un tornillo en cada esquina, un asidero amarillo
  (el color de los de la estación, `zero-g-body.ts`) y una rejilla, **un panel de 40 m por baldosa** (`PANEL_M` =
  `WALL_ART.panelM`; antes 2 × 2 paneles en 24 m, con placa: Berón, 2026-11-28, «los paneles de las paredes pueden ser
  más grandes para que la pared no se vea tan cargada»). Arte en muros y techo: ver «Muros: murales en registros» y «El cielo: la Vía Láctea de las pinturas al vértice».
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

## Muros: murales en registros (2026-11-28, ronda 5; China en lugar de los incas, 2026-12-07)

> «podemos usar algunas áreas de las paredes de la pirámide con geroglíficos… geroglíficos gigantes para ser visibles a
> la distancia, también se pueden colocar pinturas o florituras griegas… sus dioses olímpicos» (Berón, 2026-11-28)
>
> «Los dioses griegos se ven muy similares entre sí y muy básicos… una pared de alguna pirámide egipcia… toda llena de
> jeroglíficos contando historias con humanos y humanos con cabezas de animales… podríamos tener más de un nivel… los
> mayas… murales budistas o de yoga o de los incas, ¿qué otros murales son muy valiosos?… el sistema solar se debería
> pintar centrado en la cúpula donde estaría el sol… las órbitas se pueden hacer reales y se pueden colocar los
> asteroides principales de sanctuary6» (Berón, ronda 5)
>
> «tenemos los jeroglíficos, mayas, budas y unas como tablas que me parece que son de una civilización que no dejaba
> pinturas, se puede reemplazar por pinturas de otra civilización, ¿quizás persas? ¿chinas? ¿japonesas? Lo importante es
> mostrar pinturas relevantes del mundo que nos adentren en civilizaciones que existan o hayan existido» (Berón, 2026-12-07)

**Composición** (nuestra; datos en `data/muros-nave.ts`, dibujo en `adapters/three/s3-wall-art.ts`):

- **Cuatro murales por muro, tres registros cada uno**: 160 × 120 m (4 × 3 paneles), a 40–160 m sobre el mar (por
  encima de las compuertas y de los pisos que nacen del pie de los muros), con 4 paneles de pared de estación desnuda
  (160 m) entre ellos: la estación sigue viéndose. Cada registro (40 m) es una escena, de arriba abajo, como en una
  tumba o un templo. 48 registros, 49 escenas.
- **Por muro**: norte (el de enfrente al entrar por las compuertas) **todo Egipto**; sur Grecia y China Song; este Bonampak y
  Teotihuacan; oeste Ajanta y Dunhuang (`WALL_ART.pattern`).
- **Egipto** (real, `CULTURES.egipcio`): 12 escenas con humanos y dioses con cabeza de animal (`EGYPT_GODS`: Anubis
  chacal, Horus y Ra halcón, Thot ibis, Sobek cocodrilo, Bastet gata, Jnum carnero, Jepri escarabajo; Osiris, Isis,
  Hathor, Maat, Set), con su corona y lo que llevan (Wilkinson 2003): la pesada del corazón, Hunefer ante Osiris y la
  apertura de la boca (papiro de Hunefer, BM EA 9901); Nefertari con Isis, ante Thot y jugando al senet (QV66); la barca
  de Ra y Set contra Apofis; Nebamun en las marismas (BM EA 37977); Sennedjem arando (TT1); Horemheb ante los dioses
  (KV57); la ofrenda a Sobek (Kom Ombo); Bastet y Ra (composición nuestra con su iconografía). Cada registro lleva un
  friso de bloques, el cielo, **una línea de jeroglíficos** y **columnas de signos** entre las figuras: los signos de
  Gardiner (`GARDINER`) en el orden de las 11 frases reales (`GLYPH_PHRASES`), una tras otra.
- **Grecia** (real): el friso del Partenón. Los **doce dioses del friso este sentados en su orden** (bloques IV–VI), cada
  uno distinto (`OLYMPIANS`: asiento —Zeus en trono—, barba, peinado, ropa y gesto): Hermes con el pétaso en la rodilla,
  Dioniso apoyado en él, Deméter con la antorcha y la mano en la barbilla, Ares abrazado a la rodilla, Hera apartándose
  el velo, Zeus con cetro; la entrega del peplo; Atenea con la égida en el regazo, Hefesto con su muleta; Poseidón con el
  tridente, Apolo con el laurel, Artemisa subiéndose el quitón, Afrodita con Eros y la sombrilla. Y la procesión: las
  doncellas, los jinetes, los portadores y las vacas. Relieve de mármol (su sombra) sobre azul pintado (Verri 2009).
- **China Song** (real, 2026-12-07; antes Inca): el rollo **«A lo largo del río durante el festival Qingming»**
  (Zhang Zeduan, s. XII, Museo del Palacio), **entero y en su orden**, una sección por registro en los seis de sus dos
  murales: las afueras (árboles sin hojas, burros, una silla de manos, sauces), el río Bian (barcos de carga,
  sirgadores, porteadores), el **Puente Arco Iris** (la multitud grita a un barco que baja el mástil y le lanzan una
  cuerda), la puerta de la ciudad con la **caravana de camellos**, las calles (tiendas y tabernas con su bandera, carros
  de bueyes, jinetes) y las gentes de todos los oficios. Seda clara, línea de tinta y colores suaves. Por qué este y no
  miniaturas persas o emaki japoneses: [cielo-nave-y-pinturas.md](../research/cielo-nave-y-pinturas.md) §3 (seis
  registros de 4:1 son 24:1, casi la proporción del rollo, hecho para leerse por tramos). Los registros incas (cantería,
  hornacinas, tocapus) se retiraron: no eran pinturas.
- **Maya** (real): Bonampak, los tres cuartos: la corte con capas blancas y penachos de quetzal, los músicos, la
  inscripción de Serie Inicial (bloques de glifos: dibujo nuestro, no legible), la batalla, los cautivos y la danza.
- **Teotihuacan** (real): Tepantitla (la gran diosa con el árbol, el Tlalocan con sus juegos y nadadores), los jaguares
  con caracol, los coyotes en red de Atetelco, Tláloc derramando el agua.
- **Budistas** (real): Ajanta (Padmapani con el loto azul, el Buda en meditación —padmasana y dhyana mudra, el yoga— y
  enseñando, los jatakas de Chaddanta y Mahajanaka, apsaras) y Dunhuang (feitian con sus cintas, los mil budas, el ciervo
  de nueve colores, el sermón, la bailarina con la pipa a la espalda).
- **Cornisa**: una greca de 12 m por lo alto de los cuatro muros, cortada donde algo está en el muro.
- **Lo que está en un muro manda**: `wallArt(keepOut)` deja fuera **solo los registros** que tocarían algo (un piso que
  se construya contra un muro, de su suelo a 8 m encima); las escenas de esa cultura se reparten entre sus registros que
  quedan (varias, una junto a otra), así ninguna se pierde.

## El cielo: la Vía Láctea de las pinturas al vértice (2026-12-07)

> «el sistema solar no es visible, ¿qué tal si volvemos a tener el sistema sobre una pared como antes? Y en las otras
> paredes creamos otros sistemas cercanos; tengo entendido que el sistema solar pertenece a otro más grande, ¿quizás es
> la vía láctea? ¿Qué hay en su centro? ¿Un agujero negro? Entonces se lo pondría en la punta de la pirámide» (Berón,
> 2026-12-07)
>
> «la idea de la pirámide era dibujar partes de la vía láctea… parece que has creado paneles circulares con cada sistema
> con lo cual se ven aislados en lugar de parte de un todo, pero se ven mejor que los paneles con respiraderos que
> conforman los espacios vacíos de la pirámide, por lo cual se quitarán y así tendremos la zona baja de la pirámide con
> las pinturas y sobre las pinturas la recreación de la vía láctea» (Berón, 2026-12-07 13:15, T16)

Datos en `data/cielo-nave.ts` (cada uno con fuente y etiqueta real / en desarrollo), dibujo en `s3-wall-art.ts`
`buildSky`; investigación en [cielo-nave-y-pinturas.md](../research/cielo-nave-y-pinturas.md).

- **Un solo cielo** desde encima de la cornisa de las pinturas (`SKY.fromY` = `SKY_FROM_Y`, 172 m: la greca pasa a
  estar justo sobre los murales, 160–172 m) por la franja alta de los muros y las cuatro caras hasta el vértice. Abajo,
  las pinturas y la pared de estación entre ellas; encima ya no hay paneles (ni respiraderos) ni discos.
- **Cómo se proyecta** (`DOME`, `domePoint`): como la cúpula de un planetario, una proyección **azimutal equidistante
  desde el centro de la isla**: cada punto del cielo va al lienzo según su ángulo desde el cénit (hasta 80°) y su rumbo.
  Así el cielo se lee entero y sin deformar desde la isla, y los brazos **pasan de una cara a la siguiente sin
  costura** (es una sola función del punto). Vista desde abajo con el muro norte arriba, el muro este (x+) queda a la
  derecha: el mundo es dextrógiro con y arriba, así que la brújula de la nave es la de un espejo; el lienzo se dibuja
  con x a la derecha y norte arriba y se lee sin espejo (la gorra de T5 salía en espejo).
- **La Vía Láctea de frente** (`milkyWay`, `MILKY`, en años luz, vista desde el polo norte galáctico: gira en sentido
  horario y sus brazos van detrás): **Sagitario A\* en el vértice** (4,3 millones de masas solares, como la imagen del
  EHT de 2022, fuera de escala: 3,4°), el bulbo y la barra, los brazos mayores (Escudo-Centauro, Perseo) y menores
  (Norma, Sagitario) en espirales de 12°, el brazo de Orión; polvo oscuro por el lado interior de cada brazo, nubes de
  estrellas, nebulosas rosas (regiones HII) con cúmulos azules jóvenes, cúmulos globulares en el halo y un grano de
  estrellas. Su escala (`DOME_PER_LY`) pone **el Sol justo en el centro de la ventana del sistema solar** (cara norte,
  a 27 000 años luz del vértice, ~41° del cénit) y el borde de la galaxia (50 000 años luz) en los muros (~75°).
- **Las estrellas nítidas** son puntos (`THREE.Points`: 12 000 tenues y 900 brillantes, la mitad a lo largo de los
  brazos), del tamaño de un píxel o cuatro se mire de cerca o de lejos.
- **Un sistema en cada cara, sin disco**: norte el **sistema solar**, este **Alfa Centauri**, oeste la **estrella de
  Barnard**, sur **Épsilon Eridani**, en una ventana de 680 m (`SKY.window`, `facePoint`) dibujada **sobre el cielo**
  (transparente: órbitas con un filo oscuro para leerse sobre la luz de la galaxia, planetas, cinturones de asteroides,
  Kuiper y discos de polvo, nombres); título y fecha arriba; abajo, en las esquinas, la escala y por qué está ampliado.
  - **Sistema solar**: el Sol en medio; los ocho planetas y los asteroides del santuario 6 (142 Polana, su familia,
    Bennu) en sus **órbitas reales de JPL**, donde están el 12-11-2026; cinturón de asteroides y de Kuiper. Escala **en
    raíz cuadrada**: semieje 40·√a m (Mercurio a 25 m, la Tierra a 40, Neptuno a 220, Kuiper hasta 283).
  - **Alfa Centauri** (4,34 años luz): A (G2V) y B (K1V) alrededor de su centro de masas (a = 23,3 UA, e = 0,52, 79,8
    años; 9 m por UA), la **candidata** A b (JWST 2025, en desarrollo, a trazos) y, en un recuadro a otra escala,
    **Próxima** con Próxima b y d (a 13 000 UA: fuera de escala).
  - **Estrella de Barnard** (5,96 años luz): sus **cuatro planetas de 2025** a 7 km por UA, la estrella a su tamaño real.
  - **Épsilon Eridani** (10,5 años luz): Ran (K2V), Ægir (3,5 UA), el polvo templado (en estudio) y el anillo de ALMA,
    en raíz cuadrada como el sistema solar (K = 34).
  - Kepler se cumple en los tres (prueba). Dónde está cada cuerpo: real en el sistema solar, nuestro en los otros.
- **Por qué cuatro ventanas si están juntos**: a la escala de la galaxia los cuatro sistemas son **un solo punto** (el
  más lejano, Épsilon Eridani, a 10,5 años luz: menos de una milésima del cielo; prueba). Cada cara es una **ventana
  ampliada** del vecindario del Sol, y se dice así en cada una («Ventana ampliada: a 4,34 años luz del Sol…; a la escala
  de la Vía Láctea estaría en el mismo punto que el Sol (cara norte)»). La del sistema solar está en su sitio real (el
  Sol en el brazo de Orión) y lleva **tres flechas a sus vecinos en su dirección real en la galaxia** (longitud
  galáctica desde AR/Dec J2000 con la matriz de Hipparcos: Alfa Centauri l = 315,7°, Barnard 31,0°, Épsilon Eridani
  195,8°), cada una con su distancia y la cara donde está.
- La celda de la abeja ya no está en la punta: flota en el eje a media altura, delante de Sagitario A\* visto desde la
  isla ([pupa-abeja.md](pupa-abeja.md)).

**Rendimiento de toda la nave** (árboles, entrenadores, presupuesto de 400 llamadas y 1 000 k triángulos, `tools/rendimiento-nave.mjs`): [rendimiento-nave.md](rendimiento-nave.md).

**Rendimiento** (medido con `renderer.info` en vivo, iPhone 13 emulado): los registros y la cornisa, **una malla** sobre
**un lienzo** (3840 × 1312). El cielo: **4 llamadas de dibujo** (antes 5: cuatro caras de paneles y la malla de discos),
una superficie de 6 728 triángulos (40 filas por cara, para la curva de la proyección) con la galaxia en un lienzo de
2048², los sistemas en otro de 2048² (antes un atlas de 2560 × 2048: +3,1 Mpx de textura) y 12 900 puntos; se dibuja
una vez al cargar la nave (~0,3 s en la nube; los resplandores de los brazos son trazos anchos y los grumos, un sprite
estampado). Sin niebla (es el espacio). En la vista de la isla al norte, 93 → 89 llamadas en total; también se quitaron
los collares de columna que quedaban sobre el techo, fuera de la nave.

Prueba: `data/muros-nave.test.ts` (registros en junta y sobre los pisos, la cornisa sobre ellos y encima el cielo, nada
tapado, cuatro murales por muro, cada escena se ve aunque se quiten registros…), `data/cielo-nave.test.ts` (un sistema
por cara, fuentes y etiquetas, Kepler, todo dentro de su ventana, ventanas en su cara sobre las pinturas; una sola
proyección sin pliegues que cubre muros y caras; el Sol bajo el centro del sistema solar, Sagitario A\* en el vértice,
el borde en los muros; los cuatro en un punto a escala galáctica, las flechas con la longitud galáctica real),
`adapters/three/s3-mountain.test.ts` (paneles solo hasta la cornisa, sin caras de paneles; la superficie del cielo
cubre muros y caras), inventario §3 y §11.

![La Vía Láctea desde el posadero de la abeja: Sagitario A* en el vértice, la celda delante; abajo el sistema solar](../screenshots/s3t16-via-lactea-cenit.png) ![Desde la isla: la celda flotando ante el centro de la galaxia, los sistemas en sus caras](../screenshots/s3t16-celda-flotando.png)

![Desde el muelle de la compuerta sur](../screenshots/s3t16-desde-muelle.png) ![Las pinturas abajo, la greca y encima el cielo (cara oeste: Barnard)](../screenshots/s3t16-pinturas-y-cielo.png)

Antes (T5, retirado): ![Los discos de T5 desde la isla](../screenshots/s3c-cielo-isla-movil.png)

![El rollo de Qingming en sus seis registros](../screenshots/s3c-qingming.png) ![El rollo de Qingming en el muro sur, desde la isla](../screenshots/s3c-qingming-movil.png)

![Murales egipcios en el muro norte (el registro de abajo cede a un piso)](../screenshots/s3m5-egipto-movil.png) ![La procesión del Partenón en el muro sur](../screenshots/s3m5-griego-movil.png)

![Los doce dioses del friso este, cada uno con su gesto](../screenshots/s3m5-dioses-griegos.png) ![Seis registros egipcios](../screenshots/s3m5-egipto-registros.png) ![Bonampak, Teotihuacan, Ajanta, Dunhuang y la procesión griega (con los incas de antes, retirados el 2026-12-07)](../screenshots/s3m5-culturas.png)

## Los edificios del santuario 1, tal cual

Los cinco edificios-árbol del santuario 1 (Servicios, Entrenamiento, Ciencias con su cima, Producción y el Árbol de los
Campos) con **sus pisos, muebles, troncos de agua, anillos, bases y estaciones**, a sus mismas distancias del centro:
`buildTowers` (el mismo código que construye el santuario 1, sin casquetes, mar ni globo) y `buildS1Scene` los dibuja
con `merge`: aquí nada de eso se mueve ni se recolorea, así que sus muebles quietos van **cocidos en una malla por
edificio y material** (no una InstancedMesh por modelo) y cada rebaño en una sola malla; en una sala se pasaba de 662 a
~400 llamadas de dibujo (presupuesto 600, PX-49). `montana.test.ts` comprueba que son los mismos (pisos, alturas, cima).
Sus reglas: [edificios-y-pisos.md](edificios-y-pisos.md).
El hielo al pie de cada tronco (`<torre>:tronco` en el santuario 1) y su cubierta negra (`base:<torre>`) son aquí su
raíz en el lago, `entrenamiento:<torre>:pie` («Raíz de …»), y así lo dice el cartel (`montana.test.ts`). Los servicios del campus (Clínica, Laboratorio…) llevan
a su piso del santuario 1, y el cartel dice el nombre de ese piso (Hospital, Laboratorios…); la residencia está en el muro norte.

**Árboles colosales: glicinias rehechas de cero** (Berón 2026-12-07: «parecen ciempiés… columnas sin variación en el
ancho del tronco… quizás sale mejor rehacerlos de cero»; antes, 2026-11-28, «árboles colosales que sirven de columnas»):
los siete árboles (los cinco del santuario 1 y los dos del entrenamiento, `TRAINING_TOWERS`) son **árboles, no
edificios** (`FloorPlacer.bare` en `buildTowers`): sin tronco de agua, acrílico, puertas, máscaras, fotobiorreactores,
armazón ni base negra. Cada uno es una glicinia (`data/arboles-colosales.ts`, referencia en
[../research/glicinia.md](../research/glicinia.md)) hecha de **bloques de distintos tamaños, cada uno girado** (como el
`CubeTree.cs` de Cold Sanctuary): tres tallos enroscados en sentido horario que se ensanchan hasta ×1,8 en el fondo del
lago, horquilla al 22 % de la altura, **seis brazos** gruesos (regla de Leonardo) que suben en pisos, el primero hasta
**8 m del techo** y los demás más bajos, y se arquean y caen; de ellos ramas y ramillas colgantes con mucho follaje y
**racimos rosas** ('Honbeni'). La copa no baja del camino de las alfombras (170 m) ni se acerca a los pisos de los
muros ni a la de su vecino (`CROWN_REACH`, `colossalTrees`). Lo que estorba (tallos y brazos) entra en el mundo como
sólidos; las alfombras los rodean (`carpetRoute`). Su estación del pie está en una **raíz** a ras del agua («Raíz de …»).
Las ramas dan las **perchas** y los sitios de nido de los insectos (`plantas-nave.ts` `branchPerches`, `branchPerchOf`,
`nestSites`; `perchOf` las usa cuando una rama está más cerca que una planta). Dibujo: `adapters/three/s3-giant-trees.ts`
(tres mallas por árbol: madera juntada, hojas y racimos instanciados).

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

## Compuertas y túneles (regla E14)

> «Sobre la plataforma donde empieza el juego veo muchas piedras y hierba… las puertas al interior están en el aire,
> imagino que se las debería crear como túnel que atraviesa la montaña» (Berón, 2026-12-07)

Tres compuertas de acero en la cara sur (sur, con el helipuerto del campus en su explanada; suroeste; sureste), en lugar
de las cuevas. **Tamaño**: el mayor animal del santuario + 2 m a cada lado y por encima, nunca menos que la puerta de un
tronco del santuario 1 (`GATE_PASSAGE`, de `LARGEST_S3_ANIMAL`).

- **Fuera, a ras del suelo y en su portal** (`bioma-island.ts` `PORTAL`, dominio `mountain.ts` `PortalDef`/`bankAt`):
  la hoja está en un **portal de hormigón** (muro frontal de 12 m de grueso, 3 m más ancho a cada lado y 3 m más alto que
  el paso) y detrás la tierra se amontona sobre la abertura hasta la ladera (`top`, cayendo 1:1 a los lados y a 40 m del
  frente): la compuerta es la boca de un túnel en la montaña, no una puerta en el aire. Delante, el suelo está nivelado
  al umbral en todo el ancho de la hoja (los rellanos de las compuertas suroeste y sureste miden lo que la compuerta).
  El muro frontal es dos celdas de la rejilla del suelo dibujado (6 m) de grueso: el escalón del suelo, del umbral al
  terraplén, queda dentro de él. Fuera, ante la hoja, el botón naranja dice **«Entrar»**. Por lo demás la montaña sigue
  **maciza**: sin cuevas ni túneles a la vista.
- **Dentro, el túnel** (`montana.ts` `GATE_TUNNEL`): tras la hoja, un túnel recto de **48 m** del ancho y alto de la
  compuerta (40 × 13,8 m), cajón de hormigón con un marco cada 8 m y **tres filas de luces** en el techo, que sale por
  el **muro sur de la nave** (abierto ahí: `gateAlongWall`) a su muelle con estación de alfombras. «Salir» está junto a
  la hoja, al fondo sur del túnel. Áreas: «Túnel de la compuerta …» (`entrenamiento:compuerta-<id>:tunel`).
- **Por qué sigue la pantalla de carga**: la nave es otra escena (más ancha que la montaña, en `NAVE`), así que el túnel
  está en la escena de dentro (`NAVE.sceneHalf`: 60 m más allá de los muros, lo que `aerial-sanctuary.ts` `inHall` dibuja
  como dentro) y el cambio de escena ocurre en la hoja, como hasta ahora: «Entrar» la pone al pie del túnel, mirando a la
  nave, y anda (o «Ir») hasta el muelle. En el grafo, los dos lados de la hoja son un paso con `gate` (coste 20).
- **Explanada despejada** (`MountainDef.clear`, `keptClear`): donde empieza el juego (el helipuerto, en la explanada de
  la compuerta sur) caían la pedrera de las pikas (sus piedras sueltas) y la hierba y los cojines de la pradera alpina
  (a 4 500 m reales). Ni plantas ni piedras en la explanada (28 m alrededor), en el umbral y el portal de cada compuerta
  y a 4 m de los senderos entre ellas (`s3-biome-models.ts` las salta).

Pruebas: `domain/mountain.test.ts` (terraplén, suelo despejado), `data/montana.test.ts` («a ras del suelo… no en el
aire», «tras cada compuerta, un túnel andable y con su luz»), inventario §1–§2.

![El portal de la compuerta sur](../screenshots/s3t-portal-sur-movil.png) ![La compuerta sureste a ras del suelo](../screenshots/s3t-portal-sureste-movil.png)
![El helipuerto despejado](../screenshots/s3t-helipuerto-despejado-movil.png) ![El túnel hacia la nave](../screenshots/s3t-tunel-movil.png)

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
