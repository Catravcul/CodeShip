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
| `magic-metabolism-progression.md`: `MagicReserves`, cada hechizo paga energía | Una **energía mágica** sencilla de 0 a 1 (`RESERVA`: se llena sola en 60 s, más deprisa bien comida; nuestra, licencia de juego) y un **enfriamiento** por hechizo; desde T56, **visible** (abajo, §La energía mágica) |
| `spell-genesis-and-sanctuary-progression.md`: todo hechizo es una acción natural llevada al extremo | Cada hechizo de un insecto es lo que su especie hace de verdad, llevado al extremo |

- `domain/grimorio.ts` (`Grimorio`): `conoce`, `aprender` (avisa con `alAprender` para guardar), `conocidos` (en el orden
  del catálogo), `tick` (el tiempo: energía y enfriamientos), `porQueNo` (no lo conoce, se está enfriando, sin
  energía), `lanzar`, `falta`/`fraccion` (el enfriamiento), `snapshot`/`restore`/`legible` (la partida). Puro y
  determinista; pruebas en `grimorio.test.ts`.
- `domain/talla.ts`: el hechizo de talla como regla (abajo).
- T54: los **hechizos de estado** (`Hechizo.estado`; `Grimorio.alternar`, `cancelar`, `activo`, `valor`, `activos`) y las
  formas del Cambio de forma (`domain/formas.ts`, `data/formas.ts`): abajo, §Hechizos de estado.
- `data/hechizos.ts` (`HECHIZOS`): desde T56 (D53) **10 hechizos**, el mínimo (13 desde T82 y T105: Nutrir, Abismo y Luz; 14 desde D10: la Ecovisión): los que compartían base son uno con
  **opciones** (abajo, §El mínimo de hechizos). Cada uno con id, nombre, efecto, coste, enfriamiento, animación, quién lo
  enseña (o quién enseña cada opción), santuario e inspiración. `hechizoQueEnsena(quien)` da el hechizo o la opción que
  enseña cada ser (los encargados de `aerial-sanctuary/data/encargados.ts`, los poderosos del 1). El duelo amistoso
  ([duelo-amistoso.md](duelo-amistoso.md)) usa el de cada insecto como su ataque de hechizo, sin cambiar su interfaz.

| Hechizo | Coste | Enfriamiento | Animación | Lo enseña |
| --- | --- | --- | --- | --- |
| Talla (de estado, T54; con selector de tallas, T56) | 0,25 al tomar una talla (volver a la suya, gratis) | 8 s | 1,5 s | la recepción del santuario 3 (ella lo sabe al llegar) |
| Volar (T45; sencillo desde T48; de estado, T54) | 0,15 al activarlo (cancelarlo, gratis) | 2 s | 1 s | la recepción del santuario 3, con la talla (los humanos del 3 vuelan) |
| Cambio de forma (T44 «Forma humana»; T54) | 0,2 por forma tomada (volver a la suya, gratis) | 6 s | 1,5 s | los maestros y la abeja lo saben; ella, con el magnate o si se lo enseñan |
| Rastrear, Impulso, Cuidar (T56: 20 opciones, una por especie) | 0,3 | 20 s (uno para todas sus opciones) | 1,2 s | cada insecto o poderoso, su opción, al quedar vinculado en su duelo |
| Aire de las cumbres, Rumbo de la danza, Seis manos | 0,3 | 20 s | 1,2 s | la mariposa, la abeja y el asílido, al quedar vinculados |
| Elemental (T56: fuego, agua, aire, tierra) | 0,35 | 6 s | 1 s | cualquiera que lo sepa (D1), elemento a elemento |
| Abismo (T105; **pasivo** desde T117: respirar el agua, la presión y el frío) | 0 (aprendido, siempre activo) | — | 1,5 s | los hechiceros: los maestros del 2 al salir nadando por la compuerta de arriba |
| Luz (T105, de estado; D10: de sus ojos, ranges de intensidad y alcance) | 0,1 al activarla (cancelarla, gratis) | 4 s | 1 s | los hechiceros: los maestros del 2, con Abismo |
| Ecovisión (D10, de estado: ver por eco; ranges de alcance e intensidad) | 0,1 al activarla (cancelarla, gratis) | 4 s | 1 s | los hechiceros: los maestros del 2 al salir nadando, con la Luz |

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

**La jugadora** (santuario 3; «si encaja»): en el 3 hay magia y la recepción le enseña la talla. T56 (Berón 2026-12-11,
D52: «el hechizo de talla también debería ser un selector que permita escoger la talla»): pulsarla abre un **selector de
tallas** (`magia/domain/talla.ts` `TALLAS`, `opcionesDeTalla`, `alElegirTalla`, `factorDeTalla`; con pruebas), de
insecto a colosal, con tamaños del juego:

![El selector de tallas: Insecto (7 cm), Humana (la suya, 1,6 m), Gigante (4,4 m) y Colosal (28 m); encima de la barra de la energía mágica](../screenshots/t56-selector-talla.jpg)

| Talla | Alto | De dónde sale |
| --- | --- | --- |
| Insecto | 7 cm | una mantis de verdad (6–7 cm, **real**), el mayor insecto de la nave a su tamaño real |
| Humana | la suya (1,6 m) | su talla natural: elegirla **cancela** el hechizo |
| Gigante | 4,4 m | una abeja de la nave: 11 mm (real) ×400 (la regla del santuario 3): la de antes, «los insectos medianos» |
| Colosal | 28 m | la mantis de la nave, 7 cm ×400: el mayor insecto de la nave |

Sigue siendo **de estado** (T54): la talla elegida dura hasta que elige «Humana»; el botón dice «✓ Gigante» mientras dura.
**Sin restricciones** (Berón, 2026-12-11: «ningún hechizo debe tener restricciones, en un futuro podríamos establecer
alguna pero de momento no está contemplado»): cambia de talla en cualquier sitio, volando, en el agua o en un área
humana, y nada la devuelve sola a su tamaño (antes solo de pie en un sitio abierto, y se encogía sola al entrar en un
área humana; `GrimorioEntorno.estrecho` queda para cuando se quiera algún límite). Lo único que impide lanzar es lo
del propio grimorio (no conocerlo, enfriándose, sin energía) y estar en un reto o un duelo. Desde T56
su figura crece y encoge **desde los pies** (antes desde la pelvis: pequeña flotaba y grande se hundía) y la cámara baja
con ella. Por ahora cambia su figura, su vista y la cámara; su paso y sus choques siguen siendo los suyos
(`src/grimorio-jugadora.ts` `elegirTalla`). `lanzar("talla")` sin elegir (una tecla, una prueba) toma «Gigante».

**T78 (D100: «los cambios de talla parece que no funcionan, a veces cierra el selector y a veces no cambian el
tamaño»)**, reproducido en vivo (iPhone 13) y con tres causas: (1) elegir una talla **cerraba el selector** siempre (el
mando volvía al catálogo), así que cambiar otra vez pedía volver a abrirlo; (2) pasar de una talla a otra (Gigante →
Colosal) **esperaba los 8 s de enfriamiento** y solo decía «aún se está enfriando» en la esquina; (3) en el **santuario 1
la figura no crecía** (solo el 3 escalaba su `rig`). Ahora: el selector **sigue abierto** tras elegir, con la elegida
encendida (también el Cambio de forma; «Volver» sale; los que se lanzan, como Rastrear, vuelven a su catálogo para ver su enfriamiento); un hechizo de estado activo **cambia de valor sin
esperar** al enfriamiento, pagando su energía (`Grimorio.alternar`, prueba en `grimorio.test.ts`); el 1 escala su figura
desde los pies y su cámara como el 3 (`tallaRig`); el cambio de talla se anima aparte del efecto del hechizo (otro
hechizo a la vez no lo deja a medias); y en las naves (sin figura) la Talla dice que ahí no cambia en vez de pagar sin
verse nada.

![La Talla en el santuario 1: su talla, Gigante (4,4 m) y Colosal (28 m)](../screenshots/t78-talla-s1.jpg)

## El conmutador y los botones de hechizos

En el mando compartido ([ux-acciones.md](ux-acciones.md) «El modo hechizos», [reglas.md](reglas.md) §5.1): un botón de
48 px abajo en el centro, entre los dos joysticks, tecla **H**, «Hechizos» / «Mover». Desde T55 (D50) pasa al **modo
hechizos**: se ocultan los joysticks y el área del mando se llena de casilleros fijos (desde T78, D99, **4 filas** en toda pantalla: 22 de pie a 375–390 px, 32 tumbado; icono,
nombre, enfriamiento, teclas 1–0). Desde T66 (D69) es un **menú árbol** ([menu-arbol.md](menu-arbol.md)): una fila de
catálogos redondos (Estado, Mundo, Cuerpo, Elementos; sin «Todos»); el elegido pone sus hechizos en los casilleros con
«Volver», un hechizo con opciones pone sus opciones, y los de estado se encienden mientras duran (`ui/spell-pad.ts`; lo que pide del grimorio: `PadGrimorio` en
`ui/spell-pad-model.ts`). Antes (T23) eran los ocho botones de la derecha con páginas. Lo tiene quien pasa `grimorio` a `GamePad.use`: los santuarios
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
| revelar | un haz de luz del color del hechizo sobre cada ser (integrantes: humanos e insectos; animales) a menos de su alcance durante 15–20 s (`adapters/three/hechizo-marcas.ts`), y dice cuántos y el más cercano | **Rastrear** (T56), sus opciones: Lectura del cuerpo (integrantes, 40 m), Cuerda de hormigas (120 m), Centinela (todos, 80 m), Brazo raptor (animales, 60 m); Rastro (animales, 300 m), Olfato del oso (1 km, Stirling 1988), Bigotes de morsa (30 m), Canto lejano (integrantes, 2 km), Aullido de la manada (500 m), Eco de orca (todos, 150 m) |
| medir | el aire a su altura: presión y oxígeno como si fuera el nivel del mar (**real**: atmósfera estándar de EE. UU. de 1976, `aireA`) | Aire de las cumbres |
| rumbo | 30 s de chispas en zigzag por el suelo hacia su misión (en el otro lugar, hacia la compuerta), con la distancia | Rumbo de la danza |
| cuidar | una necesidad de su cuerpo (`CrewMember`): calma (`rest`), compañía (`keepCompany`), forma (`train`), y cuánto cambió | **Cuidar** (T56), sus opciones: Abrigo del grupo (compañía), Pelo de abejorro y Unción (calma), Fuerza de escarabajo (forma) |
| cuerpo | 15–20 s andando o nadando más deprisa (`FreeWalk.move` `boost`; el mayor de los activos, no se multiplican); desde T48, mientras dura, un aro de su color gira a sus pies (`HechizoEfectos.aura`) | **Impulso** (T56), sus opciones: Resorte (andar ×1,6), Viento en los cercos (×1,3), Halterio (×1,4 y nadar ×1,2), Hilo de seda (nadar ×1,5), Chorro de ninfa (×2), Cernirse (×1,6) |
| manos (T48) | 30 s con cuatro brazos de luz (`adapters/three/brazos-de-luz.ts`); trepa hasta 5,2 m (antes 2,6) y al doble de rápido (`FreeWalk.startClimb`, `climbTarget` `maxM`) | Seis manos |
| talla | abre el selector de tallas y toma la elegida hasta que elige la suya (arriba; de estado, T54; selector, T56) | Talla |
| elemental | un elemental, en cualquier sitio (abajo; D38) | **Elemental** (T56), sus opciones: Fuego, Agua, Aire, Tierra |
| volar | despega y vuela hasta que se cancele (pulsarlo otra vez); tocar el suelo o el agua no la posa; T56 (D51): sin ZR, se deja de volar cancelándolo (abajo, T45, T48, T54) | Volar |
| forma | abre el selector de formas y toma la elegida con sus rasgos; la suya lo cancela (abajo, T54) | Cambio de forma |

**En el duelo amistoso** ([duelo-amistoso.md](duelo-amistoso.md) §Hechizos): el mismo conmutador del grimorio en el mando
del duelo (`GrimorioJugadora.padDuelo`); cada hechizo, una respuesta mágica que se lanza en cualquier momento, también con
un ataque en el aire, y que paga la energía mágica. T56: los fundidos abren su selector y cada opción conserva el efecto
de su especie en el duelo (el eco, presagio; el canto, vínculo):

| Efecto | Hechizos |
| --- | --- |
| presagio (los tres siguientes ataques avisan ×1,6; el que carga, +60 % de su aviso) | Lectura del cuerpo, Rumbo de la danza, Centinela, Viento en los cercos, Rastro, Bigotes de morsa, Eco de orca |
| escudo (los dos siguientes golpes que entran, al 25 %) | Talla, Pelo de abejorro, Fuerza de escarabajo, Halterio, Tierra |
| esquiva (aparta el ataque que viene, o el siguiente que llegue sin respuesta) | Resorte, Chorro de ninfa, Cernirse, Aire, Volar |
| calma (excitación −0,3, frustración −0,25) | Abrigo del grupo, Hilo de seda, Olfato del oso, Agua |
| vínculo (+0,15) | Cuerda de hormigas, Canto lejano, Aullido de la manada |
| descarga (un juego de luz que caza: el doble de un juego) | Brazo raptor, Fuego |
| manos (T48: los brazos de luz bloquean solos los tres siguientes ataques, o los esquivan si son hechizos, y juegan a la vez; con un ataque en el aire, ella puede acariciar, jugar, bromear, alabar o premiar mientras ellos paran; con un grupo, a todos) | Seis manos |
| aliento (+25 % de tu energía) | Aire de las cumbres, Unción |

**La energía mágica sale del cuerpo** (Cold Sanctuary, `magic-metabolism-progression.md`): se recupera al ritmo que deja
lo saciada que está (`ritmoDelCuerpo`: con el estómago vacío a un cuarto, bien comida al doble; nuestro), y
`Grimorio.recargar` la llena de golpe. Cómo se ve: abajo, §La energía mágica (T56).

## El mínimo de hechizos (T56, D53)

> «parece que algunos hechizos comparten la misma base, como bigotes y eco, ¿no? Ambos son solo para rastrear; es ideal
> tener el mínimo de hechizos; supongo que se podrían juntar en rastrear y que dicho hechizo tenga su selector de radio o
> filtro o lo necesario para que la orca y la morsa tengan su opción específica, mientras una hechicera puede usar el
> hechizo en todo su potencial» (Berón, 2026-12-11 03:56)

![El selector de «Rastrear» con el grimorio magnate: las diez opciones con su filtro y su alcance](../screenshots/t56-selector-rastrear.jpg)

De **30 a 10**: los que hacían lo mismo en el mundo (el mismo `EfectoMundo`) son **un hechizo con opciones**
(`Hechizo.opciones`, `OpcionHechizo`: su nombre, su nombre corto, lo que hace, su nota —filtro y alcance, o lo que
acelera—, quién la enseña, su efecto en el mundo y en el duelo, y su id de antes). Cada especie enseña **su opción**
(`aprender("rastrear:eco")`); quien sabe el hechizo **entero** (`aprender("rastrear")`: la abeja hechicera, el grimorio
magnate) tiene **todas**. Un solo coste y un solo enfriamiento por hechizo (lanzar el eco enfría también los bigotes).
`Grimorio.opcionesConocidas`, `def("rastrear:eco")` (la opción vista como hechizo, `variante`: «Rastrear · Eco de orca»),
`lanzar("rastrear:eco")`; sin opción, la primera que conoce. Con una sola opción conocida, el botón la lanza sin selector.

| Antes (30) | Ahora (10) | Opción (quién la enseña) |
| --- | --- | --- |
| Talla, Volar, Cambio de forma (antes «Forma humana») | **Talla** (selector de tallas), **Volar**, **Cambio de forma** | — |
| Lectura del cuerpo, Cuerda de hormigas, Centinela, Brazo raptor, Rastro, Olfato del oso, Bigotes de morsa, Canto lejano, Aullido de la manada, Eco de orca | **Rastrear** | Lectura (drosophila), Cuerda (hormiga), Centinela (avispón), Raptor (mantis), Rastro (lobo solitario), Olfato (oso polar), Bigotes (morsa), Canto (ballena), Aullido (los lobos), Eco (las orcas) |
| Resorte, Halterio, Viento en los cercos, Chorro de ninfa, Cernirse, Hilo de seda | **Impulso** | Resorte (saltamontes), Halterio (mosca), Cercos (cucaracha), Ninfa (libélula), Cernirse (sírfido), Seda (crisopa) |
| Abrigo del grupo, Pelo de abejorro, Unción, Fuerza de escarabajo | **Cuidar** | Abrigo (mariquita), Pelo (abejorro), Unción (carroñero), Fuerza (pelotero) |
| Fuego, Agua, Aire, Tierra | **Elemental** | Fuego, Agua, Aire, Tierra (cualquiera que lo sepa, D1) |
| Aire de las cumbres, Rumbo de la danza, Seis manos | los mismos (no comparten base con otro) | — |

**Quien los usa por id** (sin cambiar su interfaz): los encargados (`e.hechizo` es la opción de su especie: «Rastrear ·
Centinela»; su duelo y su clase, igual); los poderosos del 1 (`hechizoQueEnsena`, `duelo-amistoso`); los elementales
(`ELEMENTALES[e].hechizo` es «elemental:fuego»: la clase de los maestros, `ensenar`, sin cambios); la abeja (abajo);
el grimorio magnate (el catálogo entero, enteros). **Las partidas guardadas** con los ids de antes («eco-de-orca»,
«centinela», «fuego»…) cargan con los nuevos: cada opción lleva su `antes` (`FUNDIDOS`, `Grimorio.clave`); quien aún
pide por el id de antes (una prueba, un recorrido) lo encuentra. Pruebas: `grimorio.test.ts`, `hechizos.test.ts` («una
partida con los 30 ids de antes carga con los 10 de ahora»).

**El selector** (hasta T82; desde T82, botones y ranges: §Opciones y ranges) (el del mando, `ui/spell-pad.ts`): «Rastrear», «Impulso», «Cuidar» y «Elemental» lo abren como el Cambio
de forma; cada opción con su icono (el del hechizo que era) y su nota bajo el nombre («animales · 30 m», «anda ×1,6»,
«40 m»); la última elegida, marcada. En el duelo, elegir una la lanza en el duelo.

## Opciones y ranges (T82, D107)

Berón (2026-12-11 18:19): «varios hechizos son versiones más potentes de otros… simplifícalos a UN hechizo con
personalización: un botón por opción, uno que selecciona todas y hace toggle, uno de ejecución y, arriba de todos los
botones, un range de extremo a extremo para la intensidad (sustituye a los botones +/− tipo marchas)». Puro en
`magia/domain/ajustes.ts` (`ajustes.test.ts`): `ajustesDe(h, maneras que sabe, especies de la escena)` da sus botones y
sus ranges; la `Eleccion` (marcadas y valores) se cambia con `marcar`, `alternarTodas` y `fijarPosicion`; `efectoDe` la
convierte en su efecto, que **escala de verdad** con el valor.

| Hechizo | Botones (opciones) | Ranges (arriba) | Lo que escala |
| --- | --- | --- | --- |
| **Rastrear** | Personas y **una por especie de animal de la escena** (sin animales, «Animales»); «Todas» | Alcance, 10 m → lo aprendido (2 km entero), logarítmico | el radio del haz y a quién marca (`revelar.filtro`, `claseDe`) |
| **Impulso** | Correr, Nadar; «Todas» | Velocidad, ×1,1 → lo aprendido (×1,8 andando, ×2 nadando) | el paso y el nado durante 20 s (cada uno hasta su máximo) |
| **Cuidar** | Calma (estrés), Compañía (soledad), Salud (forma física); «Todas» | Intensidad, 10–100 % | cuánto baja o sube cada una (`cuidarCuerpo`) |
| **Nutrir** (nuevo) | — | Intensidad, 10–100 % (de un día de comida) | la saciedad (hasta 120 %; bien comida, la magia se recupera al doble) |
| **Elemental** | Fuego, Agua, Aire, Tierra (los que sabe); «Todas» las lanza a la vez en abanico | Intensidad ×0,5–×2 y Alcance 10–90 m | el tamaño de la esfera (al volar, abierta y lo que cae) y hasta dónde vuela (`escalarElemental`) |
| **Talla** | Humana (la cancela), Insecto, Gigante, Colosal (mueven el range) | Talla, **cualquier alto** de 7 cm a 28 m, logarítmico | el alto exacto (`altoDeTalla`: «1.4» en metros) |

- **Los límites salen de lo aprendido**: cada especie sigue enseñando su manera («rastrear:bigotes»), que ya no es un
  botón suelto: abre los botones de lo que marca y sube el máximo del range (la morsa: animales hasta 30 m). Quien lo sabe
  entero (la abeja hechicera, el grimorio magnate) llega a todo. **Partidas guardadas**: los ids de siempre (los de
  antes y «rastrear:eco») siguen valiendo, solo cambian lo que abren.
- **El mando** (`ui/spell-pad.ts`, [menu-arbol.md](menu-arbol.md)): en los casilleros fijos, «Volver», el botón de
  ejecución (con su enfriamiento), «Todas» y una por opción; los ranges, encima de todos los casilleros, de extremo a
  extremo (`.hz-rangos`). Mover un range no redibuja (el dedo no pierde el botón). Lanzar no cierra el nivel.
- Revisados los demás: Volar, Seis manos, el rumbo, el aire y el Cambio de forma no tienen versiones (este último sigue
  con su selector de formas en grupos). **Pendiente**: que el coste suba con la intensidad (hoy, el del hechizo).

![Rastrear en el iPhone 13: el alcance arriba, Personas y una por especie de Galápagos, Todas y Rastrear](../screenshots/t82-rastrear.png)
![Talla con su range: 87 cm, libres; las tallas fijas mueven el range](../screenshots/t82-talla.png)
![Elemental con intensidad ×2 y alcance: las cuatro esferas a la vez](../screenshots/t82-elemental.png)
![Nutrir al 100 %: la saciedad de 77 % a 120 %](../screenshots/t82-nutrir.png)

## La energía mágica, visible (T56, D54)

> «¿qué sistema has colocado de energía mágica? Veo que me impide lanzar más hechizos porque dice estar agotada, pero no
> la veo y tampoco sé cómo se recarga» (Berón, 2026-12-11 03:56)

![La barra de la energía mágica sobre los filtros (55 %, llena en 17 s) e «Impulso» enfriándose (18 s)](../screenshots/t56-energia-enfriando.jpg)

El sistema (de T23 y T31, sin cambios): una reserva de **0 a 1** que se **llena sola en 60 s** al ritmo del cuerpo
(`ritmoDelCuerpo`: bien comida, al doble; con hambre, a un cuarto); cada hechizo **cuesta** una parte (0,15–0,35) y se
**enfría** unos segundos. Ahora **se ve**:

- **La barra** (`ui/spell-pad.ts`, `.hz-energia`; su sitio, `spellLayout().energia`, sobre los filtros): violeta, baja al
  lanzar y sube sola; dice «Energía mágica 55 % · llena en 17 s · ×1,6: comer la acelera» (`textoEnergia`, con pruebas).
  Naranja por debajo del 30 %, o si el hechizo con el selector abierto cuesta más de lo que queda (su coste, una marca
  blanca en la barra).
- **El anillo del conmutador** («Hechizos», también en el modo «Mover»): 5 px (antes 1 px, no se veía), violeta, se
  actualiza dos veces por segundo; naranja por debajo del 30 %.
- **El enfriamiento** de cada hechizo, en su botón (la sombra que se vacía y los segundos; T55, sin cambios).
- **Cuando falta** (`avisoSinEnergia`): «te falta energía mágica: tienes 12 % y cuesta 30 %; se recarga sola y la
  tendrás en 11 s; comer la recarga más deprisa (bien comida, al doble)»; con hambre, «tienes hambre: come…».
- El dominio: `lecturaEnergia(energia, ritmo)` (fracción, ritmo, por segundo y segundos hasta llenarse),
  `Grimorio.ritmo` (el del último `tick`), `lectura`, `faltaEnergia`, `esperaEnergia`; pruebas en `grimorio.test.ts`.

## Seis manos y lo que se ve de cada hechizo (T48)

> «creo que el hechizo de 6 brazos no ha hecho nada» (Berón, 2026-12-10, D39)

![«Seis manos»: cuatro brazos de luz, dos de los hombros y dos de la cintura](../screenshots/t48-seis-manos.jpg)

**Seis manos** (del asílido, «coordina varios mandos a la vez») solo andaba y nadaba ×1,3, sin nada que lo enseñara. Ahora
(efecto `manos`, 30 s; el asílido caza en vuelo atrapando la presa con las seis patas a la vez): **le salen cuatro brazos
de luz** (`adapters/three/brazos-de-luz.ts`: dos de los hombros, alzados, y dos de la cintura, hacia delante, cada uno con
brazo, antebrazo y mano, moviéndose por turnos; gruesos y claros para verse en el móvil, en las dos vistas y volando) y
con ellos hace varias cosas a la vez:

- **En el mundo, trepa con todas**: X «Trepar» sube a lo que mide hasta **5,2 m** (antes 2,6: el doble de manos, el
  doble de alto) y **al doble de rápido**; trepando, los cuatro brazos tiran de ella hacia arriba
  (`EfectosActivos.manos`, `GrimorioJugadora.trepa`, `FreeWalk.startClimb(b, yaw, { maxM, rapidez })`, `climbTarget(…, maxM)`).
- **En el duelo, bloquea y juega a la vez**: los brazos paran solos los tres siguientes ataques (bloquean; el hechizo que
  no se bloquea, lo esquivan) y cada vez juegan con la criatura (descarga de un juego); con un ataque en el aire, ella
  puede a la vez acariciar, jugar, bromear, alabar o premiar mientras ellos paran; si lo lanza con un ataque ya en el
  aire, lo paran en el acto (`DueloAmistoso` `manos`; con un grupo, a todos). En el duelo los brazos se adelantan a parar.

**Lo que se ve de cada uno** (revisado el 2026-12-10 en vivo, iPhone 13):

| Hechizos | Qué se ve | Antes de T48 | Hecho en T48 |
| --- | --- | --- | --- |
| Talla | ella crece o encoge, con el anillo violeta | se ve | — |
| Volar | despega y vuela | se veía (control gravitatorio) | vuelo sencillo (arriba) |
| Cambio de forma (antes «Forma humana») | el selector y, en la forma elegida, el insecto con su pelo, su cara y su camiseta | en ella, solo el anillo (ya era humana) | T54: abajo |
| Lectura del cuerpo, Cuerda de hormigas, Centinela, Brazo raptor, Rastro, Olfato del oso, Bigotes de morsa, Canto lejano, Aullido de la manada, Eco de orca | un haz de luz sobre cada ser a su alcance y cuántos hay | se ve si hay alguien cerca (si no, lo dice) | — |
| Rumbo de la danza | chispas en zigzag hacia su misión | se ve | — |
| Aire de las cumbres | solo el texto con la presión y el oxígeno | **solo texto** | pendiente: un indicador del aire en la esquina |
| Abrigo del grupo, Pelo de abejorro, Fuerza de escarabajo, Unción | el texto y la necesidad en la esquina (calma, compañía, forma) | se lee | — |
| Resorte, Viento en los cercos, Halterio, Hilo de seda, Chorro de ninfa, Cernirse | más deprisa andando o nadando | **casi invisible** (×1,3 apenas se nota; los de nadar, en tierra nada) | un aro de su color gira a sus pies mientras dura (`HechizoEfectos.aura`); los de nadar dicen «se nota en el agua» |
| Seis manos | cuatro brazos de luz; trepa 5,2 m; en el duelo bloquean y juegan | **no hacía nada visible** | arriba |
| Fuego, Agua, Aire, Tierra | la bola, la esfera, el remolino, la roca | solo sobre el mar | en cualquier sitio (abajo) |

## Los elementales: fuego, agua, aire y tierra (T31)

> «con los recién llegados de la iniciación salen juntos a enseñarles hechizos en el aire, sobre el mar: fuego, agua,
> aire y tierra» («para evitar que afecten a la montaña») (Berón, D7); «todos los integrantes deben saber hacer todo»,
> también enseñar hechizos (D1)

> «los hechizos no tienen restricciones de lanzarse sobre el agua; solo te dije la lógica que usaban los maestros para
> enseñar los hechizos de ese modo» (Berón, 2026-12-10, D38)

![«Tierra» lanzada en tierra, dentro de la montaña: la roca queda apoyada en el suelo](../screenshots/t48-elemental-en-tierra.jpg)

`magia/domain/elementales.ts` (puro, `elementales.test.ts`) y su dibujo `adapters/three/elementales.ts`. Cada uno nace en
las manos, vuela recto hacia donde mira quien lo lanza y se abre: el **fuego**, una bola que arde y se abre en llamarada
(40 m de alcance, a 20 m/s); el **agua**, una esfera que se deshace en lluvia; el **aire**, un remolino que se abre en
torbellino; la **tierra**, una roca que se forma despacio y cae. **Se lanzan en cualquier sitio** (T48, D38): en tierra,
dentro de la montaña, en el aire o sobre el agua, sin coste extra ni excusas. Con el mundo de la escena (`Mar`: su agua y
lo sólido, `marDeMundo`; `suelo(x, z, y)` mira solo lo que empieza a esa altura o por debajo, así un piso de arriba no
cuenta) cada uno **se abre en lo primero que toca** (`trayecto`: una pared, el suelo, el agua), antes de tocarlo y por
encima (a su radio: nunca medio enterrado), y **lo que cae** (la lluvia, la roca) cae hasta el suelo o el agua de debajo y
se queda encima: la roca (`restoM` 1,5 m) apoyada, unos 3,5 s, y se va. Nada atraviesa nada y nada se rompe (solo se ve).

**La costumbre de los maestros** (D7, «para evitar que afecten a la montaña»): los enseñan en el aire, sobre el mar. Eso
ya no es una regla del hechizo sino de su clase: `sobreElMar` (antes `seguro`) les dice dónde hacerla (todo su camino,
cada 2 m, sobre agua, a 4 m o más de ella y con lo sólido de debajo a más de su radio y 6 m; y lo que cae, al mar), y la
usa solo `aerial-sanctuary/application/clase-elementales.ts` (`claseSobreElMar`, `claseSegura`). Son hechizos del grimorio
sin maestro fijo (`HECHIZOS_ELEMENTALES`, sin `ensena`): los enseña cualquiera que los sepa.

**La API para T26** (los maestros que los enseñan en el aire, sobre el mar; cualquier integrante, humano o insecto):

```ts
import { ElementalesVista } from "./adapters/three/elementales";
import { ensenar, sobreElMar, type Lanzador } from "@modules/magia/domain/elementales";
import { marDeMundo } from "./grimorio-jugadora";

const elementales = new ElementalesVista(scene);           // una por escena; elementales.update(dt) cada fotograma
const mar = marDeMundo((x, z) => worldAt(x, z), SEA_Y, inHall);   // el mundo: su agua y lo sólido
const quien: Lanzador = { id: "mantis", desde: manos, rumbo: yaw, inclinacion: 0.1 }; // adelante = (−sin, −cos)
const r = elementales.lanzar(quien, "fuego", { mar, grimorio });  // grimorio opcional: si se da, lo paga y se enfría
if (!r.ok) r.por;                                          // solo lo del grimorio (no lo conoce, enfriándose, sin energía)
sobreElMar(quien, "agua", mar);                            // la costumbre de los maestros: ¿es buen sitio para la clase?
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
![Las cuatro páginas del grimorio magnate abierto en el santuario 3: los 29 hechizos de entonces (hoy 10, T56)](../screenshots/t45-grimorio-magnate.jpg)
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
los santuarios y en el espacio. Cada hechizo sigue pidiendo lo suyo: energía y enfriamiento; la talla, donde cabe (en el 1
y en las naves, nunca); volar, en el 1 y el 3 (en el espacio ya flota); los elementales, en cualquier sitio (D38). La partida guarda solo lo aprendido: al quitarlo vuelve a sus hechizos. Una partida
cargada no cambia el ajuste (`withMagnate` en `boot.ts`, `SettingsStore.load`).

**Todo hechizo nuevo entra solo**: el grimorio magnate es el catálogo entero (`HECHIZOS`), hoy **10** (T56; antes 30),
enteros, con todas sus opciones (las 10 de Rastrear, las de Impulso, Cuidar y el Elemental). `hechizos.test.ts` lo garantiza: todo hechizo que exporta
el catálogo (suelto o en lista) está en `HECHIZOS`, los de los encargados, los poderosos y los elementales también, y
**ningún archivo de `src` define un `Hechizo` fuera de `magia/data/hechizos.ts`**.

En el espacio (`main.ts`) el grimorio va en el mando de cada escena (desde el 2026-12-16, Berón: «los controles son
globales»; antes, solo con el magnate): con el magnate, todos los hechizos; sin él, los que conoce. Sus efectos se dicen,
no se dibujan (cada sala es su propia escena). Igual en el Sol (`santuario-sol.ts`: ya vuela; sus efectos se dicen) y
en el microcosmos (el grimorio del santuario que la lleva, `MicroHost.grimorio`; su reloj sigue corriendo dentro).

## Volar (T45; sencillo desde T48)

> «vamos a quitar el cambio de gravedad, nos quedamos con un volar más normal y fácil de usar» (Berón, 2026-12-10, D40)

![Volando con el mando de T48: A «Subir», X «Bajar», ZR «Posarse» (quitado en T56), B «Acelerar», L/R la marcha](../screenshots/t48-volar.jpg)

`magia/domain/vuelo.ts` (`alLanzarVolar`, `MANDO_VUELO`, con pruebas) y el vuelo de la escena,
`aerial-sanctuary/domain/vuelo-libre.ts` (`VueloLibre`, con pruebas; sustituye al control gravitatorio, que se quitó):

- **Lanzarlo lo activa y despega** (T54: es un hechizo de estado, sin límite de tiempo): del suelo o del agua sube sola
  unos 2 m (`VUELO.despegueM`; del agua, primero sale de ella) y el grimorio se cierra solo, para que A y X sean ya los
  del vuelo.
- **En el aire**: el joystick «Moverse» la lleva en horizontal hacia donde mira la cámara; **A mantenido sube**, **X
  mantenido baja**; B «Acelerar» y L/R las marchas x1, x3, x6, x9 (como antes: 8 m/s en x1, 5 m/s arriba o abajo).
  Elegido así porque en el móvil subir y bajar con dos botones juntos del anillo de «Mirar» es lo más directo y no hay
  que soltar nada para quedarse quieta en el aire (con «subir con A, bajar soltando» habría que tener A pulsado todo el
  vuelo).
- **No se apaga al tocar el suelo ni bajo el agua** (T54, D49): bajando, al tocar un suelo, el terreno o lo alto de algo
  **sigue volando a ras** (se desliza sobre ello, sin atravesarlo: `VueloLibre` sin `posar`); en el agua **sigue volando
  dentro**, a la mitad de su velocidad (`VUELO.aguaX`), con la máscara y la vista bajo el agua, sin atravesar el fondo.
- **Sin ZR** (T56, Berón 2026-12-11, D51: «no entiendo para qué sirve ZR; si quiero dejar de volar simplemente lo cancelo
  en el grimorio»): fuera «Al suelo» (T54). ZR queda libre en el aire como en el suelo (su marca atenuada: el mando no
  cambia de forma ni deja huecos). Si con el hechizo activo queda de pie (un salto de sitio), **A «Subir»** la vuelve a
  subir, gratis.
- **Cancelarlo, la única manera de dejar de volar**: pulsar «Volar» otra vez en los hechizos (encendido, «✓ Volar»): si
  vuela, baja hasta posarse (andando o nadando) y el hechizo se apaga; posada, solo se apaga (A vuelve a «Saltar»).
  Gratis, aunque se esté enfriando.
- **Sin cambio de gravedad**: su arriba es siempre el del mundo. Contra una pared o bajo el techo de la nave se para y se
  desliza a lo largo; no se pega ni anda por paredes ni techos, y nada se atraviesa (subpasos de ≤ 2 m, contados en
  tiempo).
- **El mando** (disposición de T33 sin cambios: solo cambian los nombres de botones que ya estaban): en el suelo A
  «Saltar» (con el vuelo activo, «Subir»), X «Trepar», ZR libre; en el aire A «Subir», X «Bajar» (`MANDO_VUELO`,
  `MANDO_POSADA`), ZR libre (T56), B «Acelerar», L/R «Marcha».
- **Igual en el 1 y en el 3** (`src/sanctuary-one.ts`, `src/aerial-sanctuary.ts`: `vuelo`, `frameFly`, `endFlight`,
  `refreshPad`/`refreshFlyPad`); la figura vuela quieta, a impulsos ([vuelo-impulsos.md](vuelo-impulsos.md)).

**Quién vuela**: en el 3, ella desde la recepción (los humanos del 3 vuelan); en el 1, solo con el grimorio magnate. Las
alfombras y los helicópteros siguen siendo transporte, no hechizo. Lo que hacía el control gravitatorio aparte de volar:
[gravedad-s3.md](gravedad-s3.md) §Quitado (T48).

## La forma humana (T44) y la abeja hechicera de nivel 3 (D34)

El hechizo con que los insectos gigantes toman forma humana dentro de la montaña (D7; antes un dato suelto en
`aerial-sanctuary/data/maestros.ts`) es un hechizo del catálogo: desde T54 el **Cambio de forma** (`CAMBIO_DE_FORMA`,
`cambio-de-forma`; `FORMA_HUMANA` queda como su otro nombre, el que usan los maestros y la abeja; santuario 3, 1,5 s; en el
duelo, esquiva). Lo usan los maestros en las compuertas y la abeja colosal para tomar la forma humana y entrar en los
pisos, y para deshacerla al salir (sus jornadas no cambian: `data/maestros.ts` reexporta `FORMA_HUMANA`). **La abeja nace hechicera de nivel 3** (D34,
[pupa-abeja.md](pupa-abeja.md)): su grimorio (`grimorioDeAbeja`, `aerial-sanctuary/domain/abeja-miembro.ts`) es este
catálogo con los de los santuarios 1 a 3 conocidos **enteros** (T56, D53: «una hechicera puede usar el hechizo en todo
su potencial»: hoy los 10, con todas sus opciones, también el eco de la orca y los bigotes de la morsa del 1; antes, los
24 del 3), sin copias: uno nuevo entra solo; sus «niveles» son los santuarios.

## Hechizos de estado y el Cambio de forma (T54, D49)

> «Para el vuelo debe haber un botón para desactivar, de modo que no deja de volar ni aunque toque suelo ni aunque esté
> bajo el agua; volar es un hechizo del grimorio, se podría ahí hacer clic de nuevo sobre el hechizo para cancelarlo;
> podría ser igual con el cambio de tamaño: serían hechizos de estado que no tienen límite de tiempo. El hechizo de
> forma humana también serviría igual, y además se debe cambiar: es un cambio a cualquier forma, no solo la humana; al
> hacerle clic debería servir como un selector, mostrando las formas posibles. Sería ideal que se conserven detalles…»
> (Berón, 2026-12-10 19:03)

![El selector del Cambio de forma, con la abeja tomada («ahora») y «Humana» para volver](../screenshots/t54-selector-formas.jpg)
![El avispón en forma humana (1,85 m) junto a Karen: antenas, cara amarilla, ojos compuestos, cutícula pardo y amarilla,
alas plegadas a la espalda y el abdomen con su banda](../screenshots/t54-maestro-forma-humana.jpg)
![Doménica en forma de abeja: su pelo lavanda, su cara (piel, ojos, labios) y su camiseta verde en el tórax; el abdomen
con sus bandas, las alas, las antenas y los ojos compuestos de la abeja](../screenshots/t54-domenica-forma-abeja.jpg)

**Desde T85 (D109)** una persona en cualquier forma sigue siendo ella: su cabeza con su cara y su pelo, su piel, su ropa
y manos de cinco dedos, con la postura y las extremidades de la especie ([morfologia.md](morfologia.md) §T85); las
entrenadoras del 3 vuelan en su forma propia. La captura de arriba es de antes.

**Hechizos de estado** (`Hechizo.estado`: **Volar, Talla y Cambio de forma**; `hechizos.test.ts`): sin límite de tiempo.
`Grimorio.alternar(id, valor?)` los **activa** (paga su energía y se enfría, como `lanzar`) o, si ya están activos, los
**cancela** (gratis, aunque se estén enfriando o falte energía: nunca se queda nadie atrapado en un estado);
`cancelar`, `activo`, `valor` (la forma tomada) y `activos`. `lanzar` (el duelo) no toca el estado. Una partida con
«forma-humana» aprende «cambio-de-forma» (`RENOMBRADOS`). El estado no se guarda en la partida (al cargar, todo apagado).

**En el grimorio** (sin tocar el mando, que rehace T55): un hechizo de estado activo sale como **«✓ Volar»**, «✓ Talla»
o, el Cambio de forma, con la forma que tiene (**«✓ Abeja»**); su nombre accesible empieza por «ACTIVO: púlsalo para
cancelarlo» y su icono lleva un **disco verde con una marca** (`ui/spell-icons.ts` `marcarActivos`). **Pulsarlo otra vez
lo cancela** (el Cambio de forma abre su selector, donde la forma natural, «Humana: vuelves a tu forma», lo cancela). Al
cambiar, el grimorio abierto se vuelve a poner (`GamePad.refreshGrimorio`).

**El Cambio de forma** (`magia/domain/formas.ts`, `data/formas.ts`; `src/grimorio-jugadora.ts`; `ui/selector-formas.ts`):
pulsarlo abre un **selector** arriba (sin tapar el mando) con las formas posibles para quien lo lanza (`formasPosibles`:
**su forma natural primero**, luego la **humana** y los **17 insectos de la nave**, las especies de los maestros), cada
una con dos colores de muestra, la de ahora marcada; × o Escape lo cierran sin cambiar. Elegir otra forma la toma (paga
0,2 y se enfría 6 s); elegir la natural lo cancela (`alElegirForma`). Para Doménica y cualquier integrante: los insectos
ven su especie primero y luego la humana. **Por qué estas** (T54): las que tenían cuerpo en la librería de morfología. **T78 (D99)**: todas las especies de la librería (abajo, §Las formas de todos los animales). Con la forma de insecto, su figura es ese insecto del largo de su estatura por su talla
(`adapters/three/forma-figura.ts`), animado con su gesto (anda, vuela, calma; en el agua, el de su especie) y la cámara a la
altura de sus ojos (`GrimorioJugadora.ojo`). En las naves no cambia (cada sala es su escena).

**Conserva rasgos de quien la toma** (`fauna/data/morfologia/rasgos-forma.ts`, [morfologia.md](morfologia.md) §T54):

| Quien | Toma | Conserva |
| --- | --- | --- |
| Una humana (Doménica) | un insecto | **su pelo** (color y largo: casquete, sienes y melena), **su cara** (la cabeza del color de su piel, con sus ojos y sus labios delante) y **su ropa** (el tórax del color de su camiseta); el abdomen, las alas, las antenas, los ojos compuestos y las patas son de la especie |
| Un insecto (un maestro, la abeja) | la humana | es su insecto-humano a 1,85 m: sus antenas, sus ojos compuestos, su cutícula (colores, bandas, puntos), sus alas a la espalda y lo propio de su especie (la tabla de morfologia.md) |
| Un insecto | otro insecto | los colores de su cutícula sobre el cuerpo del otro (`insectoConColoresDe`) |

**Volar con el hechizo activo**: arriba, §Volar.

### Las formas de todos los animales (T78, D99)

> «los nuevos animales se deben incorporar al hechizo de cambio de forma» (Berón, 2026-12-11)

Las formas **salen de la librería de morfología** (`magia/data/formas.ts` `FORMAS`, de `MORFOLOGIAS`), no de una lista a
mano: **90** con la humana (los 17 insectos de la nave; del 1, los poderosos, los maestros, el cerdo, la gallina, la
anaconda y la fauna; del 2, sus maestros —el pulpo, la hydra, el tardígrado, la hallucigenia y los diez de T72— y la
fauna abisal; del 3, fuera, la fauna de Galápagos desde T81). `formas.test.ts` falla si una especie de la librería
no es forma ni dice por qué. **Quedan fuera** (`SIN_FORMA`): las **larvas, pupas y ninfas** (30: no son un cuerpo adulto;
su adulto sí está), las **hembras** del íbice, el markhor y el bharal (la forma es la especie) y, desde T81, **los mamíferos y aves del Karakórum** (`RETIRADAS_S3`: su morfología sigue en la librería, pero ya no viven en ningún santuario).

En el mando van en **grupos**, un nivel más del menú árbol ([menu-arbol.md](menu-arbol.md)): su forma (Humana) y
**Insectos** (17), **Tierra** (el 1, 30), **Agua** (el 2, 24) y **Alturas** (el 3 fuera: los 9 de Galápagos desde T81); el grupo con la forma de
ahora, encendido. Nombres cortos para el botón (`CORTO`; el entero, sin paréntesis, en lo que dice: «tomas la forma de
tiburón de Groenlandia»). Cada forma con dos colores de su paleta.

**Cómo se ve**: un insecto, del largo de su estatura por su talla y con sus rasgos (pelo, cara, ropa), como en T54; **otra
especie, tal cual** (sin rasgos suyos: pendiente) y con su **medida mayor** (el pulpo con sus brazos, la ballena con su
cola) igual a su estatura por su talla, para que ninguna tape la escena (`adapters/three/forma-figura.ts`). Se anima con
el gesto de su especie (andar, volar, nadar, calma; la animación de vuelo es de T79). Su vista, a media altura como en
los insectos.

![Formas nuevas en el santuario 3: pulpo, cerdo, orca, leopardo de las nieves, rape abisal, anaconda y la mantis con su pelo](../screenshots/t78-formas-nuevas.jpg)
![El grupo «Agua» del Cambio de forma en el grimorio de 4 filas, con el pulpo tomado](../screenshots/t78-grimorio-formas-agua.jpg)

### API para el mando (T55)

`GrimorioJugadora.pad()` devuelve un `PadGrimorioEstado` (`src/grimorio-jugadora.ts`), un `PadGrimorio` con más:

```ts
const g = grimorio.pad();                 // lo que ya recibe GamePad.use({ grimorio })
g.conocidos();                            // los lanzables, en el orden del catálogo (los activos con «✓» en su nombre)
g.estado(id);                             // { fraccion, falta, listo, activo }: un activo siempre está listo (para cancelarlo)
g.deEstado(id);                           // ¿es de estado? (Volar, Talla, Cambio de forma)
g.activo(id); g.activos();                // cuáles están activos ahora
g.lanzar(id);                             // activa o cancela uno de estado; el Cambio de forma abre su selector
g.opciones("cambio-de-forma");            // OpcionForma[]: { id, nombre (≤ 9 letras), clase, natural, actual, etiqueta }
g.elegir("cambio-de-forma", "abeja");     // toma esa forma; la natural («humana») lo cancela
```

**Enganchado en el mando (T55)**: el modo hechizos (`ui/spell-pad.ts`) pone un botón por hechizo de `conocidos()`
(agrupado por su `mundo`/`estado`: los activos conservan su hechizo entero, solo cambian nombre y efecto), dorado si
`activo(id)`; el Cambio de forma abre el selector del propio mando con `opciones()` (cada forma con sus dos colores,
`colores`; ninguna donde la forma no cambia, las naves) y elige con `elegir`. El de `ui/selector-formas.ts` queda para
`lanzar` sin el mando. En el santuario 3 las pruebas tienen
`codeshipS3.grimorio.activos`, `.forma`, `.formas` y `.elegirForma(id)`.

## La formación (T78, D102) y la tabla periódica (D99)

> «en el botón de rastrear se muestran las opciones pero no las consigo entender por el nombre, quizás nos falta una
> modal de formación que muestre los hechizos como un árbol siendo que imagino que algunos hechizos dependen de otros y
> se van desbloqueando siguiendo las ramas… al hacerles clic vemos su descripción»; «la idea original era que el
> grimorio muestre la estructura de la tabla periódica pero quizás es demasiado?» (Berón, 2026-12-11)

**Decisión**: el grimorio sigue siendo el **menú árbol** de casilleros fijos (para lanzar rápido, bajo el pulgar; ahora
con 4 filas); la **tabla periódica** vive en la ventana **Formación**, donde se ven todos a la vez: ponerla en los
casilleros devolvería el «Todos» que D69 quitó y movería los botones bajo el dedo.

- **Dónde**: en la raíz del grimorio, el casillero verde **Formación** tras los catálogos. Ventana a pantalla completa
  (como Misiones: cabecera con × de 44 px, Escape la cierra; el mando, el menú y la esquina se ocultan debajo).
- **La tabla** (`magia/domain/formacion.ts` `tablaDeFormacion`): **columnas = familias** (los catálogos: Estado, Mundo,
  Cuerpo, Elementos, cada uno de su color) y **filas = nivel** (lo hondo de su rama). Cada casilla, un símbolo de dos
  letras como un elemento (Ta Talla, Vo Volar, Ec Eco) con su nivel en la esquina y su nombre. Líneas de lo que pide a lo
  que abre (doradas si tiene los dos). **Dorada**: lo tiene; **borde a trazos**: al alcance (tiene lo que pide, o es
  raíz); **apagada**: lejos.
- **Al tocar una**: su nombre entero y lo que hace en dos palabras, si la tiene, **qué hace** claro («Marca con un haz de
  luz a todos los seres a menos de 150 m, durante 15 s…»), **quién la enseña** («la manada de orcas, poderoso del
  santuario 1, al quedar vinculados en su duelo amistoso»; «el pulpo, de los maestros del santuario 2»), de dónde sale
  (lo de su especie) y su **rama** (de qué viene y qué abre). Texto llano, sin tarjeta (D70).
- **El árbol (nuestro, ficción)** (`magia/data/formacion.ts`): raíces Talla, Rastrear, Impulso y Cuidar. **Volar ←
  Impulso**, **Cambio de forma ← Talla**, **Seis manos ← Impulso**, **Rumbo de la danza ← Rastrear**, **Aire de las
  cumbres ← Volar**, **Elemental ← Volar** (los maestros lo enseñan en el aire, sobre el mar). Las opciones, por reglas (una
  nueva entra sola): Rastrear, una rama por lo que marca (personas, animales, todos) de más cerca a más lejos; Impulso,
  tierra o agua, de menos a más; Cuidar, una por necesidad; Elemental, tierra → agua → aire → fuego; Talla, Gigante →
  Colosal e Insecto; Cambio de forma, sus cuatro grupos. `formacion.test.ts` comprueba que no falta ningún hechizo ni
  opción. **Hoy solo guía**: aprender no exige la rama (los maestros enseñan lo suyo como antes).
- **Rastrear en el grimorio** (D102): sus opciones se llaman por **lo que marcan** («Personas», «Animales», «Todos») con
  su **alcance debajo** («150 m»), ordenadas así; toda opción enseña bajo su nombre su nota («4,4 m», «anda ×1,6»). El
  nombre de su especie («Eco de orca») sigue en lo que se lee y en la Formación.

![La formación en el iPhone 13: la tabla y «Eco de orca» tocado; Rastrear en el grimorio por lo que marca](../screenshots/t78-formacion-movil.jpg)
![La formación en escritorio: Estado, Mundo, Cuerpo y Elementos como bloques de la tabla periódica](../screenshots/t78-formacion-escritorio.jpg)
![Rastrear en el grimorio: Personas, Animales y Todos con su alcance](../screenshots/t78-grimorio-rastrear.jpg)

## Abismo y Luz: salir nadando al fondo (T105, D137)

> «los hechizeros tienen hechizos para respirar bajo el agua y soportar la presión de las profundidades de modo que
> debería poder ir directamente, también tienen el hechizo de hacer luz con lo que podría ver sin problema» (Berón,
> 2026-12-14)

No existían: se crearon en el catálogo compartido (`data/hechizos.ts` `ABISMO`, `LUZ`; efectos `abismo` y `luz` en
`domain/efectos.ts`). **Ficción** contra la **física real** del fondo (`domain/abismo.ts` `peligrosDelAgua`, con pruebas):

| Peligro (real) | En la fosa (7 434 m) | Fuente | Lo contrarresta |
| --- | --- | --- | --- |
| Sin aire: los pulmones no sacan el oxígeno del agua | — | branquias; respirar líquido, Kylstra 1966 | Abismo |
| Presión: ~1 bar cada 10 m + 1 | ~744 bar (el récord humano con heliox, 534 m ≈ 54 bar) | Yancey et al. 2014 (TMAO de los peces hadales); Comex Hydra 8 | Abismo |
| Frío: hipotermia bajo ~20 °C de agua | −0,05 °C | DeVries 1971 (glucoproteínas anticongelantes) | Abismo |
| Oscuridad: no llega el sol bajo ~1 000 m | total | zona afótica; Martini y Haddock 2017 (bioluminiscencia) | Luz |

- **Nuestro (D53, el mínimo)**: respirar, la presión y el frío son **un** hechizo, «Abismo» (hacen falta los tres a la
  vez para salir); «Luz» es otro porque sirve en cualquier sitio oscuro. Los dos eran **de estado**; desde T117 (D155)
  Abismo es **pasivo** (ver «Los pasivos») y la Luz sigue de estado (se paga al encenderla y se apaga gratis). En la formación: Abismo ← Impulso, Luz ←
  Rastrear.
- **Al salir nadando** (la compuerta de arriba del 2, [santuario2.md](santuario2.md) «Las compuertas»): los que faltan se
  lanzan solos (`GrimorioJugadora.activarEstados`); si no los sabe, **los maestros del 2 se los enseñan allí** (nuestro).
  Si falta energía, lo dice y no sale.
- **Lo que se ve**: «Luz», desde D10 dos conos desde sus ojos (abajo, §Luz de los ojos y Ecovisión; antes, una bola de
  luz sobre su hombro que alumbraba ~30 m); en el fondo, en la esquina, un indicador por hechizo con lo que contrarresta
  («✓ Abismo · respiras · 744 bar · −0,05 °C», «✓ Luz · de tus ojos ×1 · 60 m», y «✓ Ecovisión · eco · 150 m» si está).

![Volar a la compuerta de arriba (su botón naranja, Y «Compuerta»); a nado en el fondo de la fosa con la Luz y el indicador; el cartel de la compuerta visto desde el centro de la nave](../screenshots/t105-salir-nadando.jpg)

## Luz de los ojos y Ecovisión (D10)

> «El fondo marino se veía mejor en el submarino que con el hechizo de luz. Quizás la luz debería provenir de los ojos? Y
> con la intensidad del submarino? En realidad podría también ser un hechizo con range para la intensidad y alcance;
> quizás hay otras formas de ver en las profundidades? Por detección de calor o de ondas o similar? Y con ello recrear
> visualmente?» (Berón, 2026-12-15 00:19)

- **La Luz sale de sus ojos** (`adapters/three/luz-hechizo.ts`): dos focos y sus dos conos visibles hacia donde mira (el
  rumbo y el cabeceo de la cámara), un poco abiertos (0,09 rad cada uno, nuestro) como los dos grupos de focos del
  submarino. Por defecto, **los focos del DSV Limiting Factor** (`limiting-factor.ts` `FOCO`, compartido: 0xe8f2ff,
  200 cd, 60 m, 0,42 rad, penumbra 0,5, caída 1,5; el mismo cono aditivo, `conoVisible`). En primera persona la punta
  de los conos queda 1,5 m detrás de sus ojos: la cámara está dentro y ve el agua iluminada alrededor, como desde la
  cúpula; en tercera, salen de su cara y se ven sus ojos encendidos. En la nave también (desde los ojos de su figura).
- **Sus ranges** (`domain/ajustes.ts`, como el Elemental; con pruebas): **Intensidad** ×0,25–×2,5 (×1 = el submarino) y
  **Alcance** 10–120 m (60). Pulsarla abre su panel con los dos ranges y «Encender» / «Apagar»; los ranges valen al
  momento con la luz encendida (`GrimorioJugadora.efectoActivo`, que el fondo lee cada fotograma).
- **Ecovisión** (`data/hechizos.ts` `ECOVISION`, en `HECHIZOS`, santuario 2, de estado; `domain/eco.ts` con pruebas;
  `adapters/three/eco-vision.ts`). **Real** la ecolocalización: el sonido va a ~1 500 m/s en el agua de mar (Del Grosso
  1974); el clic del cachalote, ~236 dB re 1 µPa (Møhl et al. 2003); el delfín mular detecta con su sonar una esfera de
  7,62 cm a ~113 m (Au y Snyder 1980). **Ficción** el hechizo. **Nuestro** lo visual: cada pulso toma una foto de lo que
  hay a su alcance —el fondo en anillos de puntos (`anillosEco`: igual de juntos en pantalla cerca y lejos; puntos de
  más en las paredes; más brillantes en las curvas de nivel, cada 10 m) y cada animal como una nube ámbar sobre su
  silueta— y cada punto se enciende cuando vuelve su eco (2d / v) y se apaga en ~2,6 s; la onda que se ve va a 200 m/s
  (a 1 500 m/s no se vería avanzar). Ranges: **Alcance** 20–400 m (150; logarítmico) e **Intensidad** ×0,5–×2 (el brillo
  y lo que tarda en apagarse). En el fondo, el terreno de la fosa y su fauna; en la nave, los seres de alrededor y (T129) la nave misma.
- **T129 (2026-12-15) la nave también da eco**: en la nave del 2 no hay terreno, así que cada pulso lanza rayos repartidos
  por igual en todas las direcciones (`direccionesEco`, espiral de Fibonacci; hasta 4 600) y cada uno vuelve de lo primero
  que toca a su alcance (`ecosDeFormas`, `impactoEco`, `cercaDelEco` en `domain/eco.ts`, con pruebas): **la pared** de la
  esfera (vista desde dentro), **las burbujas** de aire y **las esferas** del sistema solar (donde están ahora; desde dentro
  o desde fuera) y **lo construido** de alrededor (las cajas de los pisos y paredes, `mundoVuelo`). Se pintan como el fondo
  (azul, más brillantes en las curvas de nivel cada 10 m): cerca más juntos, lejos más separados, como un sonar. La escena
  los da por `GrimorioEntorno.ecoFormas` (`src/aerial-sanctuary.ts`, solo en el 2) y `EcoFuentes.formas`.

![Ecovisión en la nave: la pared de la esfera y un piso con su burbuja, sin y con el hechizo](../screenshots/t129-ecovision-nave.jpg)

- **El calor no sirve**: el agua absorbe el infrarrojo en centímetros (la guía del fondo lo dice; `LUZ_HADAL.infrarrojo`).
- **Quién la enseña**: los maestros del 2 al salir nadando por la compuerta de arriba (no la lanzan: se enciende en los
  hechizos); en la Formación, Ecovisión ← Luz («primero ver con luz, luego sin ella»).
- Arreglo de paso: tras una compuerta el reloj del grimorio seguía parado (la nave no corre), así que la Luz apagada en
  el fondo no se podía volver a encender; ahora corre (`GrimorioJugadora.pasaElTiempo`).

![La Luz de los ojos en primera y en tercera persona, y el submarino en el mismo sitio](../screenshots/d10-luz-ojos.jpg)
![Ecovisión: el fondo en puntos, un pez en ámbar; con la Luz al máximo (×2,5, 120 m)](../screenshots/d10-ecovision.jpg)

- **H6 (2026-12-15) el eco sobre el cuerpo**: un ser con su malla (`EcoBlanco.objeto`: el pez borrón y el Ichthyotitan del
  fondo) recibe puntos repartidos por área sobre su superficie (`muestrearSuperficie`, con su pose), del tamaño del paso
  entre ellos; si su lado cercano está al alcance, se enciende entero (lo de más allá, al final del pulso). Las personas
  (`humano`), la silueta de un cuerpo de pie (cabeza, tronco, brazos y piernas), no una bola. Los cuerpos con malla van
  primero (los muchos peces no los dejan fuera).

## Ecovisión en todas partes (2026-12-16)

> «He ido a la sabana y no podía utilizar hechizos»; «he utilizado ecovisión en los casquetes y me ha parecido que los
> animales no se llenaban de luces»; «he hecho eco en el reino de las nubes y no he visto que se pongan luces sobre el
> dragón ni el terreno, ¿es posible arreglar el hechizo de eco para que funcione en todos lugares/plataformas y
> criaturas?» (Berón, 2026-12-16)

- **Qué estaba roto**: el grimorio pasaba al eco los seres como puntos de 1,2 m a 0,5 m del suelo, sin su malla (dentro de
  un oso ×2 sus puntos quedaban tapados por él), sin suelo (solo el fondo del 2 lo daba) y las formas solo en la nave del
  2; la sabana no tenía grimorio.
- **El suelo** (`magia/domain/eco-escena.ts` `alturaEco`, con pruebas): sin cableado, el de su `mar` (el mismo de los
  elementales: terreno, hielo, pisos, nubes andables, lo alto de cada cosa y el agua si está por debajo de ella; bajo el
  agua, el fondo; en el vacío bajo el reino, nada). `GrimorioEntorno.ecoSuelo` lo cambia (la nave del 2: sin suelo).
- **Las formas**: en toda escena, las cajas sólidas de alrededor (`cajasDeEco`, las 160 más cercanas a su alcance; cada
  rayo las prueba todas); la sabana, sus kopjes (esferas) y sus árboles (cajas).
- **Los seres sobre su cuerpo**: `GrimorioEntorno.seres` lleva su `objeto` y su largo real (`blancoDeSer`: con malla, sobre
  ella; una persona, su silueta; un animal sin malla, el elipsoide de su largo con los pies en el suelo); `ecoSeres`, los
  cuerpos que solo oye el eco (`cuerpoDeObjeto`: la anaconda, los cerdos, el dragón, el quetzal, la paloma, las abejas, el
  kraken y el cangrejo); `ecoCuerpos`, las mallas instanciadas de los rebaños y del pool de esqueletos
  (`muestrearInstancias`, `cuerposInstanciados`): cada copia a su alcance, un punto cada 0,3 m. Las mallas instanciadas
  dentro de un cuerpo también (la nube del dragón son bolas): sin los puntos que caen dentro de otra bola (no se verían).
  Un cuerpo mayor que dos veces el alcance toma 4× puntos y se queda con los más cercanos (su lado cercano se llena).
- **Pegados al cuerpo**: cada punto de un ser con malla guarda su ancla (su malla, su copia, su punto local) y la sigue cada
  fotograma mientras brilla (el dragón vuela a ~370 m/s batiendo alas de 3,9 km: su eco se quedaba en el aire).
- **Se ve sobre lo claro**: los puntos se mezclan con su alfa (no sumando: un azul sumado a la nieve blanca no se veía).
- **La sabana** (`s1-segunda-area.ts`, `sanctuary-one.ts` `entornoArea2`): el mismo grimorio del 1 se muda a su escena
  (`GrimorioJugadora.cambiarEscena`: lo que sabe, su energía y lo activo siguen) con su mando de hechizos; «Volar» sube y
  baja con A/X (mantener), la Talla sube sus ojos (`tallaSinFigura`: va en primera persona, sin Cambio de forma, y lo dice).
- **Dónde no**: el 6 (las naves: cada sala es su escena) lo dice al encender el eco (`sinEco`); el 8 aún no tiene grimorio.
- **La guarda** (`magia/data/eco-areas.ts` `ECO_AREAS`, `eco-areas.test.ts`): una fila por área del catálogo (`AREAS_DE_NIVEL`);
  la prueba lee la escena de cada una y exige que dé suelo, formas y seres con cuerpo, y que el grimorio los pase.
- **Rendimiento**: todo se pide una vez por pulso (cada 1,5–4,6 s); topes: 5 200 puntos de suelo, 4 600 rayos, 160 formas,
  16 000 puntos de seres (7 000 de rebaños), 2 500 por cuerpo.

![El eco en los casquetes (el hielo y un oso lleno de luces), en la sabana (con sus hechizos) y en el reino (sus pisos y el dragón)](../screenshots/eco-en-todas-partes.jpg)

## Los pasivos (T117, D155)

> «el hechizo que te comenté para respirar bajo el agua o aguantar la presión son hechizos pasivos, quizás necesitamos
> una sección en el grimorio que los recoja, una vez aprendidos se mantienen indefinidamente» (Berón, 2026-12-14)

- **La regla** (`Hechizo.pasivo`, `domain/grimorio.ts`, con sus pruebas): aprendido, un pasivo **queda activo para
  siempre**: no se lanza, no gasta energía, no se enfría y no se cancela (`activo` es «lo conoce»; `lanzar` y `alternar`
  no hacen nada y no cobran; `cancelar` da false). Como lo aprendido se guarda en la partida, sigue activo al cargarla.
  `Grimorio.pasivos`: los que conoce.
- **Cuáles**: **Abismo** (respirar el agua y aguantar la presión y el frío; coste 0, sin enfriamiento). Ningún otro
  hechizo del catálogo es pasivo por naturaleza (las resistencias de las especies, como el Tonel del tardígrado o el
  Vellón, son opciones de Cuidar que se lanzan: **nuestro**). La **Luz** es **activa**: de estado, se enciende y se apaga.
- **Su sección**: el catálogo «**Pasivos**» del mando de hechizos (`ui/spell-pad-model.ts` `CATALOGOS`, un infinito por
  icono), entre Estado y Mundo, y su columna en la Formación. Pulsar un pasivo solo dice que está siempre activo; sale
  con ✓.
- Al salir nadando, si no sabe Abismo, los maestros del 2 se lo enseñan y ya queda para siempre; solo se lanza la Luz.

## Se guarda

En la partida del santuario 3 (`AerialState.grimorio`, `saves/domain/aerial-state.ts`): los hechizos que conoce y su
energía. Una partida de antes del grimorio aprende al cargarse los hechizos de los insectos ya superados. En la del 1
(`TerrestreState.grimorio`, T22): los hechizos que enseñan sus seis poderosos al quedar vinculados en el duelo amistoso
(`HECHIZOS_PODEROSOS_S1`: Rastro, Olfato del oso, Bigotes de morsa, Canto lejano, Aullido de la manada, Eco de orca;
[duelo-amistoso.md](duelo-amistoso.md) §Santuario 1); una partida con poderosos superados de antes los aprende al cargarse.

## Pendiente

- T56: en la talla «Insecto» (7 cm) la cámara de espaldas la ve de cintura arriba (sus piernas quedan bajo el plano
  cercano de la cámara o la esterilla); su paso sigue siendo el suyo (cruza el suelo a 1,4 m/s, como a su talla).

- T54: el estado de los hechizos (volar, talla, la forma) no se guarda en la partida; las formas de vertebrados (el oso,
  el lobo, las aves) en el Cambio de forma; con la forma de insecto, su paso y sus choques siguen siendo los suyos (como
  con la talla).
- Los hechizos como ayuda del reto de su especie en los puestos (hoy hacen lo suyo en el mundo y en el duelo).
- La energía mágica en julios y elementos, como en Cold Sanctuary (hoy, una reserva de 0 a 1 que llena el tiempo al ritmo
  de lo saciada que está).
- Que un elemental toque algo (encender, apagar, mover): hoy solo se ve (en cualquier sitio desde T48).
- Un grimorio común a todas las partidas de los santuarios (hoy, el de cada nivel; el magnate es común a todos).
- Iconos propios de los hechizos de los poderosos y los elementales (hoy, una estrella).
- En el 1, que alguien enseñe a volar (hoy, solo con el grimorio magnate); ¿o se aprende en el 3 con el puesto 6, el
  vuelo parabólico?
- La talla de la jugadora: su paso y sus choques a su nueva talla.
- T78: las formas que no son insectos, sin rasgos de quien las toma; ¿la formación debe **exigir** la rama para aprender
  (hoy solo guía)? Pregunta para Berón.
