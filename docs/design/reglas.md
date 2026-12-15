# Reglas de diseño de Codeship (canon del diseñador)

Estas son las reglas que Berón ha ido fijando. Son **generales y sin excepciones**: cada rama las cumple al implementar, y cada revisión las comprueba con la lista del final. Si una regla choca con otra, se pregunta al diseñador; no se inventa una excepción. Si algo concreto no le gusta al verlo en vivo, lo pedirá él.

Reglas de edificios y pisos, indexadas: [edificios-y-pisos.md](edificios-y-pisos.md). Detalle y fuentes: [ux-acciones.md](ux-acciones.md), [escala.md](escala.md), [naves-reales.md](naves-reales.md), [soporte-vital.md](soporte-vital.md), [viaje-a-una-tarea.md](viaje-a-una-tarea.md).

## 1. Realismo

1. **Naves, estaciones, interiores y procesos son reales** o están en desarrollo para un lanzamiento: nodriza = Starship, módulo = Apollo LM, sonda = Juventas, estación = segmento estadounidense de la ISS. Cada dato lleva su fuente y su etiqueta: real, en desarrollo, licencia o ficción.
2. **Lo único ficticio** es el comportamiento de los asteroides: sus mentes y el duelo, la ira, la persecución, el viaje propio, los niveles y nano_net. Las importaciones también se quedan. En el santuario 3, las áreas que vienen de Cold Sanctuary conservan toda su magia (edificios-árbol, submarinos; las alfombras se retiraron del 3 por D42: allí se vuela con el hechizo); su isla de entrenamiento es real.
3. **Todo lo demás ficticio queda parado** tras `REAL_ONLY` y apuntado en [pendientes.md](../pendientes.md): anillos, granjas, santuario, animales no volados y dique seco.
4. **Soporte vital real (ECLSS)**. Se consume solo donde está la tripulación. Las averías tienen causa (desgaste, obstrucción, contaminación); nunca son al azar.
5. **Los componentes y las naves llegan por importación** desde la Tierra. En el espacio solo se imprimen piezas pequeñas, como en la ISS. Se empieza con el componente de menor capacidad de cada tipo.
6. **Cada santuario recrea el bioma de un elemento** (Berón, 2026-11-20), con especies reales de una sola región que viven juntas, cada dato con fuente: 1 terrestre, 2 acuático, 3 aire y alturas ([bioma-s3.md](bioma-s3.md): Galápagos, Santa Cruz, en la Isla de las alturas desde T81; los insectos gigantes de la nave siguen siendo de Gilgit-Baltistán), 4 subterráneo, 5 nucleico, 6 espacial.
7. **Cada objeto 3D pasa la revisión de realismo** (Berón, 2026-11-22), regla de creación: se hace desde su fuente (producto, norma o el código de Cold Sanctuary, citada en el modelo), con sus piezas (patas, tablero, pantalla…), al menos tres colores y nada en el aire. `sanctuary-one/data/realismo.ts` le da un puntaje de 100 (fuente 25, forma 35, color 20, apoyo 20) y `realismo.test.ts` pide 80 y ninguna pieza flotando en todo lo de los pisos de hoy; ningún cubo suelto salvo suelos y alfombras. Los huecos de menos de 15 cm se asientan solos y lo que sigue en el aire recibe una escuadra o un poste (`braced`). La lista de `PENDIENTES` empezó con 80 y está vacía desde el 2026-11-22 (`models/rehechos.ts`): un modelo nuevo se hace ya por encima de 80.
8. **Cada animal tiene su catálogo propio obligatorio** (Berón, 2026-12-09, D22: «la anaconda y cada animal que se vaya a agregar debe cumplir con su catálogo propio obligatorio»): toda especie que aparece en una escena está en la librería de morfología y tiene en la galería cinco conductas o más de cuatro categorías o más, fieles a su etograma real y con fuente; lo prueba `fauna/data/morfologia/especies-en-escena.test.ts` (y las fuentes de cada conducta, `conductas.test.ts`; [morfologia.md](morfologia.md) §T38).

## 2. Espacios y exploración

1. **Todo compartimento que existe en la realidad se puede recorrer.** Una puerta nunca sustituye a un área: no vale una puerta «Camarotes» que abre un menú; hay camarotes reales en los que se entra.
2. **Las puertas y escotillas solo dan paso.** Nunca abren catálogos, planos ni menús.
3. **Las ventanas de gestión se abren desde máquinas o consolas** del compartimento donde se hace eso en la realidad. Ejemplos: el catálogo y las cámaras exteriores, en la estación de robótica de la Cupola o en un portátil del módulo; el hábitat de animales, en su rack.
4. **Las dimensiones son reales y están en los datos.** La capa de presentación las amplía con dos ajustes generales: «Escala de interiores» (Real 1× / Cómoda 1,5×) y «Separación» (Real / Amplia 2 m). Se aplican igual a todas las áreas, cabinas incluidas.
5. **Hay al menos 2 m entre elementos con los que se interactúa.** En ingravidez hay asideros en cada uno, más saltos, escaleras y lanzadores.
6. **La gravedad es la real.** En el espacio todo es ingravidez (también el módulo posado en un asteroide) y el joystick mueve la cámara. En la Tierra (santuario 3) hay gravedad: se anda y se nada con el joystick «Moverse», y la cámara tiene su propio joystick.
7. **Los edificios árbol se ven como árboles y se recorren con facilidad** (Berón, 2026-11-19, 2026-11-20 y 2026-11-21). **Los pisos solo nacen del tronco**: 2 por nivel, en lados opuestos y en molinete (ninguno encima del siguiente), cada uno con su tamaño real pegado a su cara del tronco (centrado si es más estrecho que la cara), sin patas: lo sostienen dos tornapuntas diagonales apoyadas en el tronco. **Las ramas solo llevan a las puntas de frutales**, con el tamaño de Cold Sanctuary (tubo de 10,6 m): ningún piso tiene rama propia. Cada rama lleva un aro donde sale del tronco y otro en su quiebre. **El armazón de madera** (postes en las cuatro esquinas del tronco, una viga a la altura de cada nivel, los cantos de cada rama y una rejilla cada 4 m, ajustable en «Rejilla de madera») sirve para orientarse nadando; nunca cruza una puerta. Aros de puerta, aros de rama, armazón y suelos de los pisos son de **madera marrón** con su textura de tablas; los aros, delgados para no resaltar. El agua del árbol es clara y su corriente lleva a quien nada (×3). Los pisos de edificios distintos nunca se cruzan.
7b. **Los edificios se hacen para los miembros que hay** (Berón, 2026-11-21): casi nunca coinciden todos en el mismo piso, así que hay un piso por actividad (un gimnasio, una sala de yoga, un aula, una sala de música…) y los que hacen lo mismo se juntan. Los edificios amplios de antes quedan guardados (`TOWERS_AMPLIOS` en `sanctuary-one/data/site.ts` y la rama `edificios-amplios`) para cuando haya gente para llenarlos.
7c. **El mapa en anillos** (Berón, 2026-11-21 y 22): en el centro, el mar de las ballenas (abierto, sin hielo) y su globo de agua con el embrión (desde T63, D66–D67, el globo es solo de la anaconda y el embrión es el del cerdo gigante, en su nido del robledal de la isla de tierra: [cerdo-gigante.md](cerdo-gigante.md)); alrededor, los casquetes y la tierra; en el borde, los edificios árbol, cada uno sobre su base cuadrada en el mar (10 m de cubierta alrededor del tronco; redonda hasta el cambio 88 de [santuario1.md](santuario1.md)) con su estación de alfombras, a la mitad de distancia de los casquetes que el 21. Los árboles nunca salen de un casquete ni ponen pisos o puntas sobre él: el hielo y la tierra son de los animales. Lo dicen los tests de `sanctuary-one/data/mapa.test.ts`.
8. **Cada piso tiene su estación de alfombras** (como en Cold Sanctuary), y cada copa y cada pie la suya. La de un piso nace como un **apéndice**: un rellano que sale del borde exterior del piso (o de un lado si ese borde está lleno), nunca sobre su espacio ni detrás de un mueble; se comprueba que se llega andando desde la puerta. Al pisarla sale el botón naranja «Volar» (Y en el mando); abre la ventana de mapa con sus destinos: las de los pisos vuelan dentro de su edificio (pisos, copa y pie); las de la copa, también a las otras copas, y las del pie, a los otros pies. Las alfombras vuelan solas, sin reto, y ni el movimiento ni la cámara cambian el vuelo. Cada estación guarda su propio «viaje o teletransporte».
   **Ningún vuelo atraviesa nada**: cada estación tiene su **carril**, una columna de aire libre (2 m de margen) desde su piso hasta por encima de todas las copas; la alfombra sale al carril, sube o baja a la altura más baja a la que puede cruzar libre (recta o rodeando el tronco), cruza y baja por el carril de destino. Los carriles se calculan del edificio tal como es; `reglas.test.ts` vuela todas las rutas.
9. **Todos los pisos tienen el tamaño del de la cocina (40 × 40 m) y ninguno queda medio vacío** (Berón, 2026-11-22). Una sala más pequeña separa sus cosas (hasta ×1,8, para correr entre ellas) o comparte piso con otra afín. Se mide: al menos la mitad del piso tiene algún equipo a menos de 3 m, sin alargar esos 3 m por la separación (ajustada el 2026-11-22: los pisos separados pasaban y se veían vacíos). Las salas se juntan por afinidad y horario (obra; mecánica con el garaje; textil con el huerto; química con biología; asambleas con la guardia; el aula en la plaza, lejos de la música).
10. **Las cosas de un piso se reparten por todo él, sin grandes huecos** (Berón, 2026-11-22: regla de distribución). Ningún punto del piso queda a más de 6 m de algo, salvo los 2,5 m del borde (libres para tirarse), el pasillo de la puerta y el rellano de la alfombra. Al montar los pisos, `floors/kit.ts` iguala los huecos entre filas y columnas (`evened`) y lleva a los huecos que queden lo que sobra en la parte más llena (`filledHoles`); `reglas.test.ts` lo mide. Desde cada lado abierto de cada piso y de cada anillo se puede saltar (`caidas.test.ts`). Los pisos no tienen paredes, tejado ni barandilla, y dentro de un edificio no hay límite de caída: se cae al piso de abajo, al suelo o al agua (E13 en [edificios-y-pisos.md](edificios-y-pisos.md)).
11. **Una clase por piso.** Si un piso real tiene dos salas de clase (yoga occidental y tradicional), van como dos pisos pequeños.
12. **El vehículo más grande pasa por el tronco con sitio de sobra** (regla dinámica, `data/paso.ts`): el tronco y sus puertas se dimensionan con el submarino más grande del santuario 1 (todo modelo marcado `travels: "agua"`) más 2 m a cada lado y por encima para personas y animales; el tronco, al menos ×1,5 del de Cold Sanctuary. Las ramas no llevan submarinos (solo van a las puntas). Bajo el tronco no hay suelo: su agua baja al mar.
13. **Los edificios y sus pisos se reorganizan por cálculo** (Berón, 2026-11-24): cada piso lleva sus componentes con su categoría y su cuota (1 = un piso), y es «puro» o «mixto»; cada edificio, su categoría y sus pisos. Las reglas de `domain/organizacion.ts` deciden: lo que no cabe en un piso va a piso con anillo, a la **cima** (un piso gigante en la copa, hasta 9 pisos de superficie), a cima con anillo o se reparte; si crece un componente de un piso mixto, el otro busca piso de su categoría; un edificio que se queda solo con su cima la cede al de menos pisos y desaparece. Nunca se reorganiza a mano: se cambian las marcas (`data/site.ts`) y se aplican las reglas. Detalle en [organizacion.md](organizacion.md).

## 3. Trayectos

(§3 y §4, restauradas el 2026-12-15 del texto del 2026-11-23: se perdieron por error el 2026-11-24.)

1. **Ningún trayecto se teletransporta por defecto.** Entre áreas de una nave o de la estación, ella recorre el camino entero: abre escotillas y puertas y cruza túneles y escaleras.
2. **El teletransporte es una opción del jugador**, en el modal de la tarea, nunca el comportamiento por defecto.
3. **Durante un viaje automático** se ocultan los controles de movimiento, aparece «Parar» y la cámara siempre se puede mover.
4. **Los viajes espaciales siguen la trayectoria real**, con su física y en el sitio real. «Ver trayecto» muestra ese viaje real, no un esquema. Pueden durar minutos reales, porque durante ese tiempo se hacen las tareas de a bordo.
5. **Una tarea en otro vehículo nunca hace volar una nave sola.** Ella va andando hasta la sala de viajes (el puente) y un aviso le dice que primero tiene que viajar allí.
6. **Todo vuelo tiene dos modos: manual y por reto (automático).** Esto vale para la nodriza, los viajes y los aterrizajes de la sonda y del módulo.
7. **El brazo robótico y los paseos espaciales siguen los procedimientos reales.**

8. **Los viajes y las operaciones a distancia siguen solos.** Una vez programados, ella puede dejar los mandos y hacer tareas en el interior. «Ver trayecto», «Parar», el tiempo que falta y la llegada solo aparecen en la consola de ese vehículo. Nunca se quedan atrapados la cámara ni los botones. Lo mismo vale para la sonda, la nodriza y el módulo.
9. **El aterrizaje automático muestra adónde va**: el sitio, la distancia y el tiempo que falta.

## 4. Acciones, retos y animaciones

1. **Todo se hace con retos de código**: cocinar, cuidar, reparar, mantener, cambiar piezas, yoga, dormir…
2. **Cada paso de un reto tiene animación en su entorno real.** Ella está ante la máquina y se le ven las manos y el objeto, y nada atraviesa nada. Toda animación se revisa en vivo con capturas, no solo con tests.
3. **Mientras hay un reto abierto solo se ven la hoja del reto y la escena.** Lo que el reto necesite mostrar, como el plan de un viaje, va dentro de la hoja o de la escena.
4. **La «Vista panel» de los retos no se cambia.** Los cambios que pida el diseñador para el HUD van solo a la vista HUD, que debe estar disponible en todos los retos, incluidos los planos.
5. **Cada equipo se ve como el real** (cinta, bicicleta, pesas, acuario con sus animales, refugio), y cada uno tiene su propia animación. Un asidero solo no representa una máquina.
6. **El ejercicio se hace sobre la máquina** (Berón, 2026-11-20): sentada en su asiento, tumbada en su banco, de pie en su cinta o bajo su barra, mirando hacia donde se usa. Cada máquina tiene su estación (santuario 1: `data/estaciones.ts`); los pasos de preparar y limpiar se hacen de pie a su lado.


## 5. Interfaz (UX)

Detalle, tablas y capturas en [ux-acciones.md](ux-acciones.md). Las reglas 5.1–5.3 son del 2026-11-25; las 5.4–5.12 son las de antes (restauradas el 2026-12-15: se perdieron por error el 2026-11-24, en el commit `bb6cc585`). Las de antes se numeraban 5.1–5.9: sus 5.1, 5.2 y 5.3 son ahora la 5.10, la 5.11 y la 5.12, así que una cita antigua a §5.1–5.3 que hable del HUD, de la esterilla o de la cámara va a esas. Donde una regla de antes choque con una posterior (los botones del mando, que ahora orbitan los joysticks; «Áreas», que ahora es el Mapa en «−»; la Y, que dice la palabra del reto), manda la posterior.

1. **Los botones del mando orbitan su joystick** (Berón, 2026-11-25: «debido a la dificultad de alcanzar los botones de los mandos vamos a moverlos para que orbiten los joysticks»). Todos los botones del mando de la Switch, en todos los niveles (es el mismo mando, `ui/game-pad.ts` sobre `ui/action-pad.ts`), van en dos anillos alrededor de su joystick, en un arco hacia el interior y hacia arriba de la pantalla, nunca fuera del borde: alrededor de «Moverse», la cruceta en el anillo de dentro y «+», inicio, «−» y captura en el de fuera (lo que abre una ventana: Misiones, Ajustes, Mapa, Vista); alrededor de «Mirar», A, X, Y y B dentro y ZR, R, L y ZL fuera, con las **marchas en L y R** para cambiarlas sin soltar el joystick de moverse (Berón, 2026-12-07 17:53: «debería poder cambiar marchas mientras me muevo… el cambio de marchas debería pasar a los botones de la derecha y podemos mover ajuste/misiones a la izquierda»). Abajo en el centro, entre los dos joysticks, el **conmutador «Hechizos» / «Mover»** (48 px, tecla H; T55, D50): en el modo hechizos se ocultan los joysticks y sus anillos y el área del mando se llena de botones de hechizo, con filtros y selectores, y otro toque vuelve ([ux-acciones.md](ux-acciones.md) «El modo hechizos»; [grimorio.md](grimorio.md)); sus botones (52 px) guardan 8 px entre sí y con el conmutador y los filtros. El de dentro queda a un pulgar del joystick sin soltarlo. Cada botón mide al menos 44 px (Y, naranja, 54 px), ninguno toca al joystick, a otro botón ni a la cruceta de saltos de 0 g (`.zg-pad`), alrededor de la cual orbitan los de la izquierda en las naves; en vertical y en horizontal, de 375 px (iPhone SE) a escritorio. El teclado sigue igual.
2. **El botón de reto dice en una palabra de qué va el reto** (Berón, 2026-11-25: «en lugar de decir reto podría decir en una palabra de qué se trata el reto, como por ejemplo "cocina", "boxeo"»). La Y del mando y el botón naranja dicen una sola palabra con mayúscula («Cocina», «Boxeo», «Natación», «Hipoxia», «Centrífuga», «Yoga»); el nombre completo («Reto: Sacos pesados») queda como nombre accesible. La da una sola función para todos los niveles, `retoWord` (`modules/chores/domain/palabra.ts`, con pruebas), desde el dato del reto: su campo `palabra` si lo tiene (solo donde no se puede deducir), su id, su título o el de la máquina, y su tipo. Un sitio con varios retos dice la palabra del primero si son del mismo tipo y «Retos» si no. Un reto nuevo debe dar una palabra propia (nunca «Reto»): lo comprueba `palabra.test.ts` para todos los del santuario 1 y los puestos del 3.
3. **Todos los santuarios son equivalentes: cada uno tiene su pantalla de carga** (Berón, 2026-11-25: «se ha agregado una pantalla de carga a sanctuary1, habría que agregar una a los demás sanctuarys, como regla todos los sanctuarys deben ser equivalentes»). Al elegir un nivel sale su portada (SVG, el mismo estilo para todos, `ui/loading-pictures.ts`) con «Cargando…» hasta que el juego dibuja su primer fotograma y llama a `doneLoading()`. Desde A7 (Berón, 2026-12-15) hay una portada por área de cada santuario, con el guardián de su parte alrededor del marco (`ui/loading-guardians.ts`). `PORTADAS` y `TITULO` llevan una clave por cada id de nivel (`LevelId` de `modules/levels/data/levels.ts`: un nivel nuevo no compila sin ella); `loading-pictures.test.ts` falla si un nivel jugable o un área no tiene portada o guardián, y `loading-guardians.test.ts` si un guardián no se dibuja. Lo que tenga un santuario y sea de todos (pantalla de carga, mando, botón de reto, Mapa) lo tienen todos.

4. **La lista de tareas tiene todas las tareas**, cada una con «Ir».
5. **Es para móvil primero**: iPhone 13, 390×664 visibles. Los objetivos de toque miden al menos 44 px y nada se solapa.
6. **Los fallos se marcan con forma y color**, nunca solo con color.
7. **La cámara se mueve solo con joystick.** Los mandos imitan los de una Nintendo Switch (dos sticks redondos y botones de acción redondos: correr, saltar, trepar), semitransparentes para no tapar la vista (Berón, 2026-11-19). Nunca se arrastra la pantalla para mover la cámara; donde haya cámara movible hay un joystick de cámara. **Todos los niveles comparten los mismos mandos** (`ui/game-pad.ts`, Berón 2026-11-19: «un solo sistema, no copias»): la cruceta ↑/↓ acerca y aleja, «+» abre la lista del nivel (Misiones en el santuario 1; Tareas en el 3 y en las naves), «−» Áreas, captura la Vista (1.ª/3.ª persona), inicio los ajustes generales (con la salida a la pantalla de inicio) e Y, en naranja, el reto o la máquina que hay al alcance. Donde hay gravedad, B corre, A salta y X trepa (`aerial-sanctuary/application/free-walk.ts`); en ingravidez esos botones salen apagados. Los mandos se ocultan con los retos, el pilotaje manual, las ventanas a pantalla completa, los viajes automáticos y las pantallas de las consolas. Excepciones: el mapa tridimensional de las ventanas de mapa se gira y se amplía con el dedo; por eso esos mapas no llevan joystick de cámara ni botones de zoom o de inclinar (Berón, 2026-11-20). Igual el escenario de un reto, mientras los mandos están ocultos: un dedo gira la cámara alrededor de ella y pellizcar (o la rueda) acerca y aleja (Berón, 2026-11-23: «como en la modal de áreas»); su encuadre sigue la franja que deja libre la hoja del reto, distinta en vista panel y vista HUD, y gira solo hasta que nada tape al personaje. Sus modelos son una pieza cerrada de líneas y esferas, como la pantalla de inicio y Codeship: anillos de base, troncos como líneas con sus pisos unidos, casquetes e islas como contornos; nada de rejillas ni cajas que parezcan un trozo de un mapa mayor. Son un solo modelo ([santuario3-iniciacion.md](santuario3-iniciacion.md), decisión de Berón del 2026-11-18): Navegación, Áreas y la pantalla de inicio; más adelante, la navegación entre islas y las misiones.
8. **Menú árbol general.** Un icono raíz (engranaje) que al pulsarlo se vuelve una X. Debajo brotan Vista, Tareas y los botones que apliquen en ese momento (por ejemplo Trayecto). Cada botón que abre una ventana se vuelve X para cerrarla. Dentro de un panel, el engranaje cambia la lista por sus ajustes y pasa a icono de lista para volver.
   - **El menú solo se cierra con su X.** Nunca se cierra solo al pulsar otros botones; puede quedarse abierto indefinidamente.
   - **Con los mandos de la Switch**, lo que está en ellos (Vista, Tareas o Misiones, Áreas) no brota del engranaje: el engranaje solo sale si queda algo más (Trayecto durante un viaje, los botones propios de un modo).
   - **Se oculta un momento solo** durante los retos (el pilotaje manual cuenta como reto) y con las ventanas que ocupan casi toda la pantalla (Tareas, Misiones), que toman el ancho completo y tienen su propio cierre. Al cerrarlas vuelve tal como estaba.
   - **Las ventanas de máquinas y áreas no se abren solas.** Cuando hay algo con lo que interactuar (una máquina, su reto, una planta, un animal), se enciende en naranja **el botón Y de los mandos de la Switch**, con su nombre corto debajo como los demás botones («Reto», o «Cerrar» con la tarjeta abierta; el nombre entero, «Reto: <cosa>», es su nombre accesible) (Berón, 2026-11-20: «el botón de reto debe migrar a los mandos de switch»; tecla E). El toque que abre una tarjeta con la Y no pulsa lo que la tarjeta pone bajo el dedo (`ui/action-pad.ts`); donde no hay mandos (una consola a pantalla completa) sale **un botón naranja fuera del menú, justo debajo de su botón raíz** (2026-11-19: es una alerta de que se puede interactuar). Solo se ve mientras hay algo cerca. Es el mismo en todos los niveles (`ui/interaction.ts`): si lo que hay cerca da un reto dice «Reto: <cosa>» con el icono de reto; si es otra máquina (una escotilla, una pantalla, un ascensor), su nombre con el icono de máquina. La misma regla en todos los niveles, sin excepciones (2026-11-19): el botón «Reto: <cosa>» pasa por `chooseReto`: con un reto lo abre directamente; con varios (o uno cerrado, en gris con su motivo) primero se elige cuál (`RetoPicker`); si la máquina tiene además otras acciones (una pantalla, una escotilla), la elección trae «Ver la máquina», que muestra su tarjeta. Las máquinas sin reto (escotilla, pantalla, ascensor, navegación) siguen mostrando su tarjeta, y el botón es la X que la oculta. Al abrirse el reto, la cámara la enfoca junto a la máquina en la franja que deja la hoja, con la misma lente en todos los niveles (`adapters/three/interior/reto-focus.ts`).
   - **Áreas replica la ventana de Navegación**: arriba un mapa tridimensional del vehículo que se gira y se amplía; debajo, las áreas con su descripción y el botón de ir. En todos los niveles cada área es una esfera en su sitio y la lista tiene los filtros de categoría (cada nivel con sus datos). El alcance del engranaje es el mismo en todos: «Automático: donde está ella», «Todo» y cada nivel de la jerarquía del sitio (santuario 1: edificio o casquete; santuario 3: isla → edificio → piso; naves: vehículo → módulo o cubierta → compartimento).
   - **Tareas en «Automático»** muestra solo las del vehículo donde está ella. Los filtros de grupo van en la lista.
9. **La vista queda libre.** No se queda ninguna ventana fija en pantalla al cerrar un reto o una vista. La ventana de Trayecto del menú solo muestra el estado; «Ver trayecto» y tomar el mando solo están en los mandos de pilotaje.
10. **Botones mínimos en el HUD.** Las acciones viven en máquinas 3D. Los secundarios brotan de un icono raíz.
11. **Los ajustes generales se abren en la esterilla de yoga** de cualquier vehículo que la tenga, en cualquier modo de vista.
12. **La vista por defecto es en primera persona.** La cámara se controla en todos los vehículos y modos.

## 6. Reglas de todo santuario

Berón, 2026-12-11 (D87): «es una regla que cada sanctuary cumpla con una cadena alimenticia además de la regla de animales
por persona, y el duplicado de tamaño en la flora y fauna también es una regla que se aplica a todos los sanctuarys». Las
tres valen para **todos** los santuarios, sin excepciones; un santuario nuevo no se da por hecho sin ellas. Cada santuario
tiene su prueba `reglas-santuario` que las comprueba sobre sus datos. Berón, 2026-12-15: «todos los santuarios deben
seguir las mismas reglas, pueden haber adaptaciones»: también el 6 (espacio) y el 8 (el Sol); donde el bioma no tiene
fauna (el plasma del 8) la regla se adapta y la adaptación se apunta aquí y en su documento, nunca se omite.

1. **Cada santuario tiene su cadena alimenticia propia**, con las especies reales de su bioma (§1.6): productores (o el
   aporte de fuera, como la carroña que llega), presas, depredadores medios y de ápice; cada animal come lo que hay en su
   santuario, cada depredador de ápice caza a alguien de allí y cada presa tiene quien la cace. La cadena sigue viva: con
   el ajuste más bajo y el de por defecto ninguna especie residente falta más de once meses seguidos (la que se queda sin
   pareja la recupera de fuera (otra isla) en su mes de cría, el efecto rescate de `aerial-sanctuary/domain/bioma.ts`).
2. **La regla de animales por persona**: la fauna de cada santuario es **K × personas** del santuario (el ajuste
   «Animales por persona», 3–6, **5** por defecto, el mismo para todos), repartida como el `PopulationPlan` de Cold
   Sanctuary (`fauna/domain/population.ts` `allocate`): 70 % presas, 22 % medios, 8 % ápice, dentro de cada nivel por el
   peso de cada especie, y cada especie con su grupo mínimo viable (dos, o el suyo). El 1, con las tablas de Cold
   Sanctuary (`plan`, personal + Doménica); el 3, fuera, con `realPlan` (`aerial-sanctuary/data/bioma-real.ts`: los
   entrenadores + Doménica; los pesos son los rebaños y bandadas que tenía la isla); sus 17 maestros insectos siguen su
   ajuste propio, «Insectos gigantes por persona» (1 por defecto: uno de cada especie).
3. **La flora y la fauna de fuera, al doble de su tamaño real** (D82 en el 1, D87 en todos): fuera de los edificios y
   los pisos (en el 1, el mar, los casquetes, la tierra y los icebergs; en el 3, la Isla de las alturas), cada animal y
   cada planta viva se dibuja ×2, con un **tope de 20 m** para los animales (el más grande crece hasta donde cabe). La
   biología sigue real (masas, raciones, días): solo crecen el dibujo y las distancias que trae, y quién caza a quién no
   cambia. Los maestros no son fauna (los insectos del 3 ya son ×400 y se quedan así; los del 2, gigantes de 2 a 60 m),
   ni lo que hay en los pisos.

| Santuario | Cadena | Por persona | Al doble | Prueba |
| --- | --- | --- | --- | --- |
| 1 | Cold Sanctuary: osos, lobos y orcas sobre focas, pingüinos, renos… (`rasgos.ts`) | `plan` (5 × personal) | `overrides.ts` `fuera` | `sanctuary-one/data/reglas-santuario.test.ts` |
| 2 | La abisal (T72): tapete de las fuentes y nieve marina → gambas, cerditos de mar, peces linterna, calamares vampiro → isópodo, Atolla, pulpo dumbo, pez víbora, rape → tiburón duende (`fauna-s2.ts`) | `faunaS2Plan` (5 × residentes, el mismo ajuste; T75) | `FUERA_S2`, `escalaS2` (T75: antes ×200 con tope de 60 m) | `aerial-sanctuary/data/reglas-s2.test.ts` |
| 3 | La de Galápagos fuera (`bioma-real.ts`, T81) | `realPlan` (5 × entrenadores) | `FUERA_S3`, `REAL_DRAW_SCALE` | `aerial-sanctuary/data/reglas-santuario.test.ts` |

## 7. Vida a bordo

(Antes §6.0–6.2, restaurada el 2026-12-15; las citas antiguas a «§6.0» son la 7.0.)

0. **Las instalaciones funcionan en todos los vehículos que las tienen.** Si la cocina, la esterilla, el ejercicio, el sueño o las reparaciones funcionan en la estación, también funcionan en la nodriza, y al revés.

1. **Hay 2 comidas al día. Un día dura 24 minutos reales.** La comida sale de la despensa, que se llena con cargueros.
2. **Doménica empieza sola.** Los animales llegan después, desde el catálogo de especies; cada especie tiene descripción, aportes y precauciones. Los animales son amigos, nunca comida.

## 8. Precios

(Antes §7.1.)

1. **Los precios se pagan en recursos.** Pendiente de decidir: doble (mitad para crear la pieza y mitad de pago) o triple.

## Lista para cada rama y cada revisión

- [ ] ¿Algún dato nuevo sin fuente o sin etiqueta (real, en desarrollo, licencia o ficción)? ¿Algún objeto 3D nuevo por debajo de 80 en la revisión de realismo (§1.7), o la lista de pendientes sin bajar?
- [ ] ¿Alguna puerta que abre algo que no sea un paso? ¿Algún compartimento real que no se pueda recorrer?
- [ ] ¿Alguna ventana de gestión que no se abra desde una máquina o consola de su compartimento?
- [ ] ¿Alguna tarea que haga volar una nave sola? ¿Algún vuelo sin modo manual y modo por reto?
- [ ] ¿Algún equipo que sea solo un asidero o que comparta animación con otro? ¿Algún ejercicio que se haga en el aire, junto a su máquina en vez de sobre ella?
- [ ] ¿Alguna instalación que funcione en un vehículo y no en otro? ¿Algún viaje que bloquee la cámara o que no deje hacer tareas mientras sigue?
- [ ] ¿Algún trayecto que se teletransporte sin que el jugador lo haya elegido?
- [ ] ¿Algún paso de reto sin animación en su entorno, o sin revisar en vivo?
- [ ] ¿Se ve algo más que la hoja y la escena mientras hay un reto abierto?
- [ ] ¿Se cumplen la escala, la separación y los toques de 44 px en todas las áreas nuevas?
- [ ] ¿Funcionan los ajustes en la esterilla, el control de cámara y la vista HUD en lo nuevo?
- [ ] ¿Alguna cámara que se mueva arrastrando la pantalla o sin joystick? ¿Algún botón suelto fuera del menú árbol? ¿Alguna ventana fija que tape la vista?
- [ ] ¿Algún piso o edificio árbol que rompa §2.7–2.9 (un piso con rama propia, con patas, más de 2 por nivel, un árbol sin armazón)? Lo dicen los tests de `sanctuary-one/data/reglas.test.ts` y `layout.test.ts`. ¿Algún piso repetido que podría ser uno solo (§2.7b)?
- [ ] ¿Algún animal nuevo en una escena sin su morfología y sus cinco conductas con fuente (§1.8)?
- [ ] ¿Algún botón del mando fuera de su anillo, un reto que diga «Reto» o un nivel o área sin su portada (§5.1–5.3)?
- [ ] ¿Algún santuario sin su cadena, su regla de animales por persona o su fauna de fuera al doble (§6)?
- [ ] ¿Se ha actualizado cada catálogo que toca lo nuevo, y pasan las guardas que lo vigilan? Cuáles son y cómo se corren: [guardas.md](../guardas.md).
- [ ] ¿Algún dato a escala que no sea real? ¿Alguna excepción a estas reglas? Si la hay, no se mete en el código: se le pregunta al diseñador.
