# Mapa (antes «Áreas»): el mapa del vehículo o del santuario

## Ronda 5 (Berón, 2026-11-28): «Mapa» y el filtro «Personajes»

> «"áreas" lo cambiaremos por "mapa" y tendrá un filtro extra que será personajes… y enlistará a los humanos del
> sanctuary1 para poder ir donde se encuentre cualquiera de ellos»

- La ventana compartida (`AreasWindow`) se llama **Mapa** en todos los niveles: botón del menú árbol, «−» del mando,
  título, «Ajustes del mapa», «Volver al mapa», «Cerrar el mapa» y «Teletransporte (elegido en el Mapa)». Las clases
  (`.areas-btn`, `.areas-window`) y el id `areas` no cambian (recorridos y HUD).
- Chip **«Personajes»** (el último): un nivel que da `people()` (y `goPerson`) enseña sus humanos donde están ahora,
  como esferas en el mapa y filas con su oficio («· volando», «· de camino»); «Ir» va a donde está esa persona (con
  Viaje, por el camino real; con Teletransporte, a su lado). «Todas» sigue siendo las áreas. Puro y con pruebas:
  `withPeople`, `personOf`, `PEOPLE_CATEGORY` de `tasks/application/areas.ts`.
- La Sabana y el polo no dan `people()`: ponen a su gente entre sus sitios, con ids `persona:`. Sin `goPerson`, el «Ir» de
  esas filas va al `go` de la escena (`irAlNodo`, con prueba); antes no hacía nada (Berón, 2026-12-27). En la Sabana
  aparece junto a la persona en suelo libre (`sabana/domain/junto-persona.ts`) o, si está en una sala con interior
  aparte, dentro de ella; `src/sabana-junto-persona.test.ts` lo recorre para todos, a varias horas y días.
- Santuario 3: las 16 entrenadoras del santuario 1 (`TrainerCrowd.positions`), al punto del camino más cercano a ella.
  Santuario 1: sus 33 personas (al sitio de su bloque del día). Las naves no tienen (solo está Doménica).

Petición de Berón (2026-11-17, 18:36): un botón «Áreas» en el menú árbol ([reglas.md](reglas.md) §5.8) que abra el esquema del vehículo donde está ella (Starship, estación o LM), con la idea del mapa de navegación (que abstrae la nave, los asteroides y la estación). Cada área es un nodo; al tocarlo, ella va allí sola, por el camino real o con teletransporte si lo eligió. Un selector cambia de vehículo. Los ajustes de viaje/teletransporte y de vehículo son los mismos que los de Tareas.

## Segunda ronda (Berón, 2026-11-18; [reglas.md](reglas.md) §5.7–5.8): Áreas **replica la ventana de Navegación** (`src/ui/nav-map.ts` y sus estilos): arriba un mapa tridimensional del vehículo que se gira y se amplía; debajo, las áreas con su descripción y el botón de ir.

## Cómo se ve

| Parte | Qué tiene |
|---|---|
| Barra de arriba | Solo **⚙︎** («Ajustes de áreas») y **×** («Cerrar áreas»), de 44 px. Sin texto encima del mapa ni botones de zoom o inclinar (Berón, 2026-11-20: el zoom se hace con los dedos). |
| Mapa 3D | Cada área es la caja real del plano (metros, ejes del vehículo): los compartimentos de la ISS, las cubiertas de la Starship con la cubierta de vuelo encima, y en el LM una columna por puesto donde se está de pie. Cada área es una esfera en su sitio; las escotillas, líneas discontinuas; debajo, anillos de base; en el santuario 1, cada tronco es una línea con sus pisos unidos a él y los casquetes, contornos (una pieza cerrada, como la pantalla de inicio: Berón, 2026-11-20). Donde está ella va en verde («· aquí») y la elegida en dorado. **Un dedo arrastrado lo gira, dos dedos pellizcando lo amplían** (la única excepción de §5.7, junto al mapa de Navegación); sin joystick de cámara ni botones. Tocar una caja la elige y la marca en la lista. |
| Lista de debajo | Una línea con el vehículo («Módulo (automático)») y cómo se va («Viaje: el camino real» o «Teletransporte»). Después, cada área: su nombre (con «Aquí» si está ella), su código, **qué hay** (en la ISS y la Starship, el tipo de módulo y lo que se puede usar en él; en el LM, la línea del puesto) y su botón **«Ir»** de 44 px. Tocar la fila (no el «Ir») la elige en el mapa. |
| Ajustes (⚙︎ → icono de lista) | Ocupan el sitio del mapa y la lista. **Ir a una tarea**: Viaje / Teletransporte. **Vehículo**: Automático: donde está ella · Nave (Starship) · Estación · Módulo. Son `taskTravel` y `taskVehicle` de `codeship.ajustes`: los mismos de los ajustes de Tareas ([viaje-a-una-tarea.md](viaje-a-una-tarea.md#ajustes-de-tareas)), una sola fuente. «Todos» no sale aquí (el mapa enseña un vehículo); si en Tareas se eligió «Todos», Áreas enseña donde está ella. |

La ventana ocupa toda la pantalla (`body.in-areas`): el menú árbol se oculta mientras está abierta y vuelve tal como estaba al cerrarla (con su ×, con Escape o al tocar «Ir»).

Ir a un área

- **Viaje** (por defecto): el mismo motor de «Ir» de las tareas (`JourneyDriver.goTo`), con el sitio del grafo del área (`estacion:<accesorio>`, `nave:<accesorio>`, `puente:nav`, `modulo:<puesto>`). Al llegar no usa ninguna máquina: se queda allí y lo dice («En: Destiny»). Si hay que volar antes, para donde se vuela con el aviso de siempre (reglas.md §3.5).
- **Teletransporte**: como en las tareas, con fundido y el aviso «Teletransporte (elegido en Áreas)»; si los vehículos no están unidos, la lleva a lo que los une y dice por qué.

## Todos los niveles (2026-11-19)

La misma ventana (`ui/areas-window.ts`) en las naves y en los santuarios 1 y 3, cada uno con sus datos: cada área es una
esfera en su sitio, y la lista tiene los chips de categoría (en las naves, el tipo de módulo; en el santuario 1, la del
edificio; en el 3, Troncos, Pisos, Instalaciones y Exterior: `aerial-sanctuary/domain/area-category.ts`). Se abre con «−» del
mando de la Switch ([ux-acciones.md](ux-acciones.md)).

## El alcance, compartido (2026-11-19)

Berón: los niveles comparten sistemas, no copias. El alcance del engranaje es uno solo (`AreasWindow` sobre
`AreaMap.scopes` de `tasks/application/areas.ts`): cada nivel da su jerarquía en su mapa y la ventana pone la misma
lista, los mismos chips y el mismo filtro.

| Nivel | Arriba (lista de vehículos o islas) | Jerarquía (`AreaMap.scopes`) | Áreas |
| --- | --- | --- | --- |
| Santuario 1 | (un solo sitio: «Todo el santuario»; sin filtros en el engranaje, 2026-11-28) | — | pisos, anillos, troncos |
| Santuario 3 | (un solo sitio: «Todo el santuario», todas las islas; sin filtros en el engranaje, 2026-11-28) | — | salas, pisos, miradores |
| Naves | el vehículo | Starship: Cubiertas (la de vuelo y las tres); estación: Módulos — `interiorAreas` | compartimentos (los camarotes van con el módulo o la cubierta a la que se abren) |

- «Automático: donde está ella» es el nivel más ancho del área donde está (su edificio, su cubierta, su módulo); el
  santuario 1 lo dice mejor fuera de los edificios (el casquete que pisa, `scopeAt`). En otra isla o vehículo no hay
  «donde está ella»: se ve todo. Al cambiar de isla o vehículo, el alcance vuelve a «Automático».
- Una isla o vehículo sin jerarquía (el glaciar, el LM) no enseña el grupo «Mostrar».

## Santuarios 1 y 3: solo Viaje/Teletransporte (2026-11-28)

Berón: «En sanctuary6 existe el filtro de estación/nodriza porque ambas ofrecen servicios similares, pero en sanctuary3 y
sanctuary1 no existen servicios repetidos por lo que vamos a retirar los filtros de ajustes, nos quedamos solo con el de
viaje/teletransporte y mostramos la lista de todo el santuario». Es una opción del módulo compartido
(`wholePlace("Todo el santuario")` de `src/ui/task-settings.ts`), que cada santuario pone al cargar: el engranaje de
**Tareas**, **Áreas**, **Misiones** y **Alfombras** solo tiene Viaje/Teletransporte (las alfombras, el suyo de cada
estación); las listas enseñan todo el santuario (en el 3, las áreas de todas las islas) con sus **chips de categoría**,
que se quedan. Las naves (nivel 6, `offerVehicles`) siguen con su vehículo y sus cubiertas o módulos.

## Cada santuario, su Mapa, y todos completos (T108, D136, D138; 2026-12-14)

Berón: «me ha dado la impresión de que el mapa de sanctuary3 y sanctuary2 apuntan a la isla Galápagos? Se supone que deben
estar separados, aún no hemos creado una vía de viaje entre sanctuarys… Tanto los lugares de la planta nuclear como del
fondo marino deben aparecer en el mapa de sanctuary2, revisa que los mapas de los sanctuarys están completos».

- **Qué pasaba**: el 2 y el 3 son la misma escena (`aerial-sanctuary.ts`) y el mismo plano (`data/layout.ts`); el Mapa
  del 2 recorría todas las islas del plano y listaba **47 sitios del 3** (la Isla de las alturas de Galápagos con sus 12
  zonas, el glaciar, la lanzadera, el parque, el muelle, la plataforma y las compuertas y el helipuerto de fuera), cuyo
  «Ir» acababa en «está en el santuario 3». La Guía (Misiones/Jornada) del 2 dibujaba también las islas del 3, y
  «Personajes» enseñaba a quien estuviera en el otro santuario.
- **Ahora**: `aerial-sanctuary/domain/mapa-nivel.ts` decide de qué santuario es cada sitio (`delNivel`, `areasDelMapa`):
  el 2 es lo que hay en la nave (`inHallScene`) y tras sus compuertas; el 3, todo lo demás. Lo usan el Mapa, la Guía (en
  el 2, solo la esfera de la nave) y «Personajes». Lo garantiza `domain/mapa-nivel.test.ts` para **todos los niveles**:
  el 2 no lleva nada del 3 (ni Galápagos), el 3 (reino e isla) nada de la nave ni de lo de tras sus compuertas, el 1 solo
  lo suyo y las naves (6) solo sitios de la estación, la Starship y el LM.
- **El 2, completo y con su jerarquía**: el chip y el alcance **Escena** (`ESCENAS_S2`: la nave, la planta nuclear, el
  fondo de la fosa). La planta: cada sala en su sitio tras 60 m de roca (antes todas en un punto); el fondo: sus 7 sitios
  (`data/fondo-hadal.ts sitiosFondo`: la compuerta, el Limiting Factor, el cangrejo herradura adulto, las chimeneas, el
  volcán, la carroña con la fauna hadal y los xenofióforos), sobre la boca del pozo. Su **«Ir»** (`trasCompuerta`) vuela
  a la compuerta, la cruza y sigue: en la planta anda hasta la sala (`irA`); al fondo sale **a nado** con «Abismo» y
  «Luz» (o en el submarino si no puede lanzarlos) y nada solo hasta el sitio (×3 mientras dura el «Ir», nuestro; tocar el
  joystick lo deja). `CompuertaHost.enter(id, { destino })`.

| Mapa | Lo que tiene (entradas) | Lo que faltaba o sobraba (T108) |
| --- | --- | --- |
| 1 · Terrestre | Pisos, anillos y casquetes de su plano (sin troncos ni puntas de frutales, que no son destinos: nuestro) | Nada: ya era solo suyo y completo |
| 2 · Marino | 86: la nave (pisos en esferas, campus del entrenamiento, planta de autosustento con sus máquinas y su consola, esclusa, cuartel, kraken, emblema, lago), 6 salas de la planta nuclear y 7 sitios del fondo; chips Planta nuclear y Fondo de la fosa | **Sobraban** 47 sitios del 3 (Galápagos y demás islas); **faltaba** el fondo de la fosa; la planta estaba en un punto |
| 3 · Reino | 104 (las dos zonas; las de la otra, con «Ir» que cruza la puerta): los 26 pisos en 7 molinos-árbol y cada molino, el lanzacohetes (2 columnas, sus pisos, cubierta, trinchera y pie), casquetes, la abeja, el dragón | Nada del reino; la recepción de lo del 6 la hace T107 |
| 3 · Isla | La isla de Galápagos (12 zonas por altura), el despegue, el glaciar, y ahora las 7 columnas de los molinos con su hélice del chorro y la torre de la caída con su casa de máquinas | **Faltaban** los 7 molinos de la isla y la torre (vaso y casa de máquinas), pendientes en [molinos-arbol.md](molinos-arbol.md) |
| 6 · Naves | Estación (módulos), Starship (cubiertas y cubierta de vuelo), LM (puestos) | Nada: ya completo |

Capturas: ![El Mapa del 2, chip Fondo de la fosa](../screenshots/t108-mapa-s2-fondo.jpg)
![«Ir» a la Planta Atómica desde el Mapa del 2](../screenshots/t108-ir-planta-triga.jpg)
![«Ir» a las chimeneas: sale nadando y llega](../screenshots/t108-ir-fondo-chimeneas.jpg)
![El Mapa del 3 en la isla, con la torre de recogida](../screenshots/t108-mapa-s3-isla.jpg)

## Mapa y Tareas, ligados a su santuario (T113, D141; 2026-12-14)

Berón: «Los mapas/tareas deberían estar ligados al sanctuary de modo que al cambiarlo deberían pedir actualizarse,
quizás deberían ser parte de un test o similar?».

- **Una sola fuente**: cada santuario saca su Mapa y sus Tareas de sus datos con las mismas funciones que usa su escena:
  el 1, `sanctuary-one/application/mapa-s1.ts` (`areasDelMapaS1`, `sitioDeMision`, `sitioDeIniciacion`); el 2 y el 3,
  `aerial-sanctuary/application/ligado-s23.ts` (`mapaDelNivel`, `tareasDelNivel`, `retoDeServicio`); el 6, los mapas de
  sus planos (`tasks/application/areas.ts`) y sus tareas (`task-list.ts collectTasks`). Lo que se añade al plano entra
  solo en el Mapa.
- **La prueba** `tasks/application/ligado.test.ts` compara, en cada santuario, **lo que la escena construye** con su Mapa
  y sus Tareas (`tasks/application/ligado.ts desligados`), sin listas de sitios a mano:
  - el 1: cada suelo y agua (su área), cada cosa con reto; cada paso de la iniciación y cada misión de la jornada debe
    encontrar su máquina (antes, la que no la encontraba desaparecía sin aviso);
  - el 2: lo mismo de la nave, más cada entrada de vuelo, cada sala de la planta nuclear y sus máquinas con reto, cada
    sitio del fondo de la fosa, cada compuerta (`SITIO_COMPUERTA`: un destino nuevo no compila sin su sitio) con su
    máquina del botón naranja, y las criaturas protagonistas (`PROTAGONISTAS`); sus puestos y su jornada (comedor,
    esterilla);
  - el 3 (reino e isla): suelos, aguas, máquinas, entradas de vuelo, cada estructura sobre su nube, las criaturas; los
    puestos, el lanzamiento y la jornada; sin lo retirado (D118, D119);
  - el 6: cada compartimento y cada máquina con algo que hacer de la estación y de la Starship, cada puesto del LM, y
    cada clase de tarea (`hechosDeTodas` las saca todas) debe llevar a un sitio de su Mapa;
  - cada máquina con reto debe tener su ficha (`CAMPUS_RETOS`, `RETOS_S2`, `RETOS_RECEPCION`, `RETOS_PN`).
- **Qué no es destino** (nuestro, `ligado.ts`): las partes de un edificio-árbol (tronco, tubos de las ramas, puntas de
  los frutales, techo), cubiertas si su edificio tiene entradas en el Mapa; lo que está dentro de un sitio (la piscina de
  una sala); y el entorno (el mar, el paisaje y su fauna libre, el iceberg a la deriva).
- **Lo que encontró**: en el 6, la Cupola (el puesto robótico), la Bishop y Quest (los trajes y la esclusa) no estaban en
  el Mapa de la estación (solo entraban los compartimentos con una máquina de tareas): ahora entran, con «Ir» a su
  primera máquina. En el 3, el suelo del helipuerto de la isla seguía pisable sin dibujarse ni estar en el Mapa: se
  retira como los demás helipuertos (D118).

**Cómo se añade un sitio** (un edificio, un piso, una sala, una compuerta, una máquina con reto, una criatura):

1. Constrúyelo en el plano de su santuario (en el 2 y el 3, `data/layout.ts` y sus módulos; en el 1,
   `sanctuary-one/data/layout.ts`; en el 6, el plano de la estación o de la Starship) con su **área** (`b.area`, su
   `AreaDef`): sus suelos, aguas y máquinas llevan el id de esa área. El Mapa lo recoge solo.
2. Una máquina con reto: su `reto` con su ficha en la tabla de retos; un puesto o una tarea nueva: su máquina en el plano
   (las Tareas la buscan por su id). Una compuerta nueva del 2: su fila en `COMPUERTAS_S2`, su sitio en `SITIO_COMPUERTA`
   y su máquina (botón naranja) en ese sitio. Una sala de otra escena del 2: en `SALAS_PN` o `sitiosFondo` y su área en
   `planta-s2.ts plantaEnAreas`. Una criatura protagonista: su ficha en el plano y su fila en `PROTAGONISTAS`.
3. `npx vitest run src/modules/tasks/application/ligado.test.ts`: si algo no casa, el mensaje dice qué y dónde.

**El botón de la compuerta de la planta** (Berón: «acabo de encontrar la compuerta en sanctuary2 hacia la planta
atómica pero no veo que se muestre ningún botón para entrar»): T105 lo medía a 36 m de un punto 32 m dentro del agua,
así que pegada a la roca junto a la compuerta, a más de ~20 m de su centro, no salía. Ahora (`domain/alcance.ts`,
`MachineDef.reachAxis`) se mide al tramo entero de ese punto a la compuerta en la pared: sale en la compuerta, en la roca
de alrededor (36 m) y delante en el agua, desde cualquier lado y altura; también en la de arriba. Lo prueba
`domain/alcance.test.ts`.

## Personajes sincronizados (D153, T116)

> Berón, 2026-12-14: «además no lo veo en personajes, eso también debería tener su test, para que humanos, maestros,
> emblemas y protectores siempre se sincronizen no?».

- **Qué pasaba**: «Personajes» del 3 listaba solo las entrenadoras y los maestros; del 1, el personal, los maestros y los
  cerdos nacidos; del 2, los maestros. Faltaban los emblemas en su forma animal (el cerdo del globo, el cangrejo
  herradura del agujero negro, la abeja de su esfera), las abejas nacidas, el personal de la planta y **los tres
  protectores** (la anaconda, el kraken y el dragón).
- **Ahora**: cada santuario da su **censo** sacado de sus registros (`sanctuary-one/application/personajes.ts`
  `censoS1`; `aerial-sanctuary/application/personajes.ts` `censoS2`, `censoS3`): humanos, maestros (forma humana), el
  emblema en sus dos formas y el protector. Su escena solo dice dónde está cada uno y qué hace; `personajesDe`
  (`tasks/application/personajes.ts`) pone a **todos**, y a quien la escena no sabe situar (en la otra zona, tras una
  compuerta), en su sitio del Mapa con «no se le ve desde aquí». El «Ir» de un emblema o protector lleva a su sitio del
  Mapa (la ficha del dragón, la del kraken, la cuna) o, en el 1, al sitio más cercano a él.
- **La prueba** (`tasks/application/personajes.test.ts`): para el 1, el 2 y el 3 (reino e isla, el mismo censo), cada
  miembro de cada registro (el personal, los maestros, las entrenadoras, la planta y los miembros de su jornada) sale en
  su censo; cada santuario de la tabla de [emblemas-y-protectores.md](emblemas-y-protectores.md) lleva su emblema (animal
  y humano) y su protector; «Personajes» no deja a nadie fuera; el sitio de cada emblema y protector está en el Mapa de su
  santuario. Las naves (el 6) solo tienen a Doménica: no aplica.
- En vivo (iPhone 13): el 1, 49 filas (con «El cerdo» y «La anaconda»); el 2, 31 (con «El cangrejo herradura» en sus dos
  formas y «El kraken»); el 3, 35 (con «La abeja» y «El dragón», en su ronda en el mapa).

## Para más adelante (no hecho)

Berón puede pedir que las misiones usen el mismo mapa: un mapa que resalte el área de la tarea elegida. El mapa ya está pensado para eso: un nodo solo sabe dónde está, cómo se llama y su sitio del grafo (`AreaNode.goal`), que es el mismo que da `taskGoal` para una tarea; bastaría con marcar el nodo cuyo sitio es el de la tarea.

## Archivos

- `src/modules/tasks/application/areas.ts` (puro, con tests): `interiorAreas`, `starshipAreas`, `landerAreas`, `scopeOfNode`; cada `AreaNode` lleva su caja (`centre`, `half`), su descripción (`desc`) y su sitio en la jerarquía (`scope`); el `AreaMap`, la jerarquía (`scopes`).
- `src/ui/areas-window.ts` (la ventana, con la estructura y los estilos de `nav-map.css`), `src/ui/map-gestures.ts` (arrastrar y pellizcar, compartido con Navegación), `src/ui/task-settings.ts` (los ajustes compartidos con Tareas).
- `src/journey.ts`: `goTo(sitio, nombre)`.
- Recorrido: PX-42 (`tareas-ajustes`). Casos: HAB-42.

## Lugares de interés y sus chips (H2, Berón 2026-12-15)

El Mapa del 2 y del 3 lista solo los lugares de interés (`destinosTeletransporte`: pisos, salas con algo que hacer, las
criaturas, la planta y el fondo), sin troncos ni cubiertas sueltas; todos con teletransporte. Chips por lo que se hace
allí (`domain/area-category.ts chipInteres`, nuestro): Autocuidado, Entrenamiento, Estudio y ciencia, Producción y
talleres, Lanzamiento y fábrica, Criaturas, Exterior; y la gente en dos: «Personajes · humanos» y «Personajes · maestros
y criaturas».

## Planos de los lugares e imagen de los personajes (H7, Berón 2026-12-15)

> «que el mapa muestre planos de los lugares e imágenes de los personajes»

- **El plano de cada lugar**, a la izquierda de su fila (64 × 64, SVG en los colores del pergamino): el suelo en planta a
  su escala real (sin deformar) y lo que hay en él: muebles (madera), máquinas (teja), columnas y tronco (pardo), agua
  (azul), puertas (verde) y lo marcado (dorado). Puro y con pruebas: `tasks/application/plano.ts` (`planoDe`,
  `planoGenerico`, `planoDeNodo`); lo dibuja `ui/plano-svg.ts`; la ventana lo pide con `AreasDeps.plano` y lo guarda.
- **De dónde salen los datos** en el 2 y el 3 (`aerial-sanctuary/application/planos-s23.ts planosS23`, de lo mismo que
  construye la escena): la huella de cada sitio (`L.areas`), sus equipos reales (`L.fixtures`, girados), sus máquinas
  (`L.machines`), los muebles de los pisos de los edificios-árbol (molinos, lanzacohetes, torre de la Starship,
  columnas: sus `instances`, ~1,6 m cada uno, nuestro) y el tronco del que nace el piso; cada sala de la planta nuclear
  con sus equipos (`EQUIPOS_PN`), columnas de roca y puertas; cada sitio del fondo, la cuenca entera (`FOSA`) con todos
  sus sitios y el suyo marcado; un sitio pequeño (menos de 4 m de media caja: una máquina de la planta de autosustento),
  la sala que lo contiene con él marcado (nuestro). La prueba (`planos-s23.test.ts`) pide plano para cada lugar del
  Mapa del 2 y del 3, y de sus datos en más de la mitad.
- **Sin datos**: el plano genérico de su categoría (`patronDe`: piso, descanso, estudio, taller, lanzamiento, criatura,
  exterior, nuclear, fondo), nunca vacío, con las proporciones de su caja. Así salen hoy las naves (nuestro: sus datos
  de planta, para más adelante) y en el 1 los casquetes vacíos.
- **El retrato de cada personaje**: `personajesDe` da a cada fila su `retrato` (`retratoDe`: un humano, su cara; un
  maestro, emblema o protector, la figura de su especie en la librería de morfología, `figuraDeEspecie`, que incluye
  los guardianes de las segundas partes). `adapters/three/retrato-miniatura.ts` dibuja cada uno **una vez** con un
  renderer pequeño (96 px) fuera de la pantalla y guarda la imagen; la ventana solo los pide para las filas que se ven
  (IntersectionObserver), de uno en uno y uno por fotograma, para no congelar el móvil. Mientras, el icono de su chip.
  La prueba (`personajes.test.ts`) exige figura para cada no humano de los censos del 1, el 2 y el 3.

Capturas: ![Retratos de los maestros del 3](../screenshots/h7-mapa-retratos.png)
![Planos de los pisos del 3 y de la planta del 2](../screenshots/h7-mapa-planos.png)

**También en el mapa de arriba (A6, Berón 2026-12-15: «los planos se pidieron para el mapa que se muestra sobre la
lista/filtro»)**: cada lugar lleva su plano tumbado en el suelo de su caja, que gira y se inclina con el mapa, en los
mismos colores que su fila (`planoEnCaja` en `tasks/application/plano.ts`, con pruebas; lo pinta
`AreasWindow.drawPlanos`). Un lugar mucho menor que el mapa (una sala en un santuario de kilómetros) lleva su plano
agrandado alrededor de su centro hasta que se lee (28–56 px); uno que taparía a otro ya pintado no sale (primero el
elegido y donde está ella, luego los cercanos); medio transparentes y el elegido opaco, con borde dorado. Un rincón
cuyos datos son los de su sala o su cuenca (la huella no es la de su caja: `huellaDeSuCaja`) lleva en el mapa el genérico
de su categoría a la medida de su caja, no la sala encogida (la sala puede no estar en el mapa, por chip o por ámbito).

![Planos en el mapa del 3, Estudio y ciencia](../screenshots/a6-mapa-planos-s3.jpg)
![Planos en el mapa del módulo lunar](../screenshots/a6-mapa-planos-lm.jpg)

## El 1, como el 2 y el 3 (T127, 2026-12-15)

Lo que ya tenían el 2 y el 3, ahora en el santuario 1 (`sanctuary-one/application/mapa-s1.ts`, prueba `mapa-s1.test.ts`):

- **H2, lugares de interés**: `destinosS1` (27 de 35): cada piso y la cima, los casquetes y las islas de tierra, el mar y
  el globo de agua; fuera las bases del tronco y los anillos de los pisos (se llega desde su piso), además de los troncos
  y las puntas. La prueba de ligado sigue mirando el Mapa entero (`areasDelMapaS1`). Chips de `chipInteres` (los
  mismos): el globo (el cerdo), Criaturas; los casquetes, las islas de tierra y el mar, Exterior (reglas añadidas en
  `area-category.ts`). Todos con teletransporte (H1).
- **A2, cada teletransporte**: `llegadaS1` (tras la puerta de un piso o anillo; si no, su punto) deja de pie a la altura
  de su suelo, o nadando en el mar y el globo, en cada sitio del Mapa, con el mundo entero y con la rejilla a la altura
  de llegada. La escena pide ahora la rejilla a esa altura (antes, a la suya: los muebles del piso de destino podían
  quedar fuera).
- **A6 / H7, los planos**: `planosS1`: la losa del piso, los lóbulos del casquete (redonda), los suelos de la cima o el
  agua del globo; cada mueble a su tamaño en planta (`model(id).size`, girado y a su escala) y el tronco como una franja
  en la cara de la que nace el piso. Los retratos de los personajes ya salían (`personajesDe`).
- **A1, «Ir» a un personaje con teletransporte**: lo común está en `tasks/application/seguir.ts` (`puntoJunto`,
  `puntosJunto`, `Seguimiento`; prueba `seguir.test.ts`), que usan el 1 y el 2/3 (`aerial-sanctuary.ts`). En el 1
  aparece frente a él a ~5,7 m, mirándolo, en el primero de 8 sitios alrededor con suelo a su altura y sin mueble; si
  no, donde está él (en el agua del tronco o del globo); y lo sigue hasta que mueve el joystick (o un reto, un vuelo o
  una ruta se la llevan). Mientras él vuela en su alfombra no hay dónde ponerse: se queda donde está (nunca cayendo) y
  aparece a su lado al posarse. También el cerdo del globo y la anaconda (su cabeza).
- **O16, seguir de verdad**: «Personajes» lleva siempre junto a él y va con él cada fotograma con el mismo hueco
  (`Seguimiento.frame` da `en`) hasta mover el joystick, que se pone ámbar con «Siguiendo»; en todas las escenas con Mapa
  de personajes y tras las compuertas (guarda `src/seguir-escenas.test.ts`;
  [emblemas-y-protectores.md](emblemas-y-protectores.md#o16-2026-12-16-cerca-de-su-guardián-y-con-él-desde-el-mapa)).
- En vivo (iPhone 13): el Mapa del 1 con 27 lugares y sus chips (Exterior 7, Criaturas 1, Autocuidado 4, Producción y
  talleres 9, Entrenamiento 4, Estudio y ciencia 2, humanos 33, maestros y criaturas 16), 27 planos; «Ir» a
  Laboratorios deja en su piso; «Ir» a Nevaeh, a 5,7 m mirándola, y la siguió del restaurante por las ramas y el globo
  hasta la cima.

![El Mapa del 1, Estudio y ciencia, con sus planos](../screenshots/t127-mapa-s1-planos.jpg)
![Personajes del 1 con sus retratos](../screenshots/t127-mapa-s1-humanos.jpg)
![«Ir» a Nevaeh con teletransporte](../screenshots/t127-ir-a-nevaeh.jpg)
