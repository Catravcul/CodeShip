# La abeja gigante del santuario 3: su panal flotando en el centro de la nave y su vida de miembro

> **2026-12-09 (T25)**: Berón (D3, 2026-12-08): «la celda de la abeja pasa a ser un panal real, semitransparente para ver
> el desarrollo dentro»; (D13) «el panal puede ir a 90m supongo, lo que quiero es que sea visible desde la entrada»; (D20)
> «la abeja colosal se debería parar sobre el tronco de estos árboles». La celda suelta pasa a ser **un panal de cera de
> dos caras** que flota en el eje de la nave con **su celda de cría a 90 m** sobre el lago y **su cara hacia las
> compuertas**: se ve al salir de cualquier túnel. Celdas hexagonales reales (dos paredes verticales, subidas 13°), de
> cera semitransparente, con la miel operculada, el polen y celdas limpias alrededor de la cría; la pupa se ve dentro. Al
> nacer sale por la boca de su celda, rodea el panal y va a agarrarse al tronco del árbol colosal más cercano; duerme
> agarrada a la cara del panal. Antes (abajo) la celda flotaba a media altura (~512 m), boca abajo.
>
> **2026-12-07 13:15 (T16)**: Berón: «la abeja ya no va en la punta y pasa a estar en el centro vertical de la pirámide,
> flotando». La celda deja el vértice (y su pedúnculo de cera): **flota en el eje de la nave, a media altura entre la
> isla y el vértice** (~512 m), boca abajo, delante de Sagitario A\* visto desde la isla; sube y baja 1,2 m cada 14 s.
>
> **2026-12-07 (T8)**: Berón: «la abeja gigante debe seguir la lógica del pulpo: ¿cómo nace la abeja? Que se cree en una
> celda de miel en la punta de la pirámide y que salga desde allí hacia abajo… que luego sea miembro del santuario,
> entrenado para realizar tareas adecuadas a su tamaño». La celda ya no está de pie en la isla: **cuelga bajo el vértice**
> (bajo Sagitario A\*, en los 30 m que deja el cielo: `SKY.apexFreeM`), y en el centro de la isla queda su **posadero**.
> Antes: la pupa en el centro de la nave excavada (2026-11-28), sustituta del globo de nubes (2026-11-26).

![El panal visto desde el borde del túnel de la compuerta sur (T25)](../screenshots/s3t25-panal-desde-compuerta-sur.png) ![De cerca: la pupa de ojos rosados en su celda de cría, la miel operculada arriba](../screenshots/s3t25-panal-pupa-cerca.png) ![La abeja n.º 1 dormida, agarrada a la cara del panal junto a la celda de cría](../screenshots/s3t25-abeja-durmiendo-panal.png)

Antes: ![La celda vista desde abajo, volando: la pupa dentro](../screenshots/s3c-abeja-celda-movil.png) ![La abeja n.º 1 junto a su posadero, con «Enseñar a la abeja»](../screenshots/s3c-abeja-miembro-movil.png)

## Cómo nace (real, acelerado como el huevo del pulpo)

Una obrera de *Apis* pasa **3 días de huevo, ~6 de larva abierta y ~12 en la celda operculada** (prepupa y pupa): 21 días
en *A. mellifera* (Winston 1987, *The Biology of the Honey Bee*); en *A. cerana*, 19–20 (Oldroyd y Wongsiri 2006). Aquí
3 + 5 + 11 = 19 días (detalle por etapa más abajo), en los minutos del ajuste «Duración del desarrollo de la abeja».

1. **Su celda de cría está en el centro de la cara sur del panal** (T25), tumbada y subida 13° como una celda real de
   obrera (que el panal flote: ficción). El huevo de pie en el fondo, sobre el septo; la larva en C en el fondo;
   operculada al día 8 (su opérculo es translúcido para ver la pupa); la pupa tumbada con la cabeza hacia el opérculo.
2. **Emergencia**: roe el opérculo desde dentro (real, Winston 1987), **sale por la boca** a lo largo de su eje (hacia
   el sur), sigue un poco hacia fuera y **rodea el panal** a media abeja de su caja (en planta) hasta el **tronco** donde
   reposa (T38, D20; `bajadaAbeja` con su fin), siempre bajando y a más de 40 m de aire de troncos, ramas, hojas y
   racimos de los demás árboles colosales (`PUPA_RULES.treeClear`, prueba). Sin árboles, acaba en la cara del panal, donde
   duerme. Una obrera recién nacida no vuela hasta sus vuelos de orientación: ficción.
3. Al posarse es **miembro del santuario** (aviso «Ha nacido la abeja gigante n.º 1…»). La celda queda **vacía una hora
   real** y la reina pone otro huevo (como el globo del pulpo); la etiqueta dice cuánto falta.

## Miembro del santuario (`domain/abeja-miembro.ts`, `data/abeja-lecciones.ts`, `adapters/three/s3-abeja.ts`)

Lo común con el pulpo está en `fauna/domain/miembro-animal.ts` (número, nacimiento, edad, etapa, tamaño, vida, lecciones
en orden, día de cría y jornada, turnos); `sanctuary-one/domain/pulpo-miembro.ts` lo usa sin cambiar nada del pulpo.

- **Su vida de obrera** (real; un día del santuario es un día suyo), por edades (Seeley 1982; Winston 1987, cap. 6):
  recién nacida (limpia celdas, días 0–3), nodriza (3–12), constructora (12–18), guardiana (18–21) y pecoreadora (21–).
  Vive **140 días**, lo de una obrera de invierno (las de verano, 5–6 semanas): miembro, toma el extremo largo como el
  pulpo. **No crece**: un insecto sale de su última muda con su tamaño (real).
- **Su tamaño**: el de su celda (radio de 21 m, el que tenía bajo el vértice; 91 m de hondo; las celdas del panal, iguales): **~86 m** (×8 000 aprox.;
  ficción).
- **Aprende como un bebé humano**, agarrada al tronco de un árbol colosal (T38; antes, en su posadero), en 12 lecciones (botón naranja «Enseñar a la abeja…» cuando no
  duerme), en orden: **hablar** (CDC: balbuceo, primeras palabras, dos palabras, conversar; su voz, vibrando las alas:
  las abejas se hablan con vibraciones, Nieh 1993), **dibujar** (Lowenfeld; Gesell: garabatos volando con polen, formas
  —las abejas aprenden la simetría, Giurfa et al. 1996—, una glicinia) y su **entrenamiento**: la danza del meneo (von
  Frisch 1967), contar hasta cuatro y el cero (Dacke y Srinivasan 2008; Howard et al. 2018), polinizar con constancia
  floral (Chittka et al. 1999), llevar cargas (Winston 1987) y vigilar avisando sin picar (el «te he visto» de *A.
  cerana* ante el avispón: Tan et al. 2012). Mientras aprende lo muestra: alerta al hablar, vuela en bucles al dibujar,
  menea el cuerpo al bailar, lleva la cesta, liba.
- **Su jornada** cuando sabe todo (horas: supuesto; tareas de su tamaño): duerme agarrada a la cara de su panal, cabeza arriba,
  junto a la celda de cría (T25, `suenoEnPanal`: las dos primeras en la cara sur, las siguientes en la norte; las abejas duermen de noche en el panal, colgadas a lo largo de la vertical: Kaiser 1988; Klein
  et al. 2014); vigila la nave en círculos bajo el techo; **poliniza las glicinias de los árboles colosales**, árbol a
  árbol; descansa **agarrada al tronco de un árbol colosal**, cabeza arriba, y lame la mielada de su corteza; **lleva
  cargas** entre los árboles y los muelles de la orilla; **baila en el tronco** (una superficie vertical, como el panal:
  von Frisch 1967) para decir a los insectos dónde hay flores; vigila otra vez.
- **Nunca reposa en el suelo** (T38, Berón 2026-12-09, D20: «era muy raro verla en tierra firme, parece un fallo de
  comportamiento»). Antes aprendía, comía y bailaba en la tarima de la isla, de pie como en el suelo. Ahora cada tarea
  tiene su sitio (`SITIO_ABEJA`: panal, tronco o aire, con fuente) y se posa con `fauna/domain/posadero.ts`
  (`PosaderoVertical`, `poseEnPosadero`); el tronco es el del árbol colosal más cercano al centro, sean cuales
  sean los árboles (`troncoDeReposo`; T37 los cambia), y el panal es el de T25 (`paredDePanal`; [morfologia.md](morfologia.md) §T38).
  Volando entre uno y otro, **rodea el panal** en vez de atravesarlo (`rodeoPanal`).
- **Sin isla** (T35, D18): al nacer sale de su celda del panal, lo rodea y va hasta ese tronco (`bajadaAbeja` con su fin,
  `BeePupaView`); su posadero (donde le enseñan los maestros) sigue en el centro, ahora sobre la tarima de madera que
  flota en el lago con la escuela (`CENTRE_DECK`; antes, la hierba de la isla y su jardín de helechos).
- **Se guarda** en la partida del santuario 3 (`abejaK`, `abejas`: `saves/domain/aerial-state.ts`), como los pulpos.
- Dibujada con la abeja de la librería de morfología (`fauna/data/morfologia`, *Apis cerana*) a su tamaño, con sus gestos.

## Dónde está el código

| Archivo | Qué |
| --- | --- |
| `fauna/domain/globe-embryo.ts` | Lo común del embrión con el pulpo: etapas, rampas y el reloj por minutos de un ajuste |
| `fauna/domain/miembro-animal.ts` | Lo común del miembro con el pulpo: edad, etapas, lecciones, día y turnos |
| `aerial-sanctuary/domain/abeja.ts` | El desarrollo: 18 etapas con su día, `beeAt(k)` (todo continuo), la salida y la bajada (`BEE_LIFE`), la hora vacía, `advanceBee`, `CELL` |
| `aerial-sanctuary/domain/abeja-miembro.ts` | Su vida de obrera, su día de cría y su jornada |
| `aerial-sanctuary/data/abeja-lecciones.ts` | Sus 12 lecciones con fuente |
| `aerial-sanctuary/data/pupa-abeja.ts` | `PANAL` y `panalPlan` (el panal: sus celdas, lo que guarda cada una, su caja), `celdaPlan` (su celda de cría), `bajadaAbeja` (su vuelo al nacer, alrededor del panal hasta su tronco), `suenoEnPanal` (dónde duerme), `rodeoPanal` (por dónde vuela una abeja miembro para no atravesarlo), `pupaPlan` (el posadero), `buildPupa` (el sólido del panal, la tarima, las tablas, el área y su punto) |
| `adapters/three/s3-bee-pupa.ts` | El panal flotando (paredes translúcidas, bordes, miel, polen, opérculos y fondos: tres mallas instanciadas) y la abeja de cajas en su celda de cría, saliendo y volando |
| `adapters/three/s3-abeja.ts` | Las abejas miembro y su jornada (dónde está cada hora; rodean el panal) |
| `src/s3-abeja.ts` | El reloj de la celda, los nacimientos, la etiqueta, el botón de las lecciones y lo que se guarda |

## Dónde y de qué tamaño

- **El panal** (T25; `panalPlan`): en el eje de la nave, sobre la tarima del centro, **la mitad de su celda de cría a
  90 m** sobre el lago (D13). Un panal real (Hepburn 1986, *Honeybees and Wax*; Winston 1987): una lámina vertical de
  cera, el **septo** (1 m, supuesto), con celdas a los dos lados; cada celda un **hexágono con dos paredes verticales**,
  tumbada y **subida 13°** (su boca más alta que su fondo; base y boca en los planos verticales del panal), del tamaño de
  la de antes (radio 21 m, `PUPA_RULES.r`; ancho 0,42 y hondo 1,05 de la abeja: 36 × 91 m). Filas de **6, 7 y 6** celdas
  en cada cara (38 en total): **255 m de ancho, 126 m de alto (de 27 a 153 m) y 183 m de grueso**. Su cara sur mira a
  las compuertas. Nada lo sostiene (ficción); es un sólido (su caja: quien vuela se para en él; las alfombras lo rodean).
- **Lo que guarda cada celda** (real: Camazine 1991, Behav. Ecol. Sociobiol. 28: 61–76; Winston 1987): la cría en el
  centro de la cara sur; a su lado, celdas limpias (donde la reina pondrá); alrededor, un anillo de **polen** de colores
  (Kirk 2006, *A Colour Guide to Pollen Loads of the Honey Bee*); arriba y fuera, **miel operculada** con cera blanca. En la
  cara norte, lo mismo con una celda limpia en el centro.
- **Visible desde la entrada** (D13; prueba con los sólidos y la madera de los árboles, rayo desde los ojos al borde de
  cada túnel hasta la boca de cada celda de la cara sur): desde la **compuerta sur, el 100 %** de la cara con la celda de
  cría; desde la **suroeste, el 100 %**; desde la **sureste, el 47 %**: el tronco del árbol de Ciencias (≈ (71, −402) del
  centro) tapa la mitad, la celda de cría incluida. T37 mueve los árboles: si sigue tapando, se dirá ahí.
- **Aire alrededor**: nada del campus, de la tarima ni de la escuela de los maestros a menos de 8 m de su caja; su borde
  de abajo a 27 m sobre la tarima (lo más alto de la escuela debajo, 15 m); los árboles colosales a más de 40 m (prueba).
- **El posadero**: una tarima en el centro de la tarima del centro, bajo el panal, tan ancha como la postura de sus patas
  (0,3 de su largo de medio ancho) sin acercarse al campus; se llega andando desde la estación de alfombras del centro.
  Área «La abeja: su posadero y su panal» (punto `entrenamiento:pupa:mirador`), y sus tablas alrededor.
- **Coste** (`s3-bee-pupa.ts`): **5 llamadas de dibujo y ~4 400 triángulos**, lo mismo que la celda sola de antes. Las
  paredes y fondos de las 38 celdas son **una malla instanciada** de un tubo hexagonal (cizallado para la inclinación) de
  cera translúcida: mezcla alfa sin escribir profundidad y **solo la cara de delante**, así cada pared que comparten dos
  celdas se pinta una vez (desde el lado que se ve), sin ordenar nada (un solo color). Los bordes (opacos: dibujan la
  retícula que se ve desde lejos) son otra; lo que guardan (miel, polen, opérculos y los fondos opacos de cera, salvo la
  columna de la celda de cría, que deja ver la pupa desde las dos caras), otra; más la abeja y su opérculo. El único
  coste que crece es el sobrepintado de la cera translúcida, y solo donde el panal ocupa la pantalla.

## La especie: *Apis cerana*, la abeja asiática

*Apis mellifera* es el insecto con más pruebas de cognición: la danza del meneo que dice dirección y distancia (von
Frisch 1967), conceptos de igual y distinto (Giurfa et al. 2001, Nature 410: 930) y hasta el cero (Howard et al. 2018,
Science 360: 1124). Pero no es de Gilgit-Baltistán: allí la abeja nativa es ***Apis cerana*** (Oldroyd y Wongsiri
2006, *Asian Honey Bees*, Harvard), que **baila igual** y aprende igual; las reglas piden especies reales de la región
(reglas.md §1.6), y es además la abeja de la cadena del santuario 3. Por eso la pupa es de una obrera de *A. cerana*.
Su embriología no está descrita etapa a etapa: se usan las etapas de *A. mellifera* (licencia: dos especies hermanas
del mismo género, con el mismo desarrollo y 1–2 días menos en *cerana*).

## Sus etapas (real, aproximado)

La obrera de *A. mellifera* tarda **21 días: 3 de huevo + 6 de larva abierta + 12 operculada** (Winston 1987, *The
Biology of the Honey Bee*); la de *A. cerana*, unos 19–20 (Oldroyd y Wongsiri 2006). Aquí **3 + 5 + 11 = 19 días**.

| Día | Etapa | Fuente |
| --- | --- | --- |
| 0 | Huevo de pie en el fondo de la celda: segmentación (núcleos que se dividen) | DuPraw 1967; Fleig y Sander 1986 |
| 0,5 | Blastodermo: los núcleos suben a la superficie y forman una capa de células | Fleig y Sander 1986 |
| 1 | Banda germinal (gastrulación); el huevo se inclina | Fleig y Sander 1986; Winston 1987 |
| 1,5 | Segmentos: cabeza, 3 del tórax, 10 del abdomen | DuPraw 1967 |
| 2 | Esbozos de boca, antenas y patas; el huevo se tumba | Fleig y Sander 1986; Winston 1987 |
| 2,6 | Cierre dorsal; las tráqueas se llenan de aire | Fleig y Sander 1986 |
| 3 | Eclosión: larva de primer estadio sobre jalea real | Winston 1987 |
| 4–7 | Estadios 2 a 5, enroscada en C; jalea de obrera, miel y polen; crece ~1 500 veces su peso | Winston 1987 |
| 8 | Celda operculada; teje el capullo y se estira (prepupa) | Winston 1987 |
| 10 | Pupa blanca de ojos blancos | Jay 1962 (Can. J. Zool. 40: 661) |
| 12–15 | Ojos rosados, morados, pardos | Jay 1962 |
| 16–18 | La cutícula se oscurece: tórax, cabeza, abdomen; última muda | Jay 1962 |
| 19 | Emergencia: roe el opérculo, sale y vuela | Winston 1987 |

DuPraw 1967 (Annals of the Entomological Society of America 60: 1147–1157) y Fleig y Sander 1986 (Journal of
Morphology 189: 133–158, diez etapas en ~72 h a 35 °C) describen el embrión de *A. mellifera*.

**Nada sale de la celda** (Berón, 2026-11-28: «empieza a crecer muchísimo con una forma rara saliendo de los límites
del contenedor amarillo»). Real: el huevo de pie que se inclina y se tumba (días 0–3), la larva enroscada en C en el
fondo y la prepupa que se estira a lo largo de la celda con la cabeza hacia el opérculo (Winston 1987). Era un fallo:
la larva crecía hasta 1,2 veces la abeja y su C, de 0,8 de ancho, se salía de una celda de 0,42; sus cajas además se
giraban mal (parecía una forma rara). Ahora:

- La **larva** es una C segmentada (cabeza + 13 segmentos, `LARVA`) tumbada en el fondo, en el plano del suelo, que
  crece hasta que la C llena el fondo (su borde al 95 % del medio ancho: `LARVA_MAX` ≈ 0,5 de la abeja) y desde ahí
  engorda; crece unas 50 veces en volumen (en peso real, ~1 500).
- Operculada (día 8), la **prepupa** se desenrosca y se pone de pie a lo largo del eje, cabeza al opérculo (0,86 de
  largo); la **pupa** se forma dentro de ella: ya tiene su largo y se ensancha mientras la prepupa adelgaza.
- Las **alas** siguen siendo esbozos dentro de la celda; se despliegan al salir.
- Pruebas: `abeja.test.ts` (la C nunca pasa del medio ancho ni del fondo; el giro es de la prepupa) y
  `adapters/three/s3-bee-pupa.test.ts` (cada caja dibujada de cada etapa, del día 0 al 19, queda dentro de la celda).
  Captura por etapa: `docs/screenshots/s3b-abeja-etapas-movil.png`.
- Días: 19 en *A. cerana* (3 + 5 + 11, Oldroyd y Wongsiri 2006; Ruttner 1988, 18–20); los 21 son de *A. mellifera*.

**Tamaños** (unidad: la obrera adulta = 1): huevo 0,14 × 0,03 (1,5 × 0,35 mm), celda de 0,42 de ancho y 1,05 de hondo
(~4,5 × 11 mm en *cerana*) con su eje subido ~13° (aquí colgada, boca abajo: licencia). La celda gigante guarda esas
proporciones y **la abeja mide lo que le da su celda** (~86 m, como cuando colgaba bajo el vértice; antes, de pie en la isla, ~78 m; ficción, como el
huevo del pulpo del santuario 1). La celda es translúcida para ver dentro y es un sólido.

**Transición fluida**: cada valor (inclinación del huevo, blastodermo, segmentos, largo y curva de la larva, opérculo,
forma de abeja, color de ojos y cutícula, alas, salida) es una rampa suave del día; una prueba recorre todo el ciclo
sin saltos (`abeja.test.ts`). Tras salir, baja volando a su posadero y la celda queda vacía una hora (arriba).

**Ajuste** «**Duración del desarrollo de la abeja**» (`abejaMinutes`, hermano de «Huevo de pulpo»: 1, 3, 10 min o
2 horas; 3 por defecto).

## Pruebas

`fauna/domain/miembro-animal.test.ts` (lo común con el pulpo; las del pulpo siguen igual), `aerial-sanctuary/domain/abeja.test.ts`
(días, orden de etapas, continuidad, la salida por abajo, la bajada y la hora vacía), `abeja-miembro.test.ts` (sus edades,
no crece, 140 días, día de cría y jornada, árbol por turnos), `data/abeja-lecciones.test.ts`, `data/pupa-abeja.test.ts`
(T25: el panal de dos caras a 90 m, su retícula hexagonal, su caja, lo que guarda cada celda, nada del campus ni de la
escuela cerca, visible desde cada compuerta, el vuelo al nacer rodeándolo hasta su tronco sin tocar los árboles, sin
árboles a su cara, y una abeja miembro que lo rodea en vez de atravesarlo; el posadero sin pisar el campus, se llega
andando), `adapters/three/s3-bee-pupa.test.ts` (cada caja dentro de su celda inclinada; sale por la boca y acaba en su
sitio; una malla de cera translúcida sin escribir profundidad, ≤ 5 llamadas y < 5 000 triángulos; cada celda de su fondo
a su boca, con dos paredes verticales), `abeja-miembro.test.ts` (`paredDePanal`: dónde duerme cada una), inventario §7, `saves/domain/aerial-state.test.ts`. En vivo: PX-51 y la revisión de T8 (2026-12-07, iPhone 13):
la celda desde abajo con la pupa dentro, la salida, la bajada, el aviso del nacimiento, la abeja junto al posadero y su
primera lección. Capturas arriba.

## Para después

- Una estación de alfombras propia en el posadero (las estaciones son del hilo de la montaña).
- Nodrizas que alimentan a la larva y operculan la celda.
- Que se vea la abeja en cada tarea de cerca (la cesta, la flor) y una cámara que la siga; su figura más detallada con T9b.
- Más abejas a la vez: hoy nace una por ciclo y todas comparten el mismo posadero.
- Con el panal real, la danza (von Frisch 1967) podría bailarse en su cara en vez de en el tronco (hoy `SITIO_ABEJA.bailar`
  es el tronco, T38): a decidir con Berón.
- El fondo de cada celda real es una pirámide de tres rombos que encaja con tres celdas de la otra cara; aquí es plano y
  las dos caras están alineadas (licencia).

## Respuesta a Berón

**2026-12-09 (T25)**: la celda pasa a ser **un panal real de cera semitransparente**: dos caras de celdas hexagonales
(19 en cada una) con la miel operculada arriba, un anillo de polen de colores y, en el centro de la cara que mira a las
compuertas, **la celda de cría a 90 m** sobre el lago, con la abeja dentro (huevo, larva, pupa y adulta; su opérculo
deja verla). Se ve al salir del túnel de la compuerta sur y de la suroeste; desde la sureste, el tronco del árbol de
Ciencias tapa la mitad (T37 está moviendo los árboles). Al nacer sale por la boca de su celda, rodea el panal y va a
agarrarse al tronco del árbol colosal más cercano; de noche duerme agarrada a la cara del panal, junto a su celda, y
cuando vuela entre el tronco y el panal lo rodea. Capturas arriba.

**2026-12-07 13:15 (T16)**: la celda ya no está en la punta: **flota en el centro vertical de la pirámide**, en su eje, a
~512 m (la mitad entre la isla y el vértice), meciéndose un poco; desde la isla se ve delante de Sagitario A\*. Al nacer
la abeja sale por abajo y baja en espiral a su posadero sin rozar las ramas de los árboles colosales. Captura:
`docs/screenshots/s3t16-celda-flotando.png`.

**2026-12-07**: la celda ya cuelga **bajo la punta de la pirámide**, boca abajo, bajo Sagitario A\*. Dentro, la obrera
pasa sus etapas reales (huevo 3 días, larva 5, celda tapada 11: 19 días de *A. cerana*, acelerados en los minutos del
ajuste); al nacer roe la tapa, **sale por abajo y baja volando** a su **posadero** en el centro de la isla. Desde ahí es
**miembro del santuario** como el pulpo: su vida de obrera (nodriza, constructora, guardiana, pecoreadora), 12 lecciones
(hablar, dibujar, la danza, contar, polinizar, llevar cargas, vigilar) y, cuando sabe todo, su jornada: vigilar la nave,
polinizar las glicinias de los árboles colosales, llevar cargas a los muelles y bailar para los insectos. La celda queda
vacía una hora y la reina pone otro huevo.

**Antes (2026-11-26)**: quité el globo de nubes. En el **centro de la pirámide**, de pie en el lago y rodeada de los árboles colosales, hay
ahora una **celda de cera gigante y translúcida** con una obrera de ***Apis cerana*** dentro, que pasa por sus etapas
reales en 19 días (huevo, larva en cinco estadios, celda tapada, prepupa, pupa que oscurece primero los ojos y luego
el cuerpo, y la adulta que roe la tapa y sale volando). Se llega **andando**: desde la cubierta de raíces del árbol más
cercano (donde paran las alfombras) sale un muelle hasta una galería alrededor de la celda; también se puede nadar
alrededor y está en Áreas. Su tamaño se calcula con el sitio libre del centro, así que sigue cabiendo si la montaña
cambia.

**Ir andando** (2026-11-28): desde el pie del edificio más cercano, «Ir» con «Viaje: el camino real» sigue el camino del
grafo por el muelle sin salirse; `pupa-abeja.test.ts` comprueba con el juego (k = 1) que cada medio metro del camino
está sobre suelo y que andándolo nunca cae al lago. PX-51 lo hace así, como un jugador (antes empujaba el joystick tramo
a tramo y se desviaba al agua: era fallo del recorrido, no del juego). `EXPERIENCIA_TRAMO=pupa-tablones` corre solo la
pupa y los dos tablones del censo (24/24 el 2026-11-28; captura del de dentro: `docs/screenshots/s3b-censo-nave-movil.png`).
