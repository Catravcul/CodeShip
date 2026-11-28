# Santuario 3: el control gravitatorio (vuelo y caminar por paredes)

> «En sanctuary3 los humanos pueden volar, podrías crear el sistema de vuelo? […] dentro de la pirámide se supone que al
> poder volar los humanos sería posible crear las construcciones en las paredes, podríamos probar con el piso gigante de
> residencia, así ese edificio podría llegar al techo y podríamos probar de ocupar las camas para dormir, además de volar
> los humanos tienen una habilidad que da la impresión de que juegan con la gravedad por eso pueden caminar sobre las
> paredes y así podrán usar la residencia, quizás la misma habilidad de volar podría ser un subproducto de su control
> gravitatorio» (Berón, 2026-11-28)

Todo esto es **ficción** (la habilidad de los humanos del santuario 3). Es una sola habilidad, el **control
gravitatorio**, y volar es un subproducto de ella.

Código: `src/modules/aerial-sanctuary/domain/gravity-control.ts` (reglas puras, con pruebas en
`gravity-control.test.ts`), `application/free-walk.ts` (`fallFrom`: soltarse en el aire), la escena en
`src/aerial-sanctuary.ts` (`grav`, `frameGrav`, `frameCamera`, `setGravity`, `refreshPad`). La residencia:
`data/residencia-pared.ts` (con `residencia-pared.test.ts`), `data/montana.ts` (`buildHollow`) y su dibujo,
`adapters/three/s3-residencia.ts` (las habitaciones las dibuja el código del santuario 1, `s1-models.ts`
`modelInstances`).

## Qué hace

| Estado | Cómo se entra | Qué hace el joystick y el mando |
| --- | --- | --- |
| **Apagado** (gravedad real) | ZR apagado | Andar, correr, saltar, trepar y nadar como siempre (`free-walk.ts`). Si se apaga en una pared o en el aire, **cae** al suelo o al agua de debajo |
| **Suelo** (encendido, sobre un suelo) | ZR «Gravedad» (tecla G) | Igual que apagado, pero **A dice «Volar»** y despega; andando contra algo más alto que un escalón, **sube a su cara** |
| **Pared** (en una pared, un techo, la cara de un mueble) | Andar contra ella, o volar hasta ella | Su **abajo es la normal de esa superficie**: cuerpo, cámara y joystick giran con ella (transición suave, ~0,3 s). Anda por ella a su paso, sube y baja escalones de 0,6 m, pasa a lo que se cruza (pared → techo) y rodea los cantos de una caja; A la suelta (vuela) |
| **Vuelo** | A desde el suelo o la pared; salir por el borde de una superficie | El joystick la lleva en horizontal hacia donde mira; **A (mantener) sube, B (mantener) baja**; **◀ ▶ bajan y suben la marcha** (x1, x3, x6, x9). Se posa en la primera superficie que toca: en un suelo vuelve a andar; en una pared o un techo, a «Pared»; en el agua, nada |

Velocidades (ficción, razonables): en marcha x1, 8 m/s en horizontal (un ciclista rápido), 5 m/s subiendo o bajando (un
ascensor rápido), aceleración 3 m/s² (≈ 0,3 g; un ascensor arranca a 1–1,5). En la pared anda a su paso de siempre
(1,4 m/s). `GRAVITY_CONTROL` en el dominio.

### Marchas (x1, x3, x6, x9)

> «al volar existen velocidades… podría mostrar el valor de la marcha (x1, x3, x6, x9)… o sería mejor utilizar las
> flechas horizontales? … la velocidad se podría mostrar sobre el joystick» (Berón, 2026-11-28)

- **Mientras vuela**, las flechas ◀ ▶ del mando compartido (`ui/game-pad.ts`; teclas `[` y `]`) bajan y suben la marcha
  (`FLY_GEARS`, `GravityControl.shiftGear`): se para en x1 y en x9, no da la vuelta. La marcha se ve **sobre el joystick
  «Moverse»** (`VirtualStick.tag`, arriba dentro de su aro, letra pequeña sin fondo, como el HUD de esquina) y en la
  línea de lugar («Volando x3»). Al posarse o apagar el control las flechas quedan libres y la etiqueta desaparece; la
  marcha **se recuerda** para el siguiente vuelo (en la sesión; no se guarda en la partida).
- **También al correr** (Berón, ronda 5: «las velocidades también se deben agregar a correr»): con **B «Correr»**
  encendido en el suelo, ◀ ▶ cambian la marcha de carrera y «x3» sale sobre el joystick; al apagar Correr las flechas
  quedan libres. Una sola escalera para los dos (`domain/gears.ts`: `GEARS`, `gearShift`; `FLY_GEARS` es la misma) y un
  solo cableado del mando (`ui/gear-pad.ts`: `gearMoves`, `showGears`), en los santuarios 1 y 3. La carrera guarda su
  propia marcha (`FreeWalk.gear`): x1 = el esprint real de 6,5 m/s (`domain/effort.ts`), x3 = 19,5, x6 = 39 y x9 =
  58,5 m/s (ficción). El agua y los saltos siguen en x1. El microcosmos (Academia) aún no las tiene.
- Mientras se mantienen pulsados, **A «Subir» y B «Bajar»** (y todo botón de mantener del mando) toman el estilo activo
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

## La residencia en el muro norte (regla E17)

Un **piso gigante** sobre el muro norte de la nave, del suelo de la orilla al techo, centrado en el muro: un tablero de
madera y, en 4 columnas con pasillos de 3 m y filas cada 9,5 m hasta el techo, las **habitaciones de la residencia del
santuario 1 tal cual** (`res-habitacion-*`: 9 × 7 m, litera de 8, mesilla, armario y esterilla; Cold Sanctuary
`ResidentialBuilder` Cabin), giradas un cuarto de vuelta para que su suelo sea el muro. Los residentes del santuario 1
tienen sus habitaciones; la suya es una libre de la 4.ª fila (~35 m de alto), con su cartel «Tu habitación».

- **Llegar**: la estación de alfombras de su pie («Residencia (pie)», entre edificios: cualquier alfombra de la nave
  llega) y, desde ahí, **volando** o **andando por el muro**. No hay caminos del grafo por el muro: «Ir» no sube.
- **Entrar en la habitación**: por su lado abierto, el de abajo (la cabecera de la litera cierra el de arriba) o por el
  pasillo de su derecha.
- **Dormir**: «Tu cama» (botón naranja Y) → «Dormir 8 horas»: se tumba en la litera de la pared y el reloj avanza 8 h
  (el servicio de siempre). «Preparar el descanso» (el reto de la rutina de sueño) está en la habitación de al lado.
- El servicio dejó la cima de Ciencias (`CAMPUS_IN_S1` ya no lleva la residencia).

![Al pie de la residencia](../screenshots/s3g-pie-residencia-movil.png) ![Posada en el muro](../screenshots/s3g-posada-pared-movil.png)
![Junto a su litera, en la pared](../screenshots/s3g-pared-residencia-movil.png) ![Durmiendo en la litera de la pared](../screenshots/s3g-durmiendo-movil.png)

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
- Sin recorrido PX propio todavía; PX-49 mira la residencia desde su pie.
- El andén acaba a 1 m del muro (agua del lago): al bajar andando por el muro hasta abajo se cae al agua y se nada al andén.
- Los pisos del santuario 1 y el piso especial del entrenamiento también nacen de los muros (horizontales, [montana-hueca.md](montana-hueca.md)): se llega a ellos con la alfombra de su edificio o volando con el control.

