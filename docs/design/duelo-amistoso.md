# El duelo amistoso: superar a las criaturas poderosas jugando con ellas

> Berón, 2026-12-07 16:30: «un ejemplo era sanctuary1, donde se va de jugar con los osos polares de modo que ellos
> aplican toda su fuerza y el jugador con los hechizos logra dominar a los animales resistiendo sus ataques y
> devolviéndoles respuestas amistosas, como jugar con un gatito: se le alienta a cazar la mano, se esquiva o bloquea sus
> ataques y se le devuelven caricias o juegos o bromas, también se reciben voluntariamente algunos ataques para que el
> gatito pueda liberar su deseo de atinar y no se frustre, y se le alaba y engrandece además de ofrecerle premios
> comestibles, pues el objetivo en cierta forma es ayudarle a que se desarrolle… con los insectos gigantes de sanctuary3
> sería igual: en el duelo el jugador debe poder bloquear, esquivar y recibir los ataques/hechizos y responder de forma
> amigable».

![El avispón en su puesto a talla humana; el aviso de su ataque; ella esquiva; vinculado: «Insectos superados 1/17»; el santuario 4 abierto](../screenshots/s3t21-encargados-duelo.jpg)

**Para qué.** Para pasar de un santuario al siguiente hay que superar a sus criaturas más poderosas
([santuario-espacial.md](santuario-espacial.md) §10); superarlas no es vencerlas, es **jugar con ellas hasta que
descarguen su fuerza, satisfechas y vinculadas**. Es un sistema común a todos los santuarios: el 3 lo usa con sus 17
insectos gigantes ([santuario3-puestos.md](santuario3-puestos.md) «Encargados»); el 1, con sus seis poderosos (abajo,
T22). No es el duelo mental del espacio (`mind-duel`, retos de código con un asteroide).

**De Cold Sanctuary** (solo lectura, `docs/sistemas/world-topology-and-planes.md` §4.1 «Combate como juego»): no se
quita vida sino **tensión**; al descargarla la criatura queda serena; con más **excitación** descarga antes pero **pierde
el control de su fuerza** y golpea más fuerte («hay que jugar el ritmo y esquivar, no solo tapear»); el juego se
**desbloquea** con el vínculo (en el santuario 3, superar antes el reto de su puesto); y al terminar se la cuida (los
premios comestibles). El vínculo y la satisfacción vienen de `bond-activity-system.md`.

## El dominio (`src/modules/duelo-amistoso/domain/duelo.ts`)

`DueloAmistoso(criatura, jugador?, seed?)`, puro y determinista: `tick(dt)` corre su reloj (avisa el siguiente ataque y
golpea el que no se respondió), `actuar(accion)` responde, `estado`, `ataque` (el que carga y cuánto le queda),
`resultado`.

| Qué | Cómo |
| --- | --- |
| La criatura (`CriaturaDuelo`) | su **tensión** (1 = corriente; las poderosas, más), su **ritmo** (s de calma entre ataques), su **paciencia** y sus **ataques**: golpes (se bloquean o se esquivan) y hechizos (solo se esquivan), cada uno con su **fuerza**, su **aviso** (s para responder: se le ve cargarlo), su **lado** (izquierda, derecha o de frente) y su gesto |
| Defensa (con un ataque en el aire) | **bloquear** (un golpe; amortigua el 90 %), **esquivar** a la izquierda o a la derecha (hacia el otro lado del que viene; de frente vale cualquiera), **recibir a propósito** (la mitad del daño: atina, baja mucho su frustración y sube el vínculo). Sin respuesta a tiempo golpea **sin control** (×1,3) |
| Cariño (entre ataques) | **caricia** (calma; harta si está muy frustrada), **juego** (moverle la mano para que la cace: la excita y descarga), **broma**, **alabar** (baja la frustración), **premio** comestible (3 por duelo). Repetir la misma seguida vale la mitad cada vez |
| Frustración | sube con cada ataque que no atina (÷ paciencia), baja al atinar, al recibir y con alabanzas, bromas y premios; a 1 **se frustra y se va** |
| Excitación | sube con cada ataque y con el juego: descarga más deprisa, ataca antes (hasta un 40 %) y golpea más fuerte |
| Fin | **vinculada** (gana): tensión 0 con el vínculo en el umbral (0,8); **cansada**: tensión 0 sin vínculo (se interrumpe, se repite); **agotada**: sin energía; **frustrada** |

**Ampliaciones de T22, opcionales** (sin ellas, todo como antes; `duelo.test.ts`): un golpe con `bloqueable: false`
(todo su peso) solo se esquiva o se recibe; `coordinado` lo hacen a la vez todos los libres de un grupo; `gusta` (la
respuesta que más le gusta, ×`REGLAS.gusta` = 1,5) y `premio` (su comida, en palabras); `jugador.reserva` (la energía y
los premios compartidos de un grupo) y `unirse(ataque)`.

Los números son nuestros (licencia de juego, `REGLAS`), para que un duelo dure de medio minuto a dos y haya que mezclar
defensa y cariño. Prueba: `duelo.test.ts` (avisa y golpea sin control; bloquear, esquivar al otro lado, los hechizos no se
bloquean; la frustración y recibir a propósito; las respuestas amistosas y los premios contados; repetir aburre; la
excitación; ganar vinculada; agotada, frustrada y cansada; determinista).

## Grupos (`domain/grupo.ts`, T22)

Berón, 18:02: «no es posible retar a un individuo sino que entra toda la manada en el juego atacando a la vez».
`DueloGrupo(grupo)`: cada miembro es un `DueloAmistoso` (su tensión, su frustración, su vínculo) y todos comparten tu
energía y los premios (3 + uno por miembro). **Ritmos desfasados** (cada uno empieza tras su parte del ritmo);
**coordinación** (un ataque `coordinado` arrastra a los libres: la ola de las orcas, la carrera en tropel de los lobos; una
sola respuesta vale para todos los que llegan con él); la **defensa** va contra lo que llega antes; el **cariño**, a uno u
otro: al elegido (en el santuario 1, el botón «A quién» bajo las barras o la tecla Z, con un aro rosa encima) o, sin elegir, al que más lo necesita (el más
frustrado si pasa de 0,5; si no, el menos vinculado). Gana cuando **todos** están vinculados; si uno se frustra, se va el
juego. La pantalla enseña «vinculados n/m» y a quién va tu cariño. Prueba: `grupo.test.ts`.

## Hechizos (T31)

D10: «los hechizos deben tener efecto». En el duelo el mando tiene el **conmutador del grimorio** (H): abierto, los botones
de la derecha son sus hechizos y cada uno hace lo suyo (`DueloAmistoso.hechizo(efecto, nombre)`, en un grupo
`DueloGrupo.hechizo(efecto, objetivo, nombre)`; la tabla de qué hace cada uno, en [grimorio.md](grimorio.md) §Lo que hace
cada hechizo): **presagio** (los tres siguientes ataques avisan ×1,6), **escudo** (los dos siguientes golpes, al 25 %),
**esquiva** (aparta el ataque que viene, o el siguiente sin respuesta), **calma**, **vínculo**, **descarga** (un juego de
luz que caza) y **aliento**. Se lanzan en cualquier momento, también con un ataque en el aire; los paga la energía mágica
del grimorio y su enfriamiento, no la del duelo; el mismo seguido vale la mitad cada vez: la magia ayuda, pero se gana
jugando. En un grupo, presagio y escudo valen contra todos; esquivar, contra lo que llega antes; calma, vínculo y descarga
van al elegido («A quién») o al que más lo necesita. La pantalla dice «Hechizo «Eco de orca»: ves venir sus ataques…» y una línea
violeta con lo que dura («✦ presagio 3 · escudo 2»). Prueba: `duelo.test.ts` y `grupo.test.ts` («los hechizos…»).

## La pantalla y el mando (`src/ui/duelo-view.ts`)

Arriba, con quién y cuatro barras: **tu energía**, **su tensión**, **frustración** y **vínculo** (con la marca del
umbral), lo último que pasó y los premios. En medio, en rojo, el **aviso**: el ataque, por dónde viene, qué se puede hacer
y una barra con el tiempo que queda. Al acabar, el resultado con «Continuar»; la × deja el duelo. Los botones son los del
**mando** ([reglas.md](reglas.md) §5.1, 44 px; quien abre el duelo lo toma con `GamePad.use`):

| Botón | Acción |
| --- | --- |
| B | Bloquear |
| ◀ / ▶ | Esquivar a la izquierda / a la derecha |
| A | Recibir a propósito |
| Y | Caricia |
| X | Jugar (moverle la mano) |
| ZL | Broma |
| ZR | Alabar |
| «Premio (n)», bajo las barras (tecla G) | Premio |
| «A quién: …», bajo las barras (tecla Z) | A quién va tu cariño (en un grupo, santuario 1) |

**Los controles globales, también en el duelo** (Berón 2026-12-16: «los controles son globales (marchas, mapa, tareas,
grimorio, etc.)… sin excepciones»; la guarda, `src/ui/controles-escenas.test.ts`): la cruceta ↑/↓ acerca y aleja, «+» las
Tareas del santuario y «−» su Mapa (se abren encima del duelo; su «Ir» deja antes el duelo como la ×: `dejarDuelo`),
captura la **Vista** (la cámara del duelo pasa al otro lado de los dos), inicio los Ajustes, el conmutador del grimorio y
**L y R las marchas** del santuario (`gearMoves`, la misma función que en su mando: `cambiaMarcha` del 1, `shiftGear` del
3; en el duelo solo cambian las palabras de L y R, no A, X ni ZR). Por eso Broma y Alabar pasaron de L y R a ZL y ZR, y
Premio y «A quién», que ya no caben en el mando, a dos botones de 44 px bajo las barras de la pantalla del duelo. Mientras
está abierta una ventana, el duelo sigue corriendo.

**Las animaciones** (santuario 3): frente a frente a 2,4 m, la cámara de lado (el mando de la cámara gira alrededor). El
insecto-humano carga cada ataque con su gesto (`coger`, `virabhadrasana-1`, `volar`, `senalar`…) y se lanza hacia ella al
golpear; ella esquiva dando un paso al lado, se protege (`brace`), abre los brazos al recibir, tiende la mano en la caricia
y el premio, levanta los brazos al alabar y se tambalea si la alcanzan.

## Santuario 3: un duelo por insecto (`aerial-sanctuary/data/duelos-insectos.ts`)

Cada uno con dos golpes de lo que su especie hace (la patada de salto de la langosta, los brazos raptores de la mantis,
la bola de élitros de la mariquita…) y su **hechizo propio** (el de [santuario3-puestos.md](santuario3-puestos.md)
«Encargados»), que solo se esquiva. Su fuerza y su tensión crecen con su estatura (de la mosca de la fruta a la mantis);
su ritmo y su paciencia son su estilo. Se le reta en su puesto mientras está de turno («Duelo amistoso» en la tarjeta),
cuando ella ya superó el reto de ese puesto. Vinculado, le enseña su hechizo y cuenta en **«Insectos superados n/17»**
(tarjeta, Misiones, Personajes); con los 17 se abre el santuario 4 (los colosales, el pulpo y la abeja de la celda, no
cuentan). Se guarda en la partida (`insectos` del estado del 3, `saves/domain/aerial-state.ts`), y la pantalla de inicio
lo dice en la tarjeta del 4 (`levelChoices(…, opened)`).

## Santuario 1: sus seis poderosos (T22; `sanctuary-one/data/poderosos.ts`, `application/poderosos.ts`, `src/s1-poderosos.ts`)

Berón 17:53, 18:02 y 18:31. Cold Sanctuary (`docs/sistemas/progresion-santuarios.md`
§5, solo lectura): «un humano sale de su santuario solo cuando su poder supera al animal más poderoso de ese santuario».
**El poder de un reto** es el del individuo (Cold Sanctuary s1n1: ballena 2,37, orca 2,24, morsa 2,13, oso 1,93; el
lobo no está: se infiere con la misma fórmula, `Predation.Power`, y nuestros rasgos llevados a esa escala por la razón
media de los otros cuatro: 1,48) con sus aliados como `EffectivePower` (cada uno suma su poder × `packFactor`: orca y lobo
0,8). Con los números, de menos a más, **el orden en que se les supera**:

| | Reto | Poder | Dónde | Ataques (fuente) | Le gusta | Premio |
|---|---|---|---|---|---|---|
| 1 | Lobo solitario (uno que dejó su manada, su propio nido) | 1,48 | tundra | mordiscos de juego, se abalanza con todo su peso (Bekoff 1995, Mech 1995) | jugar (la reverencia de juego) | carne de liebre o de buey |
| 2 | Oso polar | 1,93 | hielo | zarpazos, se alza y empuja, embestida (Latour 1981) | jugar a luchar (Latour 1981) | grasa de foca o pescado |
| 3 | Morsa | 2,13 | costa (a pie o nadando) | colmillazos, todo su peso encima (Miller 1975, Fay 1982) | caricias (descansan piel con piel) | almejas |
| 4 | Ballena jorobada, solitaria («se pelean entre sí pero no atacan en grupo») | 2,37 | agua, nadando | aletazos pectorales, golpe de cola, el salto: su fuerza enorme (Whitehead 1985) | que le alabes (licencia: su canto) | kril |
| 5 | Manada de lobos árticos (6, Mech & Boitani 2003) | 7,4 | tundra | lo del lobo y la carrera en tropel, todos a la vez | jugar | carne |
| 6 | Manada de orcas (5; Pitman & Durban 2012: hasta 7 en la ola) | 9,41 | agua, nadando | golpes de cola, embestida, la ola, todas a la vez | un premio (comparten el salmón, Wright et al. 2016) | peces |

**Se desbloquea** (Cold Sanctuary, world-topology-and-planes.md §4.1): cada uno acepta cuando ya superaste al anterior; en
su medio; y solo **relajado** (descansando o en sus hábitos tranquilos del etograma) o con **vínculo** ≥ 0,6. Cazando,
devorando, huyendo o rivalizando, un salvaje sigue su naturaleza (no juega, ni con vínculo). El vínculo sube
**cuidándole** con su premio fuera del duelo (+0,32, botón naranja «Cuidar al oso polar: darle…») y con los duelos
(vinculado, 1; cansado, +0,2; frustrado, −0,15). Cerca de uno (adulto o joven, no crías), el botón naranja dice qué hará:
el duelo o cuidarle antes que los retos del animal; si no, por qué (antes otro, el agua, salvaje). En grupo juegan los
de su familia que están cerca; cada uno con el 65 % de la tensión del individuo, el 40 % de su fuerza y `n / 1,8` veces
más despacio (`dueloDe`), y los lados al revés uno de cada dos.

**Al vincularlo** te enseña su hechizo (el grimorio, [grimorio.md](grimorio.md): Rastro, Olfato del oso, Bigotes de
morsa, Canto lejano, Aullido de la manada, Eco de orca) y cuenta en **«Poderosos superados n/6»** (Misiones: su título y
los seis al final de la lista con «Ir» junto a cada uno). **Superar a la manada de orcas** (la más poderosa, la última)
abre el santuario 2 (el Marino, se está construyendo): `terrestreOpens`, `openedText(2)` en la pantalla de inicio. Se guarda
en la partida del 1 (`poderosos`, `vinculos`, `grimorio`; las partidas antiguas siguen valiendo) y no se ofrece durante
la iniciación.

**Las manadas, de tamaño real** (Berón 18:31): el ajuste «Animales por persona» pasa de 4 a **5** por defecto (la
manada de lobos de 6; las ballenas, 3 por familia) y las orcas guardan su grupo mínimo de 5 (`fauna/domain/population.ts`;
Cold Sanctuary, con 0,1 orcas por persona, daba 2). Una partida con el ajuste guardado lo conserva. Medido con
Playwright (iPhone 13, SwiftShader, dos tandas alternas, media): 137 → 171 animales; llamadas iguales (233 al empezar,
364 el mapa alto, 211 los lobos, 230 el mar); triángulos +1–2 % (169 728 → 173 532 al empezar); fps dentro del ruido
(al empezar 10,5 → 9,9; mapa alto 3,6 → 3,5; lobos 10,4 → 10,5; mar 6,3 → 5,8); la fauna (`Wildlife.step`) 0,95 → 1,4 ms
al empezar y 1,9 → 2,7 ms con el mapa alto (más agentes en su ronda).

![El oso polar: cuidarle, el duelo (se alza, la embestida), vinculado: «Olfato del oso», 2/6](../screenshots/s1t22-oso-polar.jpg)
![La manada de orcas en el agua: Misiones con «Poderosos superados», las cuatro en arco con el aro de tu cariño, la ola, vinculadas: 6/6 y el santuario 2](../screenshots/s1t22-manada-orcas.jpg)

Prueba: `sanctuary-one/application/poderosos.test.ts` (los seis y su orden por poder, sus ataques, premios y gustos con
fuente, el medio, el orden, la dinámica desbloqueable, el cuidado, «n/6», el lobo solitario aparte y las manadas en el
santuario, cada duelo se gana jugando bien y no tapeando).

### En el agua (T34; `duelo-amistoso/domain/encuadre.ts`)

D10, Berón: «Domenica debe verse en los duelos en el agua». **Por qué no se veía** (capturas, iPhone 13): nadando, ella
tiene solo la cabeza fuera (los pies 1,45 m bajo la superficie, `SWIM_DEPTH_M`); ellos flotaban con dos tercios fuera; y
la cámara era la del hielo, de lado y tan lejos como pedía el largo del animal (21 m con la ballena, 30 con las orcas),
**sobre el agua**: ella quedaba en un punto morado bajo la superficie, y el duelo no ponía la vista submarina. Ahora:

- **Ellos nadan como ella**: el lomo y la aleta apenas fuera (`enElAgua`: un 15 % de su alto, licencia).
- **La cámara, bajo la superficie** (nunca la cruza, ni el fondo), **detrás de su hombro** (`YAW_AGUA`, 0,45 rad a un
  lado para que ella no tape la cara del animal) **y algo por debajo de su pecho**: ella a contraluz de la superficie
  clara, con la vista submarina del mar (`waterView` en `sanctuary-one.ts`).
- **A su escala**: ella ocupa del 16 al 19 % del alto de la pantalla (`MIN_ELLA`, `MAX_ELLA`); la cámara se aleja lo que
  pidan ellos a lo ancho dentro de eso; lo que no quepa de una manada, se ve girando la cámara.
- **Entre el panel y el aviso**: su centro va al 0,35 de la pantalla (`ELLA_EN_PANTALLA`), sobre el aviso del ataque (al
  42 % del alto), que si no le tapaba el cuerpo justo al esquivar.
- **Gire como gire el mando**: ella sigue en la pantalla (el punto de mira no se va de lado más de un 40 % del medio
  ancho) y la cámara no se mete dentro de ninguno (se acerca a ella hasta salir: las aletas de la ballena abren 10 m).
- **El embiste se para antes de ella**: el hocico de la ballena (un cuarto de su largo) le entraba 2 m y la tapaba;
  ahora llega a 0,3 m (en el hielo, igual que antes).
- **Ella flota** entre respuesta y respuesta (`swim` quieta: brazos que reman y patada de batidora), 1,4 s tras cada
  gesto.

![Antes: la ballena y las orcas desde 20–30 m sobre el agua, ella un punto; después: bajo el agua, ella entera ante la ballena y esquivando a las orcas](../screenshots/s1t34-duelo-agua.jpg)

Prueba: `encuadre.test.ts` (ellos con el lomo fuera; la cámara bajo la superficie y sobre el fondo; ella ≥ 15 % del alto
con la ballena y las orcas; entera entre el panel y el aviso, a contraluz; detrás de su hombro; gire como gire, en
pantalla y fuera de ellos; de la manada, al menos tres; la morsa cerca, sin que ella crezca bajo el panel). En vivo
(Playwright, iPhone 13): la ballena, la morsa nadando y las orcas, en calma, con el ataque en el aire, esquivando y con
la cámara girada; el oso en el hielo, como antes.

## Toda la fauna (Berón 2027-01-02; reglas.md §6.7)

- **Dónde:** el polo del dragón y el Terreno Polar, la sabana, la selva (con la anaconda del lago), earth medio, las nubes, el oasis, la nave, el fondo de la fosa (a nado) y la isla. En el reino, sus 17 insectos siguen en sus puestos.
- **Quién es cada uno** (`application/fauna.ts`, `data/fauna.ts`): los golpes salen de los gestos de su figura (`fauna/data/morfologia`) y lo que le gusta, de su plan de cuerpo; `PROPIO` da los suyos a quien los merece y `EN_MANADA` dice quién juega en grupo. Una especie nueva entra sola.
- **A quién ofrece el botón** (`aQuienReta`): al adulto más cercano, más lejos cuanto más huye y mayor es. Los del agua piden estar nadando y los de tierra, estar en la orilla; volando sobre uno de tierra, ella baja a su lado. Los de menos de 45 cm se ven agrandados mientras juegan.
- **El escenario** (`src/duelos-fauna.ts`, `src/duelo-escena.ts`, común con los seis poderosos del 1): los demás animales se quedan quietos, la cámara elige un lado sin nada en medio y el animal vuelve a su vida al acabar.
- **Un escenario nuevo** hecho con `EscenaPropia` no compila sin su `retar`; su fila va en `RETAR_EN`.
- **Por hacer:** el vínculo dura mientras no se salga del escenario (docs/pendientes.md).

## Fuera del duelo: el vínculo calma a los salvajes (K4)

El vínculo que da este juego (cuidarle +0,32, vinculada 1) vale también fuera: un animal salvaje de esa especie que
atacaría a Doménica (la osa con oseznos, el oso hambriento, la morsa, los lobos de la guarida, la ballena con su cría)
avisa más cerca y golpea más suave con menos de 0,6, **no ataca desde 0,6** (`VINCULO_PAZ` = `VINCULO_JUEGO`), **juega**
a su lado desde 0,6 y **le da cariño** desde 0,9. El aviso de la esquina lo dice: «con vínculo no te atacaría: cuídale
o el duelo amistoso». Detalle: [fauna.md](fauna.md) §Ataques a personas y el vínculo.

## Pendiente

- Santuario 1: el oso y la morsa con su familia cerca (madres con crías) no la defienden aún; los hechizos de los
  poderosos ya hacen lo suyo (T31). En el duelo en el hielo el aviso del ataque también le puede tapar el cuerpo (la
  cámara del hielo no se tocó en T34).
- Con el grimorio abierto en el duelo, las defensas (B, ◀ ▶, A) quedan bajo los hechizos: hay que volver a «Mando» para
  bloquear o esquivar a mano.
- Golpes con «lado arriba» (agacharse) y combos; la energía de partida desde la Forma de la tripulación.
