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
- `data/hechizos.ts` (`HECHIZOS`): la **Talla** y los **17 hechizos de los insectos encargados** (T21; antes sueltos en
  `aerial-sanctuary/data/encargados.ts`, que ahora los toma de aquí con `hechizoQueEnsena`). Cada uno con id, nombre,
  efecto, coste, enfriamiento, animación, quién lo enseña, santuario e inspiración. El duelo amistoso
  ([duelo-amistoso.md](duelo-amistoso.md)) usa el de cada insecto como su ataque de hechizo, sin cambiar su interfaz.

| Hechizo | Coste | Enfriamiento | Animación | Lo enseña |
| --- | --- | --- | --- | --- |
| Talla | 0,25 | 8 s | 1,5 s | la recepción del santuario 3 (ella lo sabe al llegar) |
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
3 (con sus hechizos) y 1 (aún vacío: «Grimorio vacío: aún no conoces hechizos»); el duelo, el microcosmos y las naves
no. Se cierra solo al cambiar de escena (un duelo, un reto, salir).

**Lanzar** un hechizo de insecto hoy enseña su efecto alrededor de ella y dice lo que hace («Centinela: sabe quién
llega y si cumple»); la talla es el único con efecto en el juego.

## Se guarda

En la partida del santuario 3 (`AerialState.grimorio`, `saves/domain/aerial-state.ts`): los hechizos que conoce y su
energía. Una partida de antes del grimorio aprende al cargarse los hechizos de los insectos ya superados. En la del 1
(`TerrestreState.grimorio`, T22): los hechizos que enseñan sus seis poderosos al quedar vinculados en el duelo amistoso
(`HECHIZOS_PODEROSOS_S1`: Rastro, Olfato del oso, Bigotes de morsa, Canto lejano, Aullido de la manada, Eco de orca;
[duelo-amistoso.md](duelo-amistoso.md) §Santuario 1); una partida con poderosos superados de antes los aprende al cargarse.

## Pendiente

- Que los hechizos de los insectos hagan algo en el juego (en el duelo, como respuestas; en los puestos, como ayuda del
  reto de su especie).
- La energía mágica desde el metabolismo (comer), como en Cold Sanctuary.
- Un grimorio común a todas las partidas de los santuarios (hoy, el de cada nivel).
- La talla de la jugadora: su paso y sus choques a su nueva talla.
