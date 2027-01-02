# El polo del santuario 1 (estrecho de Hinlopen)

> El mismo santuario con los edificios polares de earth/ice es otro escenario: [el Terreno Polar](terreno-polar.md).

Berón 2026-12-17: «crea un nuevo escenario solo del polo en base a las imágenes que te pase, sin reutilizar el glacial
actual, que sea al detalle y realista». Escenario `polo-dragon` (nivel terrestre, carga `s1-polo-dragon`; el `polo` sin dragón, retirado el 2026-12-26), aparte del glaciar: no usa
nada de su escena. Se abre desde el mapa del mundo o desde el Mapa de la selva y el ring.

## El sitio

El estrecho de Hinlopen, Svalbard (79,8° N), porque reúne todo lo de sus fotos: el acantilado de aves de Alkefjellet
(dolerita en columnas, ~100 m, >60 000 parejas de arao de Brünnich), el frente de Bråsvellbreen (la lengua de Austfonna,
20–30 m, cascadas de deshielo en verano) que suelta los icebergs, la playa de grava de Torellneset con sus morsas y, en
medio, el hielo a la deriva. Fuentes y cifras: `modules/polo/data/hinlopen.ts` (`FUENTES_POLO`). **Nuestro**: juntarlos en
1,4 × 1,4 km (de verdad están a decenas de km) y la forma de cada pieza.

## Código

| Qué | Dónde |
| --- | --- |
| Datos (sitio, estaciones, fauna, icebergs de las fotos) | `src/modules/polo/data/hinlopen.ts` |
| Tratos con la persona (los del Ártico del 1, sin copias; la beluga, nueva) | `src/modules/polo/data/tratos-polo.ts` |
| El suelo: témpanos, banquisa con charcas/grietas/crestas, icebergs, acantilado, frente, playa | `src/modules/polo/domain/hielo.ts` |
| El Sol real a 79,8° N (y `cieloReal` en `adapters/three/day-night.ts`) | `src/modules/polo/domain/sol.ts` |
| Las seis secciones (compartimentos) | `src/modules/polo/domain/secciones.ts` |
| **Compartimentos comunes** (la selva ya los usa) | `src/modules/compartimentos/domain/compartimentos.ts` |
| El dibujo | `src/adapters/three/polo-arte.ts` |
| La escena y la fauna | `src/polo.ts`, `src/polo-fauna.ts` |
| La barrera: la ventisca (la tormenta de borde del hielo, con techo) | `protecciones.ts` `LIMITE_POLO`, `ProteccionEscena("polo")` |
| El Wendigo, héroe (3,50 m liberado, con las astas; Berón 21:03 y su lámina del 12-26; antes guardián gigante): su ronda corta en la banquisa; el guardián del polo, pendiente. Anda y vuela en su forma humana (1,92 m, su lámina del 2026-12-26): «todos los hechizos los puede hacer de forma humana» (Berón 2026-12-27); se libera según la regla de los jefes ([jefes-finales.md](jefes-finales.md)) | `modules/polo/domain/guardian.ts`, `adapters/three/wendigo.ts`, `public/modelos/personas/wendigo.glb` |

Lo que se ve es lo que se pisa: témpanos y banquisa se andan, los icebergs y los acantilados son paredes (se suben
volando), bajo el arco del iceberg pasa el mar.

## Secciones (compartimentos)

La banquisa con sus charcas · el estrecho y el hielo a la deriva · el campo de icebergs · el frente de Bråsvellbreen ·
el acantilado de Alkefjellet · la playa de las morsas. Lo grande se dibuja una vez (se ve de lejos en el aire claro); lo
menudo (bloques de las crestas, hielo triturado, troncos de deriva, la nube de araos) y los animales, solo en su sección.

## Cielo y estaciones

El Mapa tiene «Estación» y «Hora». **Otoño** (finales de septiembre, por defecto): el Sol de 7° a mediodía a −13° a
medianoche: noche oscura con aurora, charcas heladas, sin araos en el acantilado. **Verano** (finales de julio): sol de
medianoche (no baja de 9°), charcas turquesa líquidas, cascadas en el frente, la colonia en sus cornisas. Cada rato se
desprende un bloque del frente (calving) con su ola. **Primavera** (mediados de abril): guaridas abiertas (la osa con
dos oseznos a la puerta, las guaridas de nieve de las focas), la saxífraga púrpura en flor.

La banquisa (2026-12-17, Berón: «parece muy cuadrada y muy pequeña») es una pieza de ~1,8 km de radio con borde
irregular (`BANQUISA`, `radioBanquisa`) que sigue en una lámina lejana hasta ~4 km. Al nadar se sube a un borde de hasta
0,8 m sobre el agua (`SALIR_AGUA_M` en `escena-propia.ts`; prueba en `hechizos-escenas.test.ts`).

## Dónde vive cada animal (hábitats, 2026-12-17)

Berón: «por cada animal… buscar dónde suele estar (una caverna, una superficie alta, un conducto)… y recrearlo al
detalle». En `polo/domain/habitats.ts` (fuentes en `FUENTES_POLO`), con su arte en `habitatsArte`:
- **Oso polar**: guarida de parto en un ventisquero al pie de Alkefjellet (túnel de 1,5 × 1,6 m y cámara de 4 × 3,2 ×
  2,2 m, se entra a pie; `techo()` la cubre). En la banquisa caza al acecho junto a un respiradero.
- **Foca anillada**: 14 respiraderos junto a las crestas (agujero con su cono de hielo) y, en primavera, guaridas de
  nieve sobre uno de cada tres.
- **Zorro ártico**: madrigueras en la pedrera bajo los araos (montículo verde con bocas).
- **Gaviota marfil**: nidos en un nunatak que asoma del glaciar (en verano).
- **Arao**: cornisas de la cara de dolerita (ya estaban), ahora sobre la pedrera ancha (22 m).
- **Flora** (`FLORA_POLO`): saxífraga púrpura, amapola de Svalbard, sauce polar, dríade, coclearia, acedera de montaña y
  musgo, en la pedrera abonada por las aves y en Torellneset; flores según la estación.

El Mapa tiene la categoría «Hábitats» (guarida del oso, respiraderos, nunatak, madrigueras). La vista de la guarida está a
70 m: una osa con crías carga dentro de ~60 m.

## Fauna: una familia por animal, en su hogar (2026-12-17 14:58)

Berón: «solo una familia por cada animal, pues así cada familia tiene su hogar… una sección de fauna en el mapa para
poder viajar al hogar de cada animal… realistas». `polo/domain/hogares.ts` (`hogaresPolo`, prueba `hogares.test.ts`:
cada especie con un hogar, dentro de la barrera y en su sitio): quién forma la familia real de cada especie y a qué
tamaño van las crías; `polo-fauna.ts` dibuja las familias cuyo hogar cae en la ventana de la sección.

| Animal | Familia | Hogar |
|---|---|---|
| Oso polar | osa + 2 oseznos (×0,33) | su guarida de parto (se entra) |
| Foca anillada | madre + cría | su guarida de nieve sobre el respiradero |
| Morsa | hembra + cría + joven de 2 años | un témpano frente a Torellneset, manchado y con conchas (las hembras con cría viven en el hielo, no en la playa de los machos) |
| Beluga | madre + cría + joven | la pluma turbia de deshielo bajo el frente (más fuerte en verano) |
| Ballena jorobada | madre + cría | una mancha de krill rojiza bajo la superficie |
| Orca | matriarca + hijo adulto + hija + cría | el borde de la banquisa |
| Arao | pareja + pollo | su cornisa desnuda con el huevo de punta (fuera de la cría, en el mar bajo el acantilado) |
| Gaviota marfil | pareja + pollo | su nido de musgo en el nunatak |
| Zorro ártico | pareja + 3 cachorros | su madriguera en la pedrera |
| Reno | hembra + cría + añojo | la tundra de musgo de Torellneset, con una cuerna mudada |

La colonia de miles de araos se quitó (una familia por especie). El Mapa tiene la categoría «Fauna» (una entrada por
animal; también la ventana «Fauna», abajo; deja a la distancia a la que la madre no carga); sustituye a «Hábitats» y al «oso» de Personajes. Tratos reales
(la osa acecha, la morsa farolea). Guardas: `fauna-escenarios.test.ts`, `especies-en-escena.test.ts`, `hogares.test.ts`.

## Fase 2: el padre fuera, el sitio de cada hogar y la ventana «Fauna» (2026-12-17 15:44)

Berón: «las familias… donde el padre podría estar fuera del hogar, ya sea cerca o sea nómada… verificar si las áreas
ya son lo suficientemente grandes… su propia modal y botón… un mapa que muestra las posiciones de animales y hogares…
un tooltip con el botón para ir». En `hogares.ts`: `padre` (por qué está donde está), `fuera` (cerca: su sitio; nómada:
la vuelta que recorre, `dondeFuera`) y `areaM`/`m2PorMiembro` con `capacidad()`.

- Padre en casa: arao, gaviota marfil, zorro (ya estaban). Fuera y cerca: foca (su respiradero, su territorio), morsa
  (los machos en la playa de Torellneset), reno (solo en la punta del cabo). Nómada: oso (vuelta de 320 m por la
  banquisa y el estrecho), beluga (con los machos), jorobada (un macho que come solo), orca (el padre, con el grupo de
  su madre). Los nómadas están siempre (no dependen de la sección).
- Sitio: `hogares.test.ts` comprueba que cada hogar cabe a su familia y que los padres andan por sitios de su especie.
  Hoy caben de sobra (la morsa, 51 en su témpano; la orca, 17; la jorobada, 11): para manadas, el hogar que no llegue se
  agranda subiendo `areaM`.
- Ventana «Fauna» (`ui/fauna-window.ts`, su botón 🐾 sobre el de Hechizos, `PadSetup.extra`, o la tecla F; `VistaFauna` en escena-propia.ts): el
  mapa del escenario con los hogares (cuadrados), cada animal donde está (círculos; el nómada, discontinuo) y ella; la
  lista de hogares con su padre, lo que cabe y sus miembros. Tocar uno abre su globo con «Ir» y, si es un animal,
  «Seguir» (`Seguimiento` común: la sigue hasta que mueva el joystick, que dice «Siguiendo»).

## Manadas, seguridad y el mapa de fauna (2026-12-17 16:32)

Berón: «sigue con las manadas y el área… el radio libre que suelen buscar para tener la seguridad… el mapa… más
parecido al mapa mundi… nombres sobre los punteros… escalar… en esfera… girar… filtros por animal… botón de info».
- **Manadas** (`Hogar.manada`, `centroFamilia`): morsa 4 familias en su témpano, beluga 4 en la pluma del frente, arao
  12 parejas en la cornisa (vuelve la colonia, con un huevo por pareja), gaviota marfil 6 nidos en el nunatak. Solas, por
  ser así: oso, foca anillada, zorro, reno de Svalbard (grupos de 1–3, sin lobos), jorobada y orca (su grupo ya es la
  familia). Grupos del padre (`Fuera.grupo`): 6 machos de morsa en la playa, 5 machos de beluga, el grupo de la madre del
  padre orca.
- **Seguridad** (`Hogar.seguridad`): el radio libre que cada especie busca para elegir su hogar, con prueba: la osa a
  ≥150 m de la vuelta del macho; la foca en la guarida más metida en el hielo fijo (≥60 m sin agua ni témpanos,
  `guaridaSegura`); las morsas a ≥30 m de tierra; las belugas a ≥120 m de las orcas; la jorobada a ≥80 m; las gaviotas
  a ≥120 m de la pedrera y la playa (el zorro); el zorro a ≥60 m del oso; el arao a ≥10 m de altura; el reno en tundra
  abierta. Los hogares se agrandaron para la manada (`areaM`); la prueba exige que quepa toda.
- **Mapa** (`ui/fauna-window.ts` sobre `MapWindow`, la ventana del mapamundi): el escenario en su esfera con su suelo,
  se gira con el dedo y se acerca con pellizco o rueda (acercado, gira alrededor de lo elegido o del hogar filtrado);
  nombres sobre los hogares (y sobre los animales al acercar o filtrar); abajo, filtros por especie con su número; el
  globo de un punto con «Ir», «Seguir» e «Info» (hogar, por qué ahí, manada, padre, cabida, fuente).

## Ataques: alcance en altura y derribo (2026-12-17 16:18)

Berón: «un oso se me ha acercado mientras volaba… veía mensajes de que me estaba atacando… me tocaron pero no me
derrumbaban realmente». Volando por encima de lo que se alza un animal que no vuela (~70 % de su largo, mín. 2 m), no la
alcanza ni la amenaza (`alcanzaEnAltura`, tratos-humano.ts; polo y selva). Un golpe la derriba de verdad
(`Paseo.derribar`, escena-propia.ts): cae si volaba, no anda unos segundos, la vista baja al suelo ladeada y su figura
queda tumbada.

## Pendiente

- La selva aún tiene su propia clase de fauna (`selva-fauna.ts`); juntarla con la del polo en una común.
- El guardián: su portada usa el del glaciar (`GUARDIAN_DE_EMBLEMA_S1`); en la escena aún no vuela ninguno.
- Fuera de la primavera la familia del oso sigue junto a su guarida, y la de la gaviota junto a su nido (en realidad, en el borde del hielo).
- El reflejo de los icebergs en el agua quieta (las fotos): hoy el mar refleja el cielo, no los icebergs.

## El mapa de fauna, un globo de verdad (2026-12-17 16:53)

Berón: «la idea era que el mapa se convirtiera en una esfera… un punto por cada animal… con la osa y oseznos solo
muestra el punto de la guarida». En `ui/fauna-window.ts`:
- `enEsfera`: el disco del escenario se envuelve sobre un globo (centro arriba, borde a 135°, equidistante), que gira
  entero (inclinación −1.5…π/2) como el mapamundi; solo se pinta la cara de delante (suelo, paralelos, meridianos y el
  borde del escenario discontinuo en amarillo).
- `enCorro`: los puntos en el mismo sitio (madre y crías aún en la guarida) se ponen en corro alrededor del hogar;
  `apartar` separa los que quedan muy juntos, con una línea a su sitio real. Los nombres van debajo de los puntos.
- Elegir un punto gira el globo hasta ponerlo delante; un filtro gira al medio de sus sitios (cada sitio una vez), así
  se ven juntos la familia y el padre nómada. Prueba: `ui/fauna-window.test.ts`.

## La ventisca y el guardián (2026-12-17 17:34)

Berón: «en el polo agrega al guardián, y se supone que la barrera debería ser la ventisca no? Me parece que se puso otra
cosa». Se había puesto el whiteout con la mecánica de la selva (caminar en círculos). Ahora:
- **La ventisca** (`LIMITE_POLO`, `LimiteNatural`): la misma tormenta de borde que el hielo (O17, `ProteccionEscena`):
  nieve en la pantalla que crece al acercarse y un empuje que nunca deja llegar al borde (calma 650 m, aviso 20 m,
  banda 40 m). Con **techo** (calma hasta 450 m, banda 120 m): una esfera también hacia arriba. Con ella llega el
  whiteout (la niebla blanca sigue a lo que tapa la ventisca). El viento no la mete en una pared. Fuentes: Blizzard,
  Blowing snow, vientos catabáticos de Austfonna (Skeie y Grønås 2000).
- **El guardián** (retirado 21:03: el Wendigo es ahora un héroe de 3 m, [macrocosmos.md](macrocosmos.md) §6): el Wendigo del 1 (el mismo cuerpo, ×776, ~3,6 km) anda su ronda de 1 150 m alrededor del polo,
  fuera de la ventisca, y vuela con el grimorio como en el glaciar (`Wendigo` acepta ahora su `ruta`). En el Mapa,
  Personajes, «El Wendigo (guardián)»: lleva volando al otro lado del polo, mirándolo. Prueba: `polo/domain/guardian.test.ts`.

## Cada familia con su padre y sus crías (2026-12-17 21:03)

Berón: «me ha parecido que algunas familias no tenían padre o no tenían hijo». Todas tenían crías, pero el padre no se
veía como tal: en el arao, la gaviota y el zorro (que crían en pareja) se llamaba «macho»; en la jorobada, «un macho»;
y en las manadas de morsas y belugas había un solo «padre» para cuatro familias. Ahora la pareja de casa es «madre» y
«padre»; los machos aparte de morsas y belugas son «padre (familia 1…4)» y el resto «macho»; la cría de las orcas tiene
a su madre nombrada («hija, madre de la cría») y su padre es el del otro grupo. En la Info de la ventana Fauna, cada
animal de casa dice quién es el padre de su familia y dónde está. Prueba: `hogares.test.ts` (crías en cada hogar y un
padre por familia).

Berón (21:06): «se debe seguir el número medio redondeado de crías que suelen tener normalmente». `CRIAS_MEDIAS` en
`hogares.ts` (con sus fuentes) y su prueba: oso 2, gaviota marfil 2 (antes 1), zorro ártico 5 (antes 3), las demás 1.

## El polo del dragón de hielo (2026-12-18 04:05)

Berón: «Copia el polo y agrégale el dragón de hielo (que se haga idéntico a la foto) como guardián y los edificios-arbol…
tienen la base en el agua, entonces debes buscar o crear espacios… cubrir con cristal dejando una puerta para que las
alfombras voladoras puedan salir de un piso a otro». Foto: [referencias/dragon-hielo.jpg](referencias/dragon-hielo.jpg).

- Escenario `polo-dragon` (carga `s1-polo-dragon`): `src/polo.ts`. (Nació como copia del `polo` sin dragón, retirado el 2026-12-26: no tenía nada que no esté aquí.)
- Edificios-árbol: los cinco árboles del santuario 1 (`buildTowers`) en aguas libres del estrecho
  (`polo/data/arboles-polo.ts`, con el porqué de cada sitio); `abrirClaros` (domain/hielo.ts) quita los témpanos de su
  base + 12 m. `TerrenoArboles` suma sus pisos, paredes y agua de tronco al terreno del polo.
- Compartimentos: `compartimentos/domain/pisos-cristal.ts` cierra cada piso y su anillo con paredes y techo de cristal
  (tejado transitable) y abre una puerta corrediza frente a cada estación de alfombra; la prueba comprueba que ninguna
  ruta de alfombra cruza el cristal. Vista: `adapters/three/pisos-cristal.ts`.
- Alfombras: las mismas estaciones (`CarpetStations`) y rutas `carpetRoute` del santuario 1. Mapa: categoría
  «Edificios-árbol» (llegas al pie y vuelas en alfombra) y el dragón en Personajes.
- Dragón de hielo: morfología `fauna/data/morfologia/dragon-hielo.ts` (escamas azules, membranas translúcidas,
  corona y melena de esquirlas, carámbanos, ojos que brillan, aliento de escarcha) al tamaño de protector; baila su
  ronda sobre los árboles y fuera de la ventisca (`polo/data/dragon-hielo.ts`).
- Como la foto (2026-12-18, segunda ronda): los carámbanos son un fleco aparte (`FLECO_DRAGON_HIELO`) que cuelga
  siempre hacia abajo, vuele o esté sentado: bajo los huesos del ala, el borde libre de la membrana, la barbilla, la
  garganta y el pecho. En su descanso baja a sentarse en su témpano (`POSADERO_DRAGON_HIELO`, al sur, fuera de la
  ventisca, mirando al polo) en la pose de la foto (`posePosadoDragonHielo`); `DragonVista` admite `posar` para
  cualquier volador (`pesoPosado`, aerial-sanctuary/domain/dragon.ts).

## Humanos, insignia y maestros (2026-12-26)

- **Humanos** (`src/polo-personas.ts`): los 33 del 1 con su jornada de siempre (`sanctuary-one/data/jornada.ts`) en estos
  edificios-árbol; van en alfombra por las puertas del cristal. Se dibujan a menos de 160 m de la cámara. En el Mapa, uno a uno.
- **Insignia: la morsa** (*propuesta nuestra*; `polo/application/personajes.ts`): cazada por su marfil, su grasa y su piel.
  A la escala de los emblemas (×776: 2,3 km), por fuera y junto a la cabeza del dragón. Su esfera: `ESFERA_MORSA`.
  Con ella van las otras cinco (oso polar, ballena jorobada, beluga, reno, zorro ártico), de hasta 700 m:
  [emblemas-y-protectores.md](emblemas-y-protectores.md) «Seis insignias por santuario».
- **El dragón al bajar a su témpano** sigue su círculo (`haciaPosadero`): en línea recta cruzaba la ventisca y los edificios.
- **Maestros**: uno por especie (`maestros/data/polo.ts`), puestos por `polo/domain/puestos.ts`.
- **Jefe final: el Wendigo**, en su ronda por la banquisa: de hombre, ande o vuele (Berón 2026-12-27); su forma liberada, con el botón naranja (de muestra).
- **La otra jefa final: la Wendigo** (dos por santuario, un hombre y una mujer; Berón 2026-12-26): de pie en el centro de la ronda del Wendigo, con sus espíritus; enseña su forma liberada si se lo pides. Los dos cambian de forma con el sistema común ([jefes-finales.md](jefes-finales.md) «En el Polo»). En el Mapa, Personajes.

## El Comandante Solar (2026-12-27)

La medusa colosal de luz que hace de sol del santuario, en el agua abierta del centro del estrecho; bajo ella se forman
las insignias, y sus mini dan vueltas a los edificios-árbol: [comandante-solar.md](comandante-solar.md).

## La vida del santuario: tareas, duelos y partida (2026-12-26)

Berón: «borra los polos antiguos… sin perder misiones ni lo que usen otros niveles». Lo que solo se jugaba en el glaciar
está en los mismos edificios-árbol del polo: `src/polo-santuario.ts` (`PoloSantuario`), que mueve la escena por
`crearPolo().mundo` (`PoloMundo`).

- **Tareas** (＋): Misiones (la iniciación, 15 pasos, y después los poderosos) y Jornada (40 misiones con sus horas). «Ir»
  lleva en alfombra al piso, o de un salto si el ajuste es teletransporte, y el reto de la misión se abre al llegar.
- **Retos**: los de cada cosa y cada animal a 1,4 m, representados en su escena (`StepShow`); los de equipo, en la estación
  de alfombras de su piso, con los humanos del piso en sus papeles (`PersonasPolo.papel`).
- **Poderosos**: los duelos del santuario 1 con la fauna del polo (`src/polo-poderosos.ts`). Los lobos árticos son invitados
  (ficción: en Svalbard no hay; `polo/data/lobos-invitados.ts`). Con vínculo, su especie deja de atacarla. A la osa se le
  deja la foca desde más lejos (30 m más), porque carga antes.
- **Partida**: nivel 1, con `escenario: "polo-dragon"`. Una partida sin ese campo es del glaciar: se abre con su día, su
  iniciación, sus vínculos y su grimorio, al borde de la banquisa; lo del cerdo gigante se conserva en la ranura.
- Pruebas: `santuario-en-arboles.test.ts` (nada sin su sitio ni sin alfombra) y `lobos-invitados.test.ts`.
