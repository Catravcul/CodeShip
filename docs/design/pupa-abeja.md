# La abeja gigante del santuario 3: su celda flotando en el centro de la pirámide y su vida de miembro

> **2026-12-07 13:15 (T16)**: Berón: «la abeja ya no va en la punta y pasa a estar en el centro vertical de la pirámide,
> flotando». La celda deja el vértice (y su pedúnculo de cera): **flota en el eje de la nave, a media altura entre la
> isla y el vértice** (~512 m), boca abajo, delante de Sagitario A\* visto desde la isla; sube y baja 1,2 m cada 14 s.
>
> **2026-12-07 (T8)**: Berón: «la abeja gigante debe seguir la lógica del pulpo: ¿cómo nace la abeja? Que se cree en una
> celda de miel en la punta de la pirámide y que salga desde allí hacia abajo… que luego sea miembro del santuario,
> entrenado para realizar tareas adecuadas a su tamaño». La celda ya no está de pie en la isla: **cuelga bajo el vértice**
> (bajo Sagitario A\*, en los 30 m que deja el cielo: `SKY.apexFreeM`), y en el centro de la isla queda su **posadero**.
> Antes: la pupa en el centro de la nave excavada (2026-11-28), sustituta del globo de nubes (2026-11-26).

![La celda vista desde abajo, volando: la pupa dentro](../screenshots/s3c-abeja-celda-movil.png) ![La abeja n.º 1 junto a su posadero, con «Enseñar a la abeja»](../screenshots/s3c-abeja-miembro-movil.png)

## Cómo nace (real, acelerado como el huevo del pulpo)

Una obrera de *Apis* pasa **3 días de huevo, ~6 de larva abierta y ~12 en la celda operculada** (prepupa y pupa): 21 días
en *A. mellifera* (Winston 1987, *The Biology of the Honey Bee*); en *A. cerana*, 19–20 (Oldroyd y Wongsiri 2006). Aquí
3 + 5 + 11 = 19 días (detalle por etapa más abajo), en los minutos del ajuste «Duración del desarrollo de la abeja».

1. **La celda flota en el centro de la pirámide**, con la boca hacia abajo (como cuelga una celda real de reina; las de
   obrera están casi tumbadas: licencia; que flote, ficción). El huevo pegado al fondo, arriba; la larva en C en
   el fondo; operculada al día 8; la pupa con la cabeza hacia el opérculo, abajo.
2. **Emergencia**: roe el opérculo desde dentro (real, Winston 1987), **sale por abajo** y **baja volando** en espiral
   hasta su posadero de la isla (una obrera recién nacida no vuela hasta sus vuelos de orientación: ficción): 1,5 vueltas
   que se abren hasta ~190 m del eje y se cierran sobre el posadero (`bajadaAbeja`), siempre a más de 40 m de aire de
   troncos, ramas, hojas y racimos de los árboles colosales (`PUPA_RULES.treeClear`, prueba).
3. Al posarse es **miembro del santuario** (aviso «Ha nacido la abeja gigante n.º 1…»). La celda queda **vacía una hora
   real** y la reina pone otro huevo (como el globo del pulpo); la etiqueta dice cuánto falta.

## Miembro del santuario (`domain/abeja-miembro.ts`, `data/abeja-lecciones.ts`, `adapters/three/s3-abeja.ts`)

Lo común con el pulpo está en `fauna/domain/miembro-animal.ts` (número, nacimiento, edad, etapa, tamaño, vida, lecciones
en orden, día de cría y jornada, turnos); `sanctuary-one/domain/pulpo-miembro.ts` lo usa sin cambiar nada del pulpo.

- **Su vida de obrera** (real; un día del santuario es un día suyo), por edades (Seeley 1982; Winston 1987, cap. 6):
  recién nacida (limpia celdas, días 0–3), nodriza (3–12), constructora (12–18), guardiana (18–21) y pecoreadora (21–).
  Vive **140 días**, lo de una obrera de invierno (las de verano, 5–6 semanas): miembro, toma el extremo largo como el
  pulpo. **No crece**: un insecto sale de su última muda con su tamaño (real).
- **Su tamaño**: el de su celda (radio de 21 m, el que tenía bajo el vértice; 91 m de hondo): **~86 m** (×8 000 aprox.;
  ficción).
- **Aprende como un bebé humano**, agarrada al tronco de un árbol colosal (T38; antes, en su posadero), en 12 lecciones (botón naranja «Enseñar a la abeja…» cuando no
  duerme), en orden: **hablar** (CDC: balbuceo, primeras palabras, dos palabras, conversar; su voz, vibrando las alas:
  las abejas se hablan con vibraciones, Nieh 1993), **dibujar** (Lowenfeld; Gesell: garabatos volando con polen, formas
  —las abejas aprenden la simetría, Giurfa et al. 1996—, una glicinia) y su **entrenamiento**: la danza del meneo (von
  Frisch 1967), contar hasta cuatro y el cero (Dacke y Srinivasan 2008; Howard et al. 2018), polinizar con constancia
  floral (Chittka et al. 1999), llevar cargas (Winston 1987) y vigilar avisando sin picar (el «te he visto» de *A.
  cerana* ante el avispón: Tan et al. 2012). Mientras aprende lo muestra: alerta al hablar, vuela en bucles al dibujar,
  menea el cuerpo al bailar, lleva la cesta, liba.
- **Su jornada** cuando sabe todo (horas: supuesto; tareas de su tamaño): duerme agarrada a la pared de su celda de cera, en el
  centro de la pirámide (las abejas duermen de noche en el panal, colgadas a lo largo de la vertical: Kaiser 1988; Klein
  et al. 2014); vigila la nave en círculos bajo el techo; **poliniza las glicinias de los árboles colosales**, árbol a
  árbol; descansa **agarrada al tronco de un árbol colosal**, cabeza arriba, y lame la mielada de su corteza; **lleva
  cargas** entre los árboles y los muelles de la orilla; **baila en el tronco** (una superficie vertical, como el panal:
  von Frisch 1967) para decir a los insectos dónde hay flores; vigila otra vez.
- **Nunca reposa en el suelo** (T38, Berón 2026-12-09, D20: «era muy raro verla en tierra firme, parece un fallo de
  comportamiento»). Antes aprendía, comía y bailaba en la tarima de la isla, de pie como en el suelo. Ahora cada tarea
  tiene su sitio (`SITIO_ABEJA`: panal, tronco o aire, con fuente) y se posa con `fauna/domain/posadero.ts`
  (`PosaderoVertical`, `poseEnPosadero`); el tronco es, por ahora, el del árbol colosal más cercano al centro
  (`troncoDeReposo`). T37 y T25 le darán el de los árboles nuevos y el panal ([morfologia.md](morfologia.md) §T38).
- **Sin isla** (T35, D18): al nacer baja de su celda en espiral directamente hasta ese tronco (`bajadaAbeja` con su fin,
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
| `aerial-sanctuary/data/pupa-abeja.ts` | `celdaPlan` (la celda en el eje a media altura), `bajadaAbeja` (su camino hasta el posadero), `pupaPlan` (el posadero), `buildPupa` (el sólido de la celda, la tarima, el jardín, el área y su punto) |
| `adapters/three/s3-bee-pupa.ts` | La celda flotando (translúcida, su fondo, el opérculo) y la abeja de cajas dentro, saliendo y bajando |
| `adapters/three/s3-abeja.ts` | Las abejas miembro y su jornada (dónde está cada hora) |
| `src/s3-abeja.ts` | El reloj de la celda, los nacimientos, la etiqueta, el botón de las lecciones y lo que se guarda |

## Dónde y de qué tamaño

- **La celda**: en el eje de la nave, su centro a media altura entre la isla y el vértice (`celdaPlan().midY`, 512,5 m;
  de 467 a 558 m), su radio 21 m (`PUPA_RULES.r`, el que tenía bajo el vértice), sus proporciones las de una celda real de
  obrera (ancho 0,42 y hondo 1,05 de la abeja). Nada la sostiene. Es un sólido (quien vuela se para en ella). Las ramas
  más cercanas de los árboles colosales a esa altura están a ~180 m del eje: la prueba exige 40 m de aire. Se ve desde la
  isla mirando arriba, delante del centro de la galaxia.
- **El posadero**: una tarima en el centro de la isla, tan ancha como la postura de sus patas (0,3 de su largo de medio
  ancho) sin acercarse al campus; se llega andando por la isla desde su estación de alfombras. Área «La abeja: su
  posadero y su celda» (punto `entrenamiento:pupa:mirador`), y su jardín de helechos alrededor.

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
(la celda en el eje a media altura sin nada encima; ni ella ni su bajada tocan los árboles colosales ni la isla; el
posadero sin pisar el campus, se llega andando), `adapters/three/s3-bee-pupa.test.ts` (cada caja dentro de la celda; sale
por abajo y aterriza en el posadero), inventario §7, `saves/domain/aerial-state.test.ts`. En vivo: PX-51 y la revisión de T8 (2026-12-07, iPhone 13):
la celda desde abajo con la pupa dentro, la salida, la bajada, el aviso del nacimiento, la abeja junto al posadero y su
primera lección. Capturas arriba.

## Para después

- Una estación de alfombras propia en el posadero (las estaciones son del hilo de la montaña).
- Nodrizas que alimentan a la larva y operculan la celda.
- Que se vea la abeja en cada tarea de cerca (la cesta, la flor) y una cámara que la siga; su figura más detallada con T9b.
- Más abejas a la vez: hoy nace una por ciclo y todas comparten el mismo posadero.

## Respuesta a Berón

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
