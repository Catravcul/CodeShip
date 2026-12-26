# Santuario 1, segunda área: la sabana del Serengeti (K7, B6; sustituye a la tundra de K5)

> Berón, 2026-12-15 22:47: «la idea de separar sanctuary1 en áreas sería tener el área polar y un área más
> representativa de la tierra, quizás la savana africana? O la selva amazónica? O la india? U otro lugar?».

**Nuestro, propuesto a Berón.** La sabana del Serengeti (Tanzania): lo más «tierra» y lo más distinto del hielo del 1,
del agua del 2 y del aire del 3; su fauna y la gran migración están de lo más documentadas y se ven de lejos. Sustituye a
la tundra de Wrangel de K5 (el mamut y el lemming, retirados: [santuario1-tundra.md](santuario1-tundra.md)). La primera
área del 1 la rehace otro agente como área polar (sin la isla de tierra).

![K7 en vivo (iPhone 13): la portada de la sabana con el deinoterio sobre el marco; el deinoterio (3,6 km) pasando, con sus colmillos de abajo; la madre pangolín a la boca de su madriguera; una leona con cachorros que avisa, hace un farol y derriba (herida en la Salud)](../screenshots/k7-sabana-serengeti.jpg)

## El bioma es datos (para cambiarlo sin rehacer nada)

`sanctuary-one/data/segunda-area.ts` define `BiomaS1` (terreno y su color, cielo, aguas, rocas, árboles, sitios, fauna y
su migración, tratos con ella, protector y emblema) y elige el de ahora: `AREA2_S1 = SABANA_SERENGETI`
(`data/sabana-serengeti.ts`). La escena (`src/s1-segunda-area.ts`), el Mapa del 1 (su chip), «Personajes», la guardia y
la pareja (`fauna/application/guardias.ts`), las tallas de base, los catálogos (área `s1-area2`) y su prueba común
(`data/segunda-area.test.ts`) leen lo que haya. **Si Berón elige la selva amazónica o la India**: otro archivo de datos
como `sabana-serengeti.ts` (con sus especies en la librería de morfología y sus conductas, §1.8), su portada en
`src/ui/loading-pictures.ts` y su guardián en `loading-guardians.ts`, y cambiar `AREA2_S1`.

## Cómo se llega y qué hay

Un trozo aparte (`import()`, como los microcosmos): el **Mapa del 1** tiene sus sitios en el chip «Sabana del
Serengeti»; «Ir» a uno carga la sabana con su **portada** (el deinoterio sobre el marco) y la deja allí; «Ir» a
cualquier lugar del santuario de hielo la trae de vuelta. «Personajes» lleva al deinoterio y al pangolín. Se anda en
primera persona (6 m/s, nuestro: mide 15 km), o en tercera con la Vista (la captura o V, Berón 2026-12-16: «que en
la sabana no hayan vistas es un error»): la misma figura del hielo, detrás de ella a su distancia, andando, corriendo
o volando con su animación. Mientras está allí, el hielo espera como estaba.

| Lo que hay | Real | Fuente |
| --- | --- | --- |
| Las llanuras de hierba corta (sudeste) y la hierba larga dorada hacia el bosque (noroeste) | real | Sinclair y Norton-Griffiths 1979; Wikipedia «Serengeti» |
| Kopjes de granito (los de los leones, uno en la llanura y, fuera de la ronda, los de Moru) | real | Wikipedia «Kopje» |
| ~630 acacias de parasol (*Vachellia tortilis*), al doble: el bosque del oeste, las orillas del río, sueltas | real | Wikipedia «Vachellia tortilis» |
| El río (el Mara de nuestro trozo, 80 m de ancho), su vado y la poza de los hipopótamos; la charca de los búfalos | real (el trazado, nuestro) | Wikipedia «Mara River» |
| La madriguera del pangolín (su vientre) | real (el tamaño, ×776) | EOL/ADW *Smutsia temminckii* |
| El trozo: 15 × 15 km que junta todo (el ecosistema real, ~30 000 km²) | ficción | nuestro |

**La fauna de base, al doble** (reglas §6.3; prueba común `tallas-base`, área `s1:sabana`), once especies nuevas en la
librería (`fauna/data/morfologia/santuario1-sabana.ts`, con cinco conductas cada una: `conductas-sabana.ts`): **ñu**
(70) y **cebra** (30) en la migración, **gacela de Thomson** (22) y **guepardo** en la llanura, **leones** en los kopjes,
**hienas** en su madriguera, **elefantes** y **jirafas** en las acacias, **búfalos** en la charca, **hipopótamos** en la
poza y **cocodrilos del Nilo** en el vado. **171 animales** (Berón 2026-12-16: «puedes subirla»): cumple el mínimo de
animales por persona del 1 (5 × 34 = 170; prueba común `censo-areas`); se suben sobre todo los herbívoros de la
migración y la llanura, como en el Serengeti real, y los depredadores siguen igual.

**La gran migración** (`MIGRACION`; real: ~1,3 millones de ñus con cebras y gacelas, en el sentido de las agujas del
reloj siguiendo las lluvias): los ñus y las cebras andan en manada un camino cerrado — la parición en las llanuras del
sur (enero–marzo), el oeste (el Grumeti), el cruce del río en agosto (nadan; los cocodrilos esperan en el vado), el
otro lado, el segundo cruce y la vuelta al sur con las lluvias cortas —; la línea de arriba dice el mes. Un año en una
hora (licencia). El Mapa tiene «La gran migración»: lleva a la cabeza de la manada. Desde el 2026-12-16 (Berón: «no veo
las marchas en la sabana») es **una marcha apretada**: 90 m de ancho y el 2 % del camino (~7 m entre ñus, ~16 entre
cebras, intercaladas); antes, 140 m y el 5 %, un animal cada ~60 m, un rosario por la llanura que no parecía una marcha
(prueba: `segunda-area.test.ts`, «la migración…»).

**Sus controles** (2026-12-16, Berón: «no aparecían las marchas de velocidad»): el mando de la sabana lleva las mismas
marchas que el hielo en L y R (`gearMoves`: a pie, andar 1,6 m/s y correr ×1…; en el agua, nadar y el crol; volando, las
del vuelo), con su etiqueta sobre el joystick (`ritmoArea2` en `sanctuary-one.ts`; antes iba a 6 m/s fijos), y el
grimorio. La guarda de los controles (`src/ui/controles-escenas.test.ts`) lo vigila en cada mando del juego.

**Los tratos con ella (K4)** (`TRATOS` en `sabana-serengeti.ts`, sobre `fauna/domain/ataque-humano.ts`, con fuente):
la **leona** con cachorros gruñe y carga, y con hambre acecha (Packer et al. 2005, *Nature* 436: 927: los leones de
Tanzania); la **elefanta** con cría abre las orejas y barrita, hace dos cargas de farol y luego empuja (Moss 1988); el
**búfalo** acorralado carga sin farol; el **hipopótamo** ataca a quien se le acerca (en tierra y en el agua); el
**cocodrilo** acecha en el agua; la **hiena** defiende su madriguera; la **jirafa** cocea por su cría; la **cebra**
acorralada cocea; el ñu, la gacela y el guepardo huyen (el guepardo, con cariño, ronronea). Avisan en la esquina; el
golpe va a la Salud de Doménica. Sin vínculo en la sabana todavía (el duelo amistoso es del hielo). Desde el 2026-12-16 el ataque **sigue** al alcanzarla (la leona la sujeta por el cuello, el búfalo vuelve a cornearla y pisotearla) hasta que planta cara con un hechizo, se queda quieta ante una madre o se zafa, y luego la vigila; y los **depredadores cazan** ñus, cebras y gacelas (león, guepardo, hiena, cocodrilo: `CAZA`, [fauna.md](fauna.md#el-ataque-sigue-al-alcanzarla-y-los-depredadores-cazan-a-los-otros-2026-12-16)).

**Sus hechizos (2026-12-16)** (Berón: «he ido a la sabana y no podía utilizar hechizos»): el grimorio del 1 va con ella
(`GrimorioJugadora.cambiarEscena`; `entornoArea2` en `sanctuary-one.ts`), con su mando de hechizos como en el hielo:
«Volar» (A sube, X baja, mantener; al cancelarlo baja hasta posarse), la Talla (sube sus ojos: va en primera persona), la
Luz, la Ecovisión (el terreno, los kopjes y los árboles, y la fauna, el deinoterio, el pangolín y su cría sobre su cuerpo),
Rastrear (la fauna) y los elementales (con el terreno y el agua del río y las pozas). Sin Cambio de forma: no hay figura
(lo dice). [grimorio.md §Ecovisión en todas partes](grimorio.md#ecovisión-en-todas-partes-2026-12-16).

## El protector: el deinoterio

**Por qué él** (nuestro, propuesto a Berón): un gigante **real y de la región** (como el Quetzalcoatlus y el
Ichthyotitan de las otras segundas partes): *Deinotherium bozasi* vivió en el este de África —Etiopía, Kenia y
**Tanzania, en la garganta de Olduvai, en el borde del Serengeti**— hasta hace ~1 millón de años, **junto a los
primeros humanos**. Sorprende: no es un elefante (otra familia), con los colmillos en la mandíbula de abajo curvados
hacia abajo y atrás. Otros candidatos: el elefante africano (ya está en la fauna de base) o el *Sivatherium* (jirafa
gigante, menos conocido).

`DEINOTERIO_REAL` (con fuentes): ~3,6 m a la cruz y ~9 t (Larramendi 2016); su largo, 7 m, nuestro (de su alzada).
Figura `DEINOTERIO` (`fauna/data/morfologia/guardianes.ts`: patas largas de andarín, cabeza baja y larga, trompa corta,
colmillos en gancho, sin pelo), esculpida (abajo). Talla de los protectores: 3,57 km (×510). **Ronda** la sabana andando
(`rondaGigante`, la `planRonda` del dragón a ras de suelo) alrededor de todo lo que hay dentro (la llegada, las
llanuras, los kopjes, las acacias, la charca, la madriguera de las hienas, el vado y la poza, y, lo más lejano, la
madriguera del pangolín, por la que pasa en cada vuelta); deja fuera los kopjes de Moru. Vadea el río dos veces por
vuelta (licencia).

### Esculpido y andando de verdad (B8, 2026-12-16)

> Berón, 2026-12-16: «¿el protector y emblema se han creado a detalle? El protector parece raro y flotar y no lo he
> visto moverse … se debe crear a detalle».

![B8 en vivo (iPhone 13): el deinoterio andando su ronda, dos momentos de su paso; un pie que apoya y otro en el aire; el
pangolín joven andando sobre las patas de atrás; la madre erguida a la boca de la madriguera; el pangolín en la galería;
el cangrejo herradura por arriba y por debajo](../screenshots/b8-deinoterio-pangolin-limulo.jpg)

`fauna/data/morfologia/esculturas-sabana.ts` (prueba `esculturas-sabana.test.ts`), sobre la escultura común
(`domain/escultura.ts`, B8) y su esqueleto de `guardianes.ts`, que ahora tiene sus **proporciones reales**: 3,6 m a la cruz
de sus 7 m (antes, 4,9: el cuerpo de bloques era alto y largo), las patas largas y columnares (el antebrazo largo),
el cráneo bajo, largo y plano, la mandíbula larga con la sínfisis doblada abajo.

- **La escultura** (`ESCULTURA_DEINOTERIO`): el cuerpo de barril con la cruz más alta que la grupa, el cuello corto, el
  cráneo bajo, la **trompa corta y gruesa** (debatida: «en desarrollo», Markov, Spassov y Simeonov 2001; la abertura
  nasal grande pide una trompa musculosa), la mandíbula y los **dos colmillos solo abajo, curvados hacia abajo y atrás**
  (Harris 1976), las orejas (nuestro: no se conservan; menores que las del elefante africano), las cuatro patas columnares
  con su **suela** y sus **uñas** (5 delante, 4 detrás), la cola con su borla; piel gris parda **arrugada** (textura nueva
  `piel-arrugada`). Fuentes en `fuentes`.
- **Anda** (`poseDeinoterio`): **paso lateral** de los proboscídeos (trasera y delantera de un lado, luego del otro; sin
  fase en el aire; Hutchinson et al. 2006), factor de apoyo 0,65; cada pata alcanza su pie con sus dos huesos largos (el
  codo se dobla atrás, la rodilla adelante), casi recta al apoyar; en el aire la muñeca se pliega y enseña la suela. **La
  fase sale de lo andado** (su recorrido por la ronda entre su zancada), así **ningún pie resbala**; **cada pie pisa la
  altura del terreno que tiene debajo** (la escena mide `alturaMalla` bajo los cuatro pies) y el cuerpo baja donde una
  pata no llegaría: **no flota**. Balancea la cabeza, la trompa (péndulo), las orejas (se abanica) y la cola; en su
  descanso baja la cabeza y ramonea con la trompa. Prueba: los pies que apoyan, en el suelo (con terreno desigual) y quietos.
- **Se le ve andar** (`DEINOTERIO_REAL.tiempoX`, licencia): a su talla (×510) un paso tarda ~35 s con el tiempo de
  Froude; su ronda va **5 veces más deprisa** (un paso cada ~7 s, ~160 m/s). `rondaGigante` lo lee de `GiganteReal.tiempoX`.

El pangolín (`ESCULTURA_PANGOLIN`, `posePangolin`): el cuerpo y la cola larga y ancha en un tubo, la **cabeza pequeña y
cónica con el hocico largo**, los ojos pequeños, **~250 escamas de queratina** solapadas en filas alternas por el lomo, los
costados, **la cola (también por debajo)** y el lado de fuera de las patas, con el borde libre hacia la cola y algo
levantado (como una piña); **sin escamas en el vientre** ni la cara (piel con pelo ralo); **tres garras grandes y curvas en
cada mano** (la del medio, la mayor) y dos menores. Las escamas son láminas **fusionadas por hueso** (`Lamina.grupo`: una
malla por hueso, ~20 en todo el animal; sin bisel, ~24 triángulos cada una; ~10 000 triángulos el pangolín, ~14 000 el deinoterio). **Anda sobre
las patas de atrás** (real: Kingdon 2015), inclinado ~30°, las manos recogidas bajo el pecho y la cola de contrapeso sin
tocar el suelo; su zancada también sale de lo andado. La madre, a la boca de la madriguera, **se yergue sobre las patas y
la cola** a olfatear. En la galería (`?morfologia=deinoterio`, `pangolin-terrestre`) andan igual.

## El emblema: el pangolín terrestre

`PANGOLIN_REAL`, `VIENTRE_PANGOLIN`, `FASES_PANGOLIN`, `RELOJ_PANGOLIN`, `MADRIGUERA_PANGOLIN`; figura `PANGOLIN`
(escamas solapadas por el lomo y la cola, garras de cavar). **Concienciar**: el mamífero salvaje más traficado del
mundo (IFAW; CITES I desde 2017). **Su vientre** (D145): la madriguera (real: la cría nace bajo tierra); gestación de
~139 días (EOL/ADW), una cría de 200–500 g (~15 cm, nuestro: 116 m), que sale de la madriguera hacia el deinoterio
(K2: el parto espera a que pase; la línea dice «a punto de nacer, espera a su guardián») y desde entonces va **bajo su
vientre, entre sus patas** (la estela común `enEstela`), creciendo hasta los 388 m del adulto en ~un año (nuestro). De
verdad la cría sale a las 2–4 semanas montada en la base de la cola de su madre.

## Pruebas

`data/segunda-area.test.ts` (sirve para cualquier bioma: fuentes, terreno, agua, tallas, vientre y fases, la ronda libre
de todo, la fauna en la librería al doble, la migración dentro de la ronda, los tratos), y las comunes sin cambiarlas:
`guardias.test.ts`, `vientres.test.ts`, `personajes.test.ts`, `tallas-base.test.ts`, `catalogos.test.ts` (área
`s1-area2`), `especies-en-escena`/`conductas`/`morfologia`/`alimentacion` (las once nuevas), `loading-pictures.test.ts`
y `loading-guardians.test.ts`.

## Queda

- Que Berón elija el bioma (sabana, selva amazónica, India) y el protector y el emblema.
- La forma humana del pangolín y su miembro en la jornada; el vínculo con la fauna de la sabana (hoy, 0).
- Leopardo, rinoceronte negro, perro salvaje, avestruz, buitres y marabús (no están en la librería).
- Un paso físico entre las dos áreas (hoy, el Mapa) y guardar la partida dentro (hoy vuelve al hielo).
- La cría montada en la cola de su madre, si Berón la quiere.

## La protección (O7b, 2026-12-16)

Remolinos de polvo y el haboob: la protección natural de la sabana, en escalada, en vez de la pared invisible de su
borde. Todo en [santuario1.md](santuario1.md#la-protección-del-santuario-o7b).
