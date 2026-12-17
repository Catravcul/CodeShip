# Guardas: qué catálogo actualizar y qué prueba te vigila

Una guarda es una prueba que recorre un catálogo entero y falla si algo nuevo no cumple una regla de Berón. Antes de
añadir algo, busca su fila: actualiza el catálogo y corre la prueba. Las rutas de `src/modules/` van sin ese prefijo.
Reglas: [design/reglas.md](design/reglas.md) (§ = sección); decisiones Dn: los `plan-*.md`.

## Si añades…

| Si añades… | Actualiza este catálogo | Te vigila | Regla |
| --- | --- | --- | --- |
| Un animal de base en un área (o un área nueva con fauna) | Su grupo real con fuente en `fauna/data/grupos-reales.ts` (`GRUPOS_REALES`: solitario, familia, manada, rebaño, banco, colonia…, de cuántos); si su escena hace grupos, su cálculo en `fauna/application/grupos-escena.ts` | `fauna/application/grupos-escena.test.ts` (N2, [fauna-grupos.md](design/fauna-grupos.md)) | §6 |
| Un sitio con su propio mando (`GamePad.use` o el de la compuerta) | Su fila en `ESCENAS` de `src/ui/controles-escenas.test.ts`; su mando, con **todos** los controles globales (`GLOBALES`: cruceta, Tareas, Mapa, Vista, Ajustes, grimorio, marchas) sin excepciones (una solo entra si la marca Berón, con su cita: 2026-12-16 «no he planteado ninguna excepción») | `src/ui/controles-escenas.test.ts` (Berón 2026-12-16: «los controles son globales… a menos que se marquen explícitamente como excepción») | §2 |
| Un escenario o una escena con grimorio (`new GrimorioJugadora(`, `cambiarEscena(`) | Su entorno con `volar`, `mirada`, `cuerpoMira`, `primera` (o `sinVuelo` + `sinEco` con su porqué, o un anfitrión de compuertas con `hechizosActivos`); un escenario propio usa `Paseo` (src/escena-propia.ts), que ya vuela | `src/hechizos-escenas.test.ts` (Berón 2026-12-17: «un guard que obligue a que los hechizos se implementen y prueben en cada nuevo escenario») | §2 |
| Algo que boot.ts importa (la portada) | Nada: que no llegue, ni por otro módulo, a `src/ui/settings-store.ts` (lee los ajustes al cargarse: la escena dejaría de ver los de la portada y los de «Continuar»); pásale el almacén desde la escena, como `entrarEnLugarInicial` | `src/boot-ajustes.test.ts` (O11) | §5 |
| Un control global nuevo | Su entrada en `GLOBALES` (`src/ui/controles-escenas.test.ts`): desde entonces lo exige a todos los mandos | la misma | §2 |
| Un animal en cualquier escena | Su figura en la librería de morfología (`fauna/data/morfologia/`, `MORFOLOGIAS` de `index.ts`) y cinco conductas o más de cuatro categorías, con fuente (`conductas-*.ts`, reunidas en `conductas-catalogo.ts`); un sitio nuevo de fauna, también en la lista de `especies-en-escena.test.ts` | `fauna/data/morfologia/especies-en-escena.test.ts`, `conductas.test.ts`, `morfologia.test.ts`, `alimentacion.test.ts` | §1.8, D22 |
| Fauna o flora de fuera del 3 (Galápagos) | `aerial-sanctuary/data/bioma-real.ts` (`REAL_SPECIES`, con fuente) | `aerial-sanctuary/data/bioma-galapagos.test.ts`, `aerial-sanctuary/data/reglas-santuario.test.ts`, `aerial-sanctuary/application/biome-routine.test.ts` | §1.6, §6, D87 |
| Fauna o flora del 2 (abisal o del fondo) | `aerial-sanctuary/data/fauna-s2.ts`, `aerial-sanctuary/data/fondo-hadal.ts` (`ESPECIES_HADAL`, `FIJOS_HADAL`, `FLORA_HADAL`, `CASAS_HADAL`) | `aerial-sanctuary/data/reglas-s2.test.ts`, `aerial-sanctuary/application/fauna-abisal.test.ts`, `aerial-sanctuary/application/fauna-hadal.test.ts`, `aerial-sanctuary/application/fondo-rico.test.ts` (dónde vive, que se vea, al doble y sobre el suelo: `sueloFondo`) | §6 |
| Algo que vive, ronda o se construye en un área con protección (hielo y sabana del 1, reino e isla del 3), o un área nueva | Si sale de su calma, agrandar su `LimiteNatural` en `protecciones/data/protecciones.ts`; un área nueva, su `Proteccion` (fenómeno real con fuente, textos, paleta) | `protecciones/data/protecciones.test.ts` (guardianes, fauna, sitios y lo construido en la calma; escalada; textos), `protecciones/domain/limite-escalonado.test.ts`; O17: su `tormenta` y su escena en `src/tormentas-de-borde.test.ts` | O7b, O17 |
| Algo que ronda o se visita en el fondo de la fosa (o un guardián que se mueve) | Nada: el sitio se calcula de la ronda del guardián (`aerial-sanctuary/data/limites-fondo.ts`) | `aerial-sanctuary/data/limites-fondo.test.ts` (todo el guardián en agua tranquila y se le toca), `aerial-sanctuary/domain/limites-fondo.test.ts` | K11 |
| Fauna del 1 | `sanctuary-one/data/rasgos.ts`, `ciclos-de-vida.ts`, `etograma.ts`; `SPECIES_MODEL` de `site.ts` | `sanctuary-one/data/reglas-santuario.test.ts` | §6 |
| Un objeto 3D del santuario 1 | Su modelo en `sanctuary-one/data/models/` (en `catalog.ts`: fuente, etiqueta y tamaño reales) | `sanctuary-one/data/realismo.test.ts`, `sanctuary-one/data/layout.test.ts`, `sanctuary-one/data/catalogo-limpio.test.ts` (ni ids repetidos ni modelos que nada nombra: el que ya no sale, se borra) | §1.1, §1.7 |
| Un piso o un edificio-árbol | `sanctuary-one/data/floors/`, `sanctuary-one/data/site.ts` (sus marcas de organización) | `sanctuary-one/data/reglas.test.ts`, `caidas.test.ts`, `mapa.test.ts`, `sanctuary-one/domain/organizacion.test.ts` | §2.7–2.13 |
| Un piso en cualquier santuario (1, nave y reino del 3, lanzacohetes, torre de la Starship) | Su plano propio (`sanctuary-one/data/floors/`) y sus promesas, una por cada cosa que dice su descripción (`sanctuary-one/data/floors/promesas.ts` `PROMESAS`); si usa el plano de otro piso, su porqué en `COMPARTIDOS` | `sanctuary-one/data/pisos-al-detalle.test.ts` (`PENDIENTES` y `HUECOS_PENDIENTES` vacías desde el 2026-12-16, tope 0) | §2.14, §1.7, §2.10 |
| Un reto o un puesto | `sanctuary-one/data/retos.ts` (o los puestos del 3); su `palabra` solo si no se deduce | `chores/domain/palabra.test.ts`, `sanctuary-one/application/animations.test.ts`, `sanctuary-one/application/challenges.test.ts` | §4.2, §5.2 |
| Un nivel, o un área de un santuario (zona, escena tras compuerta) | `levels/data/levels.ts`; su portada en `src/ui/loading-pictures.ts` (`PORTADAS`, `TITULO`) y su guardián en `src/ui/loading-guardians.ts` | `src/ui/loading-pictures.test.ts`, `src/ui/loading-guardians.test.ts` | §5.3, A7 |
| Un sitio, piso, máquina con reto o criatura en un santuario | Su área en el Mapa y, si da tarea, su tarea | `tasks/application/ligado.test.ts` | D141 |
| Un miembro, maestro, emblema o protector | Su censo (`sanctuary-one/application/personajes.ts`, `aerial-sanctuary/application/personajes.ts`) y la tabla de [design/emblemas-y-protectores.md](design/emblemas-y-protectores.md) | `tasks/application/personajes.test.ts`, `jornada/santuarios.test.ts`, `fauna/domain/vientres.test.ts`, `fauna/domain/emblema.test.ts` | D128, D145, D148, D153, D163 |
| Cómo trata un animal a una persona (sus tratos, K4) o un depredador nuevo | Su `TratoHumano` con fuente y su `acoso` (cómo sigue el ataque) en los tratos de su área (`sanctuary-one/data/tratos-humano.ts`, `BiomaS1.tratos`); un depredador de la sabana, su `Caza` (`BiomaS1.caza`); un catálogo de tratos nuevo, en `AREAS` de la guarda | `fauna/data/tratos-realistas.test.ts`, `fauna/domain/ataque-humano.test.ts`, `fauna/domain/caza.test.ts` | §1.8, 2026-12-16 |
| Un protector | Su guardia en el registro `fauna/application/guardias.ts` (`CENSOS`, uno por `LevelId`) | `fauna/application/guardias.test.ts` (sobre `fauna/domain/guardia.ts`) | D166 |
| Un emblema (o su escena) | Su pareja en `PAREJAS` (`fauna/application/guardias.ts`, con su `costado`) y su escena en `ESCENAS` de `src/emblemas-en-escena.test.ts`, colocándolo con `enLaEstela` | `fauna/application/guardias.test.ts`, `src/emblemas-en-escena.test.ts` (O16: a lo más `juntoMaximo` de la piel de su guardián, en escena) | O1, O16 |
| Una escena con «Personajes» en su Mapa, o que lleva a alguien que se mueve | Su `Seguimiento` (`tasks/application/seguir.ts`: `empezar` con su hueco, `frame` → `en`) y `walker.sigue(…activo)` cada fotograma; su fichero en `SIGUEN` | `src/seguir-escenas.test.ts`, `tasks/application/seguir.test.ts` | O16 |
| Una compuerta con botón naranja | Su botón solo `junto` a su boca (`aerial-sanctuary/domain/boton-compuerta.ts`) | `aerial-sanctuary/domain/boton-compuerta.test.ts` | O16 |
| Un área o escena con grimorio (o un ser grande en ella) | Su fila en `magia/data/eco-areas.ts` (`ECO_AREAS`); en su `GrimorioEntorno`, su `mar` (o `ecoSuelo`), `ecoFormas`, los seres con su `objeto` y, si los hay, `ecoSeres` / `ecoCuerpos` | `magia/data/eco-areas.test.ts`, `magia/domain/eco-escena.test.ts`, `src/adapters/three/eco-vision.test.ts` | D10, 2026-12-16 |
| Un hechizo | `magia/data/hechizos.ts` (`HECHIZOS`; entra solo en el magnate) | `magia/data/hechizos.test.ts`, `src/ui/spell-pad-model.test.ts` | D10, D35, D53 |
| Algo en el santuario 3 | Su sección de [design/santuario3-estructura.md](design/santuario3-estructura.md) | `aerial-sanctuary/data/inventario.test.ts` | santuario3-estructura.md |
| Algo en el santuario 8 | `sol/data/escena.ts` | `sol/data/escena.test.ts` | D167 |
| Una instalación en una nave | La misma en la Starship y en la estación | `station/data/parity.test.ts` | §7.0 |
| Código en `domain/` o `application/` | Nada: no importa Three.js, el DOM ni adaptadores | `npm run lint:arch` (`scripts/check-architecture.mjs`) | [architecture.md](architecture.md) |
| Un recorrido PX o un presupuesto | `tools/experiencia/presupuestos.mjs`, [testing.md](testing.md), [qa/casos.md](qa/casos.md), [qa/registro.md](qa/registro.md) | `npm run check:docs` (`scripts/check-docs.mjs`) | [testing.md](testing.md) |
| Un caso de QA (un ID en un título de prueba) | [qa/casos.md](qa/casos.md) y [qa/registro.md](qa/registro.md) | `npm run qa:check` (`scripts/qa-check.mjs`) | [qa/README.md](qa/README.md) |
| Un emblema (de aprendiz de guardia) | En curso (ronda J, T133) | En curso (ronda J): la guarda de guardias lo exigirá a todo emblema | D172 |
| Fauna o flora de base en cualquier área | En curso (ronda J, T134) | En curso (ronda J): una prueba común del ×2 sin tope | §6.3, D173, D175 |
| Un área con fauna de base (o fauna nueva en una) | Su censo en `fauna/application/censo-areas.ts` (`CENSO_AREAS`: personas, K y animales) | `fauna/application/censo-areas.test.ts` (al menos K × personas en cada área) | §6.2, K10 |
| Cualquier cosa que salga en escena (especie, objeto, sitio, personaje) | En curso (ronda J, T135): los catálogos de cada santuario, con fuente, enlace y etiqueta | En curso (ronda J): una prueba común de catálogos | D176 |

Un dato real suelto no tiene guarda común: lleva su fuente y su etiqueta (`fact()` de `aerial-sanctuary/data/sources.ts`,
`Reality` de `src/core/reality.ts`; §1.1) y lo revisa quien lo lee.

## Cómo se corren

- Una guarda: `npx vitest run <ruta>` (por ejemplo, `npx vitest run src/modules/fauna/application/guardias.test.ts`).
- Todas las de un tema: `npx vitest run src/modules/fauna`.
- Capas: `npm run lint:arch`. Documentos-contrato: `npm run check:docs`. Casos de QA: `npm run qa:check`.
- Antes de publicar, además: `npx tsc --noEmit`.
