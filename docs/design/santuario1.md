# Santuario 1: el santuario de hielo de Cold Sanctuary (rama `santuario1`)

Pedido de Berón (2026-11-18): migrar el santuario 1 de Cold Sanctuary a Codeship. Primero el entorno 3D (edificios,
pisos, áreas, animales, personas, utensilios), con los modelos **categorizados para poder hacer cambios a gran escala**;
después las misiones de jornada ([misiones-y-jornada.md](misiones-y-jornada.md) §3). Berón: «que se terminen todas las
tareas y luego lo veo en conjunto y envío una larga lista de arreglos… que involucren a todos los pisos, o los muebles de
todos los pisos o a todos los humanos».

> **2026-12-26: el glaciar se retiró** (Berón: «borra los polos antiguos»). Su vida (iniciación, jornada, retos, duelos,
> partida) está en el polo del dragón ([polo.md](polo.md) «La vida del santuario»), con los mismos edificios-árbol y los
> mismos datos (`src/modules/sanctuary-one/`). Lo que aquí se dice de su hielo, su laguna, el cerdo y los maestros de
> granja es historia: la última versión con su página, `src/sanctuary-one.ts`, es el commit `aa9a4d4b`.

Se entraba desde la pantalla de inicio: nivel 1, «Santuario Terrestre» (`src/sanctuary-one.ts`).

**Su segunda área (K7, B6; nuestro, propuesto a Berón; sustituye a la tundra de K5):** la sabana del Serengeti, con el
deinoterio de guardián y el pangolín terrestre de emblema: [santuario1-sabana.md](santuario1-sabana.md).

**Sin la isla (K6, 2026-12-15):** donde estaba la isla de tierra, la lengua de un glaciar del mar de Ross y su hielo
fijo: [El área polar (K6)](#el-área-polar-k6). Lo que abajo diga de la isla de tierra, su tundra o sus abedules ya no
vale.

## Qué es en Cold Sanctuary

El «Mesocosmos» de `Assets/Editor/SampleSceneBuilder*.cs`: banquisa de casquetes (lóbulos circulares) y una isla de
tierra, una laguna central con fauna marina, y **edificios-árbol** (`HelixTower`): un tronco de agua de 20 m por el que
se nada, con los pisos en molinete alrededor (un nivel cada 22 m, dos pisos por nivel, primer piso a 64 m), puntas al
final de ramas de agua y, en algunos pisos, un **anillo en U** 8 m por encima (Levels.cs `RingDeck`). Su magia se
conserva (reglas.md §1.2).

## Pedidos de Berón (casi literales, con su estado)

Para que ningún resumen se coma un pedido: cada punto se copia de sus mensajes y se marca al cerrarlo.

**2026-11-18 (primer mensaje):** recrear el entorno 3D (edificios, pisos, animales, áreas, personas, utensilios, todos
los modelos), categorizado para cambios a gran escala; misiones de cocinar, yoga, ejercicio, alimentar animales,
programar mentes de animales, trabajar en el campo, curar personas y animales, cuidar plantas de los edificios,
limpieza…; jornada de Cold Sanctuary (tareas distintas por persona y día); **modal de misiones de jornada** que reutiliza
la de navegación y bloquea/desbloquea por hora/día, en horas libres todas; recompensas: no pasar hambre, compañía, fuerza,
salud.

**2026-11-19 (revisión):**

| # | Pedido | Estado |
| --- | --- | --- |
| 1 | Al acercarse a una máquina, botón para su reto **fuera del menú general, debajo de su botón, naranja** (alerta de que se puede interactuar); igual en las naves, donde hoy va dentro del menú | Hecho: `RootMenu.interact()` (botón `.rm-act` bajo el engranaje); las naves lo usan también (MachinePanel) |
| 2 | Retos de código en máquinas, plantas y demás (los que pidió el primer día) | Hecho: `application/challenges.ts` `retosFor` + `data/retos.ts` (procedimientos reales con fuente; la «mente» de los animales es ficción) |
| 3 | Botón de **Misiones** (modal de jornada) | Hecho: ventana Misiones (`data/misiones.ts`, `domain/workday-missions.ts`): bloqueo por hora y día, libres a partir de las 16:00, recompensas comida/compañía/fuerza/salud |
| 4 | Rehacer los botones de zoom; mandos como los de una **Nintendo Switch**, con transparencia; botones de **correr**, **saltar** y **trepar** | Hecho: `ui/action-pad.ts` con todos los botones de la Switch (2.ª lista: cruceta, L/ZL, −, captura a la izquierda; A/B/X/Y, R/ZR, +, inicio a la derecha); asignados X trepar, A saltar, B correr, cruceta ↑/↓ zoom; los libres, atenuados |
| 5 | Mapa de Áreas en su modo más visible (en el santuario 1, quizá vertical); o un modelo simple como la pantalla de inicio: **cada área una esfera** en su posición | Hecho: Áreas como esferas en su posición (vista inclinada en el S1) |
| 6 | Ajustes de Áreas: **santuario / casquete / edificio** y debajo sus opciones (como las alfombras mágicas); solo se ven sus áreas | Hecho (2.ª lista): como la lista de vehículos de Codeship: Automático (donde está ella), todo el santuario, cada edificio por su nombre (Servicios, Entrenamiento…) y cada casquete; el mapa dibuja el edificio elegido (tronco, pisos y anillos) |
| 7 | **Filtros de categoría** en la lista de Áreas (y lo mismo en Codeship, donde también faltan) | Hecho: chips de categoría (también en Codeship: AreaNode.category) |
| 8 | Las **puertas** de los edificios-árbol no se ven: marco | Hecho: marco ámbar en cada puerta (suelo, pisos y anillos) |
| 9 | **Mascarillas de oxígeno** | Hecho: perchero fuera y estación dentro del agua en cada puerta; las personas se la ponen al nadar |
| 10 | **Alfombras voladoras** y **árboles de la isla** | Hecho: alfombras voladoras con plataformas por piso (`CARPET` en jornada.ts) y abedules de bloques en la isla |
| 11 | Personas que parecen **volar todas juntas**; ninguna se ve haciendo sus tareas de jornada | Hecho: salen escalonados (hasta 60 s) cada uno en su alfombra; en su puesto hacen los pasos del reto de esa máquina (los gestos de `step-show.ts`) |
| 12 | Animales: mejores modelos, **cuerpos de cubos con articulaciones** de Cold Sanctuary (revisar si encaja con three.js o hay algo mejor) | Hecho: `domain/animal-body.ts` + `adapters/three/animal-bodies.ts` (un InstancedMesh por parte, articulaciones por anatomía real) |
| 13 | Restaurante y todas las áreas con **realismo**: lista de equipos, utensilios, ingredientes, maquinaria (pan, harina, queso, kéfir…), investigada con fuentes | Restaurante hecho (`models/cocina-equipo.ts`: equipo real por oficio, utensilios, ingredientes y mesas puestas); el resto de áreas, piso a piso |
| 14 | Usar Unity en su PC para revisar la jerarquía de cada área (preguntado) | Exportado: rama `codeship-export` de Cold-Sanctuary (61 470 objetos con posición, tamaño, malla, color y componentes); se usa piso a piso junto con el código y la investigación |

### Segunda lista (2026-11-19)

| # | Pedido | Estado |
| --- | --- | --- |
| 15 | Animaciones: las personas haciendo sus tareas | Hecho: cada puesto (`Place.work`) reproduce los pasos de su reto |
| 16 | Los retos deben **enfocar** para ver la animación | Hecho: `StepShow` en el S1: ella frente a la máquina, cámara por su hombro en la franja libre de la hoja, cada paso resuelto actuado |
| 17 | Mandos: 4 botones a cada lado; primero todos los de la Switch y luego se asignan | Hecho (ver #4) |
| 18 | Cada humano con su forma y cara, como en Cold Sanctuary (sus fotos) | Hecho: `data/looks.ts` (de CubeHair.cs y diseno-personajes.md, descritos de sus fotos; las fotos no están en el repositorio) + `CubeFigure.dress()` |
| 19 | Icono propio para el reto; **lista de iconos** con dónde se usa cada uno | Hecho: `ui/icon-catalog.ts` (la prueba lo compara con el código: un icono con `usedIn: []` está libre) |
| 20 | Filtros de Áreas como Codeship y por edificio con sus nombres | Hecho (ver #6) |
| 21 | Correr y saltar muy notorios, a máximo esfuerzo | Hecho: `domain/effort.ts` (sprint 6,5 m/s; salto de 50 cm con agacharse, impulso, recoger, bajar y amortiguar), `CubeFigure.run/jump`; en 3.ª persona ella gira hacia donde corre; en 1.ª la cabeza se mueve con la zancada y la vista se abre |
| 22 | Los botones de configuración general, al mando | Hecho: + Misiones, − Áreas, captura Vista (1.ª/3.ª), inicio los ajustes generales (con «Pantalla de inicio», ver #26); el botón naranja sigue arriba. Desde el 2026-11-19 son los mismos en el santuario 3 y en las naves (`ui/game-pad.ts`) |
| 23 | Cada máquina con su animación; lista de animaciones por categoría, con los retos y pasos que las lanzan | Hecho: `data/animaciones.ts` (movimientos, gestos, máquina → movimiento, procedimiento → animación de cada paso) y `application/animations.ts` (`stepAnimation`, `animationTable`, con prueba contra todos los retos); `step-show.ts` `motion()` dibuja cada uno |
| 24 | Troncos de agua conectados al mar; animales marinos y submarino suben; entrar a un piso desde cualquier punto; pisos sin barandilla | Hecho: los troncos bajan a −12 m y son agua abierta (`Water.open`: ningún suelo dentro); se sale a un piso desde 2,4 m por encima; focas y pingüinos suben y bajan por cada tronco; sin barandillas, caída por el borde (`dropTo`) |
| 25 | Nado y vista bajo el agua | Hecho: `CubeFigure.swim`, máscara, niebla azul bajo el agua (no blanca) |
| 26 | El botón de menú no abre el menú árbol antiguo | Hecho: inicio abre los ajustes generales, con una fila para volver a la pantalla de inicio |
| 27 | Parqueaderos de alfombras en la copa y el pie de cada árbol-edificio | Hecho: `parqueadero-alfombras` (ficción) en ambos sitios. Desde la séptima lista, una `estacion-alfombras` como la de los pisos (#56); el `parqueadero-alfombras`, sin uso, salió del catálogo el 2026-12-16 |
| 28 | Ciclos de vida reales, a escala | Hecho: `data/ciclos-de-vida.ts` (etapas y gestación de Cold Sanctuary donde tiene la especie; el resto, AnAge y ADW) y `domain/life-cycle.ts`: cada familia tiene crías, jóvenes y adultos a su tamaño por la curva de crecimiento, con su nombre («Foca, cría de 1 mes»). Los adultos ya estaban a tamaño real con fuente. En vivo (`application/wildlife.ts`): crecen cada día del juego por la curva real, mueren de viejos y su sitio espera a la próxima época de partos de su especie (calendario real: el día 0 del juego es la fecha de hoy), donde nace una cría junto a su madre |
| 30 | Animales inteligentes con lógica de Cold Sanctuary | Hecho, en el módulo compartido [fauna](fauna.md): etograma (`data/etograma.ts`), deseos (hambre, cansancio, miedo), cadena alimenticia por stats (`data/rasgos.ts`, con fuente: velocidades, masas, éxito de caza): los lobos en manada cazan bueyes almizcleros, renos y liebres; el oso, focas y morsas jóvenes; las orcas, focas y pingüinos en el agua; el zorro, lebratos. Las presas huyen y la cazada deja su sitio hasta la próxima época de partos. Los tímidos (liebres) huyen de Doménica. El nombre dice qué hace cada uno. En su época real entran en celo, buscan pareja y cortejan como su especie («el macho trina bajo el hielo y la ronda en el agua», con fuente en `data/etograma.ts` CORTEJOS); solo nace una cría donde una hembra se apareó; dos machos junto a una hembra se la disputan como su especie (`RIVALIDADES`) y el perdedor se va. Pendiente: cuidar a otros |
| 31 | El submarino sube por los troncos | Hecho: el submarino de obra sale de su bahía por la puerta del tronco, baja hasta la raíz y va bajo el hielo a la laguna, a 1,5 m/s; espera y vuelve (`layout.ts submarineDive`, `motion.ts shuttle`) |
| 29 | Todos los humanos de Cold Sanctuary | Hecho: faltaban Kushal, la Magnate (Nevaeh), Sadhguru y Neo; ya son 33 |

### Tercera lista (2026-11-20)

| # | Pedido | Estado |
| --- | --- | --- |
| 32 | En el gimnasio las animaciones **no encajaban con las máquinas**; revisarlas en vivo | Hecho: cada máquina tiene su estación (`data/estaciones.ts`: el punto bajo su pelvis, hacia dónde mira y a qué altura: asiento, cinta, banco, barra); sube por su lado y hace el ejercicio sobre ella (`StepFrame.mount`). Poses corregidas (curl femoral boca abajo, gemelos sentada, press inclinado, fondos, dominadas, remo australiano, hiperextensiones…) y un reto propio por aparato. Revisadas en vivo las ~45 máquinas de gimnasio, cardio, calistenia, crossfit, dojo y ballet |
| 33 | Música: **pasillos muy estrechos** y una sala casi vacía con tres cubos; recrearla de cero, salas a lujo de detalle, **cada una su piso** | Hecho: auditorio, sala de ensayo, estudio de grabación, cabinas de práctica y sala de orquesta, cada una su piso con su equipo real (`models/musica-aulas.ts`, `floors/musica-aulas.ts`), pasillo central y su reto |
| 34 | Si los pisos son pequeños, **más de una rama por lado** del árbol | Hecho: `layout.ts packFloors`: los pisos más pequeños que la cara del tronco van de dos en dos por lado, a media altura de piso uno del otro (a escala 1,5 no caben dos lado a lado) |
| 35 | Lo mismo para las **aulas**: cada aula para una materia | Hecho: matemáticas, lengua, ciencias, historia, idiomas, arte y sala de estudio, cada una su piso, su equipo y su reto; Nevaeh enseña historia y Neo matemáticas |
| 36 | El botón de reto debe **migrar a los mandos de la Switch** | Hecho: el botón Y del mando (`ui/game-pad.ts`, compartido con el santuario 3 y las naves) se pone naranja y dice «Reto» debajo, como los demás botones, al acercarse; el botón naranja de arriba se oculta cuando hay mando (tecla E) |

### Cuarta lista (2026-11-20)

| # | Pedido | Estado |
| --- | --- | --- |
| 37 | La cocina del restaurante: **muchos cubos que no se sabe qué son** | Hecho: cada uno de los 8 puestos con su equipo dibujado como el del fabricante (fry-top, fregadero con ducha, horno mixto doble, abatidor, inducción, armario de puerta de cristal con producto, marmitas con tapa abierta, braseadoras, barra de sushi con vitrina de neta), el pase con sus lámparas y la mesa de emplatado (`models/cocina-equipo.ts` STATION) |
| 38 | En el gimnasio, **al terminar un ejercicio atraviesa el suelo y cae** | Hecho: al abrir el reto ella queda en el piso de la máquina (antes guardaba la altura de donde venía, p. ej. tras la ruta o el teletransporte de una misión) y al cerrarlo, si no hay suelo libre, vuelve donde estaba (`sanctuary-one.ts` stageAt/offStage). Probado en vivo |
| 39 | Música: dos pisos por lado **con ramas**, no entradas directas al tronco | Hecho: cada piso pequeño está al final de su rama (tubo de agua de 7 × 7 m que sale del tronco, va junto a la cara y entra por la puerta del piso), dos por lado uno junto al otro a la misma altura (`layout.ts` packFloors, `ROOM_BRANCH`) |
| 40 | El mensaje del botón de reto tapa otros botones | Hecho: solo «Reto» bajo la Y, como los demás |
| 41 | **Puerta**: no se entra desde las esquinas altas, hay que bajar hasta el suelo | Hecho y probado en vivo en las 7 posiciones (centro, esquinas altas y laterales): nadando, su cuerpo tumbado cabe hasta lo alto de la puerta y donde acaba el agua cae al piso (`free-walk.ts`, `walk.ts` SWIM_BODY_M) |
| 42 | **Nado en 1.ª persona**: todo blanco en cierta perspectiva y el agua oculta | Hecho: los ojos quedaban justo a la altura de la superficie (el agua se veía de canto, es decir, nada); ahora van 30 cm por encima, y el mar es mate (un plano brillante a ras se volvía del color del cielo) |
| 43 | ¿Los **casquetes** son realistas? ¿Se han investigado? | Ver §Casquetes |

### Quinta lista (2026-11-20)

| # | Pedido | Estado |
| --- | --- | --- |
| 44 | Los pisos pequeños **muy pegados**; el árbol-edificio con **estructura de árbol, espacioso y fácil de navegar**: un piso por lado, 2 grandes por nivel y 4 pequeños, que pueden **nacer en las puntas** | Hecho: `layout.ts packFloors` da niveles de 2 pisos grandes (lados opuestos, en molinete) o de 4 pequeños (uno por lado), cada pequeño al final de su rama de agua (tubo de 7 × 7 m), fuera de los cuadrados de los pisos grandes. Hay tres sitios de punta (la punta, más allá del borde y más allá de ambos) que se turnan nivel a nivel, para que ningún piso pequeño quede encima de otro en 66 m. Lo comprueba una prueba (`layout.test.ts`) |
| 45 | **Artes marciales** en pisos pequeños, un aula por arte | Hecho: dojo de karate (tatami de 8 × 8, makiwaras, kamiza), gimnasio de kickboxing (ring, sacos, pera), sala de MMA (octógono y tapiz de grappling) y dojo de judo (tatami de 10 × 10), cada uno su piso (`floors/musica-aulas.ts` DOJOS) |
| 46 | El santuario 1 muestra un **popup en lugar del nombre fijo** | Revisado en vivo: bajo la Y sale fijo «Reto» desde la publicación de las 12:15 UTC; el mensaje flotante ya no existe |

### Sexta lista (2026-11-20)

| # | Pedido | Estado |
| --- | --- | --- |
| 47 | **Alfombras** como en Cold Sanctuary: una estación por piso, que resalte (¿flotando, en ondas?, ¿un objeto espacial encima?), el botón naranja al pisarla abre la navegación con filtros, cada estación con su ajuste de viaje o teletransporte, vuelo automático sin retos | Hecho: `data/alfombras.ts` pone una estación en cada piso y anillo (donde ya esperaban sus alfombras), en cada copa y en cada pie. Encima de las 8 más cercanas, dos alfombras flotan a un palmo con una onda lenta y un orrery de luz gira (`adapters/three/carpet-stations.ts`, intangible; compartido con el santuario 3, con la ventana y el botón en `ui/carpet-stations.ts`). Al pisarla, «Volar» (naranja o Y) abre la **misma ventana de mapa** que Áreas con solo sus destinos: su edificio entero (pisos, copa y pie) y, desde la copa, también las otras copas y pies. No hace falta una ventana por estación: es una sola, que recibe la estación. Su engranaje guarda el ajuste propio de esa estación (`ui/carpet-travel.ts`). El vuelo es automático (desde la séptima lista, `carpetRoute` por carriles, #57) |
| 48 | En los **modelos 3D de las ventanas** fuera el joystick de cámara y los botones de zoom e «Inclinada»; **rehacer** los modelos (salvo Codeship y la pantalla de inicio) para que parezcan una pieza cerrada | Hecho: `map-window.ts` sin joystick ni botones (giro y zoom con los dedos o la rueda). Áreas, Misiones y Alfombras se dibujan como la pantalla de inicio: anillos de base, cada tronco una línea con sus pisos unidos como ramas, casquetes como contornos, sin rejilla ni cajas. La navegación entre islas del santuario 3, igual (contornos y esferas sobre su tallo) |
| 49 | **Nadar por las ramas** es difícil: viajes largos, visión oscura y borrosa, ramas torcidas; aros en la entrada y en los quiebres; 1 torcida por cada 2 rectas, repartidas en vertical | Hecho: agua del árbol clara (niebla clara de 12–150 m en lugar de 0,5–35 m) y con corriente que lleva ×3; aro de luz en la boca de cada rama y en cada quiebre (`aro-rama`, también en las ramas de las puntas de huerto). Las ramas de los pisos pequeños: dos sitios rectos (justo pasado el cuadrado de los pisos grandes, y un piso más allá) y la punta torcida, turnándose por lado y por nivel. Lo comprueba `reglas.test.ts` |
| 50 | ¿Una **estación de alfombras por piso**? | Sí, como en Cold Sanctuary (#47) |
| 51 | **Ballet** real, en pisos pequeños | Hecho: dos estudios, grande de 15 × 12 m con vestuario y pequeño de 12 × 10 m (Sport England, *Studios for Dance*): suelo flotante con vinilo, espejo con barra doble a 0,86 y 1,07 m, barra lateral, barras del centro, piano del acompañante, sonido, resina, fuente y banco. El reto de barra está en cada barra |
| 52 | **Revisar todos los pisos** que deben rehacerse | Hecho con una medida (`reglas.test.ts`): al menos el 60 % de cada piso con equipo a menos de 3 m. No la cumplían 9: la cría y la carne cultivada (su distribución real es de 26 × 20 m: ahora pisos pequeños), el último piso de habitaciones (ahora con la cocina compartida y la sala común), la guardia (mesa de relevo, taquillas, office, descanso), el textil (más máquinas de coser, segunda mesa de corte y telar), el garaje del submarino (grúa, carga de baterías, compresor de aire, repuestos, banco y lavapiezas) y tres laboratorios (más campanas, HPLC y puestos) |
| 53 | ¿Están **documentadas las reglas** y hay **tests** que griten si un piso o árbol nuevo las rompe? | Sí: [reglas.md](reglas.md) §2.7–2.9 y §5.7, y `sanctuary-one/data/reglas.test.ts` (pisos medio vacíos, aros, ramas torcidas, estación de alfombras en cada piso, copa y pie, destinos, pisos de edificios distintos que se cruzan) junto a los de `layout.test.ts` (un piso pequeño por lado, en su punta, ninguno encima de otro; se llega nadando a cada uno). La residencia se movió 5 m: rozaba a Producción |

### Séptima lista (2026-11-20)

| # | Pedido | Estado |
| --- | --- | --- |
| 54 | En la **base del árbol** todavía hay suelo blanco | Hecho: el hielo se recorta alrededor de cada tronco (`cutTrunkHoles`); el agua del tronco baja al mar. Test «bajo el tronco no hay suelo» |
| 55 | **Tronco ×1,5 y ramas ×2**, con la regla del submarino más grande (dinámica) y sitio para personas y animales | Hecho: `data/paso.ts` toma el mayor de los modelos marcados `travels: "agua"` (hoy el submarino de obra) y le suma 2 m por lado y por encima; tronco de 20 → 30 m de ancho, ramas de pisos de 7 → 14 m, ramas de huerto ×2. Test que lo comprueba con cualquier submarino nuevo. Entrenamiento se movió 20 m al oeste y la residencia 5 m: sus ramas rozaban otros edificios |
| 56 | Desde la estación de **un piso no se podía volar**; las de los pisos vuelan dentro del edificio y las de copa y pie entre edificios | Hecho: cada estación de piso vuela a todo su edificio (pisos, copa, pie); la copa, además, a las otras copas y el pie a los otros pies |
| 57 | Los **vuelos verticales atravesaban estructuras**: ¿trayectos sin colisiones, con tests? | Hecho con **carriles** (`data/alfombras.ts`): cada estación tiene una columna de aire libre desde su piso hasta sobre todas las copas, contando los otros edificios. La alfombra sale a su carril, sube o baja a la altura más baja a la que cruza libre (recta o rodeando el tronco), cruza y baja por el carril de destino. Se recalcula solo si cambia un edificio. `reglas.test.ts` vuela todas las rutas y falla si alguna pasa a menos de 2 m de algo. Descartados los túneles de agua (la alfombra no es un submarino) |
| 58 | Estaciones de piso como **apéndices**, nunca tras bloqueos | Hecho: rellano que sale del borde exterior (o de un lado si está lleno de salas, como en las habitaciones o el ballet pequeño); se comprueba andando desde la puerta en una rejilla de 0,5 m. La del pie, en el hielo cerca de la puerta del tronco, donde el cielo está libre (a veces a 40–70 m: encima están los pisos) |
| 59 | **Alfombras y orrery** a la mitad de altura | Hecho: alfombras a 11 cm (antes 22), orrery a 1,7 m (antes 3,4); también en copas y pies. Sobre la estación que ella pisa (a menos de 3 m) el orrery se apaga: le giraba alrededor de la cabeza y tapaba lo que mira (PX-51, 2026-12-09) |
| 60 | El **viaje en alfombra** se veía afectado por la cámara | Hecho: la alfombra lleva su propio rumbo; la cámara mira libre y el movimiento no hace nada mientras vuela |
| 61 | **Esferas de los mapas** más pequeñas; ¿asteroides de decoración? | Hecho: esferas de 2,5–6 px (antes 4–10) en Áreas, Misiones y Alfombras, y más pequeñas en la navegación de islas; un cinturón de asteroides grises alrededor del modelo, que gira con él (`asteroidDecor`) |
| 62 | **Yoga**: un piso daba para dos clases | Hecho: 8 pisos pequeños de 14 × 16 m, uno por clase (Hatha y Ashtanga, sala occidental y tradicional, 1 y 2): 8 esterillas en dos filas, tarima del maestro, altar; la tradicional con durries, lámparas y kund |
| 63 | ¿**Revisión de realismo** de todos los pisos? | Hecha y aplicada: ver la tabla siguiente (yoga y calistenia/parkour/crossfit separados en pisos de una actividad) |

### Octava lista (2026-11-21)

| # | Pedido | Estado |
| --- | --- | --- |
| 64 | Pisos enormes llenos de maquinaria para muchísimas personas que no hay: **guardar los edificios actuales** y **reemplazarlos por otros con pisos más pequeños**, hechos para los miembros actuales (casi nunca coinciden todos en un piso) | Hecho: los de antes quedan en `site.ts` `TOWERS_AMPLIOS` (63 pisos, con sus planos en `floors/`; `buildS1Layout(k, o, TOWERS_AMPLIOS)` los vuelve a construir) y en la rama `edificios-amplios`. `TOWERS` tiene 33 pisos |
| 65 | Pisos repetidos: **un solo piso de yoga, uno de aula, el gimnasio en uno** (antes dos); revisar qué pisos pueden ser más pequeños o fusionarse; quizá **fusionar el hospital** | Hecho (`floors/reducidos.ts`): gimnasio (una máquina de placas de cada tipo, peso libre y cardio juntos), una sala de yoga (Hatha y Ashtanga a sus horas), un aula (cada materia a su hora), una sala de música, un estudio de ballet, dojo (judo y karate) y sala de contacto (kickboxing y MMA), calistenia y parkour en un piso, hospital en uno (urgencias, consultas, paritorios, 2 quirófanos, 3 UCI y 2 aislamientos; 24 camas en su anillo), cría y carne cultivada en uno, química y biología un laboratorio cada una, un huerto vertical; fuera los 3 pisos libres de Ciencias |
| 66 | **Columnas** en el tronco y las ramas para orientarse al nadar, como un armazón | Hecho: `TowerShape.frame` (`layout.ts`): un poste en cada esquina del tronco de la raíz al techo, una viga alrededor bajo las puertas de cada nivel, y en cada rama sus cantos y los cuatro postes de su columna. Se dibuja, no es sólido (no estorba al nadar). Test en `reglas.test.ts` |
| 67 | Los pisos **tienen patas** (parecían de mesa): quitarlas; que los levanten **columnas diagonales apoyadas en el tronco** | Hecho: fuera las patas de los pisos y las puntas; cada piso lleva dos tornapuntas de madera del tronco a su cara de abajo (`TowerShape.braces`, test en `reglas.test.ts`) |
| 68 | **Los pisos solo nacen del tronco**; las ramas, solo para los anillos frutales (deshacer las ramas de los pisos pequeños, la regla de rectas y torcidas y los 4 pisos pequeños por nivel) | Hecho: dos pisos por nivel en lados opuestos, cada uno de su tamaño real pegado a su cara (centrado si es más estrecho), con su puerta en el tronco. Tests: «todos los pisos nacen del tronco», «las ramas solo llevan a las puntas» |
| 69 | Las ramas se agrandaron para el submarino: **volver a hacerlas pequeñas** (el submarino ya no pasa por ellas) | Hecho: `paso.ts` `ORCHARD_BRANCH` vuelve al tubo de 10,6 m de Cold Sanctuary; la regla del submarino queda para el tronco y sus puertas |
| 70 | **Aros de puerta** muy anchos: más delgados; aros y columnas **marrones**, **suelo de los pisos marrón**; ¿una imagen para que parezcan de **madera**? | Hecho: aros de 20 cm (antes 50) sin lámpara, aros de rama de 15 cm sin luz propia; aros, armazón, suelos de los pisos y anillos en madera con una textura de tablas dibujada en un lienzo (sin imagen que descargar, `woodTexture` en `s1-models.ts`), puesta por su tamaño real (tablas de 0,5 m). Los acabados propios de cada sala (caucho, tatami, linóleo) siguen encima |

### Novena lista (2026-11-21): el mapa en anillos

| # | Pedido | Estado |
| --- | --- | --- |
| 71 | Los edificios árbol **no deben salir de los casquetes** ni quitar espacio a los animales: que nazcan de **una base artificial propia** (¿barco, isla artificial, nave?) | Hecho: cada árbol nace de **su base negra en el mar** (`site.ts` `BASE`, `layout.ts` `TowerShape.base`): un casco negro de 3 m con su cubierta a la altura del hielo y **10 m para andar** alrededor del tronco, abierta donde el tronco baja al mar. Elegida la base flotante (un casco, como un barco) sobre la isla artificial: es lo que se ve en el mar y no ocupa tierra. Test en `mapa.test.ts` |
| 72 | La base tiene **la estación de alfombras** que viaja entre edificios | Hecho: el pie de cada árbol está en su base (`alfombras.ts`). Donde la copa tapa toda la base (Servicios, Producción, Campos, Residencia) sale un **muelle** negro de 8–35 m hasta cielo abierto, con la estación al final |
| 73 | Más espacio entre árboles: **en los bordes del mapa**; los casquetes y la isla, en el centro | Hecho: los 6 árboles en un anillo de 470 m de radio, a 470 m unos de otros (`TREE_RING_R`); ningún piso ni punta sobre un casquete (test) |
| 74 | En el centro, **un mar circular grande** para ballenas, delfines, focas, peces… | Hecho: `SEA` de 120 m de radio, sin hielo. Los casquetes se han movido enteros alrededor (`CAP_MOVES`; el Sur y la isla juntos), con sus nidos, colonias y arboledas (`onMovedCap`). Ballenas, orcas, focas, morsas y una manada de delfines (nuevo: delfín mular, NOAA) viven en él |
| 75 | Una **estructura de agua** en el aire a ~80 m, más grande que el mar: ¿esfera sobre un tronco como un **reloj de arena**, o **pirámide invertida**? | Hecho, la pirámide (encaja con el agua de cajas del juego y da más agua arriba, donde es más ancha): un **reloj de arena** de agua de 80 m (30 m de lado abajo y arriba, 12 en su cintura) que sale del mar y, encima, una **pirámide invertida** de 264 m de lado arriba (más que el mar, 240) a 165 m. Se nada en ella como en un tronco. Dentro: la otra familia de ballenas, 8 delfines, y delfines y focas que suben y bajan por el reloj de arena (`site.ts` `AQUARIUM`, `layout.ts` `aquarium`) |

### Décima lista (2026-11-22)

| # | Pedido | Estado |
| --- | --- | --- |
| 76 | **Más columnas de madera, como una rejilla**, ajustable en los ajustes | Hecho: un poste y una viga cada 4 m en las caras del tronco (cortados en cada puerta) y un aro cada 4 m en ramas y columnas (`layout.ts` `FRAME.grid`). Ajuste **«Rejilla de madera»**: cada 4, 8 o 16 m, o solo esquinas y niveles (se aplica al recargar). Tests: la rejilla nunca cruza una puerta |
| 77 | La pirámide **parece tener un borde**: quitarlo | Hecho: sin aristas dibujadas |
| 78 | La base, **6/10 de su espacio y con muchos lados**, casi redonda | Hecho: base redonda de 48 lados y 27 m de radio (62 % de la cubierta cuadrada de antes; 3 m libres en las esquinas del tronco, 10 en el centro de sus caras) |
| 79 | ¿La pirámide en **globo**, como un vientre con un **embrión** de un tercio en el centro; más grande que cualquier edificio y con toda la vida marina? | Hecho: sobre el reloj de arena (ahora redondo), un **globo de agua de 240 m** (arriba a 316 m, más alto que cualquier árbol) con un **embrión** curvado de 80 m en el centro (su cordón hasta la placenta en la pared del globo; late a ~140 por minuto). Se nada en él; el embrión es sólido. Ballenas por encima del embrión, delfines por debajo, delfines y focas suben y bajan por el reloj de arena. Las alfombras vuelan por encima del globo |
| 80 | Nadando, **el cielo se ve oscuro**: más transparente, que deje ver fuera | Hecho: en el agua de los árboles y del globo el fondo sigue siendo el cielo y la niebla es el cielo apenas teñido, hasta 700 m (`walk-look.ts`). El mar sigue turbio |
| 81 | **Día y noche** marcados, noche oscura con **luna y estrellas** | Hecho (`adapters/three/day-night.ts`): el sol sale a las 6 por el este y se pone a las 20 por el oeste; cielo azul de día, rosado al amanecer y atardecer, casi negro de noche; 2500 estrellas y una luna llena con halo; luz de luna azulada. Tests en `day-night.test.ts` |
| 82 | Volver a la regla de **pisos del tamaño de la cocina** (forma más simétrica); más espacio entre máquinas y muebles o unir pisos; **crossfit con calistenia**; **más espacio entre pupitres**; espacios grandes para correr | Hecho: todos los pisos de 40 × 40 m (`floors/kit.ts` `FLOOR_SIZE`); las salas más pequeñas se separan hasta ×1,8 (`spreadTo`) o van dos por piso (`composed`): calistenia, parkour y crossfit; yoga y ballet; dojo y sala de contacto; aula y música. La regla de «medio vacío» mide en proporción a lo que se separaron (`reglas.test.ts`). Entrenamiento queda en 5 pisos |
| 83 | **Mitad de distancia** entre los árboles y los casquetes e islas | Hecho: cada árbol a la mitad de su distancia del 21 (`site.ts` `TREE_RING_R`, de 371 a 435 m del centro); ningún piso ni punta sobre un casquete (test) |
| 84 | Alfombras **al doble de velocidad**, acelerando y frenando **como un coche** | Hecho: 12 m/s de crucero (antes 6); arrancan despacio, aceleran a 2,5 m/s², frenan antes de cada giro brusco y al llegar (`domain/motion.ts` `flightSpeed`, tests) |
| 85 | ¿Está todo fusionado en `integracion`? | Sí: cada lista se fusiona y la web se publica sola en cada fusión |

### Undécima lista (2026-11-22, tarde)

| # | Pedido | Estado |
| --- | --- | --- |
| 86 | **Embrión en azules y verdes** | Hecho: piel verde azulada, cordón verde agua, placenta azul |
| 87 | La base del globo es **6/10 del mar entre casquetes e islas**; el globo **sigue esa forma, pixelado**, abriéndose desde la boquilla, una sola estructura con el mar | Hecho (`data/globo.ts`): celdas de 8 m del mar; la capa del pie es el 60 % del mar, la boquilla se estrecha y el globo se abre capa a capa siguiendo los rayos hasta los casquetes; su piel se dibuja cara a cara |
| 88 | **Bases de los árboles cuadradas**, no redondas | Hecho: la cubierta cuadrada de 10 m |
| 89 | Poder **tirarse desde los pisos y anillos** | Ya se puede: los bordes no tienen barrera y la caída es libre (comprobado en el test de paseo). Si en algún sitio no deja, se mira dónde |
| 90 | **Retos de cocina en las mesas de comer** | Arreglado: la mesa del comedor da «Poner y recoger la mesa» (`retos.ts` `COCINA.mesa`) |
| 91 | **Sala de guardia** realista y **junto a la de asambleas** | Hecho: un piso «Asambleas y guardia»; la guardia como un centro de salvamento marítimo (MRCC): 4 puestos con 3 monitores y silla de 24 h frente al muro de vídeo, el jefe de guardia detrás y los instrumentos al otro lado de la puerta, a 1,2 m o más |
| 92 | La regla de **pisos no vacíos**, ajustada | Hecho: la mitad del piso con algo a menos de 3 m, sin alargar los 3 m por la separación (antes pasaban pisos que se veían vacíos) |
| 93 | **Carne cultivada** realista | Rehecho con GFI 2024: biorreactores de tanque agitado de acero con motor, mirilla, sondas y su armario; cabina de bioseguridad II, microscopio invertido, dewar, perfusión con andamios, centrífuga de suelo, formadora con tolva y cinta |
| 94 | **Pupitres pegados** | Hecho: pupitres uno a uno (`aula-pupitre`); el aula en la plaza a 1,5 veces su separación |
| 95 | **Literas al doble de alto** con **escalera vertical** que se sube con «Trepar» | Hecho: cama de arriba a 3,2 m, escalera con peldaños cada 30 cm (EN 747); «Trepar» al pie de la escalera sube hasta 4,5 m (`domain/climb.ts`, `Floor.ladder`) |
| 96 | **Cubos verdes y marrones** de las habitaciones | Eran las macetas frutales y la mesilla: macetas de barro con borde, copas de varias hojas y fruta; mesilla con patas y cajón; armario con puertas |
| 97 | **Revisión de realismo** con puntaje y fuentes, como **regla de creación**, y tests | Hecho (`data/realismo.ts`, `reglas.md` §1.7): 100 puntos (fuente, forma, color, apoyo); 80 y nada en el aire para lo de los pisos de hoy; las piezas a menos de 15 cm se asientan solas; 80 modelos pendientes de rehacer, en una lista que solo baja |
| 98 | **Pisos por afinidad** (taller, gimnasio, plaza, ciencias vacíos; aula lejos de la música) | Hecho: gimnasio con su zona de combate; «Salas» (yoga, judo, ballet y música, una por cuarto); laboratorios (química y biología); mecánica con el garaje; textil con el huerto; el aula en la plaza. 23 pisos |
| 99 | Bajo el mar, **la luz viene de la superficie** y se oscurece con la profundidad; mirando arriba se ve fuera según la profundidad | Hecho: la profundidad del globo se mide hasta su piel más cercana (`globeDepth`), y bajo el mar hasta la superficie; niebla y fondo del agua según ella |
| 100 | **Control de rendimiento** | Hecho: presupuesto en `data/rendimiento.test.ts` (instancias, piezas, sólidos, aguas, caras del globo, sólidos por paso) y `tools/rendimiento-s1.mjs` (llamadas, triángulos y fps en vistas fijas) |

### Decimotercera lista (2026-11-23): retos por objeto, animación por paso, máquina de simulación y microcosmos

Por fases, cada una con su PR.

| # | Pedido | Estado |
| --- | --- | --- |
| 110 | **Cada objeto con su reto propio** (instrumentos, pesas, esterillas, cocina…) | Fase 1 hecha para la banda (batería, guitarra, bajo, teclado, voz, mesa), el dojo (saco, pera, makiwara, judo, ring, MMA, suelo), el gimnasio (10 máquinas de placas, 8 de cardio, Smith, discos, barras, esterilla, bandas, L-sit) y los puestos de la cocina (`data/retos-objetos.ts`). Quedan el hospital, los laboratorios, los talleres y los campos: `retos-propios.test.ts` cuenta los objetos que aún comparten reto (255) y solo puede bajar |
| 111 | **Cada paso con su animación, y se repite hasta el siguiente** | Hecho: al resolver un paso, ella lo hace (ponerse los guantes, la comba, los asaltos…) y lo sigue haciendo hasta que se resuelve o falla el siguiente; al fallar, descansa. 30 movimientos nuevos (música, combate, esterilla, bandas…) con su pose, y un test que impide que un movimiento caiga en la pose por defecto. Guitarra, bajo, baquetas y guantes en sus manos |
| 112 | **Golpeaba al aire con el saco detrás** | Era la estación del saco, que la ponía de espaldas a él; arreglada y con test (de cara a lo que golpea o toca). Estaciones nuevas en la batería, el teclado, los amplificadores, los micrófonos, la mesa y la pera |
| 113 | **Zoom y mover la cámara en el reto**; **encuadre distinto en vista HUD y panel** | Hecho: un dedo gira la cámara alrededor de ella, pellizcar o la rueda acerca y aleja (`reglas.md` §5.7, nueva excepción); el encuadre mide la franja que deja libre la hoja del reto, sea panel o HUD |
| 114 | **Máquina de simulación** para retos de área (ensayo en equipo, servicio al cliente), con otros personajes en sus papeles y la recompensa para todos | Hecho (fase 2): la pecera de Cold Sanctuary (`VirtualizationTank`: 1,8 m de lado, 2,4 m de agua, puerta de dos hojas que se deslizan y campo magnético, marcado como ficción) en Salas, el restaurante y la asamblea (`data/simulacion.ts`, `models/simulacion.ts`, `adapters/three/sim-tank.ts`). Entrada animada (`domain/sim-entry.ts`): se acerca, toma la máscara de la puerta, se abren las puertas, entra, se cierran, va al centro, flota hasta la mitad y se abre en estrella mientras la cámara gira alrededor. Retos de área: el ensayo de la banda (ella canta; batería, guitarra, bajo y teclado los toman otros) y el servicio del restaurante (ella en el pase; dos cocineros, el emplatado y dos clientes). Cada uno hace su parte en su sitio, y al terminar ganan la recompensa todos, nombrados en el aviso |
| 115 | **Microcosmos de Platón** | Hecho (fase 3, [microcosmos.md](microcosmos.md)): la máquina de la sala de asambleas lleva a la Academia de Platón, Atenas, verano de 360 a. C. (palestra, Museo, exedra, olivar sagrado, acequia de Cimón, el Dromos con sus tumbas, la casa de Platón), con su gente, sus días y el ciclo de vida de los insectos-humanos, y una historia de 8 pasos con 6 retos. Se carga solo al entrar y se libera al salir: el límite es el que está abierto, no cuántos haya |
| 116 | **Sigue con los retos propios** | 2.ª tanda (`data/retos-objetos-2.ts`): 38 objetos del hospital (exploración, transferencias, curas, muestras, controles del analizador, transfusión, nota SOAP, entrevista, telemedicina, RCP, aislamiento, equipo de protección, espera, cinco correctos, parto, pausa quirúrgica, lavado, autoclave, oxígeno, UCI ABCDE, relevo SBAR), el veterinario (perrera, gatos, báscula y dosis, anestesia, aves, vacunas en frío, aislamiento) y la guardia (vídeo, parte, generador, radar, hielo, sismógrafo, mareógrafo, radio, salidas), cada uno con su fuente y su animación por paso. Comparten reto 216 objetos (antes 255): quedan laboratorios, talleres, textil, campos y la cría |
| 117 | **Diálogos con los personajes**, también como retos de código; ¿las animaciones de los retos afectan mucho al rendimiento? | Hecho en la Academia ([microcosmos.md](microcosmos.md)): «Hablar con…» cada persona, ordenando la conversación. Rendimiento: animar una figura cuesta ~2 µs por fotograma (medido); un reto de equipo con seis, ~0,1 ms de 16,7: lo caro es dibujar figuras, no animarlas |

### Decimocuarta lista (2026-11-24): todos los retos, el pulpo, una máquina por piso

| # | Pedido | Estado |
| --- | --- | --- |
| 118 | **Terminar todos los retos** | Hecho: los 216 objetos que quedaban tienen su reto propio con fuente (`data/retos-objetos-3.ts` y `-4.ts`: cocina, suelos, aseos, cría, carne cultivada, asamblea, gimnasio, calistenia, parkour, CrossFit, dojo, yoga, ballet, química, biología, centro de datos, obra, taller, submarino, textil, granja vertical, plantas, cultivos y métodos antiguos, historia, habitaciones). La animación de cada paso sale de su verbo (`animFor`). Ningún objeto comparte ya su primer reto (test). Las crías conservan su programación de la mente y los cultivos su riego, que piden las misiones |
| 119 | **El feto es de un pulpo** | Hecho: en el globo, un pulpo a punto de eclosionar dentro de su huevo transparente, colgado de su pedúnculo (como cuelga la madre sus huevos): manto con cromatóforos, ojos grandes, ocho brazos cortos y el saco vitelino externo; respira con el manto, mueve los brazos y gira despacio en el huevo (Naef 1928; *Octopus vulgaris*, estadios XIX–XX) |
| 120 | **Entrar a todos los microcosmos desde cualquier máquina**; **una máquina en cada piso** | Hecho: cada máquina ofrece todos los microcosmos (`MICROCOSMOS`); cada piso tiene la suya, puesta donde más sitio libre hay y con espacio ante su puerta (`floors/kit.ts` `withSimulator`, test). Las máquinas lejos de la cámara no se dibujan (40 m) y su cristal va en una sola malla |

### Decimoquinta lista (2026-11-24 03:08)

| # | Pedido | Estado |
| --- | --- | --- |
| 121 | **Quitar las gradas de las literas** | Hecho: eran el tobogán (dibujado en tramos, parecía una escalera inútil) |
| 122 | **Sigo sin poderme tirar de los pisos** | Hecho: con el joystick en diagonal se deslizaba por el borde y nunca «se quedaba quieta», que era lo que activaba la caída; ahora cae si el borde la frena (prueba en free-walk.test.ts). En vivo, andando recto, caen 65 de 72 lados (los otros 7 tienen un mueble delante) |
| 123 | **El pulpo se desarrolla hasta nacer** (2 h, por ajuste; 1 min para probar), fases reales, transición fluida, tamaño (¿un tercio del globo?) | Hecho (`domain/pulpo.ts`): estadios de Naef I–XX de *Octopus vulgaris*, con las dos inversiones, ojos que se pigmentan, cromatóforos, latido, vitelo que se gasta, eclosión y la paralarva nadando; luego otro huevo. Ajuste «Huevo de pulpo»: 1, 3 (por defecto, para verlo), 10 min o 2 h. Tamaño: la paralarva al nacer mide un tercio del globo (la regla); el huevo, 1,25 veces la paralarva de largo y 0,45 de ancho (proporciones reales: huevo de ~2,5 × 0,9 mm, paralarva de ~2 mm con el manto de ~1,1 mm). Si el globo fuera el huevo, la paralarva mediría el 80 % de su altura: queda como opción. En el HUD se lee el estadio al estar en el globo |
| 124 | **Una sola máquina de simulación, gran pecera para muchos; las tareas de grupo a la estación de alfombras** | Hecho: una gran pecera de 9 × 9 m y 4 m de agua en la plaza, con nueve máscaras; quien está en la plaza entra con ella y flota en estrella. Los retos de equipo se eligen en la estación de alfombras del piso. (Los personajes con papel no se animaban: faltaba actualizar su pose; arreglado) |
| 125 | **Pantalla de carga** | Hecho (`ui/loading-screen.ts`): un dibujo del santuario (árboles con pisos, el globo con el huevo, una alfombra cruzando) y «Cargando...» con el último punto parpadeando |
| 126 | **Ropa: la del microcosmos y la del trabajo según el horario** | Hecho (`domain/ropa.ts`): en horas de tareas y entrenamiento, la ropa del piso (pijama y gorro en el hospital, bata en laboratorios, chaqueta y gorro de cocina, casco y chaleco en obra, mono en el taller, deporte en el gimnasio…), para ella y para la gente; en la Academia, quitón y manto, exomis para ejercitarse, quitón corto para trabajar |
| 127 | **Microcosmos: más arte, detalle, cámara, misiones, portal, animaciones** | Ver [microcosmos.md](microcosmos.md) (2026-11-24) |
| 128 | **Lista de lo creado, revisado o no y su fecha** | Hecho: [qa/revision-en-vivo.md](../qa/revision-en-vivo.md), generada de los catálogos y de `src/modules/qa-vivo/data/revisado.ts`; una prueba falla si no está al día |

### Decimosexta lista (2026-11-24 05:31): castillos, toboganes y reglas de organización

| # | Pedido | Estado |
| --- | --- | --- |
| 129 | **¿Tobogán real?** | Hecho (`domain/tobogan.ts`): se entra andando por la boca, se sienta y baja por gravedad con rozamiento hasta el ring |
| 130 | **Las literas pasan a castillos alrededor del ring, con toboganes al ring** | Hecho: 4 castillos con cubiertas a varias alturas, puente, torre, varias escaleras y redes; 30 aposentos; dos toboganes cada uno. Ver [organizacion.md](organizacion.md) |
| 131 | **Guerra de almohadas con tesoros** | Hecho (`domain/guerra-almohadas.ts`): gana quien tenga todos o más al acabar el tiempo |
| 132 | **Residencia y plaza en un piso gigante en la cima, jardín al borde, entrada en el centro, estación de alfombras como apéndice** | Hecho: la cima de 110 × 110 m; las reglas la llevan a Ciencias y la Residencia desaparece |
| 133 | **La pecera con Informática** | Hecho: en el piso de Informática |
| 134 | **Reglas de reorganización por cálculo (marcas, mixto/puro, categorías, migrar, cima/anillo/repartir)** | Hecho (`domain/organizacion.ts`, [reglas.md](reglas.md) §2.13) |

### Lista del 2026-11-28: el pulpo crece

| # | Pedido | Estado |
| --- | --- | --- |
| 135 | **El pulpo debería llegar a ocupar el 66 % del globo de agua** | Hecho (`domain/pulpo.ts`): tras nacer, crece en el globo por etapas reales (paralarva en el plancton, asentamiento, subadulto, adulto; Villanueva 1995, Iglesias et al. 2007, Mangold 1983) y el **adulto, con los brazos abiertos, mide de punta a punta el 66 % del diámetro del globo** (≈185 m de 280; `PULPO_SIZE`, `pulpoBody`; por diámetro, no volumen, porque lo que se ve llenar el globo son los brazos). Proporciones del adulto: brazos ~4 veces el manto (Jereb et al. 2016, FAO). Se centra en la raíz de los brazos, a la altura del vientre del globo, entre las ballenas (arriba) y los delfines (abajo). Luego se va y aparece otro huevo. El ajuste «Huevo de pulpo» da los minutos hasta nacer; crecer hasta adulto dura otro tanto. Prueba: `pulpo.test.ts` y `mapa.test.ts` (66 % y cabe en la capa del vientre). Captura: `docs/screenshots/s1-pulpo-crece-movil.png`. Escala: ficción (en el mar crece ~500 veces; aquí ~2, porque la cría ya mide un tercio del globo). El sólido con que se choca nadando sigue siendo el huevo |

### Decimoséptima lista (2026-11-29): iniciación con retos, Platón compañero, la República

| # | Pedido | Estado |
| --- | --- | --- |
| 135 | **La iniciación de Cold Sanctuary con retos y animaciones de varios personajes; el compañero lo decide la jornada** | Hecho (`data/iniciacion.ts`, `domain/iniciacion.ts`): el examen de llegada de Cold Sanctuary (ArrivalExam) en 8 retos de equipo en el hospital: expediente, biocontrol de botas, constantes, auscultación, frotis, ECG, vacuna y «apta» con las tres reglas. Ella es la paciente y hace su parte de cada paso; el médico es quien trabaja en el hospital a esa hora y hace la suya paso a paso. Al final, su primera virtualización: la Academia de Platón (en Cold Sanctuary era Ambrosio). La guía, la baliza y la ventana de Misiones la llevan; se guarda en la partida (las partidas de antes cuentan como iniciadas) |
| 136 | **Platón compañero en cada reto; Doménica pregunta y sus respuestas son las acciones** | Hecho: ver [microcosmos.md](microcosmos.md) (2026-11-29) |
| 137 | **La República como microcosmos aparte (la mente de Platón)** | Hecho: Calípolis, ver [microcosmos.md](microcosmos.md). Fases 2 y 3 (insecto-humanos, células-humanos, flora y fauna), propuestas allí |

### Lista del 2026-12-07 (12:41): las animaciones de la iniciación, paso a paso

| # | Pedido | Estado |
| --- | --- | --- |
| 145 | **«No hay animación por paso; Domenica se sentaba del lado opuesto a la silla, parecía sobreponerse en lugar de sentarse encima y se encogía»** | Hecho. Causas: (1) el escenario del reto la ponía mirando al centro de la cosa (en la silla, al respaldo; en la camilla, a lo ancho) y no usaba el sitio de la iniciación más que en el primer paso; (2) las alturas la hundían 0,1–0,15 m en el asiento y el colchón (las piernas dentro de la silla: parecía encogida); (3) ella repetía la misma pose varios pasos seguidos y el médico ya hacía la del paso 1 antes de empezar; (4) en los pasos de hueco o de código la hoja desplaza sus pasos hacia arriba bajo su cabecera y la franja libre los medía enteros: el escenario se dibujaba un tercio más pequeño en ese paso (`ui/sheet-band.ts`, ahora cuenta solo lo que se ve). Ahora cada paso con reto tiene su **sitio** (`data/iniciacion.ts` `Sitio`, `sitioWorld`): la silla (sentada sobre el asiento, la espalda al respaldo, las rodillas pasado el borde), la camilla (tumbada a lo largo con la cabeza en la almohada, o sentada de lado con las piernas colgando), la mesa del médico (de pie al otro lado, frente a él), el lavabotas (de pie sobre los cepillos) y la esterilla de yoga (de pie en medio, quien da la clase delante); el escenario la tiene allí, mirando a donde toca, del primer paso al último y también tras un fallo (`StepFrame.mount.rest`), y la mira desde el lado contrario al médico (`vista`); la Magnate, que la acompaña, mira desde detrás de ella y al acabar sigue su camino. Al acabar, de pie a ese lado. Cada paso cambia lo que hace ella o el médico (24 movimientos nuevos de salud: termómetro, pinza, poner el manguito, sujetar la frente, sacar el hisopo, palpar el esternón, electrodos del costado y de los miembros, gasa, cepillar…; ella ladea la cabeza, tiende la mano, se yergue, se inclina, abre los brazos, pisa la cubeta, niega, asiente, firma), los quietos respiran, y el médico espera hasta el primer paso. Pruebas: `data/iniciacion.test.ts` (cada paso su animación; postura de cada movimiento; el sitio encima de la cosa y no dentro, a 1×–2×) e `interior/iniciacion-sitios.test.ts` (las medidas de su cuerpo posado; se queda en su sitio y no cambia de escala). Capturas: `docs/screenshots/s1-iniciacion-antes-despues.png` |

### Decimoctava lista (2026-11-29, tarde): iniciación completa, Aristóteles y el pulpo

| # | Pedido | Estado |
| --- | --- | --- |
| 138 | **En la iniciación no se sienta en la silla, se tumba a lo ancho y se queda dentro de la cama** | Hecho: cada paso lleva dónde está ella sobre la cosa (`sitio`: el asiento de la silla, a lo largo de la camilla o sentada de lado) y está así desde el principio; al acabar, de pie a su lado. El médico, en el ECG, a su lado del pecho |
| 139 | **Empieza con Lizmibet y acaba con Lale** | Así es: en cada reto entra quien trabaja en el hospital a esa hora (su jornada) y gana quien lo hace |
| 140 | **La iniciación completa, como en Cold Sanctuary** | Hecho: tras la Academia (con su historia entera), la Magnate te recibe en la enfermería y te lleva a la sala de yoga (upa-yoga de cuello y hombros con quien esté de turno, de UpaYoga.cs) → la República (segundo nivel, dentro de la mente de Platón) → al salir, la Magnate te lleva a la cocina (guiso por mayor para todo el personal con el cocinero de turno) → el Liceo de Aristóteles. 15 pasos |
| 141 | **Microcosmos de Aristóteles: la Ética** | Hecho: el Liceo, ver [microcosmos.md](microcosmos.md) |
| 142 | **El pulpo nace y retira los tentáculos; debe nacer ya ocupando el área y salir por debajo al mar** | Hecho: ver [pulpo-gigante.md](pulpo-gigante.md) |
| 143 | **El pulpo, miembro del santuario: ciclo de vida, aprende como un bebé (hablar, dibujar, entrenamiento) y luego su jornada (guardias, alimentar depredadores marinos, revisar y reparar los árboles)** | Hecho: ver [pulpo-gigante.md](pulpo-gigante.md); fase 2 de sus tareas, allí |
| 144 | **No nacen más pulpos gigantes hasta dentro de una hora** | Hecho: el globo queda vacío una hora real tras salir uno |

### Duodécima lista (2026-11-22, noche)

| # | Pedido | Estado |
| --- | --- | --- |
| 101 | **Poder tirarse de todos los pisos y anillos** | Probado: en vivo (gimnasio, funcional, plaza) y en `caidas.test.ts` para cada piso (desde tres sitios de cada lado abierto, por lo menos) y cada pieza de anillo de las puntas. El gimnasio tenía máquinas a lo largo del borde; ahora deja 2 m libres |
| 102 | **Sin dojo en el gimnasio**; baile (salsa, bachata, merengue, reguetón…) junto al ballet | Hecho: piso «Combate» (judo, karate, kickboxing y MMA); en «Salas», el ballet junto a la sala de bailes sociales (tarima, espejos, sonido, bola de espejos, tablón de clases), con los espejos hacia el centro para dejar libre el borde |
| 103 | **Filtro de áreas**: pisos que salían como «Pisos libres» | Arreglado (`area-kinds.ts`) y con test: ningún piso amueblado sale como libre |
| 104 | **Regla de distribución**: sin grandes huecos | Hecho (`reglas.md` §2.10): al montar cada piso se igualan las filas y columnas (`evened`) y lo que sobra va a los huecos (`filledHoles`); ningún punto a más de 6 m de algo |
| 105 | **Gimnasio**: al menos 2 de cada tipo, 3 de algunos, todo el piso | Hecho: 10 tipos de máquinas de placas (3 de pecho, jalón, prensa y bíceps), peso libre, abdominales, spinning y cardio, repartidos por zonas |
| 106 | **Terminar los pendientes** de realismo | Hecho: los 80 rehechos (`models/rehechos.ts`) o sujetos con escuadras y postes (`braced`); la lista está vacía |
| 107 | **Nadar dentro del globo** | Arreglado: cada capa del globo frenaba en su superficie; ahora la superficie es la de la columna de agua entera (`surfaceAbove`), y mirando arriba se avanza menos y se sube más |
| 108 | El globo **parecía un útero** | Hecho: sobre la boquilla, una esfera de 140 m de radio; las capas pasan de la forma del mar a círculos desde la boquilla |
| 109 | **Más animales**: ajuste, 4 por persona | Hecho: ajuste «Animales por persona» (3 a 6), 4 por defecto; dentro del presupuesto de rendimiento |

#### Revisión de realismo de los pisos (2026-11-20)

Criterios: fuente real o de Cold Sanctuary, tamaño real de la sala, una función (o una clase) por piso, sin medio vacío (test), se llega a todo desde la puerta (test).

| Pisos | Fuente y tamaño | Veredicto |
| --- | --- | --- |
| Gimnasio, cardio | Cold Sanctuary (FurnishGym, FurnishGymCardio), 36 × 26 m | Bien: sala de fitness abierta, sin clases |
| Calistenia, parkour y crossfit | Cold Sanctuary, antes los tres en 36 × 26 m | Rehecho: tres pisos pequeños, cada zona con su tamaño real (parque de calistenia de 20 × 16 m, sala de parkour de 14 × 16 m, box de crossfit de 16 × 25 m), su suelo y su entrada libre. Los Campos se movieron 30 m al norte: la rama sur de Entrenamiento llegaba a su piso 6 |
| Yoga (8) | BuildYogaHall, 14 × 16 m | Rehecho en esta lista: una clase por piso |
| Ballet (2), dojos (4) | Sport England, WKF, WAKO, IJF, Unified Rules | Bien: tamaños reglamentarios |
| Música (5), aulas (7) | Wenger, Newell, Everest; guías de aulas de secundaria | Bien |
| Restaurante, hospital (3), asambleas, guardia | Cold Sanctuary, 40 × 38 m | Bien: plantas de servicio completas (un hospital real junta urgencias y maternidad en planta baja) |
| Cría, carne cultivada | Cold Sanctuary, 26 × 20 m | Bien desde la sexta lista |
| Química, biología, informática | Cold Sanctuary (PackFloor), 32 × 20 m | Bien: laboratorios con campanas, HPLC y puestos |
| Construcción, mecánica, textil, huertos verticales, garaje del submarino | Cold Sanctuary, 26 × 20 m | Bien; la mecánica está amueblada por nosotros (en Cold Sanctuary solo tiene aseos) |
| Plaza, habitaciones (5) | ResidentialBuilder | Bien |
| Campos (4) | GardenPlot | Bien |

### Lista del 2026-12-07 (17:53–18:31): los poderosos

Los retos del santuario 1 son hacia sus más poderosos, en un duelo amistoso «como jugar con un gatito»: el lobo
solitario, el oso polar, la morsa, la ballena jorobada, la manada de lobos y la manada de orcas, de menos a más poderoso;
superar a la manada de orcas abre el santuario 2. «Animales por persona» pasa a 5 para manadas de tamaño real. Hecho
(T22): [duelo-amistoso.md](duelo-amistoso.md) §Santuario 1.

### Lista del 2026-12-08: el globo al doble, la isla y los casquetes, la anaconda (T27)

Decisiones D4 y D5 de [plan-2026-12-08.md](../plan-2026-12-08.md): «El globo de agua del santuario 1 se agranda (¿al
doble?) acercando la isla y los casquetes a los edificios-árbol. Que tenga forma de globo y no de esfera, o de animal
marino (pulpo o medusa): enséñame variantes antes de cerrar.» «El pulpo entra, sale y duerme en el globo. Cuando sale,
cae del cielo un huevo que se queda en el globo: nace una anaconda.» Y de D6, que la isla y los casquetes sean más
grandes para los viajes largos de los animales.

- **Isla y casquetes** (`data/site.ts`: `CAPS_OUT`, `CAP_SCALE`, `CAP_RING`): cada casquete es el de Cold Sanctuary
  agrandado (el hielo 1,3 veces de ancho, 1,69 de área; la tierra, que ya era la mayor, 1,1), girado para que su lado
  largo vaya a lo largo del anillo y puesto en él con su orilla de fuera a 290 m del centro: cerca de los árboles (sus
  pisos empiezan a 312–373 m) y sin pasar bajo ellos. El Sur y la isla, juntos; entre los demás, canales estrechos.
  Nidos, arboledas, colonias y paisaje van con su casquete (`onMovedCap`). El mar del centro mide ahora 100 m de radio
  como mínimo (la isla entra hasta 104 m).
- **El camino de la anaconda** (`ANILLO_ANACONDA`: centro, radio 314 m, 44 m de agua libre): el círculo alrededor de la
  isla y los casquetes, que roza la orilla de fuera de todos (el puente) y pasa por dentro de las bases de los árboles.
  Es dato para T28: los animales marinos viajan por él.
- **El globo, el doble de ancho** (`data/globo.ts`, `GLOBE_ESCALA = 2`): de 280 a 560 m, con sus píxeles también al
  doble (celdas y capas de 16 m) para que cueste lo mismo: 5 825 caras (antes 7 417) y 778 cajas de agua en todo el
  santuario (antes 942). Su pie sigue siendo 6/10 del mar entre casquetes; se estrecha hasta un **nudo** de cuatro celdas
  (36 m) y encima se levanta el cuerpo, de 656 m de alto. Lo que cuesta de verdad: **el cielo de las alfombras sube de
  337 a 665 m** (vuelan por encima del globo: viajes más largos), el huevo del pulpo y el pulpo crecen con él (el huevo
  sigue siendo medio globo), y los árboles se ven pequeños a su lado. Si se quiere el doble de volumen y no de ancho,
  basta `GLOBE_ESCALA = 1,26`.
- **Tres formas** (desde T39 solo la cabeza de pulpo, ver abajo; entonces `GLOBO_FORMA`, por defecto `"globo"`): un globo de fiesta (se abre despacio desde el
  nudo y es más ancho por arriba), un pulpo (manto, cabeza con sus ojos y ocho brazos con las puntas hacia arriba) y una
  medusa (campana, cuatro brazos orales con volantes y dieciséis tentáculos). Las tres son de una pieza desde el mar,
  no tocan los árboles y dejan sitio al huevo y a las ballenas (`mapa.test.ts`). Para Berón:

  | Globo (por defecto) | Pulpo | Medusa |
  | --- | --- | --- |
  | ![globo](../screenshots/s1-globo-forma-globo.jpg) | ![pulpo](../screenshots/s1-globo-forma-pulpo.jpg) | ![medusa](../screenshots/s1-globo-forma-medusa.jpg) |

- **El pulpo entra, sale y duerme en el globo** ([pulpo-gigante.md](pulpo-gigante.md)): entra y sale solo por la boquilla.
- **La anaconda** (desde T39 sin huevo ni nacimiento, ver abajo; `domain/anaconda.ts`, dibujo `adapters/three/s1-anaconda.ts`, cuerpo de la librería de morfología
  `fauna/data/morfologia/anaconda.ts`): cuando un pulpo sale del globo cae un huevo del cielo (uno solo), entra por arriba,
  se frena en el agua y se queda flotando bajo el huevo del pulpo; dentro, la cría enroscada crece en los minutos del
  ajuste «Huevo de pulpo» (los ~7 meses reales de gestación) y nace rompiendo su membrana: baja por la boquilla, la
  cabeza primero, y sale a su anillo. Real (*Eunectes murinus*, ADW y Wikipedia): nace de ~70 cm y 200 g, las hembras
  miden ~4,6 m (la mayor verificada 5,21 m), madura a los 3–4 años, ojos y narinas arriba de la cabeza, verde oliva con
  manchas negras, vientre amarillo, franjas naranja y negra tras el ojo. Ficción: el huevo (la anaconda real es
  ovovivípara) y su tamaño, ~200 veces el real: adulta mide ~970 m y 44 m de grueso, más que la boquilla, así que **solo
  le caben la cabeza y el cuello** (se asoma hasta 158 m de alto, 94 m dentro del globo) y casi media vuelta de su anillo.
  Un día del santuario es un mes suyo. Su jornada: nada alrededor de la isla y los casquetes con el lomo fuera del agua
  (35 % de su grosor), toma el sol quieta de 6 a 10 (el puente entre casquetes) y de 12 a 14 se asoma al globo y sale
  reculando por el mismo camino (las serpientes salen así de los agujeros; su cuerpo no tiene que cruzarse en la
  boquilla). Se guarda en la partida (`anaconda` en `terrestre-state.ts`).

  ![El huevo con la cría enroscada, el nacimiento por la boquilla, la adulta en su anillo y asomándose al globo](../screenshots/s1-anaconda-t27.jpg)

### Lista del 2026-12-09: el globo cabeza de pulpo y la anaconda que ya estaba (T39)

Decisiones D25–D27 de [plan-2026-12-09.md](../plan-2026-12-09.md): «el chiste de pedir el ancho era que el pulpo
pudiera subir y bajar sin problema al globo… ahora el pulpo tiene partes fuera del agua cuando baja al mar»; «el globo de
agua se ve muy triangular… me gustó la cabeza de pulpo: sin cuerpo, solo la cabeza, úsala, y recuerda que lo más
importante es que el pulpo adulto pueda entrar entero y también la cabeza de la anaconda»; «la anaconda la haremos
preexistente al pulpo, no tiene nacimiento… su cabeza tan grande como la del pulpo o más»; «la anaconda subirá su cabeza
hacia el centro del globo cuando el pulpo no está, el pulpo solo irá para dormir… viéndolo cerca sale del globo».

- **Dónde se salía el pulpo** (medido con Playwright: vértices de su figura fuera del agua): el pulpo adulto mide ~161 m
  de manto y ~690 m a chorro (brazos de 3 mantos) y su tamaño dependía del ancho del globo. Dormido junto al huevo (a
  110 m del eje) y subiendo en diagonal le sobresalían los brazos por los lados del globo, que se estrechaba hacia el
  nudo de 36 m (el «triángulo»); al llegar al mar giraba a 30 m de hondo con el cuerpo rígido: sus brazos, detrás,
  barrían el aire por encima del mar (hasta 3 500 de 8 700 vértices fuera).
- **El arreglo, en la causa**: el pulpo ya no depende del globo (`RECIEN_NACIDO_M`, el tamaño que tenía) y el globo se
  hace para él. Entra y sale **solo por el eje y de pie** (sube a chorro con el manto arriba; baja hundiéndose con los
  brazos recogidos debajo) desde un punto hondo bajo la boquilla (`hondo`: 2 mantos bajo el mar, ~321 m), donde gira sin
  que asome nada; nunca va cabeza abajo (`inclinacion`: los brazos nunca por encima de la boca); duerme en el eje
  (`GLOBE.duermeY`), los brazos enroscados en la cabeza del globo y el manto en su manto; dentro del globo siempre
  enroscado. La boquilla mide ~200 m (`NECK_R`, más que él a chorro, 0,5 mantos de radio, y que el cuello de la
  anaconda): ya no se estruja. Prueba de dominio con los tamaños reales: `data/globo.test.ts` (dormido, subiendo,
  girando abajo, saliendo al mar en todas direcciones, el huevo, la cabeza de la anaconda); con la figura real:
  `adapters/three/s1-pulpo.test.ts` (su envoltura y un día entero en la escena: ni un vértice fuera del agua).
- **La forma** (`cuerpoCabeza`, `CABEZA` en `data/globo.ts`; la única: se quitaron el globo de fiesta, el pulpo con
  brazos y la medusa de T27): una cabeza ancha con dos ojos saliendo por los lados y encima el manto, más grande y algo
  echado hacia atrás, sobre la boquilla. Medidas en mantos del pulpo adulto.
- **Cuánto crece y qué cuesta**: de 656 a **944 m de alto** (+44 %) y de ~550 a **~690 m de ancho** (con los ojos;
  +25 %). No toca los árboles: por debajo de sus copas (128 m) la cabeza tiene a lo sumo ~260 m de radio y los pisos más
  cercanos están a 273 m del eje; la parte ancha queda por encima (`mapa.test.ts`). Cuesta: el cielo de las alfombras
  sube con él (vuelan por encima: de ~665 a ~950 m, viajes más largos); 9 400 caras de piel (antes 5 800; tope 15 000) y
  1 350 cajas de agua (antes 780; tope 2 000). `site.ts` no cambia. (El cálculo de los huecos de las alfombras, que con
  el globo más alto tardaba el doble, se hace ahora caja a caja: el mismo resultado, 5 veces más rápido.)
- **El huevo de pulpo** (el de T12, que sigue) cuelga junto al manto del pulpo dormido, por encima de sus brazos, y el
  recién nacido baja nadando hasta el eje de la boquilla.
- **La anaconda, preexistente** (`domain/anaconda.ts`, dibujo `s1-anaconda.ts`): sin huevo ni nacimiento; adulta desde el
  principio (4,6 m reales). **A escala contra el pulpo** (`escalaAnaconda`): su cabeza mide **101 m de ancho** y 126 de
  largo, 1,05 veces el ancho del manto de él (96 m; su cabeza, 80 m). Con las proporciones reales de la librería eso la
  hace de **~4,5 km de largo y 202 m de grosor** (T27: 970 m y 42 m, cabeza de 21 m). Sigue nadando por
  `ANILLO_ANACONDA` con el lomo fuera (35 %), como un puente; ver «Queda» abajo.
- **Quién usa el globo (D27)** (`tramoAnaconda`, `usoGlobo`; `meta` en `pulpo-miembro.ts`): de 0 a 6 ella nada alrededor
  (caza de noche, ADW); el resto del día, si no hay pulpo, sube la cabeza por la boquilla hasta el centro del globo
  (`GLOBE.centroY`) con el cuerpo quieto alrededor. El pulpo va al globo solo a dormir; cuando uno que va a dormir está a
  menos de 1,2 km (o dentro), ella saca la cabeza reculando por donde entró, y él espera abajo, bajo la boquilla, hasta que
  el globo está libre; cuando él sale por la mañana, ella vuelve a asomarla. Pruebas: `anaconda.test.ts`,
  `pulpo-miembro.test.ts`.
- **Queda (para Berón)**: con la cabeza tan grande como la del pulpo, su cuerpo (202 m de grueso, 4,5 km) no cabe en su
  anillo (radio 314 m, 44 m de agua libre): cubre la orilla de fuera de los casquetes y de la isla y llega a las bases de
  los árboles, y da ~2,3 vueltas sobre sí misma (se ve como un anillo verde ancho). Opciones: un anillo más ancho (mover
  casquetes o árboles, `site.ts`), o una anaconda más fina para su cabeza (fuera de las proporciones reales), o medir «su
  cabeza como la de él» con otra medida.

  | El pulpo adulto dormido, entero dentro | La anaconda, con la cabeza en el centro | El pulpo bajando al mar por el eje |
  | --- | --- | --- |
  | ![duerme](../screenshots/s1-globo-t39-pulpo-duerme.jpg) | ![anaconda](../screenshots/s1-globo-t39-anaconda.jpg) | ![baja](../screenshots/s1-globo-t39-pulpo-baja.jpg) |

### Lista del 2026-12-09 (tarde): el globo vuelve a ser esfera; la anaconda al frente, sumergida y pisable (T40)

Decisiones D28–D30 de [plan-2026-12-09b.md](../plan-2026-12-09b.md): «la anaconda no debe mirar para arriba sino al
frente, se podría poner como una serpiente que baila… la regla es que no están al mismo tiempo, uno debe salir para que
entre el otro… quizás debe dormir con la cabeza reposada sobre algo: ¿sobre un iceberg? ¿O sobre la isla?»; «el globo de
agua parece llegar a tocar los edificios-árbol… vuelve a cuando era una esfera; con que entre la cabeza de la anaconda es
suficiente»; «el cuerpo de la anaconda se debe mantener sumergido, con solo centímetros sobre el agua, de modo que deja
ver su cuerpo y pasar sobre él o montarlo».

- **El globo, una esfera de 560 m** (`ESFERA`, `cuerpoEsfera` en `data/globo.ts`): el doble de ancho de la de antes de
  T27 (radio 140 → 280 m), apoyada en la boquilla (radio 112 m, `NECK_R` = 0,7 mantos del pulpo); arriba a 624 m (antes
  944). No toca los árboles: entre la esfera y cualquier parte de un edificio-árbol (tronco, pisos, anillos, puntas,
  armazón, tornapuntas, cima) hay más de 40 m de aire, también con «Escala de interiores» 1,5 (`mapa.test.ts`): a la
  altura de los pisos la esfera aún es estrecha y su parte ancha queda muy por encima de las copas (128 m).
- **El pulpo dormido, enroscado de verdad** (`dormidoEnAgua`, `enroscarse` en `fauna/data/morfologia/pulpo.ts`): pálido
  y quieto, los brazos recogidos bajo el cuerpo y enrollados en espiral (casi vuelta y media, las ventosas hacia fuera;
  real: Medeiros et al. 2021, iScience; Meisel et al. 2011, Vie et Milieu). Bola de **~340 m de alto y ~230 de ancho**
  (antes dormía colgando los brazos, ~690 m), con la boca 16 m sobre el centro de la esfera. Para no barrer el agua al
  enroscarse con los brazos aún en la boquilla, primero los enrolla desde la punta, colgando, y luego los recoge; al
  despertar, al revés. Sigue entrando y saliendo por el eje, de pie, desde lo hondo (T39). Pruebas: `globo.test.ts`
  (con los tamaños reales) y `s1-pulpo.test.ts` (la figura en un día entero: ni un vértice fuera del agua).
- **De uno en uno** (`puedeEntrar` en `domain/anaconda.ts`; `advance(…, libre)` en `domain/pulpo.ts`): en el globo está
  la anaconda, o el pulpo dormido, o el huevo de pulpo (con su cría saliendo), nunca dos. El huevo ya no cuelga junto al
  pulpo: no caben juntos (huevo con pedúnculo ~300 m + pulpo enroscado ~340 m > 560 m); cuelga solo en el centro de la
  esfera. Un huevo nuevo espera a que el globo quede libre (en la práctica, por la mañana al salir el pulpo); mientras
  hay huevo, la anaconda nada fuera («Hay un huevo de pulpo en el globo: espera fuera…») y el pulpo que viene a dormir
  espera bajo la boquilla. Prueba: tres días seguidos de los tres a la vez (`anaconda.test.ts`).
- **La anaconda mira al frente, como una serpiente que baila** (`asomarse`): entra por el canal más ancho entre los
  casquetes, sube el cuello por la boquilla, lo arquea hacia atrás y lo dobla hacia delante: la cabeza, a nivel en el
  centro de la esfera, con un leve vaivén de lado a lado. Solo en la boquilla estrecha inclina la cabeza lo justo para
  caber; ya en la esfera nunca mira arriba (`s1-anaconda.test.ts`).
- **Su escala**: la cabeza tan ancha como la del pulpo (80 m; T39 la medía contra su manto, 96 m): **3,6 km de largo y
  160 m de grueso**, cabeza de 100 m de largo.
- **Sumergida, pisable y montable** (`LOMO`, `lomoPisos`, `llevar`): todo el cuerpo bajo el agua salvo 20 cm del lomo,
  una franja de ~11 m de ancho con sus manchas negras; de la cabeza asoman los ojos y las narinas (real). El cuerpo es un
  tubo liso (la cabeza sigue siendo la de la librería). El lomo es suelo: se sube desde el agua o el hielo, se cruza
  andando de un casquete a otro y, si nada, la lleva consigo. Para que su cuerpo de 160 m quepa sin tocar casquetes,
  isla ni bases de árboles, **el anillo se ensancha 4 m y se aleja 4 m** (`ANILLO_ANACONDA`: radio 314 → 318, 40 → 44
  m): a 3 m de hondo (lo que calan el hielo, la tierra y los cascos de las bases) mide 43 m de ancho y el agua libre va de
  295,3 a 341,1 m (`mapa.test.ts`).
- **Duerme con la cabeza en la orilla de la isla** (`aOrilla`): de 21 a 6 h, el cuerpo en el agua y la barbilla sobre la
  tierra de la isla (Bahía). Real: «usually found near the water's edge or submerged» (Rivas 2001), «lay in shallow
  waters» (Pope 1969), esperando con el hocico fuera (Murphy 1997), en Sahibdeen 2011 (UWI); más activa al atardecer (ADW):
  de 18 a 21 nada alrededor de la isla y los casquetes; de 6 a 18, la cabeza en el globo si está libre.
- **Queda**: ~~los marinos (ballenas, delfines y focas) siguen viviendo en el globo~~ (hecho en T41, abajo). La cabeza
  de la anaconda es la caja de la librería (se ve cuadrada de cerca).

  | La esfera junto a los edificios-árbol | La anaconda, cabeza al frente en el globo | Andando sobre su lomo | El pulpo dormido, enroscado |
  | --- | --- | --- | --- |
  | ![esfera](../screenshots/s1-t40-esfera-arboles.jpg) | ![anaconda](../screenshots/s1-t40-anaconda-cabeza-globo.jpg) | ![lomo](../screenshots/s1-t40-andando-lomo-anaconda.jpg) | ![pulpo](../screenshots/s1-t40-pulpo-enroscado.jpg) |

### Lista del 2026-12-09 (noche): los marinos fuera del globo, por las orillas y a la cima bajo el agua (T41)

Decisión D29 de [plan-2026-12-09b.md](../plan-2026-12-09b.md): «quitases a los animales marinos del globo de agua y en su
lugar se paseen por las orillas de los casquetes e islas y que suban por el edificio-casa para llegar a la cima bajo el
agua, donde se colocaría su mejor comida». Y D6 (2026-12-08): salen a respirar y saltan. Código: `data/site.ts` (`NESTS`,
`DELFINES`, `orillas`, `junto`), `data/layout.ts` (`aquarium` ya sin animales, `dolphins`), `data/viajes.ts`
(`rutaOrillas`, `COMIDA_MARINA`, `ORILLA_M`, `CIMA_AGUA`, `sitioCimaMar`) y `application/wildlife.ts` (la cima).

- **El globo, sin animales**: se fueron la familia de ballenas de arriba, los 8 delfines de su vientre y los 2 delfines
  y 2 focas que subían y bajaban por su boquilla. Queda solo para el pulpo dormido, su huevo o la cabeza de la anaconda,
  de uno en uno (T40). Se llama «El globo de agua». Prueba: `mapa.test.ts` (ningún animal en su área ni en su agua).
- **Dónde viven ahora**: en el mar junto a la **orilla de dentro** de los casquetes y la isla (la que mira al mar del
  centro), en la franja de agua entre el hielo y el pie del globo (su boquilla, de 112 m de radio, cubre casi todo el mar
  del centro: quien saliera a respirar o saltara allí estaría dentro del globo). Cada familia a su distancia del hielo
  (ballenas 30–60 m, orca 30, delfines 20–32, focas 12, morsas 14–20; nuestro): las jorobadas junto a Norte (120°) y Sur
  (275°), la orca junto a Sur (285°, cerca de una familia de focas, a la que caza), dos manadas de delfines (Este e isla),
  tres familias de focas y dos de morsas. Prueba: su territorio y su cuerpo, ni en el hielo ni bajo el pie del globo.
- **Su paseo diario por las orillas** (`rutaOrillas`): una vez al día del santuario, cada familia va a uno de dos
  edificios-árbol (a unos 70° de su casa, por turnos, como los terrestres): sigue la **orilla de dentro** a una distancia
  fija del hielo (`ORILLA_M`: ballena 24 m, orca 16, delfín 12, foca y morsa 6; sortea los salientes de la orilla dos
  grados a cada lado), sale por el canal abierto más cercano al árbol, sigue la **orilla de fuera** hasta el ángulo del
  árbol, va hasta su base, baja bajo el casco (a −10 m: el casco cala 3 m), sube por el eje del tronco y llega a su sitio
  en la cima bajo el agua. Come cuatro minutos y vuelve por el mismo camino. En el mar bucea, sale a respirar y salta
  como antes (T28: `BUCEO`, con sus tiempos reales). Al menos el 60 % de su camino por el mar va a menos de 40 m del
  hielo; ni un metro por el hielo ni por el globo (`viajes.test.ts`, metro a metro). **D175 (T134)**: la ballena, ×2 sin
  tope (30 m), no cabe por los troncos normales (30 m de ancho). **K3**: va solo al árbol de la cima (Ciencias, el de la
  Residencia), cuyo tronco mide 34 m (`paso.ts` `CROWN_TRUNK_HALF`), sube por él y come su kril arriba (`torresMar`,
  `cabeEnTronco` con el tronco de cada árbol; captura `docs/screenshots/k3-ballena-tronco-ciencias.jpg`). Si un marino no
  cupiera en ningún tronco, esperaría junto a la base.
- **La cima bajo el agua** (`CIMA_AGUA`): el agua del tronco llega a medio metro del techo (`layout.ts`, desde T28), así
  que la cima de cada edificio-árbol ya era agua: una sala de 30 × 30 m bajo el techo (y bajo la cima de castillos donde
  la hay). No hizo falta construir nada. Su mejor comida flota a 7 m bajo la superficie, bajo el vientre de quien la come
  (agua mágica, como el resto del árbol): un enjambre de kril, una red de austromerluzas, calamares y peces, un banco de
  peces de plata, una red de almejas (modelos `comida-*` nuevos del grupo `comida-favorita`, con su fuente). Un sitio
  por especie que va a ese árbol (`sitioCimaMar`). Sube a respirar a la superficie, en el palmo de aire bajo el techo
  (real: la ballena respira con solo el espiráculo fuera); allí no salta. La familia come en corro alrededor de la comida
  si cabe en el tronco; si no (las jorobadas), una encima y otra debajo de la madre.
- **Qué come cada uno** (`COMIDA_MARINA`, real): la jorobada, **kril antártico** (las del Antártico comen casi solo
  *Euphausia superba*: Nowacek et al. 2011, PLoS ONE 6:e19173); la orca, **austromerluza antártica** (*Dissostichus
  mawsoni*, la de las orcas del tipo C: Pitman & Ensor 2003, J Cetacean Res Manage 5:131); el delfín mular, **peces y
  calamares** (ADW, *Tursiops truncatus*); la foca de Weddell, **peces de plata** (*Pleuragramma antarcticum*, su presa
  principal en verano: Plötz 1986, Polar Biol 6:97); la morsa, **almejas** (*Mya*, *Serripes*, *Macoma*: Fay 1982). Desde K8 (Ártico) es `COMIDA_MARINA_ANTARTICA`,
  guardada; ahora la jorobada come kril ártico y capelanes, la orca grasa de foca, la foca anillada y la beluga bacalao
  polar ([§El área polar](#el-área-polar-k6)).
- **Quién cabe por el tronco** (K3, reglas §2.12): cada marino con su largo de través + 2 m a cada extremo y dos de lado a
  lado con 2 m de margen. Los troncos normales, 30 m (`TRUNK_HALF`): orca (16 m), delfín, foca y morsa; el de la cima,
  34 m (`CROWN_TRUNK_HALF`): también la jorobada ×2 (30 m). Antes de D175: la jorobada
  adulta (15 m de largo, 3 de grueso) subía por su eje con 7,5 m libres a cada lado y entra por debajo del casco,
  donde el mar tiene 28 m bajo la raíz para girar. La prueba lo mide para cada familia: su cuerpo dentro del tronco en
  cada metro por encima de la raíz. Una jorobada de récord (17 m) también cabría. Lo que no cabe es un corro de jorobadas:
  comen una encima de otra.
- **Queda**: los marinos suben por el tronco en horizontal (las figuras no se inclinan: haría falta cabeceo en el dibujo);
  en la orilla de fuera pasan junto al costado sumergido de la anaconda (su cuerpo de 160 m ocupa el anillo); los
  pingüinos y las focas que suben y bajan por cada tronco (de antes) siguen igual.

  | Una jorobada salta en la orilla de fuera de la isla | Las orcas comen austromerluza en la cima, bajo el agua | Las jorobadas comen kril bajo el techo del tronco |
  | --- | --- | --- |
  | ![salto](../screenshots/s1-t41-ballena-salta-orilla.jpg) | ![orcas](../screenshots/s1-t41-orcas-cima-bajo-agua.jpg) | ![ballenas](../screenshots/s1-t41-ballenas-kril-cima.jpg) |

### Lista del 2026-12-10: la anaconda alrededor de los edificios-árbol, con cuerpo y cuello enteros (T47)

Decisión D37 de [plan-2026-12-10.md](../plan-2026-12-10.md): «el cuerpo de la anaconda está raro: veo que sobre el agua
se ve su cabeza y una línea que parece representar su cuerpo, y parece que se mordiera la cola; quizás es muy larga,
entonces se puede plantear que nade alrededor de los edificios-árbol para que tenga más espacio. Cuando ha subido la
cabeza por el globo parecía que a veces su cuello era visible y a veces no.»

- **Qué pasaba**: (1) su cuerpo, 3,6 km, daba **1,8 vueltas** a su anillo (r 318 m, 2 km): se mordía la cola; (2) el mar
  del santuario 1 es opaco, así que de ella solo se veía la franja del lomo fuera del agua, y con 16 lados iguales esa
  franja de ~11 m quedaba en una arista de ~2 m: «una línea»; (3) el cuello se estrujaba: su marco giraba media vuelta de
  un anillo al siguiente donde pasaba de subir a ir a nivel, el centro se le iba y volvía decenas de metros (bajo el lomo
  «según lo a nivel que estaba»), el vaivén de la S cambiaba de lado de un punto a otro, la S tenía ~30 m de radio y el
  giro de abajo 24 m con un cuello de ~100 m de grueso: según el momento y el ángulo se veía entero, plegado o «sin cuello».
- **Su recorrido, alrededor de los edificios-árbol** (`RECORRIDO_ANACONDA` en `site.ts`, r **880 m**, 5,5 km): por fuera
  de los árboles y de los dos icebergs. Entre los árboles no cabe (sus bases y troncos ocupan de 341 a 472 m bajo el agua,
  y en esa vuelta de ~2,6 km tampoco cabría su largo), ni entre los árboles y los icebergs (desde 505 m, quillas de 40 m).
  A 880 m su cuerpo sumergido deja **más de 30 m** a cada base, tronco e iceberg (también la deriva entera, y con «Escala
  de interiores» 1,5) y su largo ocupa el **65 %** de la vuelta: entre cola y cabeza quedan ~2 km (`cabeHolgada`, al menos
  un 30 % libre). **El largo no cambia** (3,6 km, 160 m de grueso: la cabeza tan ancha como la del pulpo, D26, con las
  proporciones reales). Pruebas: `mapa.test.ts`, `anaconda.test.ts`, `s1-anaconda.test.ts`. `ANILLO_ANACONDA` (318 m)
  queda como el agua entre casquetes y árboles que usan los marinos (T28, T41).
- **De su círculo al globo y a la isla** por un radio libre: al globo, por el canal más ancho cuyo radio no pasa por
  árboles ni icebergs (`holguraRadio`, margen 20 m); a dormir, por el radio libre más cercano al centro de la isla
  (`radioLibre`: la isla mira hacia el árbol «producción»). Deja el círculo con un giro de 160 m de radio (`giroDentro`,
  antes era una esquina en seco) y redondea el codo donde el canal tuerce hacia la boquilla.
- **El cuerpo se ve como cuerpo** (`bajoElAgua` en `s1-anaconda.ts`): lo que de ella está bajo el agua se dibuja, visto
  desde arriba, a la hondura de la superficie, y cuanto más agua hay en la línea de vista más toma el color y la luz del
  mar (y su niebla): el lomo claro, los costados hundiéndose en el azul. Su dibujo es el real: **40 manchas negras** en dos
  filas alternas por el lomo y una **fila de ocelos de centro claro** en cada costado, vientre amarillo (Reptiles of
  Ecuador: «36–45 dark brown or black blotches», «a lateral row of light-centered ocelli on a deep olive background»;
  `DIBUJO`). Cada anillo tiene un lado que acaba justo en la línea de flotación, así que el lomo fuera del agua es una
  franja de ~11 m con sus manchas, que se pisa como antes. De noche se ve apenas, como el mar. Bajo el agua, como todo.
- **El cuello, siempre igual** (`asomarse`, `s1-anaconda.ts`): el marco de cada anillo se lleva desde la cola sin giros
  bruscos; el cuerpo va siempre a la misma distancia bajo el lomo; el lomo sube 55 m por detrás del eje de la boquilla
  (`EJE`: así el cuerpo sube por el eje, como una serpiente que se alza con el lomo hacia atrás); la S y el giro a nivel
  tienen al menos 130 m de radio (`DOBLEZ`), el giro de abajo 41 m (su cuerpo, por fuera, ~110); el vaivén es siempre de
  lado; la cabeza va a nivel también en la boquilla (antes se inclinaba y asomaba los ojos). Prueba: ningún anillo se
  pliega ni da media vuelta respecto al anterior en toda la entrada y con la cabeza en el globo (`s1-anaconda.test.ts`).
- **Queda**: la cabeza sigue siendo la caja de la librería; al estar más lejos (880 m), desde los casquetes se ve con la
  niebla (empieza a 250 m); en ángulos muy rasantes, lejos, el costado sumergido tiene algún punteado contra el mar; el
  puente entre casquetes de D5 ya no existe (solo su radio de entrada cruza un canal).

  | Antes: «una línea» · Después: el cuerpo bajo el agua | Alrededor de los edificios-árbol | El cuello en el globo: antes · después |
  | --- | --- | --- |
  | ![cuerpo](../screenshots/s1-t47-cuerpo-antes-despues.jpg) | ![arboles](../screenshots/s1-t47-alrededor-arboles.jpg) | ![cuello](../screenshots/s1-t47-cuello-antes-despues.jpg) |

### Lista del 2026-12-08: los viajes de los animales y las madres que defienden (T28)

Decisiones D6 y D10 de [plan-2026-12-08.md](../plan-2026-12-08.md): «los animales marinos salen del globo (antes se
quedaban dentro, en un área pequeña: no es natural, nadan muchos km)… recorren el círculo imaginario que rodea la isla y
los casquetes de vez en cuando; salen a respirar y saltan. Los de los casquetes y la isla se mueven entre casquetes e
isla… ahora se pasean por los casquetes, isla y suben por los edificios-árbol hasta la cima donde se les deja comida
especial que es su favorita y les mantiene muy saludables». «Que las madres defiendan a sus crías.» Código:
`domain/viajes.ts` (puro: el camino con sus tramos andando, nadando, subiendo por el tronco o volando; el horario;
bucear y respirar), `data/viajes.ts` (los datos con fuente y los caminos), `application/wildlife.ts` (los mueve),
`data/conductas-escena.ts` (las acciones de la galería en escena) y la defensa en `fauna` ([fauna.md](fauna.md)).

- **Los marinos dan la vuelta al gran círculo** (desde T41 ya no: van por las orillas a la cima bajo el agua, ver la lista del 2026-12-09, noche): cada familia de ballenas, orcas, delfines, focas y morsas sale una vez
  por día del santuario (una hora) de su casa (el mar del centro o el globo: baja por el eje de su boquilla), sale por
  el canal abierto más cercano entre los casquetes (`CANALES`: 13,5°, 57,5°, 123° y 315,5°, calculados), da una vuelta
  entera al anillo de la anaconda (`ANILLO_ANACONDA`, unos 2 km, la mitad en un sentido y la mitad en el otro) y vuelve.
  En el mar bucean y salen a respirar como las reales (`BUCEO`): la jorobada 5 min bajo el agua (NOAA Stellwagen: «most
  deep feeding dives last four to six minutes»), la orca menos de un minuto y una sola respiración (McRae et al. 2024),
  la morsa de 2,7 a 7,2 min con 1–2 min arriba (USGS), la foca de Weddell 10 min (supuesto; aguanta hasta 45). Saltan
  la ballena (una de cada tres salidas, supuesto), la orca, el delfín y el pingüino de Adelia (marsopeo); la foca y la
  morsa no. En casa, en el mar, también bucean y respiran.

  ![Una jorobada salta en el gran círculo](../screenshots/s1-t28-salto-ballena.jpg)

- **Los terrestres viajan a la cima de los árboles**: cada familia (oso, renos, bueyes, liebres, zorros, lobos,
  pingüinos, emperadores; los petreles vuelan) va una vez al día, en fila (la madre delante de su cría), a uno de los
  dos árboles a unos 70° de su nido por el anillo, por turnos: anda por la mitad de su casquete, la isla y los
  casquetes de al lado, cruza a nado los canales y el mar hasta la base del árbol (todas estas especies nadan de
  verdad), entra por su puerta, sube nadando por el agua del tronco (ficción: el agua mágica, como la gente y los
  pingüinos) y sale a la cima, donde le espera su comida favorita (`COMIDA_FAVORITA`, real: el oso, grasa de foca —
  Stirling & McEwan 1975—; el reno, liquen de reno; la liebre y el buey, sauce ártico; el zorro, lemmings; el lobo,
  carne de buey almizclero; el Adelia y el petrel, kril; el emperador, peces de plata). Come cuatro minutos, en corro
  alrededor de su montón, y vuelve por el mismo camino. Los montones son modelos del catálogo (`comida-*`, grupo
  `comida-favorita`) en el techo de cada árbol, uno por especie que va. Si el reloj salta (cargar partida), el que
  quedó a medias vuelve a casa al momento.

  ![Los renos comen liquen en la cima de Servicios](../screenshots/s1-t28-cima-renos-liquen.jpg)

- **El iceberg varado, con rutinas** (pendiente de T30): sus pingüinos de Adelia bajan la rampa de nieve de tres en
  tres cada cuarto de hora, se tiran desde el pie de hielo, dan una vuelta nadando y marsopeando y vuelven a subir; sus
  dos focas del agua salen a descansar cinco minutos al pie de hielo y vuelven al agua.
- **Las madres defienden a sus crías** como las reales ([fauna.md](fauna.md) §Las madres defienden): la osa se planta
  delante del osezno y bufa a Doménica o a un macho; los bueyes forman el círculo; la morsa, la ballena, los pingüinos,
  la zorra, la loba y el petrel, cada una a su modo; el cazador deja la cría si la guardia es fuerte.
- **La galería en escena**: la ballena salta con la pose de «Salta y golpea con la cola», la osa amenaza con la de
  «Defiende a las crías», el reno come con la cabeza baja… (`data/conductas-escena.ts`).
- **No hecho**: el lomo de la anaconda sigue sin pisarse: los terrestres cruzan los canales a nado y no lo usan (está
  por fuera de los casquetes, a 314 m, y de adulta su lomo queda unos 15 m sobre el agua: haría falta una rampa).

### Lista del 2026-12-11: el pulpo se va al santuario 2; el cerdo y las gallinas (T63)

Decisiones D66–D67 de [plan-2026-12-11.md](../plan-2026-12-11.md): «el pulpo se moverá a sanctuary2 porque parece más
representativo del agua… en sanctuary1… los cerdos son muy inteligentes y también las gallinas, y encajan aún más con la
tierra además de ser animales que son torturados diariamente y merecen justicia y visibilidad».

- **El pulpo deja el 1**: no hay huevo en el globo ni pulpos en el mar; su código queda desenganchado para el 2
  ([pulpo-gigante.md](pulpo-gigante.md)). **El globo de agua sigue, solo para la anaconda** (su cabeza; ya no espera a
  nadie).
- **El cerdo gigante es la criatura emblema del 1**, con todo lo que tenía el pulpo: su hábitat (el **robledal del
  cerdo**, un anillo de robles gigantes con un nido de hierba y ramas en la isla de tierra; nueva área en Mapa / Áreas),
  su ciclo desde el embrión (114 días reales de gestación en su bolsa, en el nido), su vida de miembro (12 lecciones como
  un bebé y su jornada de tierra: guardia de la isla, arar los huertos de la isla Sur hozando, buscar setas, barro,
  cuidar de las gallinas), su HUD, su ajuste («Gestación del cerdo») y su partida. **8 gallinas** lo acompañan: escarban
  de día y duermen en las ramas bajas de los robles. Todo en [cerdo-gigante.md](cerdo-gigante.md).

### Lista del 2026-12-11 (08:24): fauna y flora al doble, tierra = hielo, la cobra (T70)

Decisiones D82–D83 de [plan-2026-12-11.md](../plan-2026-12-11.md): «puedes duplicar el tamaño de todos los animales…
y lo mismo con la flora… las islas de tierra deberían ocupar el mismo espacio que los casquetes y iceberg juntos; la
serpiente cuando sube la cabeza por el globo debería bailar como una cobra».

- **Animales y plantas de fuera, al doble** (`overrides.ts` `fuera`: animales ×2 con tope de 20 m, flora ×2 de la tundra
  y el abedul; dentro de los edificios todo sigue a escala). Los comederos y las rutas del mar miden con su escala
  (`viajes.ts` `escalaMar`).
- **La tierra ocupa lo que el hielo**: `CAP_SCALE.tierra` 1,1 → 1,34 (sus lóbulos ~110 000 m², los casquetes más los dos
  icebergs) y todo el anillo se abre `CRECE_D82` = 70 m hacia fuera (orilla de fuera de los casquetes, edificios-árbol y
  caminos de la anaconda). El mar del medio y el pie del globo salen más anchos; las ballenas se mudaron a las orillas
  de Norte y de la isla para no quedar bajo él.
- **La anaconda baila como una cobra** al asomar la cabeza en el globo (`domain/anaconda.ts` `bailaCobra`, `BAILE_COBRA`):
  se mece de lado a lado y dibuja un ocho, sola, sin flauta.

## El área polar (K6)

Berón (2026-12-15 22:47): «la idea de separar sanctuary1 en áreas sería tener el área polar y un área más
representativa de la tierra… Entonces de sanctuary1 se retiraría la isla y en su lugar lo ideal sería recrear glaciares
o casquetes o lo que sea que haya en los polos, lo más realista posible». La segunda área (un bioma de tierra) la hace
otro hilo; aquí, el área polar.

**Región (K8, 2026-12-16): el estrecho de Nares, Alto Ártico** (antes, K6: la bahía de Terra Nova, Antártida). Berón
(2026-12-16): «nos quedamos con el que tenga más animales, los que no vayan se guardan, pues existe la posibilidad de que
se creen nuevos biomas a futuro». Ganó el Ártico (cuenta abajo). En el juego: la **lengua flotante del glaciar
Petermann** (noroeste de Groenlandia, ~48 km desde 2012; Münchow et al. 2014, *J. Glaciol.* 60:489; suelta islas de
hielo tabulares, Falkner et al. 2011, *Oceanography* 24(3)) y, enfrente, una **costa libre de hielo** como la de
Ellesmere (parque nacional Quttinirpaaq, lago Hazen y Fort Conger; Parks Canada) con caribúes de Peary, bueyes
almizcleros, liebres, lobos y zorros árticos. Se eligió frente al glaciar 79N del noreste de Groenlandia porque allí el
caribú se extinguió hacia 1900. **Simplificación**: entre los dos los separa la cuenca de Hall (~50 km), aquí juntos; la
polinia del North Water queda al sur del estrecho.

**La cuenta (K8).** Todas las especies del área polar del 1 (tierra, hielo, mar y aire; fauna, ciclos, catálogos,
comidas y plantas), por región real:

| Región | Especies | Cuántas |
| --- | --- | --- |
| Solo Ártico | oso polar, morsa, reno (caribú), buey almizclero, liebre ártica, zorro ártico, lobo ártico; lemmings, almejas (*Mya*, *Serripes*, *Macoma*), sauce ártico, liquen de reno (*Cladonia*) | **11** |
| Solo Antártida | foca de Weddell, pingüino de Adelia, pingüino emperador, petrel níveo; kril antártico (*Euphausia superba*), pez de plata (*Pleuragramma*), austromerluza (*Dissostichus mawsoni*) | 7 |
| Las dos | ballena jorobada, orca | 2 |
| Ninguna (templada) | delfín mular | 1 |

Fuentes de las áreas: las fichas del catálogo de cada una (NOAA, AAD, IUCN, Parks Canada) y Wikipedia de cada especie.

**Lo guardado** (`fauna/data/morfologia/guardadas-polo.ts`, `GUARDADAS_POLO`): la foca de Weddell, los pingüinos de
Adelia y emperador, el petrel níveo (Antártida) y el delfín mular (templado) salen de la escena, del catálogo del área,
del plan y de las formas; sus morfologías, conductas, rasgos, ciclos, tratos y comidas (`COMIDA_MARINA_ANTARTICA`,
`COMIDA_FAVORITA_GUARDADAS`, `BUCEO_GUARDADAS`, `PER_HUMAN_GUARDADAS`) se quedan. **Cómo vuelven**: un bioma antártico (o
templado) nuevo los pone en su `NESTS`/catálogo y los quita de `GUARDADAS_POLO`; las pruebas (`glaciar.test.ts`,
`especies-en-escena.test.ts`, `formas.test.ts`) se ajustan solas a la lista.

**Sus pares árticos** (morfología, galería de conductas, rasgos, ciclo, etograma, trato y comida, cada uno con su fuente):
la foca de Weddell → **foca anillada** (*Pusa hispida*, guaridas en la nieve y respiraderos; presa del oso), el petrel
níveo → **gaviota marfil** (*Pagophila eburnea*, cría en nunataks y come carroña del oso), los pingüinos → **arao de
Brünnich** (*Uria lomvia*, cornisas y buceo), el delfín → **beluga** (*Delphinapterus leucas*). El emperador no tiene par.
La jorobada come kril ártico (*Thysanoessa*) y capelanes (Laidre et al. 2010); la orca, focas anilladas y morsas (Higdon
et al. 2012); al norte del estrecho la jorobada es rara (simplificación).

| Qué | Real (fuente) | En el juego |
| --- | --- | --- |
| La isla de tierra («Isla:») | Un glaciar de desembocadura que sigue flotando sobre el mar forma una lengua de hielo (Petermann: ~48 km) y, enfrente, costa sin hielo con tundra (Ellesmere) | Cuatro lóbulos son la **lengua del glaciar** (`Glaciar:` Lengua, Cabecera, Frente, Grietas; con morrena, nunatak y hielo azul) y cuatro la **costa libre de hielo** (`Costa:` Pradera, Lomas, Delta, Ladera; `isCoast`, área `hielo:Costa`): tierra con musgo, sauce ártico, dríada, saxifraga, charcas y algodón ártico (Parks Canada). Misma forma (`FRAME_DE`) |
| La tierra del Sur («Sur:») | Hielo fijo (*fast ice*) pegado a la costa o a una lengua de glaciar; las focas anilladas mantienen sus respiraderos y guaridas en él (Smith y Stirling 1975, *Can. J. Zool.* 53:1297) | **Hielo fijo** («Casquete Sur»), con sastrugi y montículos; la **grieta de marea** donde toca la lengua |
| El mar del medio | El estrecho de Nares y sus polinias (North Water, al sur) | El mar de las ballenas, sin hielo: jorobadas, orcas, belugas, focas anilladas y morsas |
| Frente del glaciar | Seracs (bloques entre grietas que se cruzan) y témpanos que se desprenden: *bergy bits* (1–5 m fuera del agua) y *growlers* (< 1 m) (Cuffey y Paterson 2010; WMO Sea-Ice Nomenclature) | Una fila de `serac` en la orilla que mira al medio y en el agua, delante, `bergy-bit` y `growler` |
| Grietas | Transversales al flujo donde el hielo se estira (Cuffey y Paterson 2010; Colgan et al. 2016) | `grieta-glaciar` de través, en escalones; más en el lóbulo «Grietas». Se pisan sin caer (simplificación) |
| Morrena central | Las laterales de dos corrientes de hielo que se juntan bajan juntas por el medio (Benn y Evans 2010) | `morrena-central` a lo largo del flujo en «Morrena» y «Afluente» |
| Nunatak y hielo azul | La cima de un monte que asoma del hielo (nidos de la gaviota marfil en nunataks, AECO); a sotavento, el viento barre la nieve y deja hielo azul (Bintanja 1999, *Rev. Geophys.* 37:337) | `nunatak-glaciar` (12 m) arriba del flujo y `hielo-azul` a sotavento |
| Sastrugi | En los glaciares polares también | Cada 24 m en la lengua y el hielo fijo (cada 12 en los casquetes; por el presupuesto de dibujo) |

**Simplificaciones**: la lengua se pisa a 25 cm del agua como los casquetes (una real asoma 10–50 m: el frente se
marca con los seracs) y cala lo mismo que ellos; las cuentas y los sitios de cada cosa son nuestros. Fuera la tundra
de la lengua (vuelve solo a la costa, K8) y los 6 abedules (`abedul-isla`).

**Lo que vivía en la isla, recolocado** (para Berón):
- La **anaconda** duerme con la cabeza en la primera orilla que encuentra, el glaciar o su costa (K8; antes, la de la isla).
- El **cerdo**: ya no tenía nido ni robledal en la isla (D85/D93: nace en el globo y nada en el mar); nada que mover.
- Los **maestros** (K8): su tiempo libre, en su forma gigante, en prados de la costa (`hielo:Costa`, `PRADOS` de
  `maestros.ts`), no sobre el glaciar.
- Los **animales de tierra** (K8): renos, bueyes almizcleros, liebres, lobos y zorros tienen sus nidos enteros en la
  costa libre de hielo (lo prueba `glaciar.test.ts`); el oso y el zorro salen también al hielo (cazan focas).
- El **Mapa**: las áreas `hielo:Glaciar` («La lengua del glaciar Petermann»), `hielo:Costa` («La costa libre de hielo
  (Ellesmere)») y `hielo:Sur`.

![El área polar del 1 en el Ártico (K8, iPhone 13): la costa libre de hielo con su tundra, el glaciar detrás](../screenshots/k8-polo-artico-s1.jpg)

## El Ártico al detalle (K9)

Berón (2026-12-16 04:17): «Se puede recrear el ártico a detalle, el globo de agua se retira y en su lugar se deja una
esfera de agua flotante con el tamaño suficiente para que quepa el cerdo hasta nacer, imagino que con eso se puede
decrecer mucho su tamaño y tenemos más área para que el ártico quede a detalle».

**La esfera** (`data/globo.ts`; el cálculo, en [cerdo-gigante.md](cerdo-gigante.md)): r 203 m (406 m; el globo, 560 m
con su base, que llenaba 6/10 del mar del medio), que **flota en el aire** sobre la polinia, con el fondo 48 m sobre el agua
(Berón 2026-12-16: «flota»; antes, posada con el fondo 16 m bajo el agua): el lechón baja nadando por el eje, sale por el
fondo y cae al mar, donde lo espera la anaconda; a la esfera se llega volando. No ocupa nada del mar: todo es del Ártico.

| Qué | Real (fuente) | En el juego |
| --- | --- | --- |
| La polinia | Agua abierta rodeada de hielo, como el North Water (Pikialasorsuaq) al sur del estrecho (Barber et al. 2001, *Atmos.-Ocean* 39:343) | El mar del medio, 97 m alrededor del eje de la esfera, sin hielo (`BANQUISA.polinia`); en su borde, **hielo en panqueques** (discos de 0,3–3 m con el borde alzado, WMO) |
| La banquisa | Hielo marino a la deriva; en el estrecho de Nares, de un año (0,3–2 m) y plurianual del mar de Lincoln (3 m o más, montículos redondeados, charcos drenados azules) (WMO; Kwok 2005, *GRL* 32:L24502) | `data/banquisa.ts`: témpanos pequeños de un año (20–40 m) y plurianuales (~34 m), placas de menos de 20 m (*ice cakes*), todos pisables (sus losas son suelos a ras del agua: ~0,2 m fuera, 0,4 los plurianuales) |
| Crestas de presión | El hielo que choca se rompe y se apila en una vela de 1–2 m (Timco y Burden 1997, *Cold Reg. Sci. Technol.* 26:65) | Una cresta de bloques rotos en dos filas sobre cada témpano de un año (hasta 1,5–1,9 m) |
| Leads | Aberturas en la banquisa; al helarse, **nilas** (costra oscura de hasta 10 cm); entre los témpanos, **brash** (fragmentos de menos de 2 m) (WMO) | El agua entre los témpanos; nilas en algunas, brash junto a otras. La **grieta de costa** (*flaw lead*, 26 m) junto al hielo fijo y las orillas, y un lead abierto por cada canal hasta el anillo (la anaconda entra por uno a recibir al cerdo; los marinos salen por ellos) |
| Charcos de fusión | En verano, sobre el hielo de un año (NSIDC, «melt ponds») | Azul claro sobre los témpanos |
| Ríos y lagos de fusión de Petermann | Ríos que corren a lo largo del flujo y lagos que se llenan cada verano en la lengua flotante (Macdonald, Banwell y MacAyeal 2018, *Ann. Glaciol.* 59(76):56) | `rio-supraglacial` en tramos a lo largo del flujo y un `lago-supraglacial` por lóbulo, menos en el frente |
| Rift | La fractura que cruza la lengua antes de soltar una isla de hielo (2010: 253 km²; 2012; Falkner et al. 2011; Münchow et al. 2014) | `grieta-rift` de través en el lóbulo «Frente» |
| Morrenas laterales | Derrubios de las laderas que el glaciar lleva por su borde (Benn y Evans 2010) | `morrena-lateral` donde la lengua toca la costa |
| Flora de Ellesmere | Sauce ártico, saxífraga púrpura, dríada, algodón, musgos y **amapola ártica** (*Papaver radicatum*) (Parks Canada, Quttinirpaaq) | La amapola ocupa uno de cada tres sitios de la dríada (al doble, como la flora de base) |
| Rocas y líquenes | Bloques erráticos con *Xanthoria elegans* (naranja) y *Rhizocarpon geographicum* (Parks Canada) | `roca-liquen`, tres por lóbulo de costa |
| Laderas | Canchales al pie de las laderas de los fiordos (French 2007) | `canchal` en «Ladera» y «Lomas», mirando al mar |
| Ríos de deshielo | Ríos trenzados sobre llanuras de grava (sandur) | `rio-fusion`: cinco tramos por el «Delta» hasta el mar |
| Suelo poligonal | Polígonos de cuñas de hielo en el permafrost (French 2007) | `suelo-poligonal`, uno por lóbulo |
| Icebergs | Las islas de hielo de Petermann: ~5 m fuera del agua, 30–50 m de grosor, superficie en costillas (WMO, «ice island»); se rompen en trozos al bajar por Nares (Crawford et al. 2018) | Los dos icebergs: 5,5 m (varado, toca el fondo de 40 m) y 5 m (a la deriva), con sus costillas azules cada 14 m; antes, tabulares antárticos de 30–32 m |

**Simplificaciones**: la banquisa es abierta (~3/10 del mar libre; en verano real, 0–10/10 según el viento); los
témpanos no derivan; las ballenas y la anaconda pasan bajo ellos donde no hay lead (las reales respiran en los leads);
los tamaños de las islas de hielo son los de un trozo, no los de una entera (kilómetros). Coste: +15 llamadas de dibujo y
los mismos triángulos (`tools/rendimiento-s1.mjs`, 2026-12-16: 345 llamadas y 444 000 triángulos en el mapa alto);
3 392 instancias del presupuesto de 3 500 (+122: 74 del hielo marino, el resto de la lengua y la costa; `rendimiento.test.ts`). Pruebas: `globo.test.ts`, `banquisa.test.ts`,
`glaciar.test.ts`, `iceberg.test.ts`, `mapa.test.ts`.

![K9 (iPhone 13): la esfera de agua con el cerdo a punto de nacer, sobre la polinia y su banquisa; a la izquierda, la lengua de Petermann y la costa](../screenshots/k9-esfera-banquisa-s1.jpg)

![K9 (iPhone 13): témpanos de un año con sus crestas de presión y charcos de fusión](../screenshots/k9-tempanos-s1.jpg)

![El área polar del 1 (iPhone 13): el frente de seracs y las grietas de la lengua del glaciar; el nunatak con su hielo azul](../screenshots/k6-glaciar-s1.jpg)

## El hielo como se ve (2026-12-17)

Berón (2026-12-17): «parece que el glacial no es realista, estoy buscando fotos y son muy diferentes, puedes
recrearlas?», con cinco fotos del Ártico. Datos en `data/hielo-glaciar.ts` (prueba `hielo-glaciar.test.ts`); dibujo en
`adapters/three/s1-hielo.ts` (prueba `s1-hielo.test.ts`), una llamada desde `src/sanctuary-one.ts`.

| Foto | Real (fuente) | En el juego |
| --- | --- | --- |
| 1. Iceberg gastado en agua quieta | Estrías verticales del agua de fusión, facetas en escalones, muesca de las olas en la línea del agua (Wikipedia, «Iceberg»); blanco donde hay burbujas, azul el hielo sin ellas (ECCC; NOAA) | Paredes estriadas y escalonadas, muesca azul oscura, nieve en lo que mira arriba, azul más hondo en los surcos; el mar refleja el cielo a lo lejos (Fresnel) |
| 2. Icebergs con arcos, turquesa alrededor | Formas de ECCC: dique seco (la ola corta una U) y otros; el hielo bajo el agua se ve turquesa | `dique`: dos cuernos con su ranura y, en los impares, un arco; un halo turquesa sobre el agua alrededor de cada iceberg, témpano e isla |
| 3. Banquisa con charcos y montes de cima plana | Charcos de fusión turquesa (NSIDC); Svalbard: rocas sedimentarias horizontales, montes de cima plana con repisas (Norwegian Polar Institute) | Témpanos con bordes rotos y charcos turquesa; montes oscuros con nieve en cada repisa |
| 4. Icebergs angulosos, brash y growlers | Clases de tamaño y forma de ECCC (growler < 1 m, bergy bit 1–5 m, pequeño 5–15 m, mediano 16–45 m; pináculo, cuña, cúpula, bloque, tabular) | 14 icebergs de 9–42 m en el mar abierto (540–1 150 m del centro), cada uno con 20–50 trozos de brash, growlers y bergy bits; el calado por la relación de ECCC, hasta el fondo de 40 m |
| 5. Fiordo con picos nevados | Spitsbergen, «montañas puntiagudas» (Barentsz, 1596) | Anillo de montes a 2,9–3,5 km: mesetas y picos de 300–560 m, y el campo de hielo blanco hacia donde viene el glaciar |

También: las islas de hielo (varada y a la deriva) con paredes estriadas y su muesca (solo hacia dentro: sus cubiertas
y sólidos no cambian), y los seracs, bergy bits y growlers del frente esculpidos. **Nuestro**: dónde está cada iceberg,
sus medidas dentro de su clase, los colores exactos y la altura de los montes (los reales miden 500–1 700 m y están a
10–20 km). **Simplificaciones**: los icebergs no se derriten ni vuelcan; un solo sólido por iceberg (se rodean nadando y
se llega volando); no hay reflejos de los objetos en el agua (solo el del cielo); la niebla se abre a 500–2 600 m (antes
250–1 400) para verlos. Coste (iPhone 13): +5 llamadas de dibujo y unos 120 000 triángulos (icebergs fundidos en una
malla, trozos y halos instanciados, montes en una malla); sin sombras ni render targets.

Capturas (iPhone 13): `docs/screenshots/hielo-*.jpg` (1 bloque, 2 arco, 3 banquisa, 4 pináculo, 5 frente del glaciar).

## La protección del santuario (O7b)

Berón (2026-12-16 17:37): «cada sanctuary debe tener su protección natural/artificial… van en escalada de modo que
alguien que se acerque va sintiendo el movimiento y evita acercarse más, de ese modo ningún animal es afectado». La del
1 es **natural**, con el límite escalonado común de todos los santuarios (`modules/protecciones`, el mismo del fondo
del 2):

| Área | Protección | Real (fuente) | Nuestro |
| --- | --- | --- | --- |
| El hielo (estrecho de Nares) | **El piteraq**: la nieve empieza a correr y a girar en remolinos de nieve; luego la ventisca empuja de vuelta, en tierra, en el agua y en el aire | El piteraq, viento catabático que baja del casquete de Groenlandia, 50–80 m/s (Tasiilaq 1970, ~90 m/s; Wikipedia, Piteraq); el viento encauzado por Nares (Samelson y Barbour 2008, *Mon. Wea. Rev.* 136:4746); remolinos de nieve (Wikipedia, Dust devil) | Su anillo y su fuerza (hasta 80 m/s) |
| La sabana | **Remolinos de polvo y el haboob**: tolvaneras cada vez más grandes y, detrás, el muro de polvo; sustituye a la pared invisible de su borde | Remolinos de polvo de hasta 90 m de ancho y más de 1 km de alto (Wikipedia, Dust devil); el haboob (Wikipedia, Haboob). Un río habría cortado la migración | Su anillo (un cuadrado de esquinas redondas, forma 6, para que quepan los kopjes de Moru) y su fuerza |

- **En escalada** (`ProteccionViva`): pasada la calma, una banda de **aviso** (300 m en el hielo, 250 en la sabana) que
  la mece (la cámara se balancea) y la empuja hasta 0,6 m/s (menos que andar, 1,6: se nota y se sigue); luego una banda
  (500 m) que empuja cada vez más y la devuelve (80 m/s al 90 % de la banda y, O17, sin tope después: nunca se llega al límite). Cada paso, un **mensaje en la
  esquina** («es el piteraq, la protección del santuario… Los animales no pasan de aquí»). Empuja por el mundo andable
  (nunca dentro de un sólido) y, volando, su vuelo.
- **Se ve** (O17, la tormenta del borde: ver
  [emblemas-y-protectores.md](emblemas-y-protectores.md#o17-2026-12-16-la-tormenta-del-borde-filtro-de-cámara-y-empuje-que-nunca-deja-llegar)):
  la pantalla se llena de ventisca (nieve en el hielo) o del polvo del haboob (la sabana), y la corriente de motas
  alrededor de ella; las columnas que giraban, fuera («se ve irreal»).
- **Ningún animal entra** (`protecciones/data/protecciones.test.ts`): la calma del hielo llega a 1 400 m (la anaconda en
  su recorrido, lo más lejano, a ~1 210 m con la S de su baile, O10; la fauna en una hora de vida con sus viajes, todo lo construido); la de la
  sabana, a 6 650 m (el deinoterio, 5 576; Moru, 6 555; todos los sitios y la migración); el tope de la sabana, dentro de
  su terreno.

## Casquetes

Los casquetes son la distribución de Cold Sanctuary (`PolarLandscapeBuilder.Islands`: círculos que se solapan, ficción
del juego): hielo flotante en una laguna con edificios encima. Lo que no era real y se ha corregido (2026-11-20):

| Antes | Real | Ahora |
| --- | --- | --- |
| Placa blanca de 1,5 m con 25 cm fuera del agua (17 %) | El hielo marino (densidad ≈ 0,9) flota con una décima parte fuera; el hielo fijo de varios años tiene 2–4 m | 2,3 m de hielo azulado bajo 30 cm de nieve, 25 cm fuera del agua |
| Superficie lisa | El viento talla la nieve en sastrugi, crestas de 0,1–0,5 m alineadas con él (Filhol y Sturm 2015) | Sastrugi cada ~12 m en todos los casquetes, a lo largo del viento del suroeste |
| Solo crestas de presión en los lóbulos «Bosque» | La presión entre placas deja crestas y montículos de hielo roto (*hummocks*) en los bordes ([Pressure ridge](https://en.wikipedia.org/wiki/Pressure_ridge_(ice))) | Hummocks en el borde de cada casquete |
| — | Donde el hielo fijo toca la costa, la marea lo rompe en una grieta paralela a ella (*tide crack*, WMO Sea-Ice Nomenclature) | Grieta de marea donde el hielo fijo toca la lengua del glaciar (K6; antes, la isla de tierra) |

Siguen siendo ficción, y así se marcan: que haya edificios sobre hielo flotante y la forma de círculos de los casquetes.
Desde T27 (2026-12-08) cada casquete está agrandado y puesto en un anillo alrededor del mar (ver la lista de ese día).

## Nubes (D8, 2026-12-08)

Berón: «nubes en los santuarios 1 y 3». Estratocúmulos (capa rota a 1 000–1 240 m) y altoestratos (láminas a 2,2–2,5 km),
las nubes reales de la costa antártica, a la deriva, teñidas por el día y la noche; una llamada de dibujo y ~20 000
triángulos. Detalle, fuentes y coste: [nubes.md](nubes.md).

## Icebergs (D9, 2026-12-08)

Berón: «el iceberg del santuario 1 no está habitado. Averigua si es por la altura o por el modelo, hazlo como un iceberg
real y habítalo». **Causa**: no era la altura (24–30 m; uno real tiene más) sino el modelo y su uso: una caja con una
losa encima, un solo color, pared vertical por todos lados **sin camino arriba** (ni rampa ni suelo en la cima: solo un
sólido) y sus 4 visitantes quietos **en el agua** a 12 m de él; ningún nido ni animal arriba.

Ahora (`data/iceberg.ts`, con pruebas en `iceberg.test.ts`):

| Qué | Real (fuente) | En el juego |
| --- | --- | --- |
| Tamaño y francobordo | Tabular antártico recién partido: 200–400 m de grosor, 30–50 m fuera del agua ([Britannica](https://www.britannica.com/science/iceberg)); la barrera de Shackleton, 32–34 m (Fretwell et al. 2014) | Varado 220 × 150 m y 32 m fuera; a la deriva 180 × 120 m y 30 m. La quilla llega al fondo del mar del santuario (40 m): **simplificación**, uno real baja ~200 m |
| Forma | Cima casi plana, paredes verticales, bandas horizontales, largo/alto > 5:1 ([SSEC](https://www.ssec.wisc.edu/sose/tutor/iceberg/define.html)) | 15 bloques partidos con el borde dentado, tres bandas por bloque que buzan un poco, casquete de neviza de 3–6 m, 6 grietas en la cima |
| Color | Blanco por la nieve con burbujas; azul el hielo sin ellas, en la línea del agua y bajo ella ([NOAA](https://oceanservice.noaa.gov/facts/iceberg-color.html)) | Nieve blanca arriba, pared blanco-azulada, bandas azules, franja azul de ola, azul hondo bajo el agua, grietas azul oscuro |
| Camino arriba | Los emperadores suben a la barrera por «una rampa de hielo poco empinada», arroyos de hielo que entallan el acantilado y ventisqueros pegados a él ([Fretwell et al. 2014](https://doi.org/10.1371/journal.pone.0085285)) | Pie de hielo junto al agua (25 cm fuera: se sale nadando) y una rampa de nieve de ~17° por un arroyo de 18–20 m de ancho hasta la cima |
| Fauna (K8) | Los araos de Brünnich y las gaviotas marfil se posan en el hielo y bucean en su borde (AECO; Gaston y Hipfner 2000); las focas anilladas descansan en el hielo (Smith y Stirling 1975); los icebergs atraen aves y kril (Smith et al. 2007, *Science*) | Por iceberg: colonias de araos en la cima (10 + 4), 6 gaviotas marfil posadas, araos en la rampa y el pie, focas anilladas en el pie y en el agua (las cuentas son nuestras). Desde K9 son islas de hielo de Petermann: 5,5 y 5 m fuera del agua, con sus costillas ([El Ártico al detalle](#el-ártico-al-detalle-k9)); lo de arriba sobre 30–50 m de francobordo es de antes |

El **varado** se recorre: sus cubiertas son suelos (`decks` del modelo) y sus paredes sólidos con el arroyo abierto;
Doménica sale del agua al pie de hielo y sube andando (lo prueba `iceberg.test.ts`). Sus colonias merodean por la cima y
el pie (sin ciclo de vida: no entran en la caza); desde T28 sus aves (ahora araos) bajan la rampa y se tiran al agua y sus focas
salen a descansar al pie de hielo (lista del 2026-12-08, T28). El **de la deriva** no se pisa (sus suelos tendrían que moverse con
él); sus animales van quietos encima y viajan con él. Los dos están fuera del anillo de los árboles a la distancia que
deja 40 m a cada tronco y 30 m a cada casquete (`clearRadius`): si la isla o los casquetes se mueven o crecen, los
icebergs y la deriva los siguen. Capturas: [iceberg-s1-habitado.png](../screenshots/iceberg-s1-habitado.png),
[iceberg-s1-pie-y-rampa.png](../screenshots/iceberg-s1-pie-y-rampa.png).

## Cambios a gran escala

Todo lo que se ve es una **instancia de un modelo del catálogo**, y cada modelo tiene `category` (máquina, mueble,
utensilio, animal, persona, naturaleza, edificio, terreno…) y `group` (p. ej. `gimnasio-placas`, `cocina-franjas`,
`frutales`, `flora-tundra`). Los arreglos se escriben en **un solo archivo**, `src/modules/sanctuary-one/data/overrides.ts`:

| Arreglo de Berón | Regla |
| --- | --- |
| «Todos los animales un 20 % más grandes» | `categoria: { animal: { escala: 1.2 } }` |
| «Las máquinas de placas en otro color» | `grupo: { "gimnasio-placas": { color: 0x335577 } }` |
| «Quita las toallas» | `modelo: { "gym-toallas": { oculto: true } }` |
| «Cambia cada Smith por una jaula» | `modelo: { "gym-smith": { cambiarPor: "gym-jaula" } }` |
| «Más espacio entre los muebles de todos los pisos del Entrenamiento» | `edificio: { entrenamiento: { separacion: 1.2 } }` |
| «Solo en el restaurante» | `piso: { "servicios:piso-1": { separacion: 0.9 } }` (y `piso[…].modelos[id]` para un modelo de ese piso) |
| «Todos los humanos más altos / Kushal con otra ropa» | `personas: { todas: { altura: 1.05 }, nombres: { Kushal: { ropa: 0x884422 } } }` |

Gana la regla más concreta, campo a campo: categoría < grupo < modelo < edificio < piso. Cambiar la entrada del
catálogo (tamaño, piezas, color) cambia todas sus copias; un piso es una lista de datos en `data/floors/<edificio>.ts`.

## Rendimiento

El móvil tiene que seguir jugando tras cada cambio (Berón, 2026-11-22). Dos controles:

- `data/rendimiento.test.ts`, en cada prueba: instancias (≤ 3 500), piezas dibujadas (≤ 32 000), sólidos (≤ 14 500), aguas (≤ 2 000), caras del globo (≤ 15 000) y sólidos que mira el paseo en un sitio (`WalkIndex.near`, ≤ 3 600). Lo medido el 2026-11-22 está en el test.
- `tools/rendimiento-s1.mjs`, en vivo (vista del iPhone 13): llamadas de dibujo (≤ 500), triángulos (≤ 550 000) y fps en el inicio, el mapa desde arriba, el globo por fuera, bajo el mar a 3, 12 y 30 m y dentro del globo; `--shots` guarda una captura de cada vista. En la nube va con SwiftShader: sus fps solo se comparan consigo mismos.

Si algo pasa un presupuesto, se mira en vivo antes de subirlo.

## Arquitectura (código)

| Pieza | Archivo | Qué |
| --- | --- | --- |
| Catálogo | `data/catalog.ts` + `data/models/*.ts` (base, entrenamiento, servicios, ciencias, produccion, residencia, campos, paisaje) | Una entrada por modelo: categoría, grupo, tamaño real, color, forma (o `parts`: cajas como `KitchenProps.C`), realidad y fuente; `walkThrough` para lo blando (colchón, hierbas) |
| Pisos | `data/floors.ts` + `data/floors/*.ts` | Cada piso: `{modelo, x, z, giro}` en el marco del piso (x a lo ancho, +z lejos del tronco), copiado de su `Furnish*`; `packFloor` = `PackFloor` de Research.cs; `floors/puntas.ts` las puntas |
| Reglas | `data/overrides.ts` | Cambios a gran escala (arriba) |
| Sitio | `data/site.ts` | Lóbulos, laguna, torres con sus pisos (`furnish`), nidos y personal |
| Paisaje | `data/paisaje.ts`, `data/iceberg.ts` | Casquetes silvestres (WildCaps.cs), tundra, icebergs tabulares (§Icebergs) |
| Disposición | `data/layout.ts` | Mundo andable (`walk.ts` del S3), instancias, áreas, puertas por piso (`doorFor`: la más cercana a 5 m con paso libre), anillos, puntas |
| Jornada | `domain/motion.ts`, `data/jornada.ts` | Merodeo de animales, horario de `WorkdayDirector`, rutas reales (puerta → tronco → hielo/mar → tronco → piso) |
| Rejilla | `data/walk-index.ts` | El mundo de paseo por celdas de 32 m (8 000 sólidos): cada paso mira solo alrededor |
| Población | `domain/population.ts` | `PopulationPlan` portado |
| Dibujo | `src/adapters/three/s1-models.ts` | Un `InstancedMesh` por modelo (y color de regla); los animales que merodean se mueven por instancia |
| Escena | `src/sanctuary-one.ts` | Andar/nadar, vista 1ª/3ª, reloj, personal, ventana de Áreas |
| Compartido con el santuario 3 y las naves | `ui/game-pad.ts`, `ui/interaction.ts`, `application/free-walk.ts` (en `aerial-sanctuary`), `adapters/three/walk-look.ts`, `adapters/three/interior/reto-focus.ts` | Mandos de la Switch, botón naranja y elección de reto, andar/correr/saltar/trepar/caer/nadar, poses y vista bajo el agua, el foco del reto (2026-11-19: un solo sistema para todos los niveles) |

## Estado (2026-11-18)

| Parte | Estado |
| --- | --- |
| Casquetes, isla de tierra, mar y laguna | Hecho (rejilla de 5 m; Cold Sanctuary usa 2,5 m) |
| 6 edificios-árbol con troncos, puertas, pisos, ramas, puntas y anillos | Hecho |
| Pisos amueblados | **Todos los que Cold Sanctuary amuebla**: Entrenamiento 16, Servicios 8 (con anillos), Ciencias 5, Producción 6, Árbol de los Campos 4, Residencia 6 (plaza con el ring de almohadas y 30 habitaciones). Los 3 pisos libres de Ciencias siguen libres |
| Ballet y dojo | En obras (andamio y material); su acabado está en el grupo `obra-acabado`, oculto por regla |
| Puntas | Frutales en maceta (uno de cada especie de `FruitCare.All` y otra vuelta); en el Árbol de los Campos, el bancal de su gremio |
| Paisaje | Crestas de presión, ventisqueros, nunataks con liquen y descansaderos en los lóbulos «Bosque»; musgo, sauce ártico, dríada y charcas con algodón ártico en la isla; los dos icebergs tabulares habitados (§Icebergs) |
| Fauna | 13 especies en sus nidos; merodean por su territorio |
| Personal | 29 personas siguen la jornada (8–9 entrenamiento, 9–11 tareas, 11–12 comida, 12–14 tareas, 14–15 entrenamiento, 15–16 tareas, libre, a las 22 a dormir en su cama) por rutas reales |
| Reloj | El día de Cold Sanctuary: 60 min reales (`S1_DAY_REAL_S`); empieza a las 7:48. La hora sale arriba |
| Áreas | Ventana Mapa con los lugares de interés (pisos, cima, casquetes, mar y globo; sin bases ni anillos) en los chips del 2 y el 3, el plano de cada lugar y el retrato de cada personaje; «Ir» la lleva por el camino real (o teletransporte si se eligió en sus ajustes); «Ir» a un personaje con teletransporte, frente a él y siguiéndolo (T127, [areas.md](areas.md#el-1-como-el-2-y-el-3-t127-2026-12-15)) |
| Misiones de jornada | Diseño en [misiones-y-jornada.md](misiones-y-jornada.md) §3 |

## Simplificaciones (para la lista de arreglos)

- Los equipos son piezas con la huella y la altura reales; desde la exportación de Unity ninguno de laboratorio,
  hospital, gimnasio, cocina ni huerto vertical es ya una caja (`models/ciencias-detalle.ts`, `models/detalle.ts`,
  `models/gimnasio-detalle.ts`, `models/cocina-equipo.ts`).
- La Mecánica: Cold Sanctuary solo pone sus aseos; aquí es un taller real de tractor, barca y submarino
  (`models/mecanica.ts`, distribución nuestra).
- Ballet y dojo están terminados (sin la obra de Cold Sanctuary), con sus retos de barra y de saco.
- Sin la máquina de virtualización (microcosmos) de las salas: es ficción del backlog.

## Distribución nuestra (no sale de Cold Sanctuary)

- La puerta de cada piso: la más cercana a 5 m del eje de su cara con paso libre (Cold Sanctuary: `pickDoors`).
- El puesto de trabajo de cada persona: reparto fijo por turno sobre 15 pisos de trabajo, hasta portar `WorkRoster`.
- Los pasillos de 1,6 m en el primer huerto vertical (con 2,1 no caben sus extras).
- La colonia de petreles níveos en el casquete Norte salvaje; el viento dominante del suroeste.
- Todo el personal vive en el santuario 1; Doménica empieza en la puerta del gimnasio.

## Siguiente

1. La lista de arreglos de Berón (en `overrides.ts` cuando sean a gran escala).
2. La exportación de Unity: compararla con nuestros pisos e investigar para superar a Cold Sanctuary, piso a piso.
   Hechos todos los pisos (restaurante, hospital, laboratorios, carne cultivada, producción, gimnasio, yoga y salas de
   entrenamiento, cría, veterinario, residencia). Herramienta: el `.jsonl` de la rama `codeship-export`.
3. La fachada de fotobiorreactores está completa (arpas del tronco, quillas bajo las ramas, bombas y cuadro); el iceberg a
   la deriva es sólido donde está.

## Los edificios en el santuario 3 (2026-11-28)

Berón: «tomar los de sanctuary1 y migrarlos tal cual dentro de la montaña». `data/layout.ts` `buildTowers(towers, k, o,
{ sky })` construye solo los edificios-árbol (pisos, muebles, troncos, anillos, bases, cimas y estaciones; sin casquetes,
mar, globo, animales ni personal) y `buildS1Layout` usa las mismas piezas (`stationsOf`). El santuario 3 lo llama con
los edificios de `TOWERS` desplazados al centro de su nave y dos edificios más para sus pisos de entrenamiento
(`TowerSpec.square`: un piso crece a la medida de su sala); `adapters/three/s1-models.ts` `buildS1Scene` los dibuja allí
sin globo y con el lago como mar (`{ globe: false, sea }`). `carpetStations(w, skyWay)` acepta el cielo de la nave.
[montana-hueca.md](montana-hueca.md).

## El Wendigo, guardián del glaciar (Berón 2026-12-17 10:20)

> **Retirado como gigante (Berón 2026-12-17 21:03)**: ahora es un **héroe de 3 m** que anda por el casquete de los osos
> ([macrocosmos.md](macrocosmos.md) §6); la anaconda vuelve a recibir al cerdo (`GUARDIAN_DE_EMBLEMA_S1 = "anaconda"`).
> Lo de abajo describe la opción `wendigo` del cambio (el gigante), que queda en el código sin usarse.

«Wendigo será el guardián… respetar la escala de la anaconda… puede también volar… agrégale una cola». Ficción (el
folclore algonquino y la imagen de Berón): cráneo de ciervo con astas anchas, melena negra, piel rojiza y demacrada con
costillas, brazos larguísimos con cuatro garras, patas digitígradas, taparrabos raído y una cola larga con mechón. Mide
4,6 m (el largo de una anaconda adulta) × la escala de la anaconda guardiana (≈776) ≈ 3,6 km
(`modules/sanctuary-one/data/wendigo.ts`, `adapters/three/wendigo.ts`). Anda por el mar alrededor del santuario (radio
2,7 km) y cada 150 s vuela 90 s con el grimorio. Desde R9 (abajo) es quien recoge al cerdo: anda el anillo de la anaconda (950 m).

### R9: el Wendigo recoge al emblema (Berón 2026-12-17 11:25)

«En el glacial el nuevo guardián sería quien recoge al emblema, se supone que debemos poder hacer cambios fáciles entre
emblemas y guardianes». **Un solo dato** decide quién recibe al cerdo: `GUARDIAN_DE_EMBLEMA_S1` en
`modules/sanctuary-one/data/guardian-emblema.ts` (`"wendigo"`; `"anaconda"` la devuelve). Lo siguen solos: el censo
(`PROTECTOR_S1`), la guardia común y la pareja K2 (`fauna/application/guardias.ts`: `GUARDIAS_S1`), el guardián de la
escena (`adapters/three/guardian-s1.ts`: la interfaz `GuardianS1` —cabeza, `enGuardia`, `recibe`, `pisos`, `lleva`,
`update`, `que`, `linea`— que cumplen la anaconda y el Wendigo), la portada de carga, los catálogos y las pruebas. El que
no se elige no está en el glaciar (la anaconda vive en la selva).

| Qué | Cómo (nuestro, ficción) |
| --- | --- |
| Su guardia | `domain/wendigo.ts`: anda el anillo de la anaconda (950 m, dentro de la calma del piteraq) a 40 m/s (Froude: un gigante anda más rápido, al acecho), una vuelta cada ~149 s; su cuerpo en el mar, la huella de sus pies (una zancada, 0,45 × 3,6 km); los cerdos nadan tras sus talones |
| Recibir | Cuando el cerdo va a nacer (`vaARecibir`), sigue andando hasta su sitio más cercano a la esfera (`recepcionDe`, el de la prueba común) y espera de rodillas, la mano tendida bajo ella (sus brazos miden ~1 km); el cerdo nace solo con él esperando; luego sigue su ronda. No vuela mientras recibe |
| Su figura de la librería | `fauna/data/morfologia/wendigo.ts` (el retrato de «Personajes»), seis conductas (`conductas-wendigo.ts`) y su comida (en el cuento, un hambre que no se sacia; aquí, come lo de todos) |

Prueba: `domain/wendigo.test.ts`; la guardia y la pareja, `fauna/application/guardias.test.ts` (sin nombrar al guardián).

## El polo de nuevo (2026-12-17 11:25)

Berón: «en el glacial pedí que se reconstruyera de 0, pero parece que se han conservado casquetes y se ven planos o
irreales en comparación a las nuevas estructuras… se puede proceder a poner en el centro las estructuras de las
imágenes como las montañas… primero se recrea el polo y luego se posicionan los edificios-casa y globo de agua».
Primer paso (R12): recrear el polo. Segundo (R13): las montañas mayores y como las fotos, con todo alrededor.

| Qué | Real (fuente) | En el juego |
| --- | --- | --- |
| **Las montañas del centro** (`data/macizo.ts`, dibujo `adapters/three/s1-polo.ts`; R13 rehízo el «monte de tarta» de R12) | Spitsbergen, «montañas puntiagudas» (Barentsz 1596): picos y crestas tallados por glaciares; capas sedimentarias horizontales que dejan repisas con nieve (Norwegian Polar Institute, «Geology of Svalbard»); llano costero al pie (strandflat: Larsen y Holtedahl 1985); el glaciar que baja por un lecho empinado se rompe en seracs y acaba en un frente que se desprende (Cuffey y Paterson 2010) | Seis picos de alturas distintas (≈65–125 m) con crestas de ruido «ridged», sin anillos ni simetría, al oeste y suroeste de la esfera: tres islas de montaña (suroeste, oeste, noroeste) con estrechos entre ellas, ~40 000 m² y ~400 m de punta a punta. Roca oscura en bandas, nieve en repisas, cumbres y corredores; llano costero nevado con pie de hielo; un glaciar desde el circo entre los dos picos del suroeste, en seracs, hasta un frente azul de ~15 m sobre la polinia. Su altura se calcula una vez en una rejilla de 3 m (`rejillaMacizo`) y de ella salen el dibujo, el suelo (`sueloMacizo`) y las cajas (`solidosMacizo`): se anda donde se ve. **Se pisa** su llano y sus repisas (≤ 30°); a las cumbres se sube volando. Área del Mapa `hielo:Macizo`, «Las montañas del centro» (se llega al llano junto al frente) |
| **Dónde caben** (`espacio`) | — | Dejan libres: la polinia (+8 m), las vías abiertas de los canales (`data/canales.ts`, sacadas de `banquisa.ts`: 30 m a cada lado; cierran solo la entrada del canal oeste, 169°, que es su estrecho; la de la anaconda, 122,5°, queda abierta y lo vigila `s1-anaconda.test.ts`), las orillas de dentro por donde nadan los marinos (46 m medidos como `viajes.ts`), sus casas y las belugas (su radio + 20 m), lo que suelta el frente del glaciar y los casquetes (28 m). Bajo la esfera, a 20 m o más de ella (`techo`). Al este, la banquisa y el agua abierta (asimetría) |
| **Los edificios-árbol y la esfera** (R13) | — | Se quedan donde estaban: ya rodean a las montañas (anillo de casquetes, anillo de los marinos, árboles en el borde con su base negra, Berón 2026-11-21) y la esfera sigue sobre la polinia (la recepción del Wendigo, la anaconda si vuelve, la calma del piteraq no cambian). Comprobado: ninguna cosa del santuario cae en las montañas, ningún viaje de animal las cruza ni el agua de un marino las toca (`macizo.test.ts`) |
| **Los casquetes, por su contorno real** | El hielo fijo y la banquisa tienen bordes rotos, una muesca de las olas en la línea del agua y el pie azul bajo ella; en el borde, crestas de hielo roto (WMO Sea-Ice Nomenclature) | Fuera las cajas de 5 m con borde en escalera: el contorno de sus lóbulos (marching squares), con cornisa de nieve, muesca, pie azul que asoma bajo el agua y montones de hielo roto en el borde; la costa, con su talud de grava y roca y cantos. Los suelos que se pisan son los mismos (a 0 m) |
| **Hummocks y sastrugi** | Bloques de hielo roto apilados; crestas de nieve talladas por el viento (Filhol y Sturm 2015) | Esculpidos (antes, cajas) |

**Nuestro**: el sitio, los picos y las alturas de las montañas (los reales miden 500–1 100 m); la forma de las crestas.
**Simplificaciones**: caben bajo la esfera (que flota a 160 m) y en el agua que dejan los demás, así que son bajas para
Spitsbergen; la banquisa se queda con el norte y el este del mar del medio (menos témpanos: `banquisa.test.ts`); los
casquetes siguen asomando 25 cm. Coste: +5 llamadas de dibujo (−3 de las cajas), ~9 400 triángulos de montaña, ~400
cajas de choque, ~0,2 s de carga (la rejilla, una vez).

Capturas (iPhone 13): `docs/screenshots/polo-macizo.jpg` (desde el sureste), `polo-glaciar.jpg` (el frente sobre la
polinia, desde el este), `polo-noche.jpg`; de R12, `polo-casquete.jpg`, `polo-wendigo-recibe.jpg`.
