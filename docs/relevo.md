# Relevo entre sesiones y agentes

Para seguir el trabajo sin perder nada cuando una sesión se acaba o se reparte entre agentes. Con esto, `CLAUDE.md`
y los `docs/` del proyecto, una sesión nueva puede continuar sin explorar el código otra vez.

## Cuándo se escribe

- Cuando la sesión pasa de **~400k tokens**, o antes de que se corte.
- Al terminar una tarea larga sin acabar todo lo pedido.
- Cada agente que trabajó en un worktree escribe el suyo antes de cerrar.

## Antes de escribirlo: cerrar procesos

Un relevo no hereda procesos. Antes de escribirlo, la sesión que se va:

1. **Para todo lo que dejó corriendo**: `vite` / `npm run dev`, `vite preview`, Playwright, vigilantes (`--watch`),
   tareas en segundo plano. Comprueba que no queda ninguno (`jobs`, `ps aux | grep -E "vite|node|playwright"`).
2. Anota en el relevo qué había arrancado y cómo se vuelve a arrancar (el comando, no el proceso).
3. Deja el árbol limpio: todo en commits y empujado a su rama, o dicho en el relevo qué queda sin commit y por qué.

La sesión nueva arranca sus propios procesos con esos comandos; nunca da por hecho que algo sigue en marcha.

## Qué lleva (plantilla)

Se escribe al final de este archivo, en una sección con la fecha, y se borran los relevos ya terminados.

```md
## Relevo AAAA-MM-DD HH:MM — <tema>

- **Rama / worktree:** `<rama>` (PR #n hacia `integracion`, o sin PR)
- **Pedido de Berón:** <en sus palabras, o el enlace a la lista de docs/design/<sistema>.md>
- **Hecho:** <lo terminado, con commits o PR>
- **Pendiente:** <lista corta, en orden>
- **Decisiones de Berón:** <lo que dijo y cambia cómo se hace>
- **Cómo seguir:** <comandos: pruebas que tocan, cómo levantar y revisar en vivo>
- **Procesos:** ninguno corriendo (o: estaba `npm run dev`; se vuelve a arrancar con `npm run dev`)
- **Ojo:** <trampas encontradas, lo que no funcionó>
```

## Varios agentes a la vez (worktrees)

Solo para tareas **independientes** (sistemas o edificios distintos): cada agente empieza de cero y relee el
contexto, así que repartir ahorra tiempo, no tokens.

1. La sesión principal reparte: una tarea por agente, con su rama `tema` desde `integracion` y su worktree
   (`git worktree add ../codeship-<tema> -b <tema> integracion`).
2. Cada agente trabaja solo en su worktree, corre las pruebas de lo suyo, abre su PR hacia `integracion` y escribe
   su relevo (cerrando antes sus procesos).
3. La sesión principal revisa el CI de cada PR, lo fusiona; la web de pruebas se publica sola
   (`.github/workflows/pages.yml`) y se revisa en vivo.
4. Al fusionar, se borra el worktree y la rama: `git worktree remove ../codeship-<tema>` y `git branch -d <tema>`.

Dos agentes nunca tocan el mismo archivo a la vez; si hace falta, uno espera al PR del otro.

## Relevo 2026-11-24 02:00 — retos, microcosmos, máquinas de simulación

- **Rama / worktree:** todo fusionado en `integracion` (PR #18 a #21); este relevo, rama `relevo-1124`.
- **Pedido de Berón:** listas 13.ª y 14.ª de [design/santuario1.md](design/santuario1.md) (#110–#120) y
  [design/microcosmos.md](design/microcosmos.md).
- **Hecho:** máquina de simulación y retos de área en equipo (#18); microcosmos de la Academia de Platón (#19);
  diálogos como retos y 2.ª tanda de retos propios (#20); todos los objetos con reto propio, embrión de pulpo y una
  máquina por piso con todos los microcosmos (#21).
- **Pendiente:** otros santuarios (pedido de Berón sin detallar); más microcosmos con el mismo patrón; propuestos en
  microcosmos.md (noche con lámparas, fauna).
- **Decisiones de Berón:** recompensa para todos los que participan en un reto de equipo; el embrión del globo es un
  pulpo; cada piso con su máquina, y cualquier máquina lleva a todos los microcosmos.
- **Cómo seguir:** `npx vitest run src/modules/sanctuary-one src/modules/microcosmos`; en vivo: `npx vite build --base=./`,
  `npx vite preview --port 4173`, Playwright con Chrome del sistema (`--use-angle=swiftshader`); ganchos en
  `window.codeshipS1` (`microAt`, `micro.teleport`, `simAt`, `retoAt`).
- **Procesos:** ninguno corriendo.
- **Ojo:** las capturas con `clip` de Playwright cambian el viewport y la cámara: capturar entero y recortar. Los botones
  del pad son `position:fixed` (`offsetParent` null). El paso «Player experience» del CI tarda mucho: se fusiona con
  pruebas unitarias, tipos, arquitectura, docs y build en verde.

## Relevo 2026-11-29 16:30 — iniciación con retos, Platón compañero, la República

- **Rama / worktree:** todo fusionado en `integracion` (PR #24 castillos, PR #47 iniciación y República).
- **Pedido de Berón:** listas 16.ª y 17.ª de [design/santuario1.md](design/santuario1.md) (#129–#137) y
  [design/microcosmos.md](design/microcosmos.md) (2026-11-29).
- **Hecho:** cima de la Residencia con castillos, toboganes y guerra de almohadas; reglas de organización
  (`domain/organizacion.ts`); iniciación del santuario 1 (`data/iniciacion.ts`); microcosmos como datos
  (`MicroDatos`), historia de la Academia con Platón compañero y preguntas; microcosmos de la República.
- **Pendiente:** fase 2 (insecto-humanos en la Academia, célula/microbio-humanos en la República, flora y fauna) y
  fase 3 (flora y fauna propias), propuestas en microcosmos.md; la gente del santuario jugando la guerra de almohadas;
  elegir equipo; que los demás de la Academia (paidotriba, jardinero…) vuelvan a tener retos propios.
- **Decisiones de Berón:** la Residencia la colocan las reglas (acabó en la cima de Ciencias); 4 castillos; la pecera
  con Informática; Platón protagoniza y anima, Doménica pregunta.
- **Cómo seguir:** `npx vitest run src/modules/microcosmos src/modules/sanctuary-one`; en vivo, `npx vite --port 5199` y
  los ganchos `codeshipS1.microAt(0|1)`, `codeshipS1.iniciacionAqui()`, `micro.openReto(id)`, `micro.teleport(x, z)`.
- **Procesos:** ninguno corriendo.
- **Ojo:** las partidas guardadas antes de la iniciación cuentan como iniciadas; para verla, partida nueva.

## Relevo 2026-12-07 11:40 — plan del santuario 3, la abeja y los microcosmos

- **Rama / worktree:** el plan en `integracion`; cada tarea, su rama y worktree (ver el plan).
- **Pedido de Berón:** mensaje del 2026-12-07 11:10, repartido en [plan-2026-12-07.md](plan-2026-12-07.md) (T1–T11, con
  archivos propios, dependencias y estado).
- **Hecho antes:** iniciación completa y el Liceo (PR #49); el pulpo gigante miembro (PR #50).
- **Pendiente:** todo el plan; la ola 1 se reparte a agentes en worktrees.
- **Cómo seguir:** abrir el plan, coger una fila ⬜ cuyas dependencias estén 🟩, marcarla 🟨 y seguir «Cómo se trabaja
  cada tarea». Al acabar, fila 🟩 con el PR.
- **Procesos:** ninguno corriendo.
- **Ojo:** el santuario 3 tiene inventario (`aerial-sanctuary/data/inventario.test.ts`): quitar algo pedido por Berón se
  hace en el código, en [santuario3-estructura.md](design/santuario3-estructura.md) («Retirado») y en el inventario a la vez.

## Relevo 2026-12-07 12:00 — T9 morfología (librería de huesos por especie)

- **Rama / worktree:** `t9-morfologia` en `../codeship-t9-morfologia` (PR #56 hacia `integracion`, sin fusionar).
- **Pedido de Berón:** T9 del [plan](plan-2026-12-07.md); detalle en [design/morfologia.md](design/morfologia.md).
- **Hecho:** la librería `fauna/data/morfologia/` (17 insectos de la nave y ballena, orca, delfín, foca, oso polar y
  petrel del santuario 1, con cara, medidas con fuente y gestos), su dibujo `adapters/three/morfologia.ts` y la galería
  `?morfologia` (revisada en vivo, iPhone 13).
- **Pendiente:**
  1. **T9b** (tras T2): usarla en `s3-biome-models.ts`, `s3-carbon.ts` y los modelos de fauna del santuario 1; para
     muchos animales, instanciar por hueso como `animal-bodies.ts` (misma jerarquía y `pose`), escala ×400 dentro de la
     nave y `tempo` más lento a ese tamaño. Las especies de `PENDIENTES` (resto del 1, fuera del 3, larvas y ninfas).
  2. **T10** (tras T9): `fauna/data/morfologia/insecto-humano.ts` desde la `Morfologia` de la especie: el último par de
     patas, mutado, son **dos piernas grandes** (coxa = cadera; fémur, tibia y tarso = muslo, pierna y pie, con aspecto
     de pata) que cargan el cuerpo erguido; las demás patas, **brazos con manos** (el tarso abre en dedos); no centauros.
     Sus animaciones sobre `pose`, empezando por las **posturas de yoga**.
  3. Afinar lo «supuesto» con la morfometría de cada especie (fase 2, Blender: los ids de hueso como nombres del rig).
- **Cómo seguir:** `npx vitest run src/modules/fauna/data/morfologia`; en vivo `npx vite --port 5209 --strictPort` y
  `http://localhost:5209/?morfologia=abeja&gesto=volar` (gancho `window.codeshipMorfologia.ver(id, gesto, t)`).
- **Procesos:** ninguno corriendo (el vite del 5209 parado).
- **Ojo:** los ejes y el reflejo del lado izquierdo (y y z cambian de signo) están en `tipos.ts` e `insecto.ts`; los
  gestos se recortan a los rangos de cada hueso, así que un hueso sin `rango` no se mueve.

## Relevo 2026-12-07 12:00 — T5 cielo-pared

- **Rama / worktree:** `t5-cielo-pared` en `../codeship-t5-cielo-pared` (PR #58 hacia `integracion`, sin fusionar).
- **Pedido de Berón:** plan T5 ([plan-2026-12-07.md](plan-2026-12-07.md)): el sistema solar en una pared, sistemas
  cercanos en las otras, la Vía Láctea y Sagitario A\* en la punta; pinturas reales en lugar de los registros incas.
- **Hecho:** `data/cielo-nave.ts` (+ pruebas), `buildSky` en `s3-wall-art.ts`, el rollo de Qingming en `muros-nave.ts`;
  investigación en [research/cielo-nave-y-pinturas.md](research/cielo-nave-y-pinturas.md); docs e inventario §3 y §11.
- **Pendiente:** las columnas de los árboles colosales atraviesan algunos discos al llegar al techo (se va con T7, que
  baja los árboles a 8 m del techo); T8 ya puede colgar la celda bajo el vértice (Sagitario A\* está dibujado plano en él).
  Si Berón quiere más paredes: miniaturas persas (Shahnameh de Tahmasp) o emaki japoneses, y Sirio con su enana blanca.
- **Cómo seguir:** `npx vitest run src/modules/aerial-sanctuary/data/{cielo-nave,muros-nave,inventario}.test.ts`; en
  vivo, `npx vite --port 5205`, Santuario Aéreo, `codeshipS3.placeAt("entrenamiento:isla:estacion")` y
  `codeshipS3.look(3.14, 0.9)`.
- **Procesos:** ninguno corriendo.
- **Ojo:** visto desde abajo con el norte arriba, el este queda a la izquierda (como un mapa del cielo): la gorra de la
  Vía Láctea se mapea con x al oeste; si se dibuja al revés, el texto sale en espejo.

## Relevo 2026-12-07 — T2 fauna-s3

- **Rama / worktree:** `t2-fauna-s3` (PR #59 hacia `integracion`, sin fusionar).
- **Pedido de Berón:** fila T2 de [plan-2026-12-07.md](plan-2026-12-07.md).
- **Hecho:** ajuste «Insectos gigantes por persona» (1); rutinas por especie dentro y fuera; aves con alas plegadas;
  árboles del Carbonífero con nivel de detalle ([design/bioma-s3.md](design/bioma-s3.md) §Movimiento).
- **Pendiente:** T9b dibuja con la librería de morfología (las alas plegadas de las aves son hoy un truco de
  `s3-biome-models.ts`); cuando T7 rehaga las perchas, las rutinas las usan solas vía `perchOf`. Los buitres aún «se
  enfrentan a otro macho» (la rivalidad genérica de `fauna/Ecosystem`, sin fuente para ellos). Los árboles colosales
  (~537 000 triángulos) son ahora lo que más pesa dentro (T7).
- **Cómo seguir:** `npx vitest run src/modules/aerial-sanctuary/application src/modules/aerial-sanctuary/domain/bioma.test.ts`.
- **Procesos:** ninguno corriendo.

## Relevo 2026-12-07 — T7 árboles colosales (PR #60)

- **Rama / worktree:** `t7-arboles-colosales` en `../codeship-t7-arboles-colosales`, PR #60 hacia `integracion`, sin fusionar.
- **Hecho:** glicinias de bloques girados (`aerial-sanctuary/data/arboles-colosales.ts`, `montana.ts` `colossalTrees`),
  sin restos de árbol-edificio (`FloorPlacer.bare`), estación del pie sobre una raíz, perchas y nidos en las ramas
  (`plantas-nave.ts` `branchPerches`, `branchPerchOf`, `nestSites`); la isla sigue de hierba. Investigación en
  [research/glicinia.md](research/glicinia.md).
- **Pendiente:** que T2 y T11 usen `branchPerchOf` y `nestSites` (dibujar los nidos colgados en las ramas); andar por las
  ramas con el control gravitatorio (hoy los brazos son cajas alineadas a los ejes, sólidos aproximados); ver con Berón
  las capturas `docs/screenshots/s3t7-*.png` (no se pudieron bajar fotos de la referencia para ponerlas al lado).
- **Ojo:** al cargar la nave solo se calcula el esqueleto de cada árbol (tallos, raíces y brazos, ~0,2–0,3 s los siete);
  ramas, hojas, racimos, perchas y nidos se calculan la primera vez que se piden (dibujo, fauna).
- **Procesos:** ninguno corriendo.

## Relevo 2026-12-07 13:30 — T8 abeja-miembro

- **Rama / worktree:** `t8-abeja-miembro` en `../codeship-t8-abeja-miembro` (PR #62 hacia `integracion`, sin fusionar).
- **Pedido de Berón:** la abeja gigante como el pulpo: nace en una celda en la punta, sale hacia abajo y es miembro.
- **Hecho:** celda colgada bajo el vértice (`celdaPlan`), salida por abajo y bajada al posadero, hora vacía;
  `fauna/domain/miembro-animal.ts` común con el pulpo; vida, 12 lecciones y jornada de la abeja; se guarda en la partida.
  Docs: [pupa-abeja.md](design/pupa-abeja.md), santuario3-estructura §7, pulpo-gigante.md.
- **Pendiente:** la figura de la abeja (librería de morfología) se ve oscura de cerca: con T9b; cámara que la siga en
  sus tareas; un posadero o estación de alfombras propios; varias abejas a la vez comparten el mismo sitio.
- **Cómo seguir:** `npx vitest run src/modules/aerial-sanctuary/domain/abeja src/modules/fauna/domain/miembro-animal.test.ts
  src/adapters/three/s3-bee-pupa.test.ts`; en vivo: `codeshipS3.placeAt("entrenamiento:pupa:mirador")`,
  `codeshipS3.abeja.k = 1.1199` (nace), `codeshipS3.look(3.14, 0.35)`; para ver la celda de cerca, control gravitatorio,
  `grav.takeOff`, marcha x9 y `flyKeys(true, false)` hasta ~815 m, `look(3.14, 1)`.
- **Procesos:** ninguno corriendo.

## Relevo 2026-12-07 — T13 animaciones de la iniciación (S1)

- **Rama / worktree:** `t13-iniciacion-animaciones` en `../codeship-t13-iniciacion-animaciones` (PR #68 hacia `integracion`, sin fusionar).
- **Pedido de Berón (12:41):** fila T13 de [plan-2026-12-07.md](plan-2026-12-07.md); hecho en
  [design/santuario1.md](design/santuario1.md) n.º 145 (causas y arreglo).
- **Pendiente:** (1) de pie, Doménica flota 8 cm en todos los niveles: su figura se escala a 0,92 en `avatar.root`,
  pero la altura de la cadera de las poses (`rootY` 0,95) no se escala con ella (`CUERPO["de-pie"]`); en la iniciación
  se compensa con la `y` de cada sitio, en el resto no (arreglarlo en la figura cambia las estaciones del gimnasio:
  medirlas de nuevo). (2) En la mesa del médico, con la escala de interiores a 1,5 la mesa mide 1,05 m de fondo: el
  apretón de manos del paso 5 queda con aire entre las manos. (3) Los papeles del otro no cambian de sitio por paso
  (el médico no rodea la camilla para la espalda): `SimReto.roles` solo tiene un `front`.
- **Cómo seguir:** `npx vitest run src/modules/sanctuary-one/data/iniciacion.test.ts
  src/adapters/three/interior/iniciacion-sitios.test.ts`; en vivo: partida nueva del 1, `codeshipS1.iniciacion = new
  Set([...ids hasta el paso])`, `codeshipS1.body` junto a su cosa y el botón naranja (o `codeshipS1.iniciacionAqui().run()`).
## Relevo 2026-12-07 — T12 pulpo-nacimiento

- **Rama / worktree:** `t12-pulpo-nacimiento` (PR #66 hacia `integracion`, sin fusionar).
- **Pedido de Berón:** fila T12 de [plan-2026-12-07.md](plan-2026-12-07.md) (12:41).
- **Hecho:** investigación en [research/pulpo-desarrollo.md](research/pulpo-desarrollo.md); el pulpo en la librería de
  morfología (`fauna/data/morfologia/pulpo.ts`); el huevo y el recién nacido en `adapters/three/s1-pulpo-huevo.ts`; el
  miembro del mar con el mismo modelo (`s1-pulpo.ts`); sin caja invisible tras nacer. Docs: [pulpo-gigante.md](design/pulpo-gigante.md), [morfologia.md](design/morfologia.md).
- **Pendiente:** al estirarse tras la segunda inversión el embrión se desplaza ~50 m durante ~1 s para no salirse del
  huevo (continuo, pero se nota); sin puntos de cromatóforos ni órganos de Kölliker; de adulto (300 días) abarca ~1,5
  globos (brazos tres veces el manto): ver con Berón si lo quiere menor; la galería `?morfologia=pulpo` sin revisar en vivo.
- **Cómo seguir:** `npx vitest run src/modules/fauna/data/morfologia src/modules/sanctuary-one/domain/pulpo.test.ts
  src/adapters/three/s1-pulpo-huevo.test.ts`; en vivo, `codeshipS1.pulpo.k = 0.82` (la vuelta), `1.01` (nace), `1.097`
  (pasa al mar); `codeshipS1.octopuses.figura(n)`; edades con `codeshipS1.pulpos = [{ n: 1, nacido: day − 60, lecciones: [] }]`.
- **Procesos:** ninguno corriendo.


## Relevo 2026-12-07 — T11 insectos-maestros (PR #67)

- **Rama / worktree:** `t11-insectos-maestros` en `../codeship-t11-insectos-maestros`, PR #67 hacia `integracion`, sin fusionar.
- **Hecho:** los 17 insectos gigantes de la nave son maestros insecto-humanos con su jornada y su escuela al norte del
  posadero ([maestros-s3.md](design/maestros-s3.md)); arreglados de T10 la cola de la libélula y la Vrksasana.
- **Pendiente:** decidir con Berón si la nave tiene además insectos naturales (las colonias y crías de la cadena no se
  dibujan con los maestros); alumnos humanos en el yoga; no atravesar las hojas al volar; el pie de la Vrksasana de los
  escarabajos y el abejorro; JS de los maestros ~6 ms por fotograma (medir en un móvil real).
- **Cómo seguir:** `npx vitest run src/modules/aerial-sanctuary/application/maestros.test.ts src/modules/fauna/data/morfologia`;
  si cambia la morfología, `ESCRIBE_VRKSASANA=1 npx vitest run insecto-humano`; en vivo `codeshipS3.setHour(9)`,
  `codeshipS3.putAt(9000, 0.5, 9030)`, `codeshipS3.look(Math.PI, 0)`; `codeshipS3.biome.maestros.on = false` compara con antes.
- **Procesos:** ninguno corriendo.

## Relevo 2026-12-07 14:30 — T16 Vía Láctea en los muros

- **Rama / worktree:** `t16-via-lactea-muros` en `../codeship-t16-via-lactea-muros` (PR #69 hacia `integracion`, sin fusionar).
- **Pedido de Berón (13:15):** fila T16 de [plan-2026-12-07.md](plan-2026-12-07.md).
- **Hecho:** un solo cielo de la greca (172 m) al vértice: `data/cielo-nave.ts` (`DOME`, `domePoint`, `galaxyDome`,
  la Vía Láctea en años luz, flechas con la longitud galáctica) y `s3-wall-art.ts` `buildSky` (galaxia en un lienzo,
  sistemas en otro, estrellas como puntos); paneles solo hasta la greca (`s3-mountain.ts`); la celda flota a media
  altura (`pupa-abeja.ts` `celdaPlan`, `bajadaAbeja`). Docs: montana-hueca «El cielo», pupa-abeja, santuario3-estructura.
- **Pendiente / para Berón:** la pared de estación (con sus respiraderos) **entre los murales**, bajo la greca, sigue:
  preguntar si también se quita o se cambia por pared lisa; de cerca (muelles) el lienzo de la galaxia se ve blando cerca
  de los muros (2048 px para 160°): las estrellas nítidas son los puntos. La patrulla «vigilar» de la abeja (T8, radio
  220 m bajo el techo) pasa a ~180 m de las copas: no se cambió.
- **Cómo seguir:** `npx vitest run src/modules/aerial-sanctuary/data/{cielo-nave,muros-nave,pupa-abeja,inventario}.test.ts
  src/adapters/three/s3-mountain.test.ts`; en vivo `codeshipS3.placeAt("entrenamiento:pupa:mirador")`, `look(3.14, 1.5)`
  (el cénit); `codeshipS3.abeja.k = 0.75` (la pupa en la celda).
- **Procesos:** ninguno corriendo (el vite del 5216 parado).
- **Ojo:** el mundo es dextrógiro con y arriba: visto desde abajo con el muro norte (z+) arriba, el muro este (x+) queda a
  la **derecha**; el lienzo del cielo se dibuja con x a la derecha y se lee sin espejo (la gorra de T5 salía en espejo).


## Relevo 2026-12-07 — T17 rendimiento-nave (PR #70)

- **Rama / worktree:** `t17-rendimiento-nave` en `../codeship-t17-rendimiento-nave`, PR #70 hacia `integracion`, sin fusionar.
- **Hecho:** racimos con nivel de detalle, entrenadores lejanos fundidos y solo los del lugar dibujado, `openGrid` rápido,
  sombreadores de la nave durante la carga, resolución dinámica; presupuesto `tools/rendimiento-nave.mjs` (400 llamadas,
  1 M triángulos). Peor vista 484 → 295 llamadas, 1,32 → 0,93 M triángulos ([design/rendimiento-nave.md](design/rendimiento-nave.md)).
- **Pendiente:** probar en el iPhone de Berón el búfer de profundidad logarítmico (sospechoso n.º 1 en GPU de Apple);
  T11: fauna lejana a menos frecuencia (`biome.update` hasta 11 ms); carteles en atlas; carga fuera de la nave
  (`filledHoles`, `carpetStations`, sendas).
- **Cómo seguir:** `npx vite build --base=./ && npx vite preview --port 4173`, luego `node tools/rendimiento-nave.mjs --shots`.
- **Procesos:** ninguno corriendo.

## Relevo 2026-12-07 — T18 galería-conductas (PR #72)

- **Rama / worktree:** `t18-galeria-conductas` en `../codeship-t18-galeria-conductas`, PR #72 hacia `integracion`, sin fusionar.
- **Hecho:** la cara del oso polar (ojos que asoman, en todos los vertebrados); 135 conductas en las 24 especies
  (`fauna/data/morfologia/conductas*.ts`) con escenas de varios individuos (`adapters/three/morfologia-escena.ts`) y la
  galería con modo Conductas, ficha de fuentes y filtros ([morfologia.md](design/morfologia.md) §Conductas).
- **Pendiente:** T20 (conductas de las especies de T19a/b: un archivo nuevo y una línea en `conductas-catalogo.ts`; la
  prueba lista las especies en `T18` de `conductas.test.ts`); págalo y morena como siluetas; el pulpo dormido es más
  grande que su cueva (`posePulpo` no recoge del todo los brazos).
- **Cómo seguir:** `npx vitest run src/modules/fauna/data/morfologia`; en vivo `?morfologia=oso-polar&conducta=parto`,
  `codeshipMorfologia.conducta("orca", "ola", 7.5)`, `codeshipMorfologia.filtrar(1, "", "crianza")`.
- **Procesos:** ninguno corriendo.

## Relevo 2026-12-07 — T19b morfologia-s3 (PR #73)

- **Rama / worktree:** `t19b-morfologia-s3` en `../codeship-t19b-morfologia-s3`, PR #73 hacia `integracion`, sin fusionar.
- **Hecho:** los 18 de fuera del santuario 3 en la librería (`santuario3-mamiferos.ts`, `santuario3-aves.ts`, piezas en
  `santuario3-comun.ts`), hembras de las tres cabras, gestos correr/planear/cernirse/trepar (`gestos-mas.ts`), y su dibujo
  de cerca en la montaña (`s3-biome-models.ts`, `paceOf` en `biome-routine.ts`). Docs: [morfologia.md](design/morfologia.md).
- **Pendiente:** captura en vivo de las aves fuera (en vuelo y posadas): solo se midieron (farallón, 12,9 con esqueleto);
  las alas plegadas aún sobresalen algo del costado; las conductas de T18 para estas especies (T20); el cuerpo no se
  inclina con la ladera (las patas de abajo quedan algo en el aire, como antes).
- **Cómo seguir:** `npx vitest run src/modules/fauna src/modules/aerial-sanctuary/application/biome-routine.test.ts`; en
  vivo `?morfologia=markhor&gesto=correr`; fuera, `codeshipS3.biome.view.pool.apagado = true` compara con antes.
- **Procesos:** ninguno corriendo.

## Relevo 2026-12-07 — T20 conductas-nuevas

- **Rama / worktree:** `t20-conductas-nuevas` en `../codeship-t20-conductas-nuevas`, PR #74 hacia `integracion`, sin fusionar.
- **Hecho:** 141 conductas de las 26 especies de T19a/b (`conductas-s1-mas.ts`, `conductas-s3-mamiferos.ts`,
  `conductas-s3-aves.ts`), acciones `embestir` y `abalanzarse`, 11 accesorios nuevos, págalo y morena con forma propia,
  pulpo dormido enroscado, cámara de la galería centrada (pingüinos), alas plegadas pegadas al costado (`vertebrado.ts`).
  Docs: [morfologia.md](design/morfologia.md) §Conductas, «Las especies de T19a y T19b (T20)».
- **Pendiente:** las hembras de las cabras no tienen conductas propias en la galería (salen en las del macho); la liebre
  erguida (boxeo) se ve tiesa como un palo; las alas plegadas nuevas no se han mirado fuera, en la montaña del santuario 3.
- **Cómo seguir:** `npx vitest run src/modules/fauna/data/morfologia`; en vivo
  `codeshipMorfologia.conducta("buey-almizclero", "circulo", 7)`.
- **Procesos:** ninguno corriendo.

## Relevo 2026-12-07 — T21 insectos-encargados (PR #75)

- **Rama / worktree:** `t21-insectos-encargados` en `../codeship-t21-insectos-encargados`, PR #75 hacia `integracion`, sin fusionar.
- **Hecho:** los 17 insectos encargados de los puestos ([santuario3-puestos.md](design/santuario3-puestos.md) «Encargados»), su
  jornada con los bloques de tareas y el hechizo de talla, la recepción, el duelo amistoso común ([duelo-amistoso.md](design/duelo-amistoso.md))
  y el santuario 4 abierto con los 17. Los exámenes por trazo del primer intento se quitaron (Berón 16:30).
- **Pendiente:** T22 (los osos polares del santuario 1 con el mismo duelo); confirmar con Berón el reparto y las ayudantes; los
  hechizos aprendidos aún no hacen nada (no hay motor de hechizos); en el glaciar el encargado solo aparece en el reto y el duelo;
  de T11 siguen: no atravesar las hojas al volar y actualizar menos los maestros lejanos (`biome.update` ~11 ms).
- **Cómo seguir:** `npx vitest run src/modules/duelo-amistoso src/modules/aerial-sanctuary/data/encargados.test.ts src/modules/aerial-sanctuary/application/encargados.test.ts`;
  en vivo `codeshipS3.setHour(9.3)`, `placeAt(<punto de medico-tribunal>)`, `passPosts([1])`, tarjeta «Duelo amistoso»; `codeshipS3.duelo`, `duelAct(a)`, `superar(ids)`.
- **Procesos:** ninguno corriendo.


## Relevo 2026-12-07 19:30 — sesión principal: plan del 2026-12-07 terminado (T1–T23, PR #54–#78)

- **Estado:** todas las filas de [plan-2026-12-07.md](plan-2026-12-07.md) en 🟩; no hay worktrees ni agentes en marcha.
- **Pendiente de Berón (confirmar):** reparto de puestos entre insectos y las entrenadoras humanas como ayudantes (T21);
  si quita la pared con respiraderos que queda entre los murales bajo la greca (T16); tamaño adulto del pulpo (~1,5 globos,
  T12); si se ven también los insectos «naturales» de la nave junto a los maestros (T11); probar en su iPhone el
  `logarithmicDepthBuffer` (T17).
- **Pendiente técnico (sueltos en los relevos de cada tarea):** que los hechizos tengan efecto (grimorio, T23/T22); la
  energía mágica desde el metabolismo; madres que defienden a sus crías; los insectos atraviesan hojas al volar;
  actualizar menos los insectos lejanos (`biome.update` ~11 ms); Domenica flota 8 cm de pie (T13); el médico no se mueve
  entre pasos; palestra y gimnasio grandes en los microcosmos (T14); el santuario 4 abre pero no existe.
- **Cómo se trabajó:** worktrees a mano (`git worktree add ../codeship-<rama> -b <rama> integracion` + enlace a
  `node_modules`; el aislamiento automático del Agent está denegado), reglas comunes de los agentes en un archivo fuera
  del repo, un puerto de vite por agente; al fusionar, `CHANGELOG` y plan se resuelven quedándose con ambos lados y una sola
  sección del día.

## Relevo 2026-12-11 06:30 — sesión principal: a mitad del plan del 2026-12-10 (seguir en otra sesión)

**Léelo entero antes de nada.** Plan vivo: [plan-2026-12-11.md](plan-2026-12-11.md) (D59–D63, T57–T62; antes [plan-2026-12-10.md](plan-2026-12-10.md), D36–D58). Antes:
[plan-2026-12-09b.md](plan-2026-12-09b.md), [plan-2026-12-09.md](plan-2026-12-09.md), [plan-2026-12-08.md](plan-2026-12-08.md),
todos en 🟩.

- **Fusionado hoy y ayer:** T46 esfera (#111), T47 anaconda (#105), T48 hechizos libres (#106), T49 abeja 1,85 m (#107),
  T50 centro galáctico (#113), T52 árboles de pared (#114), T54 hechizos de estado (#109), T55 mando de hechizos (#108).
  Otra sesión de Berón fusionó también #90, #97 y #112 (recorridos PX).
- **Lanzadas en la sesión anterior, sin terminar al escribir esto** (cada una en su rama; se les pidió subir su avance
  con commits «WIP …» y abrir su PR al acabar, con su relevo). Mira en GitHub sus PR y ramas:
  - **T51 `pisos-esfera`**: pisos en esferas transparentes quietas alrededor del agujero negro (banda 540–930 m del eje,
    35–430 m de alto: `ESFERAS_PISO`, `BANDA_PISOS` en `data/pisos-esfera.ts`) y fuera las alfombras del 3. Pendiente
    que avisó T52: borrar las reservas de pisos en `MARCO` y las raíces a flote con estaciones (si T57 ya quitó los árboles,
    sobra); una prueba que cruce sus esferas con `libreDelSistemaSolar` de T50.
  - **T53 `rotacion-areas`**: clases, gimnasio y yoga en la rotación con aforo; maestros en las construcciones humanas
    en forma humana; todos a la carrera. Tenía PX-46/PX-47 por correr.
  - **T56 `hechizos-minimos`**: sin ZR, Talla con selector, fundir hechizos (Rastrear = Eco de orca + Bigotes de morsa…),
    energía mágica visible.
  - **T57 `abeja-agujero-negro`**: fuera el panal y los árboles colosales (que se puedan volver a poner), agujero negro
    mucho mayor que la abeja (~86 m), la abeja nace de él.
  Si una rama no tiene PR ni avances recientes, el agente se perdió: relánzala con su fila del plan y [agentes.md](agentes.md).
- **Por lanzar:** **T58 `murales-relieve`** tras T57 (necesita el tamaño final del agujero negro): el sistema solar 3D
  vuelve a la composición de cada mural de T36/T42 **vista de frente igual, con profundidad (relieve)**, al tamaño de
  mural, dentro de su esfera transparente que rota y orbita (T50 inventó escenas y las hizo pequeñas: D57 lo corrige).
- **Esperando a Berón:** ¿vertebrados en el selector de formas?; el Sol mayor que la mitad pedida (T50); estatuas cabeza
  abajo en la otra cara del suelo (lo resolverá T58 con el relieve de frente); probar T32 en su iPhone (`?prueba`).
- **Cómo fusionar (lo aprendido):** en el worktree de la rama, `git fetch origin integracion && git merge FETCH_HEAD`;
  si chocan docs, `python3 tools/fusionar-docs.py Tnn <PR>` (plan y CHANGELOG) y `docs/relevo.md` dejando los dos lados;
  otros choques, a mano mirando ambos lados; `git grep '^  `npm run check:docs` y `npx vitest run` de lo tocado (la suite entera tarda >10 min con agentes corriendo;
  `sanctuary-one/application/wildlife.test.ts` agota los 5 s si la máquina va cargada: sola pasa); empujar la fusión y
  `gh api -X PUT repos/Catravcul/CodeShip/pulls/<n>/merge -f merge_method=merge` (si da 405 «conflicts» justo tras
  empujar, esperar unos segundos: GitHub recalcula). Luego fila del plan a 🟩 PR #n, línea en el Registro, borrar worktree.
- **Ojo:** el CI tarda 4–5 h; los recorridos en local con `EXPERIENCIA_SIN_REGISTRO=1 node tools/experiencia/run.mjs
  PX-nn` tras `npx vite build` (si falta el Chromium de Playwright, enlazar `/usr/bin/google-chrome` en la ruta que pide;
  `npm install --no-save playwright@1` si no está). Nunca `pkill` amplio: hay servidores de otros agentes. Máximo 4
  agentes a la vez: con más se agota el límite de uso de Berón (pasó el 2026-12-10 a las 22:30).
- **Procesos:** ninguno propio; los de los agentes de arriba, en su sesión.

## Relevo 2026-12-09 22:55 — sesión principal: plan de la tarde hecho (T40–T45)

- **Seguir por aquí (2026-12-10 17:55):** [plan-2026-12-10.md](plan-2026-12-10.md) (D36–D40, T46–T48).

- **Estado:** [plan-2026-12-09b.md](plan-2026-12-09b.md) entero en 🟩 (PR #98–#103); antes, los del 2026-12-09
  (PR #91–#96) y 2026-12-08 (PR #80–#89). Sin worktrees ni agentes; `integracion` limpia. Los relevos de cada tarea
  (más abajo) dicen lo que les queda.
- **Esperando a Berón:** ¿agrandar el aula del campus (14–17 maestros apretados)?; ¿yoga, comida y entrenamiento de los
  maestros a pisos (sala de yoga, restaurante, gimnasio) en vez de las ramas?; ¿quién enseña a volar en el 1 sin el
  grimorio magnate?; ¿le gusta el gris piedra (#7d7870) de los murales y quiere los planetas más cerca de la superficie
  (hoy a 43–110 m bajo el agua)?; ¿1,5 m es «pequeña» para la abeja en forma humana?; ¿la abeja sale de la montaña en su
  tiempo libre como los maestros?; probar T32 en su iPhone (`?prueba`).
- **Sueltos:** los animales suben el tronco en horizontal (las figuras no se inclinan); la cabeza de la anaconda es una
  caja de la librería; `GLOBE.ballenasY` sin uso; PX-51 tuvo una vez «15 de 17 maestros dibujados» (intermitente).
- **Ojo:** el CI tarda 4–5 h; correr en local los recorridos tocados (`EXPERIENCIA_SIN_REGISTRO=1 node
  tools/experiencia/run.mjs PX-nn` tras `npx vite build`; si falta el Chromium de Playwright, enlazar
  `/usr/bin/google-chrome` en la ruta que pide). Tras un merge GitHub puede tardar segundos en dejar fusionar (405).
- **Procesos:** ninguno corriendo.

## Relevo 2026-12-09 10:30 — sesión principal: plan del 2026-12-09 hecho (T25, T35–T39)

- **Seguir por aquí (18:40):** [plan-2026-12-09b.md](plan-2026-12-09b.md) (D28–D35, T40–T45); Berón respondió las preguntas de abajo.

- **Estado:** [plan-2026-12-09.md](plan-2026-12-09.md) entero en 🟩 (PR #91–#96); el del 2026-12-08 también (PR #80–#89).
  No hay worktrees ni agentes; `integracion` limpia. Los relevos de cada tarea (más abajo) dicen lo que les queda.
- **Esperando a Berón:** ¿quitar los anillos de Saturno («sin borde», T36)?; ¿la tarima flotante del centro (escuela de
  los maestros y posadero, T35) se queda o la escuela pasa a un piso de los muros?; ¿dónde van las plantas del
  Carbonífero (ramas de los cedros, pisos de los muros o fuera)?; ¿qué poliniza la abeja ahora que los cedros no tienen
  flores (flores en los pisos, resina de cedro para propóleo, o salir fuera)?; la anaconda a escala del pulpo mide 202 m de
  grueso y no cabe en su anillo de 44 m (ensanchar el anillo, hacerla más fina o cabeza = la del pulpo y anillo algo más
  ancho); probar T32 en su iPhone (`?prueba`, `?profundidad=log`).
- **Sueltos:** los del relevo de 02:30 (más abajo, en cada tarea) y: Sagitario A* a 3,6° algo grumoso; pinturas reales del
  Sol cuando la red llegue a Wikimedia; reposo nocturno de la langosta y nido del avispón; la danza de la abeja en la cara
  del panal; el censo de la nave cuenta plantas que ya no se dibujan.
- **Ojo:** el CI tarda 4–5 h y en `integracion` ya fallaba antes: correr en local los recorridos tocados
  (`EXPERIENCIA_SIN_REGISTRO=1 node tools/experiencia/run.mjs PX-nn` tras `npx vite build`; si falta el Chromium de
  Playwright, enlazar `/usr/bin/google-chrome` en la ruta que pide). Tras un merge GitHub puede tardar unos segundos en
  dejar fusionar (405): reintentar.
- **Procesos:** ninguno corriendo.

## Relevo 2026-12-08 — T31 hechizos-efecto (PR #81)

- **Rama / worktree:** `hechizos-efecto` en `../codeship-hechizos-efecto`, PR #81 hacia `integracion`, sin fusionar.
- **Hecho:** cada hechizo hace algo en el mundo y en el duelo; los elementales fuego, agua, aire y tierra (solo en el aire
  sobre el mar) con la API para T26 ([grimorio.md](design/grimorio.md) §Elementales); energía mágica al ritmo de la saciedad.
- **Pendiente:** T26 usa la API para que los maestros enseñen los elementales sobre el mar; no se miró en vivo el duelo del
  santuario 3 con hechizos (sí el del 1); con el grimorio abierto en el duelo, las defensas quedan bajo los hechizos; los
  hechizos aún no ayudan en el reto de su puesto; un elemental no toca nada (solo se ve).
- **Cómo seguir:** `npx vitest run src/modules/magia src/modules/duelo-amistoso`; en vivo `codeshipS3.grimorio.aprender("fuego")`,
  `lanzar("centinela")`, `revelando`, `elementales`, `marEn(x, z)`, `recargar()`; volar sobre el mar: `putAt(x, -0.6, z)`,
  `gravity(true)`, `grav.takeOff(body, yaw)` y A mantenida; en el 1, `codeshipS1.irPoderoso(1)` y `poderosos.start(...)`.
- **Procesos:** ninguno corriendo.

## Relevo 2026-12-08 — T30 iceberg-s1 (D9)

- **Hecho:** `data/iceberg.ts` (modelo tabular real, cubiertas, paredes, posición relativa y fauna) y su prueba; los dos
  icebergs en `paisaje.ts`, su dibujo en `models/paisaje.ts` y un bloque pequeño en `layout.ts` (paredes, visitantes y
  habitantes). No toqué `site.ts`, `globo.ts`, `s1-pulpo.ts` ni la fauna de los nidos.
- **Pendiente:** el de la deriva no se pisa (haría falta mover sus suelos con él en `sanctuary-one.ts`, como `bergSolid`);
  los habitantes no tienen rutinas (subir y bajar la rampa, tirarse al agua, pescar alrededor): para T28; falta una foca
  cangrejera en el catálogo (se usa la de Weddell); el iceberg no tiene entrada en la ventana de Mapa (se llega nadando,
  ~400 m desde la isla).
- **Cómo seguir:** `npx vitest run src/modules/sanctuary-one/data/iceberg.test.ts`; en vivo
  `codeshipS1.L.instances.filter(i => i.model.startsWith("iceberg"))` y `codeshipS1.body = {...}` en su cima (y = 31,75).

## Relevo 2026-12-08 — T27 globo-isla-s1 (PR #85)

- **Para Berón:** elegir la forma del globo (`GLOBO_FORMA` en `sanctuary-one/data/globo.ts`; capturas
  `docs/screenshots/s1-globo-forma-{globo,pulpo,medusa}.jpg`) y si «al doble» es de ancho (hecho, 560 m) o de volumen
  (`GLOBE_ESCALA = 1.26`). Las formas pulpo y medusa tardan ~1 s en construirse (solo si se eligen).
- **Para T28:** `ANILLO_ANACONDA` (radio 314 m, 44 m de agua libre) es el círculo de los viajes; el lomo de la anaconda
  aún no se pisa (no hay sólidos que la sigan: el puente es solo visual).
- **Sueltos:** la anaconda no está en `MORFOLOGIAS` (la galería y `morfologia.test.ts` tratarían «serpiente» como
  vertebrado con patas; hay que darle su rama en `gestos.ts`); el pulpo miembro duerme junto al huevo y se solapa con él
  cuando el huevo está; la altura a la que flota el pulpo (`WATER_Y − 1,45 × manto`) queda bajo el fondo del mar (40 m).

## Relevo 2026-12-08 — T24 piramide-espacio

- **Rama / worktree:** `piramide-espacio` en `../codeship-piramide-espacio`, PR #83 hacia `integracion`, sin fusionar.
- **Hecho:** D2: sin paneles; un solo cielo del pie de los muros al vértice y en el fondo del lago (Vía Láctea centrada
  en el Sol, Sagitario A\* al norte, oscuridad con estrellas); ocho murales-planeta (`muralDiscs`, discos vistos desde la
  isla) y el Sol con «Cristo cura a la gente» en la cima; retiradas las ventanas de los cuatro sistemas de T16. Docs:
  [montana-hueca.md](design/montana-hueca.md), [santuario3-estructura.md](design/santuario3-estructura.md) §3 y §11.
- **Pendiente:** la pintura del Sol es composición nuestra (ficción): la red de la sesión no llega a Wikimedia; si Berón
  quiere la real, Carl Bloch «Cristo sana al enfermo en Betesda» (1883, dominio público) se recorta en tondo en
  `drawSun`; preguntar a Berón si quiere de vuelta los sistemas vecinos (Alfa Centauri, Barnard, Épsilon Eridani) en otro
  sitio; la niebla de la nave sigue color crema (`HALL_SKY` en `aerial-sanctuary.ts`, no tocado: lo lejano se aclara
  sobre el espacio oscuro) y la vista bajo el agua usa ese color: decidir con T32; los anillos cian de las estaciones de
  alfombras (`estacion-viva-*`) cruzan la pantalla cuando la cámara está pegada a ellas y ahora destacan sobre el oscuro.
- **Cómo seguir:** `npx vitest run src/modules/aerial-sanctuary/data/muros-nave.test.ts src/modules/aerial-sanctuary/data/cielo-nave.test.ts src/adapters/three/s3-mountain.test.ts`;
  en vivo `codeshipS3.placeAt("entrenamiento:isla:estacion")`, `putAt(9000, 0, 8900)`, `look(3.14, 1.3)` (el Sol);
  `node tools/rendimiento-nave.mjs --url http://localhost:<puerto>/`.
- **Procesos:** ninguno corriendo.

## Relevo 2026-12-08 — T34 duelo-agua (D10, PR #84)

- **Hecho:** en el agua (ballena, morsa nadando, orcas) la cámara del duelo va bajo la superficie, detrás de su hombro,
  con ella entera entre el panel y el aviso; ellos nadan con el lomo fuera; ella flota entre respuestas
  (`duelo-amistoso/domain/encuadre.ts`, `src/s1-poderosos.ts`, `waterView()` y la dependencia `agua` en `sanctuary-one.ts`).
- **Pendiente:** en el hielo el aviso del ataque (42 % del alto) también puede taparle el cuerpo (no se tocó esa cámara);
  con la cámara girada hacia arriba, el panel le roza la cabeza.
- **Cómo seguir:** `npx vitest run src/modules/duelo-amistoso/domain/encuadre.test.ts`; en vivo
  `codeshipS1.poderosos.superados = new Set([...])`, `irPoderoso(3)`, `poderosos.start(c.p, c.a, body)` con
  `c = poderosos.cerca(body)`, `poderosos.rapido`.
- **Procesos:** ninguno corriendo.

## Relevo 2026-12-08 — T29 nubes (D8, PR #86)

- **Rama / worktree:** `nubes` en `../codeship-nubes`, PR #86 hacia `integracion`, sin fusionar.
- **Hecho:** módulo `nubes` (datos con fuente y formas puras) y `adapters/three/nubes.ts`: en el 1, estratocúmulos
  (1 000–1 240 m, sobre el globo de T27 y las alfombras) y altoestratos a la deriva; en el 3, fuera de la montaña,
  lenticulares, estandarte y orográficas alrededor de la cumbre. Una llamada por santuario ([nubes.md](design/nubes.md)).
- **Pendiente:** el tiempo no cambia (siempre el mismo cielo: sin días cubiertos, ventisca ni despejados); el 3 no tiene
  día y noche y sus nubes tampoco; dentro de una nube (en vuelo) no hay niebla de nube; si el globo o el cielo de las
  alfombras suben de 850 m, `nubes/data/nubes.test.ts` falla a propósito: subir la base de los estratocúmulos (≤ 2 km).
- **Cómo seguir:** `npx vitest run src/modules/nubes`; en vivo `codeshipS1.world.root.parent.getObjectByName("nubes")`
  (y en el 3 `codeshipS3.rig.parent`), `codeshipS1.setHour(h)`.
- **Procesos:** ninguno corriendo.

## Relevo 2026-12-08 — T32 rendimiento-s3 (D11, PR #87)

- **Rama / worktree:** `rendimiento-s3` en `../codeship-rendimiento-s3`, PR #87 hacia `integracion`, sin fusionar.
- **Hecho:** tabla de qué cuesta cada parte de la nave y por qué se veía borroso
  ([rendimiento-nave.md](design/rendimiento-nave.md) §T32); resolución dinámica rehecha (baja solo sobre 45 ms, nunca bajo
  1,5, cada bajada a prueba, sin contar los cambios de escena); profundidad invertida con caída en la logarítmica; madera
  de los árboles en Lambert; niebla de la nave del oscuro del espacio (1200–4800 m), y `UnderwaterView.setSky` con el
  alcance de la niebla (cambio mínimo en `walk-look.ts`).
- **Pendiente:** probar en el iPhone de Berón (`?prueba`: `codeshipS3.dynRes.pixelRatio`,
  `codeshipS3.renderer.capabilities.reversedDepthBuffer`; si viera parpadeos lejanos, `?profundidad=log`); los maestros
  cuestan 3–12 ms de CPU por fotograma (`s3-maestros.ts`, de T26: actualizar los lejanos cada 2–4 fotogramas); las hojas de
  los árboles como impostor si aún hiciera falta; los santuarios 1 (`sanctuary-one.ts`) y `main.ts` siguen con la
  logarítmica: se les puede pasar `depthOptions`; las bandas cian que cruzan la pantalla en la nave (ya avisadas en T24).
- **Cómo seguir:** `npx vitest run src/adapters/three/rendimiento-nave.test.ts`; `node tools/rendimiento-nave.mjs --url
  http://localhost:<puerto>/ --partes` (o `--ab`, `--pr 1`, `--profundidad log`).
- **Procesos:** ninguno corriendo.

## Relevo 2026-12-08 — T28 viajes-fauna-s1 (D6, D10, PR #88)

- **Hecho:** viajes de los marinos por el gran círculo (respirar, bucear, saltar), de los terrestres a la cima de los
  árboles con su comida favorita, rutinas del iceberg varado, madres que defienden (en `fauna`, opcional), acciones de
  la galería en escena, tres defensas nuevas en la galería, la liebre que boxea sentada, las hembras de cabra con sus
  conductas. Docs: [santuario1.md](design/santuario1.md) (lista del 2026-12-08, T28), [fauna.md](design/fauna.md),
  [morfologia.md](design/morfologia.md).
- **Pendiente:** el lomo de la anaconda no se pisa (los terrestres no lo usan: cruzan a nado; de adulta su lomo está a
  ~15 m sobre el agua); la anaconda sigue fuera de la galería de morfología (`gestos.ts` sin rama «serpiente»); el
  santuario 3 no pasa `Defensas` al `Ecosystem` (una línea en su bioma, cuando T26 acabe); con varias crías en una
  manada de bueyes los adultos del círculo cambian de sitio a veces (cada cría reparte el círculo); los animales salen
  del techo del tronco atravesándolo (no hay trampilla); la cría de oso de un mes casi no se ve (es real: 30 cm).
- **Cómo seguir:** `npx vitest run src/modules/sanctuary-one/domain/viajes.test.ts src/modules/sanctuary-one/data/viajes.test.ts src/modules/sanctuary-one/data/conductas-escena.test.ts src/modules/sanctuary-one/application/wildlife.test.ts src/modules/fauna`;
  en vivo `codeshipS1.viajes` (el plan de cada animal) y `codeshipS1.wild.get(it).label`; `codeshipS1.wildT = …` salta
  a un momento del viaje (desfase + periodo × n + retraso + duración).
- **Procesos:** ninguno corriendo.

## Relevo 2026-12-08 — T26 maestros-libres (D1 y D7, PR #89)

- **Rama / worktree:** `maestros-libres` en `../codeship-maestros-libres`, PR #89 hacia `integracion`, sin fusionar.
- **Hecho:** fuera de la montaña los maestros son insectos (hechizo de forma humana que deshacen en la compuerta);
  tiempo libre 20–21:30 fuera (vuelan, exploran, juegan con los animales); clase de elementales 16–18 sobre el mar con
  cuatro integrantes del día (insectos y personas) que se los enseñan a ella (`s3-clase.ts`); los puestos rotan cada día
  (`application/rotacion.ts`) y las personas son iguales, no ayudantes; sin la cadena de insectos ni las larvas en la nave;
  los maestros lejanos se mueven cada 2–4 fotogramas (lo de T32) y se colocan al saltar el reloj.
- **Pendiente:** los del glaciar (puestos 6, 11 y 12) no se dibujan allí ni de camino; la fauna de la montaña no
  reacciona a quien juega con ella; las personas de la clase vuelan derecho (sin esquivar nada) y sin hechizo propio en su
  grimorio; T28: el `Ecosystem` del 3 (`application/biome-life.ts`) aún no recibe la defensa de las madres
  (`fauna/domain/defensa.ts`), es una línea; no se corrieron en local PX-47 y PX-51 (cambiados para la rotación y D7: los
  correrá el CI).
- **Cómo seguir:** `npx vitest run src/modules/aerial-sanctuary/application`; en vivo `codeshipS3.setHour(20.02)` (salen)
  o `setHour(16.01)` y `codeshipS3.clase.estado()`; `codeshipS3.turnoHoy(post, h)`, `codeshipS3.dia`.
- **Procesos:** ninguno corriendo.

## Relevo 2026-12-09 — T38 conductas-fieles (D20–D22, PR #91)

- **Hecho:** la abeja gigante ya no reposa en el suelo: duerme en la pared de su celda y descansa, aprende, come y baila
  en el tronco del árbol colosal más cercano al centro, cabeza arriba (`fauna/domain/posadero.ts`, `SITIO_ABEJA`,
  `troncoDeReposo`, `paredDeCelda`). Las escenas de la colmena están en el panal vertical (`Conducta.pared`). Hay
  conductas nuevas: el enjambre en el tronco y el reposo de la mosca. La anaconda y el malamute tienen su librería y sus
  conductas. La prueba `especies-en-escena.test.ts` y la regla de reglas.md §1.8 están hechas. La tabla de auditoría
  está en [morfologia.md](design/morfologia.md) §T38.
- **Pendiente:** T37 y T25 deben pasar a `AbejasVivas` el `PosaderoVertical` de los árboles nuevos y del panal (cuarto
  argumento; hoy lo calcula `troncoDeReposo(colossalTrees(), …)` en `src/s3-abeja.ts`). La bajada del nacimiento aún
  acaba en la tarima, y el aviso del nacimiento dice ya que se agarra al tronco. También quedan pendientes el reposo
  nocturno de la langosta, el nido alto del avispón y los supuestos de T20 (tabla). En la galería, el ave de la
  emboscada de la anaconda queda tapada por la espiral.
- **Cómo seguir:** `npx vitest run src/modules/fauna src/modules/aerial-sanctuary/domain/abeja-miembro.test.ts`. Para
  verlo en vivo: `?morfologia=abeja&conducta=enjambre`, `?morfologia=anaconda&conducta=bola`. En la nave:
  `codeshipS3.placeAt("entrenamiento:pupa:mirador")`, luego `codeshipS3.abeja.abejas = [{ n: 1, nacido: 0, lecciones: [] }]` y
  `codeshipS3.setHour(13)` (o 23).
- **Procesos:** ninguno corriendo.


## Relevo 2026-12-10 — T47 anaconda-arboles (D37, PR #105)

- **Rama / worktree:** `anaconda-arboles` en `../codeship-anaconda-arboles`, PR #105 hacia `integracion`, sin fusionar.
- **Hecho:** recorrido `RECORRIDO_ANACONDA` (r 880 m, por fuera de árboles e icebergs; `ANILLO_ANACONDA` sigue para los
  marinos); entra al globo y a la isla por radios libres (`holguraRadio`, `radioLibre`) con giros redondos (`giroDentro`,
  codo del canal en `entrada`); cuerpo visible bajo el agua (`bajoElAgua`: profundidad de la superficie, tinte y niebla
  del mar; dibujo real `DIBUJO` en el sombreador; un lado del anillo en la línea de flotación, `LADO_GRADOS`); cuello sin
  pliegues (marcos llevados desde la cola, centro a distancia fija bajo el lomo, `EJE`, `DOBLEZ`, `CURVA`, vaivén de lado
  fijo, cabeza a nivel bajo la esfera). Detalle: [santuario1.md](design/santuario1.md) (lista del 2026-12-10).
- **Sueltos:** a 880 m la niebla (250–1 400 m) la apaga vista desde los casquetes; punteado leve en el costado sumergido
  lejos y rasante; tarda hasta ~5 min en llegar al canal o a la isla; la cabeza sigue siendo la caja de la librería; en
  vivo, a las 12 el huevo del pulpo puede estar en el globo y entonces ella espera fuera (correcto, D28).
- **Cómo seguir:** `npx vitest run src/modules/sanctuary-one src/adapters/three/s1-anaconda.test.ts`. En vivo:
  `codeshipS1.pulpo.k = 1.2`, `setHour(12)` y adelantarla con `codeshipS1.anacondaVista.update(0.2, t, 12, [], false)` en
  bucle hasta `estado === "asomada"`; `lomoAhora[700]` da un punto de su lomo para poner la cámara.
- **Procesos:** ninguno corriendo (vite de 5224 parado).

## Relevo 2026-12-09 — T41 marinos-orillas (D29, PR #102)

- **Rama / worktree:** `marinos-orillas` en `../codeship-marinos-orillas`, PR #102 hacia `integracion`, sin fusionar.
- **Hecho:** ningún animal vive en el globo (`aquarium` sin animales; «El globo de agua»); los marinos viven junto a la
  orilla de dentro (`NESTS` con `shore`, `DELFINES`; `orillas`/`junto` en `site.ts`), fuera del pie del globo; su viaje
  (`rutaOrillas`): orilla de dentro → canal → orilla de fuera → bajo el casco (−10 m) → eje del tronco → la cima bajo el
  agua (`CIMA_AGUA`, `sitioCimaMar`), con su mejor comida real (`COMIDA_MARINA`, 5 modelos `comida-*` nuevos); en la
  cima respiran bajo el techo (`superficie`, `ejes` en `PlanViaje`) y la familia come en corro o una encima de otra.
  Detalle: [santuario1.md](design/santuario1.md) (lista del 2026-12-09, noche).
- **Cambios mínimos fuera de lo mío:** dos textos «globo de las ballenas» → «globo de agua» (`ui/settings-panel.ts`,
  `ui/loading-pictures.ts`). No tocados: `globo.ts` (`GLOBE.ballenasY` queda sin uso), `anaconda.ts`, `s1-pulpo*`.
- **Sueltos:** las figuras suben el tronco en horizontal (sin cabeceo en `AnimalHerd.pose`/pool); por la orilla de fuera
  pasan junto al costado sumergido de la anaconda (160 m de grueso, ocupa el anillo); las orcas siguen cazando focas
  cerca de casa (rangeM 80: la de 285° tiene focas a 300°).
- **Cómo seguir:** `npx vitest run src/modules/sanctuary-one/data/viajes.test.ts src/modules/sanctuary-one/data/mapa.test.ts src/modules/sanctuary-one/application/wildlife.test.ts`;
  en vivo, `codeshipS1.viajes` (plan de cada animal: `superficie`, `destinos`) y para ver una cima: `codeshipS1.wildT =
  desfaseS + cadaS·n + retraso + rutas[0].duracion + 60` y poner a Doménica en el tronco (`area: "<id>:tronco"`,
  `motion: "agua"`) a la altura de `superficie − 7`.
- **Procesos:** ninguno corriendo (vite de 5221 parado).

## Relevo 2026-12-09 — T40 anaconda-esfera (D28–D30, PR #100)

- **Hecho:** globo esfera de 560 m (`ESFERA`, `cuerpoEsfera`; boquilla `NECK_R` 0,7 mantos), sin tocar los árboles
  (`mapa.test.ts`, también con escala 1,5); pulpo dormido enroscado (`dormidoEnAgua`, `enroscarse` en la librería;
  `ENVOLTURA` y `DORMIDO_BOLA` nuevas); uno a la vez en el globo (`puedeEntrar`; el huevo espera con `advance(…, libre)`;
  el huevo cuelga solo en el centro); la anaconda a escala de la cabeza del pulpo (3,6 km, 160 m), cabeza a nivel con el
  cuello en S (`asomarse`, por el canal más ancho), duerme con la cabeza en la isla (`aOrilla`), cuerpo en tubo sumergido
  con 20 cm de lomo (`LOMO`) que es suelo (`lomoPisos`, área «anaconda») y la lleva al nadar (`llevar`); anillo r 318 y
  44 m. Detalle: [santuario1.md](design/santuario1.md) (lista del 2026-12-09, tarde).
- **Para T41:** los marinos del globo siguen (`NESTS` con `y`, `aquarium()` en `layout.ts`, `GLOBE.ballenasY` sobre el
  huevo); al sacarlos, los tests de `mapa.test.ts` que los piden en el globo se cambian. `ANILLO_ANACONDA` es ahora 318 m.
- **Sueltos:** la cabeza de la anaconda es la caja de la librería; al subir por la boquilla la cabeza se inclina hasta
  caber (en la esfera, a nivel); dibujarla cuesta ~2 ms por fotograma en node (un tubo de 7 000 vértices con normales);
  el campo `anaconda` de la partida sigue sin usarse.
- **Cómo seguir:** `npx vitest run src/modules/sanctuary-one src/adapters/three/s1-anaconda.test.ts src/adapters/three/s1-pulpo.test.ts`.
  En vivo: `codeshipS1.pulpo.k = 1.2` (globo vacío), `setHour(12)` y `codeshipS1.anacondaVista.estado` («asomada»);
  `lomoAhora[i]` da puntos de su lomo para poner a Domenica (`area: "anaconda"`).
- **Procesos:** ninguno corriendo.

## Relevo 2026-12-09 — T39 globo-cabeza-pulpo (D25–D27, PR #92)

- **Hecho:** el globo del 1 es una cabeza de pulpo sin brazos (`cuerpoCabeza`, `CABEZA`; se quitaron las formas de
  T27), hecha para el pulpo adulto, cuyo tamaño ya no depende del globo (`RECIEN_NACIDO_M`, `ML_ADULTO` en
  `domain/pulpo.ts`). Mide 944 m de alto y ~690 de ancho, con una boquilla de ~200 m. El pulpo duerme en el eje y entra
  y sale de pie por el eje desde un punto hondo (`hondo`, `inclinacion`, `rutaGlobo`, `meta`). La anaconda ya existe
  adulta, sin huevo, con la cabeza de 101 m, y la asoma al centro del globo cuando el pulpo no está (`tramoAnaconda`).
  Pruebas: `data/globo.test.ts` y `adapters/three/s1-pulpo.test.ts`, con un día entero en la escena sin un vértice fuera
  del agua. En vivo, con Playwright, tampoco salió ninguno.
- **Para Berón:** la anaconda a escala contra el pulpo mide 4,5 km de largo y 202 m de grueso. No cabe en su anillo
  (radio 314 m, 44 m libres): tapa la orilla de fuera de los casquetes y de la isla y llega a las bases de los árboles.
  Hay que decidir: o un anillo más ancho (`site.ts`), o una anaconda más fina para su cabeza, o comparar las cabezas con
  otra medida. El cielo de las alfombras sube a ~950 m.
- **Sueltos:**
  - Ver al pulpo bajo el mar desde fuera es difícil, porque el mar se ve opaco desde arriba.
  - Varios pulpos adultos a la vez no caben dormidos en el globo: hoy duermen todos en el mismo sitio del eje. Cada
    huevo da otro miembro.
  - La partida conserva un campo `anaconda` que ya no se usa (`terrestre-state.ts`).
  - Cambios mínimos fuera de lo mío: `alfombras.ts` (`span`, con el mismo resultado y 5 veces más rápido) y
    `nubes.ts` (la base de los estratocúmulos, a 1 150 m).
- **Cómo seguir:** `npx vitest run src/modules/sanctuary-one src/adapters/three/s1-pulpo.test.ts`. En vivo:
  `codeshipS1.pulpos = [{ n: 1, nacido: codeshipS1.day - 330, lecciones: [] }]`, luego `codeshipS1.setHour(12)`
  (anaconda), `setHour(21)` (sube a dormir) y `setHour(8.5)` (baja al mar).
## Relevo 2026-12-09 — T35 rombo-s3 (D17, D18, D14, D23, PR #93)

- **Rama / worktree:** `rombo-s3` en `../codeship-rombo-s3`, PR #93 hacia `integracion`, sin fusionar.
- **Hecho:** la nave del 3 es un rombo: bajo la superficie del lago (que no se movió) la mitad de arriba reflejada,
  muros hasta −200 m y caras hasta la punta de abajo (−1025 m), toda de agua transparente (`lakeWaters`: capas que no
  salen de las caras; `walk.ts` baja de una capa a otra) con su cielo propio y **Sagitario A\*** en la punta
  (`data/rombo.ts`, `adapters/three/s3-rombo.ts`); el de arriba ya no lo dibuja en la cara norte y empieza en la
  superficie. **Los «puentes»** eran los muelles de 48 × 34 m que salían de cada túnel hacia la isla (capturas desde la
  entrada): retirados; cada túnel acaba en un borde de 1,2 m sobre el lago con su estación de alfombras. **Sin isla**:
  se retiraron su hierba, su estación, sus ~410 plantas del Carbonífero y el bosque en Áreas; el posadero de la abeja,
  las tablas a su alrededor y la escuela de los maestros flotan como una tarima de madera en el centro (`CENTRE_DECK`,
  con su estación al sur). La bajada de la abeja al nacer acaba en su tronco (lo pedido tras T38).
- **Sin sitio todavía:** las plantas del Carbonífero (podrían ir en los cedros de T37 o en pisos de los muros; sus
  especies siguen en `NAVE_TREES`, y `CarbonScene` las dibuja si se le dan sitios); el censo de la nave cuenta plantas
  que no se dibujan (`naveVida`, su marco `HALL_RING` es el anillo donde estaba la isla); las larvas (no se dibujan desde
  D7) guardan su lecho en el fondo viejo (−40 m); la escuela y el posadero podrían pasar a un piso del muro si Berón no
  quiere ninguna tarima en el centro.
- **Para T36:** `lowerFacePoint`, `lowerWallPoint`, `nadirPoint`/`nadirUv`, `SGR_A_NADIR` (data/rombo.ts); `hallHit`
  llega a la mitad de abajo, así que `muralDiscs` con `thetaDeg` > 90° se pintan en las paredes de abajo con
  `muralPoint`; el lienzo de abajo (1024²) se pinta en `s3-rombo.ts` `drawNadir`.
- **Para T37:** los árboles siguen naciendo del fondo viejo (`arboles-colosales.ts` `BED` −40): sus raíces se ven
  flotando en el agua; desde la compuerta **sureste** el tronco de Ciencias (≈ (65, −440) del centro) tapa la línea al
  centro a 90 m (desde la sur y la suroeste está libre).
- **Para T25:** el panal a 90 m en el centro se verá desde la compuerta sur sin nada delante (comprobado con los sólidos);
  el posadero queda en la tarima del centro (`pupaOfArea`), y `bajadaAbeja(p, f, fin)` acepta el fin.
- **Visto en vivo:** las «bandas cian» de las estaciones son los anillos del planetario de la estación viva
  (`adapters/three/carpet-stations.ts`, toros `0x7fe8ff` a la altura de los ojos): al pisar una estación cruzan la
  pantalla; no es de esta tarea.
- **Cómo seguir:** `npx vitest run src/modules/aerial-sanctuary src/adapters/three/s3-rombo.test.ts`;
  `node tools/rendimiento-nave.mjs --url http://localhost:<puerto>/` (vistas «centro» y «borde-tunel»); en vivo
  `codeshipS3.putAt(9000, 0, 8361)` y `codeshipS3.look(3.14, -0.9)` (Sagitario A\* desde el borde del túnel sur).
- **Procesos:** ninguno corriendo.

## Relevo 2026-12-09 — T36 murales-sol (D15–D17, PR #94)

- **Rama / worktree:** `murales-sol` en `../codeship-murales-sol`, PR #94 hacia `integracion`, sin fusionar.
- **Hecho:** planetas a escala ^0,5 (Mercurio 9°, Júpiter 49° de diámetro desde el centro), sin borde, en órbitas de 22°
  a 120° del vértice (Saturno cruza el lago, Urano y Neptuno debajo) con su hilo (`orbitPoints`); el Sol a la mitad con
  cinco historias en cuatro bandas (`SUN_STORIES`, dibujo `adapters/three/s3-sol-historias.ts`); las constelaciones
  reales alrededor de Sagitario A\* (`data/constelaciones.ts`; líneas y órbitas en una malla, estrellas en una nube, nombres
  en el lienzo de abajo). Cambio mínimo en `data/rombo.ts` (`SGR_A_NADIR.drawnDeg` 9 → 3,6) y en `s3-rombo.ts` (lienzo
  1536², nombres, renderOrder de sus estrellas). Orden de dibujo: estrellas −3, hilos −2, murales −1, agua 0.
- **Pendiente / preguntar a Berón:** si quiere sin anillos a Saturno («sin aro»: se dejaron por ser su forma); las
  pinturas reales de dominio público (Bloch, Van Gogh, Tissot, Polénov, Millet) si algún día la red llega a Wikimedia;
  Sagitario A\* a 3,6° se ve algo grumoso (la malla de abajo tiene 36 filas por cara: más filas cerca de la punta lo
  afinarían). Las bandas cian de las estaciones (no es de esta tarea) siguen cruzando la vista desde los bordes de túnel.
- **Cómo seguir:** `npx vitest run src/modules/aerial-sanctuary/data/muros-nave.test.ts src/modules/aerial-sanctuary/data/constelaciones.test.ts src/modules/aerial-sanctuary/data/inventario.test.ts`;
  en vivo `codeshipS3.putAt(9000, 0, 8900)`, `look(3.14, 1.35)` (el Sol); `putAt(9000, 0, 8361)`, `look(3.14, -0.9)`
  (Sagitario A\* y las constelaciones); en horizontal `putAt(9150, 0, 9000)`, `look(1.45, 0)` (Saturno y las órbitas).
- **Procesos:** ninguno corriendo.

## Relevo 2026-12-09 — T37 arboles-s3 (D19, D20, D24, PR #95)

- **Rama / worktree:** `arboles-s3` en `../codeship-arboles-s3`, PR #95 hacia `integracion`, sin fusionar.
- **Hecho:** los siete árboles colosales son cedros del Líbano (`data/arboles-colosales.ts` `CEDRO`, con fuentes; antes
  `GLICINIA`): a 320 m del centro (`montana.ts` `TREE_SPOTS`, `treeSpot`, `TREE_RADIUS_M`; `TRAINING_TOWERS` ya no
  lleva `at`), con un hueco al sur; tronco con tres guías hasta 8 m del techo, cinco pisos de brazos horizontales, una
  placa plana del follaje por rama, raíces largas bajo el agua (raíz principal sólida). Se dibujan en negro con reflejos
  plateados por cara (`s3-giant-trees.ts`, `WOOD_SHADES`; se probó todo plata en vivo y se descartó). Las perchas están en
  lo desnudo de los brazos y los nidos, bajo ellos. Coste: de 333–493 k triángulos a ~67 k (rendimiento-nave.md §T37).
- **Cambios mínimos fuera de lo mío:** `aerial-sanctuary.ts` (quitada la llamada a `giantTrees.update`, ya no hay
  racimos), `tools/rendimiento-nave.mjs` (vista «arbol» en el cedro de Ciencias nuevo), textos de glicinia en
  `maestros.ts` (data y application) y en la lección `abe-flor` (`abeja-lecciones.ts`: dibujar un cedro),
  `pupa-abeja.test.ts` (ver abajo). `src/s3-abeja.ts` no se tocó: `troncoDeReposo` funciona con los cedros.
- **Para T25:** la bajada de la abeja desde la celda de hoy (a 558 m) pasa por la altura de las copas (desde 215 m hasta
  r = 120 m del centro). En `pupa-abeja.test.ts`, la bajada solo se comprueba contra los troncos. Con el panal a 90 m,
  bajo todas las copas, hay que volver a comprobarla contra los árboles enteros (`pts` en vez de `trunks`).
- **Para Berón:** los cedros no tienen flores. La abeja todavía «poliniza las glicinias» en su jornada
  (`domain/abeja-miembro.ts`, «polinizar»), en la lección `abe-polinizar` y en pupa-abeja.md. Hay que decidir qué
  poliniza ahora (en la nave ya no hay flores). Pueden ir en los cedros las plantas del Carbonífero (lo que propuso T35).
- **Cómo seguir:** `npx vitest run src/modules/aerial-sanctuary/data/arboles-colosales.test.ts
  src/modules/aerial-sanctuary/data/montana.test.ts src/adapters/three/rendimiento-nave.test.ts`; en vivo, la abeja en
  el tronco: `codeshipS3.abeja.abejas = [{ n: 1, nacido: 0, lecciones: [] }]` y `setHour(13)`; los maestros posados:
  `setHour(21.75)`.
- **Procesos:** ninguno corriendo.

## Relevo 2026-12-09 — T25 panal-abeja (D3, D13, D20, PR #96)

- **Rama / worktree:** `panal-abeja` en `../codeship-panal-abeja`, PR #96 hacia `integracion`, sin fusionar (ya lleva
  fusionadas T36 y T37).
- **Hecho:** la celda suelta pasa a ser un panal real de cera semitransparente (`data/pupa-abeja.ts` `PANAL`, `panalPlan`:
  38 celdas en dos caras, con dos paredes verticales y subidas 13°; miel, polen y celdas limpias alrededor de la cría).
  La celda de cría está a 90 m, en el centro de la cara sur. Con los cedros se ve entera desde las tres compuertas
  (prueba y PX-51). Al nacer, la abeja sale, rodea el panal y va al tronco del cedro más cercano (`bajadaAbeja`: se
  comprueba otra vez contra los árboles enteros). Duerme en la cara del panal (`paredDePanal`, `suenoEnPanal`). Cuando
  vuela, lo rodea (`rodeoPanal` en `adapters/three/s3-abeja.ts`). El dibujo (`s3-bee-pupa.ts`) usa 5 llamadas y ~4 400
  triángulos.
- **Cambios mínimos fuera de lo mío:** `domain/abeja.ts` (textos de la salida), `inventario.test.ts` §7/§11, PX-51
  (`s3-bioma.mjs`: el panal desde el borde del túnel sur; `presupuestos.mjs`, `casos.md`).
- **Para Berón / pendiente:** la abeja «poliniza las glicinias», pero los cedros no tienen flores (lo dejó T37). Su
  danza podría bailarse en la cara del panal (real, von Frisch) en vez de en el tronco. El fondo de cada celda es plano y
  las dos caras están alineadas (licencia). En vivo con swiftshader, la abeja miembro tarda mucho en ir del tronco al panal
  (los fotogramas son lentos; para capturas, poner `vivas.vivas.get(1).at`).
- **Cómo seguir:** `npx vitest run src/modules/aerial-sanctuary/data/pupa-abeja.test.ts src/adapters/three/s3-bee-pupa.test.ts
  src/modules/aerial-sanctuary/domain/abeja-miembro.test.ts`. En vivo: `codeshipS3.placeAt("entrenamiento:pupa:mirador")`,
  `codeshipS3.abeja.k = 13 / 19` (pupa), `putAt(9000, 0, 8361)` y mirar al centro (el panal desde el túnel sur);
  `abeja.abejas = [{ n: 1, nacido: 0, lecciones: [] }]` con `setHour(23)` (duerme en el panal) o `setHour(13)` (en el cedro).
- **Procesos:** ninguno corriendo (vite 5216 parado).

## Relevo 2026-12-09 — T45 grimorio-magnate (D35, PR #98)

- **Rama / worktree:** `grimorio-magnate` en `../codeship-grimorio-magnate`, PR #98 hacia `integracion`, sin fusionar.
- **Fuente:** Cold Sanctuary no dice literalmente «todo hechizo que exista está en su grimorio», pero sí que la Magnate
  «conoce todos los hechizos» (`jornada-y-rotacion.md`), «lo sabe todo» (`grimorio-y-marchas.md`, J31) y que el Grimorio
  muestra «todos los hechizos existentes» (`mandos-tactiles.md` §5); volar: «moverse = piernas o levitación». Citado en
  [grimorio.md](design/grimorio.md) §El grimorio magnate.
- **Hecho:** `Grimorio.magnate` (conoce todo el catálogo; la partida guarda solo lo aprendido); el ajuste en la portada
  (`ui/settings-magnate.ts`, debajo de las tarjetas) y en los ajustes generales (`GameSettings.grimorioMagnate`; una
  partida cargada no lo cambia: `withMagnate` en `boot.ts`, `SettingsStore.load`). 29 hechizos; `hechizos.test.ts`
  prueba que ninguno queda fuera del catálogo. **Volar** (`VOLAR`, `magia/domain/vuelo.ts`): despega / aterriza / apaga
  el control gravitatorio; fuera ZR «Gravedad» del 3; la recepción del 3 lo enseña con la talla. En el 1 se vuela con el
  magnate (el mismo `GravityControl`, bloque «T45» de `sanctuary-one.ts`); en las naves el grimorio sale solo con el
  magnate (`GamePad.share` en `main.ts`; Volar: «en ingravidez ya flotas»).
- **Cambios mínimos fuera de lo mío:** `boot.ts` (una línea), `main.ts` (el grimorio del espacio), `sanctuary-one.ts`
  (vuelo y magnate), `settings/domain/settings.ts` (el campo), `start-screen.ts/.css` (el interruptor).
- **Para Berón:** ¿quién enseña a volar en el 1 (hoy solo con el magnate)? ¿Lo enseña la recepción del 3 o mejor el
  puesto 6 (vuelo parabólico)? Los hechizos de los poderosos y los elementales llevan una estrella de icono.
- **Cómo seguir:** `npx vitest run src/modules/magia src/modules/settings`; en vivo, el interruptor `.ss-magnate` de la
  portada, `codeshipS3.grimorio.lanzar("volar")` / `codeshipS3.grav`, `codeshipS1.grimorio.lanzar("volar")` /
  `codeshipS1.grav`; en el espacio `codeship.cabin.enter("acople")` y H.
- **Procesos:** ninguno corriendo (vite 5220 parado).

## Relevo 2026-12-09 — T42 cielo-invertido (D31, PR #99)

- **Rama / worktree:** `cielo-invertido` en `../codeship-cielo-invertido`, PR #99 hacia `integracion`, sin fusionar.
- **Hecho:** el cielo de la nave invertido. Arriba: la Vía Láctea centrada en **Sagitario A\*** en el vértice
  (`data/cielo-nave.ts` `SGR_A` con su sitio, `GALAXY_ON_SKY`: borde a 68°, girada 25° para que la celda de la abeja no
  tape el sitio del Sol desde las compuertas), las **constelaciones** en las caras de arriba (`skyChart`, `apexDir`,
  `apexWorld`: norte del cielo hacia la cara sur, sin espejo para quien mira arriba desde las compuertas; nombres en el
  lienzo de la galaxia). Abajo: **el Sol** en la punta (`thetaDeg` 180, su arriba al norte) y los ocho planetas bajo el
  agua (`MURAL_PLANETS` 160°…108°), sobre una noche (`s3-rombo.ts` `drawNadir`, lienzo 1536² → 1024²). Sin
  `SGR_A_NADIR`. Murales sin `colour`: un mismo **gris piedra** `MURAL_FRAME` (#7d7870; probados carbón #2b2a28 y marfil
  #e6e0d4). Cambio mínimo fuera de mis archivos: `s1-models.ts`, la película del agua clara (0x7fd0de 22 % → 0x3d8fa6
  16 %: solo la usa la nave). Las palabras del cielo se giran para leerse desde la compuerta sur del medio.
- **Visto en vivo:** desde el borde del túnel sur, mirando abajo, el Sol y Júpiter (al norte) se leen bien a través del
  agua; arriba, Sagitario A\* y la onda de brazos se ven, pero **las hojas de los cedros tapan mucho el vértice** (lo quita
  T43); el sitio del Sol y su rótulo quedaban tras la celda de la abeja: por eso el giro de 25°.
- **Pendiente / preguntar a Berón:** si quiere los planetas más arriba (ahora sus bordes quedan de 43 a 110 m bajo la
  superficie) o más juntos alrededor del Sol; si el gris le gusta o prefiere otro tono; Sagitario A\* sigue fuera de
  escala (3,6°).
- **Cómo seguir:** `npx vitest run src/modules/aerial-sanctuary/data/muros-nave.test.ts src/modules/aerial-sanctuary/data/constelaciones.test.ts src/modules/aerial-sanctuary/data/cielo-nave.test.ts src/modules/aerial-sanctuary/data/rombo.test.ts src/modules/aerial-sanctuary/data/inventario.test.ts src/adapters/three/s3-rombo.test.ts`;
  en vivo `codeshipS3.putAt(9000, 0, 8361)`, `look(3.14, -0.8)` (el sistema solar abajo) y `putAt(9230, 0, 8810)`,
  `look(2.27, 0.95)` (Sagitario A\* y las constelaciones); un mural de cerca: `putAt(9200, -350, 9050)`, `look(-2.34, -0.73)` (la Tierra).
- **Procesos:** ninguno corriendo (vite 5218 parado).

## Relevo 2026-12-09 — T43 centro-despejado (D32, D33, D34, PR #101)

- **Rama / worktree:** `centro-despejado` en `../codeship-centro-despejado`, PR #101 hacia `integracion`, sin fusionar
  (lleva fusionada `integracion` con T40 y T42).
- **Hecho:** D32: los cedros sin placas del follaje; cada rama un solo bloque con dos ramillas finas (`CEDRO.twigs`,
  `kind: "ramilla"`, dibujadas sin sus dos tapas); los brazos en bloques algo más largos. Desde abajo la madera tapa
  ~37 % de la copa (con placas ~76 %); 58 600 triángulos y 7 llamadas los siete (antes 66 800 y 14). Las perchas: donde
  no pasa una rama o ramilla por encima (~2 300; antes ~740). D33: fuera de `s3-biome.ts` la escena `CarbonScene`, la
  cadena del Carbonífero y la de las plantas de la nave (`life`): el tablón del criadero cuenta solo a los maestros (su
  fecha, la de la estación de la nave); la mesa de campo lee la cadena real de fuera (daba lo mismo: todo cerrado). Sus
  datos siguen (`carbonifero.ts`, `plantas-nave.ts`, `naveVida`, `carbonBiome`). D34: fuera la tarima del centro, su
  estación, el posadero, sus tablas y la escuela (`CENTRE_DECK`, `PUPA_GARDEN_AREA`, `escuelaPlan`, `buildEscuela`).
  `PUPA_AREA` queda como el área del panal (centrada en él; `pupaOfArea` y `PupaPlan` sin cambios de forma, para
  `s3-abeja.ts`) y su punto `PUPA_POINT` es el mirador del borde del túnel sur.
- **El piso de clase existe:** el aula del campus (`entrenamiento:aulas`, `CAMPUS_IN_S1.aulas`), en la cima de Ciencias
  (el piso de los castillos, muro oeste, 30 m). `application/sitio-aula.ts` da a cada maestro un sitio libre del aula y su
  camino a talla humana (vuelan a la estación de la cima, se encogen y entran, como en su puesto). En la jornada
  (`application/maestros.ts`): clase y «sin turno» en el aula; comer, entrenar y yoga en su rama (a su tamaño, siempre
  volando: ya no andan); enseñan a la abeja junto a su tronco (`MaestrosPlan.abeja`, de `troncoDeReposo` en `s3-biome.ts`).
- **Para Berón:** si quiere también el yoga, las comidas o el entrenamiento de los maestros en pisos (sala de yoga,
  restaurante, gimnasio) en vez de en sus ramas. El aula es pequeña: 17 a talla humana caben de pie a 1,1 m, apretados.
- **Para T44:** la abeja no depende de ninguna tarima: nace del panal y va al tronco (`bajadaAbeja`, sin tocar). Su
  etiqueta de etapa sale cerca del panal (`s3-abeja.ts` `underCell`) o nadando bajo él; ya no hay posadero donde estar.
  El maestro de su lección se cierne ante ella en su tronco (`Maestros.clase`); si T44 quita las lecciones, eso se va.
  `PupaPlan.gallery/galleryY/island` son ya solo una huella (el centro y el nivel del lago).
- **Cómo seguir:** `npx vitest run src/modules/aerial-sanctuary/data/arboles-colosales.test.ts
  src/modules/aerial-sanctuary/application/sitio-aula.test.ts src/modules/aerial-sanctuary/application/maestros.test.ts
  src/modules/aerial-sanctuary/data/pupa-abeja.test.ts src/modules/aerial-sanctuary/data/inventario.test.ts
  src/adapters/three/rendimiento-nave.test.ts`; PX-51; en vivo `codeshipS3.placeAt("entrenamiento:pupa:mirador")`,
  `look(3.14, 0.25)` (el centro desde la entrada); `putAt(9000, 0, 8600)`, `look(-2.2, 0.6)` (un cedro desde el lago);
  `setHour(16.2)` y, al minuto, el aula (`entrenamiento:aulas`).
- **Procesos:** ninguno corriendo (vite 5219 parado).

## Relevo 2026-12-09 — T44 abeja-hechicera (D34, PR #103)

- **Rama / worktree:** `abeja-hechicera` en `../codeship-abeja-hechicera`, PR #103 hacia `integracion`, sin fusionar.
- **Hecho:** la abeja colosal nace hechicera de nivel 3 (`domain/abeja-miembro.ts`: `NIVEL_ABEJA`, `HECHIZOS_ABEJA` =
  los de `santuario: 3` del catálogo, 24; `grimorioDeAbeja`). La forma humana de los maestros (D7) es ya un hechizo del
  catálogo (`magia/data/hechizos.ts` `FORMA_HUMANA`, efecto `forma`; `data/maestros.ts` lo reexporta; magnate: 30). Fuera
  las lecciones (`data/abeja-lecciones.ts`, el botón «Enseñar a la abeja…», `Alumna`, `MaestrosPlan.abeja`, las `abe-*` de
  `MAESTROS`). Su jornada (`JORNADA_ABEJA`) y dónde está (`application/abeja-jornada.ts` `JornadaAbeja`): como abeja en
  panal, tronco y aire; en sus puestos (`puestoDeAbeja`, rotan cada bloque y cada día; `sitioAbejaEnPuesto`) y en la clase
  (`aulaDeAbeja`, detrás de los 17 maestros; `claseDeAbeja`: enseña un hechizo o es alumna), en su forma humana pequeña
  (`TALLA_ABEJA_HUMANA` 1,5 m): vuela delante del piso (`lejosDe`), lanza la forma humana bajando a la entrada y entra
  andando; al salir, al revés. Dibujo `adapters/three/s3-abeja.ts` (abeja o insecto-humano, y el anillo del hechizo);
  tarjeta `.s3-abeja-card` con su grimorio (botón naranja junto a ella, a 5 m en forma humana). Partidas con `lecciones`:
  se leen y se descartan.
- **Cambios mínimos fuera de lo mío:** `magia/data/hechizos.ts` (+ test, 30), `magia/domain/efectos.ts` (tipo `forma`),
  `grimorio-jugadora.ts` (una línea), `ui/spell-icons.ts` (su icono), `ui/aerial.css`, `application/maestros.ts`,
  `data/maestros.ts`, `s3-maestros.ts`, `s3-biome.ts`, `aerial-sanctuary.ts` (sin `alumna`; `abeja.saltar()` al saltar la
  hora), `saves/domain/aerial-state.ts`, inventario §7b, PX-51 (`s3-bioma.mjs`, `presupuestos.mjs`, `casos.md`).
- **PX-51:** 1/1 en local (la primera vez falló «los 17… dibujados» con 15 de 17: intermitente, no tocado; al repetir, bien).
- **Para Berón:** ¿1,5 m le parece «pequeña»? En el aula, entre 17 maestros a 1,85 m, cuesta verla. Hoy no lanza sus
  hechizos (salvo el de forma humana) ni sale de la montaña en su tiempo libre como los maestros.
- **Cómo seguir:** `npx vitest run src/modules/aerial-sanctuary/domain/abeja-miembro.test.ts
  src/modules/aerial-sanctuary/application/abeja-jornada.test.ts src/modules/aerial-sanctuary/application/maestros.test.ts
  src/modules/aerial-sanctuary/data/inventario.test.ts src/modules/magia`; en vivo `codeshipS3.abeja.abejas = [{ n: 1, nacido: 0 }]`,
  `setHour(9.3)` (en su puesto) o `setHour(16.2)` (en el aula), `codeshipS3.abeja.vivas.last`; `putAt` junto a ella y el
  botón naranja (Y «Abeja»).
- **Procesos:** ninguno corriendo (vite 5222 parado).

## Relevo 2026-12-10 — T48 hechizos-libres (D38, D39, D40, PR #106)

- **Rama / worktree:** `hechizos-libres` en `../codeship-hechizos-libres`, PR #106 hacia `integracion`, sin fusionar.
- **Hecho:** D38: elementales en cualquier sitio (`magia/domain/elementales.ts` `trayecto`: se abren en lo primero que
  tocan, por encima; la roca, `restoM` 1,5 m, y la lluvia quedan sobre el suelo o el agua; `marDeMundo.suelo(x, z, y)`
  mira lo que empieza a esa altura o debajo; dentro de la nave, el agua de sus volúmenes); `seguro` → `sobreElMar`, solo
  la clase de los maestros (`clase-elementales.ts`). D39: «Seis manos» = efecto `manos` (30 s): brazos de luz
  (`adapters/three/brazos-de-luz.ts`), trepar 5,2 m ×2 (`climbTarget(…, maxM)`, `FreeWalk.startClimb(b, yaw, {maxM,
  rapidez})`), en el duelo `DueloAmistoso` `manos` (3 ataques parados y jugados; acariciar con un ataque en el aire;
  grupo: todos); aro a los pies de los hechizos de cuerpo (`HechizoEfectos.aura`); tabla de lo que se ve en grimorio.md.
  D40: fuera `gravity-control.ts`; `aerial-sanctuary/domain/vuelo-libre.ts` (`VueloLibre`, `VUELO`, `FLY_GEARS`),
  `magia/domain/vuelo.ts` (`alLanzarVolar({volando})`, `MANDO_VUELO`): despega ~2 m, A sube, X baja, ZR «Posarse»
  (tecla F), igual en el 1 y el 3 (`vuelo`, `frameFly`, `endFlight`). PX-52 `hechizos` nuevo (1/1 en local, sin registrar).
- **Cambios mínimos fuera de lo mío:** `duelo-amistoso` (`duelo.ts`, `grupo.ts`), `sanctuary-one/domain/climb.ts`,
  `aerial-sanctuary/application/free-walk.ts`, `clase-elementales.ts` (+ tests), `s3-trainers.ts` e inventario §13
  (`VUELO.flyMs`), `santuario3-estructura.md` (fila de volar), `ux-acciones.md` (A y ZR).
- **Para Berón:** ¿le gustan A/X para subir y bajar y ZR para posarse, o prefiere otra cosa? ¿El color de los brazos de
  luz? «Aire de las cumbres» y los de cuidar siguen siendo solo texto: ¿un indicador visible?
- **Pendiente:** en el duelo del 1 los brazos quedan detrás del aviso del ataque (se ven poco); los brazos miran hacia
  donde mira su cuerpo (`walk.facing`), no siempre hacia la criatura; las entrenadoras no usan el hechizo de volar.
- **Cómo seguir:** `npx vitest run src/modules/magia src/modules/duelo-amistoso src/modules/aerial-sanctuary/domain/vuelo-libre.test.ts
  src/modules/aerial-sanctuary/application/free-walk.test.ts src/modules/sanctuary-one/domain/climb.test.ts`; en vivo
  `codeshipS3.placeAt("ciencias:tronco:estacion")`, `codeshipS3.grimorio.aprender("seis-manos")`, `.lanzar("volar")`,
  `flyKeys(up, down)`, `vuelo`, `grimorio.manos`, `grimorio.sueloEn(x, z, y)`; en el 1 `codeshipS1.grimorio`, `vuelo`,
  `flyKeys`; PX-52 (`EXPERIENCIA_SIN_REGISTRO=1 node tools/experiencia/run.mjs PX-52` tras `npx vite build`).
- **Procesos:** ninguno corriendo (vite 5225 parado).

## Relevo 2026-12-10 — T49 abeja-185 (D41, PR #107)

- **Rama / worktree:** `abeja-185` en `../codeship-abeja-185`, PR #107 hacia `integracion`, sin fusionar.
- **Hecho:** la abeja en su forma humana mide 1,85 m: `TALLA_ABEJA_HUMANA` = `TALLA_HUMANA` (`magia/domain/talla.ts`, la
  de `TALLA_PUESTO`). Textos sin «pequeña». PX-51 comprueba 1,85 m (1/1 en local, sin registrar). Captura
  `docs/screenshots/s3t49-abeja-185-junto-maestro.png` (puesto 1, junto al avispón y la entrenadora).
- **Cambios mínimos fuera de lo mío:** `inventario.test.ts` (nombre de §7b), `s3-bioma.mjs`, `presupuestos.mjs`,
  `santuario3-estructura.md`.
- **Pendiente:** nada de T49. Las capturas de T44 en `pupa-abeja.md` siguen enseñando 1,5 m (marcadas así).
- **Procesos:** ninguno corriendo (vite 5226 parado).

## Relevo 2026-12-10 — T54 hechizos-estado (D49, PR #109)

- **Rama / worktree:** `hechizos-estado` en `../codeship-hechizos-estado`, PR #109 hacia `integracion`, sin fusionar.
- **Hecho:** hechizos de estado (`Hechizo.estado`: talla, volar, cambio-de-forma; `Grimorio.alternar`, `cancelar`,
  `activo`, `valor`, `activos`; `RENOMBRADOS` para partidas con «forma-humana»). El grimorio los marca «✓ …», con
  «ACTIVO…» en el nombre accesible y un disco verde en el icono (`ui/spell-icons.ts` `marcarActivos`,
  `GamePad.refreshGrimorio`), sin tocar el mando. Volar (`magia/domain/vuelo.ts` `alPulsarVolar`, `MANDO_POSADA`;
  `VueloLibre` con `posar`, `enAgua`, `VUELO.aguaX`, `sobre`): no se posa al tocar nada salvo con ZR «Al suelo» (anda o
  nada con el hechizo activo; A «Subir») o al cancelarlo. Cambio de forma (`CAMBIO_DE_FORMA`, alias `FORMA_HUMANA`;
  `magia/domain/formas.ts`, `data/formas.ts`; selector `ui/selector-formas.ts`; figura `adapters/three/forma-figura.ts`;
  cámara a sus ojos, `GrimorioJugadora.ojo`). Rasgos: `fauna/data/morfologia/rasgos-forma.ts` (tabla en morfologia.md
  §T54). API para T55: `PadGrimorioEstado` (grimorio.md §API para el mando).
- **Cambios mínimos fuera de lo mío:** `aerial-sanctuary.ts` y `sanctuary-one.ts` (A «Subir», `posar`, `figura`,
  `cuerpoEn`, el ojo, ganchos `codeshipS3.grimorio.activos/forma/formas/elegirForma`), `s3-abeja.ts` (una línea:
  `spellIcon(id, false)`), `s3-bioma.mjs` (PX-51: `cambio-de-forma`), docs `gravedad-s3.md`, `santuario3-estructura.md`,
  `ux-acciones.md` (ZR «Al suelo»), `casos.md`. Sin tocar `s3-maestros.ts` ni las jornadas.
- **Para Berón:** ¿le valen ZR «Al suelo» + A «Subir» para andar o nadar con el vuelo activo? ¿Añadimos formas de
  vertebrados (oso, lobo, aves) al selector? ¿Debe guardarse en la partida el estado (volar, talla, la forma)?
- **Pendiente:** el estado no se guarda; con forma de insecto, su paso y sus choques siguen siendo los suyos; las
  antenas oscuras de la abeja se ven poco sobre el suelo oscuro.
- **Cómo seguir:** `npx vitest run src/modules/magia src/modules/fauna/data/morfologia/rasgos-forma.test.ts
  src/modules/aerial-sanctuary/domain/vuelo-libre.test.ts`; en vivo `codeshipS3.grimorio.lanzar("volar")`,
  `.activos`, `.elegirForma("abeja")`, `.formas`; PX-52 (`EXPERIENCIA_SIN_REGISTRO=1 node tools/experiencia/run.mjs PX-52`
  tras `npx vite build`).
- **Procesos:** ninguno corriendo (vite 5228 parado).

## Relevo 2026-12-10 — T55 mando-hechizos (D50, PR #108)

- **Rama / worktree:** `mando-hechizos` en `../codeship-mando-hechizos`, PR #108 hacia `integracion`, sin fusionar.
- **Hecho:** el conmutador entre los joysticks (H) cambia entre «Mover» y «Hechizos» (`ui/game-pad.ts`,
  `body.in-grimorio`); en hechizos se ocultan joysticks, anillos y la cruceta de 0 g y el área del mando se llena de
  hechizos (`ui/spell-pad.ts` + `spell-pad.css`): 22 de pie (375–414 px), 32 tumbado/escritorio (`spellLayout` en
  `ui/pad-layout.ts`, con pruebas de solapes y bordes), de abajo arriba; «Más» si no caben. Filtros Todos · Estado ·
  Mundo · Cuerpo · Elementos y páginas en `ui/spell-pad-model.ts` (puro, con pruebas; ahí también `PadGrimorio` y
  `PadOpcion`). Selector para un hechizo con `opciones` (elige con `elegir`, o `lanzar(id, opcion)`). Los de estado,
  dorados mientras `activo`. Fuera `ActionPad.overlay`/`cooldown`. Iconos de los 6 poderosos y los 4 elementales.
- **Cambios mínimos fuera de lo mío:** `src/grimorio-jugadora.ts` (`activo` en `pad()`: talla crecida, volando; textos
  del modo), `ui/spell-icons.ts`, `reglas.md` §5.1, `grimorio.md` §El conmutador, `architecture.md`, PX-52.
- **T54 enganchado (fusión de `integracion` tras el PR #109):** `pad()` de `grimorio-jugadora.ts` es el
  `PadGrimorioEstado` de T54 con dos retoques: los activos conservan su hechizo (`{ ...h, nombre: «✓ …» }`, para que no
  cambien de filtro) y `opciones` da los colores de cada forma (`colores`) y nada en las naves. El Cambio de forma abre
  el selector del mando (encima de los filtros; `ui/selector-formas.ts` queda para `lanzar` sin el mando). Al despegar
  desde el modo hechizos se vuelve a «Mover» (comentario al día en `volarAqui` del 1 y del 3). PX-52 juega el selector
  del mando; 1/1 en local, PX-44 1/1.
- **Para Berón:** ¿le basta el botón «Hechizos»/«Mover» o prefiere también un gesto? Con pocos hechizos queda hueco entre
  los filtros y los botones (los filtros no se mueven para no saltar bajo el dedo).
- **Cómo seguir:** `npx vitest run src/ui/pad-layout.test.ts src/ui/spell-pad-model.test.ts`; en vivo el ajuste
  magnate de la portada, `.ap-toggle`, `.hz-f[data-v=estado]`, `.hz-btn[data-v=talla]`; PX-52
  (`EXPERIENCIA_SIN_REGISTRO=1 node tools/experiencia/run.mjs PX-52` tras `npx vite build`).
- **Procesos:** ninguno corriendo (vite 5229 parado).

## Relevo 2026-12-10 — T46 esfera-s3 (D36, PR #111)

- **Rama / worktree:** `esfera-s3` en `../codeship-esfera-s3`, PR #111 hacia `integracion`, sin fusionar (lleva
  fusionada `integracion` con T47 y T48).
- **Hecho:** la nave del 3 es una **esfera de 1025 m de radio** (el de las puntas del rombo: cabe entero, sus esquinas a
  927 m), centrada en la superficie del lago. Para T50–T52: `data/esfera.ts` `ESFERA` (`centre`, `r`, `waterY`),
  `spherePoint`, `sphereDir`; en `data/montana.ts` `NAVE.r`, `sphereAt(y)`, `ceilingAt`/`floorAt` (la esfera; el techo
  nunca bajo `RING_TOP_M`, 40 m), `inHollow` (dentro de la esfera), `lakeWaters` (un agua redonda: `Water.ball` de
  `walk.ts`, nuevo y con prueba), `sphereRing` (la pared como sólidos junto al lago: 1080 cajas) y `sphereRingHigh` (bandas hasta
  178 m, solo en el mundo de las alfombras, `flightWorld`), `wallLedges` (repisas de piedra entre los pisos y la pared),
  `gateAlongWall`/`gateWallZ` (las tres compuertas juntas en el sur, a 60 m). Dibujo: `adapters/three/s3-esfera.ts`
  `sphereSurface` (semiesfera de 32 × 96, sus puntos 1,1 m fuera) para las dos mitades; arriba `s3-wall-art.ts`
  `skySurface` con `gateGaps`. Murales, órbitas, Vía Láctea y constelaciones siguen por ángulos desde el centro
  (`hallHit` = rayo a la esfera): sin cambios de datos.
- **Recolocado:** los pisos, centrados en el medio de cada lado y apilados (`pisos-pared.ts` `WALL_BLOCKS`, `wallBack`):
  norte piso especial 14 m (`specialFloorPlan` con `pieces`) y Servicios 56–100; este Entrenamiento 12–34, Campos 78–100,
  Ciencias 122; oeste Producción 12–34 y la cima 78; sur, solo las compuertas. Los cedros a R/2 = 512,5 m (~823 m de
  alto; `CEDRO.blocks`: bloques y ramas más largos en proporción, mismo coste). Las estaciones de los pisos eligen su
  carril bajo el techo (`carpetStations(…, roof)` en `alfombras.ts`, y `buildTowers` opción `roof`).
- **Cambios mínimos fuera de lo mío:** `walk.ts` (`Water.ball`), `floor-way.ts` (los tramos rectos guardan el radio del
  cuerpo de las cosas, no solo de las celdas: el camino de la abeja rozaba un marco; `buildLayout` tarda ~1,3× lo de
  antes por esto y por el anillo), `pupa-abeja.ts` `rodeoPanal` (iba
  y venía entre dos esquinas), `alfombras.ts`/`layout.ts` del 1 (el `roof`), `bioma-island.ts` (`INNER_HALF` 1025),
  `arboles-colosales.ts` (`CEDRO.blocks`), `tools/rendimiento-nave.mjs` (vista «arbol»), PX-51 (`s3-bioma.mjs`).
- **Para T50–T52 (D41–D44):** quedan sin pulir, porque se rehacen: los pisos en la pared, sus repisas y estaciones, los
  cedros, los murales en la pared. Las cajas de `sphereRing` y las repisas sobran si los pisos salen de la pared.
- **Visto en vivo:** desde el borde del túnel sur, Sagitario A\* y la Vía Láctea arriba, el panal y los cedros, y bajo
  el agua Júpiter; arriba, Sagitario A\* en el polo con las constelaciones; abajo, el Sol con sus historias y las órbitas
  de hilo. Volando contra la pared con el control gravitatorio de antes se posaba en las cajas del anillo (1–2 m fuera
  de la esfera); T48 ya lo quitó. Nadando hacia fuera y abajo no sale de la bola.
- **Cómo seguir:** `npx vitest run src/modules/aerial-sanctuary/data/esfera.test.ts src/modules/aerial-sanctuary/data/montana.test.ts
  src/modules/aerial-sanctuary/data/pisos-pared.test.ts src/adapters/three/s3-esfera.test.ts src/adapters/three/s3-mountain.test.ts`;
  en vivo `codeshipS3.putAt(9000, 0, 7972)`, `look(3.14, 0.3)` (la entrada), `putAt(9000, 0, 8700)`, `look(3.14, 1.25)`
  (arriba), `putAt(9000, 0, 7977)`, `look(3.14, -0.8)` (abajo).
- **Procesos:** ninguno corriendo (vite 5223 parado).

## Relevo 2026-12-11 — T57 abeja-agujero-negro (D55, D56, D58, PR #118)

- **Rama / worktree:** `abeja-agujero-negro` en `../codeship-abeja-agujero-negro`, PR #118 hacia `integracion`, sin
  fusionar (lleva fusionada `integracion` con T56).
- **Hecho:** `PANAL.activo = false` y `ARBOLES_COLOSALES.activos = false` (con `true` vuelve todo, y sus pruebas, con
  `runIf`). `AGUJERO_NEGRO_TALLA` (`data/agujero-negro.ts`): sombra **90 m**, disco 155 m, **alcance 163 m**; la sombra es
  una bola negra opaca; el resplandor del anillo, 2,6 sombras, apagado antes del borde. La celda de cría, dentro de la
  sombra (`celdaEnAgujero`, `CUNA_AGUJERO`); `bajadaAbeja` sin panal → `salidaDelAgujero` hasta `paredDeReposo(1)`.
  Reposo y sueño en la pared (`paredDeNave`, `REPOSO_ABEJA`: −140°, 0,65 L sobre el lago, a 1,4 L entre abejas). El
  obstáculo de los vuelos del centro es la bola del agujero negro (`id: "agujero-negro"`).
- **Fuera de lo mío (mínimo):** `maestros.ts` `perchasDe(plan, sinArboles)` + `Perchas.donde` (rellanos de las esferas,
  desde `s3-biome.ts`); `domain/abeja.ts` (textos de `BEE_AFTER`); PX-51 (`s3-bioma.mjs`: el agujero negro en vez del panal,
  maestros a más de 60 m); pruebas de `montana`, `inventario`, `plantas-nave`, `rendimiento-nave`, `maestros`.
- **Para T58:** construir alrededor de `AGUJERO_NEGRO_TALLA.alcance` (163 m); el sistema solar hoy pasa a ~176 m del centro.
- **Pendiente / para Berón:** dónde quiere su reposo y su sueño (hoy la pared de la nave) y el de los maestros (rellanos).
  PX-51 se actualizó pero no se corrió entero; tampoco `tools/rendimiento-nave.mjs` (su vista «arbol» ya no tiene árbol).
  El título de PX-51 en `presupuestos.mjs` aún habla del panal.
- **Cómo seguir:** `npx vitest run src/modules/aerial-sanctuary/data/pupa-abeja.test.ts src/modules/aerial-sanctuary/data/centro-galactico.test.ts src/modules/aerial-sanctuary/domain/abeja-miembro.test.ts src/modules/aerial-sanctuary/application/maestros.test.ts src/modules/aerial-sanctuary/data/inventario.test.ts`;
  en vivo `codeshipS3.centro.ritmo = 0`, `putAt(9000, 0, 7977)`, `look(3.14, 0.1)` (desde la compuerta);
  `abeja.k = 1.033` y `putAt(9080, 0, 8640)` mirando al centro (sale); `abeja.abejas = [{ n: 1, nacido: 0 }]`, `setHour(18.5)`
  y mirar a `abeja.jornada.mundo.panal(1)` desde 260 m (en la pared).
- **Procesos:** ninguno corriendo (vite 5234 parado).

## Relevo 2026-12-11 — T51 pisos-esfera (D42, D43, D48, PR #115)

- **Rama / worktree:** `pisos-esfera` en `../codeship-pisos-esfera`, PR #115 hacia `integracion`, sin fusionar (lleva
  fusionada `integracion` con T55, el PR #112, T50 y T52).
- **Hecho:** D42: fuera las estaciones de alfombras de la nave (pisos, bordes de túnel, raíces, piso especial, cima), su
  ventana y la alfombra como transporte dentro (`buildTowers` opción `carpets: false`; fuera los modelos
  `estacion-alfombras`/`res-alfombras` del 3). Sitios de vuelo (`HollowPlan.entradas`, puntos `fly` en `route.ts`): rellano
  de cada esfera, frente de cada anillo, borde de cada túnel (`…:tunel:borde`), todos
  enlazados. D43/D48: `data/pisos-esfera.ts` (`ESFERAS_PISO`, `placerEsferas`, `burbujaPiso`, `cubierta`, `bordeCristal`,
  `rellano`, `BANDA_PISOS`): 20 esferas quietas (anillo a 620 m del eje, centros a 100 y 260 m; el piso especial al norte a
  740 m y 240 m, radio ~188 m; la cima a 212°), puerta al centro, suelo y borde de cristal. Vuelo:
  `domain/vuelo-esferas.ts` (`caminoDeVuelo` por puertas y porches rodeando esferas y el panal; `cristal` para volar a
  mano) y `application/ruta-volando.ts`. Dibujo `adapters/three/s3-pisos-esfera.ts` (3 llamadas). Fuera `pisos-pared.ts`,
  `wallLedges`, `sphereRingHigh`, `flightWorld`.
- **Cambios mínimos fuera de lo mío:** `s3-trainers.ts` (`stepsOf` → `pasosConVuelo`, avisar a T53), `application/maestros.ts`
  (gancho `vuelo` en `ruta`: 6 líneas), `sitio-aula.ts` (`hollow.entradas`), `sitio-puesto.ts` (`!q.fly`),
  `abeja-jornada.ts` (ganchos `vuelo`/`salida`), `s3-biome.ts` y `s3-abeja.ts` (los cablean), `sanctuary-one/data/layout.ts`
  (`carpets`), `route.ts` (`fly`), `s3-mountain.ts` (sin `repisa-roca`), `tools/rendimiento-nave.mjs` (vista `piso-esfera`),
  PX-45 (`s3-recorrido.mjs`: modo `volando`), PX-49 (su última vista, desde el túnel sur), PX-51 y PX-52 (puntos nuevos;
  PX-52 lanza la roca en el rellano de un piso de esfera), `area-scope.test.ts`, `area-category.test.ts`,
  `s3-giant-trees.ts` y `arboles-colosales.ts` (sin las raíces a flote).
- **Con T50 y T52 (fusionados):** las esferas quedan en `BANDA_PISOS` (cristal entre 500 y 940 m del eje y 30–440 m sobre
  el lago); prueba con `libreDelSistemaSolar` y el disco del agujero negro, y ninguna madera de los cedros de la pared
  dentro de una esfera (`montana.test.ts`). `MARCO.pisos` sale ya de `BANDA_PISOS` y se borraron las tres reservas de los
  pisos de los muros; fuera las raíces a flote de los cedros del lago con sus estaciones (`raizFlotante`, `towerRafts`, su
  dibujo y sus áreas «Raíz de …»; el «Simuladores y control» ya no sale en el alcance de Áreas: solo tenía su raíz). Los
  vuelos planeados rodean las esferas y el panal (que tapa el disco del agujero negro), no los planetas en órbita ni los
  cedros de la pared. **Para T53:** la rotación usa áreas por id (sin cambios).
- **Para Berón:** propuesta para lo que liberan las alfombras: en el borde de cada túnel, una escuela de vuelo (aro de
  práctica y tablón que enseña Volar) o un mirador con el mapa vivo de la nave. ¿Se van también las alfombras de fuera (muelle
  aéreo, andenes de la lanzadera y el parque, la alfombra entre islas)?
- **Cómo seguir:** `npx vitest run src/modules/aerial-sanctuary/domain/vuelo-esferas.test.ts
  src/modules/aerial-sanctuary/application/ruta-volando.test.ts src/modules/aerial-sanctuary/data/pisos-esfera.test.ts
  src/modules/aerial-sanctuary/data/montana.test.ts src/modules/aerial-sanctuary/data/caidas.test.ts
  src/modules/aerial-sanctuary/data/inventario.test.ts`; en vivo `codeshipS3.placeAt("campos:piso-1:rellano")`,
  `walkTo("campos:piso-2:rellano")` (vuela por las puertas), `placeAt("entrenamiento:compuerta-sur:tunel:borde")`,
  `look(3.14, 0.14)` (las esferas desde la entrada), tecla V (tercera persona).
- **Procesos:** ninguno corriendo (vite 5231 parado).

## Relevo 2026-12-11 — T50 centro-galactico (D43, D48, PR #113)

- **Rama / worktree:** `centro-galactico` en `../codeship-centro-galactico`, PR #113 hacia `integracion`, sin fusionar.
- **Hecho:** Sagitario A\* en el centro de la esfera (`data/centro-galactico.ts` `AGUJERO_NEGRO`: sombra de 24 m, anillo
  de fotones como el EHT y disco de acreción hasta 130 m, 12° hacia las compuertas; dibujo `adapters/three/s3-centro-galactico.ts`,
  3 llamadas) y el sistema solar en esferas de vidrio (luz sumada) con las escenas de sus murales como **estatuas pintadas**
  (`data/estatuas.ts`, `domain/estatuas.ts`, `adapters/three/s3-estatuas.ts`: 174 figuras de los planetas y 26 del Sol, en
  las dos caras de un suelo fino de piedra). Movimiento real (`domain/orbitas.ts`): polos IAU, días y años reales a la raíz
  quinta (un año, un minuto; la galaxia 47 min), Venus y Urano al revés, la eclíptica a 60° del lago, el Sol sube y baja a
  través del agua. Fuera los murales de la pared, su atlas, sus órbitas en la pared, la imagen pintada de Sagitario A\*
  arriba y `s3-sol-historias.ts`; las constelaciones pasan a `buildSky`. `aerial-sanctuary.ts`: 3 líneas (crear, mover
  dentro de la nave, gancho `codeshipS3.centro` con `t` y `ritmo`).
- **Para T51 y T52:** el sistema solar queda a menos de 495 m del eje a toda hora (`LIBRE_DEL_EJE_M`, `ZONA_SISTEMA_SOLAR`,
  `libreDelSistemaSolar(p, r)`; prueba con el anillo de T51 a 620 m); el disco del agujero negro, hasta `AGUJERO_NEGRO.alcance`
  (138 m). Cuando entre `data/pisos-esfera.ts`, conviene una prueba que cruce `ESFERAS_PISO` con `libreDelSistemaSolar`.
  T52 (fusionada) guarda libres 790 m alrededor del centro: sus árboles no cruzan el sistema solar.
- **Pendiente / preguntar a Berón:** el panal de la abeja (90 m, sobre el eje) tapa al agujero negro desde arriba y lo
  limita (el disco no puede subir); si el protagonista es el agujero negro, quizá el panal a otro sitio. Las estatuas de los
  planetas pequeños miden ~1 m (escala ^0,5 de T36 y el sitio que deja T51). El Sol, del tamaño de Júpiter (D15 lo quería
  la mitad en el mural). La mitad de las escenas, cabeza abajo en la otra cara del suelo.
- **Cómo seguir:** `npx vitest run src/modules/aerial-sanctuary/data/centro-galactico.test.ts src/modules/aerial-sanctuary/domain/orbitas.test.ts src/modules/aerial-sanctuary/domain/estatuas.test.ts src/modules/aerial-sanctuary/data/inventario.test.ts`;
  en vivo `codeshipS3.centro.t = 0; codeshipS3.centro.ritmo = 0` (quieto; la captura 1, con una cámara libre en
  (8950, 120, 8400) mirando a (8890, 12, 9000); las de cerca, desde el marco de cada esfera) y `putAt(9000, 0, 7977)`, `look(3.14, 0.08)`
  (desde el borde del túnel: el agujero negro bajo el panal y el sistema solar a la derecha); rendimiento con
  `node tools/rendimiento-nave.mjs --partes` (parte `centro`).
- **Procesos:** ninguno corriendo (vite 5230 parado).

## Relevo 2026-12-11 — T52 arboles-pared (D44, PR #114)

- **Rama / worktree:** `arboles-pared` en `../codeship-arboles-pared`, PR #114 hacia `integracion`, sin fusionar (lleva
  fusionada `integracion` con el PR #112).
- **Hecho:** fuera los siete cedros de pie en el lago. `data/arboles-colosales.ts`: `CEDRO_PARED` (24 pies en una red de
  Fibonacci girada 40°, `fibonacciDirs`, `wallSpacing`: vecinos a 657–712 m), `wallTree` (un cedro que nace de la pared:
  tronco acampanado, tres guías, tres pisos de cuatro brazos sobre esferas concéntricas, una ramilla por rama, raíces
  sobre la roca; cada uno en su celda de la pared), `LakeRoot` (la raíz larga de uno hasta el lago), `raizFlotante`.
  `data/montana.ts`: `MARCO` (lo que guardan libre: núcleo de 790 m, banda de T51, cilindro de T50, compuertas y, hasta
  T51, los pisos de los muros), `marcoLibre`, `colossalTrees` (20 crecen; dos pasadas: la segunda con el sitio de la
  abeja), `towerRafts` (la raíz a flote de cada edificio con su estación del pie, en `TREE_SPOTS`). Dibujo: una malla por
  cara (`faceOf`), 6 llamadas y ~36 600 triángulos (antes 7 y 58 600).
- **La abeja:** `troncoDeReposo` (domain) toma ahora la `CortezaDeReposo` de cada árbol (`reposo`) y elige la más
  cercana a la cara sur del panal (`s3-abeja.ts` `caraDelPanal`): la raíz larga de `pared-4`, al suroeste (−122°), a
  ~60 m. Visto en vivo: a las 18:30 descansa agarrada a ella, cabeza arriba. Textos de su jornada: «la raíz de su cedro
  de la pared».
- **Los maestros:** `perchasDe` sin cambios; duermen en los cedros del techo (740–930 m). PX-51 lo comprueba.
- **Cambios mínimos fuera de lo mío:** `domain/abeja-miembro.ts` y `application/abeja-jornada.ts` (textos y
  `troncoDeReposo`), pruebas (`montana`, `inventario`, `pupa-abeja`, `plantas-nave`, `rendimiento-nave`,
  `abeja-jornada`), `tools/rendimiento-nave.mjs` (vista «arbol» al pie del cedro de la abeja), PX-51 (`s3-bioma.mjs`: el
  marco; `presupuestos.mjs`, `casos.md`). En `montana.ts` solo lo de los árboles (bloque de `TREE_SPOTS`, `MARCO`,
  `colossalTrees`, `towerRafts` y la línea de `bare` en `buildHollow`).
- **Para T51:** cuando los pisos salgan de los muros, borrar las tres `MARCO.reservas` de `pisos-*` (entonces crecen más
  árboles en esas zonas) y, si `data/pisos-esfera.ts` exporta `BANDA_PISOS`, usarla en `MARCO.pisos` en vez de mis números
  (35–430 m, 945 m del eje). Al quitar las estaciones de alfombras (D42), borrar `towerRafts`/`raizFlotante` y el `bare`
  de `buildHollow`. **Para T50:** el agujero negro y el sistema solar caben en `MARCO.negro` (bajo 35 m, a menos de 520 m
  del eje) y en el núcleo de 790 m; si necesita más, cambiar esos números (los árboles se recortan solos).
- **Para Berón:** forma y color decididos con capturas: se queda el negro con reflejos plateados (en el techo es encaje
  negro sobre la Vía Láctea; abajo enseñan la plata). Si quiere más árboles (o menos), es `CEDRO_PARED.count`.
- **Cómo seguir:** `npx vitest run src/modules/aerial-sanctuary/data/arboles-colosales.test.ts
  src/modules/aerial-sanctuary/data/montana.test.ts src/modules/aerial-sanctuary/data/pupa-abeja.test.ts
  src/modules/aerial-sanctuary/data/inventario.test.ts src/adapters/three/rendimiento-nave.test.ts`; en vivo
  `codeshipS3.placeAt("entrenamiento:compuerta-sur:tunel:estacion")`, `look(3.14, 0.12)` (el marco desde la entrada);
  `putAt(8590, 0, 8290)`, `look(…hacia (8462, 8139)…, 0.12)` a las 18:30 con una abeja (su raíz); `setHour(23)` y volar a
  ~(8860, 800, 8660) mirando a (8709, 8826) (la mantis en su rama).
- **Procesos:** ninguno corriendo (vite 5232 parado).

## Relevo 2026-12-10 — T53 rotacion-areas (D45, D46, D47, PR #110)

- **Rama / worktree:** `rotacion-areas` en `../codeship-rotacion-areas`, PR #110 hacia `integracion`, sin fusionar.
- **Hecho:** D45: `data/areas-nave.ts` define las áreas de la rotación, por su id y el de la estación de su piso, con su
  aforo: la sala de yoga (`entrenamiento:piso-4`, 9), el gimnasio (`piso-1`, 30), la calistenia (`piso-2`, 20), el aula
  (25) y el comedor (30). En `application/rotacion.ts`, `INTEGRANTES_NAVE` reúne a los 17 maestros, las 11 de la isla y 4
  abejas, en 4 grupos de 8. `areaDe` da (g+h+d) mod 4, `huecoDe` el hueco de cada uno en su área y `asientoDe` su sitio
  en el comedor. `roster.ts` añade `whereAt(…, areaAt)` y `Whereabouts` `area`: las entrenadoras entrenan, y sin turno
  van, a su área. `areas-aforo.test.ts` comprueba el aforo con las jornadas de todos. D46: `lugarDeMaestro`; la jornada
  nueva de los maestros (`JORNADA_MAESTRO` con `area`); `sitio-aula.ts` `huecosEnArea`, `asientosEnComedor`,
  `sitioEnArea`, `sitioEnComedor`, que buscan los sitios en los muebles del piso, con los sólidos filtrados para ir
  deprisa. La abeja va a su área de 16 a 18 (`areaDeAbeja`). D47: `domain/carrera.ts` (58,5 / 18 / 72 m/s); la usan los
  maestros a talla humana, la abeja pequeña, `s3-trainers.ts` (con `fig.run`) y la gente del 1 (`sanctuary-one.ts`, que
  ahora sale en ≤ 4 s). Arreglo: `Maestros.paso` compartía el `dt` entre maestros.
- **Para Berón:**
  - La segunda sala de entrenar es la calistenia, porque no hay otro gimnasio en la nave; el gimnasio propio del 3
    (`entrenamiento:gimnasio`) queda sin uso en la jornada.
  - Los aforos del gimnasio y la calistenia son nuestros.
  - En las ramas los maestros duermen y descansan con su forma humana a su tamaño: no se pasan a la forma de insecto
    dentro de la nave (es cosa de la magia, T54).
- **Pendiente:**
  - La clase de elementales (`s3-clase.ts`) devuelve a sus personas volando a su velocidad, no a la carrera.
  - Tras saltar el reloj, alguna sigue «prestada» un rato.
  - Fuera de la montaña los maestros siguen yendo a su velocidad.
  - PX-46 y PX-47: ver el comentario del PR (PX-47 se cambió y se volvió a correr).
- **Cómo seguir:** `npx vitest run src/modules/aerial-sanctuary/application/{rotacion,areas-aforo,sitio-aula,maestros,abeja-jornada}.test.ts
  src/modules/aerial-sanctuary/domain/{carrera,roster}.test.ts src/modules/aerial-sanctuary/data/inventario.test.ts`. En
  vivo: `codeshipS3.setHour(14.5)` y el aula (`entrenamiento:aulas`), `setHour(11.5)` y el comedor, `setHour(8.5)` y
  `entrenamiento:piso-1`; `codeshipS3.crowd.positions()` (claves `area:…`) y `biome.maestros.last` (`que`, la etiqueta
  «le toca …»).
- **Procesos:** ninguno corriendo (vite 5227 parado).

## Relevo 2026-12-11 07:00 — T62 s3-nubes: el santuario 3 sobre las nubes

- **Rama / worktree:** `s3-nubes` (PR #120 hacia `integracion`; ya fusiona T57).
- **Pedido de Berón:** D62 (plan-2026-12-11.md): el 3 sin interior de montaña ni compuertas, cada piso sobre su nube,
  los edificios-árbol y estructuras sobre el mar, sobre nubes.
- **Hecho:** `buildLayout(k, "nubes")` (el 3) frente a `buildLayout(k)` («nave», para el 2); `data/pisos-nube.ts`; el
  mar de nubes y los cúmulos de los pisos (`nubes/domain`, `nubes/data` `cieloSobreLasNubes`,
  `adapters/three/s3-pisos-nube.ts`); «Volar» solo al tocar el mar de nubes; maestros (perchas en las nubes, salidas sin
  túnel, dibujo «ambos»), puestos (`enLosPisos`), vuelos (`recintoVuelo`). Docs: santuario3-estructura §4b, nubes.md.
- **Pendiente:** (1) **T61**: en `aerial-sanctuary.ts` la línea `const ESCENA_PISOS: EscenaPisos = "nubes"` debe salir de
  `nivelEscena` (2 → «nave», 3 → «nubes»); con «nave» todo vuelve a ser como antes (compuertas, nave, esferas). (2) Las
  filas y comprobaciones de la nave (§2, §3, §4, §7, §8 del inventario, con `buildLayout(1)`) pasan al documento del 2
  cuando T61 lo tenga. (3) La abeja no está en el 3 (vive en la nave); si Berón la quiere también aquí, hace falta un
  sitio para ella en el cielo. (4) Propuesta: los vuelos rozan el cuerpo de la nube de un piso (su bola es la de su cima).
- **Decisiones (nuestras, documentadas):** anillo de 800 m al sur de la montaña a 330–400 m; el mar sigue siendo agua
  con otro dibujo (lo más barato); andando no se cae de una nube (borde de 10 m), y tocar el mar lanza «Volar».
- **Cómo seguir:** `npx vitest run src/modules/aerial-sanctuary/data/pisos-nube.test.ts src/modules/aerial-sanctuary/data/inventario.test.ts src/modules/nubes`;
  en vivo, `npx vite --port 5243 --strictPort` y los ganchos `codeshipS3.placeAt("entrenamiento:despegue")`,
  `walkTo("ciencias:cima:rellano")`.
- **Procesos:** ninguno (vite parado).

## Relevo 2026-12-11 — T60 nave-de-agua y T61 santuario-2 (PR #119)

- **Hecho**: la nave llena de agua con burbujas de aire traspasables (`walk.ts` `Water.air`, `data/agua-nave.ts`) y el
  santuario 2 jugable con la misma escena (`src/nivel-escena.ts`). Detalle: [montana-hueca.md](design/montana-hueca.md)
  «La nave de agua».
- **Queda para T62** (el 3 sin nave): en el 3 solo se quitó «Entrar» por las compuertas; las rutas de «Ir» aún entran a
  los puestos de la nave (1–5, 7, 8, 9, 11–13). Al llevar los pisos a las nubes, quitar las compuertas y que el 3 no
  construya la escena «dentro» (o solo con `NIVEL === 2`).
- **Queda para T58** (murales-relieve): las esferas del sistema solar ya son burbujas de aire en el andar
  (`moverAire`), pero su dibujo sigue siendo el de cristal: tomar `pielBurbuja` de `s3-pisos-esfera.ts`.
- **Sueltos**: sin necesidad de aire (no se inventó: dentro de una burbuja se está «en aire», fuera «en agua»); en las
  burbujas del sistema solar no hay suelo (se vuela o se flota en su fondo); la cabecera de la escena dice aún «Campus de
  la montaña» también en el 2.
- **Procesos**: ninguno (vite 5242 parado).
## Relevo 2026-12-11 — T58 murales-relieve y T59 via-lactea-entera (D57, D63, PR #121)

- **Rama / worktree:** `cielo-nave-t57` en `/root/codeship-cielo-nave-t57` (PR #121 hacia `integracion`).
- **Pedido de Berón:** D57 (murales en 3D de su tamaño, idénticos de frente, con profundidad) y D63 (la Vía Láctea da la
  vuelta entera): [plan-2026-12-11.md](plan-2026-12-11.md), [design/montana-hueca.md](design/montana-hueca.md).
- **Hecho:** murales en relieve (`s3-murales-lienzo.ts`, `s3-murales-relieve.ts`, `s3-sol-historias.ts`), a 0,095 de su
  tamaño en la pared, el sistema solar 535 m bajo Sagitario A\*; fuera las estatuas; Vía Láctea hasta el ecuador y su
  espejo abajo (`domePointAbajo`, `lowerSkySurface`). T57 lo hizo otro agente (PR #118): mi primer intento de T57 se
  descartó al fusionar.
- **Pendiente:** T60 debe leer los radios de `ESFERAS_SISTEMA_SOLAR` (y el centro de cada una con `sistemaSolarEn(t)`);
  con la nave llena de agua (T60), revisar el tinte del agua sobre los murales y la mitad de abajo de la Vía Láctea.
  Recorrido PX-51 no corrido con esto.
- **Cómo seguir:** `npx vitest run src/modules/aerial-sanctuary/data/centro-galactico.test.ts src/modules/aerial-sanctuary/data/cielo-nave.test.ts src/modules/aerial-sanctuary/data/muros-nave.test.ts src/modules/aerial-sanctuary/data/inventario.test.ts`; en vivo `npx vite --port 5241`.
- **Procesos:** ninguno corriendo.
- **Ojo:** la textura de cada mural se pinta en un lienzo al arrancar (1024 px los grandes, 512 los chicos); el
  relieve sale del color de cada zona (`ALTO` en `s3-murales-lienzo.ts`), no de datos aparte.


## Relevo 2026-12-11 07:40 — cierre de T56–T62

- **Hecho y fusionado:** T56 (#116), T57 (#118), T58–T59 (#121), T60–T61 (#119), T62 (#120). Los relevos de esas ramas,
  arriba, quedan como historia; sus «pendiente» de unirse entre sí ya están hechos: `ESCENA_PISOS` sale de
  `nivelEscena()` (2 → «nave», 3 → «nubes»).
- **Queda (para la próxima lista de Berón):** las comprobaciones de la nave en el inventario del 3 pasan a un documento
  del 2; la abeja no tiene sitio en el 3; los vuelos rozan la nube de un piso; las burbujas del sistema solar no tienen
  suelo y aún se dibujan como cristal (pueden usar `pielBurbuja`); PX-49/PX-51 sin correr con todo junto.
- **Procesos:** ninguno.

## Relevo 2026-12-11 08:00 — T65: el 2 bajo el fondo marino; la abeja en su nube del 3

- **Rama / worktree:** `s2-fondo-autosustento` (PR #126 hacia `integracion`).
- **Pedido de Berón:** D64 (la abeja nace en una nube del 3) y D65 (el 2 bajo el fondo marino, autosustentable);
  [design/santuario2.md](design/santuario2.md) § «Fondo marino y autosustento».
- **Hecho:** la Planta de autosustento con 11 instalaciones con fuente y reto; la esclusa y la roca alrededor del pozo;
  `NUBE_ABEJA` con su celda, su reposo y su sueño en el flanco; la abeja fuera del 2.
- **Pendiente:**
  1. Llevar en vivo el balance de la planta (O2, agua, kWh) a un panel.
  2. Dormitorios y comedor para los 12 residentes.
  3. El interior de la esclusa: entrar al pozo y subir al submarino.
  4. La cinemática del nacimiento de la abeja (T66) no se ha revisado en vivo con la celda en la nube.
- **Cómo seguir:** `npx vitest run src/modules/aerial-sanctuary`, y `npx vite --port <p>` con nivel 2 (lugar
  «autosustento:planta») y nivel 3 (lugar «ciencias:cima»).
- **Procesos:** ninguno.
- **Ojo:** el cielo pintado de la nave (r+1.1) tapa todo lo que hay más allá de la pared, así que lo que se vea del pozo
  tiene que quedar a ras de la roca o dentro de la esfera.
## Relevo 2026-12-11 — T63 cerdo-s1 (D66–D67)

- **Hecho:** el pulpo fuera del santuario 1 (código intacto y desenganchado: `domain/pulpo*.ts`, `data/pulpo-lecciones.ts`,
  `adapters/three/s1-pulpo*.ts`, la cinemática `pulpo-nace`); en su lugar el cerdo gigante y 8 gallinas en el robledal de
  la isla de tierra ([cerdo-gigante.md](design/cerdo-gigante.md)). El globo de agua queda solo para la anaconda.
- **Para T64 (`maestros-s2`):** `s1-models.ts` ya no exporta `PULPO` ni crea el huevo; `HuevoPulpo` y `PulpoVivos` se
  pueden montar en la escena del 2 tal cual (piden un globo: `GLOBE` de `data/globo.ts`). El ajuste `pulpoMinutes` y los
  campos `pulpoK`/`pulpos` de la partida del 1 siguen (se ignoran en el 1).
- **Queda:** cerdos y gallinas no son sólidos ni se apartan entre sí; los animales de la tundra merodean por el robledal.
- **Procesos:** ninguno.

## Relevo 2026-12-11 — T68 sistema-solar-estatuas (D77–D79, PR #131)

- **Rama / worktree:** `sistema-solar-estatuas` (PR #131 hacia `integracion`).
- **Pedido de Berón:** D77–D79 en `docs/plan-2026-12-11.md`; detalle en [design/montana-hueca.md](design/montana-hueca.md) «El sistema solar en el centro…».
- **Hecho:** agujero negro al polo de abajo; Sol de 340 m quieto en el centro y planetas hasta 985 m; murales como estatuas por terrazas (`data/estatuas.ts`, probado contra las llamadas del pintor) con mirador; pisos y planta dentro del Sol, el especial arriba al norte; relieve de T58 retirado.
- **Pendiente:** las terrazas del Sol no se pisan (al salir del suelo de una burbuja se cae al aire del Sol, sin suelo hasta su terraza); el Sol no gira (sus pisos irían con él); los planetas no llevan pisos porque orbitan; PX-49/PX-51 sin correr con la escala nueva; los rótulos de los planetas lejanos se leen poco desde lejos.
- **Cómo seguir:** `npx vitest run src/modules/aerial-sanctuary/data src/adapters/three/s3-estatuas.test.ts src/adapters/three/s3-murales-lienzo.test.ts`; en vivo, `codeshipS3.mirador("sol")` (o el id de un planeta) lleva al mirador.
- **Procesos:** ninguno corriendo (vite 5262 parado).
- **Ojo:** `SOL_PARA_PISOS` copia las terrazas del Sol para evitar un ciclo de importación; una prueba de `pisos-esfera.test.ts` comprueba que coinciden. Ejes del Sol: mundo = (C.x − x, y, C.z − z).
## Relevo 2026-12-11 — T67 `s3-cima-nubes` (PR #129)

- Hecho: D73–D76 (nubes alrededor de la cumbre, edificios-árbol desmontados, estructuras en nubes colosales, pista en
  nube en rodillo, isla con aspecto de Galápagos, mar de agua).
- Queda: la flora y la fauna de la Isla de las alturas siguen siendo del Karakórum (pinos, íbices…): pasarlas a
  Galápagos (tortugas, iguanas, Scalesia, Opuntia) es otra tarea con `species-sheet`. La cima de la nube en rodillo
  es un rectángulo plano (de cerca, una losa blanca larga). `abeja-miembro.test.ts` falla en `integracion` desde T69
  (opciones de Rastrear 14 ≠ 10): no es de T67.

## Relevo 2026-12-11 — T72 `s2-maestros-fauna` (D86, D87)

- **Rama / worktree:** `s2-maestros-fauna` (PR hacia `integracion`, ver la fila T72 del plan).
- **Pedido de Berón:** D86 y D87 en [plan-2026-12-11.md](plan-2026-12-11.md): maestros del 2 hasta ~14–17, fauna
  abisal con cadena alimenticia real y animales por persona, todo al doble.
- **Hecho:** 15 maestros (11 nuevos) con morfología, forma humana y opción de hechizo; 10 especies abisales con el
  `Ecosystem` compartido (fuentes hidrotermales y nieve marina → filtradores y detritívoros → cazadores), 36 animales
  (12 × 3), ×200 con tope de 60 m. Visto en vivo: cazas del isópodo, el rape, la Atolla y el pez víbora.
- **Pendiente:** ajuste «Animales por persona» propio del 2 y censo a la vista; `Defensas` de las madres y celo con
  su época; el tope de 60 m iguala tiburón duende y pez víbora a la vista; los maestros duermen en los rellanos a
  talla gigante humana (hasta ~57 m), revisar si caben bien.
- **Cómo seguir:** `npx vitest run src/modules/aerial-sanctuary src/modules/fauna src/modules/magia`; en vivo
  `npx vite --port 5272`, elegir «marino» y mirar `window.codeshipS3.faunaAbisal.poses()`.
- **Procesos:** ninguno corriendo.
- **Ojo:** el primer arranque de vite puede dar 504 «Outdated Optimize Dep» al cargar `aerial-sanctuary.ts`; se
  arregla reiniciando vite. La prueba de `conductas.test.ts` que recorre todas las acciones necesita 30 s.

## Relevo 2026-12-11 — T75 `s2-maestros-tema` (D94, D86, D87)

- **Hecho:** temática de los maestros del 2, «la vida que vence a la muerte» (rehacerse, no envejecer, resistir, vivir
  siglos, el linaje que no muere): 14 maestros; entran la medusa inmortal, la estrella de mar que se divide, la esponja
  de vidrio, la almeja de Islandia, el tiburón de Groenlandia y Lamellibrachia; siete retirados con su motivo
  (`RETIRADOS_S2`, maestros-s2.md §Retirados). Fauna abisal ×2 real con tope de 20 m, K del ajuste «Animales por
  persona» (5: 60 animales), en los oasis de las fuentes (`OASIS_M`); `reglas-s2.test.ts` activo. Los maestros fijos
  (esponja, gusano de tubo) no nadan en su tiempo libre (`MaestroDef.fijo`).
- **Pendiente:** el censo de la fauna del 2 a la vista (como el tablón del 3); `Defensas` de las madres y celo al
  `Ecosystem` del 2; los maestros duermen a talla gigante en los rellanos (hasta ~57 m): revisar si caben o si duermen
  a talla humana; mucha fauna pasa el rato huyendo («huye de…»): con el oasis se ven todos, quizá el miedo deba bajar.
- **Cómo seguir:** `npx vitest run src/modules/aerial-sanctuary src/modules/fauna src/modules/magia`; en vivo, elegir
  «marino» y `window.codeshipS3.faunaAbisal.last` / `window.codeshipS3.biome.maestros.last`; la galería
  `?morfologia=turritopsis` (y `&humano`).
- **Procesos:** ninguno corriendo.

## Relevo 2026-12-11 — T80 `pendientes-2-3` (D103)

- **Hecho:** el 2: censo de la fauna abisal en el tablón de la nave (`censoS2`, `abisalHtml`), celo con su época
  (`CELO_S2`), sexo, madres y `DEFENSAS_S2` en su `Ecosystem`, menos miedo (sentidos 6 m + 4 cuerpos: huyen el 2 % en vez
  del 62 %), tallas reales ×2 probadas; consola de la planta con el balance de cada hora (`balanceEnHora`,
  `s2-consola-planta.ts`); el submarino entra en la esclusa y sube por el pozo al moon pool (`viajeEsclusa`, `s2-fondo.ts`,
  el cielo pintado abierto en el pozo). El 3: cima del rodillo con forma de nube (`contornoNube`), vuelos que rodean el
  cuerpo de la nube de cada piso (`cuerposDeNube`). El 1: el cerdo gigante que nada es sólido (`fueraDelCerdo`).
- **Pendiente:** (1) la isla del 3 a Galápagos (flora, fauna, morfologías, conductas, clima, mesa de campo): planeada en
  [bioma-s3.md](design/bioma-s3.md), sin hacer; es una tarea del tamaño de T19b. (2) La cámara del viaje del submarino
  mira desde abajo por el pozo: se ve bien la ruta, pero la casa de la esclusa solo desde abajo (no se baja del submarino
  allí). (3) Los cerdos en forma humana y las gallinas no son sólidos (las gallinas se van con T77).
- **Cómo seguir:** `npx vitest run src/modules/aerial-sanctuary/application/fauna-abisal.test.ts src/modules/aerial-sanctuary/data/reglas-s2.test.ts src/modules/aerial-sanctuary/domain/autosustento-s2.test.ts src/modules/aerial-sanctuary/data/fondo-marino.test.ts src/modules/aerial-sanctuary/data/pisos-nube.test.ts src/modules/nubes src/modules/sanctuary-one/domain/cerdo-miembro.test.ts`;
  en vivo (nivel 2) `codeshipS3.placeAt("autosustento:consola:junto")` y `placeAt("m:s2-submarino")` + «Subir al submarino».
- **Procesos:** ninguno (vite 5285 parado).
## Relevo 2026-12-11 — T79 vuelo-alas (D101, PR #141)

- **Rama / worktree:** `vuelo-alas` en `../codeship-vuelo-alas`, PR #141 hacia `integracion`, sin fusionar.
- **Hecho:** `fauna/data/morfologia/gesto-forma.ts` (`vueloDe`, `gestoDeForma`, `morfologiaDeForma`, `seMueve`,
  `pasoVisibleHz`, `poseDeForma`): con «Volar» en el aire y bajo el agua (y cayendo) las aladas vuelan con sus alas y
  las sin alas reman; el paso andando va al ritmo de lo que avanza, con histéresis. `gestos.ts`: patas recogidas al
  volar (insectos), adultos que reman al nadar, `ritmoVisible` logarítmico. `free-walk.ts`: `STRIDE_MAX_HZ` y
  `feel(sprinting, ojos)`. Causa de los saltos con las marchas: la zancada (piernas y vaivén de la cámara) a 7–20
  ciclos/s a x3–x9, a 30–60 fps salía al azar; el paso de la forma no seguía la velocidad y saltaba a «calma» al chocar.
- **Cambios mínimos fuera de lo mío:** `grimorio-jugadora.ts` (`volando?()`, `cae?()` en el entorno, `gestoForma`, la
  llamada a `FormaFigura.update`), `aerial-sanctuary.ts` y `sanctuary-one.ts` (`volando`, `cae`, `feel(…, ojo)`, gancho
  `codeshipS3.grimorio.gestoForma`).
- **Pendiente:** con forma de insecto los choques siguen siendo los de su cuerpo humano (sus alas atraviesan paredes);
  en el 1 no se miró en vivo (el código es el mismo).
- **Procesos:** ninguno (vite 5284 parado).
## Relevo 2026-12-11 — T81 `s3-galapagos` (D103, PR #145)

- **Rama / worktree:** `s3-galapagos` en `../codeship-s3-galapagos`, PR #145 hacia `integracion`, sin fusionar.
- **Hecho:** `bioma-real.ts` con las especies de Santa Cruz (9 animales, 9 plantas, 3 bancos, carroña) y el clima de
  Puerto Ayora; las del Karakórum en `bioma-karakorum.ts` (solo pruebas). Morfología `santuario3-galapagos.ts`
  (tortuga con caparazón, `lagarto()`, aves) y `conductas-s3-galapagos.ts`; rutinas, rasgos, cortejos, rivalidades y
  etogramas; zonas y cinturones con nombres de Galápagos; plantas dibujadas por zona. `formas.ts`: las retiradas fuera
  con su porqué (`RETIRADAS_S3`). Visto en vivo (iPhone 13): tortugas en los pastos, iguanas terrestres en la zona árida,
  piqueros en la caleta, fragatas y gavilanes volando; las fragatas y gavilanes jóvenes decían «planea» posados (arreglado).
- **Pendiente:** (1) la mesa de campo (`bioma-retos.ts`) sigue con los métodos de los insectos de la nave: los de
  Galápagos (marcar tortugas, contar iguanas) son otra tarea. (2) Los animales pequeños (lagartija, pinzón) se ven poco
  de lejos. (3) El clima son valores redondeados de Puerto Ayora (licencia): afinar con la serie de la CDF.
- **Cómo seguir:** `npx vitest run src/modules/aerial-sanctuary src/modules/fauna src/modules/magia`; en vivo,
  `codeshipS3.placeAt("bioma:estacion:censo")` y `codeshipS3.biome.real.poses()`.
- **Procesos:** ninguno (vite 5286 parado).
## Relevo 2026-12-11 — T83 `s2-sistema-solar` (D108)

- **Rama / worktree:** `s2-sistema-solar` en `../codeship-s2-sistema-solar`, PR #149 hacia `integracion`, sin fusionar.
- **Hecho:** el Sol del 2 a 85 m (¼), los planetas al triple; los rocosos giran en la eclíptica (131–483 m) y los cuatro
  gigantes, quietos fuera de ella (`QUIETOS`), llegan hasta ~980 m del centro. Los 21 pisos repartidos (`ESFERAS_CON_PISOS`,
  `ESFERAS_PISO`): Saturno 4 (especial, cima, Ciencias), Júpiter 8, Urano 4, Neptuno 4, Sol 1 (la planta). Terrazas de
  cristal de las esferas con pisos se pisan y volando se atraviesan (`Floor.pasable`, `vuelo-libre.ts`).
- **Cambios mínimos fuera de lo mío:** `walk.ts` (`Floor.pasable`), `vuelo-libre.ts`, `layout.ts` (`floor(…, pasable)`),
  `montana.ts` (suelos de todas las esferas, `SPECIAL_FLOOR.y`), `application/sitio-aula.ts` (la vía a la litera empieza
  en la celda abierta si el rellano no ve la siguiente esquina), pruebas de `agua-nave`, `fixtures`, `inventario`.
- **Pendiente:** los gigantes no giran ni orbitan (guardan pisos); moverlos pediría un andar que se mueva con ellos.
- **Cómo seguir:** `npx vitest run src/modules/aerial-sanctuary/data/centro-galactico.test.ts src/modules/aerial-sanctuary/data/pisos-esfera.test.ts src/modules/aerial-sanctuary/data/montana.test.ts src/modules/aerial-sanctuary/domain/vuelo-libre.test.ts`;
  en vivo (nivel 2) `codeshipS3.mirador("jupiter")`, `codeshipS3.placeAt("servicios:piso-2:rellano")`.
- **Procesos:** ninguno (vite 5202 parado).

## Relevo 2026-12-11 — T85 `formas-humanas` (D109, PR #148)

- **Hecho:** `humanoEnForma(especie, persona)` (`fauna/data/morfologia/humano-en-forma.ts`): cualquier forma con la cabeza,
  la cara, el pelo, la piel, la ropa y las manos de cinco dedos de la persona sobre el esqueleto de la especie. Doménica en
  todas; las entrenadoras del 3 vuelan sus viajes en su forma propia alada (`formaPropia`, `FORMAS_ALADAS`, `s3-trainers.ts`).
  Galería `?morfologia=<id>&persona=<nombre>`.
- **Pendiente:** (1) las formas de las entrenadoras no se inclinan al subir o bajar, y se ven ~100 llamadas por forma (por eso
  solo hay 5 a la vez, a menos de 70 m). (2) En el pulpo y las medusas, la cabeza humana sustituye la cabeza o la campana:
  se lee rara. (3) La clase de elementales (`s3-clase.ts`) sigue con las personas en su figura de siempre.
- **Procesos:** ninguno (vite 5204 parado).

## Relevo 2026-12-15 — T131 `esferas-giro` (D8)

- **Rama / worktree:** `esferas-giro` en `../codeship-esferas-giro`, PR #207 hacia `integracion`, sin fusionar.
- **Hecho:** el sistema solar del 2 gira (`MOVIMIENTO.vueltaHoras` 6). `domain/marco-giro.ts` (`aMarco`, `deMarco`,
  `aBordo`, `alCruzar`, el rumbo arrastrado); en `aerial-sanctuary.ts`: `enMarco`, dos mundos de andar (`WORLD_MARCO`,
  `WORLD_MUNDO`), `cruzarMarco` en `frameFree`/`frameRoute`, `alCuerpo` para los puntos del grafo y las máquinas, grupos
  `sistema` / `sistema-escena` / `cuerpo` girados cada fotograma y la cámara pasada a la nave a bordo (`camaraAlMundo`,
  restaurada antes de moverla). Gancho `codeshipS3.giro`.
- **Cambios mínimos fuera de lo mío:** `s3-biome.ts` (`update(…, ojo)`), `s2-consola-planta.ts` (`at` público),
  `sim-tank.ts` y `s3-simulators.ts` (aceptan un `Object3D`), `ronda-kraken.ts`, `criadero-limulo.ts`, `s2-emblema.ts`
  (comprueban con las esferas quietas: `libreDelSistemaSolar(…, 0)`).
- **Pendiente:** replanear la ronda del kraken, el camino del cangrejo y el criadero por los huecos entre órbitas (hoy un
  planeta puede cruzar la ronda); el giro vuelve a 0 al cargar una partida (no se guarda `centro.t`).
- **Cómo seguir:** `npx vitest run src/modules/aerial-sanctuary/domain/marco-giro.test.ts src/modules/aerial-sanctuary/data/centro-galactico.test.ts`;
  en vivo (nivel 2) `codeshipS3.centro.ritmo = 300`, `codeshipS3.placeAt("servicios:piso-3:rellano")`, `codeshipS3.giro`.
- **Procesos:** ninguno (vite 5204 parado).
