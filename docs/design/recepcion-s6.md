# La recepción del 6 en el reino de las nubes (T107, D140; la fábrica: T123, D160)

> Berón, 2026-12-14 ([plan-2026-12-14.md](../plan-2026-12-14.md)): «en sanctuary6 se realizan pedidos que lleguen de la
> tierra para provisiones y partes de naves o hasta naves enteras no? Investiga si nos falta una fábrica en el reino de
> las nubes realista o si nos falta otra lanzadera o una estación para recibir los componentes que sanctuary6 envíe del
> espacio».

Código: `aerial-sanctuary/domain/recepcion.ts` (la física, con pruebas), `data/recepcion-s6.ts` (datos con fuente, el
flujo, la torre, los pisos y los retos), `data/layout.ts` `buildTorreStarship`, `adapters/three/s3-recepcion.ts` (el
dibujo), los pisos en `sanctuary-one/data/floors/recepcion.ts` y su equipo en `sanctuary-one/data/models/recepcion.ts`.
Pruebas: `domain/recepcion.test.ts`, `data/recepcion-s6.test.ts`, inventario §18
([santuario3-estructura.md](santuario3-estructura.md)).

![La torre de la Starship del lanzacohetes: la mesa con el Super Heavy y la Starship de carga para el 6, la torre de 146 m con sus brazos, la nave que ha vuelto en su soporte, y debajo las dos columnas de agua con sus pisos](../screenshots/t107-torre-starship.jpg)

## La respuesta corta

| Pregunta | Respuesta | Por qué |
| --- | --- | --- |
| **¿Falta una fábrica realista?** | **Sí (D160, T123; corrige la respuesta de T107).** | T107 contestó «no: se fabrica en la Tierra», pensando en la Tierra real (Hawthorne, McGregor, Starbase). Berón lo corrige: se hace en el santuario 3, junto a las plataformas, para enviar y recibir directo. Es lo que hace SpaceX: la Starfactory está en Starbase, al lado de sus plataformas, porque una etapa de 9 m no viaja por carretera. Ahora la fábrica está en el reino (§La fábrica). |
| **¿Falta otra lanzadera?** | **Sí: la torre de la Starship.** | La 39A del reino lanza Falcon 9 y Falcon Heavy (22,8 y 63,8 t a órbita baja, desechables). Una nave entera o una pieza grande para el 6 necesita Starship (35 t el bloque 2, 100 t el bloque 3, objetivo), que no cabe en la 39A: lleva su propia torre (como la de Starbase, y la que SpaceX levanta junto a la 39A). |
| **¿Falta una estación de recepción?** | **Sí, y tiene que ser esa misma torre.** | A 40 km el aire tiene **0,0040 kg/m³**: cuatro veces menos que la superficie de Marte (~0,016, NASA). Un paracaídas que deja una Dragon en el mar a 24 km/h la bajaría por el reino a **~116 m/s** (420 km/h). Una Starship que cae de panza llega al reino a **~1,2 km/s** (a nivel del mar, ~70 m/s): solo un **aterrizaje propulsado** la para, con ~1,3 km/s de frenado y **~64 t de propulsante** (al nivel del mar, ~3 t), y la torre la caza con sus brazos (real: el Super Heavy desde 2024, la nave desde el vuelo 15, noviembre de 2026). Lo que vuelve con paracaídas (Dragon, Varda) no puede parar en el reino: lo cruza y amerriza junto a la isla. |

Los números salen de `domain/recepcion.ts` con la atmósfera estándar de 1976 (`aire`): velocidad terminal
√(2mg/ρCdA) y Tsiolkovsky. La Starship de vuelta se toma de 135 t (100 t en seco + 35 t de carga) con 450 m² de panza y
Cd 1, y sus Raptor de nivel del mar a ~350 s cerca del vacío (**nuestro**, de los datos reales); las pérdidas por
gravedad del frenado, un 10 % (**nuestro**).

**D144 (T109, 2026-12-14)**: la torre de la Starship deja su nube y el hueco de T107 (a 500 m del centro sus columnas
salían de la ladera de la isla): pasa al anillo de las estructuras (1 050 m, 290°, entre el lanzacohetes y el casquete
del Electron) y sus dos columnas, como las del lanzacohetes, suben del mar ([molinos-arbol.md](molinos-arbol.md) §D143, D144).

## El flujo en los dos sentidos

| Sentido | Paso | Dónde | Etiqueta |
| --- | --- | --- | --- |
| Subida | El 6 pide a la Tierra en su ventana «Importar» (kits, piezas, naves enteras: [importacion.md](importacion.md)) | santuario 6 | nuestro |
| Subida | Se fabrica en la **fábrica del reino** (D160): estructuras, compuestos, motores, integración y pruebas (§La fábrica) | fábrica (torre de la Starship) | nuestro (el equipo, real) |
| Subida | Lo que la fábrica no hace (fibra de carbono, chips, provisiones) sube de sus proveedores en una Starship punto a punto | torre de la Starship | en desarrollo |
| Subida | Se recibe, se revisa, se pesa y se guarda | almacén de recepción (39A) | real |
| Subida | Se integra: en bolsas en la Dragon o la Cygnus, o en la bodega de la Starship | sala de integración de cargas (39A) o la torre | real |
| Subida | Despega: Falcon 9 / Falcon Heavy desde la 39A; Starship desde su torre (`viaDelPedido`) | lanzacohetes | real |
| Subida | En órbita baja, la Starship se recarga de propulsante | órbita baja | en desarrollo (demostración de la NASA prevista en 2027) |
| Subida | Hohmann a 2,21 UA (372 días); el brazo la atraca | santuario 6 | real |
| Bajada | El 6 devuelve muestras, piezas para reparar o la nave entera | santuario 6 | nuestro |
| Bajada | Entra directa (~12 km/s desde 2,2 UA) o se frena antes con pasadas de **aerofrenado** por la alta atmósfera (como la Mars Reconnaissance Orbiter en Marte) | atmósfera | real |
| Bajada | Frenado propulsado a 40 km y captura en la torre | torre de la Starship | real (captura) |
| Bajada | Lo pequeño, en cápsula: la Dragon (2 507 kg de bajada) o una Varda (W-1 en Utah, 2024; W-2 y W-3 en Koonibba, 2025) cruza el reino con paracaídas y amerriza junto a la isla; la recoge un barco. La Cygnus y la HTV no vuelven: se queman con la basura | mar de la isla | real |
| Bajada | Las muestras se abren en nitrógeno; las piezas y la nave, al taller | sala de muestras y taller de naves (torre) | real |
| Bajada | La carga baja de la cubierta a los pisos por el tronco de agua en el submarino de obra | garaje del submarino de carga | ficción (Cold Sanctuary) |
| Bajada | Lo que el taller no arregla vuelve a la fábrica: se rehace o su metal se funde de nuevo; el hierro-níquel de asteroide que manda el 6 entra en su horno | fábrica | nuestro |

**Nuestro**: en la realidad lo más barato sería lanzar directo desde la Tierra; aquí todo pasa por el reino porque el 3
es la puerta del 6 (D114). El precio de los pedidos no cambia (`importQuote` cuenta desde la órbita baja).

## Lo construido (D139: pisos solo en molinos-árbol o en el lanzacohetes)

- **En la 39A del lanzacohetes**, los dos pisos que T106 dejó libres:
  - **Sala de integración de cargas** (columna 1): la Dragon de carga en su soporte con la escotilla lateral abierta y la
    plataforma de trabajo (4 m × 4,5 m, real), la sala limpia ISO 8 con sus filtros HEPA, la mesa de propiedades de masa,
    el carro de hipergólicos (MMH y N₂O₄ para los Draco), el carro de transporte, la grúa pórtico de 5 t, el puesto del
    inventario y las bolsas listas. Reto **«Carga»**: integrar un pedido del 6 en la Dragon.
  - **Almacén de recepción** (columna 2): estanterías de bolsas CTB, palés de M-01, congeladores de −80 °C (como el Polar
    y el MELFI), la carretilla y el inventario con código de barras (IMS). Reto **«Almacén»**: recibir y guardar lo que baja.
- **La torre de la Starship**, la segunda plataforma del lanzacohetes, en el hueco de T107 (`SITIO_LIBRE_T107`: a 500 m
  del centro, acimut 240°, sobre su nube colosal; a > 500 m de los molinos y a > 550 m de las otras nubes):
  - Dos columnas que son edificios-árbol del 1 (`buildTowers`) con sus pisos: **Control de captura** (muro de vídeo,
    consolas, radio, dinámica de vuelo, meteorología; reto **«Despegue»**: lanzar un pedido al 6 vaciando el reino),
    **Garaje del submarino de carga**, **Sala de muestras del 6** (guanteras de nitrógeno como las de Bennu en Houston,
    microscopios, criogénicos, vitrina) y **Taller de naves del 6** (Raptor en sus soportes, plataformas de tijera,
    losetas del escudo, grúa pórtico).
  - La cubierta de madera a la misma altura que la de la 39A (la misma regla de altura: 618 m de la escena) con la
    **mesa de lanzamiento** (seis patas, su anillo y la placa de acero refrigerada), el **Super Heavy (71 m) con la
    Starship de carga (52,1 m)**, la **torre de 146 m** con su carro, los dos **brazos** a la altura de los puntos de
    captura del Super Heavy y el brazo de la nave; y la **Starship de vuelta del 6** en su soporte, con el escudo negro
    en su cara de barlovento y la puerta de carga abierta. Retos **«Captura»** (cazar la nave que vuelve) y
    **«Losetas»** (cambiar las del escudo).
- Cada reto, trazado como compuesto ([retos-trazos.md](retos-trazos.md), `retos-trazos.ts`): metano (captura),
  tetróxido (integración), CO₂ (almacén: hielo seco), forsterita (losetas), oxígeno (lanzar).
- **En el Mapa**: «Lanzacohetes · torre de la Starship (recepción del 6)» con su «Ir», y cada piso nuevo; el botón
  naranja de cada servicio dice ya la palabra de su reto (`data-reto` y `data-palabra` en la tarjeta).

![El botón naranja en la sala de integración de cargas: «Carga»](../screenshots/t107-integracion-cargas.jpg)

## La fábrica (D160, T123, 2026-12-14)

> Berón, 2026-12-14 14:18: «no entiendo porque dices que no necesitamos la fábrica de compuestos, dices que se hacen en
> la tierra? En mi mente eso significa que se hacen en sanctuary3 para aprovechar las instalaciones de cohetes y hacer
> envíos y recibos directos, también pensé en que se hagan en sanctuary1 pero crearía el traslado de los componentes a
> sanctuary3 no?»

![La fábrica del reino: el horno de vacío, la laminadora, la cúpula, el anillo de 9 m de la Starship y la soldadora por fricción](../screenshots/t123-fabrica-estructuras.jpg)

**La respuesta corta**: sí, tiene razón. «Se fabrica en la Tierra» quería decir el planeta real, y no tenía sentido: lo
que pide el 6 se hace en el reino, junto a las plataformas. **¿Por qué no en el 1?** Porque habría que subir cada pieza
40 km hasta el reino: otro transporte por pedido. Starbase hace lo mismo por la misma razón (la Starfactory, ~9 290 m²,
está al lado de las plataformas). Lo que vuelve del 6 para reparar lo caza la torre y baja por el tronco a sus talleres.

Código: `data/fabrica-reino.ts` (datos, materias, flujo, pisos, retos y máquinas), `domain/fabrica.ts` (el camino de un
pedido por los talleres), `imports/domain/fabricacion.ts` (los días de cada encargo, en el 6), los pisos en
`sanctuary-one/data/floors/fabrica.ts` y su equipo en `sanctuary-one/data/models/fabrica.ts`. Pruebas:
`data/fabrica-reino.test.ts`, `domain/fabrica.test.ts`, `imports/domain/fabricacion.test.ts`, inventario §18b.

**Dónde** (D139, D144): parte del lanzacohetes, un nivel más en cada columna de la torre de la Starship, bajo su cubierta;
las columnas suben del mar. Así no hace falta otro molino ni otra plataforma, y el dragón sigue rondando los mismos molinos.

| Piso | Qué tiene (real, a su tamaño) | Como | Reto |
| --- | --- | --- | --- |
| **Fundición y estructuras** | Lingotes de hierro-níquel del 6 y cromita; horno de inducción al vacío; laminadora en frío; bobinas de chapa de 1,8 m; anillo de 9 m en su mesa giratoria con la soldadora robótica; cúpula de tanque; soldadora por fricción vertical para barriles de aluminio; control de producción | Starfactory ([NSF 2026](https://www.nasaspaceflight.com/2026/03/steel-rolls-to-starship/)); Michoud ([NASA](https://www.nasa.gov/content/worlds-largest-spacecraft-welding-tool-for-space-launch-system), la VAC de 52 × 24 m y la soldadora vertical de 150 t) | «Fundir» (tetrataenita), «Soldar» (argón) |
| **Motores** | Tres impresoras de metal en argón, el armario del polvo de titanio y superaleación, dos fresadoras de cinco ejes, el tomógrafo de rayos X, cuatro Rutherford (35 kg, 24 kN) y dos Raptor | Rocket Lab Long Beach: sus piezas grandes se imprimen en un día ([3DPI 2025](https://3dprintingindustry.com/news/rocket-labs-3d-printed-engine-hits-1000-units-251599/)) | «Imprimir» (titanio) |
| **Compuestos de carbono** | Congelador del preimpregnado (−18 °C), sala limpia del encintado, encintadora AFP sobre el molde de un tanque, autoclave de 4 × 12 m, escáner de ultrasonidos, primera etapa del Electron (1,2 m) | El Electron, todo de carbono ([CompositesWorld](https://compositesworld.com/articles/rocket-lab-all-composite-electron-launch-vehicle)) | «Autoclave» (epoxi) |
| **Integración y pruebas** | Dos salas limpias ISO 8 con su nave en el carro, mesa de masas, agitador electrodinámico, cámara de vacío térmico (forro a −192 °C), control de producción con los pedidos del 6 | Airbus Toulouse ([ESA 2024](https://www.esa.int/ESA_Multimedia/Images/2024/10/MetOp-SG-B1_enters_the_thermal-vacuum_chamber), [ESA 2023](https://www.esa.int/ESA_Multimedia/Images/2023/02/Shaking_Biomass)) | «Pruebas» (nitrógeno) |

**Lo que necesita y de dónde le llega** (`MATERIAS`): el metal, del 6 (los asteroides de tipo M son hierro-níquel, como
los meteoritos de hierro; la cromita, de los rocosos); el agua desalada y la energía, de la isla del 3 (los molinos); la
fibra de carbono, el polvo de los motores y los chips, de proveedores, como cualquier fábrica real (Carpenter Technology
da el polvo a Rocket Lab). Nuestro: que el 6 mande el metal (hoy el 6 no tiene esa orden; queda apuntado).

**El flujo** (`FLUJO_FABRICA`): pedido del 6 → control de producción (su orden: suministros, pieza o nave) → talleres →
integración y pruebas → integración de cargas en la 39A (Dragon, Cygnus) o la bodega de la Starship, que la torre apila →
despegue → 6. Y de vuelta: la torre caza lo que vuelve para reparar; lo que el taller de naves no arregla vuelve a la
fábrica (se rehace o se funde).

**El enlace con los pedidos del 6**: cada pedido guarda su encargo y sus horas de fábrica (`ViaEnvio.encargo`,
`fabricaH`), que van **antes** del viaje, al mismo reloj (los días reales × las horas de juego por día de viaje):

| Encargo | Qué es | Días en la fábrica (nuestro) | Talleres (`rutaDelEncargo`) |
| --- | --- | --- | --- |
| vivo | animales del catálogo | 1 (carga tardía, ~24 h antes, real) | integración |
| propulsante | solo xenón, helio, MMH, hidracina, NTO, LMP-103S | 7 | almacén → integración |
| suministros | kits (con o sin propulsante) | 21 | integración y pruebas → integración |
| pieza | un componente del catálogo | 45 | estructuras → motores → pruebas → integración |
| nave | lo que le falta a una nave del catálogo | 120 (un mes es la prueba de vacío térmico) | estructuras → compuestos → motores → pruebas → torre |

Las cuatro máquinas de la recepción y las cinco de la fábrica enseñan «Pedidos del 6 (n)» con su paso: «en la fábrica
del reino: compuestos… (paso 2 de 5; despega en 6 h)»; luego, «en camino al 6: 52 % del viaje». Un pedido guardado antes
de la fábrica (sin `fabricaH`) sigue solo con su viaje.

![El control de producción con los pedidos del 6: la nave, en compuestos; los kits, en pruebas; el motor, ya en camino](../screenshots/t123-fabrica-pedidos.jpg)

**Nuestro**: el reparto de cada piso; los días de cada encargo; que el tiempo de un pedido se reparta igual entre sus
talleres; que el 6 mande el metal. **Ficción**: las columnas de 40 km. **Queda**: que el 6 pueda mandar metal de
asteroide a la fábrica como orden (hoy solo se cuenta); la Mega Bay (apilado vertical de una nave entera) es la torre.

## La regla de distancia

Con su propulsante entero (~3 400 t del Super Heavy + 1 500 t de la nave), la regla de Cold Sanctuary
(`safetyDistanceM`: 20 % en TNT, 15,87·∛TNT, +50 %) pide **~2,4 km**: al lanzar una Starship se vacía el reino entero
(los molinos están a 1 km), como Starbase cierra la playa y el pueblo. Es la trampa del reto «Despegue». La torre
cumple los 300 m mínimos de todo edificio-árbol (`DISTANCIA_MINIMA_M`).

## El enlace con los pedidos del 6 (hueco)

La API de pedidos del 6 (`imports/application/import-ops.ts`, `DeliveryLine`) vive solo en la partida del 6: lo que
está «En camino» no se guarda ni lo lee otro nivel. Queda el dato: `viaDelPedido(lanzador, portador)`
(`domain/recepcion.ts`) dice, para cada envío que hace `planShipment` (Cygnus / Dragon / libre; Falcon 9, Falcon Heavy,
Starship), de qué plataforma del reino sale y cómo vuelve lo que lleva. **T121 (D158), cerrado**: cada envío guarda su
lanzador y su portador (`Delivery.via`), la partida del 6 guarda lo que va en camino (`SpaceState.envios`,
`DeliveryLine.snapshot/restore`) y el 3 lee la última partida del 6 (`saves/domain/envios-s6.ts` `enviosEnPartidas`):
las cuatro máquinas de la recepción (captura, integración, almacén y director de lanzamiento) enseñan en su tarjeta
«Pedidos del 6 (n)»: cada uno con su lanzador, su plataforma (39A o torre), su estado («en camino al 6: 42 % del viaje,
faltan 3 días», «espera sitio en el almacén») y cómo vuelve; el botón naranja ofrece «Ver la máquina» para leerla.
Queda (nuestro): los componentes pedidos con `ComponentImports` se recuperan como envío pero no su lista de piezas.

## La captura y el despegue, como se ven (T121, D158)

- **La captura** (`domain/recepcion.ts` `capturaEn`, `adapters/three/s3-recepcion.ts` `TorreVida`): al superar el reto
  «Captura» una Starship de carga cae de panza sobre la torre, gira a vertical encendiendo sus Raptor, baja cada vez más
  despacio y los brazos se cierran bajo sus puntos de apoyo; se queda 40 s y se retira. El tiempo va comprimido (~20 s;
  nuestro). Se caza por la **cara trasera** de la torre, con su propio carro y sus dos brazos (nuestro: los de delante
  sujetan la pila del Super Heavy); es la cara de la máquina «Brazos de captura de la torre».
- **El despegue** (`despegueEn`): al superar «Despegue» la pila sube con ~0,5 g (empuje/peso ~1,5 al despegar) y su
  llama hasta perderse (22 s); luego hay otra pila (nuestro). **El desalojo**: al empezar el reto la regla de distancia
  (~2,4 km) cierra todo lo del reino a menos de esa distancia de la torre; con la jornada compartida
  (`modules/jornada` `conDesalojo`, `application/rotacion.ts` `desalojarS3`/`desalojadoDe`) cada maestro que iba a un
  área o a su puesto dentro de ella vuela a su sitio del **refugio** (en el aire, 150 m más allá de la distancia, lejos
  del centro del reino; nuestro) y, al acabar el despegue (o si el reto no se termina), vuelve a su jornada. Las
  entrenadoras humanas viven en la isla: no entran.

## Lo nuestro y lo que falta

- **Nuestro**: el sitio y el tamaño de la cubierta; la torre como celosía de acero sobre madera; el soporte de la nave
  de vuelta; la distribución de cada piso; que todo pase por el reino; la Starship de 135 t de vuelta; la Varda y la
  Dragon amerizando junto a la isla.
- **Ficción**: el submarino que baja la carga por el tronco; las columnas de 40 km de los edificios-árbol.
- **Hecho en T121**: la captura animada, el desalojo del «Despegue» y los pedidos del 6 en camino (arriba).
- **Hecho en T123 (D160)**: la fábrica del reino y el paso de cada pedido por ella (§La fábrica).

Fuentes: [Guinness, la torre de Starbase](https://www.guinnessworldrecords.com/world-records/694843-tallest-launch-tower),
[Wikipedia, Starship](https://en.wikipedia.org/wiki/SpaceX_Starship),
[IBTimes, la nave cazada (vuelo 15)](https://www.ibtimes.co.uk/spacex-starship-first-upper-stage-catch-super-heavy-loss-1832512),
[Wikipedia, Dragon 2](https://en.wikipedia.org/wiki/Dragon_2),
[Spaceflight Now, la bajada de la Dragon](https://spaceflightnow.com/2020/08/04/relive-the-final-descent-of-spacexs-crew-dragon-spacecraft/),
[NASA, Mars Fact Sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/marsfact.html),
[Varda, W-3](https://www.varda.com/mission/w-3),
[Wikipedia, Rocket Cargo](https://en.wikipedia.org/wiki/Rocket_Cargo),
[Wikipedia, Space Station Processing Facility](https://en.wikipedia.org/wiki/Space_Station_Processing_Facility),
[NASA, curación de OSIRIS-REx](https://ntrs.nasa.gov/api/citations/20230005897/downloads/Curation-OREX-paper-rev1-4-noTC.pdf).
