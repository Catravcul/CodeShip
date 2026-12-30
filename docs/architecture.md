# Arquitectura de Codeship (mapa para retomar)

Léelo antes de explorar el código. Reglas de diseño: [design/reglas.md](design/reglas.md) (edificios y pisos: [design/edificios-y-pisos.md](design/edificios-y-pisos.md); la montaña hueca del 3: [design/montana-hueca.md](design/montana-hueca.md); **todo lo que debe tener el santuario 3**: [design/santuario3-estructura.md](design/santuario3-estructura.md), con `aerial-sanctuary/data/inventario.test.ts`). Cambios recientes:
[../CHANGELOG.md](../CHANGELOG.md). Pendientes (checklist, marcar al terminar): [pendientes.md](pendientes.md). **Qué catálogo
actualizar y qué prueba guarda te vigila al añadir algo**: [guardas.md](guardas.md). Lo medido que no se deduce del código
(Three.js, Chromium en móvil, simulación, ramas): [conocimiento/](conocimiento/README.md).

## Stack y comandos

Three.js + TypeScript + Vite; Vitest. Monolito modular hexagonal: `domain/` (reglas puras), `application/` (casos de
uso), `data/` (catálogos con fuente); adaptadores (Three.js, entrada, UI) fuera. `npm run lint:arch` impide que el
dominio importe adaptadores.

| Comando | Qué |
| --- | --- |
| `npm test` / `npx vitest run <ruta>` | Pruebas (correr solo las de lo tocado) |
| `npx tsc --noEmit` | Tipos |
| `npm run lint:arch` | Capas |
| `npm run qa:check`, `npm run check:docs` | Catálogo de recorridos PX y documentos-contrato |
| `npm run experiencia` | Recorridos de jugador con Playwright (iPhone 13), `tools/experiencia/` |
| `node tools/rendimiento-nave.mjs` | Presupuesto de la nave del santuario 3 en vivo (sobre el build; [design/rendimiento-nave.md](design/rendimiento-nave.md)) |
| `web-local.cmd` (doble clic) o `node scripts/web-local.mjs [rama]` | Actualiza la copia y abre el juego en local ([web-local.md](web-local.md)) |
| `npx vite build --base=./` | Build para la web de pruebas |

## Entradas

`index.html` → `src/boot.ts`: portada principal (`ui/portada.ts`, con el marco de los menús `ui/marco.ts`, que lleva a Simulación `ui/start-screen.ts`, Historia
`ui/historia.ts` y Guerras `ui/guerras.ts`; [design/portada.md](design/portada.md); niveles en `modules/levels/data/levels.ts`
y elementos en `modules/levels/data/elementos.ts`) y,
al elegir, carga dinámica de un juego:

| Nivel | Archivo | Qué |
| --- | --- | --- |
| 6 Espacio | `src/main.ts` | Nodriza (Starship), estación (ISS), módulo (Apollo LM), sonda, asteroides y duelos |
| 2 Santuario Marino | `src/aerial-sanctuary.ts` con `src/nivel-escena.ts` = 2 | La nave de la montaña llena de agua con sus burbujas de aire (D60, D61): la misma escena que el 3, sin islas ni compuertas |
| 3 Santuario Aéreo | `src/aerial-sanctuary.ts` | Islas de Cold Sanctuary + la Isla de las alturas con su fauna real (`src/s3-biome.ts`); dentro de la montaña (otra escena, por compuertas) la nave con los edificios del santuario 1 tal cual (`buildTowers`), los pisos de entrenamiento, los insectos gigantes y la pupa; iniciación de Doménica |
| (dentro del 1 y del 3) Microcosmos | `src/microcosmos-academia.ts` (su arte: `adapters/three/academia-art.ts`; su anfitrión común: `src/micro-host.ts`) | La Academia de Platón, la República (Calípolis) y el Liceo de Aristóteles, la misma escena con los datos de cada una, cargada al entrar por la máquina de simulación (la pecera del 1, también en la nave del 3) ([design/microcosmos.md](design/microcosmos.md)) |
| (dentro del 2) Fondo de la fosa | `src/fondo-hadal.ts`, cargada por `src/compuerta-host.ts` | La escena tras la compuerta de arriba de la nave del 2 (T96): el fondo de la fosa de las Sandwich del Sur con el DSV Limiting Factor; el mecanismo genérico «compuerta → otra escena» (`data/compuertas.ts`, [design/santuario2.md](design/santuario2.md) «Las compuertas») |
| 1 Santuario Terrestre | `src/polo.ts` con `src/polo-santuario.ts` (los abre `src/escena-suelta.ts`) | El polo del dragón: los edificios-árbol de Cold Sanctuary en Hinlopen, con la iniciación, la jornada, los duelos y la partida del nivel 1 ([design/polo.md](design/polo.md), [comandante-solar.md](design/comandante-solar.md); los pisos, [design/santuario1.md](design/santuario1.md)) |
| (escenarios propios) Selva y ring | `src/selva.ts`, `src/edificio-combate.ts` (abiertos por `src/escena-suelta.ts`; paseo común `src/escena-propia.ts`) | La selva amazónica del 1 (Mamirauá, [design/selva-amazonica.md](design/selva-amazonica.md)) y el edificio del ring con el restaurante por compartimentos ([design/ring-combate.md](design/ring-combate.md)) |
| 8 Santuario Sol | `src/santuario-sol.ts` | La región activa 13664 del Sol a escala real (D167, T125, L4): granulación, manchas, espículas, bucles y los ofanim que charlan por hilos; Doménica vuela como ofanim con el mando compartido ([design/santuario8-sol.md](design/santuario8-sol.md)); dominio `modules/sol`, dibujo `adapters/three/ofanim.ts` y `sol-region.ts`, burbujas `ui/burbujas.ts` |

Los archivos `src/<proceso>.ts` (bridge, station-*, lander-*, probe-*, eva-mode, wrath-mode…) son pegamento de cada
modo de juego del espacio; `main.ts` los cablea con una línea cada uno (evita conflictos al fusionar:
[conocimiento/ramas.md](conocimiento/ramas.md)).

## Carpetas

```
src/core/               unidades, escala y separación (Cómoda 1,5× / Amplia 2 m), realidad de cada dato, tiempo de a bordo
src/modules/<m>/        dominio por módulo (ver tabla)
src/content/            generadores deterministas (asteroides)
src/adapters/three/     modelos y escenas Three.js (aerial-models, s1-models, starship-model, station-model…)
src/adapters/input/     Walker (joysticks «Moverse»/«Mirar»), teclado
src/adapters/storage/   partidas guardadas
src/ui/                 HUD: menú árbol (root-menu), ventanas de mapa (map-window), tareas, áreas, retos (duel-view),
                        mandos de la Switch de todos los niveles (game-pad sobre action-pad), botón naranja (interaction)
tools/experiencia/      recorridos PX en vivo; docs/qa/ su catálogo y registro
docs/design/            un documento por sistema; docs/research/ investigación con fuentes
```

## Módulos (`src/modules`)

| Módulo | Qué |
| --- | --- |
| `ship`, `flight`, `navigation`, `mothership`, `flight-deck` | Vehículos reales, vuelo 6DOF, mapa y piloto automático, cabina de la nodriza |
| `station`, `life-support`, `robotics`, `eva`, `lander-cabin` | ISS, ECLSS real con averías con causa, brazo, paseos, cabina del LM |
| `celestial`, `expedition`, `imports` | Asteroides reales (JPL), cometas, sonda, importaciones desde la Tierra |
| `insignias` | Las seis insignias de cada santuario: lo que se les hizo (con fuente), su cortejo junto al guardián y las etapas prenatales de las de la guerra |
| `mind-duel`, `subjugation`, `asteroid-wrath`, `nano-net`, `levels` | La ficción: mentes de asteroides, duelo, ira, nano_net |
| `chores`, `tasks`, `missions`, `notices` | Retos de código por pasos, lista de tareas y Áreas, misiones de Nevaeh, avisos |
| `crew`, `wellness`, `medical`, `kitchen` | Necesidades de Doménica, yoga/ejercicio/sueño, protocolos médicos, cocina |
| `personajes` | Personas por piezas: catálogo (`data/piezas.ts`), receta y azar (`domain/receta.ts`), las del jugador (`domain/guardados.ts`); dibujo `adapters/three/personaje.ts`, creador `ui/creador-personaje.ts` ([creador-personajes.md](design/creador-personajes.md)) |
| `jornada` | La jornada diaria aleatoria de todos los santuarios (D148): reparte y mezcla a los miembros por las áreas ([misiones-y-jornada.md](design/misiones-y-jornada.md) §5) |
| `habitat`, `garden`, `pets`, `poultry`, `cultured-meat`, `family`, `sanctuary`, `adoption` | Vida a bordo antigua (en pausa tras el reinicio, `REAL_ONLY`) y catálogo de especies |
| `aerial-sanctuary` | Santuarios 3 y 2 ([design/santuario3-estructura.md](design/santuario3-estructura.md), inventario en `data/inventario.test.ts`). Mundo andable `domain/walk.ts`, vuelos y puestos (`application/stations.ts`); el bioma: `domain/bioma.ts` (cadena alimenticia genérica, `BiomeDef`), `data/bioma-real.ts` (Galápagos fuera), `domain/mountain.ts`, `domain/bioma-crowd.ts`. La nave: esfera de 1025 m con el lago en su ecuador (`data/esfera.ts`, D36; pared, agua y repisas en `data/montana.ts`; dibujo `adapters/three/s3-esfera.ts`), el centro galáctico y el sistema solar (`data/centro-galactico.ts`, `domain/orbitas.ts`; murales `adapters/three/s3-murales-lienzo.ts` y `s3-sol-historias.ts`; dibujo `s3-centro-galactico.ts`), los pisos en esferas (`data/pisos-esfera.ts`, vuelo entre ellas `domain/vuelo-esferas.ts` y `application/ruta-volando.ts`), los árboles colosales (`data/arboles-colosales.ts`, dibujo `adapters/three/s3-giant-trees.ts`), la abeja (`domain/abeja.ts`, `data/pupa-abeja.ts`), el Carbonífero (`data/carbonifero.ts`), las larvas (`data/larvas-lago.ts`), las plantas (`data/plantas-nave.ts`). Los maestros insecto-humanos: `data/maestros.ts`, `application/maestros.ts`, dibujo `adapters/three/s3-maestros.ts`. Volar con el hechizo: `domain/vuelo-libre.ts` ([design/gravedad-s3.md](design/gravedad-s3.md)). Reglas de todo santuario: `data/reglas-santuario.test.ts` (3) y `data/reglas-s2.test.ts` (2); fauna del 2 `data/fauna-s2.ts` y `data/fondo-hadal.ts` |
| `sanctuary-one` | Santuario 1: catálogo de modelos por categoría (`data/models/`), pisos amueblados (`data/floors/`; edificios de hoy `TOWERS` y guardados `TOWERS_AMPLIOS` en `data/site.ts`), reglas de cambios a gran escala (`data/overrides.ts`), reglas de organización de edificios y pisos (`domain/organizacion.ts`; la cima con castillos: `data/castillos.ts`, toboganes `domain/tobogan.ts`, guerra de almohadas `domain/guerra-almohadas.ts`, en juego `src/s1-castillos.ts`), paisaje, jornada y rutas (alfombras), rejilla del paseo, población; retos (`data/retos.ts`, `application/challenges.ts`), misiones (`data/misiones.ts`, `domain/workday-missions.ts`), trepar/saltar (`domain/climb.ts`), la iniciación (`data/iniciacion.ts`, `domain/iniciacion.ts`), el pulpo gigante miembro (`domain/pulpo-miembro.ts`, `data/pulpo-lecciones.ts`, dibujo `adapters/three/s1-pulpo.ts`), animales vivos (`application/wildlife.ts` sobre `fauna`; datos: `data/ciclos-de-vida.ts`, `data/etograma.ts`, `data/rasgos.ts`) |
| `poderes` | Lo que enseña de su poder cada guardián: aura, rayos u ondas y fantasmas de su zona ([design/poder-guardianes.md](design/poder-guardianes.md)): `data/poderes.ts`, `domain/poder.ts`; dibujo `adapters/three/poder-guardian.ts` y `fantasmas-ambiente.ts` |
| `sol` | Santuario 8 ([design/santuario8-sol.md](design/santuario8-sol.md)): las capas del Sol con fuente (`data/capas.ts`, `recorridoAlNucleo` para T126), el ofan (`domain/ofan.ts`, `faltasOfan`), su motor (`domain/motor.ts`), la mente por hilos y la charla (`domain/hilos.ts`), los edificios de plasma (`domain/edificio.ts`, β < 1), el vuelo (`domain/vuelo.ts`) y la escena (`data/escena.ts`, `PUNTO_DESCENSO`) |
| `combate` | El reto de posturas ([design/ring-combate.md](design/ring-combate.md)): ángulos del cuerpo, cinemática directa e IK por punto (`domain/postura.ts`), el asalto por intercambios (`domain/ronda.ts`), las técnicas de MMA (`data/posturas.ts`) y el ring, el despertar y los gestos del rival (`data/ring.ts`) |
| `selva` | La várzea de Mamirauá: fuentes y árboles (`data/mamiraua.ts`), suelo, agua y bosque (`domain/varzea.ts`) |
| `catalogos` | Los catálogos de cada santuario y área (D176): lo que registra la escena (`data/en-escena.ts`), sus entradas con fuente, enlace y etiqueta (`data/catalogos.ts`) y la prueba común; genera [design/catalogos.md](design/catalogos.md) |
| `qa-vivo` | Lista de lo creado y su revisión en vivo con fecha (`data/revisado.ts`, genera [qa/revision-en-vivo.md](qa/revision-en-vivo.md)) |
| `microcosmos` | Microcosmos de la máquina de simulación: cada uno como datos (`data/tipos.ts` `MicroDatos`, `data/microcosmos.ts` `MICROS`), el lugar con fuentes (`data/academia.ts`, `data/republica.ts`, `data/liceo.ts`), mundo andable a escala de insecto y rutas (`application/mundo.ts`), días y ciclo de vida (`domain/vida.ts`), historia por pasos (`domain/historia.ts`) |
| `fauna` | Compartido entre santuarios ([design/fauna.md](design/fauna.md)): ciclos de vida, etograma, deseos, depredación por stats, deambular, cuerpos articulados (`domain/`) plantas como comida contable (`domain/forage.ts`: luz, calor, crecimiento logístico, pastoreo) y la cadena alimenticia viva (`application/ecosystem.ts`, con el gancho `Forage` para quien cuenta la comida); dónde reposa cada especie y cómo se posa en lo vertical (`domain/posadero.ts`, T38); la guardia de cada protector (`domain/guardia.ts`, su registro `application/guardias.ts`, D166), el factor de escala de los emblemas (`domain/emblema.ts`, D128) y sus vientres (`domain/vientre.ts`, D145). La librería de morfología y la galería de conductas: `data/morfologia/`, con la regla del catálogo propio obligatorio (`especies-en-escena.test.ts`). Sin datos de ningún santuario: cada uno pasa sus especies |
| `fauna` | Compartido entre santuarios ([design/fauna.md](design/fauna.md)): ciclos de vida, etograma, deseos, depredación por stats, deambular, cuerpos articulados (`domain/`) plantas como comida contable (`domain/forage.ts`: luz, calor, crecimiento logístico, pastoreo) y la cadena alimenticia viva (`application/ecosystem.ts`, con el gancho `Forage` para quien cuenta la comida); dónde reposa cada especie y cómo se posa en lo vertical (`domain/posadero.ts`, T38). Cuándo un animal ataca a una persona y cómo lo calma el vínculo (`domain/ataque-humano.ts`, `application/tratos-humano.ts`, K4; en el 1, `src/s1-tratos.ts`). La librería de morfología y la galería de conductas: `data/morfologia/`, con la regla del catálogo propio obligatorio (`especies-en-escena.test.ts`). Sin datos de ningún santuario: cada uno pasa sus especies |
| `duelo-amistoso` | Compartido ([design/duelo-amistoso.md](design/duelo-amistoso.md)): superar a las criaturas poderosas jugando con ellas como con un gatito (bloquear, esquivar, recibir a propósito; caricia, juego, broma, alabar, premio; tensión, excitación, frustración y vínculo), `domain/duelo.ts`; grupos (varios a la vez, coordinados): `domain/grupo.ts`; el encuadre del duelo en el agua (la cámara bajo la superficie, detrás de su hombro): `domain/encuadre.ts`; la pantalla `ui/duelo-view.ts`. Lo usan el santuario 3 con sus insectos encargados (`aerial-sanctuary/data/encargados.ts`, `data/duelos-insectos.ts`, `application/encargados.ts`) y el 1 con sus seis poderosos (`sanctuary-one/data/poderosos.ts`, `application/poderosos.ts`, en juego `src/s1-poderosos.ts`) |
| `magia` | Compartido ([design/grimorio.md](design/grimorio.md)): el grimorio (`domain/grimorio.ts`: conocer por aprenderlo o por la parte del cuerpo, aprender, energía mágica, enfriamiento, partida), el hechizo de talla (`domain/talla.ts`: la talla que pasa por una puerta y cabe en una sala), lo que hace cada hechizo en el mundo y en el duelo (`domain/efectos.ts`, T31), los elementales fuego, agua, aire y tierra (`domain/elementales.ts`: en cualquier sitio, D38; `sobreElMar` es la costumbre de los maestros; `ensenar` entre grimorios), el hechizo de volar (`domain/vuelo.ts`, T45/T48: despegar, A sube, X baja, ZR se posa; la escena con `aerial-sanctuary/domain/vuelo-libre.ts`), Seis manos y sus brazos de luz (T48, `adapters/three/brazos-de-luz.ts`), el grimorio magnate (`Grimorio.magnate`: todos los hechizos, ajuste de la portada `ui/settings-magnate.ts`, D35) y el catálogo de hechizos (`data/hechizos.ts`: la talla, volar, los de los 17 insectos, los 6 poderosos y los elementales; uno nuevo entra solo en el magnate). El de la jugadora en un santuario: `src/grimorio-jugadora.ts` (y `marDeMundo`); el efecto: `adapters/three/hechizo-efecto.ts`, las marcas de revelar y el rumbo `hechizo-marcas.ts`, los elementales `elementales.ts` (`ElementalesVista`, la API para lanzarlos desde cualquier integrante); en el mando: el modo hechizos de `ui/game-pad.ts` y `ui/spell-pad.ts` (T55); las formas del Cambio de forma salen de la librería de morfología (`data/formas.ts`, T78); la formación, el árbol de los hechizos como tabla periódica (`domain/formacion.ts`, `data/formacion.ts`, ventana `ui/formacion-window.ts`, T78) |
| `oasis` | El oasis subterráneo, el 4 ([design/oasis.md](design/oasis.md)): `data/oasis.ts` (medidas y sitios), `domain/caverna.ts` (suelo, agua, bóveda), `domain/dragon.ts` (el camino del guardián), `data/fauna.ts`; su escena, `src/oasis.ts` con `src/oasis-fauna.ts` y `adapters/three/oasis-*.ts`. |
| `maestros` | Los maestros de los escenarios del 1, uno por especie ([design/sabana-map.md](design/sabana-map.md)): `domain/maestro.ts` (horas y sitio), `data/sabana.ts` y `data/polo.ts`; su escena, `src/maestros-escena.ts`. |
| `trazos` | Compartido ([design/retos-trazos.md](design/retos-trazos.md)): retos que se dibujan con el dedo como una varita mágica. Glifos de las fórmulas con su orden de trazo (`data/glyphs.ts`), comprobación del trazo (`domain/trace.ts`), compuestos reales con su aspecto y su molécula (`data/compounds.ts`); la pantalla, `ui/trace-view.ts` (`openTraceChallenge`). Los usa el santuario 3 (`aerial-sanctuary/data/retos-trazos.ts`) |
| `protecciones` | Compartido (O7b): la protección de cada santuario: el límite escalonado (`domain/limite-escalonado.ts`: calma, aviso que mece, banda que empuja y devuelve; círculo o cuadrado redondeado, con o sin techo), su escalada en vivo con los mensajes de la esquina (`application/proteccion-viva.ts`) y la de cada área (`data/protecciones.ts`, `PROTECCIONES_SANTUARIOS`); en escena, `adapters/three/proteccion-escena.ts` (O17: la tormenta en la pantalla, `tormenta-pantalla.ts`, con `domain/tormenta-borde.ts`; la corriente de `fondo-torbellinos.ts`) |
| `nubes` | Compartido ([design/nubes.md](design/nubes.md), D8): las nubes reales de cada clima con su fuente (`data/nubes.ts`: estratocúmulos y altoestratos antárticos del 1; lenticulares, estandarte y orográficas del Karakórum del 3) y sus formas puras (`domain/nubes.ts`); dibujo en `adapters/three/nubes.ts` (una malla instanciada por santuario) |
| `gravity`, `ship-bay`, `cinematicas` | Gravedad por giro y saltos de 0 g ([design/gravedad.md](design/gravedad.md)); la bahía de la nave ([design/bahia-de-la-nave.md](design/bahia-de-la-nave.md)); cinemáticas de los eventos únicos ([design/cinematicas.md](design/cinematicas.md)) |
| `settings`, `saves`, `story`, `body` | Ajustes (en la esterilla), partidas, historia, posturas |

## Patrones

- **Datos con fuente:** cada número real lleva fuente y etiqueta (`fact()` en `aerial-sanctuary/data/sources.ts`, `Reality` en `core/reality.ts`).
- **Mundo andable:** `aerial-sanctuary/domain/walk.ts` (suelos, agua —también redonda, `Water.ball`—, sólidos en planta; paso de 0,6 m; `dropTo` para caer de un borde; `grounds`: un terreno como función de altura y pendiente, el de la Isla de las alturas). Lo usan los santuarios 3 y 1, y los dos se mueven con `aerial-sanctuary/application/free-walk.ts` (andar, correr, nadar, saltar, trepar, caer); poses y vista bajo el agua en `adapters/three/walk-look.ts`.
- **Mandos compartidos:** un solo mando de la Switch para todos los niveles, `ui/game-pad.ts`: cada escena donde ella se mueve lo toma (`GamePad.use(root, escena, {zoom, plus, view, moves…})`) al entrar y lo suelta al salir; `GamePad.share` pone lo común de un juego (Áreas y ajustes en `main.ts`); las escenas tras compuerta lo piden al anfitrión (`host.mando`, `src/compuerta-host.ts`, T119), que añade Vista, Ajustes, zoom y marchas. Sus botones orbitan los joysticks (`action-pad.css`, reglas.md §5.1): a la izquierda lo que abre ventanas (Misiones, Ajustes, Mapa, Vista), a la derecha las acciones y las marchas (L/R, `ui/gear-pad.ts`); abajo en el centro, el conmutador «Hechizos» / «Mover» (`PadSetup.grimorio`, T55): el modo hechizos oculta los joysticks y llena el área del mando de hechizos con filtros y selectores (`ui/spell-pad.ts`, su modelo puro `ui/spell-pad-model.ts`, su sitio `spellLayout` en `ui/pad-layout.ts`). Botón naranja y elección de reto: `ui/interaction.ts` (`offerReto`, `chooseReto`), con la palabra del reto de `modules/chores/domain/palabra.ts` (`retoWord`, §5.2); en las tarjetas de máquina (santuario 3 y naves) `ui/machine-panel.ts` pasa sus botones `RETO_ACTS` por `chooseReto`. Foco del reto en todos los niveles: `adapters/three/interior/reto-focus.ts` (`sheetLens`, `retoFrame`/`focusReto`, `retoVisual`, `framePair`). Alcance de Áreas: `AreaMap.scopes` (cada nivel su jerarquía). Pantalla de carga de cada nivel: `ui/loading-screen.ts` con los dibujos de `ui/loading-pictures.ts` (tipados por `LevelId`, §5.3); cada juego llama a `doneLoading()` en su primer fotograma. Tabla por nivel: [design/ux-acciones.md](design/ux-acciones.md).
- **Retos:** `ChoreRun` sobre `Exercise` de `mind-duel`; la hoja es `ui/duel-view.ts`; mientras está abierta solo se ven la hoja y la escena. En el santuario 3 los retos se dibujan: `ui/trace-view.ts` ocupa el sitio de la hoja ([design/retos-trazos.md](design/retos-trazos.md)).
- **Ventanas de mapa:** Navegación, Áreas e inicio usan `ui/map-window.ts` (mapa 3D que se gira y amplía con el dedo).
- **HUD y misiones** ([design/hud.md](design/hud.md)): la esquina (`ui/corner-hud.ts`: línea de lugar sin fondo y las necesidades de la jugadora, `CornerHud.crew`) y la guía de misiones del microcosmos, compartida (`ui/mission-guide.ts` `GuideWindow`/`GuideArrow`, `adapters/three/guide-beacon.ts`, dominio `missions/domain/guia.ts`).
- **Escala de interiores:** los datos son reales; la capa de presentación amplía en planta (`core/scale.ts`).

## Relación con Cold Sanctuary

Repositorio `videnacry/Cold-Sanctuary` (Unity, solo `.cs` y docs). Codeship porta sus reglas como dominio puro con
pruebas y sus escenas como datos (`SampleSceneBuilder*.cs` → `data/layout.ts`), citando el archivo de origen.
