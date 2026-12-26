# Microcosmos

Berón (2026-11-23): «¿Podrías crear el de Platón? … recrear bien el distrito, edificios, calles, sistemas, flora,
terreno, personas… los insectos humanos realizan sus días y su ciclo de vida… misiones resueltas por retos». Se sigue
el patrón del microcosmos de Elon Musk de Cold Sanctuary (`docs/microcosmos-musk-historia.md` de `videnacry/Cold-Sanctuary`).

## Reglas (las de Cold Sanctuary)

- Un barrio de ~300 × 300 m; la ciudad de alrededor, de fondo y sin detalle.
- El lugar a 1:1 y sus insectos-humanos a la mitad (s = 0,5). En CodeShip el mundo se dibuja y se anda a `K = 2` veces
  el lugar real y las figuras conservan su talla: mismas proporciones, y andar, saltar y trepar funcionan sin cambios
  (`application/mundo.ts`).
- Vista de corte: el tejado de un edificio no se dibuja mientras ella está dentro.
- Puertas de ≥ 1,2 m (prueba); un hito y un transporte de época que se usa; las necesidades básicas dentro (prueba).
- Cada dato con su fuente o la marca «supuesto».
- La historia en pasos, y los pasos con retos de CodeShip (`domain/historia.ts`).

## Rendimiento: cuántos caben

Un microcosmos es un trozo de código aparte (`src/microcosmos-academia.ts`, 48 kB, 18 kB comprimido) que se descarga
solo al entrar por la máquina y se libera entero al salir (geometrías, materiales, texturas, interfaz y mando). Mientras
ella está dentro, el santuario 1 no se mueve ni se dibuja. Así el límite no es cuántos microcosmos haya, sino lo que cuesta
el que está abierto: la Academia pide entre 24 y ~340 llamadas de dibujo y entre 6.000 y 33.000 triángulos según dónde
mire (medido con Playwright, iPhone 13). Lo caro son las figuras cercanas: lejos de la cámara no se animan ni muestran
el nombre. Caben tantos como se quieran, uno abierto cada vez.

## La Academia de Platón (Atenas, verano de 360 a. C.)

Se entra por la gran pecera de la plaza de la residencia, la única máquina de simulación (`MICROCOSMOS`, Berón 2026-11-24). Datos:
`modules/microcosmos/data/academia.ts`; retos: `data/retos-academia.ts`.

| Parte | Qué | Fuente |
| --- | --- | --- |
| El Dromos | El camino de la ciudad, de 40 m de ancho, con las tumbas de los caídos a los lados; llega a la puerta | Marchiandi; Pausanias I.29 |
| El muro de Hiparco | Rodea el gimnasio (trazado y altura: supuesto); puerta al Dromos y paso al jardín de Platón | Suda; IEP |
| Altares | Prometeo (el hito, con fuego: de él sale la carrera de antorchas), Eros a la entrada, Hermes, Atenea, Heracles, las Musas | Pausanias I.30 |
| Palestra | Peristilo cuadrado del s. IV a. C. con sus salas: vestuario, efebeo, aceite, saco, almacén, polvo, baños, exedras con bancos, patio de arena con el foso | Caruso; Vitruvio V.11 |
| Museo | El santuario de las Musas que fundó Platón, con rollos | Diógenes Laercio IV 1 |
| Exedra | Banco semicircular bajo los plátanos, donde se enseña | Diógenes Laercio IV 19 |
| Chozas de discípulos | Tres (en 360 a. C.: supuesto) | Diógenes Laercio IV 19 |
| Pista | Un estadio (~185 m) | Plutarco, Cimón 13.8; Miller |
| Olivar sagrado, plátanos, olmos, álamos blancos | Instanciados | Aristófanes, Las nubes 1005–1008 |
| Acequia de Cimón | Agua del Cefiso para el olivar, con pasarelas | Plutarco, Cimón 13.8 |
| Fuente | Pilón para beber y lavarse | Supuesto |
| Casa de Platón | Casa de patio (tipo Olinto): andrón con lechos, cocina con hogar y molino, despensa con tinajas, dormitorios, telar, cisterna, orinal; huerto, higueras y parra | Cahill (Olinto); Diógenes Laercio III 20 y 41–43 |
| Fondo | Colono Hipio, las murallas con el Dipilón y la Acrópolis (más cerca que en realidad) | — |
| Transporte | El carro del Dromos con su asno: «Subir al carro» lo lleva hasta la puerta | Burford (supuesto su uso) |

**La gente** (`PERSONAS`): Platón (67), Espeusipo, Jenócrates, Aristóteles (24), Heráclides Póntico, Filipo de Opunte,
Axiotea de Fliunte y Lastenia de Mantinea (las dos discípulas que cita Diógenes Laercio III 46), Ártemis (de la casa;
el testamento de Platón la deja libre), el paidotriba, el jardinero y el carretero. Sus días (`domain/vida.ts`): lecciones
en la exedra, lucha en la palestra, la comida en el andrón, paseos bajo los plátanos, estudio en el Museo, la carrera de
la tarde y el sueño. **Ciclo de vida**: doce familias de atenienses que vienen al gimnasio viven al ritmo de los
insectos, un año por hora del microcosmos (ficción): crecen (niño, joven, adulto, anciano), mueren a su edad (55–85) y
nace un hijo en su lugar («Glauco II»). Los de la historia conservan su edad real.

**La historia** (`HISTORIA`, 8 pasos, 6 retos): llegar por el Dromos; la lucha en la palestra (paidotriba); duplicar el
cuadrado con Platón en la exedra (Menón 82b–85b); regar el olivar con la acequia (jardinero); la comida sencilla con
Ártemis; comer en el andrón; el gnomon con Filipo en el Museo; la carrera de antorchas con Aristóteles desde el altar de
Prometeo. Quien acompaña un paso deja su jornada y espera en el sitio. La recompensa de cada reto va a sus necesidades del
santuario 1. Botón de inicio: salir; vuelve delante de la máquina.

**Diálogos** (`data/dialogos-academia.ts`): cada persona de la historia tiene una conversación que es un reto de código:
ella ordena lo que se dice, turno a turno, y las opciones falsas son lo que esa persona nunca diría. Platón, la caverna
(República VII); Aristóteles, por qué filosofar (Protréptico, escrito después); Espeusipo, clasificar por semejanzas;
Jenócrates, la paciencia («necesita espuela»); Heráclides, el giro diario de la Tierra; Filipo, el ciclo de Metón; Axiotea,
venir a estudiar tras leer la República; Lastenia, aprender con amigos; Ártemis, el fuego del hogar; el paidotriba,
gimnasia y música en equilibrio; el jardinero, los olivos de Atenea y el aceite de las Panateneas; el carretero, las tumbas
del Dromos y el discurso de Pericles. Botón naranja «Hablar con…» al acercarse; mientras habla, la persona se vuelve hacia
ella y gesticula. Recompensa: compañía.

## Animaciones de los retos y rendimiento

Animar una figura en un paso (`motion()` + `poseAngles` + `update`) cuesta ~2 µs por figura y fotograma en el servidor de
pruebas (medido con 20.000 repeticiones); en un móvil, del orden de 10–20 µs. Un reto de equipo con seis figuras anima, así,
~0,1 ms de los 16,7 ms de un fotograma: no se nota. Lo que cuesta es dibujar las figuras (cada una son varias llamadas de
dibujo), y eso ocurre haya reto o no.

## Segunda pasada (Berón 2026-11-24)

- **Arte y detalle** (`adapters/three/academia-art.ts`): columnas dóricas con equino, ábaco y estrías; muros de estuco
  pintado (zócalo rojo, campo claro, banda azul y friso ocre: el «estilo de mampostería»); tejados de tejas a dos aguas
  con frontones, o a un agua hacia el patio en la palestra y la casa; chozas de paja; estatuas de mármol (las nueve Musas,
  Hermes y Heracles en la palestra, Atenea junto a sus olivos), hermas en las puertas; vasos de su forma real (ánfora,
  hidria, crátera, pithos, louterion sobre su pie), lechos con cojín, sillas klismos, mesas de tres patas con rollos y
  tablillas, lampadarios, telar de pesas, pozo con torno, estelas con relieve y túmulos con loutróforo.
- **El Museo** se rehízo: templo próstilo de 12 × 13 m sobre su crepidoma, con gradas (antes se atravesaba el zócalo),
  pórtico de dos columnas, frontón, las nueve Musas, estanterías de rollos, mesas de lectura, sillas y lampadarios.
  Los suelos altos tienen zócalo sólido y gradas (`mundo.ts`).
- **Cámara**: zoom con pellizco o rueda también fuera de los retos; en un reto, la cámara mira a ella y a quien la
  acompaña, gira con el dedo o el mando y se encuadra en el hueco libre sobre la hoja (vista panel o HUD).
- **Animaciones**: cada paso de cada reto tiene su movimiento para ella y para quien la acompaña (`PASOS_ACADEMIA`);
  en los diálogos hablan por turnos. El carro va con el asno delante y el carretero guiándolo de la cabeza (iba al
  revés, «como siendo jalado»).
- **Misiones**: el botón «＋ Misiones» abre el plano de la Academia con los pasos numerados, dónde está ella y su lista
  en dibujos con «Ir»; una baliza de luz sobre el sitio del paso y una flecha con la distancia; cada paso alcanzado
  muestra su tarjeta con su dibujo.
- **Mapa** (botón «−», Berón 2026-12-16: «los controles son globales»): la ventana común del Mapa
  (`ui/areas-window.ts`) con los sitios del microcosmos abierto (`application/mapa.ts` `mapaMicrocosmos`, de sus datos):
  cada edificio, sus estancias y patios, los lugares al aire libre, las aguas, los altares y el portal; «Aquí» marca
  dónde está ella (`sitioEn`). «Ir» sigue el ajuste compartido: Teletransporte la pone allí al momento; Viaje apunta la
  baliza y la flecha (📍) hasta que llega andando. Cada sitio tiene su punto donde estar (dentro de su sala, o junto al
  altar, el agua o el portal, fuera de su corazón), probado en cada microcosmos (`application/mapa.test.ts`). En pausa
  mientras hay un reto o diálogo abierto.
- **Ajustes** (botón de inicio) abre los ajustes, como en el santuario 1; **la salida es el portal** (agujero negro en una
  galaxia, como el GalaxyPortal de Cold Sanctuary) junto al final del Dromos.
- **Ropa**: quitón y manto; exomis en la palestra y la pista; quitón corto para trabajar.

## El portal (arreglo, Berón 2026-11-28)

«En el microcosmos… no es posible salir de él por el portal: cuando me acerco no ofrece la opción de salir y se queda
colgado». Dos fallos: (1) solo se salía al pisar 2,4 m alrededor del centro de un disco de ~5 m de radio y nunca salía
el botón naranja; (2) al salir andando, el santuario 1 dibujaba el microcosmos recién liberado en el mismo fotograma
(`micro.scene` de `undefined`), el bucle se paraba y la pantalla se quedaba congelada. Ahora (`domain/portal.ts`, con
pruebas): a menos de 2,2 radios sale «Salir por el portal» en el botón naranja (Y); en su corazón (0,6 radios, pasados
4 s desde la llegada) sale solo; y el bucle del santuario 1 deja de dibujarlo si salió durante su fotograma. La flecha,
el haz y la ventana de Misiones son ya la guía compartida ([hud.md](hud.md)); su línea de lugar y las necesidades van
en la esquina.

## Platón compañero y la República (Berón 2026-11-29)

«Que Platón acompañe al jugador en cada reto como un compañero de la historia… Doménica toma el papel de fiel aprendiz
que resuelve junto a él las misiones que cumplió en su vida… la animación la realiza Platón… Doménica puede ayudarle
haciéndole preguntas, entonces las respuestas de Platón son las acciones que resuelven el reto… quiero que se explique
el libro de la República… entraremos en la mente de Platón… un nuevo tipo de microcosmos con su mundo que siga las
reglas de microcosmos… de momento solo se trata de crear a los humanos y las arquitecturas de la ciudad».

- **Microcosmos como datos** (`data/tipos.ts` `MicroDatos`, `data/microcosmos.ts` `MICROS`): la escena
  (`src/microcosmos-academia.ts`) y el mundo para andar (`application/mundo.ts`, `usarMicrocosmos`) son los mismos para
  todos; uno abierto cada vez. La jornada de cada papel va en los datos de cada microcosmos.
- **El compañero** (`COMPANERO`): Platón la recibe al llegar y va a su lado, un paso por delante a su derecha; si ella
  se adelanta (el carro, «Ir»), la alcanza.
- **Retos con preguntas** (`PREGUNTAS`): antes de cada paso, Doménica pregunta en un bocadillo sobre su cabeza (en la
  escena: con el reto abierto solo se ven la hoja y la escena); el paso que elige el jugador es la respuesta de Platón, y
  la hace él (`PASOS`: `partner` son sus movimientos; `her`, los de ella al preguntar y ayudar).
- **La historia de la Academia es ahora la vida de Platón** (8 pasos, 7 retos, `RETOS_PLATON`): el Dromos con él; la
  lucha de su juventud (Diógenes Laercio III 4); las tragedias al fuego al oír a Sócrates (III 5); duplicar el cuadrado
  (Menón); cómo nació la Academia: Sicilia, Egina, Aníceris y el jardín (III 18–20); su reloj de agua que silba al alba
  (Aristocles en Ateneo IV 174c, tradición); su comida sencilla; y la caverna, mientras escribe la República. Al acabar,
  el botón naranja abre **«Entrar en la mente de Platón: la República»** (`SIGUIENTE`). La máquina de simulación también
  la ofrece directamente.

### La República: Calípolis (`data/republica.ts`)

Ficción (el diseño de Platón) hecha con arquitectura real del s. IV a. C. Un distrito de 300 × 300 m con muralla y una
puerta a los campos; cada edificio con su pasaje:

| Lugar | Qué | Pasaje |
| --- | --- | --- |
| Campamento de los guardianes | Dormitorios comunes, mesa común (syssition), armería | III 415d–417b |
| Gimnasio | Hombres y mujeres entrenan juntos | V 452a–457b |
| Escuela de música | Lira y cítara, modos dorio y frigio, los rollos que se pueden contar | II 376e–III 403c |
| Casa de los gobernantes | Sala del consejo y de la dialéctica, biblioteca (aritmética, geometría, astronomía, armonía), gnomon y arena | V 473c–d; VII 521c–541b |
| Crianza común | Cunas, sala de las nodrizas, patio de juegos, en un barrio aparte | V 460c–d |
| La caverna | El fondo con los presos, el muro bajo y el fuego, la subida a la luz | VII 514a–517a |
| Ágora, stoa, mercado, fuente | Puestos y cambista; los plátanos de Cimón | II 371b–d |
| Templo de Apolo | Con su altar | IV 427b–c |
| Calle de los talleres | Herrería, alfarería, telar, zapatería, carpintería | II 370c–d |
| Casas de labradores y artesanos | Casas de patio (los productores sí tienen casa y familia) | III 417a; IV 419a |
| Campos y redil | Cereal y el redil de las manadas (los animales: fase 2) | II 369d–370e |

**La gente**: Platón (52 años, cuando la escribe), y como habitantes los que hablan en el libro (ficción): Sócrates,
gobernante; Glaucón y Adimanto, guardianes; Céfalo, anciano; Polemarco, herrero (su familia tenía un taller de
escudos); Hipareta, una guardiana; una nodriza, el pastor y el boyero. Diecinueve familias viven al ritmo del
microcosmos y de adultos son gobernantes, guardianes, labradores, alfareros, tejedoras, zapateros, carpinteros,
comerciantes o nodrizas; cada papel tiene su jornada (trabajo, comida, ocio, sueño). Los niños, en la crianza, aprenden
música, gimnasia y «jugando» (VII 536e–537a).

**La historia** (9 pasos, 9 retos, Platón con ella en todos): pastores, rebaños y perros guardianes (II 370d–376c);
cómo nace una ciudad (II 369b–371e); el mito de los metales (III 414b–415d); la vida de los guardianes (III 416d–IV
421c); la música y los poetas (II 376e–III 403c); guardianes y guardianas (V 451c–457b); los hijos de todos (V
457c–461e); la caverna, vivida por dentro (VII 514a–521b); los reyes filósofos y la justicia (V 473c; VII 535a–540c; IV
433a). Doménica pregunta y Platón responde haciéndolo.

### El Liceo de Aristóteles y la Ética (`data/liceo.ts`, Berón 2026-11-29)

«Acompañaremos a Aristóteles como sus pupilos ayudándole a hacerse las preguntas para que nos dé las respuestas». El
último viaje de la iniciación. El Liceo, gimnasio de Apolo Licio al este de Atenas, 330 a. C.: la palestra excavada en
1996 (calle Rigillis), el perípato donde enseñaba paseando, su biblioteca (Estrabón XIII 1.54) con los mapas y las 158
constituciones, el mouseion, la casa junto al jardín, la pista, el jardín y la arboleda de plátanos junto al Iliso
(testamento de Teofrasto, Diógenes Laercio V 51–57; el resto, supuesto: Lynch 1972). Gente: Aristóteles (compañero),
Teofrasto, Eudemo, Aristóxeno, Dicearco, su hija Pitias, su hijo Nicómaco, Herpilis, el paidotriba, el jardinero y diez
familias. La historia (9 retos, cada uno de un libro de la **Ética a Nicómaco**, con su referencia de Bekker): todo
tiende a un bien (I), la virtud se hace con la costumbre (II 1), el término medio y la dieta de Milón (II 6–9),
deliberar y elegir (III 2–3), la justicia y la regla de plomo de Lesbos (V), la prudencia y las otras formas de saber
(VI), saber y no hacer ante un pastel de miel (VII), la amistad, «otro yo» (VIII–IX), y la vida contemplativa, que
abre la Política (X).

### Fases 2 y 3 (pendientes)

- **Fase 2: los seres de cada nivel.** En el **nivel 1** (los insectos) la gente de la Academia pasa a ser
  **insecto-humana**, como los mirmidones de Cold Sanctuary (`docs/microcosmos/microcosmos-myrmidons.md`,
  `docs/sistemas/insect-morphology.md`): primero sus modelos de insecto y luego su forma mixta para hacer las tareas
  humanas. En el **nivel 2** (`docs/sistemas/magic-plane-and-meditation.md` §5: microbio / bacteria; y las células de
  `consciousness-mechanics.md` y `stats-as-truth.md`: músculo, glóbulos, neurona, hueso) la gente de la República pasa a
  ser **célula- o microbio-humana**. Propuesta, por la analogía de la propia República entre la ciudad y el alma (y la
  del cuerpo en el Timeo): gobernantes = **neuronas**; guardianes = **glóbulos blancos** (defensa); productores =
  **células de músculo y hueso**; comerciantes = **glóbulos rojos** (llevan y traen); nodrizas = **células madre**.
  También entran en la fase 2 la flora y la fauna de los dos microcosmos (los rebaños y perros del redil, los árboles).
- **Fase 3**: la flora y la fauna se cambian por unas que cuadren con estos mundos de seres mixtos.

## El anfitrión común y el santuario 3 (Berón 2026-12-07)

«He visto la lista de microcosmos en la piscina y creo que ninguna ha funcionado». La nave de la montaña del santuario 3
tiene los pisos del santuario 1 tal cual, con su pecera, pero allí solo se dibujaba: el anfitrión (cargar, abrir, pasar
de uno a otro, salir) vivía dentro de `src/sanctuary-one.ts`. Ahora es **`src/micro-host.ts`** (`MicroHost`), el mismo
para los dos: descarga el trozo del microcosmos mientras ella entra, lo abre con `MICROS[id]`, lleva el paso de uno a
otro («Entrar en la mente de Platón»), le da el fotograma mientras está abierto (el santuario no se mueve ni se dibuja)
y al salir lo libera y avisa al santuario de cuál dejó y si vivió su historia entera.

- **Santuario 1**: igual que antes; su vuelta (`backFromMicro`) completa el paso `micro` de la iniciación si la historia
  está terminada y la deja delante de la máquina con los que flotaban con ella.
- **Santuario 3** (`src/aerial-sanctuary.ts`): el vidrio y el agua de la pecera (`SimTanks`), y al acercarse a ella
  (11,7 m del centro, en su piso, a pie) el botón naranja «Simulación» abre la lista de `MICROCOSMOS`; la entrada es la
  del 1 (a la puerta, la máscara, flotar en estrella con la cámara girando) y al salir por el portal vuelve delante de su
  puerta con el mando del 3. Sin iniciación del 1 aquí: la recompensa de los retos va a las necesidades de Doménica del 3.
- **Comprobado en vivo** (Playwright, iPhone 13): en los dos santuarios entran los tres (Academia, República, Liceo) y
  vuelven al mismo sitio; desde la Academia terminada, «Entrar en la mente de Platón» abre la República; en el 1, volver
  con la Academia terminada completa «Tu primera virtualización». Ganchos: `codeshipS1.microAt(k)` y
  `codeshipS3.microAt(k)`, `micro`, `leaveMicro()`.

## Revisión completa y catálogo griego (Berón 2026-12-07)

«Parece que también las del microcosmos están mal… el de Aristóteles parece ser el más bugeado, no podía pasar por la
entrada, en la biblio tampoco podía acercarme a la estantería; las habitaciones de la República y Aristóteles parece que
estaban súper vacías… ¿tenemos catálogo para la arquitectura/decoración/distribución griega?»

- **Qué estaba roto.** (1) La escena construía su mundo para andar (`academiaWorld()`) en un inicializador de campo,
  *antes* de fijar su microcosmos: en la República y el Liceo se andaba entre los muros invisibles del que se abrió
  antes (la Academia), y no los suyos. Ahora `academiaWorld(true, datos)` recibe el suyo. (2) La biblioteca del Liceo
  tiene el suelo 0,4 m alto (más que un escalón, 0,6 m del mundo) y no tenía gradas: no se podía entrar sin saltar. (3)
  Al bajar de un suelo alto (consejo, templo) el zócalo sólido tocaba el cuerpo y no dejaba salir: ahora se mete el
  radio del cuerpo. (4) El Iliso, un río a lo largo de x, no se cortaba por su pasarela (solo se cortaban las acequias a
  lo largo de z). (5) Las cosas giradas chocaban con su caja sin girar (`huella`).
- **Pruebas** (`application/recorrido.test.ts`): en los tres microcosmos, el mundo de la escena es el suyo; todo suelo
  más alto que un escalón tiene gradas; **cada puerta y cada portón se cruza andando en los dos sentidos** con los pasos
  de `walk.ts`; desde fuera de cada edificio se llega a **cada sala** y **cada mueble sólido tiene una cara libre** a la
  que acercarse.
- **El catálogo griego** (`data/catalogo-griego.ts`, investigación en
  [research/catalogo-griego.md](../research/catalogo-griego.md)): 16 piezas de arquitectura, 22 muebles, 22 objetos,
  materiales y colores, y la distribución de la casa (Olinto) y del gimnasio (Vitruvio, Delfos, el Liceo), cada una con
  su fuente y su etiqueta. `pieza(...)` pone una en una sala con su forma y su tamaño; `ESTANCIAS` dice lo que debe
  tener cada tipo de sala (andrón: klinai, trapeza, crátera; cocina: hogar, molino, hidria; biblioteca: estantes de
  nichos, mesa con tablillas, klismos, lampadario…). Pruebas (`application/catalogo-griego.test.ts`): cada sala con tipo
  lo tiene, y ninguna sala de la República ni del Liceo queda vacía (al menos 3 cosas, una por cada 30 m² hasta 6).
- **La casa de Olinto** (`data/casa-olinto.ts`, `casaOlinto`): patio con cisterna, altar de Zeus Herkeios, escalera al
  piso alto; *pastas* de postes con el telar y la vajilla; antesala; andrón con siete klinai de cabeza a pies, dos mesas
  y la crátera; cocina, baño con bañera, despensa con pithoi, dormitorio. La usan las dos casas de la República (18 m) y
  la de Aristóteles (24 m).
- **Amueblado**: en la República, los dormitorios comunes (arcones comunes, braseros, mantos colgados), el syssition
  (mesas largas, cocina, vajilla), la armería, el gimnasio (perchas, estrígilos, cuatro pilas, el saco, el arca del
  polvo, Hermes), la escuela (taburetes y klismos como en la copa de Duris, tablillas), la biblioteca de los gobernantes
  (estantes de nichos por las paredes y uno de dos caras en medio, mesas, sillas), la crianza (cunas, taburetes de las
  nodrizas, telar, arcones), el templo (mesa de ofrendas, tesoro, exvotos), la stoa (agoranomoi, balanza oficial) y los
  cinco talleres (mostrador junto a la puerta, el oficio en medio, el almacén al fondo). En el Liceo, la palestra (salas
  de Vitruvio, cinco pilas y el tanque frío) y la biblioteca de Aristóteles: 18 estantes de nichos por temas, dos de dos
  caras, mesas de leer y de copiar, cajas de rollos, la sala de los mapas con dos *pínakes* colgados y las 158
  constituciones. Nuevos dibujos en `academia-art.ts`: taburete, sillón, cesta, caja de rollos, brasero, bañera,
  escalera, balanza, pinax, yunque, torno y horno; los estantes de rollos y los telares girados se dibujan girados.
- **La Academia**: pasa las mismas pruebas de puertas, salas y caras libres sin cambios (sus salas ya estaban amuebladas).
- **Comprobado en vivo** (Playwright, iPhone 13): en los tres microcosmos se entra andando por todas las puertas
  exteriores, se está en cada sala (capturas `docs/screenshots/t14-*.png`) y cada reto de la historia se ofrece en su
  sitio y se abre; sin errores en la consola.
- **Queda**: las salas de la palestra del Liceo y del gimnasio son grandes (×2 para las figuras) y siguen viéndose
  amplias; el catálogo aún no tiene fuente para el tamaño de cada sala de un gimnasio.

## Siguiente (propuesto)

- Más microcosmos con el mismo patrón (p. ej. Hawthorne 2008, cuando Cold Sanctuary lo rehaga).
- Diálogos con los personajes en cada paso; noche con lámparas; más fauna (mochuelos, cigarras del Fedro).
