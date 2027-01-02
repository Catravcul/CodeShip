# Santuario 3: los puestos de la iniciación, entrenadoras, glaciar y vuelos (ramas `s3-iniciacion-1` y `-2`)

> **2026-12-12 (D119), hecho en T95 (2026-12-13):** los puestos 1 a 10 son del **Cuartel de entrenamiento del santuario 2**
> (el piso especial, en la nave de agua; abajo, «El cuartel en el 2 y el permiso del cohete»); al acabarlos se da el
> **permiso** para tomar el cohete del 3. El puesto 6 ya no es el vuelo parabólico del Il-76: es la **flotabilidad neutra
> en el agua de la nave**. En el 3 quedan el traje (13) y el lanzamiento, con el permiso, y el campo del glaciar (11 y 12)
> mientras siga. Lo de abajo sobre el Il-76, la pista y el glaciar es historia (T93 los quita de la escena del 3).
> **T91 (2026-12-13)**: las salas del cuartel ya no están en la escena del 3 (del piso especial quedan el gimnasio y la
> sala de trajes); los recorridos PX-46 y PX-47 juegan el cuartel en el 2 y PX-48 lanza en el 3 con su permiso.

Las fases 4 y 5 de [santuario3-iniciacion.md](santuario3-iniciacion.md) §5.3, con las respuestas de Berón del 2026-11-18 (vuelos con
dos modos, escala para todas las áreas, el muelle fuera de los 300 m; sin sustituta fuera del turno; salen antes en vez de andar más
deprisa). Casos AER-10 a AER-15 (fase 4) y AER-16 a AER-23 (fase 5) en [casos.md](../qa/casos.md); recorridos PX-46
`s3-iniciacion` y PX-47 `s3-iniciacion-2`.

## Puestos con reto

Desde el 2026-11-25 cada reto del santuario 3 se **dibuja**: un compuesto real que lo representa, trazado glifo a glifo con
el dedo; los pasos y sus animaciones siguen ([retos-trazos.md](retos-trazos.md)). Las preguntas de las tablas siguen en los datos.

Cada puesto es un reto de código con pasos reales (`application/stations.ts`). Cada paso bien hecho se ve en el sitio
([reglas.md](reglas.md) §4.2): ella y quien da el reto, con los objetos en las manos o puestos, junto a los muebles reales de la sala
(`data/stages.ts`, `adapters/three/s3-stage.ts`). En «Paso a paso» cada bloque bien puesto se ve al momento; en «Ordenar todo», los
pasos se ven uno tras otro al acertar. Con la hoja abierta solo se ven la hoja y la escena (§4.3); el rótulo del paso sale al cerrarla. La cámara las mira de lado
(las dos caben en la vista estrecha del móvil) y vuelve a ponerse de lado cuando un paso las mueve, salvo si se gira con su
mando; en la cámara hipobárica mira desde la esquina de la escotilla.

| # | Puesto | Pasos (orden) | Pregunta | Se ve | Fuente |
| --- | --- | --- | --- | --- | --- |
| 1 | Tribunal de selección | Solicitud por USAJOBS, requisitos, primera y segunda ronda en Johnson, candidata | ¿Cumple? `master y (años ≥ 3 o horas ≥ 750)` (condicionales) | Sentada ante la mesa: la carpeta, el tribunal escribe, la acreditación en el pecho, el sello | NASA, *Become an astronaut* |
| 2 | Reconocimiento médico | Báscula, tensión sentada, ECG tumbada, tabla de la vista | ¿Qué sale de rango? 148/92 > 140/90 (estatura 62–75 pulgadas, vista corregible a 20/20) | Báscula, manguito en el brazo en la camilla, electrodos tumbada, la tabla en la pared; la doctora va con ella de una a otra | NASA FS-2011-11-057-JSC |
| 3 | Natación y supervivencia | 3 × 25 m, mono y zapatillas, otros 3 × 25 m, 10 min flotando, balsa, izado | ¿Cuántos metros? dos bucles de 3 × 25 m = 150 m | Los largos nadados en la piscina, el mono, flotando, la balsa salvavidas y el arnés con su cable hasta el carril | NASA FS-2011-11-057-JSC; Pensacola (DVIDS 2022) |
| 4 | Cámara hipobárica | Prerrespirar O₂, subir a 25 000 pies, quitarse la máscara, anotar síntomas, ponérsela, bajar | Tiempo de consciencia útil: 3–5 min a 25 000 pies (1–2 a 30 000, 20–30 a 18 000) | Sentada en el banco de la cámara, la máscara puesta, en la mano, mareada con la lista; la entrenadora dentro como observadora | FAA AC 61-107B |
| 6 | Flotabilidad neutra en el agua de la nave (D119) | Bajar al agua en la plataforma de la grúa con el traje lastrado, los dos buzos de seguridad comprueban que ni sube ni baja, enganchar la cuerda de seguridad, avanzar mano a mano por los pasamanos, cambiar la caja (ORU) del final, volver a la plataforma. Trampa: soltar la cuerda para ir más deprisa | Bucle: 7 h en el agua por cada hora de paseo; un paseo de 6 h = 42 h | La grúa la baja desde la plataforma de la NBL (borde oeste del cuartel) al agua de la nave, junto a un tramo de la ISS hundido allí (24 m de estructura con pasamanos amarillos, un nodo y la caja azul); dos buzos de seguridad a su lado con sus burbujas; avanza por los pasamanos, cambia la caja y la grúa la sube. La cámara va a su lado en el agua | NASA, *What is a spacewalk?* (7 h por hora; paseos de 5–8 h); ESA, *Spacewalk training* (carreras de ~5 h, pesos o flotadores); NASA, podcast «Neutral Buoyancy» (dos buzos de seguridad, uno de utilidad y uno de cámara); NBL (Wikipedia; ficha FS-NBL-508c) |
| 7 | Flotabilidad neutra (NBL) | Los pasos del EMU del paseo espacial (`DONNING_STEPS`): LCVG, pantalón, torso rígido, guantes y casco, fugas | Sube 2 kg: los buzos añaden 2 kg de plomo (si baja, espuma) | Se viste en el borde (colores del traje, casco), y en el fondo junto a la maqueta con el lastre en la cintura | NASA, ficha del NBL; Wikipedia NBL |

El puesto 3 está en la piscina de supervivencia, con el METS, la balsa y el izado («Prueba de natación y supervivencia en el agua»): la prueba de natación y la supervivencia en el agua se hacen allí (Pensacola), no en la NBL; el 7 sigue en «Piscina NBL». Los puestos 10 y
13 siguen «En construcción» (rama `s3-lanzamiento`). Un puesto superado lo dice su tarjeta (✓ Superado; en la elección del botón naranja, «superado: repetirlo») y queda en la partida (`posts` del estado
del 3).

## El cuartel en el 2 y el permiso del cohete (D119, T95)

> Berón, 2026-12-12: el entrenamiento pasa al 2, «que tiene más pinta de espacio exterior»; al terminarlo, el permiso para
> tomar el cohete del 3; el 3 sigue siendo la unión con el 6.

- **Dónde**: el piso especial del entrenamiento (`SPECIAL_FLOOR`, en la terraza del medio de Saturno de la nave) se llama
  en el 2 **«Cuartel de entrenamiento»** (`data/cuartel-s2.ts` `CUARTEL_S2`; en el Mapa, «Entrenamiento de astronautas ·
  Cuartel de entrenamiento», con sus salas: NBL, centro médico, supervivencia en el agua, centrífuga, simuladores de
  Dragon y del LM, robótica, control de misión, SVMF, gimnasio y trajes). Es la misma escena (`aerial-sanctuary.ts` con
  `nivelEscena() === 2`); no se movió de sitio: ya era su piso propio dentro de la burbuja de Saturno (nuestro: si
  Berón lo quiere en una burbuja aparte, es cambiar su `EsferaPisoDef`).
- **Qué puestos**: en el 2, los **diez del cuartel** (1–10), en el orden 1, 2, 3, 4, 5, 7, 6, 9, 8, 10 (el 6 tras vestirse
  y lastrarse en la piscina del 7). En el 3, el traje (13) y el lanzamiento, y el campo del glaciar (11 y 12) si su
  escena lo sigue teniendo; sin ellos para el permiso (nuestro: no hay hielo en la nave de agua). Lo dice
  `application/initiation.ts` `postsOf`; en el 3 la tarjeta de un puesto del cuartel dice que se hace en el 2, y en el 2
  la del traje, que es en el 3.
- **El puesto 6 en el agua de la nave**: su máquina, «Plataforma al agua de la nave», en la cubierta de la NBL junto al
  borde oeste del cuartel (`nbl-agua`); el tramo de la ISS, en el agua a 18 m de la burbuja (`cuartel:agua-nave` en el
  Mapa; `aguaDeCuartel` lo busca recto hacia fuera, fuera de toda burbuja y dentro de la esfera). Escena:
  `data/stages.ts` `aguaStage`; dibujo y buzos: `adapters/three/s2-nbl-agua.ts`. Real: las maquetas a escala real de
  la NBL, los buzos (2 de seguridad, 1 de utilidad, 1 de cámara), el traje lastrado, 7 h de agua por hora de paseo;
  nuestro: el tramo de 24 m y su sitio, y la médica de turno en la plataforma (Malena, en el 2 todo el día). El compuesto
  que se dibuja: el nitrógeno (en la NBL se bucea con aire y nitrox).
- **El permiso** (`saves/domain/permiso-cohete.ts`): al superar el último de los diez en el 2, «permiso concedido», y la
  partida del 2 lo guarda (`permisoCohete`). El 3 lo busca en su propia partida o en cualquier partida del 2 (o del 3
  con los diez puestos ya superados, las de antes). Sin él, la tarjeta del traje y la de la torre de acceso dicen: «Sin
  permiso para el cohete: primero hay que completar el entrenamiento en el Cuartel de entrenamiento del santuario 2
  (puestos 1 a 10)». Con él, el traje y luego el lanzamiento, como antes.

![El puesto 6 en el agua de la nave: la tarjeta en la plataforma de la NBL y el paso por los pasamanos con los dos buzos](../screenshots/t95-s2-nbl-agua.jpg)

## Puestos de la fase 5 (`s3-iniciacion-2`)

`application/stations-phase5.ts`. Las máquinas que se mueven mientras se representa el paso están en `adapters/three/s3-rigs.ts`
(ella va en ellas: la escena la lleva cada fotograma) y los simuladores a mano en `src/s3-simulators.ts`.

| # | Puesto | Pasos (orden) | Pregunta | Se ve | Fuente |
| --- | --- | --- | --- | --- | --- |
| 5 | Centrífuga (TsF-18, NASTAR) | Sensores del ECG y el botón, recostada de cara al eje (Gx), subir a 4 g a 0,1 g/s, un minuto apagando luces, perfil de reentrada de Dragon (4–5 g), bajar y parar. Trampa: sentarse erguida de cara afuera (Gz) | Bucle: de 1 a 4 g a 0,1 g cada segundo = 30 s | El brazo de 18 m gira a la velocidad que da esa g (√(g² − 1) · 9,81 / 18) y la góndola se abre hacia fuera; la cámara va en la góndola, mirándole la cara; el rótulo dice la g | TechInsider (TsF-18); Inspiration4 y NASTAR; AP (reentrada 4–5 g) |
| 6 | Vuelo parabólico (Il-76MDK) | Escalerilla de la puerta lateral y asiento atrás, despegue de la pista de hielo azul, subida a 6000 m, entrada a 2 g tumbada, unos 25 s sin peso, salida a 2 g tumbada, hasta 10 parábolas, asiento y aterrizaje. Trampa: soltarse del suelo en la entrada | Bucle: 10 × 25 s = 4 min 10 s | El Il-76MDK (46,6 m, 50,5 m de envergadura, ala alta, cola en T, cuatro motores) en la pista del glaciar: despega, sube a 6000 m, tira con el morro arriba (vista desde fuera), dentro de la bodega acolchada ella y la entrenadora flotan o van tumbadas, y aterriza | Centro Gagarin (Il-76MDK: 25–28 s, hasta 10 parábolas, hasta 2 g); GPS Daily (entre 6000 y 9000 m); Wikipedia Il-76; Union Glacier (pista de 3000 m) |
| 8 | Simuladores de Dragon y del LM | Cascos y asiento del comandante, ensayo de lanzamiento, de aborto, acople a mano, fallo inyectado, reentrada y amerizaje. Trampa: saltarse el ensayo de aborto | Condicional: cierre 0,05–0,10 m/s y ≤ 0,10 m del eje; a 0,12 m, `apartarse()` | En la sala de los simuladores de Crew Dragon (como la de SpaceX en Hawthorne), dentro del simulador a escala real: la pantalla muestra cada ensayo (la cámara de acople es la de la Starship); se mira por encima de su hombro | SpaceX (entrenamiento de Dragon); Wired (simuladores de Hawthorne); IDSS IDD |
| 9 | Robótica | La captura de un Cygnus con Canadarm2 (el mismo reto que en la Cupola, `armChore("captura")`) en el simulador del brazo | La del reto del brazo | En el centro de entrenamiento en robótica (como el de la CSA), en la maqueta de Destiny a 3/4, sentada a la estación con el portátil y los dos mandos: el brazo de la Cupola se mueve bloque a bloque en las tres pantallas | CSA (Robotics Training Centre); Space Center Houston (Generic Robotics Trainer); NASA |
| 11 | Meteoritos en hielo azul (ANSMET) | Barrer en línea con motos a ~30 m, aparcar y el GPS, etiqueta de aluminio, foto con el contador, libro, pinzas y bolsa de teflón estéril, cinta con la etiqueta dentro, bandera. Trampa: cogerla con la mano | Aritmética: 8 motos, 7 huecos de 30 m = 210 m | En el campo de hielo azul del glaciar: en moto, de rodillas junto a la piedra, boca abajo para la foto; cada objeto en su mano o en el hielo | NASA/ANSMET (Case Western, *The Antarctic Search for Meteorites*) |
| 12 | Supervivencia en frío (*Happy Camper*) | Tienda Scott con anclajes de nieve, muro de bloques contra el viento, zanja techada, nieve al hornillo, las dos antenas de 10 m de la radio de HF, llamar al Polo Sur (1360 km). Trampa: dormir al raso | Condicionales: viento del sur → el muro al sur | La tienda, el muro, la zanja, el hornillo con la olla, la radio y la antena se van levantando en el sitio, y quedan | NASA, *Happy Camper School* (USAP, McMurdo) |

El rótulo del paso suma lo que marca la máquina (la g de la góndola o del avión). En la centrífuga la subida se ve a 1,5 g/s: los
0,1 g/s reales tardarían 30 s y un paso dura 2,2 s (el tiempo se comprime, como el reloj del juego); el número de la pregunta es el
real. El avión sube a 6000 m, donde empiezan las parábolas reales del Il-76MDK (GPS Daily: de 6000 a unos 9000 m); la subida se corta,
como en una película, y la parábola se ve más corta que los 3000 m reales (cada paso dura 2,2 s).

**Simuladores a mano** (sin entrenadora: es el simulador). En la tarjeta del simulador de Dragon, «Practicar el acople»: el mismo pad y la
misma pantalla de la Starship (`RcsPad`, `dragonRead`, `drawDockCamera`; `FreeCarrierRun`) desde 12 m, algo fuera del eje y girada
2°; al tocar, los límites del IDSS dicen si acopla y qué se salió (`application/dock-practice.ts`). En la tarjeta del simulador del
LM, en su propia sala (como el LMS del edificio 5 de Houston), «Practicar el alunizaje (LM)»: en la cabina del LM (la misma cabina e
instrumentos que el módulo lunar, `buildLmCabin`), los últimos 150 m de Apolo
11 (P66): el motor de descenso (45 040 N, del 10 % al 60 %, Isp 311 s) contra 1,62 m/s², la deriva con el RCS; toca bien si baja a
≤ 3,05 m/s y se desliza a ≤ 1,22 m/s (NASA TN D-6850; `domain/lm-sim.ts`).

## El glaciar

Una pista no cabe en las islas: el avión despega de un **glaciar** fuera de ellas (`data/layout.ts`, isla `glaciar`), al que se va en
helicóptero como a las demás (máquina de navegación en su helipuerto). Tiene una pista de hielo azul de 3000 × 50 m como la de
Union Glacier con el Il-76MDK en su plataforma, y junto a ella, a un paseo corto, el campamento (tienda comedor y tiendas Scott), el campo
de hielo azul de los meteoritos y el sitio de supervivencia en frío. La gente del glaciar entrena y come en su campamento.

## Qué es real y qué es nuestro (instalaciones)

Lo que se ve de cada instalación sale de lo publicado; donde no hay nada publicado lo decimos y queda como **nuestro**:

| Instalación | Real (fuente) | Nuestro (sin fuente publicada, o cambiado para el juego) |
| --- | --- | --- |
| Centrífuga | Brazo de 18 m, sala redonda y vacía, cabina para una o dos personas en un anillo con cardanes que se abre hacia fuera, carga del pecho a la espalda, 0,1 g/s y 4 g (TechInsider, ЦФ-18); perfiles de Dragon en Gx (Inspiration4, NASTAR) | La forma y las medidas de la góndola y de la consola (TechInsider no las da); la subida a 1,5 g/s en la escena |
| Vuelo parabólico | Il-76MDK, el avión ruso de vuelos parabólicos del Centro Gagarin: de 25 a 28 s sin peso, hasta 10 parábolas por vuelo, hasta 2 g (Centro Gagarin, Rostec); parábolas entre 6000 y unos 9000 m (GPS Daily); 46,6 m de largo, 50,5 m de envergadura, 14,42 m de alto, cuatro turbofanes, ala alta, cola en T, pistas sin asfaltar (Wikipedia Il-76); en Union Glacier aterrizan Il-76 (Wikipedia, Union Glacier); pista de hielo azul de 3000 × 50 m | La bodega acolchada de 20 × 3,4 × 3,4 m es la del Il-76MF/TF (la del MDK no está publicada); el diámetro del fuselaje (5,2 m, para rodear esa bodega); la escalerilla en la puerta lateral de atrás y el ángulo del morro (~50°) salen de fotos, no de una ficha; la parábola en la escena, más corta que los 3000 m reales; el glaciar a ~2 km de las islas y el helicóptero para llegar (a Union Glacier se llega en avión) |
| Campamento del glaciar | Comedores con calefacción y tiendas junto a la pista (Union Glacier Camp); tienda piramidal Scott de ~30 kg para dos o tres (AAD); motos de nieve a ~30 m en línea (ANSMET) | La pista a un paseo corto del campamento (la real está a ~9 km y se va en furgonetas 4×4 o vehículos de orugas, ALE): acortado para que se pueda ir andando; las medidas de la tienda Scott y de las motos (no las encontramos publicadas) |
| Simuladores | Dragon: SpaceX entrena en Hawthorne con una réplica a escala real (asientos, paneles, software de vuelo y soporte vital; tres pantallas táctiles, dos filas de botones y el tirador EJECT) y una cabina de dos asientos, y sus instructores meten fallos cada vez más difíciles (Wired). LM: el simulador del módulo lunar (LMS) del edificio 5 de Houston, la Mission Simulation and Training Facility, con su consola de control (NASA, *Building on a mission*; foto de 1967); límites del IDSS; LM de Apolo 11 (ALSJ, TN D-6850). Cada uno en su sala, fuera de la SVMF (la NASA no publica allí maquetas de Dragon ni del LM) | La planta de cada sala, el sitio y la forma de la consola de los instructores de Dragon y de la del LMS (las fuentes no las describen); la cabina de dos asientos como un bloque |
| Robótica | Como el Robotics Training Centre de la CSA: la estación igual que la de la ISS (un portátil, dos mandos y tres pantallas con las cámaras del brazo) en una maqueta a 3/4 del laboratorio Destiny, y el aula con maquetas a escala de Canadarm2 y Dextre y tres pizarras interactivas (CSA) | La planta de la sala, las mesas y sillas del aula; las tres pantallas muestran la misma cámara (en la ISS cada una puede mostrar una distinta) |
| Supervivencia en el agua (puesto 3) | La prueba de natación y la supervivencia en el agua en una piscina con el simulador de amerizaje (METS), la balsa y el izado con el collar (NASA FS-2011-11-057-JSC; Pensacola, DVIDS 2022; NAVAIR) | Las medidas de la piscina (26 × 12 m: un largo de 25 m con el toque en cada extremo) y del pórtico del METS |
| Supervivencia en frío | Tienda Scott con anclajes, muro de bloques, zanja techada, hornillo, radio de HF con dos antenas de 10 m (NASA, *Happy Camper*) | La disposición del sitio |

## Encargados: los insectos gigantes dirigen el entrenamiento (T21)

> Berón, 2026-12-07 14:57: «cuando dije que los insectos serían los maestros en sanctuary3 me refería al entrenamiento de
> astronauta, la idea es que ellos son los encargados del sanctuary3 solo por debajo de la magnate… para pasar al siguiente
> sanctuary los humanos deben superar a los insectos gigantes… animales mágicos que además son categorizados como
> humanos/hechiceros/miembros-del-sanctuary». 16:30: se les supera en un **duelo amistoso** ([duelo-amistoso.md](duelo-amistoso.md)).

Los 17 insectos gigantes (los de [maestros-s3.md](maestros-s3.md), uno por especie) son los **encargados** del santuario,
solo por debajo de la Magnate: cada uno dirige un puesto (o dos) en los bloques de tareas de la jornada de los miembros
(9–11 y 15–16 la mañana, 12–14 el mediodía, `domain/roster.ts`), da el reto con sus animaciones de insecto-humano, inicia
a los nuevos y acepta el duelo. Son **animales mágicos** que el santuario cuenta como humanos, hechiceros y miembros
(`CATEGORIA_ENCARGADO`), y salen en el Mapa › Personajes con su papel, su turno, su hechizo y qué hacen ahora. Qué puesto
lleva cada uno es nuestro (**licencia**), por lo que su especie hace de verdad (**real**; `data/encargados.ts`):

| Insecto | Puesto (mañana · mediodía) | Por qué (real) | Hechizo (ficción) | Duelo en |
| --- | --- | --- | --- | --- |
| avispón | 1 Tribunal · 1 | las avispas sociales guardan la entrada y reconocen a las suyas por el olor | Centinela | 1 |
| mosca de la fruta | 2 Reconocimiento · — | ¾ de los genes de enfermedades humanas tienen pareja en ella (Reiter et al. 2001) | Lectura del cuerpo | 2 |
| escarabajo enterrador | — · 2 Reconocimiento | unta el cadáver de sus larvas con secreciones antibacterianas (Cotter y Kilner 2010) | Unción | 2 |
| libélula | 3 Natación · 3 | su ninfa nada a chorro bajo el agua (Mill y Pickard 1975) | Chorro de ninfa | 3 |
| abejorro | 4 Hipobárica · 13 Trajes | vuela en cámara a la presión de más de 9000 m (Dillon y Dudley 2014); su pelo abriga (Heinrich 1979) | Pelo de abejorro | 4 |
| apolo del Himalaya | 11 Meteoritos · 4 Hipobárica | vive entre piedras de pedreras de 3000–5000 m | Aire de las cumbres | 4 |
| langosta | 5 Centrífuga · — | su salto de catapulta, de muchas g (Bennet-Clark 1975) | Resorte | 5 |
| escarabajo pelotero | — · 5 Centrífuga | de los insectos más fuertes por su peso (Knell y Allen 2004) | Fuerza de escarabajo | 5 |
| sírfido | 6 Agua de la nave (antes, vuelo parabólico) · — | se cierne inmóvil en el aire | Cernirse | 6 |
| mosca | — · 6 Agua de la nave (antes, vuelo parabólico) | sus halterios son giroscopios (Pringle 1948) | Halterio | 6 |
| hormiga | 7 NBL · 7 | llevan juntas cargas que ninguna movería sola (Gelblum et al. 2015) | Cuerda de hormigas | 7 |
| abeja | 8 Simuladores · 8 | aterriza manteniendo constante la velocidad de la imagen (Srinivasan et al. 2000); la danza | Rumbo de la danza | 8 |
| mantis | 9 Robótica · — | captura con sus brazos raptores | Brazo raptor | 9 |
| asílido | — · 9 Robótica | caza al vuelo con las seis patas | Seis manos | 9 |
| cucaracha | 10 Control de misión · 10 | sus cercos notan un soplo de viento (Camhi y Tom 1978) | Viento en los cercos | 10 |
| crisopa | 13 Trajes · 11 Meteoritos | huevos en tallos de seda; larva con mandíbulas como pinzas | Hilo de seda | 13 |
| mariquita | 12 Frío · 12 | inverna en grupos apretados bajo las piedras | Abrigo del grupo | 12 |

**Las entrenadoras son iguales, no ayudantes** (D1, Berón 2026-12-08: «todos los integrantes saben hacer todo… las
entrenadoras humanas no son ayudantes, son iguales»): cada puesto lo dirigen juntos un insecto y una persona de turno.
Cada bloque con una persona tiene su insecto y al revés, cada día (`encargados.test.ts`, `rotacion.test.ts`). En el
escenario el insecto hace la parte del entrenador (de pie respira en Tadasana, al escribir o dar algo señala y explica,
sentado descansa y sin peso se cierne volando; `adapters/three/s3-encargado-figura.ts`) y la persona, a su lado
(`helperSpot`); hace falta que haya llegado. La tarjeta dice «Hoy lo dirigen la langosta y Fausto, de turno»; en el Mapa ›
Personajes cada persona es «Integrante» con su puesto de hoy.

### Los puestos rotan (D1)

> Berón, 2026-12-08: «El reparto de puestos de T21 es una jornada normal que rota».

El reparto de las tablas (de los insectos, arriba, y de las personas, abajo) es el del **día 0**; cada día, a medianoche,
cada integrante toma el turno que el día antes tenía el siguiente de su grupo (`application/rotacion.ts`: `rotar`,
`encargadosDelDia`, `entrenadorasDelDia`, `diaDelReloj`). Los insectos rotan entre los 17 (vuelan a cualquier puesto,
también al glaciar; su talla de cada sala la da su hechizo, y cabe en todas: `encargados.test.ts`); su **duelo** va con el
turno (se le reta donde está ese día). Las personas rotan entre las de su base (las 11 de la isla y las 5 del glaciar),
porque viven allí y van andando: en 17 días cada insecto ha llevado cada turno, en 11 cada persona de la isla, en 5 cada
una del glaciar. Un turno de dos bloques en el mismo puesto (las piscinas, el control de misión) rota entero: quien lo
toma se queda en su piscina todo el día. Qué rota y cada cuánto es nuestro (licencia). Misiones dice quién lo dirige hoy;
la lista de tareas, que rotan.

**La abeja hechicera también** (T44, D34: «cumple una jornada»): nace sabiendo todas las tareas, así que en cada bloque de
tareas va, en su forma humana pequeña, a otro de los puestos de la nave (`puestoDeAbeja`: cada bloque otro, cada día los
tres siguientes; los del glaciar no), y se queda junto a la entrenadora y el encargado, en un sitio libre apartado de
ellos y de los sitios de la jugadora (`sitioAbejaEnPuesto`, `abeja-jornada.test.ts`). Es una integrante más: no quita el
turno a nadie ([pupa-abeja.md](pupa-abeja.md)).

**A talla humana** (ficción: «en el sanctuary3 ya hay magia»): las salas son a la medida humana, así que al llegar a su
puesto el encargado vuela a la esfera del piso del entrenamiento y entra por su puerta (D43, T51: los pisos en esferas
de cristal; sin alfombras, D42: vuela por las puertas, `application/maestros.ts` `vuelo`), lanza su **hechizo de talla**
(el del grimorio, T23: [grimorio.md](grimorio.md)) en el aire delante del piso, se le ve encoger con su efecto a la talla que cabe por la puerta y bajo el techo de su sala
(la humana, 1,85 m, para los 17), y **entra a talla humana** por los caminos del piso y la puerta de la sala hasta su
sitio (corriendo desde D47), junto a la persona de turno, sin atravesar muros, puertas ni muebles (`application/sitio-puesto.ts`, con su prueba); al
acabar el turno sale igual y vuelve a crecer en la entrada antes de irse volando. Los del glaciar salen por la
compuerta sur y no se les dibuja en la nave (`application/maestros.ts`, `SitioPuesto`).

**Superarlos**: en su puesto de duelo, mientras está de turno y con el reto del puesto ya superado, la tarjeta ofrece
«**Duelo amistoso**» ([duelo-amistoso.md](duelo-amistoso.md), `data/duelos-insectos.ts`). Vinculado, le enseña su
hechizo (va a su grimorio: T23); «**Insectos superados n/17**» en la tarjeta y en Misiones; con los 17 se abre el santuario 4 (se guarda en la
partida). Un puesto ganado: «✓ Superaste al avispón».

## La rotación de las áreas, las construcciones humanas y la carrera (T53: D45, D46, D47)

> Berón, 2026-12-10 19:03: D45 «¿el aula es muy pequeña? ¿Eso se debe a que en alguna hora entra todo el mundo? Entonces le
> falta la rotación de las demás áreas; lo mismo se puede hacer con el gym y yoga: en lugar de ser horas estáticas para
> todo el mundo se pueden juntar a la rotación de tareas, de modo que nunca se llenarían». D46 «se supone que usan las
> mismas construcciones humanas; de hecho suelen pasar mayoritariamente en su forma humana». D47 «todos los miembros de
> los sanctuarys deben correr a sus puestos de trabajo a máxima velocidad».

**Las áreas** (`data/areas-nave.ts`): los pisos humanos de la nave, por su id de Áreas y el de la estación de su piso
(nunca por coordenadas: T51 los moverá a esferas), cada uno con su **aforo** (de sus muebles reales, o nuestro):

| Área | Piso (id) | Aforo | De dónde |
| --- | --- | --- | --- |
| La sala de yoga | `entrenamiento:piso-4` («Salas» de Entrenamiento) | 9 | real: 8 esterillas y la tarima de quien guía |
| El gimnasio | `entrenamiento:piso-1` | 30 | nuestro (unas 70 máquinas) |
| La calistenia, el parkour y el crossfit | `entrenamiento:piso-2` | 20 | nuestro |
| El aula | `entrenamiento:aulas` (cima de Ciencias) | 25 | real: 24 pupitres y la mesa del profesor |
| El comedor | `entrenamiento:restaurante` (anillo del Restaurante, `servicios:piso-1:anillo`) | 30 | real: «el comedor gourmet para 30» |

No hay sala propia de entrenamiento de fuerza aparte del gimnasio: la calistenia (su piso vecino) hace de segunda. **La
rotación** (`application/rotacion.ts`: `INTEGRANTES_NAVE`, `areaDe`): los integrantes de la nave (los 17
maestros, las 11 entrenadoras de la isla y hasta 4 abejas hechiceras; D1, todos iguales). Hasta T112 iban en 4 grupos
fijos que rotaban; desde **T112 (D148)** los reparte cada hora y cada día su **jornada diaria aleatoria** (`JORNADA_S3`,
del módulo común `modules/jornada`; [misiones-y-jornada.md](misiones-y-jornada.md) §5): por las cuatro áreas según su
aforo, mezclados, sin repetir área mientras les quede otra, y quien tiene turno en su puesto fuera del reparto; cada uno
tiene su hueco en su área a esa hora (`huecoDe(id, hora, día)`: en la sala de yoga, una esterilla o la tarima, que guía)
y su asiento en el comedor (`asientoDe`; comen todos a la vez, 28 ≤ 30). Quién va a su área y cuándo: las
entrenadoras al entrenar (8–9 y 14–15) y en un bloque de tareas sin turno; los maestros en sus horas de área (7–9, 14 y
18), de 16 a 18 si no enseñan los elementales, y sin turno; la abeja, de 16 a 18. Lo prueba `areas-aforo.test.ts`: en
ninguna hora de ningún día un área ni el comedor pasan de su aforo. Los sitios (`application/sitio-aula.ts`
`huecosEnArea`, `asientosEnComedor`): en el suelo del piso, libres, a 1,1 m de los demás y a los que se llega sin
atravesar nada (`sitio-aula.test.ts`, a escala 1 y 1,5). Los grupos y el orden son nuestros (**licencia**); la gente del
glaciar entrena y come en su campamento.

**Los maestros en las construcciones humanas** (D46): comen en el comedor y hacen el yoga, el entreno y la clase en su
área, a talla humana con su hechizo, como en su puesto ([maestros-s3.md](maestros-s3.md)); en las ramas de los cedros
solo duermen y descansan. Fuera de la montaña siguen siendo insectos (D7). No se tocó el hechizo de forma (T54).

**A la carrera** (D47, `domain/carrera.ts`): los integrantes de los santuarios 1 y 3 van a sus puestos y áreas a la
velocidad más alta del juego: el sprint real (6,5 m/s) en la marcha ×9, **58,5 m/s** a pie; 18 m/s nadando y 72 m/s
volando (las personas entre estaciones, los maestros a su tamaño hacia un piso). Corren con la postura de correr. En el 1,
salen de su sitio a los pocos segundos de cambiar su jornada (antes, hasta un minuto real); las alfombras siguen con su
vuelo.

## Entrenadoras

Personas de Cold Sanctuary cuyo oficio encaja (`data/trainers.ts`, de `Professions.cs` y `docs/personajes`), con su aspecto
atestiguado como figuras de cubos sencillas y su nombre encima. Su jornada es la de `WorkRoster` (desde el 2026-11-05):
entrenamiento 8–9 y 14–15, tareas 9–11, 12–14 y 15–16, comida 11–12, libre desde las 16 (`domain/roster.ts`); desde
T53 entrenan en el área que les da la rotación (abajo, «La rotación de las áreas»), y en un bloque de tareas sin turno
van también a ella. Qué puesto cubre cada
una es nuestro (**licencia**); la tabla es el día 0: desde D1 rotan cada día entre las de su base (arriba, «Los puestos
rotan»). De 16 a 18, si les toca, enseñan los elementales sobre el mar ([santuario3-iniciacion.md](santuario3-iniciacion.md)
«La clase de elementales»):

| Persona | Oficio en Cold Sanctuary | 9–11 y 15–16 | 12–14 |
| --- | --- | --- | --- |
| Karen | Asuntos legales y lenguas | 1 Tribunal | — |
| Julian | Dirección de proyectos | — | 1 Tribunal |
| Linduarda | La doctora de la iniciación | 2 Reconocimiento | 4 Hipobárica |
| Lizmibet | Médica | 4 Hipobárica | 2 Reconocimiento |
| Adaguchi | Submarinismo | 7 NBL | 7 NBL |
| Andrea | Entrenador del gimnasio (desde la fase 6) | 3 Natación | 3 Natación |
| Luciana | Piloto (en Cold Sanctuary, el control de misión de la lanzadera; desde la fase 6) | 10 Control de misión | 10 Control de misión |
| Irosene | Letras y textil (fase 6) | 13 Trajes | 13 Trajes |
| Fausto | Mecánico (la consola de la centrífuga) | 5 Centrífuga | 5 Centrífuga |
| David | Informática | 8 Simuladores | 8 Simuladores |
| Adonis | Informática | 9 Robótica | 9 Robótica |
| Ivelyna | Pediatra (médica del campamento del glaciar; T95) | — | 11 Meteoritos |
| Malena | Pediatra (médica de la NBL; pasa a la nave en T95) | 6 Agua de la nave | 6 Agua de la nave |
| Amykhuz | Química (glaciar) | 11 Meteoritos | — |
| Gohageneis | Guardia (glaciar) | 12 Frío | — |
| Nesvitor | Guardia y agricultor (glaciar) | — | 12 Frío |

Adaguchi y Andrea se quedan cada uno en su piscina todo el día (hasta la fase 6 el puesto 3 era de Luciana, que pasó al control de misión, su oficio en Cold Sanctuary): desde que el puesto 3 está en la piscina de supervivencia, ir
de una piscina a otra pasando por la comida no cabe en la hora de comer, y se saltarían la comida.

Entrenando están en el área que les da la rotación (D45); a comer y libres, en el restaurante del campus, cada una en su
asiento del comedor (D46; la gente del glaciar, en su campamento). **Van corriendo** por los caminos a la velocidad más
alta del juego (D47: 58,5 m/s; entre estaciones, volando a 72 m/s) y entran a su sitio por la puerta de la sala, sin
atravesar muebles; salen a tiempo para llegar a su hora al siguiente sitio (miden el camino y salen cuando ya no cabe en
lo que queda: `leaveFor`). El turno del puesto va primero: si ir a
comer o a entrenar y volver no cabe antes de su siguiente turno, se queda en su puesto, y de su puesto sale como mucho un cuarto de hora antes (pregunta 7).
Tras un salto del reloj (dormir, la hora de una prueba) cada una va a donde la pone su día, sin contar dónde estaba: antes,
quien se saltaba la comida (en la nave el restaurante queda a ~600 m, 1,4 h de camino) seguía en su puesto de la tarde
toda la mañana siguiente (Linduarda en la cámara hipobárica; PX-46). Tampoco mide sus caminos desde allí: a medio
camino de la comida, la del puesto de la mañana se quedaba en el de mediodía (Lizmibet en el reconocimiento; PX-46 en
el CI, run 46326076325); tras el salto se miden desde donde la pone su día. El reto lo da quien
está de turno y ya ha llegado («viene de camino: llega en …»). **Sin nadie de turno** (entrenamiento, comida, libre) la iniciación
espera en ese puesto: la tarjeta dice «Sin turno a las 11:18: el siguiente empieza a las 12:00, con …» y que mientras puede comer,
descansar o hacer otras tareas; «Empezar el reto» queda apagado (`nextShift`). La hora se ve arriba; una partida nueva empieza a
las 9:00 y una hora es un minuto real (`BOARD_DAYS_PER_REAL_S`).

## Vuelos entre islas (§3.6)

El engranaje de la ventana de navegación elige el modo (se guarda en el dispositivo):

- **Por reto** (por defecto): en el helipuerto se programa el vuelo en la hoja (`application/flight-program.ts`): los pasos del
  helicóptero (arrancar, despegue vertical y ascenso a la altura de crucero, rumbo, 280 km/h, aproximación y toma) o de la alfombra, y
  por tramo el tiempo (subir + distancia ÷ velocidad + bajar) o la altura de la alfombra. Con el programa bien, vuela solo y a la
  vista; la barra dice adónde, la distancia y el tiempo (§3.9); la cámara gira.
- **Manual**: los mandos reales del helicóptero en el pad compartido (`RcsPad` con `helicopter`): **cíclico** (adelante, atrás,
  izquierda, derecha), **colectivo** (sube, baja) y **pedales** (morro a izquierda o derecha); cada toque, un paso, y el aparato llega
  con retardo (`domain/hand-flight.ts`). La alfombra los imita a su velocidad. Nada atraviesa nada: el rotor se para contra paredes y
  torres; sobre el mar se queda en el estacionario más bajo (no amara); solo se posa despacio (≤ 1,5 m/s). Posada en el helipuerto
  o andén de una isla que admite el aparato, «Dejar los mandos» la baja allí. El disco del rotor es lo alto del S-92 (su último
  metro y pico); bajo él solo va el fuselaje, así que pasa sobre lo bajo de junto a la cubierta (surtidor, máquina de navegación);
  lo alto (manga, focos) queda fuera del alcance del rotor desde todo el círculo de toma de 10 m (`data/layout.test.ts`).

## Escala y muelle

La escala de presentación agranda todas las áreas por igual ([santuario3-escena.md](santuario3-escena.md), «Escala»); el muelle está
en (−230, 210) y cuenta como habitado en la prueba de los 300 m.

## Preguntas abiertas para Berón

1. **Quién cubre cada puesto** es nuestro: Cold Sanctuary da los oficios, no estos turnos. ¿Vale el reparto de la tabla?
2. ~~Andando a escala de tiempo~~ — respondida (salen antes, sin andar más deprisa); desde D47 van corriendo.
3. ~~La Magnate~~ — respondida (sin sustituta: el puesto espera al siguiente turno).
4. **El glaciar** está fuera de las islas, a ~2 km al norte, con todo a escala ×1,5 como las islas. ¿Le vale el sitio, o lo prefiere
   como una isla más del archipiélago?
5. **Parábolas a 600 m** sobre el hielo (las reales a ~6–7,5 km) y la subida de la centrífuga a 1,5 g/s en la escena (la real a
   0,1 g/s, la de la pregunta): el tiempo de los pasos se comprime. ¿Vale así?
6. **Quién cubre los puestos 5–12** también es nuestro (oficios de Cold Sanctuary): ¿vale el reparto?
7. ~~**Andar con el reloj del juego**~~ — respondida por D47 (2026-12-10: «deben correr a sus puestos de trabajo a máxima
   velocidad»): van corriendo a 58,5 m/s, así que del puesto al comedor o a su área tardan segundos. Lo de antes: una hora del juego dura un minuto y se anda a 1,4 m/s, así que una hora son ~84 m. De
   un puesto de la isla de entrenamiento al cruce donde se come hay ~100 m por los caminos (más de una hora del juego) y al
   gimnasio ~200 m (~2,4 horas), más que la comida (1 hora) o el entrenamiento (1 hora). Saliendo antes, sin andar más
   deprisa, quien da un puesto lo dejaría casi todo el turno vacío. Mientras, el turno del puesto va primero: si ir a comer
   o a entrenar y volver no cabe antes de su siguiente turno, se queda en su puesto (así en la isla nadie va al cruce ni al
   gimnasio entre turnos; en el glaciar, con el campamento al lado, sí). ¿Comen y entrenan más cerca (una cantina en cada
   isla), anda el reloj más despacio, o vale así?
