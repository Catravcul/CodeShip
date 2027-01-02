# Santuario 3: volar (antes, el control gravitatorio)

> «vamos a quitar el cambio de gravedad, nos quedamos con un volar más normal y fácil de usar» (Berón, 2026-12-10, D40)

Todo esto es **ficción** (los humanos del santuario 3 vuelan). Desde T48 (D40) **volar es un vuelo sencillo**, sin cambio
de gravedad: el hechizo «Volar» del grimorio despega; en el aire el joystick «Moverse» la lleva, **A mantenido sube, X
mantenido baja**. Desde T54 (D49) es un **hechizo de estado**: sigue activo hasta que se pulsa otra vez en el grimorio;
tocar el suelo no la posa (vuela a ras) y bajo el agua sigue volando; se deja de volar cancelándolo (T56, D51: sin ZR «Al suelo»). Todo el detalle (mando, despegue, posarse, por qué A/X): [grimorio.md](grimorio.md) §Volar. Código: `aerial-sanctuary/domain/vuelo-libre.ts`
(`VueloLibre`, `VUELO`, `FLY_GEARS`; pruebas en `vuelo-libre.test.ts`), `magia/domain/vuelo.ts` (`alLanzarVolar`,
`alPulsarVolar`, `MANDO_VUELO`, `MANDO_POSADA`), y en las escenas `vuelo`, `frameFly`, `endFlight`, `refreshPad` (3) / `refreshFlyPad` (1). Igual en los
santuarios 1 y 3.

**El mar de nubes no sostiene (D62, T62, 2026-12-11)**: en el 3, sobre las nubes, si ella toca el mar (bajando de una
isla o posándose volando sobre él), «Volar» se lanza solo y la saca (`aerial-sanctuary.ts` `frameFree`). Las nubes de los
pisos sí la sostienen: se anda por su cima y su borde la para como el de una isla (10 m, `dropLimit`). Detalle:
[nubes.md](nubes.md) «El 3 sobre las nubes».

**Entre reino e isla, volando (D156, T118, 2026-12-14)**: en el reino nada quita el vuelo ni el mando al bajar; bajo todo
piso del reino (su suelo más bajo, sin las columnas, menos 30 m) la Y naranja ofrece «Bajar a la isla» y se puede seguir
volando hasta 300 m más abajo (el suelo del vacío); en la isla, sobre todo lo que tiene uso y la cumbre (más 30 m), «Subir
al reino de las nubes». Se llega a la otra zona volando, con «Volar» activo. Umbrales de los datos:
`domain/umbral-zonas.ts`; detalle en [santuario3-estructura.md](santuario3-estructura.md) §14.

## Quitado (T48, D40): el control gravitatorio

El **control gravitatorio** (Berón, 2026-11-28: «los humanos tienen una habilidad que da la impresión de que juegan con
la gravedad por eso pueden caminar sobre las paredes… quizás la misma habilidad de volar podría ser un subproducto de su
control gravitatorio»; `domain/gravity-control.ts`, retirado) hacía tres cosas; ahora:

| Lo que hacía | Ahora |
| --- | --- |
| Volar (subproducto del control) | El vuelo sencillo de arriba (`VueloLibre`): mismas velocidades, marchas, Acelerar, despegue desde el agua y animación; sin marco girado |
| Andar por paredes y techos (su abajo pasaba a ser la normal de la superficie, cámara y joystick con ella) | **Quitado**. Contra una pared o bajo el techo de la nave, volando, se para y se desliza a lo largo |
| Llegar a la residencia del muro norte y dormir en sus camas de pared | Ya estaba retirada (2026-11-28): se duerme en el piso de los castillos (la cima de Ciencias), al que se llega con su alfombra, andando o volando. Las máquinas de pared (`MachineDef.up`, `seat.up` en `data/layout.ts`) siguen en el tipo, sin ninguna hoy |

**No se usaba para nada más**: las salas de gravedad del 3 (la centrífuga, el vuelo parabólico del Il-76 del puesto 6, la
cámara hipobárica) son retos con su propia animación y no tocaban el control; las entrenadoras vuelan entre
estaciones con su propio código (`adapters/three/s3-trainers.ts`, a la marcha x6 de `VUELO.flyMs`); las alfombras y el
helicóptero son transporte. Ningún recorrido PX lo usaba; PX-52 prueba el vuelo nuevo.

## Qué hace

| Estado | Cómo se entra | Qué hace el joystick y el mando |
| --- | --- | --- |
| **En el suelo o nadando** | Sin volar, o al posarse con ZR | Andar, correr, saltar, trepar y nadar como siempre (`free-walk.ts`): A «Saltar» (con el vuelo activo, **A «Subir»** la vuelve a subir), X «Trepar», ZR libre |
| **Vuelo** | El hechizo «Volar» del grimorio (sube sola ~2 m; del agua, sale de ella primero), o A «Subir» con el hechizo activo | El joystick la lleva en horizontal hacia donde mira la cámara; **A (mantener) sube, X (mantener) baja**; **L y R** la marcha (x1, x3, x6, x9; T74, D89: sin B «Acelerar»); sin ZR (T56, D51): se deja de volar pulsando «Volar» otra vez, que lo cancela (baja hasta tocar y la deja andando o nadando). Tocar un suelo, el terreno o la tapa de algo no la posa (vuela a ras); en el agua sigue volando, a la mitad de velocidad; las paredes y el techo la paran |

Velocidades (ficción, razonables): en marcha x1, 8 m/s en horizontal (un ciclista rápido), 5 m/s subiendo o bajando (un
ascensor rápido), aceleración 3 m/s² (≈ 0,3 g; un ascensor arranca a 1–1,5). `VUELO` en el dominio.

**Acelerar** (B, Berón 2026-12-07: «le falta su versión de correr… ¿o lo llamamos acelerar?»): el mismo interruptor que
Correr, con nombre propio al nadar y al volar. Nadando es el **crol rápido**: 0,9 → 2,0 m/s (real: ~2 min por 100 m de un
nadador medio; el récord de 100 m libres es 51,68 s en mujeres, 1,93 m/s, y 46,40 s en hombres, 2,16 m/s). El factor
(2,0 / 0,9 ≈ 2,2, `ACCELERATE_X` en `sanctuary-one/domain/effort.ts`) multiplica también el vuelo de la marcha en que va
(x1: 8 → ~18 m/s; ficción) y su aceleración; en el agua no hay marchas propias del vuelo.

### Marchas (x1, x3, x6, x9)

> «al volar existen velocidades… podría mostrar el valor de la marcha (x1, x3, x6, x9)… o sería mejor utilizar las
> flechas horizontales? … la velocidad se podría mostrar sobre el joystick» (Berón, 2026-11-28)

- **En los botones de la derecha** (Berón, 2026-12-07 17:53: «debería poder cambiar marchas mientras me muevo»): desde
  T23 las marchas van en **L «Marcha −» y R «Marcha +»**, en el anillo de fuera de «Mirar» (antes ◀ ▶ de la cruceta,
  junto a «Moverse»): el pulgar derecho cambia de marcha mientras el izquierdo la mueve ([ux-acciones.md](ux-acciones.md)).
- **Mientras vuela**, L y R del mando compartido (`ui/game-pad.ts`; teclas `[` y `]`) bajan y suben la marcha
  (`FLY_GEARS`, `VueloLibre.shiftGear`): se para en x1 y en x9, no da la vuelta. La marcha se ve **sobre el joystick
  «Moverse»** (`VirtualStick.tag`, arriba dentro de su aro, letra pequeña sin fondo, como el HUD de esquina) y en la
  línea de lugar («Volando x3»). Al posarse las flechas quedan libres y la etiqueta desaparece; la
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
  (18 m) no se salta la pared (prueba «en x9, con cuadros largos…» de `vuelo-libre.test.ts`).

### Animación del vuelo

> «volar debe tener animación… de momento la de nado» (Berón, 2026-11-28)

`CubeFigure.fly` (`adapters/three/interior/figure.ts`, la usa `poseOnFoot` de `walk-look.ts`, código compartido): parte
del **nado** del cuerpo de cubos. Avanzando, el crol con el cuerpo **tendido en la dirección del vuelo** (inclinado
según suba o baje: de pie subiendo en vertical, cabeza abajo bajando) a la altura de su centro; en **x6 y x9**, pose de
superhéroe: los dos brazos adelante, piernas juntas y solo un batido lento. Quieta (< 0,8 m/s), **flota** como al
mantenerse en el agua.

![Volando en x6](../screenshots/s3g-vuelo-x6-movil.png) ![Quieta en el aire, x9](../screenshots/s3g-vuelo-quieta-movil.png)

## Cómo funciona (para no perderlo al cambiar cosas)

- **El mismo mundo de caminar**: las colisiones usan el `WalkIndex` de siempre (`worldAt`). Cada sólido es una caja, cada
  suelo una losa fina (se puede volar por debajo); el terreno de la montaña (`grounds`) y **el techo de la nave**
  (`ceilingAt`, un campo de alturas que no se cruza) son campos de alturas (`mundoVuelo`).
- **Posarse** (solo con `VueloInput.posar`: el hechizo cancelado, T54; T56 quitó ZR «Al suelo»): lo que toca con la cara hacia
  arriba (normal con y > 0,7) la posa: un suelo o el terreno, a andar; la tapa de un sólido, también, y esa tapa pasa a ser
  un suelo (`walk.climbed`, como lo que se trepa). El agua: a nadar. **Sin posar**, lo que mira arriba la sostiene: sus
  pies suben a ello si se hundían en el radio de su cuerpo (`sobre`) y se desliza como contra una pared; en el agua sigue
  volando (`enAgua`, ×`aguaX`) sin cruzar su fondo.
- **Paredes y techo**: le quitan la parte de la velocidad que va contra ellos (se desliza), y lo que queda del cuadro va a
  la velocidad nueva (el cuadro se cuenta en tiempo, no en metros).
- **Un viaje la posa**: una ruta, un ascensor, una alfombra o algo que la mueve lejos (teletransporte, compuerta,
  partida) acaba el vuelo (`endFlight`); el hechizo sigue activo (A «Subir» la vuelve a subir).
- Idea de partida (2026-11-28) tomada de Cold Sanctuary, `Assets/Scripts/Avatar/SurfaceWalker.cs` («gravedad relativa a la
  normal de la superficie»); de ella queda solo su modo de vuelo con subir y bajar.

## Revisado en vivo (iPhone 13, 2026-12-10, T48)

Al pie de Ciencias dentro de la montaña: «Volar» desde el grimorio la sube a ~2 m y cierra el grimorio; A mantenido sube
(2 → 7 m), el joystick la lleva 8 m, X baja y se posa sola en lo que toca debajo; ZR la posa. En el santuario 1 (con el
grimorio magnate) igual: despega, sube, avanza y F/ZR la posa en el suelo. Sin errores. PX-52.

## Pendiente

- Las entrenadoras y los demás humanos aún no vuelan con el hechizo (vuelan entre estaciones con su propio código).
- Al pie de los muros hay agua (el andén se retiró): volando hacia abajo junto a un muro se acaba nadando.
