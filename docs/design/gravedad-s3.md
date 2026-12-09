# Santuario 3: el control gravitatorio (vuelo y caminar por paredes)

> «En sanctuary3 los humanos pueden volar, podrías crear el sistema de vuelo? […] dentro de la pirámide se supone que al
> poder volar los humanos sería posible crear las construcciones en las paredes, podríamos probar con el piso gigante de
> residencia, así ese edificio podría llegar al techo y podríamos probar de ocupar las camas para dormir, además de volar
> los humanos tienen una habilidad que da la impresión de que juegan con la gravedad por eso pueden caminar sobre las
> paredes y así podrán usar la residencia, quizás la misma habilidad de volar podría ser un subproducto de su control
> gravitatorio» (Berón, 2026-11-28)

Todo esto es **ficción** (la habilidad de los humanos del santuario 3). Es una sola habilidad, el **control
gravitatorio**, y volar es un subproducto de ella.

**Volar es un hechizo (T45, D35, 2026-12-09)**: «Volar es un hechizo: ahora mismo parece un mando específico del
santuario 3 y no es así, se debe lanzar desde el grimorio». Ya no hay ZR «Gravedad»: el control se enciende con el
hechizo **«Volar»** del grimorio ([grimorio.md](grimorio.md) §Volar; `magia/domain/vuelo.ts`): lanzarlo lo enciende y
despega; mientras está encendido, A vuelve a despegar y anda por paredes y techos como antes; **lanzarlo otra vez
aterriza** (en el aire o en una pared, baja recto hasta posarse y allí se apaga; posada, lo apaga). Despegar cuesta 0,15
de energía mágica; aterrizar no cuesta nada. En el 3 lo enseña la recepción al llegar (con la talla); en el santuario 1
se vuela igual con el grimorio magnate (el mismo `GravityControl` sobre su mundo, sin techo); en el espacio, en 0 g, no
hace falta. Las alfombras siguen siendo transporte, no hechizo. Abajo, donde dice «ZR», léase «el hechizo Volar».

Código: `src/modules/aerial-sanctuary/domain/gravity-control.ts` (reglas puras, con pruebas en
`gravity-control.test.ts`), `application/free-walk.ts` (`fallFrom`: soltarse en el aire), la escena en
`src/aerial-sanctuary.ts` (`grav`, `frameGrav`, `frameCamera`, `setGravity`, `refreshPad`). La residencia: el piso de
los castillos (`data/campus.ts` `CAMPUS_IN_S1`, `data/pisos-pared.ts` `WALL_CROWNS`).

## Qué hace

| Estado | Cómo se entra | Qué hace el joystick y el mando |
| --- | --- | --- |
| **Apagado** (gravedad real) | Sin lanzar «Volar» | Andar, correr, saltar, trepar y nadar como siempre (`free-walk.ts`). Si se apaga en una pared o en el aire, **cae** al suelo o al agua de debajo |
| **Suelo** (encendido, sobre un suelo o en el agua) | El hechizo «Volar» del grimorio (T45: despega al lanzarlo; posada, sigue encendido) | Igual que apagado, pero **A dice «Volar»** y despega; andando contra algo más alto que un escalón, **sube a su cara**. **Desde el agua** (nadando o buceando, Berón 2026-12-07: «no se puede pasar a volar desde el nado») A despega igual: sube en vertical hasta tener los pies sobre la superficie y el agua no la vuelve a coger mientras sale (`takeOff`, `emergeTo`) |
| **Pared** (en una pared, un techo, la cara de un mueble) | Andar contra ella, o volar hasta ella | Su **abajo es la normal de esa superficie**: cuerpo, cámara y joystick giran con ella (transición suave, ~0,3 s). Anda por ella a su paso, sube y baja escalones de 0,6 m, pasa a lo que se cruza (pared → techo) y rodea los cantos de una caja; A la suelta (vuela) |
| **Vuelo** | A desde el suelo o la pared; salir por el borde de una superficie | El joystick la lleva en horizontal hacia donde mira; **A (mantener) sube, X (mantener) baja**; **B «Acelerar»** (interruptor, como Correr en el suelo) multiplica la marcha por ~2,2; **L y R bajan y suben la marcha** (x1, x3, x6, x9; antes ◀ ▶). Se posa en la primera superficie que toca: en un suelo vuelve a andar; en una pared o un techo, a «Pared»; en el agua, nada |

Velocidades (ficción, razonables): en marcha x1, 8 m/s en horizontal (un ciclista rápido), 5 m/s subiendo o bajando (un
ascensor rápido), aceleración 3 m/s² (≈ 0,3 g; un ascensor arranca a 1–1,5). En la pared anda a su paso de siempre
(1,4 m/s). `GRAVITY_CONTROL` en el dominio.

**Acelerar** (B, Berón 2026-12-07: «le falta su versión de correr… ¿o lo llamamos acelerar?»): el mismo interruptor que
Correr, con nombre propio al nadar y al volar (en natación se dice esprintar; «Acelerar» vale para los dos). Nadando es
el **crol rápido**: 0,9 → 2,0 m/s (real: ~2 min por 100 m de un nadador medio; el récord de 100 m libres es 51,68 s en
mujeres, 1,93 m/s, y 46,40 s en hombres, 2,16 m/s). El factor (2,0 / 0,9 ≈ 2,2, `ACCELERATE_X` en
`sanctuary-one/domain/effort.ts`) multiplica también el vuelo de la marcha en que va (x1: 8 → ~18 m/s; ficción) y su
aceleración; en el agua no hay marchas. Al pasar del suelo al agua o al aire el botón cambia de nombre y sigue encendido
o apagado como estaba. Por eso **bajar** pasó de B a **X** (mantener; en el suelo X sigue siendo Trepar): A «Subir» y X
«Bajar» quedan juntos en el anillo del joystick «Mirar».

### Marchas (x1, x3, x6, x9)

> «al volar existen velocidades… podría mostrar el valor de la marcha (x1, x3, x6, x9)… o sería mejor utilizar las
> flechas horizontales? … la velocidad se podría mostrar sobre el joystick» (Berón, 2026-11-28)

- **En los botones de la derecha** (Berón, 2026-12-07 17:53: «debería poder cambiar marchas mientras me muevo»): desde
  T23 las marchas van en **L «Marcha −» y R «Marcha +»**, en el anillo de fuera de «Mirar» (antes ◀ ▶ de la cruceta,
  junto a «Moverse»): el pulgar derecho cambia de marcha mientras el izquierdo la mueve ([ux-acciones.md](ux-acciones.md)).
- **Mientras vuela**, L y R del mando compartido (`ui/game-pad.ts`; teclas `[` y `]`) bajan y suben la marcha
  (`FLY_GEARS`, `GravityControl.shiftGear`): se para en x1 y en x9, no da la vuelta. La marcha se ve **sobre el joystick
  «Moverse»** (`VirtualStick.tag`, arriba dentro de su aro, letra pequeña sin fondo, como el HUD de esquina) y en la
  línea de lugar («Volando x3»). Al posarse o apagar el control las flechas quedan libres y la etiqueta desaparece; la
  marcha **se recuerda** para el siguiente vuelo (en la sesión; no se guarda en la partida).
- **También al correr** (Berón, ronda 5: «las velocidades también se deben agregar a correr»): con **B «Correr»**
  encendido en el suelo, ◀ ▶ cambian la marcha de carrera y «x3» sale sobre el joystick; al apagar Correr las flechas
  quedan libres. Una sola escalera para los dos (`domain/gears.ts`: `GEARS`, `gearShift`; `FLY_GEARS` es la misma) y un
  solo cableado del mando (`ui/gear-pad.ts`: `gearMoves`, `showGears`), en los santuarios 1 y 3. La carrera guarda su
  propia marcha (`FreeWalk.gear`): x1 = el esprint real de 6,5 m/s (`domain/effort.ts`), x3 = 19,5, x6 = 39 y x9 =
  58,5 m/s (ficción). Los saltos siguen en x1. El microcosmos (Academia) aún no las tiene.
- **Nadando y buceando** (Berón, 2026-12-07 18:02: «en sanctuary1 no veo las marchas de nado»): en el agua L y R
  siempre son las marchas, con su propia escalera (`FreeWalk.swimGear`, `shiftSwimGear`), en los santuarios 1 y 3. Cada
  marcha multiplica el nado (y el crol rápido con B «Acelerar», ×2,2): en el santuario 3 x1 = 0,9 m/s nadando y 2,0 m/s
  con el crol (real, `domain/effort.ts`: `SWIM_EASY_MS`, `SWIM_SPRINT_MS`), x3 = 2,7 / 6,0, x6 = 5,4 / 12 y x9 = 8,1 /
  18 m/s (ficción); en el santuario 1, su nado propio de 2,2 m/s × la marcha (x9: 19,8 m/s; 44 con Acelerar). Igual
  en la superficie que buceando (el joystick y la mirada la llevan arriba o abajo). Dice «Marcha x3: 2,7 m/s nadando».
- Mientras se mantienen pulsados, **A «Subir» y X «Bajar»** (y todo botón de mantener del mando) toman el estilo activo
  naranja del mando compartido (`ui/action-pad.ts`, clase `held`).
- Cada marcha multiplica la velocidad horizontal y vertical **y la aceleración** (todas tardan ~2,7 s a su máximo): x9 =
  72 m/s en horizontal (un tren de alta velocidad lento) y 45 m/s en vertical.
- **Frenada** (soltar el joystick, girar, bajar de marcha): `max(brakeMs2 × marcha, velocidad / brakeS)` con 8 m/s² y
  0,4 s: de x9 a parada en ~0,8 s (~25 m); de x9 a x1 en ~0,9 s. Así x9 se controla dentro de la nave.
- **Sin atravesar paredes**: cada cuadro de vuelo se corta en subpasos de ≤ 2 m (`subStepM`) y cada uno pide el mundo
  del `WalkIndex` de donde está entonces (sus celdas de 32 m y su franja de alturas): a 72 m/s con un cuadro de 0,25 s
  (18 m) no se salta la pared (prueba «en x9, con cuadros largos…»).

### Animación del vuelo

> «volar debe tener animación… de momento la de nado» (Berón, 2026-11-28)

`CubeFigure.fly` (`adapters/three/interior/figure.ts`, la usa `poseOnFoot` de `walk-look.ts`, código compartido): parte
del **nado** del cuerpo de cubos. Avanzando, el crol con el cuerpo **tendido en la dirección del vuelo** (inclinado
según suba o baje: de pie subiendo en vertical, cabeza abajo bajando) a la altura de su centro; en **x6 y x9**, pose de
superhéroe: los dos brazos adelante, piernas juntas y solo un batido lento. Quieta (< 0,8 m/s), **flota** como al
mantenerse en el agua.

![Volando en x6](../screenshots/s3g-vuelo-x6-movil.png) ![Quieta en el aire, x9](../screenshots/s3g-vuelo-quieta-movil.png)

## Cómo funciona (para no perderlo al cambiar cosas)

- **El mismo mundo de caminar**: las colisiones usan el `WalkIndex` de siempre (`worldAt`). Cada sólido es una caja con
  seis caras que se pueden pisar; cada suelo, una losa fina (se puede andar por debajo); el terreno de la montaña
  (`grounds`) y **el techo de la nave** (`ceilingAt`, un campo de alturas que se pisa por debajo) son campos de alturas.
  Si el techo cambia de forma (la cima en punta), el control lo sigue: su normal se calcula del campo.
- **Su marco** (`q`, un cuaternión): el yaw y el pitch de la cámara son suyos, dentro de ese marco. Al pasar de una
  superficie a otra el marco gira **el camino más corto** (así, mirando a la pared al subirse, se mira hacia arriba por
  ella). La escena dibuja el marco con una transición suave (`shownQ`, slerp) y, al volver a andar, devuelve el yaw del
  mundo (`handBack`) sin salto de cámara.
- **En un suelo de verdad** (un suelo del mundo de caminar, el terreno andable) siempre manda `free-walk.ts`: el control
  solo lleva las otras caras y el aire. Encima de un sólido que no es suelo (una litera, el canto de una habitación) el
  control la sigue sosteniendo; si se apaga ahí, esa cara pasa a ser un suelo (`standingFloor`, como al trepar).
- **Un viaje la suelta**: una ruta, un ascensor, una alfombra o un vuelo la devuelven a andar antes de moverla; si algo
  la mueve lejos (teletransporte, compuerta, partida) también.
- **Las máquinas de una pared** (`MachineDef.up`) se alcanzan en 3D; su asiento (`seat.up`) se dibuja en el marco de la
  pared (dormir tumbada en la litera de la pared).
- Idea tomada de Cold Sanctuary, `Assets/Scripts/Avatar/SurfaceWalker.cs` (docs/sistemas/magic-plane-and-meditation.md
  §4: «gravedad relativa a la normal de la superficie: suelo, pared y techo son el mismo código», con su sonda delante
  para pasar a la pared y su modo de vuelo con subir y bajar).

## La residencia (retirada del muro norte, 2026-11-28)

La residencia fue un piso gigante en el muro norte (regla E17), del andén al techo. Berón (2026-11-28): «la residencia
anclada en la pared se puede quitar porque ahora tenemos el piso de los castillos de dormir naciendo de la pared». Hoy
se duerme en el **piso de los castillos** (la cima de Ciencias del santuario 1 entera, nacida del muro oeste a 30 m,
[montana-hueca.md](montana-hueca.md)): «Tu cama» en un aposento libre → «Dormir 8 horas» (+8 h), y «Preparar el
descanso» (el reto de la rutina de sueño) en otro aposento (`CAMPUS_IN_S1.residencia`). Se llega con su alfombra
(«Copa» de Ciencias, entre edificios), andando, o volando con el control gravitatorio. El control sigue sirviendo para
andar por cualquier muro y techo.


## Revisado en vivo (iPhone 13, 2026-11-28)

Desde la estación del pie: ZR enciende el control (A pasa a «Volar»), A despega, A mantenido sube, adelante hasta el
muro (se posa: su arriba es la normal del muro), anda por el muro por el pasillo, baja bajo su habitación, entra por su
lado abierto, Y «Tu cama» → «Dormir 8 horas» (de las 9:51 a las 18:03) y, apagando ZR en la pared, cae al lago al pie
del muro. Sin errores.

Marchas y animación (iPhone 13, 2026-11-28): desde la estación del pie, ZR, A, A mantenido sube a 10 m; ◀ ▶ aparecen
como «Marcha − / +» y «x1» sobre el joystick; adelante en x1 a 7 m/s nadando en el aire, `]` `]` a x6 (43 m/s, brazos
adelante), `]` a x9 (64 m/s a 1,5 s), al soltar frena a 17 m/s en 0,4 s y para; en x9 hacia el muro norte se posa en él
sin atravesarlo. Sin errores.

## Pendiente

- Las entrenadoras y los demás humanos todavía no usan el control (no duermen en la residencia: su jornada no tiene
  noche, `domain/roster.ts`). Siguiente paso: una parte «noche» en su jornada que las lleve volando a una habitación.
- Sin recorrido PX propio todavía; PX-49 mira la residencia (el piso de los castillos).
- Al pie de los muros hay agua (el andén se retiró): al bajar andando por un muro hasta abajo se cae al lago y se nada.
- Los pisos del santuario 1 y el piso especial del entrenamiento también nacen de los muros (horizontales, [montana-hueca.md](montana-hueca.md)): se llega a ellos con la alfombra de su edificio o volando con el control.

