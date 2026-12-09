# El grimorio y la magia (T23)

> «agrega el hechizo de tamaño para que los insectos puedan entrar en las áreas humanas con un tamaño adecuado…
> implementa el grimorio: lo que imagino es que podemos tener un toggle que podría ser un botón al tope bajo de la
> pantalla y en medio de los pads, y reemplaza los controles actuales por los botones de hechizos» (Berón, 2026-12-07
> 17:53)

![El mando con las marchas a la derecha; el grimorio abierto con sus hechizos; nadando en el santuario 1 con sus
marchas; el avispón crece con su hechizo de talla al salir de su puesto](../screenshots/t23-grimorio-mando.jpg)

## La magia, común a todos los santuarios (`src/modules/magia`)

**Ficción**, inspirada en Cold Sanctuary (solo lectura, `videnacry/Cold-Sanctuary`, `docs/sistemas/`):

| Cold Sanctuary | Aquí |
| --- | --- |
| `capabilities-and-embodiment.md`: todo hechizo tiene dos vías, «tengo la parte ∨ `Grimoire.Knows(id)`»; el grimorio es universal y vacío por defecto | `Grimorio.conoce(id, partes)`: lo aprendió (`aprender`) o tiene la parte del cuerpo que lo da (`Hechizo.cuerpo`); empieza vacío |
| `spells-suprahechizo-and-thoughts.md` §1: cada hechizo es una animación y acaba cuando acaba ella | `Hechizo.duracionS`: su animación (el efecto que se ve, y el cambio de talla) |
| `magic-metabolism-progression.md`: `MagicReserves`, cada hechizo paga energía | Una **energía mágica** sencilla de 0 a 1 (`RESERVA`: se llena sola en 60 s; nuestra, licencia de juego) y un **enfriamiento** por hechizo. Cuando haya metabolismo (comer → energía), la llenará él |
| `spell-genesis-and-sanctuary-progression.md`: todo hechizo es una acción natural llevada al extremo | Cada hechizo de un insecto es lo que su especie hace de verdad, llevado al extremo |

- `domain/grimorio.ts` (`Grimorio`): `conoce`, `aprender` (avisa con `alAprender` para guardar), `conocidos` (en el orden
  del catálogo), `tick` (el tiempo: energía y enfriamientos), `porQueNo` (no lo conoce, se está enfriando, sin
  energía), `lanzar`, `falta`/`fraccion` (el enfriamiento), `snapshot`/`restore`/`legible` (la partida). Puro y
  determinista; pruebas en `grimorio.test.ts`.
- `domain/talla.ts`: el hechizo de talla como regla (abajo).
- `data/hechizos.ts` (`HECHIZOS`): la **Talla**, **Volar** (T45) y los **17 hechizos de los insectos encargados** (T21; antes sueltos en
  `aerial-sanctuary/data/encargados.ts`, que ahora los toma de aquí con `hechizoQueEnsena`). Cada uno con id, nombre,
  efecto, coste, enfriamiento, animación, quién lo enseña, santuario e inspiración. El duelo amistoso
  ([duelo-amistoso.md](duelo-amistoso.md)) usa el de cada insecto como su ataque de hechizo, sin cambiar su interfaz.

| Hechizo | Coste | Enfriamiento | Animación | Lo enseña |
| --- | --- | --- | --- | --- |
| Talla | 0,25 | 8 s | 1,5 s | la recepción del santuario 3 (ella lo sabe al llegar) |
| Volar (T45) | 0,15 al despegar (aterrizar, gratis) | 2 s | 1 s | la recepción del santuario 3, con la talla (los humanos del 3 vuelan) |
| Los 17 de los insectos (Centinela, Resorte, Brazo raptor…; la tabla de [santuario3-puestos.md](santuario3-puestos.md) «Encargados») | 0,3 | 20 s | 1,2 s | cada insecto, al quedar vinculado en su duelo |

## El hechizo de talla

Quien lo lanza cambia de tamaño (`magia/domain/talla.ts`): la **talla humana** es 1,85 m (`TALLA_HUMANA`, una persona
alta); un cuerpo pasa por la puerta de un área humana si su ancho (`Proporcion.ancho`, por metro de alto) más 15 cm a
cada lado cabe en la puerta y su alto más 20 cm cabe bajo la puerta (2,10 m, **real**: puertas de paso de 2,03–2,10 m)
y el techo de la sala (`tallaQueCabe`, `cabe`); si a la talla humana no cabe, encoge a la que cabe
(`tallaParaEntrar`).

**Los insectos encargados** (santuario 3, T21): al llegar a su puesto vuelan a su tamaño hasta el aire delante del
borde del piso del entrenamiento, lanzan su hechizo (se les ve encoger, con un anillo violeta que sube de los pies a la
cabeza y una espiral de chispas: `adapters/three/hechizo-efecto.ts`, `S3Maestros.efectos`) y **entran a talla humana**:
vuelan encogidos al borde del piso, andan por los caminos del piso hasta la puerta de la sala y, por el camino de la
ayudante, hasta su sitio (`application/sitio-puesto.ts`, `SitioPuesto.via`). Al acabar el turno salen igual, a talla
humana, por donde entraron, y crecen en la entrada. Si su jornada cambia a medio entrar o a medio salir (un salto del
reloj), primero salen por donde vinieron y solo crecen en la entrada (`Maestros.salida`). La talla de cada uno en cada
sala es la que cabe (`tallaEnPuesto`, con su ancho de `proporcionMaestro`, medido de su esqueleto erguido sin
antenas): hoy la humana para los 17 (el más ancho, el escarabajo enterrador, 0,99 m por metro de alto; la mosca de la
fruta, de 1,2 m, crece hasta ella). Pruebas: `encargados.test.ts` (cada uno pasa la puerta y cabe en la sala de cada
puesto suyo; a su tamaño no cabría), `sitio-puesto.test.ts` (encoge en el aire, sin nada alrededor, y su camino a
talla humana no atraviesa muros, puertas ni muebles), `maestros.test.ts` (encoge, entra, sale y crece; la jornada que
cambia a medio camino).

**La jugadora** (santuario 3; «si encaja»): en el 3 hay magia y la recepción le enseña la talla. Con ella **crece a la
talla de los insectos medianos** (×2,5, unos 4 m: la hormiga, la abeja), donde cabe, y vuelve a la suya al lanzarlo
otra vez. No crece en un área humana (una sala, el piso del entrenamiento), bajo un sólido o un piso a menos de su
nueva altura, en el agua ni volando o en una pared; si crecida entra en un sitio así, **su hechizo la devuelve sola a
su tamaño** («para entrar en el área humana»), como a los insectos. Por ahora cambia su figura, su vista y la cámara;
su paso y sus choques siguen siendo los suyos (`src/grimorio-jugadora.ts`).

## El conmutador y los botones de hechizos

En el mando compartido ([ux-acciones.md](ux-acciones.md) «El grimorio», [reglas.md](reglas.md) §5.1): un botón de 48 px
abajo en el centro, entre los dos joysticks, tecla **H**. Abierto, los ocho botones de la derecha son los hechizos que
conoce (icono, nombre, enfriamiento con los segundos, tecla 1–8; ◀ ▶ pasan la página si hay más de ocho); los joysticks
siguen moviéndola y mirando, y la izquierda sigue igual. Lo tiene quien pasa `grimorio` a `GamePad.use`: los santuarios
3 (con sus hechizos) y 1 (los de los poderosos; vacío: «Grimorio vacío: aún no conoces hechizos»); con el grimorio
magnate también las salas a pie de las naves (T45, `GamePad.share` en `main.ts`); el microcosmos no. Se cierra solo al cambiar de escena (un duelo, un reto, salir).

**Lanzar** un hechizo enseña su efecto alrededor de ella y **hace lo suyo** en el mundo o en el duelo (abajo, T31).

## Lo que hace cada hechizo (T31)

> «los hechizos deben tener efecto» (Berón, 2026-12-08, D10)

![Centinela marca con un haz de luz a los seres de alrededor; el rumbo de la danza, chispas hacia la misión; los cuatro
elementales sobre el mar (fuego, agua, aire, tierra); «Eco de orca» en el duelo con el oso polar: presagio 3](../screenshots/t31-hechizos-efecto.jpg)

Cada hechizo tiene dos efectos (`Hechizo.mundo` y `Hechizo.duelo`, `magia/domain/efectos.ts`), sacados de lo que hace de
verdad la especie que lo enseña. Ficción (los números, nuestros), salvo lo que mide el aire (real).

**En el mundo** (`src/grimorio-jugadora.ts`, con lo que le da cada santuario en `GrimorioEntorno`):

| Efecto | Qué pasa | Hechizos |
| --- | --- | --- |
| revelar | un haz de luz del color del hechizo sobre cada ser (integrantes: humanos e insectos; animales) a menos de su alcance durante 15–20 s (`adapters/three/hechizo-marcas.ts`), y dice cuántos y el más cercano | Lectura del cuerpo (integrantes, 40 m), Cuerda de hormigas (120 m), Centinela (todos, 80 m), Brazo raptor (animales, 60 m); Rastro (animales, 300 m), Olfato del oso (1 km, Stirling 1988), Bigotes de morsa (30 m), Canto lejano (integrantes, 2 km), Aullido de la manada (500 m), Eco de orca (todos, 150 m) |
| medir | el aire a su altura: presión y oxígeno como si fuera el nivel del mar (**real**: atmósfera estándar de EE. UU. de 1976, `aireA`) | Aire de las cumbres |
| rumbo | 30 s de chispas en zigzag por el suelo hacia su misión (en el otro lugar, hacia la compuerta), con la distancia | Rumbo de la danza |
| cuidar | una necesidad de su cuerpo (`CrewMember`): calma (`rest`), compañía (`keepCompany`), forma (`train`), y cuánto cambió | Abrigo del grupo (compañía), Pelo de abejorro y Unción (calma), Fuerza de escarabajo (forma) |
| cuerpo | 15–20 s andando o nadando más deprisa (`FreeWalk.move` `boost`; el mayor de los activos, no se multiplican) | Resorte (andar ×1,6), Viento en los cercos (×1,3), Halterio (×1,4 y nadar ×1,2), Seis manos (×1,3 y ×1,3), Hilo de seda (nadar ×1,5), Chorro de ninfa (×2), Cernirse (×1,6) |
| talla | crecer o volver a su tamaño (arriba) | Talla |
| elemental | un elemental, solo en el aire sobre el mar (abajo) | Fuego, Agua, Aire, Tierra |
| volar | enciende el control gravitatorio y despega; otra vez, aterriza (abajo, T45) | Volar |

**En el duelo amistoso** ([duelo-amistoso.md](duelo-amistoso.md) §Hechizos): el mismo conmutador del grimorio en el mando
del duelo (`GrimorioJugadora.padDuelo`); cada hechizo, una respuesta mágica que se lanza en cualquier momento, también con
un ataque en el aire, y que paga la energía mágica:

| Efecto | Hechizos |
| --- | --- |
| presagio (los tres siguientes ataques avisan ×1,6; el que carga, +60 % de su aviso) | Lectura del cuerpo, Rumbo de la danza, Centinela, Viento en los cercos, Rastro, Bigotes de morsa, Eco de orca |
| escudo (los dos siguientes golpes que entran, al 25 %) | Talla, Pelo de abejorro, Fuerza de escarabajo, Halterio, Tierra |
| esquiva (aparta el ataque que viene, o el siguiente que llegue sin respuesta) | Resorte, Chorro de ninfa, Cernirse, Aire, Volar |
| calma (excitación −0,3, frustración −0,25) | Abrigo del grupo, Hilo de seda, Olfato del oso, Agua |
| vínculo (+0,15) | Cuerda de hormigas, Canto lejano, Aullido de la manada |
| descarga (un juego de luz que caza: el doble de un juego) | Brazo raptor, Seis manos, Fuego |
| aliento (+25 % de tu energía) | Aire de las cumbres, Unción |

**La energía mágica sale del cuerpo** (Cold Sanctuary, `magic-metabolism-progression.md`): se recupera al ritmo que deja
lo saciada que está (`ritmoDelCuerpo`: con el estómago vacío a un cuarto, bien comida al doble; nuestro), y
`Grimorio.recargar` la llena de golpe.

## Los elementales: fuego, agua, aire y tierra (T31)

> «con los recién llegados de la iniciación salen juntos a enseñarles hechizos en el aire, sobre el mar: fuego, agua,
> aire y tierra» («para evitar que afecten a la montaña») (Berón, D7); «todos los integrantes deben saber hacer todo»,
> también enseñar hechizos (D1)

`magia/domain/elementales.ts` (puro, `elementales.test.ts`) y su dibujo `adapters/three/elementales.ts`. Cada uno nace en
las manos, vuela recto hacia donde mira quien lo lanza y se abre: el **fuego**, una bola que arde y se abre en llamarada
(40 m de alcance, a 20 m/s); el **agua**, una esfera que se deshace en lluvia que cae al mar; el **aire**, un remolino
que se abre en torbellino; la **tierra**, una roca que se forma despacio y cae al mar. **Solo se lanzan en el aire, sobre
el mar** (`seguro`): todo su camino, cada 2 m, sobre agua, a 4 m o más de ella y con lo sólido de debajo a más de su radio
y 6 m; y lo que cae de él, al mar. Si no, no se lanzan ni cuestan nada, y dice por qué («solo sobre el mar, para no
dañar la montaña ni las islas», «sube al aire», «hay tierra en su camino»). Son hechizos del grimorio sin maestro fijo
(`HECHIZOS_ELEMENTALES`, sin `ensena`): los enseña cualquiera que los sepa. La jugadora los lanza con el control
gravitatorio volando sobre el mar (en el santuario 1, desde lo alto sobre el mar); su mar es `marDeMundo` (donde nada
sólido llega a la altura del mar).

**La API para T26** (los maestros que los enseñan en el aire, sobre el mar; cualquier integrante, humano o insecto):

```ts
import { ElementalesVista } from "./adapters/three/elementales";
import { ensenar, seguro, type Lanzador } from "@modules/magia/domain/elementales";
import { marDeMundo } from "./grimorio-jugadora";

const elementales = new ElementalesVista(scene);           // una por escena; elementales.update(dt) cada fotograma
const mar = marDeMundo((x, z) => worldAt(x, z), SEA_Y, inHall);
const quien: Lanzador = { id: "mantis", desde: manos, rumbo: yaw, inclinacion: 0.1 }; // adelante = (−sin, −cos)
const r = elementales.lanzar(quien, "fuego", { mar, grimorio });  // grimorio opcional: si se da, lo paga y se enfría
if (!r.ok) r.por;                                          // "no-sobre-el-mar" | "muy-bajo" | "cerca-de-tierra" | lo del grimorio
seguro(quien, "agua", mar);                                // ¿se puede aquí? (para elegir dónde ponerse antes)
ensenar(grimorioDelMaestro, grimorioDelAlumno, "tierra");  // "aprendido" | "ya-lo-sabe" | "no-lo-sabe" (D1: quien lo sabe, lo enseña)
```

**Hecho en T26**: los maestros y las personas del día los enseñan a los recién llegados cada tarde en el aire sobre el mar
([santuario3-iniciacion.md](santuario3-iniciacion.md) «La clase de elementales», `s3-clase.ts`).

`elementales.vivos` da los que están en el aire (`ElementalVivo`: `fase` nace/vuela/abierto/fin, `pos`, `radio`, `caida`).
Para que la jugadora los aprenda: `grimorio.aprender("fuego")` (en el santuario 3, `codeshipS3.grimorio.aprender`).

## El grimorio magnate (T45, D35)

> «Actívame el grimorio magnate; me parece que está escrito en los docs de Cold Sanctuary que todo hechizo que se cree o
> exista debe estar disponible en su grimorio (de modo que yo también los tendría; lo puedes crear como un ajuste de la
> página portada) en todos los santuarios, para poder usar todos los hechizos. Volar es un hechizo: ahora mismo parece un
> mando específico del santuario 3 y no es así, se debe lanzar desde el grimorio.» (Berón, 2026-12-09 18:19)

![El ajuste «Grimorio magnate» en la portada](../screenshots/t45-portada-magnate.jpg)
![Las cuatro páginas del grimorio magnate abierto en el santuario 3: los 29 hechizos](../screenshots/t45-grimorio-magnate.jpg)
![Volando en el santuario 3 tras lanzar «Volar» (x6, A «Subir», X «Bajar»; ZR ya apagado)](../screenshots/t45-volar-hechizo.jpg)

**Lo que dice Cold Sanctuary** (`videnacry/Cold-Sanctuary`, leído el 2026-12-09; no hay una frase literal «todo hechizo
que exista está en su grimorio», pero sí lo mismo por partes):

| Fuente | Qué dice |
| --- | --- |
| `docs/sistemas/jornada-y-rotacion.md` §Jornada | «la **Magnate** (que conoce todos los hechizos, también teletransportarse) aparece de pronto delante de él» |
| `docs/sistemas/grimorio-y-marchas.md` §Pendiente | quién enseña la talla: «de quien la sepa (la Magnate lo sabe todo)» |
| `docs/reglas/manual-de-diseno.md` J31 | «todos acaban sabiéndolo todo, y mientras tanto la obligatoria la cubre la Magnate, que lo sabe todo» |
| `docs/sistemas/mandos-tactiles.md` §5 | Berón, 2026-11-20: «agregamos el botón de grimorio, debe mostrar una modal con **todos los hechizos existentes**» (los no aprendidos, apagados) |
| `docs/sistemas/capabilities-and-embodiment.md` | «moverse = piernas **o levitación**»: cada hechizo con su vía del cuerpo o del grimorio (volar, la mágica) |
| `docs/personajes/magnate.md` §4 | sus hechizos son supremos; estado «infinito» |

**Qué hace** (ficción): un ajuste de la **portada** («Grimorio magnate», debajo de las tarjetas de los santuarios;
`ui/settings-magnate.ts`), guardado en este navegador (`GameSettings.grimorioMagnate`, también en los ajustes generales).
Con él, el grimorio de la jugadora (`Grimorio.magnate`) **conoce todo hechizo del catálogo** sin aprenderlo, en todos
los santuarios y en el espacio. Cada hechizo sigue pidiendo lo suyo: energía y enfriamiento; los elementales, solo en el
aire sobre el mar; la talla, donde cabe (en el 1 y en las naves, nunca); volar, donde hay control gravitatorio (en el 1 y
el 3; en el espacio ya flota). La partida guarda solo lo aprendido: al quitarlo vuelve a sus hechizos. Una partida
cargada no cambia el ajuste (`withMagnate` en `boot.ts`, `SettingsStore.load`).

**Todo hechizo nuevo entra solo**: el grimorio magnate es el catálogo entero (`HECHIZOS`), hoy **30**: Talla, Volar, Forma humana (T44), los
17 de los insectos, los 6 de los poderosos y los 4 elementales. `hechizos.test.ts` lo garantiza: todo hechizo que exporta
el catálogo (suelto o en lista) está en `HECHIZOS`, los de los encargados, los poderosos y los elementales también, y
**ningún archivo de `src` define un `Hechizo` fuera de `magia/data/hechizos.ts`**.

En el espacio (`main.ts`) el grimorio solo sale con el magnate (las naves no tienen magia); sus efectos se dicen, no se
dibujan (cada sala es su propia escena).

## Volar (T45)

`magia/domain/vuelo.ts` (`alLanzarVolar`, `aterrizado`, con pruebas): sin el control, lanzarlo **despega** (enciende el
control gravitatorio y sale hacia arriba, del suelo o del agua); volando o en una pared, **aterriza** (baja recto, se
suelta de las paredes, y al posarse en un suelo o en el agua se apaga solo: «Has aterrizado»); posada con el control
encendido, lo **apaga**. Mientras está encendido todo es como en [gravedad-s3.md](gravedad-s3.md): A despega otra vez,
A/X suben y bajan, B acelera, L/R la marcha, y andando contra una pared sube por ella. Se quitó el botón ZR «Gravedad»
del mando del 3 (su hueco queda apagado; la disposición del mando no cambia). **Quién vuela**: en el 3, ella desde la
recepción (los humanos del 3 vuelan con su control gravitatorio; también una partida vieja lo aprende al cargarse); en el
1, solo con el grimorio magnate (allí nadie lo enseña aún); sin el hechizo, nadie vuela por su cuenta. Las alfombras y
los helicópteros siguen siendo transporte, no hechizo. Ningún recorrido PX usaba el ZR.

## La forma humana (T44) y la abeja hechicera de nivel 3 (D34)

El hechizo con que los insectos gigantes toman forma humana dentro de la montaña (D7; antes un dato suelto en
`aerial-sanctuary/data/maestros.ts`) es ya un hechizo del catálogo, `FORMA_HUMANA` (santuario 3, 1,5 s; efecto en el mundo
`forma`: en quien ya es humana no cambia nada y lo dice; en el duelo, esquiva). Lo usan los maestros en las compuertas y
la abeja colosal para hacerse pequeña y entrar en los pisos. **La abeja nace hechicera de nivel 3** (D34,
[pupa-abeja.md](pupa-abeja.md)): su grimorio (`grimorioDeAbeja`, `aerial-sanctuary/domain/abeja-miembro.ts`) es este
catálogo con todos los de `santuario: 3` conocidos (24 hoy: talla, volar, forma humana, los 17 de los insectos y los 4
elementales), sin copias: uno nuevo del 3 entra solo; sus «niveles» son los santuarios.

## Se guarda

En la partida del santuario 3 (`AerialState.grimorio`, `saves/domain/aerial-state.ts`): los hechizos que conoce y su
energía. Una partida de antes del grimorio aprende al cargarse los hechizos de los insectos ya superados. En la del 1
(`TerrestreState.grimorio`, T22): los hechizos que enseñan sus seis poderosos al quedar vinculados en el duelo amistoso
(`HECHIZOS_PODEROSOS_S1`: Rastro, Olfato del oso, Bigotes de morsa, Canto lejano, Aullido de la manada, Eco de orca;
[duelo-amistoso.md](duelo-amistoso.md) §Santuario 1); una partida con poderosos superados de antes los aprende al cargarse.

## Pendiente

- Los hechizos como ayuda del reto de su especie en los puestos (hoy hacen lo suyo en el mundo y en el duelo).
- La energía mágica en julios y elementos, como en Cold Sanctuary (hoy, una reserva de 0 a 1 que llena el tiempo al ritmo
  de lo saciada que está).
- Que un elemental toque algo (encender, apagar, mover): hoy solo se ve, y solo sobre el mar.
- Un grimorio común a todas las partidas de los santuarios (hoy, el de cada nivel; el magnate es común a todos).
- Iconos propios de los hechizos de los poderosos y los elementales (hoy, una estrella).
- En el 1, que alguien enseñe a volar (hoy, solo con el grimorio magnate); ¿o se aprende en el 3 con el puesto 6, el
  vuelo parabólico?
- La talla de la jugadora: su paso y sus choques a su nueva talla.
