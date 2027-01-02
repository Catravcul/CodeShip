# El Terreno Polar: el santuario de hielo con los edificios de earth/ice

> Berón, 2026-12-30: «me parece que la carpeta de earth/ice ha avanzado, hay nuevas plantillas y documentación… con ello
> crearemos una copia del santuario de hielo en el mundo abierto… un plano del mapa y hábitats y posiciones para los
> edificios, así que asegúrate de crear los modelos a máximo detalle para el mundo abierto y recrear el santuario de hielo
> sin perder al actual». Y: «realizar los modelos con bucles sin límite de iteración para que cada elemento esté hecho con
> lujo de detalles, creas renders en mismas vistas que plantillas para comprobar igualdad».

Escenario `terreno-polar` (santuario 1). Es **el mismo santuario de hielo** que [el polo del dragón](polo.md), que sigue
como estaba: el mismo estrecho de Hinlopen, su fauna y sus hogares, el dragón de hielo y la morsa, los Wendigos, los
maestros, la ventisca y el Comandante Solar. Cambian los edificios: en vez de los edificios-árbol del santuario 1, los
seis **edificios polares** de la carpeta `cast-love/earth/ice`, torres que flotan alrededor de su tronco de mar, cada uno en
su nodo del plano maestro. Su ley (guardián, insignias, jefes, maestros) es la del polo del dragón: una entrada de
`ley-santuarios.ts` para los dos, porque son los mismos seres en el mismo sitio.

## De dónde sale (cast-love/earth/ice; todo allí es borrador o propuesta, no canon)

| Qué | Documento de earth/ice | Etiqueta |
|---|---|---|
| Los seis edificios y su forma | las seis láminas ortográficas v01 (`*_plantilla-ortografica_*.png`) | en desarrollo |
| Dónde va cada uno | `Terreno-Polar/Implantacion-y-zonificacion-terreno-polar_v04.md` y `Plano-maestro-terreno-polar_v04.svg` | en desarrollo |
| Las salas del Centro de Entrenamiento | `Centro-Entrenamiento-Polar/` (fichas FZA, CAR, CAL, YOG, DOJ, RIN, VES, REC) | en desarrollo |
| Hábitats y especies | `Terreno-Polar/Matriz-habitats-y-especies_v01.md` y la zonificación v04 | en desarrollo (montado: «Las reservas de la matriz») |
| Los mandos nuevos | `Centro-Entrenamiento-Polar/…/25_propuesta-mandos-paginados-yoga-SIC.md` y sus JSON | en desarrollo (montados en la sala de Yoga: [sic-yoga.md](sic-yoga.md)) |
| El Comandante Solar | `Comandante-Solar-Polar/…estudio-ortogonal_v02.png` | en desarrollo (no montado: abajo) |

El estrecho, su hielo y su fauna son los reales del polo del dragón ([polo.md](polo.md), con sus fuentes).

## El plano: los nodos v04

El plano v04 está dibujado sobre el marco del polo del dragón (X este, Z sur, ±700 m), así que sus nodos se usan tal
cual (`modules/polo/data/polares.ts` `SITIOS_POLARES`, campo `nodo`). Pero cada edificio es su lámina **agrandada
entera** hasta que su tronco deja 34 m de agua libre (D-TP7, abajo «Los modelos»): miden de 190 a 310 m de ancho y en su
nodo no cabe ninguno junto a sus vecinos. Cada uno flota **lo más cerca de su nodo que cabe** (nuestro: el plano no los
dibuja a esta escala):

| Edificio | Nodo v04 X, Z (m) | Dónde flota X, Z (m) | Se mueve | |
|---|---|---|---|---|
| Centro de Convivencia | 100, −40 | 140, −40 | 40 m al este | el sitio del árbol de servicios |
| Centro de Entrenamiento | 300, 50 | 360, 80 | 67 m al sureste | el del árbol de entrenamiento |
| Centro de Ciencias | −50, −230 | −50, −240 | 10 m al norte | el del árbol de ciencias |
| Centro de Cultivo | −260, −130 | −280, −170 | 45 m al noroeste | el del árbol de producción |
| Residencia | −60, −470 | 60, −470 | 120 m al este | el del árbol de campos |
| Edificio Maestro (Atrio de Origen) | −300, −470 | −250, −460 | 51 m al este | nodo nuevo |
| Comandante Solar colosal | −50, 36 | −50, 36 | no | donde ya estaba |

Los sitios se buscaron con dos medidas de cada edificio (`polares-pisos.ts`, escritas por el generador):

- **su claro** (sus pisos, sus muelles y 8 m de agua): en agua libre, sin tocar el del colosal ni las celdas reservadas,
  y a más de 300 m de W1;
- **su huella** (`radio` y `sectores`: hasta dónde llega su pieza más lejana hacia cada diez grados; los estandartes y
  las placas solares sobresalen de los pisos, en lo alto, hasta 39 m en la Residencia): a 10 m de la huella de cada
  vecino y del témpano del colosal, y entera dentro de la calma de la ventisca (`huellaPolar`).

Con eso se movieron los seis lo menos posible. La Residencia es la que más se aparta: el Maestro no cabe en su nodo (se
sale de la calma) y entre los dos hacen falta unos 300 m. **Cuatro icebergs se apartan, solo en este escenario**
(`ICEBERGS_POLARES`, que `polo.ts` pone con `ponerIcebergs` de `domain/hielo.ts`; en el polo del dragón siguen donde
las fotos): el largo esculpido de la foto, que estaba donde ahora flota la Residencia, pasa de (140, −420) a
(285, −470), y las dos torres le hacen sitio (22 m, a (400, −430)); el domo pequeño, de (30, −320) a (80, −295); y el
esculpido pequeño, de (470, 120) a (525, 145). Sin apartarlos los edificios habrían tenido que irse a más de 200 m de sus
nodos.

Cada edificio mira, con su frente, al Comandante Solar colosal (nuestro: el plano no da orientación). Una prueba
(`polares.test.ts`) vigila que cada uno guarde su nodo y flote a 120 m de él como mucho, en agua libre (su claro, con los
muelles, sin tierra, glaciar, acantilado ni iceberg), que sus huellas no se toquen entre ellas ni con el colosal, que
quepan en la calma de la ventisca y que los icebergs apartados sean esos cuatro, enteros y sin tocar a otro.

La fauna del estrecho los rodea (`polo-fauna.ts`, `evita`): los nómadas bordean cada claro, y la familia de la ballena,
cuyo sitio queda entre el Maestro, Ciencias y Cultivo, nada su círculo entero fuera de los tres (`apartar`, en
`domain/hogares.ts`).

## Los modelos

`tools/blender/polar_abierto.py` → `public/modelos/polar/<id>.glb.gz` y las medidas de sus pisos
(`modules/polo/data/polares-pisos.ts`, escrito por la herramienta). Lo que se hace dentro de `Lujo.real` (muebles, aparatos, gente), menos lo que está al aire (`al_aire`: el muelle, la cubierta, sombrillas, flores), va en su
propia malla, `<id>-dentro`, que el ajuste «Interiores unidos» deja de dibujar en los edificios en los que no se está
([rendimiento-mundo.md](rendimiento-mundo.md)).

Cada edificio se construye con **la misma función que su modelo de guerra** (`tools/blender/rts_polo.py`), es decir, con
la silueta ya comparada con su lámina v01, pero **agrandado entero** (D-TP7, Berón 2026-12-30: «las láminas deben
coincidir, la idea es que se agrandaba el edificio completo en escala, de modo que habrían crecido los pisos y todo»):
cada píxel de la lámina vale los metros que hacen que el agua de su tronco mida 34 m de diámetro (`AGUA_LAMINA`: el
radio del agua en la lámina, en píxeles; 17 m entre ese radio). Las proporciones son las de la lámina; lo que crece es
todo a la vez: tronco, pisos, alturas, cúpulas, estandartes.

| Edificio | Agua en la lámina (radio) | Metros por píxel | Frente al modelo de guerra | Alto | Planta |
|---|---|---|---|---|---|
| Centro de Entrenamiento | 38 px | 0,45 | × 2,24 | 184 m | 232 × 190 m |
| Centro de Ciencias | 24 px | 0,71 | × 3,54 | 296 m | 204 × 207 m |
| Centro de Cultivo | 24 px | 0,71 | × 3,54 | 298 m | 203 × 201 m |
| Centro de Convivencia | 24 px | 0,71 | × 3,54 | 299 m | 216 × 201 m |
| Edificio Maestro | 25 px | 0,68 | × 3,4 | 280 m | 220 × 201 m |
| Residencia | 17 px | 1 | × 5 | 412 m | 309 × 284 m |

**Las personas, los muebles, las barandillas, las escaleras y las plantas no crecen** (`Lujo.real`: se dibujan a 0,2 m
por píxel y se encogen alrededor de donde están); como las salas y las terrazas son más grandes, hay más de todo (más
grupos, más filas de aparatos, más jardineras, más mesas). Va con piezas finas (`Lujo`) y con lo que se ve al caminar:

- cada muro de cristal con sus montantes, travesaños y cristales; cada barandilla con sus postes, sus barras y su vidrio;
- cada losa con su borde de luz, su pavimento y sus vigas; cada mata con sus flores una a una; cada placa solar con sus
  obleas y su bastidor; lo redondo, redondo (el tronco, las cúpulas, las burbujas);
- las **personas a su tamaño** (1,75 m, de bulto, con su postura) y lo que usan;
- en el Centro de Entrenamiento, **cada sala amueblada con lo que lista su ficha**: fuerza (jaulas, plataforma, banco,
  mancuernas, pesas rusas), cardio (cintas, remos, bicicletas), calistenia (estructura, anillas, cuerda, espalderas), yoga
  (esterillas, espejo), dojo (tatami, sacos), ring, vestuarios (taquillas, duchas) y recuperación (bañeras frías,
  tumbonas, camilla); el anillo con bancos, plantas y mostradores;
- en los otros cinco, **lo que listan sus fichas, en dos sitios**: dentro de cada invernadero, en lugar de su masa verde,
  una sala con su pasillo, dos filas de jardineras (un árbol o una mata con su fruto en cada una), sus puertas y, a lo
  largo del pasillo, los muebles del edificio; y en cada terraza, donde la lámina deja sitio (`amuebla`, que anota lo
  que ya ocupa cada pieza de la lámina). Ciencias: mesas de laboratorio con microscopio, matraces y pantalla, estación
  meteorológica, telescopio, estanterías, mesa de mapa. Cultivo: bandejas de hidroponía bajo sus lámparas, torres de
  cultivo, cajones de cosecha. Convivencia: mesas redondas servidas, caballetes, juegos de la guardería, sofás, hamacas.
  Maestro: mesa de coordinación con el santuario en luz, archivo, banco de taller. Residencia: rincones de sofá,
  tumbonas, mesas, hamacas. Los invernaderos con cuarto encendido (los de la lámina) se quedan como son;
- en todos, la cubierta con sus bolardos y farolas y **dos muelles**, que es por donde se sube a bordo: un pontón en el
  agua con su barca amarrada, una **torre de escaleras** pegada al casco (la cubierta queda de 15 a 31 m sobre el mar:
  tramos de 14 peldaños de 0,32 m que van y vuelven, con su rellano) y una pasarela de la cabeza de la torre a la cubierta.

| Modelo | Triángulos | Peso (.glb.gz) |
|---|---|---|
| `polar-entrenamiento` | 423 000 | 4,2 MB |
| `polar-ciencias` | 128 000 | 1,3 MB |
| `polar-cultivo` | 140 000 | 1,6 MB |
| `polar-convivencia` | 139 000 | 1,5 MB |
| `polar-maestro` | 186 000 | 2,0 MB |
| `polar-residencias` | 147 000 | 1,7 MB |

En total 1,16 millones de triángulos (antes de agrandarlos, 0,92): lo que se añade es la gente y los muebles de más.

(Los de guerra pesan entre 21 000 y 32 000 triángulos.) Se descargan uno tras otro al entrar, el más cercano primero.

### El bucle de revisión

    npx vite --port 5199 &
    python3 tools/polar/comparar.py <carpeta de las láminas> <carpeta de salida> [polar-entrenamiento …] [--cerca]

Pone cada vista de la lámina (frente, espalda, laterales, cenital) junto al modelo visto desde el mismo lado y al mismo
tamaño; con `--cerca`, además cada vista partida en seis y ampliada, para comparar lo pequeño. Se lista lo que difiere,
se corrige en `polar_abierto.py` y se repite. ![El Centro de Entrenamiento junto a su lámina](../screenshots/terreno-polar-comparacion-entrenamiento.jpg)

**Vueltas dadas:** una completa a los seis y dos al Centro de Entrenamiento (el muelle, que entraba en el casco; el tronco,
con sus aros y montantes de luz), y otra a los seis al agrandarlos enteros (2026-12-30: las proporciones de cada vista
vuelven a ser las de su lámina). El bucle sigue abierto: ver «Lo que falta».

### En qué no son iguales a la lámina, y por qué

- **Las personas.** Las láminas las dibujan de unos 5 m, para leerse desde el cielo de la guerra. Las fichas de las salas
  dan salas de 18 × 16 m y 8 m de alto, que es el edificio de la lámina a 0,2 m por píxel (la medida de los modelos
  de guerra y la que usa el plano v04 para sus huellas). En el mundo abierto ella mide 1,7 m y el edificio es de 2,2 a
  5 veces mayor (el tronco de 34 m), así que las personas van a su tamaño y las salas, que ahora miden 40 × 36 m o más,
  se llenan con más gente y con más aparatos. **Las medidas de sala de las fichas ya no valen** para estos edificios.
- **Los muelles** no están en las láminas: hacen falta para subir desde el mar. La comparación no cuenta sus pontones al encajar.
- **La silueta** es la de los modelos de guerra. Donde la lámina no concuerda consigo misma (el frente del Centro de
  Entrenamiento no dibuja las alas de delante que sí dibujan sus laterales), se sigue lo que ya decidió ese modelo.

## El Comandante Solar colosal (estudio v02)

En su nodo (el sitio del Solar en el polo del dragón), en lugar de la medusa de aquel, el colosal del estudio
`Comandante-Solar-Polar_estudio-ortogonal_v02.png` (en desarrollo: propuesta de earth/ice): lirios y capullos encendidos,
campana de aurora con volantes, núcleo negro a medio velar, bosque de tentáculos ramificados con sus hojas negras y
raíces con fresas. **Las hojas negras nacen de los tentáculos** (Berón 2026-12-30; el dossier de earth/ice del mismo
día: «nacen directamente de las ramificaciones y se orientan hacia la luz»): cada una sale con su tallo de un tentáculo,
también de los doce que cuelgan del borde de la campana; ya no hay hojas que salgan de las raíces.

- **Modelo**: `polar-comandante` (`tools/blender/polar_solar.py`), 123 000 triángulos, 1,2 MB. Su forma es la del ligero de
  la guerra (`rts_polo_solar.py`, del mismo estudio), con las piezas finas: pétalos de trece filas con sus venas de luz,
  hojas negras de once costillas con sus nervios, volantes al doble de puntos, lo redondo, redondo. Añade el velo que
  cuelga bajo la campana y las motas de luz que suben de él.
- **Medida**: la de las láminas de los edificios (0,2 m por píxel): 172 m de alto, campana de 43 m de radio, raíces hasta
  76 m. (La medusa del polo del dragón mide 141 m a la cima de la campana.)
- **Su témpano**: el estudio lo dibuja sobre la nieve y el nodo cae en el mar: está sobre un témpano de nieve de 90 m de
  radio, que se camina (0,44 m sobre el mar; por el oeste toca la banquisa). Quien nada sube a él, y a los pontones de
  los muelles, como al hielo del estrecho (`TerrenoArboles` con `salir`: hasta 0,8 m sobre el mar); quien bucea pasa por
  debajo, hasta los vientres de las insignias. Las orcas nómadas, cuyo rodeo lo cruzaba, lo rodean (`rodear`, hogares.ts). En él, como en el
  estudio: dos iglús, gente a su tamaño (recogen fresas, con sus cajones y trineos), renos y farolas.
- **En la escena** (`PolaresVista`): lo que es luz se dibuja sin sombra (no depende de la hora); el témpano y lo que hay en
  él, a la luz del día; el velo, traslúcido. Llega el primero. Los mini que rondan cada edificio siguen siendo los del
  Comandante Solar (`ComandanteSolar` con `colosal: false`), y bajo el mar siguen los vientres de las insignias.
- **Se llega** andando por el hielo o nadando, por «Ir» del Mapa, o en alfombra: tiene su estación en el borde sur, a la
  que se vuela desde cada cubierta. Las alfombras lo rodean: su cuerpo es sólido por encima de 8 m (cuatro cajas: los
  tentáculos con sus hojas, abajo y arriba, la campana y la corona, `CUERPO_COLOSAL_M`, medidas sobre el modelo: las
  hojas llegan a 67 m del eje por debajo de 30 m de alto y a 56 m hasta el borde de la campana), así que tampoco ella lo
  atraviesa volando; por debajo, en la nieve, se anda entre sus tentáculos.
- **En qué no es igual al estudio**: la campana es más pálida y con menos capas de volantes; no se mueve (la medusa del
  polo late: es un sombreado; este es un modelo); sin halo de luz propio ni aurora en el cielo; los tentáculos y las raíces
  no paran el paso a pie, y lo que para el vuelo son cajas, no su forma.

![El colosal: el estudio y el modelo en sus mismas vistas](../screenshots/terreno-polar-comandante.jpg)

## Caminarlo

- Los pisos de cada modelo (cada losa, la cubierta, el mirador del anillo, los muelles y sus peldaños) son suelo: se
  cortan en tiras (`tiras`) y los camina el mismo terreno de los edificios-árbol (`terreno-arboles.ts`).
- **A bordo**: nadando hasta un pontón y por su escalera, o por el Mapa («Edificios polares»).
- **De piso en piso**: en alfombra, como en los edificios-árbol. Cada piso con nombre o de más de 150 m² tiene su estación,
  en el borde más despejado, con su carril por fuera. Las láminas no dibujan escaleras entre pisos.
- **El tronco** es agua abierta al mar, de debajo del casco a la corona: se sube nadando por dentro. Su agua son
  cilindros (`cilindrosTronco`): el lumen de 34 m, entero del mar a la corona, y, donde la lámina lo ensancha (el pie y
  la corona), otros más anchos; cada piso que lo toca se recorta en el agua que hay a su altura (`radioTronco`), así
  que del piso se entra al agua sin hueco por el que caer. Junto al lumen, en el pie, se sube hasta donde el tronco
  se estrecha. Volando no la sostiene (la atraviesa como el cristal).
- Los mini del Comandante Solar hacen su ronda alrededor de cada edificio, hasta su altura.

![El Centro de Entrenamiento en el estrecho, en el móvil](../screenshots/terreno-polar-entrenamiento-movil.jpg)

## Las reservas de la matriz

La matriz de hábitats de earth/ice y su zonificación v04 dan diez celdas. Están en
`src/modules/polo/domain/reservas-polares.ts` con sus especies, sus rasgos y sus reglas tal como las escribe la matriz;
el Mapa las lista en «Reservas» y, al aire libre, la línea de arriba dice en cuál se está.

| Celda | Qué es | Aquí |
| --- | --- | --- |
| M1 | Mar abierto y corredor pelágico | del polo: jorobada, orcas (rodean el témpano del colosal) y krill |
| M2 | Hielo fijo y borde de polinia | del polo: respiraderos y guaridas de la foca anillada, el oso nómada |
| M3 | Bajíos y playa de grava (Torellneset) | del polo: morsas y belugas |
| T1 | Tundra insular | del polo: renos y zorro |
| T2 | Borde de tundra y nieve profunda | del polo: la guarida de la osa |
| A1a | Alkefjellet | del polo: araos y zorro |
| **A1b** | Colonia de pingüino Adelia | **nuevo**: nidos de guijarros en anillo en la orilla sur de Torellneset, y la pareja con sus dos pollos |
| **A1c** | Colonia de pingüino emperador | **nuevo**: hielo fijo al abrigo de una cresta con sus bloques, el padre con el pollo sobre los pies y la madre |
| A2 | Frente glaciar e icebergs de visita | del polo: el frente, sus icebergs y la gaviota marfil |
| **W1** | Casquete silvestre | **nuevo**: cresta, ventisquero con su cueva, posadero con la pareja de petreles, flora baja, y la celda del árbol carnívoro de hielo con su miel, su enjambre de abejas de las nieves y sus arañas |

- **De la matriz, sin cambios**: las reservadas (T1, T2, M2, M3, A1 y W1) no tienen dentro edificio, claro, muelle ni
  estación (lo vigila la prueba); las dos especies de pingüino, en colonias distintas; el árbol carnívoro, aislado en su
  celda; lo pendiente (pulpo, lemming, búho nival, foca leopardo, bosque de algas) no se dibuja.
- **Nuestro** (la matriz dice que no define coordenadas ni superficie): el centro y el radio de cada celda, dentro de la
  calma del polo (más allá de 650 m la ventisca empuja de vuelta) y fuera de las charcas de deshielo; la forma de cada
  pieza. Población: **una familia por especie**, como en el polo (Berón 2026-12-17); la matriz remite al plan de fauna
  vigente. Una colonia entera sería otra decisión.
- **Datos reales**: Adelia pone 2 huevos (de 1 a 3) en una depresión forrada de guijarros que recoge o roba (NZ Birds
  Online); el emperador cría sobre hielo fijo trabado entre islas o icebergs varados, solo el macho incuba y se apiñan
  para perder menos calor (Australian Antarctic Program). Las dos especies son del antártico: el santuario es artificial
  y junta los dos polos, y lo dice al mirarlas. El árbol, sus abejas y sus arañas son **ficción** del santuario.
- Lo vivo va al ×2 de fuera (reglas §6.3). Cada familia se mira con el botón de acción.
- Choque anotado ([contradicciones](../canon/contradicciones.md) C12): en Cold Sanctuary el árbol cazador vive en una
  celda bajo el agua del Santuario Marino (Berón, 2026-11-05); la matriz lo pone en una celda silvestre propia de W1.
  Aquí está como dice la matriz, cerrado por una cresta, hasta que Berón decida.

![La colonia de Adelia, la del emperador y el árbol carnívoro de hielo](../screenshots/terreno-polar-reservas.jpg)

## Lo que falta (tandas siguientes)

- **Más vueltas del bucle** en cada edificio: los otros cinco ya tienen muebles de sus fichas, pero un catálogo corto
  por edificio y no módulo a módulo (Ciencias tiene más de sesenta módulos CP; Convivencia, FOR/COM/GUA/ART/JAR; Cultivo,
  sus fichas 00–20); los árboles de los invernaderos son menos frondosos que el verde de la lámina; los invernaderos con
  cuarto encendido no tienen el cuarto amueblado. Los puntales del Centro de Entrenamiento, más finos que en la lámina.
- **El colosal, más vueltas**: que lata (el sombreado de la medusa del polo, sobre el modelo), su halo y su aurora, más
  capas en la campana, y que sus tentáculos paren el paso.
- **Los mandos nuevos (SIC), más rebanadas**: el yoga ya se juega con las páginas de mandos del cuerpo
  ([sic-yoga.md](sic-yoga.md)); faltan las otras rebanadas del ciclo de aprendizaje (jaula de fuerza, cinta, anillas,
  remo), los objetivos de instructor y que el cuerpo sea ella y no un maniquí. Los aparatos ya están en las salas.
- **Las reservas, más vueltas**: las especies de la matriz que aún no están (foca de Weddell, delfín mular, bancos de
  peces, buey almizclero, liebre ártica), que las familias nuevas tengan su jornada y su trato como las del polo
  (`polo-fauna.ts`), el efecto de la miel del árbol, y más detalle en el posadero. Lo que la matriz deja pendiente
  (pulpo, lemming, búho nival, foca leopardo, bosque de algas) sigue sin dibujarse.
- **La jornada de los humanos y las tareas** en estos edificios (hoy, solo en el polo del dragón).
- El mini propio de cada edificio (ballena, krill, diatomeas, orca, oso, petrel: `adapters/three/solar-minis.ts`).
- Paredes: el cristal de las galerías aún no detiene el paso.

## Lo que earth/ice deja abierto y aquí no se resuelve

- **El lumen del tronco** (TP7, decidido por Berón y hecho: ver el final de este punto). Desde el 30-12 la carpeta lo fija como dirección común en sus seis
  edificios (README, base común, `Centro-de-Convivencia-Polar/plantillas/03_interfaz-tronco-34x34-y-circulacion.md`,
  Maestro `02`, Cultivo `19`, la sección v03 de Entrenamiento): un lumen **redondo de Ø 34 m de agua libre** (no un
  cuadrado de 34 × 34 m: 908 m² frente a 1 156), con la pared, el exterior, los apoyos, las puertas y la altura de los
  pisos **sin fijar**; sus láminas v01 quedan como históricas, «no se dan por compatibles con Ø 34 m». Los modelos de
  aquí (y los de guerra) seguían las láminas v01: troncos de Ø 6,8 m (Residencia), 9,6 (Ciencias, Convivencia, Cultivo),
  10 (Maestro) y 15,2 (Entrenamiento), en edificios de 72 a 99 m de ancho. Medido sobre `polares-pisos.ts`
  (2026-12-30), tres caminos:
  1. **Ensanchar solo el tronco** (el exterior, como la lámina): nada se mueve en el mapa (nodos, reservas, claros,
     estaciones de alfombra, huellas de guerra). Dentro, los pisos pasan a ser un anillo de unos 20 m alrededor del
     tronco (36 en Entrenamiento) y hay que sacar del agua los trozos de piso que hoy no llegan a 20 m del eje: 19 de
     76 en Cultivo, 17 de 64 en Ciencias, 14 de 73 en el Maestro, 5 de 65 en la Residencia, 4 de 53 en Convivencia y
     ninguno en Entrenamiento (el más fácil: solo su tronco y su corona). El tronco deja de coincidir con la lámina v01.
  2. **Agrandar también el exterior** lo mismo que el tronco (unos 24 m): edificios de 96 a 123 m; los nodos están a
     219–242 m, así que caben, pero cambian las huellas de guerra, los claros y hay que volver a comprobar el iceberg
     vecino de Entrenamiento. Escalar el edificio entero hasta Ø 34 m (170–230 m de ancho) no cabe.
  3. **Dejarlos como las láminas** hasta que la carpeta fije pared y exterior.
  **Berón eligió el 2** (2026-12-30, [D-TP7](../canon/decisiones.md)): agrandar también el exterior. Se hizo primero
  ensanchando el tronco y alejando lo demás lo mismo, sin escalar las piezas; **Berón lo corrigió el mismo día**: «las
  láminas deben coincidir, la idea es que se agrandaba el edificio completo en escala, de modo que habrían crecido los
  pisos y todo». **Hecho así en los seis** (arriba, «Los modelos» y «El plano»): cada edificio es su lámina v01 entera, a
  la escala que da a su tronco 34 m de agua libre; miden de 184 a 412 m de alto, se han movido de 10 a 120 m de sus nodos
  y cuatro icebergs se han apartado. Lo nuestro (la carpeta no lo fija): la pared del tronco, medio metro; que la gente y
  los muebles no crezcan; los sitios nuevos. Los modelos de guerra no crecen (su tamaño en la guerra es el de todos los
  santuarios). ![La Residencia y el Centro de Ciencias a su escala, en el móvil](../screenshots/terreno-polar-escala-movil.jpg)
  ![El muelle del Centro de Entrenamiento: pontón y torre de escaleras](../screenshots/terreno-polar-muelle-movil.jpg)
  **Abierto:** la Residencia sale cinco veces mayor que su lámina a 0,2 m por píxel porque su lámina dibuja el tronco más
  fino que las otras (412 m de alto, más del doble que el colosal, de 172 m): es lo que da la regla, y está en
  [contradicciones](../canon/contradicciones.md) (C13) por si Berón la quiere de otra medida.
- La puerta de servicio de 7 × 7 m y la circulación seca aparte: no están en las láminas v01.

## Su gente

Todos los humanos que tenemos (reglas.md §6.6), con `src/gente-escena.ts`: en la banquisa, el témpano del Comandante Solar y las cubiertas de los seis edificios. Cada uno cambia de sitio con la jornada (andando dentro de un
corro, en alfombra de uno a otro), sale en el Mapa («Personajes») y siempre hay varios a la vista donde se llega. Los sitios: `modules/polo/application/gente-polares.ts`.
