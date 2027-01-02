# La estructura del santuario 3: todo lo que debe tener (documento canónico)

> **2026-12-12 (D110–D121, [plan-2026-12-12.md](../plan-2026-12-12.md)) manda sobre lo de abajo donde difiera.**
> Dos zonas en escenas aparte: el **reino de las nubes** a ~40 km (pisos y nacimiento de la abeja; cielo negro, abajo el mar
> de nubes a ~12 km y, entre sus huecos, el mar y los continentes) y la **isla** bajo las nubes. No se vuela de una a otra:
> el mar de nubes es la puerta (desde D156, T118: volando bajo todo piso del reino, o sobre todo lo de la isla, se ofrece pasar; §14). Los
> pisos dejan las nubes y vuelven a su suelo y sus anillos de madera. El 3 tiene: pisos estándar, **molinos** que son
> edificios-árbol colosales (base en el mar, hélice ≥ 310 m en una cara, a la altura de la corriente en chorro; desde la
> isla, columnas que suben a las nubes), el **lanzacohetes** a escala como edificio-árbol de agua, y la **hidráulica** (el
> agua cae del reino a una estructura en la isla). El **entrenamiento de piloto se va al 2** (con la pista y el Il-76): el
> 2 da el permiso y el 3 sigue siendo la unión con el 6. Sin más transporte que el cohete (todos vuelan). La abeja nace en
> una **esfera blanquecina transparente**. El protector del 3 es el **dragón de drones**, que vuela alrededor del reino.
> Tareas T88–T94.
>
> **Hecho (T88, T89, T93, 2026-12-13)**: dos zonas con el mismo código (`src/nivel-escena.ts` `zonaEscena`, como el
> nivel; `aerial-sanctuary/data/reino-nubes.ts`): el **reino** (los pisos, la abeja y las estructuras que estaban en
> nubes; sin montaña ni mar, cielo negro, Sol, curva de la Tierra y el mar de nubes 28 km más abajo con huecos al mar:
> `adapters/three/reino-cielo.ts`) y la **isla** (la montaña, el despegue, el glaciar y la capa de nubes encima). La
> puerta, la caída real y lo retirado: §14. Los pisos, con su madera otra vez (§4b). Ver §Mapa.
>
> **Hecho (T94, 2026-12-13)**: la abeja nace en su **esfera blanquecina transparente** (§7, D120) y el **dragón de drones**
> rodea el reino como su protector, con su hangar y su ficha en el Mapa (§17, D121). Los vuelos planeados del reino ya no
> suben a la cota de la cumbre (§14) y la esquina dice «Reino de las nubes».
> **Hecho (T107, 2026-12-14, D140)**: la **recepción del 6**, parte del lanzacohetes: en la 39A, la sala de integración de
> cargas y el almacén (sus dos pisos libres); en el hueco de la corona, la **torre de la Starship** con sus pisos, que
> lanza al 6 lo que no cabe en un Falcon y caza lo que vuelve (a 40 km ningún paracaídas aterriza). §18 y
> [recepcion-s6.md](recepcion-s6.md).
> **Hecho (T121, 2026-12-14, D158)**: los vuelos del reino rodean troncos, pisos y hélices (`data/vuelo-reino.test.ts`);
> en cada tronco del reino se entra y se nada; bajo los pisos, ramas de frutales en hélice; la torre caza la Starship al
> superar «Captura»; «Despegue» desaloja el reino con la jornada compartida; los pedidos del 6 en camino, en la recepción.
> **Hecho (T123, 2026-12-14, D160)**: la **fábrica** de piezas, componentes y naves del 6, en el reino (no en la Tierra
> ni en el 1): un nivel más en cada columna de la torre de la Starship con cuatro pisos (fundición y estructuras, motores,
> compuestos, integración y pruebas) y sus retos; cada pedido del 6 pasa por ella antes de despegar (§18b).
> **Hecho (T104, 2026-12-14, D134, D135)**: el protector es ahora un **dragón realista** (carne, escamas, cuernos, cuatro
> patas, alas de membrana) tan largo como la anaconda del 1 (3,57 km), que ronda el reino lejos de todo y descansa
> planeando en lo alto; los drones y su hangar, **fase 2** (§17).
> **Hecho (T91, 2026-12-13, D116)**: el **lanzacohetes** del reino, sobre la nube colosal de la plataforma: dos columnas
> que son edificios-árbol del santuario 1 (su mismo código, `buildTowers`: tronco de agua, armazón, ramas y puntas, base
> negra) bajo una cubierta de madera a la altura de la regla de Cold Sanctuary (lo más alto + 30 m: 502 m de la escena),
> con la 39A a escala real: torre fija de 105,8 m, brazo de acceso a 80,8 m, trinchera de 149 × 17,7 × 12,8 m con su
> deflector, el Falcon 9 en su soporte y el diluvio; de ahí sale el lanzamiento de la fase 6
> ([santuario3-lanzamiento.md](santuario3-lanzamiento.md)). Del piso especial, en el 3 solo quedan el **gimnasio y la sala
> de trajes**: las salas del cuartel (puestos 1–10) son del 2 (D119). Inventario §16.
> **Hecho (T90, T92, 2026-12-13)**: los **molinos-árbol** (2: la demanda de ~1 MW + 1 de reserva) sustituyen a los E-33:
> edificios-árbol del 1 (`buildTowers`) con la cara oeste libre para la hélice del Dongfang de 26 MW (310 m) a la altura
> de la corriente en chorro; en la isla, columnas que suben a las nubes con su góndola y su hélice; en el reino, su
> parte alta con 3 pisos cada uno. La **hidráulica**: la caída de agua desde las nubes, su torre con el vaso y la casa de
> máquinas con dos Pelton (salto de Bieudron). §15 y [molinos-arbol.md](molinos-arbol.md).

> Berón, 2026-11-28: «lee bien este mensaje y utilízalo para detallar en docs la estructura de sanctuary3 así evitamos
> que se pierdan features cuando se hagan cambios como acaba de pasar».

**Antes de cambiar algo del santuario 3, leer esto.** Cada elemento tiene su prueba (vitest) o su recorrido (PX). La
prueba de inventario [`data/inventario.test.ts`](../../src/modules/aerial-sanctuary/data/inventario.test.ts) tiene una
comprobación por sección (§1–§15): si un cambio pierde un elemento clave, falla y dice cuál. **Quitar algo a propósito**
(porque Berón lo pidió) se hace en el mismo commit en las tres partes: el código, esta lista (a «Retirado», con fecha y
cita) y su comprobación en el inventario. Rutas de código relativas a `src/modules/aerial-sanctuary/` salvo que se diga.

Etiquetas: **real** (con fuente), **licencia**, **ficción**, **nuestro**. Las peticiones de Berón citadas son de
2026-11-18 a 2026-11-28; el detalle de cada sistema está en su documento.

> **D62 (T62, 2026-12-11): el 3 está sobre las nubes.** Berón: «sanctuary3 debería ser temática de aire, de modo que pasa
> a desarrollarse sobre las nubes, así que quitamos el interior de la montaña y pasamos los pisos a sus propias nubes, y
> los edificios árbol y demás estructuras que veo sobre el mar también deben migrarse a nubes». Sin interior de montaña
> ni compuertas; cada piso sobre su propia nube en el cielo (§4b); el mar, un mar de nubes. La nave (la escena «dentro»:
> §2, §3, §4 de los árboles y las esferas, §7, §8) **pasa al santuario 2** (D61, T61): sus filas y comprobaciones siguen
> aquí, con la colocación «nave» (`buildLayout(k, "nave")`), hasta que T61 las mueva. El 3 se construye con
> `buildLayout(k, "nubes")` (`aerial-sanctuary.ts` `ESCENA_PISOS`).
>
> **D73–D76 (T67, 2026-12-11 07:29)**: las nubes con los pisos, **todas alrededor de la cumbre**; los edificios-árbol
> **desmontados** (sus pisos con algo, a su nube, sin losa); lo que estaba sobre el mar (casquetes, muelle, plataforma,
> la pista) **sobre nubes**, colosales las grandes; la isla con **aspecto de isla de Galápagos**; el mar, **de agua**
> otra vez (§1, §4b, §11).

## Mapa (desde D110, T88: dos escenas)

```
El 3, dos zonas (el mismo aerial-sanctuary.ts con un parámetro de zona; cada una se carga aparte, con su pantalla de carga)
├─ Reino de las nubes (~40 km; nuevo juego: empieza aquí, en el rellano de la cima de Ciencias)
│  ├─ Los 26 pisos en 7 molinos-árbol (D139, T106): un anillo de 1 000 m alrededor de la cumbre; cada molino, su
│  │  edificio del santuario 1 con sus pisos en molinete y su hélice de 310 m en la cara oeste (Ciencias con su cima y
│  │  los castillos, Servicios, Entrenamiento con el piso especial, Campos con el Control de energía, Producción y los
│  │  molinos 1 y 2 con sus 3 pisos cada uno); cada uno, en el Mapa
│  ├─ La esfera blanquecina de la abeja (D120, T94) y lo que estaba en nubes: casquetes de la lanzadera y del parque y
│  │  el lanzacohetes (D116, T91: dos columnas-árbol de agua con la 39A a escala real encima; D139: con 3 pisos cada
│  │  una bajo la cubierta, el Control de misión en la columna 1; D140: la sala de integración de cargas y el almacén), sobre sus
│  │  cubiertas (sin muelle de alfombras ni pista: D118, D119); del piso especial, solo el gimnasio y la sala de trajes
│  ├─ El dragón (D134, D135, T104): 3,57 km de cabeza a cola y 3,9 km de alas; D152 (T116): ronda las hélices de los
│  │  molinos (~4,6 km del medio de sus bujes, a la altura de las puntas de las palas, ~573 m; se calcula de los molinos
│  │  tal como son); descansa planeando 500 m más arriba; boca abierta llena de rayos (D159, T122: colmillos de nube, luz eléctrica dentro que late, arcos entre colmillos). (Los drones de T94: fase 2)
│  ├─ La torre de la Starship (D140, T107), la segunda plataforma del lanzacohetes, en el hueco de la corona de antes
│  │  (`SITIO_LIBRE_T107`): dos columnas-árbol con sus pisos (control de captura, garaje del submarino de carga, sala de
│  │  muestras del 6, taller de naves del 6; D160, T123: y la fábrica, fundición y estructuras, motores, compuestos,
│  │  integración y pruebas) bajo la cubierta con la mesa, el Super Heavy y la Starship para el 6, la
│  │  torre de 146 m con sus brazos y la nave que ha vuelto: lanza lo que no cabe en un Falcon y caza lo que baja (§18)
│  └─ Vacío alrededor; cielo negro con el Sol; abajo, la curva de la Tierra y el mar de nubes (cima a 12 km) con huecos
│     por los que se ve el mar. Volar (o caer) bajo todo piso, con el mando entero → «¿Bajar a la isla?» (D156)
└─ La isla (al nivel del mar): la Isla de las alturas con aspecto de Galápagos, su flora y fauna, la cabaña, el
   «Despegue a las nubes», el glaciar pequeño con su campamento; arriba, la capa de nubes (base a 1 200 m: 10,8 km a
   la escala 1:9 de la montaña) con huecos al cielo. Volar por encima de todo lo de la isla → «¿Subir al reino de las nubes?»
   Los 2 molinos-árbol (T90): sus bases en el mar, sus columnas que se pierden en las nubes y sus hélices de 310 m bajo
   ellas; la caída de agua desde las nubes a la torre de recogida y su casa de máquinas con dos Pelton (T92)
   (T108: las columnas, la torre y la casa de máquinas, en el Mapa)
El Mapa del 3 solo lleva sitios del 3 (D136, T108: nada de la nave del 2 ni de lo de tras sus compuertas;
`domain/mapa-nivel.ts`, `mapa-nivel.test.ts`).
```

### Antes de D110: una sola escena (D62–D76)

```
El 3, una sola escena (las nubes alrededor de la cumbre, D73–D76)
├─ El mar, de agua (D76). Isla de las alturas con aspecto de isla de Galápagos (D75: coladas y costa de lava negra,
│  playas blancas, conos de toba, zonas de vegetación por altura), maciza, sin compuertas: flora y fauna reales del
│  Karakórum (por ahora), cabaña, helipuerto del campus en la explanada de la cara sur y a su lado el «Despegue a las
│  nubes»; un glaciar pequeño en el mar con su campamento, meteoritos y supervivencia
├─ Corona de 640 m alrededor de la cumbre, a 400–470 m: cada piso sobre su cúmulo, sin losa: los 18 del santuario 1,
│  la cima de Ciencias (al sur, delante del despegue) y el piso especial (al norte); la nube de la abeja junto a la cima
└─ Anillo de 1 050 m, más bajo: lo que estaba sobre el mar, cada uno en su nube (colosales las grandes): el casquete
   de la lanzadera con el Electron donde estaba el tronco, el parque, el muelle, la plataforma de tripulación y los dos
   controles (los únicos pisos con algo de los edificios-árbol, desmontados); al norte, la pista de hielo azul con el
   Il-76MDK en una nube en rodillo. Se vuela entre todas (lo que tocaría la montaña sube por encima de la cumbre)
```

### Antes de D62: la nave dentro de la montaña (pasa al santuario 2)

```
Fuera (escena «fuera»)                          Dentro (escena «dentro», NAVE en (9000, 9000))
├─ Islas: entrenamiento (helipuerto),           ├─ Una esfera (D36) de 1025 m de radio, el lago en su ecuador: arriba aire y
│  lanzadera, parque energético, muelle aéreo,  │  la Vía Láctea; abajo agua transparente; todo espacio; en el centro
│                                               │  Sagitario A* y debajo el sistema solar: murales en relieve (D57)
│                                               ├─ 20 esferas de cristal quietas alrededor del centro (D43), cada una con un
│  plataforma de tripulación, glaciar           │  piso: los 18 del santuario 1 tal cual, la cima de Ciencias con los castillos
└─ Isla de las alturas (montaña maciza):        │  (la residencia) y el piso especial; puerta al centro, se entra volando
   flora y fauna reales al doble (D87),         ├─ Al pie de la pared, agua (sin fauna)
   cabaña con censo y mesa de campo,            ├─ Árboles colosales: quitados por ahora (D56, T57; con su bandera vuelven los 20
   3 compuertas-portal, cara sur ── «Entrar» ──►│  cedros de la pared de T52)
                                                ├─ Lago: toda la mitad de abajo, agua transparente (D23)
                                                ├─ Túneles (48 m, con luces) de las 3 compuertas («Salir»), sin muelle (D14): de su borde se sale volando
                                                ├─ Sin alfombras (D42): todos vuelan (ella, entrenadoras, maestros, la abeja)
                                                └─ Sin isla (D18), tarima (D34) ni panal (D55): en el centro, Sagitario A* (sombra
                                                   de 90 m, D58), del que nace la abeja; ella duerme en la pared. Los maestros
                                                   duermen en los rellanos de las esferas-piso y dan clase en el aula del campus
                                                   (cima de Ciencias), a talla humana
```

## §1 Fuera: islas y la montaña

| Elemento | Qué es | Petición | Prueba / recorrido |
|---|---|---|---|
| Islas del santuario 3 | Entrenamiento (helipuerto del campus), lanzadera, parque energético, muelle aéreo, plataforma de tripulación, glaciar. **Desde D74 (T67)**, lanzadera, parque, muelle y plataforma, cada uno sobre su nube alrededor de la cumbre (§4b); el glaciar, pequeño, en el mar (su pista, en su nube) | 2026-11-18; 2026-12-11 (D74) | [santuario3-escena.md](santuario3-escena.md); PX-45; `pisos-nube.test.ts` |
| Isla de las alturas | Montaña del Karakórum de Hunza (1600 × 1200 m), cinturones, cantiles, garganta, senderos. **Con aspecto de isla de Galápagos (D75, T67)**: la misma montaña (la corona de nubes la rodea) con la costa y las coladas de lava negra, playas de arena blanca, tres conos de toba ocre junto a la costa (`domain/mountain.ts` `conoAt`) y las zonas de vegetación de Santa Cruz por altura, más bajas a barlovento (sureste): litoral, árida, transición, Scalesia, parda, Miconia, pampa (`data/isla-galapagos.ts`, con fuente); sin nieve | 2026-11-20; 2026-12-11 (D75) «¿la isla se podría cambiar para que tenga más aspecto de isla Galápagos?» | `bioma-island.test.ts`, `isla-galapagos.test.ts`; PX-51; captura `s3t67-isla-galapagos.png` |
| Flora y fauna reales fuera, **al doble de su tamaño real** (D87, T73: la regla de todo santuario, [reglas.md](reglas.md) §6; tope de 20 m) y **5 animales por persona** (`realPlan`: K × entrenadores + Doménica, 70/22/8 % por nivel trófico) | Íbice, markhor, bharal, leopardo de las nieves, quebrantahuesos, buitres, marmotas, pikas…; pino azul, enebro… (`data/bioma-real.ts`, cada una con fuente; `FUERA_S3`, `REAL_DRAW_SCALE`) | 2026-11-28 «volver a dejar sobre la montaña su flora y fauna real»; 2026-12-11 «el duplicado de tamaño en la flora y fauna también es una regla que se aplica a todos los sanctuarys» | inventario §1; `reglas-santuario.test.ts`; PX-51 |
| Cabaña de investigación | Tablón del censo de fuera (solo fauna y flora reales) y mesa de campo (colmenas, transecto, trampas) | 2026-11-19 | PX-51 |
| Helipuerto del campus | Fuera, en la explanada de la cara sur (la de la compuerta sur hasta D62); a su lado, el **Despegue a las nubes** (`entrenamiento:despegue`, un sitio de vuelo) | 2026-11-28; 2026-12-11 (D62) | inventario §1; PX-46 |
| Montaña maciza | Desde fuera no tiene túneles ni cuevas; desde D62 tampoco los portales de las compuertas (en el 3) | 2026-11-28; 2026-12-07; 2026-12-11 | `montana.test.ts`, inventario §2 |
| **El mar, de agua** (D76, T67) | El mar alrededor de la isla vuelve a ser agua (el mar de nubes de T62, retirado: §11); si ella cae, nada | 2026-12-11 (D76) «el agua que rodeaba la isla se convirtió en nubes y eso no está contemplado, debe volver a ser agua» | `nubes/data/nubes.test.ts` (sin estratocúmulos), inventario §4b; [nubes.md](nubes.md) |
| **Explanada despejada** | Donde empieza el juego (helipuerto), en los umbrales de las compuertas y en sus senderos, ni piedras ni hierba (`keptClear`) | 2026-12-07 «veo muchas piedras y hierba» | inventario §1, `mountain.test.ts` |
| **Nubes del Karakórum** (D8, T29) | Fuera, alrededor de la cumbre de la Isla de las alturas: lenticulares apiladas sobre ella, la nube estandarte al este (sotavento) y cúmulos orográficos en la ladera oeste (barlovento); reales, con fuente; una llamada de dibujo. **Dentro de la nave no hay nubes** (es el espacio) | 2026-12-08 «nubes en los santuarios 1 y 3» | `nubes/data/nubes.test.ts`; [nubes.md](nubes.md) |

## §2 Compuertas (regla E14): retiradas del 3 (D62); siguen en la nave, que pasa al 2

**En el 3, desde D62 (2026-12-11, «quitamos el interior de la montaña»), no hay compuertas, ni portales, ni túneles**: el
campus está en el cielo y se llega volando desde la explanada (§1, §4b). Lo de abajo sigue para la nave (santuario 2):

Tres compuertas de acero en la cara sur (sur, suroeste, sureste), **a ras del suelo en su portal de hormigón** con la
montaña amontonada detrás (no en el aire). Fuera, botón naranja **«Entrar»**; dentro, tras cada una, un **túnel de 48 m
con luces** hasta el muro sur de la nave, que acaba en un **borde sobre el lago, de donde se sale volando** (sin muelle
desde D14, 2026-12-09: «se deben quitar los puentes»; sin estación de alfombras desde D42, 2026-12-10); **«Salir»**, junto a la hoja (2026-12-07
«imagino que se las debería crear como túnel que atraviesa la montaña»). Tamaño: el mayor animal + 2 m a cada lado y encima, nunca menos
que la puerta de un tronco del santuario 1. Al pasar: pantalla de carga y cambio de escena.
Prueba: inventario §2, `montana.test.ts`. Recorrido: PX-51 hasta D62 (entraba por la compuerta; ya no las tiene el 3). Detalle: [montana-hueca.md](montana-hueca.md).

## §3 La nave (dentro de la montaña)

Desde D61 (T61, 2026-12-11) la nave es el **santuario 2** (`src/nivel-escena.ts`; [montana-hueca.md](montana-hueca.md) «La nave de agua»): el 3 ya no ofrece «Entrar» por sus compuertas, y T62 la quita del 3.

| Elemento | Valor | Petición | Prueba |
|---|---|---|---|
| Otra escena | Solo se dibuja donde está ella (`aerial-sanctuary.ts` `showPlace`) | 2026-11-28 | `montana.test.ts` |
| Tamaño | Una esfera de 3 075 m de radio desde D146 (T110: ×3 la de 1 025 m, un solo parámetro, `ESCALA_NAVE.factor` en `data/tallas-nave.ts`, de donde salen `INNER_HALF` y `NAVE.r`; el mínimo para el sistema solar, ×2,75); el lago a nivel del mar, en su ecuador. Otra escena, más grande por dentro que la montaña de fuera (cumbre a 520 m), como el rombo | 2026-11-28 «más ancho»; 2026-12-09 D17; 2026-12-10 D36; 2026-12-14 D146 | inventario §3, `esfera.test.ts` |
| **Una esfera** (D36, T46; antes un rombo, D17, T35) | Centrada en la superficie del lago (`data/esfera.ts` `ESFERA`): arriba aire hasta el polo a 1025 m (`NAVE.apexY`, `ceilingAt`), con el sitio de Sagitario A\* en el mapa de la Vía Láctea (`data/cielo-nave.ts` `SGR_A`; el agujero negro, en el centro desde D43); abajo agua transparente hasta el polo de abajo a −1025 m (`NAVE.nadirY`, `floorAt`); la mitad de abajo, una **noche** de espacio. Dibujo: dos semiesferas (`adapters/three/s3-esfera.ts` `sphereSurface`, `s3-wall-art.ts` `skySurface`, abierta en los túneles); vistos desde su centro, los murales y los mapas guardan sus ángulos (`hallHit`, `nadirPoint`). Su pared la sostienen un anillo de sólidos junto al lago (`sphereRing`) y, más arriba, el techo | 2026-12-10 D36 «¿puedes cambiar el rombo a una esfera?»; 2026-12-09 «reemplaza la pirámide por un rombo… la otra punta tendrá a Sagitario A*»; D31 «cambia de lado Sagitario A* con la Vía Láctea… el sistema solar usaría la punta baja para poner el Sol» | inventario §3, `montana.test.ts`, `esfera.test.ts`, `s3-esfera.test.ts`, `s3-mountain.test.ts`; capturas `s3t46-esfera-entrada.png`, `s3t46-esfera-arriba.png`, `s3t46-esfera-abajo.png`; antes `s3t42-abajo-sistema-solar.png` |
| **Las constelaciones alrededor de Sagitario A\*** (D17, T36; D31, T42) | En las caras de arriba, alrededor del vértice (D31; T36, en las de abajo), las reales de esa zona del cielo: Sagitario, Escorpio, Ofiuco, la cola de la Serpiente, el Escudo, la Corona Austral y el Altar (71 estrellas de Hipparcos, figuras de Stellarium/IAU), unidas por líneas finas y tenues con su nombre pequeño, como se ven desde la Tierra mirando arriba desde las compuertas, sin espejo, ángulos ×1,3 (`data/constelaciones.ts`) | 2026-12-09 «¿unir los puntos de las constelaciones con una línea…? En mi mente rodearían a Sagitario A\*» | inventario §3, `constelaciones.test.ts`; capturas `s3t42-arriba-sagitario.png`, `s3t36-sagitario-constelaciones.png` (antes) |
| **Toda la nave es el espacio** (D2, 2026-12-08, T24; D31, T42) | Sin paneles de estación: **un solo cielo de la superficie del lago al vértice** (`data/cielo-nave.ts` `SKY`, `adapters/three/s3-wall-art.ts` `buildSky`), abierto donde pasan los túneles de las compuertas: la **Vía Láctea como un mapa centrado en Sagitario A\*, en el vértice** (D31: su onda de brazos por las cuatro caras, su borde a 68°; proyección desde el centro de la superficie, `DOME`; barra, bulbo, brazos mayores y menores con su polvo, nebulosas, cúmulos, el de Orión con **el sitio del Sol** en la cara norte), el sitio de **Sagitario A\*** en el vértice («el centro de la Vía Láctea»; hasta T46 la imagen del EHT pintada allí: el agujero negro está en 3D en el centro desde D43, T50); bajo el borde del mapa (parte baja de los muros), **oscuridad con estrellas** (puntos); abajo, la noche de la mitad de abajo. Antes (T24–T36) el mapa se centraba en el Sol | 2026-12-08 «La pirámide del santuario 3 es el espacio. Quita las paredes con respiraderos que hay entre los murales… El suelo de la pirámide también es espacio, con estrellas y oscuridad»; 2026-12-07 «¿Qué hay en su centro? ¿Un agujero negro?…» | inventario §3, `cielo-nave.test.ts`, `s3-mountain.test.ts`; capturas `s3t24-suelo-espacio.png` |
| **Sagitario A\* en el polo de abajo** (D78, T68; en el centro D43–T67) | **Desde T68, 832 m bajo el centro, opuesto a la Vía Láctea** (`AGUJERO_NEGRO_POLO`); antes, en el centro de la esfera, sobre el lago (`data/centro-galactico.ts` `AGUJERO_NEGRO`): sombra negra (90 m de radio desde D58, T57: `AGUJERO_NEGRO_TALLA`, `data/agujero-negro.ts`; antes 24 m), anillo de fotones con tres nudos como la imagen del EHT (2022) y disco de acreción desde la órbita estable más interna, casi en el plano del lago (12° hacia las compuertas), más brillante por el lado que viene hacia quien mira; bajo el panal, sin tocarlo. Real su masa, su imagen y sus proporciones; su tamaño, nuestro (`adapters/three/s3-centro-galactico.ts`) | 2026-12-10 D43 «¿A qué orbita el sistema solar? ¿A un agujero negro? Entonces dicho agujero negro se puede colocar en el centro» | inventario §3, `centro-galactico.test.ts`, PX-51 hasta D61 (la nave pasó al 2); captura `s3t50-centro-galactico.png` |
| **Los murales como estatuas por terrazas** (D77, T68; en relieve D57, T58; estatuas T50) | **Desde T68**: cada banda de su mural es una terraza y cada personaje una estatua en su sitio, orden y pose del mural (`data/estatuas.ts` `muralEnEstatuas`, `adapters/three/s3-estatuas.ts`), legible desde un mirador marcado con un aro de oro (`miradorDe`). Antes (T58), en cada esfera de vidrio, **el disco de su mural** con la misma pintura que en la pared (`adapters/three/s3-murales-lienzo.ts`, `s3-sol-historias.ts`) y profundidad: fondo hundido, figuras, marco y letras en relieve (`s3-murales-relieve.ts`), dos caras y canto. Tamaño: su mural en la pared × 0,095 (`ESCALA`; entero no cabe en la esfera: ficción); los radios de las esferas en `ESFERAS_SISTEMA_SOLAR`. El sistema solar orbita **535 m bajo Sagitario A\*** (`SOL_GALACTICO.hondo`, `TECHO_SISTEMA_M`); lo de las filas de abajo sobre estatuas y los 495 m del eje es historia | 2026-12-11 D57 «se supone que los murales conservarían su tamaño… que de frente se vean idénticos al mural, pero con profundidad» | inventario §3; `centro-galactico.test.ts`, `muros-nave.test.ts`; captura `s3t58-mural-relieve.png` |
| **La Vía Láctea entera** (D63, T59) | La de arriba llega al ecuador (`DOME.thetaMaxDeg` 90, borde a 86°); la mitad de abajo es su espejo en el plano del lago (`domePointAbajo`, `s3-wall-art.ts` `lowerSkySurface`): la galaxia vista desde su polo sur, sin letras, sus brazos unidos en el ecuador; la noche de abajo (`s3-esfera.ts`), solo estrellas | 2026-12-11 D63 «la Vía Láctea debe dar la vuelta entera a la esfera» | inventario §3; `cielo-nave.test.ts`; captura `s3t59-via-lactea-entera.png` |
| **El sistema solar en esferas de vidrio, que giran y orbitan** (D43, D48, T50; D78, T68: en el centro y gigante; D108, T83) | **Desde T83 (D108)**: el Sol a ¼ (85 m), los planetas al triple, hasta casi la pared (~980 m); los cuatro rocosos giran y orbitan; los gigantes, quietos fuera de la eclíptica, guardan los pisos con el Sol (`QUIETOS`, [montana-hueca.md](montana-hueca.md) «El Sol pequeño…»). **Desde T68**: el Sol, de 340 m, quieto en el centro; los planetas lo orbitan en el plano horizontal hasta 985 m (`ESCALA`); dentro del Sol, detrás de sus estatuas, los pisos del santuario (D79, `pisos-esfera.ts`). Antes: el Sol y los 8 planetas (`CUERPOS`), cada uno una esfera transparente (el marco) con un suelo fino de piedra gris (D31) y, en sus dos caras, **las escenas de su mural como estatuas pintadas** (`data/estatuas.ts`, `domain/estatuas.ts`, `adapters/three/s3-estatuas.ts`): Júpiter Egipto, Saturno los olímpicos (con sus **anillos reales**), Mercurio la procesión, la Tierra el rollo de Qingming, Marte Teotihuacan, Venus Ajanta, Urano Dunhuang, Neptuno Bonampak; a escala ^0,5 (T36), el Sol fuera de la regla. Cada una **gira sobre su polo real** (IAU; Venus y Urano al revés), los planetas **orbitan al Sol** (inclinaciones y nodos reales) y **el Sol orbita a Sagitario A\*** (47 min), con los periodos reales a la raíz quinta (un año, un minuto); la eclíptica a 60° del lago; el Sol sube y baja a través del agua (el plano de la galaxia); sus órbitas de hilo. Dentro de 495 m del eje (`ZONA_SISTEMA_SOLAR`): fuera de la banda de las esferas-piso (T51) | 2026-12-10 D43 «los murales pasen a ser objetos 3D… dentro de esferas transparentes que harían de marco; las esferas deben rotar y orbitar similar a los planetas reales, y el Sol también»; D48 «sí» (las escenas de su mural); antes D15 «Mercurio es extremadamente grande junto a Júpiter», D17 «un hilo solo para ver las órbitas», D31 «un mismo color neutro», «los anillos se pueden quedar» | inventario §3, `centro-galactico.test.ts`, `orbitas.test.ts`, `estatuas.test.ts`, `muros-nave.test.ts`, PX-51 hasta D61 (la nave pasó al 2); captura `s3t50-jupiter-estatuas.png` |
| **El Sol, con las historias de Jesús** (D48, T50: grupos de estatuas; desde T58, su mural en relieve; antes en su mural, D2, D15, D31) | En su esfera (13,5 m, del tamaño de Júpiter, con un brillo cálido): **Cristo cura a la gente** (Jn 5), **el buen samaritano** (Lc 10) con **Zaqueo** (Lc 19), **«el que esté libre de pecado…»** (Jn 8) y **la parábola del sembrador** (Mt 13) (`SUN_GROUPS`): **ficción, composición nuestra** con las pinturas de dominio público de referencia (Bloch, Van Gogh, Tissot, Polénov, Millet). La meta del santuario, de Berón: «que protejan y cuiden y nutran a las mujeres, hombres, animales, insectos, agua, ciencia y plantas» | 2026-12-08 «el Sol, con Cristo curando a la gente»; 2026-12-09 «varias historias por fila»; 2026-12-10 D48 «las cuatro historias de Jesús en el Sol» | inventario §3, `estatuas.test.ts`; captura `s3t50-sol-historias.png` |
| **Luz ambiental** | La misma de arriba y de abajo (hemisférica casi blanca ×2,4, sol casi apagado), sin focos visibles ni sombras, también bajo el agua (`lightHollow`) | 2026-11-28 «luz de todas direcciones… se ve todo claro» | revisión en vivo |
| **Agua transparente: la esfera entera, con burbujas de aire** (D23, T35; D36; D59, D60, T60) | El agua llena la esfera de polo a polo (`lakeWaters`: un agua redonda, `Water.ball`, medio metro dentro de la pared) menos sus **burbujas de aire** (`Water.air`): la de cada piso y la de cada cuerpo del sistema solar, que orbita con él (`data/agua-nave.ts`). Fuera se nada (o se vuela bajo el agua con «Volar»); dentro se respira, se anda y se vuela; se entra y se sale por cualquier punto. Bajo el agua la vista «nave» y un velo verde azulado; la piel de cada burbuja, un espejo plateado desde fuera y agua desde dentro (`s3-pisos-esfera.ts` `pielBurbuja`) | 2026-11-28 «se supone que sería transparente»; 2026-12-09 «agua transparente…»; 2026-12-11 D59 «las esferas deben ser traspasables», D60 «vas a llenar la nave de agua…» | `esfera.test.ts`, `walk.test.ts`, `agua-nave.test.ts`, `free-walk.test.ts`, `vuelo-libre.test.ts`, `caidas.test.ts`; capturas `s2t60-nadando.png`, `s2t60-dentro-piso.png` |
| **El centro, despejado** (D18, T35; D34, T43) | Sin isla ni tarima: bajo el panal, solo el lago transparente. La isla de hierba con sus plantas y su estación, y la tarima del centro de T35 con su estación, el posadero de la abeja y la escuela de los maestros: §11 | 2026-12-09 «quita la isla…»; «no recuerdo haber pedido que den clases en una tarima de la isla; se supone que ya tenemos un piso de clase» | inventario §3, §7, §11; `montana.test.ts`, `pupa-abeja.test.ts` |
| Caídas | Dentro, sin límite (de un piso al de abajo o al agua; del borde de un túnel al lago) | 2026-11-26 E13 | `caidas.test.ts`, `esfera.test.ts` |

## §4b Los pisos sobre sus nubes, alrededor de la cumbre (D62, T62; D73–D76, T67): el 3

> **D139 (T106, 2026-12-14): sustituido.** Los pisos ya no van en nubes ni en la corona de 640 m: van en **7
> molinos-árbol** con su hélice (anillo de 1 000 m, `MOLINOS_REINO`) y en las columnas del lanzacohetes. Los 26 pisos
> (18 del 1, cima de Ciencias, especial, 6 de los molinos), sus retos y sus rellanos siguen; el Control de energía va en
> el nivel 3 del molino de los Campos y el Control de misión en la columna 1 del lanzacohetes; la abeja nace junto al
> molino de Ciencias, fuera del anillo (1 150 m). Detalle: [molinos-arbol.md](molinos-arbol.md) «D139». Prueba:
> inventario §4b, `pisos-nube.test.ts`, `molinos-arbol.test.ts`. Lo de abajo queda como historia.

- **Cada piso sobre su propia nube** (2026-12-11 «pasamos los pisos a sus propias nubes»;
  [`data/pisos-nube.ts`](../../src/modules/aerial-sanctuary/data/pisos-nube.ts) `PISOS_NUBE`): los mismos 20 pisos que
  las esferas de la nave (los 18 del santuario 1 tal cual, la cima de Ciencias con sus castillos —residencia y aula— y el
  piso especial del entrenamiento), con el mismo colocador (`placerEsferas` con otra lista; `buildTowers` del santuario 1)
  y sus retos, camas, mesas y el campus en sus pisos; **sin esfera, cristal ni losa** (D74: «las nubes ya ofrecen un
  suelo adecuado»: no se dibujan las losas de madera, los anillos, las riostras ni la losa de la cima; la cima de la
  nube es su suelo). **D105 (T84)**: «los anillos de pisos pasan a ser nubes»: la cima ya no es un disco blanco (que se
  veía como un aro rígido alrededor de cada piso) sino una cima con borde de nube (`cimaDeNube`) sobre un cerco de
  bultos del cúmulo ([nubes.md](nubes.md) §D105); inventario §4b.
- **Dónde (D73, T67: «las nubes deben estar todas alrededor de la punta de la montaña»)**: decidido aquí, **un anillo**
  (no una espiral: así todos los pisos ven la cumbre y quedan a la misma distancia del despegue) de 640 m alrededor de la
  cumbre de la Isla de las alturas (`CENTRO_NUBES`, la cumbre), a 400–470 m (bajo la cumbre de 520 m: una corona justo
  bajo la punta; el cuerpo de cada nube, sobre la ladera sin tocarla). En orden, desde el sur: la cima de Ciencias,
  delante de la explanada donde se despega; la nube de la abeja (§7); Entrenamiento, los Campos y Ciencias al este; el
  piso especial al norte; Servicios y Producción al oeste (`AZ_CORONA`: cada uno con el sitio que ocupa su nube). Antes
  (T62) era un anillo de 800 m sobre el mar al sur, a 330–400 m.
- **La nube**: un cúmulo de cima plana bajo cada piso (`nubes/domain/nubes.ts` `cumuloBajoPiso`), 70–95 m de hondo; su
  cima, un disco 14 m más allá de la esquina más lejana del piso, **se anda** (sus suelos `:cubierta-`, dibujados por
  `adapters/three/s3-pisos-nube.ts`); su borde la para como el de una isla (10 m, `dropLimit`): andando no se cae.
- **Los edificios-árbol, desmontados (D74)**: los de Cold Sanctuary sobre el mar (la lanzadera y el parque) ya no tienen
  tronco de agua, ascensor, ramas, puntas ni techo. Sus pisos con algo pasan, cada uno, a su nube: el **Control de misión**
  (`lanzadera-control`) y el **Control de energía** (`parque-control`), los dos únicos con máquina; los demás (fábrica de
  cohetes, garajes del submarino, taller de paneles y pisos libres) no tenían nada construido, solo su nombre, y
  desaparecen. Los del santuario 1 ya estaban cada piso en su nube, sin tronco.
- **Lo que estaba sobre el mar, sobre nubes (D74)**, en un segundo anillo de 1 050 m alrededor de la cumbre, más bajo
  (330–390 m) para no tapar la corona (`NUBES_ESTRUCTURAS`): el **casquete de la lanzadera** con sus depósitos, el
  polvorín y el helipuerto, y la **plataforma de lanzamiento con el Electron donde estaba el tronco** (decidido aquí: la
  nube la sube sobre la franja de las aves, lo que pedía la regla de altura; el control de misión, a más de 300 m, en su
  nube); el **casquete del parque** (campo solar, los tres E-33, baterías; la mareal, que va en el mar, fuera); el
  **muelle aéreo**; la **plataforma de tripulación** con el Falcon 9 (sin casco ni columnas; queda a ~0,45 km de los pisos,
  no a 1,1 km: ficción). Sus cubiertas son la cima de su nube (no se dibujan; sin pretiles: el borde de la nube la
  para) y la cima alrededor se anda. **Nubes colosales** para las grandes: congestos y cumulonimbos calvos de 170–240 m
  de hondo y hasta ~270 m de radio (2–3 km reales a 1:9, OMM). Sus islas se mueven con ellas (rectángulo, cubierta y
  helipuerto: el helicóptero sigue volando a ellas).
- **La pista de aterrizaje, en una nube en rodillo (D74)**: la pista de hielo azul de 3 km y su plataforma con el
  Il-76MDK (el puesto 6) en una nube en rodillo (volutus, como la Morning Glory) 1 300 m al norte de la cumbre, a 340 m
  (`NUBE_PISTA`). El glaciar es hielo, no una construcción: se queda en el mar, ya pequeño, con el campamento, la
  búsqueda de meteoritos, la supervivencia y su helipuerto. **El helipuerto del campus** está en la explanada de la
  montaña (en tierra, no sobre el mar): se queda.
- **Volar**: sitios de vuelo: el rellano de cada piso (mira a la cumbre), el Despegue a las nubes, y desde T67 la nube
  de cada estructura, los dos controles, la pista y el helipuerto del glaciar, todos enlazados (Áreas «Ir»). Un vuelo
  cuya recta tocaría la montaña o la nube de la abeja **sube en vertical por encima de la cumbre (570 m), cruza y baja**
  (`domain/vuelo-esferas.ts` `Recinto.crucero`, `suelo`); entre nubes vecinas, recto.
- Prueba: inventario §4b, `pisos-nube.test.ts`, `vuelo-esferas.test.ts`. Capturas: `s3t67-nubes-alrededor-cumbre.png`,
  `s3t67-pista-nube-rodillo.png` (antes `s3t62-pisos-en-nubes.png`).

## §4 Árboles colosales y pisos en esferas (la nave: pasa al 2)

- **Árboles colosales: cedros del Líbano que nacen de la pared** (T52, D44, 2026-12-10: «retira los árboles colosales
  verticales; vamos a poner árboles colosales que nazcan de las paredes, de modo que cubran todas las paredes al
  compartir una distancia igual… quedarán más como un marco o borde, dejando el protagonismo sobre el sistema solar, las
  esferas-piso y el agujero negro»; antes, T37–T46, siete cedros de pie en el lago a 512,5 m del centro): **24 pies en
  una red de Fibonacci** sobre la esfera (la misma parte de la pared cada uno; sus vecinos a 657–712 m, `wallSpacing`),
  de los que **crecen 20**: los otros 4 caen donde la nave guarda sitio (el polo de abajo, del agujero negro y el sistema
  solar de T50; la banda de las esferas-piso de T51, donde no queda hondura). Crecen hacia dentro, **como un marco**:
  nada a menos de **790 m del centro** (`MARCO.core`), entre 35 y 430 m de altura nada a menos de 945 m del eje (allí son
  espalderas pegadas a la pared, detrás de las esferas-piso), bajo 35 m nada a menos de 520 m del eje (el agujero
  negro), y nada en la vista de las compuertas (`MARCO.reservas`); la banda de las esferas-piso sale de `BANDA_PISOS` (T51). Cada
  uno en su parte de la pared (más cerca de su pie que de ningún otro). El lenguaje de D24/D32: tronco columnar acampanado
  que se abre en tres guías, **tres pisos de brazos paralelos a la pared** (en el techo, horizontales), una ramilla por
  rama, sin hojas, **madera negra con reflejos plateados**; raíces sobre la roca alrededor del pie. Uno lleva **su raíz
  larga por la pared hasta el lago**: ahí descansa la abeja. Donde estaban los cedros del lago no queda nada (sus raíces a
  flote con sus estaciones, de T52, se fueron con las alfombras: D42, T51). Datos:
  `data/arboles-colosales.ts` (`CEDRO`, `CEDRO_PARED`, `wallTree`), `montana.ts` (`MARCO`, `colossalTrees`); dibujo: `adapters/three/s3-giant-trees.ts` (una malla por cara: 6 llamadas, ~36 600 triángulos);
  detalle en [montana-hueca.md](montana-hueca.md). Prueba: inventario §4, `arboles-colosales.test.ts`, `montana.test.ts`
  (el marco y la vista de las compuertas al centro), PX-51 hasta D61 (la nave pasó al 2).
- **Desde D146–D147 (T110)**: el Sol a la ley de los planetas (627 m, 3,1 Júpiter), órbitas anidadas sin tocarse en la nave ×3, y los 21 pisos en los nueve cuerpos, 2 o 3 en cada uno (`cuotasDePisos`, `PISOS_POR_CUERPO`): [montana-hueca.md](montana-hueca.md) «El Sol a su escala, la nave ×3 y los pisos en todos los cuerpos». Prueba: inventario §3, `pisos-esfera.test.ts`, `centro-galactico.test.ts`.
- **Antes, los pisos repartidos entre el Sol y los gigantes** (D108, T83): Saturno el especial, la cima y Ciencias; Júpiter Servicios y Producción; Urano Entrenamiento; Neptuno Campos; el Sol la planta; ninguno con esfera propia; sus terrazas de cristal se pisan y volando se atraviesan (`ESFERAS_CON_PISOS`, `ESFERAS_PISO`, `Floor.pasable`). Prueba: `montana.test.ts`, `pisos-esfera.test.ts`, `vuelo-libre.test.ts`. Capturas `s2t83-*.png`. Antes (T68–T76):
- **Los pisos, dentro del Sol** (D79, T68): desde T68 cada burbuja de piso está dentro del Sol, detrás de sus estatuas, con su suelo en una terraza y la puerta al sur, al mirador (`SOL_PARA_PISOS`, `ESFERAS_PISO`); el piso especial, que no cabe, en su esfera propia arriba al norte (480 m de alto); la planta de autosustento (T65), en la terraza 1. Se acaba `BANDA_PISOS`. Detalle: [montana-hueca.md](montana-hueca.md) «El sistema solar en el centro…». Prueba: `montana.test.ts`, `pisos-esfera.test.ts`. Captura: `s2t68-piso-en-el-sol.png`. Antes (T51–T67):
- **Los pisos, en esferas de cristal alrededor del centro** (D43, D48, T51; 2026-12-10 «alrededor se pueden crear
  esferas transparentes que contengan cada una uno de los pisos flotando; entonces ya no estarían en las paredes»;
  quietas, para entrar y salir volando; `data/pisos-esfera.ts`): cada piso del santuario 1 tal cual (plano, muebles,
  anillo), la cima de Ciencias con su losa, su plaza, el ring y sus castillos (la residencia) y el piso especial, cada
  uno en **su esfera**: un suelo de cristal llena su redondo a la altura del piso, un borde de cristal no deja caer, y
  una **puerta** redonda con un aro de luz **mira al centro**: dentro, su **rellano**, donde se aterriza. 20 esferas: un
  anillo a 620 m del eje en dos alturas (centros a 100 y 260 m), cada edificio junto y en zigzag (este: Entrenamiento,
  Campos, Ciencias; oeste: Servicios, Producción y la cima), y el piso especial solo al norte (a 740 m del eje, 240 m de
  alto, radio ~188 m); el sur, libre (las compuertas ven el panal entre ellas). Sin repisas, tornapuntas ni cajas de la
  pared. Dentro se anda con la gravedad de siempre. Se llega **volando** (§6). Detalle y números: [montana-hueca.md](montana-hueca.md)
  «Los pisos en esferas». Prueba: inventario §4, `montana.test.ts` («cada piso flota en su esfera…», «desde cada
  compuerta se ve el centro…» con rayos), `pisos-esfera.test.ts`, `caidas.test.ts`. Captura: `s3t51-esferas-entrada.png`,
  `s3t51-dentro-cima.png`.
- Reglas E1–E17: [edificios-y-pisos.md](edificios-y-pisos.md). Prueba: inventario §4, `montana.test.ts` («cada piso
  flota en su esfera…», «los árboles colosales nacen de la pared…»), `caidas.test.ts`.

> **D113 (T89, 2026-12-13): en el reino los pisos dejan sus nubes.** Ni cúmulo bajo cada piso ni cima de nube: los
> pisos conservan las losas, los anillos y la losa de la cima del santuario 1 (`buildS1Scene`, sin copiar; solo se
> quita el armazón, cuyos postes iban a un tronco que aquí no hay) y la cima de nube que se andaba alrededor pasa a ser
> su **rellano de madera** (las mismas tablas del 1: `s1-models.ts` `woodDeck`). Las estructuras vuelven a dibujar su
> cubierta. Sin límite de caída en el reino: del borde se salta al vacío (§14). Captura `s3t89-reino-pisos-madera.png`.

## §5 Pisos y salas

| Piso | Dónde | Prueba |
|---|---|---|
| **Piso especial del entrenamiento** (`SPECIAL_FLOOR`, «Centro de entrenamiento»): NBL, simuladores de Dragon y del LM, robótica, centrífuga, centro médico, SVMF (maquetas), supervivencia, control de misión, gimnasio y trajes, **todas en un solo piso** | En su esfera al norte (D43), a 225 m; edificio «Entrenamiento de astronautas». Su plataforma es suya (acero sobre ménsulas, sin madera), hecha de sus salas en columnas con pasillos de 3 m y un frente de 6 m hacia la puerta de su esfera: las salas ocupan > 2/3 (k = 1) y > 70 % (k = 1,5) | 2026-11-28 «pisos especiales… con su plataforma especial… juntar mas pisos para llenar el piso» | inventario §5, `montana.test.ts` |
| **Criadero** de insectos gigantes: el **piso de cría del santuario 1** (Servicios, `servicios:piso-4`), el mismo plano y código con sus piezas adaptadas (`data/criadero.ts` `CRIADERO.swaps`, modelos en `sanctuary-one/data/models/criadero-insectos.ts`): recintos con el cebo de cada uno (fruta que fermenta, jarabe de azúcar como néctar, tortas de polen y colmena de observación), la cocina del concentrado, el recinto de la educación (tarjetas de colores con premio de azúcar, como las abejas de von Frisch) y gigantes ×400 que llegan (mosca de la fruta, mosca común, mariquita, abeja); qué atrae a cada especie, `ATTRACTANTS` (real). Retos: concentrado, moscas, colmena, educar. Su pizarra es el tablón del censo de la nave (desde D7: los 17 maestros y qué hace cada uno, y las plantas) | En la esfera del piso 4 de Servicios | 2026-11-28 «solo deberíamos tener el de sanctuary1 pero con sus contenidos… adaptado… los atraerán con algún concentrado… les tratan de educar» | inventario §5, `criadero.test.ts`; PX-51 |
| Servicios del campus en los pisos del santuario 1 que los hacen: comer, clínica, aulas, biblioteca, laboratorio, huerto, taller, asambleas (`CAMPUS_IN_S1`) | Pisos del santuario 1, en sus esferas | inventario §5, `montana.test.ts` |
| **Sin paredes ni puertas entre áreas**: donde había un tabique (centro médico, sala de control de la NBL) hay una **tarima** de 0,18 m que se pisa (`fixtures.ts` `partition`, `TARIMA`); las cabinas reales (cámaras hipobárica e hiperbárica, maquetas, simuladores) siguen | Todas las salas | 2026-11-28 | inventario §5 |

Detalle de las salas: [santuario3-detalle.md](santuario3-detalle.md) (PX-49), [santuario3-puestos.md](santuario3-puestos.md).

## §6 Volar: sin alfombras (D42)

- **Sin estaciones de alfombras en la nave** (D42, T51; 2026-12-10 «retira las estaciones de alfombras del santuario 3;
  como aquí todos saben volar no hacen falta y podemos poner algo más valioso en su lugar»): ni en los pisos, ni al borde
  de los túneles, ni en las raíces a flote donde estaban los cedros del lago (T52), ni la ventana de alfombras. **Todos vuelan**: ella con el «Ir» (vuela
  sola de un sitio de vuelo al siguiente, a la vista) o a mano con el hechizo Volar (el cristal de las esferas la para
  salvo en su puerta); las entrenadoras, los maestros y la abeja, por las puertas de las esferas
  (`domain/vuelo-esferas.ts` `caminoDeVuelo`, `application/ruta-volando.ts`).
- **Sitios de vuelo**: el rellano de cada esfera (y el frente de cada anillo), el borde de cada túnel, enlazados todos
  con todos.
- **Lo que liberan** (propuesta para Berón, sin construir): en el borde de cada túnel, una escuela de vuelo (un aro de
  práctica y un tablón que enseña Volar a quien llega) o un mirador con el mapa vivo de la nave.
- Fuera de la montaña siguen las alfombras entre islas (el muelle aéreo, los andenes de la lanzadera y el parque): otro
  sistema, pendiente de Berón.
- **En el 3 sobre las nubes (D62)**: sin cristal: se vuela a mano a cualquier parte; los vuelos planeados rodean las
  nubes de los pisos y entran por su rellano; si toca el mar de nubes, «Volar» se lanza solo ([nubes.md](nubes.md)).
- Prueba: inventario §6, `montana.test.ts` («sin alfombras…», «cada vuelo… sale y entra por las puertas…»),
  `vuelo-esferas.test.ts`, `ruta-volando.test.ts`. Captura: `s3t51-entrando-volando.png`.

- **D118 (T93, 2026-12-13): sin ningún transporte salvo el cohete** en las dos zonas: ni alfombras, ni el muelle aéreo,
  ni el helicóptero S-92 ni sus helipuertos y máquinas de navegación (`data/reino-nubes.ts` `RETIRADO_S3`). Todos
  vuelan: ella con «Volar» o el «Ir», las integrantes y los maestros solos.

## §7 La abeja: nace en su esfera blanquecina, junto a la cima de Ciencias (D120; antes en su nube)

> **D120 (T94, 2026-12-13; Berón 2026-12-12: «la abeja nace en una esfera blanquecina transparente» para ver todas sus
> fases)**: sin nube. En su sitio del reino, una esfera de bruma blanquecina y translúcida (~224 m de ancho, 1,3 largos
> de abeja de radio: sigue su tamaño), con su celda de cera translúcida en el centro, la boca hacia la cima de Ciencias:
> se ven el huevo, la larva, la prepupa, la pupa y la adulta. Al nacer atraviesa la bruma y se agarra a la esfera por
> fuera, cabeza arriba (`esferaDeReposo`). Los vuelos la rodean (`esfera-abeja`). Área «La abeja: nace en su esfera».
> Prueba: inventario §7, `pupa-abeja.test.ts` (D120), `abeja-miembro.test.ts` (`flancoDeEsfera`). Detalle:
> [pupa-abeja.md](pupa-abeja.md). Lo de abajo es la historia.

> **D64 (T65, 2026-12-11: «los insectos gigantes pertenecen al aire por lo cual se quedan en sanctuary3, ahora la abeja
> pasaría a nacer en una nube»)**: la abeja es del 3. Nace dentro de **su nube**, un cúmulo congesto (`NUBE_ABEJA`);
> desde D73 (T67) en la corona alrededor de la cumbre, junto a la cima de Ciencias (antes en el centro del anillo), cima a
> 500 m, con la boca de su celda hacia la cima de Ciencias. Sale volando y
> reposa y duerme agarrada al flanco de la nube, cabeza arriba (`nubeDeReposo`). Su área («La abeja: nace en su nube»)
> sale en el Mapa del 3, y su «Ir» lleva al rellano de la cima. En la nave (el 2) ya no hay nada de ella. Prueba:
> inventario §7, `pupa-abeja.test.ts` (D64), `abeja-miembro.test.ts`. Detalle: [pupa-abeja.md](pupa-abeja.md).
> Antes (D62), la abeja se fue con la nave al 2; lo de abajo es la historia.

**Desde T57 (D55, D56, D58, 2026-12-11: «el panal me parece que pedí que se quitase; la abeja debe nacer del agujero
negro»)**: sin panal ni árboles (`PANAL.activo`, `ARBOLES_COLOSALES.activos` los devuelven). Su celda de cría está
dentro del agujero negro (sombra de 90 m), con la boca al sur: nace de él, sale volando y va a la pared de la nave, donde
reposa y duerme agarrada cabeza arriba sobre el lago (`paredDeReposo`), nunca en el suelo. Lo de abajo, hasta T52.
Prueba: inventario §7, `pupa-abeja.test.ts` (D55), `abeja-miembro.test.ts`, `centro-galactico.test.ts` (D58).

**El panal** (D3, 2026-12-08: «la celda de la abeja pasa a ser un panal real, semitransparente para ver el desarrollo
dentro»; D13, 2026-12-09: «el panal puede ir a 90m supongo, lo que quiero es que sea visible desde la entrada»; T25): un
panal real de cera semitransparente, de dos caras (19 celdas hexagonales en cada una, con dos paredes verticales y
subidas 13°; miel operculada arriba, un anillo de polen y celdas limpias alrededor de la cría), **flota en el eje de la
nave con su celda de cría a 90 m** sobre el lago y **su cara sur hacia las compuertas**: se ve entero desde el borde del túnel
de cada compuerta (con los cedros de la pared, D44). En
esa celda vive una obrera de *Apis cerana* sus 19 días reales; al nacer sale por la boca, rodea el panal y va a la raíz
larga de un cedro de la pared, donde reposa agarrada (T38, D20, D44: `bajadaAbeja` con su fin); duerme agarrada a la cara del panal. **Sin posadero ni tarima
debajo** (D34, T43): bajo el panal, el lago; su área del Mapa es la del panal y su «Ir» lleva al **mirador**, el borde del
túnel de la compuerta sur (`PUPA_POINT`); sus maestros le enseñan junto a su tronco, cerniéndose ante ella.
**La abeja, miembro del santuario**: su vida de obrera y, desde D34 (T44, 2026-12-09: «ya nace como una hechicera nivel
3… cumple una jornada; no hace falta que nadie le enseñe»), **nace hechicera de nivel 3**: sin lecciones, su grimorio con
los hechizos enteros (T56: los 10, con todas sus opciones) y todas las tareas; su jornada de integrante: duerme en el panal, come y descansa en la raíz de su cedro de la pared,
vigila, carga y baila como abeja, y en sus puestos (rotan) y en la clase del aula, **en su forma humana** (1,85 m
como los maestros, D41; el hechizo de forma humana de los maestros, el «Cambio de forma» desde T54); junto a ella, el botón naranja abre su tarjeta con su grimorio. Se guarda en la
partida. Ajuste «Duración del desarrollo de la abeja».
Prueba: inventario §7 y §7b, `pupa-abeja.test.ts`, `abeja.test.ts`, `abeja-miembro.test.ts`, `abeja-jornada.test.ts`,
`s3-bee-pupa.test.ts`, `miembro-animal.test.ts`. Recorrido: PX-51. [pupa-abeja.md](pupa-abeja.md).

## §8 El lago y sus larvas

**El lago es toda la mitad de abajo de la nave desde T35** (§3, D23; de la esfera desde D36). Sus larvas, como sigue (sus datos quedan en el
fondo viejo, −40 m).

**Retiradas de la vista con D7** (2026-12-08: «en el santuario 3 solo existen los insectos gigantes maestros»; §11): el
lago sigue claro y sus datos siguen (`LAKE_LARVAE`, `naveLake`), pero no se dibujan (`LARVAS_EN_LA_NAVE = false`). Lo de antes:
cuatro especies reales ×400 con su ciclo (ninfa de libélula *Pantala*, efímera *Baetis*, tricóptero, quironómido), en el
fondo a 40 m, en el anillo de agua clara alrededor de la isla central (de 288 a 340 m del centro, `naveLake`), juntas en cuatro lechos con todas las especies (`LARVA_BEDS`), visibles desde arriba por el agua clara y al
bucear (la etiqueta dice la larva y su etapa). **Se perdieron de vista en la v3** (el lago se dibujaba como el mar opaco
del santuario 1): por eso esta lista. Prueba: inventario §8, `larvas-lago.test.ts`. Recorrido: PX-51. [larvas-lago.md](larvas-lago.md).

## §9 Plantas: una percha para cada insecto

**Retiradas con la isla (T35, D18, §11)** y **la flora del Carbonífero, en espera de Berón** (D33, 2026-12-09: «no vamos
a incorporar la flora carbonífera hasta próximo aviso»): solo sus datos (`data/plantas-nave.ts` `NAVE_TREES`,
`data/carbonifero.ts`); ni en la escena ni en el censo de la nave (T43 quitó su escena y su cadena, y las plantas que el
censo contaba sin dibujarse). Desde D7 los únicos
insectos gigantes de la nave son los maestros, que se posan y duermen en las ramas de los árboles colosales (abajo,
«Las ramas…»). Lo que había:

Árboles del Carbonífero a tamaño real (*Lepidodendron*, *Sigillaria*, *Calamites*, *Psaronius*, *Cordaites*) **por toda la
isla central**, no en una esquina (2026-11-28 «es importante que haya suficientes plantas para que todos los insectos gocen de un
espacio para posarse»; «en el centro existe una isla con toda la flora y fauna»; `data/plantas-nave.ts`):

- seis anillos escalonados por la isla (de 70 a 270 m del centro, cada 40 m; un árbol cada 36 m), sin plantas en el
  la estación de la isla ni los muelles; ninguna al pie de los muros;
- el tramo del bosque del Carbonífero, más espeso: un árbol cada 16 m;
- el jardín de la pupa: helechos arborescentes cada 9 m.

**La cuenta** (`PERCH`, nuestro): ningún hogar de insecto a más de **40 m** de una planta (un insecto de 1 cm ×400 mide
4 m: diez largos suyos), y al menos una planta por cada **4** insectos del ajuste más alto de animales por persona (6:
~100 insectos → ≥ 25 plantas). Hoy hay ~410 plantas. Prueba: `plantas-nave.test.ts` (cada especie, 200 hogares cada una;
los cuatro lados de la isla con ≥ 15 % cada uno; el bosque con ≥ 40 árboles en 120 m), inventario §9.

**Las ramas de los árboles colosales** (2026-12-07 «tendrán suficiente área en sus ramas para todos los insectos
(posarse, hacer nidos)»; D19, 2026-12-09: «los insectos gigantes posados sobre las ramas»): cada brazo de los cedros de la pared, sobre el lago y el paso de las alfombras, de
≥ 2,4 m de ancho y ≤ 35° de pendiente da una percha cada 8 m sin madera en sus 14 m de encima
(`plantas-nave.ts` `branchPerches`, ~1 470 en los cedros de la pared desde D44; ~2 300 en los siete del lago, T43), y bajo los brazos gruesos, donde nace una rama, hay
sitios para nidos colgados (`nestSites`, ~70). `branchPerchOf(x, z, semilla)` da una de
las más cercanas a un hogar (repartidas por la semilla); `perchOf` la da cuando una rama está más cerca que cualquier
planta. (Las plantas del Carbonífero, que se quedaban como perchas bajas, esperan desde D33.)

## §10 Fauna

| Dónde | Qué | Prueba |
|---|---|---|
| Dentro (sin isla ni tarima: viven en las ramas de los árboles colosales y dan clase en el aula del campus, D34) | **Solo los maestros** (D7, 2026-12-08 «en el santuario 3 solo existen los insectos gigantes maestros»): uno por insecto gigante real de Gilgit-Baltistán ×400 (los datos de la especie siguen en `data/bioma.ts`); de su cadena solo quedan las plantas (`naveVida`, para el censo) | inventario §10, §11; PX-51 |
| **Los maestros** (T11, 2026-12-07 «son artificiales con inteligencia humana… son los maestros de sanctuary3») | Los 17 insectos gigantes, insecto-humanos artificiales, uno por especie: su materia (todas las lecciones del pulpo tienen maestro; la abeja ya no tiene lecciones, D34), su **jornada** (T77, D98: **duermen y descansan en su cama**, una plaza de abajo de una litera de un aposento de la Residencia de la cima de Ciencias, a talla humana y en su forma humana: `sitio-aula.ts` `camasEnResidencia`; ya no en las ramas, los rellanos ni la nube de un piso; la abeja hechicera también duerme allí y come en el comedor; salen a lo de fuera cambiando de forma delante de la nube de un piso, sin túnel; D46, T53: desayunan, comen y cenan en el comedor del Restaurante y hacen el yoga, el entreno y la clase en los pisos humanos, a talla humana; D45: cada hora en el área que les da la rotación, la sala de yoga, el gimnasio, la calistenia o el aula, cada una con su aforo, con las entrenadoras y la abeja; D47: van a la carrera), volando de un sitio a otro a su tamaño; **el piso de clase** (D34, T43: el aula del campus en la cima de Ciencias, a talla humana con su hechizo como en su puesto: `application/sitio-aula.ts`; con ellos, si le toca, la abeja hechicera en su forma humana, 1,85 m como ellos, T44 y D41). Sin escuela propia ([maestros-s3.md](maestros-s3.md)). **Solo en el 3** (D64, T64: «los insectos gigantes pertenecen al aire»): en el 2, la nave de agua, los maestros son criaturas acuáticas con forma humana (T75: 14, con la temática «la vida que vence a la muerte»; [maestros-s2.md](maestros-s2.md)) | inventario §10b, `maestros.test.ts`, `sitio-aula.test.ts`, `camas.test.ts`, `areas-aforo.test.ts`; PX-51 |
| **Fuera de la montaña son insectos** (D7, 2026-12-08 «tienen forma humana por un hechizo que desactivan al salir de la montaña… en su tiempo libre salen a volar, explorar y jugar con los animales… con los recién llegados… a enseñarles hechizos en el aire, sobre el mar») | Salen por una compuerta, deshacen su **hechizo de forma humana** fuera y quedan con la forma de su especie; su **tiempo libre** (20–21:30) fuera: vuelan alrededor de la cumbre, exploran la ladera a pie o juegan con un animal; la **clase de elementales** (16–18): cuatro integrantes del día (insectos y personas) enseñan fuego, agua, aire y tierra a los recién llegados en el aire sobre el mar ([maestros-s3.md](maestros-s3.md) «Fuera de la montaña», [santuario3-iniciacion.md](santuario3-iniciacion.md) «La clase de elementales») | inventario §10d, `maestros.test.ts`, `clase-elementales.test.ts` |
| **Los encargados** (T21, 2026-12-07 14:57 «son los encargados del sanctuary3 solo por debajo de la magnate… los humanos deben superar a los insectos gigantes»; 16:30 «en el duelo el jugador debe poder bloquear, esquivar y recibir los ataques/hechizos y responder de forma amigable») | Los mismos 17, **animales mágicos** con categoría de humano, hechicero y miembro: cada uno dirige un puesto del entrenamiento de astronauta (o dos) en los bloques de tareas, encogido a talla humana con su hechizo, junto a una persona de turno **igual que él** (D1: no ayudantes), y **los puestos rotan cada día** (`application/rotacion.ts`); inician a los nuevos (recepción del avispón); se les supera en un **duelo amistoso** en su puesto, y con los 17 se abre el santuario 4 («Insectos superados n/17», guardado en la partida) ([santuario3-puestos.md](santuario3-puestos.md) «Encargados», [duelo-amistoso.md](duelo-amistoso.md)) | inventario §10c, `encargados.test.ts`, `duelos-insectos.test.ts`, `duelo.test.ts`, `aerial-state.test.ts`, `level.test.ts` |
| Fuera | Fauna y flora reales al doble (§1, D87) | §1 |

Nunca al pie de los muros (2026-11-28 «he visto que haz puesto fauna en el anillo del borde… es incorrecto»): cada
zona de la isla de fuera es el tramo del anillo de la isla central en su dirección (`hallGeo`). Prueba: inventario §10,
`hall-geo.test.ts`. Detalle: [bioma-s3.md](bioma-s3.md), [carbonifero.md](carbonifero.md).

**Se ven (2026-11-28, «no he visto a ningún insecto gigante, ¿dónde están?»)**: se dibujaban a su tamaño real de
centímetros (la escena de los insectos no aplicaba ×400: `s3-carbon.ts` ahora usa `drawScale`), y en noviembre casi todos
dormían o eran huevos y pupas. Ahora la nave tiene **su estación**: el año de Gilgit seis meses adelantado (`NAVE_SEASON`,
ficción: la pirámide la alumbra y calienta; `naveBiome`), así que al llegar es finales de mayo dentro y ~85 % vuela. En
reposo (de noche) los voladores se **posan en la copa** de la planta más cercana (`perchOf`, `PERCH_AT`).
**La escala**: cada especie con su largo real con fuente (`INSECT_LENGTH`), todos ×400 desde la mosca de la fruta (1 m):
mosca común 2,8 m, abeja 4,4 m, cucaracha americana 16 m, mantis 28 m. Nuevas: **mosca común** (*Musca domestica*) y
**cucaracha americana** (*Periplaneta americana*). Con el Carbonífero retirado, los insectos de la regla son todos de
Gilgit; hay ~410 plantas (≥ 1 por cada 4 del ajuste más alto). Prueba: `bioma.test.ts`, `hall-geo.test.ts`,
`plantas-nave.test.ts`, inventario §10.

**Menos insectos y su día a medida (2026-12-07, «vamos a reducirlo a 1, pues parece que va lento… ¿se han creado con sus
ciclos de vida y comportamientos a medida?»; «las cabras… un paso adelante y atrás», «las aves… en el suelo aleteando»)**:
ajuste propio **«Insectos gigantes por persona»** (1–6, **1 por defecto**: 17 insectos, uno de cada especie; antes 68 con
el ajuste compartido, que queda para el santuario 1). Cada especie, dentro y fuera, vive su **rutina** con fuente
(`data/bioma-rutinas.ts`, `application/biome-routine.ts`): los insectos van de flor en flor o de planta en planta, comen,
se posan y descansan, y duermen en la copa o en su nido; fuera las cabras pastan en rebaño y descansan en las repisas, y
las aves suben en las térmicas, planean y se posan con las alas plegadas. Los árboles de la nave, con nivel de detalle
(`s3-carbon.ts`). Prueba: `biome-routine.test.ts`, `biome-life.test.ts`, `bioma.test.ts`, `settings.test.ts`. Detalle:
[bioma-s3.md](bioma-s3.md) §Movimiento.

## §11 Retirado a petición de Berón

| Qué | Cuándo y cita | Prueba de que no vuelve |
|---|---|---|
| **Las salas del cuartel en el 3** (NBL, simuladores, robótica, centrífuga, centro médico, SVMF, supervivencia, control de misión: los puestos 1–10) y **la plataforma de tripulación sobre su nube** (cubierta sin columnas, con la torre de 77 m) | 2026-12-12 (D119) «el entrenamiento pasa al 2»; (D116) «la plataforma también es un edificio-árbol con relleno de agua». Siguen en el plano de la nave (`buildLayout(k, "nave")`, el 2); en el 3, `SALAS_ESPECIAL_S3` (gimnasio y trajes) y el lanzacohetes (T91) | inventario §16; `lanzacohetes.test.ts` |
| **El helicóptero S-92, los helipuertos** (del campus, de la lanzadera, de la plataforma y del glaciar) **y las máquinas de navegación**, **las alfombras y el muelle aéreo**, y **la pista de hielo azul con el Il-76MDK** (su nube en rodillo): sus datos siguen en el plano (las pruebas de los puestos y el entrenamiento del 2, T95); el 3 no los dibuja ni los anda; el puesto 6 (el Il-76) queda **inerte** en el 3 | 2026-12-12 (D118) «fuera cualquier alfombra o transporte que no sea el cohete, porque todos sus miembros vuelan»; (D119) «la pista y el Il-76 se van con él» | inventario §14; `reino-nubes.test.ts` |
| **Las nubes bajo los pisos** (los cúmulos y sus cimas que se andaban) y las de las estructuras, en el reino | 2026-12-12 (D113) «vuelven a su suelo de madera y sus anillos de madera… de momento dejarán de ir sobre nubes» | inventario §14; captura `s3t89-reino-pisos-madera.png` |
| **El 3 en una sola escena** (los pisos alrededor de la cumbre de la isla) | 2026-12-12 (D110) «No es posible volar de una a otra porque la distancia es colosal. Dos escenas» | inventario §14 |
| **El relieve de los murales** (T58, `s3-murales-relieve.ts`), **el Sol que orbitaba el agujero negro** con su camino, `SOL_GALACTICO`, `ZONA_SISTEMA_SOLAR`, `TECHO_SISTEMA_M`, y **el anillo de pisos** alrededor del centro (`BANDA_PISOS`): los murales vuelven a ser estatuas, por terrazas fieles al mural; el Sol, quieto en el centro; el agujero negro, al polo de abajo; los pisos, dentro del Sol (§3) | 2026-12-11 (D77) murales como estatuas por pisos; (D78) «agujero negro opuesto» a la Vía Láctea y el sistema solar en el centro; (D79) los pisos dentro de las esferas | inventario §3; `centro-galactico.test.ts`, `estatuas.test.ts`, `montana.test.ts` |
| **El mar de nubes y los bancos de nube** (T62: el plano del mar dibujado como la cima de un mar de estratocúmulos, sus lomas y los bancos alrededor de cada base; «Volar» que se lanzaba solo al tocarlo): el mar vuelve a ser agua | 2026-12-11 07:29 (D76) «el agua que rodeaba la isla se convirtió en nubes y eso no está contemplado, debe volver a ser agua» | `nubes/data/nubes.test.ts` (sin estratocúmulos en el 3), inventario §4b |
| **Los edificios-árbol de la lanzadera y del parque** (sus troncos de agua, ascensores, ramas, puntas, techos y la corona sobre el techo) y **sus pisos vacíos** (fábrica de cohetes, garajes, taller de paneles, pisos libres); **las losas** de los pisos del santuario 1 sobre sus nubes; **los pretiles** de los casquetes y del muelle, el casco y las columnas de la plataforma y la mareal (en el 3) | 2026-12-11 07:29 (D74) «los edificio-árbol se supone que se desmontan, y sus pisos que no estén vacíos pasan a nubes; las nubes ya ofrecen un suelo adecuado de modo que los pisos no requieren suelo» | `pisos-nube.test.ts` (D74), inventario §4b |
| **El anillo de pisos sobre el mar al sur de la isla** (T62) y **el glaciar grande** (3,3 km, con la pista): los pisos, en la corona alrededor de la cumbre; la pista, en su nube en rodillo | 2026-12-11 07:29 (D73) «las nubes deben estar todas alrededor de la punta de la montaña»; (D74) «la pista de aterrizaje también es una construcción… pasa a una nube» | `pisos-nube.test.ts`, inventario §4b |
| **La abeja en la nave** (nacía del agujero negro y reposaba en la pared de la nave, T57; desde D61 se había ido con la nave al 2): ahora nace en su nube del 3 (§7) | 2026-12-11 (D64) «los insectos gigantes pertenecen al aire por lo cual se quedan en sanctuary3, ahora la abeja pasaría a nacer en una nube» | inventario §7 (sin área ni mirador en la nave), `pupa-abeja.test.ts` |
| **El interior de la montaña en el 3** (la nave: su esfera, su lago, los cedros de la pared, el centro galáctico, los murales y las esferas de los pisos) **y sus tres compuertas con sus portales y túneles**: el 3 pasa a estar sobre las nubes; los pisos, cada uno sobre su nube (§4b); la nave, al santuario 2 | 2026-12-11 (D62) «quitamos el interior de la montaña y pasamos los pisos a sus propias nubes»; (D61) «esta nave se va a mover a sanctuary2» | inventario §2, §4b; `pisos-nube.test.ts` |
| ~~**El mar de agua del 3**~~ (T62 lo hizo un mar de nubes): **vuelve** con D76 (T67), arriba | 2026-12-11 (D62); deshecho 07:29 (D76) | `nubes/data/nubes.test.ts` |
| **El cristal de las esferas** (el borde de cristal del suelo de cada piso, `bordeCristal`, y el cristal que paraba al volar, `cristal`), **sus puertas** (el aro de luz y el hueco; los vuelos por puerta y porche) y **el lago a media esfera** con su superficie en el ecuador: las esferas pasan a ser burbujas de aire traspasables en la nave llena de agua (§3) | 2026-12-11 (D59) «las esferas deben ser traspasables»; (D60) «vas a llenar la nave de agua» | inventario §3, `montana.test.ts`, `pisos-esfera.test.ts`, `vuelo-esferas.test.ts` |
| **Las estatuas del sistema solar** (T50: las figuras de cada escena en el suelo de su esfera, `data/estatuas.ts`, `domain/estatuas.ts`, `s3-estatuas.ts`): pasan a murales en relieve, con la pintura y la composición de cada mural (§3) | 2026-12-11 (D57) «que de frente se vean idénticos al mural, pero con profundidad» | inventario §3; `muros-nave.test.ts`, `centro-galactico.test.ts` |
| **La isla central** (`ISLE`, `entrenamiento:isla`: 560 m de hierba) con su estación de alfombras, sus ~410 plantas del Carbonífero (anillos, bosque y jardín de helechos de la pupa) y el bosque en Áreas | 2026-12-09 (D18) «quita la isla de modo que es más fácil ver las paredes y punta de abajo» | inventario §3, §9, §11; `plantas-nave.test.ts` |
| **La tarima del centro** (T35: `CENTRE_DECK`, `entrenamiento:centro`, ~210 × 200 m) con su estación de alfombras, el posadero de la abeja con sus tablas (`PUPA_GARDEN_AREA`) y la **Escuela de los maestros** (`entrenamiento:maestros`: una calle por maestro con esterilla, carga, mesa, taburete y pizarra): las clases pasan al aula del campus, el resto de su jornada a sus ramas (§10) | 2026-12-09 (D34) «los insectos maestros: no recuerdo haber pedido que den clases en una tarima de la isla; se supone que ya tenemos un piso de clase» | inventario §3, §7, §10b, §11; `pupa-abeja.test.ts`, `maestros.test.ts` |
| **Los cedros de pie en el lago** (siete, a 512,5 m del centro, ~823 m de alto, con raíces de árbol invertido) | 2026-12-10 (D44) «retira los árboles colosales verticales; vamos a poner árboles colosales que nazcan de las paredes» | inventario §4; `montana.test.ts` |
| **Las placas del follaje** de los cedros (una por rama, plateadas, T37) | 2026-12-09 (D32) «parece que los árboles tienen hojas, quítalas, pues cubren mucho la vista» | inventario §4; `arboles-colosales.test.ts` |
| **La flora del Carbonífero** en la nave (su escena y su cadena, y las plantas del censo de la nave que no se dibujaban): en espera, solo sus datos (§9) | 2026-12-09 (D33) «no vamos a incorporar la flora carbonífera hasta próximo aviso» | inventario §9; PX-51 |
| **Las estaciones de alfombras de la nave** (de cada piso, del borde de cada túnel, de las raíces a flote de los cedros del lago (T52), el piso especial y la cima; la ventana de alfombras y la alfombra como transporte dentro): todos vuelan (§6) | 2026-12-10 (D42) «retira las estaciones de alfombras del santuario 3; como aquí todos saben volar no hacen falta» | inventario §6, §11; `montana.test.ts` |
| **Los pisos en la pared de la esfera** (centrados en cada lado y apilados, T46), sus repisas de piedra, sus tornapuntas y las cajas altas de la pared (`sphereRingHigh`): pasan a sus esferas de cristal (§4) | 2026-12-10 (D43) «…esferas transparentes que contengan cada una uno de los pisos flotando; entonces ya no estarían en las paredes» | inventario §4; `montana.test.ts` |
| **Los muelles de los túneles** («puentes»: 48 × 34 m de cada túnel hacia la isla); sus estaciones de alfombras pasan al borde de cada túnel | 2026-12-09 (D14) «se deben quitar los puentes, las alfombras voladoras pueden ir al borde del túnel» | inventario §2, §11; `montana.test.ts` |
| **Los murales-planeta de la pared** (los discos pintados del Sol y los 8 planetas, su atlas, sus órbitas de hilo en la pared) y **la imagen de Sagitario A\* pintada en el polo de arriba** con su nombre: pasan a estatuas en esferas de vidrio alrededor del agujero negro en 3D, en el centro (§3) | 2026-12-10 (D43) «los murales pasen a ser objetos 3D… dentro de esferas transparentes… dicho agujero negro se puede colocar en el centro» | inventario §3, PX-51 (sin `nave-murales-planetas`) |
| **El rombo** (la pirámide en punta y su espejo, muros de ±200 m y caras a ~52°): pasa a ser una esfera de 1025 m de radio; sus pisos, compuertas y cedros, recolocados en ella | 2026-12-10 (D36) «¿puedes cambiar el rombo a una esfera?» | inventario §3, `esfera.test.ts`, `montana.test.ts` |
| El fondo del lago a −40 m (pasa a ser la mitad de abajo del rombo, agua transparente) y Sagitario A\* en la cara norte (pasa a la punta de abajo) | 2026-12-09 (D17, D23) «la otra punta tendrá a Sagitario A*» | inventario §3, `cielo-nave.test.ts`, `esfera.test.ts` |
| Sagitario A\* y las constelaciones en la punta de abajo (pasan a la de arriba) y el Sol y los planetas arriba (pasan bajo el agua); el color propio de cada mural (planetas y la fotosfera del Sol: un gris común) | 2026-12-09 (D31) «cambia de lado Sagitario A* con la Vía Láctea…», «debes quitarles el color de fondo» | inventario §3, `muros-nave.test.ts`, `cielo-nave.test.ts`, `constelaciones.test.ts` |
| Starship (nodriza) inundada en el lago, con su pasarela, áreas y estación | 2026-11-28 «retira la nodriza» | inventario §11, `montana.test.ts` |
| Cuevas en la cara sur (sustituidas por compuertas) | 2026-11-28 | `montana.test.ts` |
| Globo de nubes (sustituido por la pupa) | 2026-11-26 | PX-51 |
| Pisos en los troncos y sus puertas de tronco (los pisos pasan a los muros, sin perder ninguno) y el piso de madera alrededor de las salas de entrenamiento (sustituido por el piso especial) | 2026-11-28 «los pisos se deben pasar a nacer directamente de las paredes» | `montana.test.ts` |
| Tabiques y puertas entre áreas de un piso (sustituidos por tarimas) | 2026-11-28 | inventario §5 |
| Criadero en la isla central (sala propia `crianza` con insectario, colmena y tablón): pasa al piso de cría del santuario 1 adaptado (§5), con sus retos y el tablón | 2026-11-28 «solo deberíamos tener el de sanctuary1» | inventario §5, §11 |
| **Los insectos de la nave que no son maestros** (D7): la cadena de insectos gigantes de la isla central (antes se dibujaba al apagar a los maestros), sus colonias y obreras, y **las larvas del lago** (§8: sus datos siguen, no se dibujan); quedan las plantas | 2026-12-08 «en el santuario 3 solo existen los insectos gigantes maestros» | inventario §11 (`naveVida`, `LARVAS_EN_LA_NAVE`); PX-51 |
| Gigantes del Carbonífero (Arthropleura, cucaracha primitiva *Archimylacris*, Mazothairos, Meganeura, Meganeuropsis) y su banco de insectos pequeños, con su conducta (`carbonifero-conducta.ts`) y sus cuerpos; **la flora se queda** (§9) | 2026-11-28 «no es necesario traer los del carbonífero» | inventario §11, `carbonifero.test.ts` |
| Andén de roca al pie de los muros (`entrenamiento:orilla`; quedan los muelles de las compuertas) | 2026-11-28 «he visto que quedó en anillos de tierra en el borde la pirámide, quitarlo» | inventario §11 |
| Muelle de la pupa hasta el pie del árbol más cercano y su plataforma de tierra (la pupa pasa a la isla, sobre tarima) | 2026-11-28 «se solapa el camino y su plataforma, se supone que eso ya no debe existir» | inventario §7, §11; `pupa-abeja.test.ts` |
| Suelo de tierra de la isla (pasa a hierba) | 2026-11-28 «debería ser de hierba no?» | inventario §3 |
| Ramas de agua y puntas frutales de los árboles colosales (y sus plataformas); su copa solo en la punta (sustituida por ramas de glicinia a lo largo) | 2026-11-28 «los árboles colosales no tiene eso y nacen de la tierra bajo todo el agua» | inventario §11 (`FloorPlacer.noBranches`) |
| Restos de árbol-edificio en los árboles colosales: la base negra, el tronco de agua con su acrílico y su puerta («la fila inicial de agua»), los fotobiorreactores de espirulina («generadores de oxígeno»), las máscaras, el armazón y la corteza de columna hasta el techo (sustituidos por las glicinias de bloques, §4) | 2026-12-07 «sigo viendo en los árboles colosales residuos de los árboles-edificio como una plataforma base, una fila inicial de agua y los generadores de oxígeno; quizás sale mejor rehacerlos de cero» | inventario §11, `montana.test.ts` |
| Residencia en el muro norte (E17), con su estación de pie: se duerme en el piso de los castillos | 2026-11-28 «la residencia anclada en la pared se puede quitar» | inventario §11, §13 |
| Registros incas de los muros (cantería de Hatun Rumiyoc y Sacsayhuamán, hornacinas, tocapus): no eran pinturas; los sustituye el rollo de Qingming | 2026-12-07 «unas como tablas… de una civilización que no dejaba pinturas, se puede reemplazar por pinturas de otra civilización» | inventario §3, `muros-nave.test.ts` |
| El sol en el vértice con los planetas por las cuatro caras (20 m por UA; no se veía): el sistema solar pasa a la cara norte | 2026-12-07 «el sistema solar no es visible» | inventario §3, `cielo-nave.test.ts` |
| Los discos oscuros de T5 (un círculo de 680 m con marco dorado por cara, y la gorra de la Vía Láctea en la punta): los sustituye un solo cielo con los sistemas dibujados sobre él | 2026-12-07 13:15 «parece que has creado paneles circulares con cada sistema con lo cual se ven aislados en lugar de parte de un todo» | inventario §11 (`SKY` sin `disc`), `cielo-nave.test.ts` |
| Los paneles de estación (con asideros y respiraderos) por encima de las pinturas: la franja alta de los muros y las cuatro caras del techo; pasan a ser cielo | 2026-12-07 13:15 «los paneles con respiraderos que conforman los espacios vacíos de la pirámide… se quitarán» | inventario §11, `s3-mountain.test.ts` |
| La celda de la abeja colgada bajo el vértice con su pedúnculo de cera: flota en el centro vertical de la pirámide | 2026-12-07 13:15 «la abeja ya no va en la punta y pasa a estar en el centro vertical de la pirámide, flotando» | inventario §7, §11; `pupa-abeja.test.ts` |
| La celda suelta de la abeja flotando a media altura (~512 m), boca abajo: pasa a ser un panal real a 90 m, de cara a las compuertas (T25) | 2026-12-08 (D3) «un panal real, semitransparente»; 2026-12-09 (D13) «el panal puede ir a 90m… que sea visible desde la entrada» | inventario §7, §11; `pupa-abeja.test.ts` |
| Las paredes de estación con respiraderos **entre y bajo los murales** (todos los paneles de los muros) | 2026-12-08 (D2) «Quita las paredes con respiraderos que hay entre los murales» | inventario §11 (`SKY.fromY` = pie de los muros), `s3-mountain.test.ts` |
| Los 48 registros rectangulares de los murales (4 por muro, 160 × 120 m) y la greca de la cornisa: sus escenas pasan a los murales-planeta | 2026-12-08 (D2) «Los murales son redondos como planetas» | inventario §3, `muros-nave.test.ts` |
| Las cuatro ventanas de sistemas de T16 (sistema solar con órbitas de JPL y asteroides del santuario 6, Alfa Centauri, Barnard, Épsilon Eridani y las flechas a los vecinos) y Sagitario A\* en el vértice (pasa a la cara norte: el vértice es el Sol) | 2026-12-08 (D2) «En la cima va el mural más grande: el Sol»: los murales de los planetas son el sistema solar y las tapaban | inventario §11 (`SKY` sin `window`), `cielo-nave.test.ts` |
| El fondo de arena del lago (pasa a ser espacio) | 2026-12-08 (D2) «El suelo de la pirámide también es espacio, con estrellas y oscuridad» | `s3-mountain.test.ts` (sin `nave-fondo`) |

## §12 Personas, retos, vuelos e interfaz

| Elemento | Detalle | Prueba / recorrido |
|---|---|---|
| Entrenadoras | **Integrantes iguales a los insectos** (D1, 2026-12-08: «todos los integrantes saben hacer todo… no son ayudantes, son iguales»): dirigen cada puesto con su insecto, **rotan cada día** entre las de su base y **enseñan los elementales** sobre el mar cuando les toca (§10); 16 con su oficio y turnos; entre sitios de vuelo **vuelan solas y muy rápido** (marcha x6, 48 m/s, con la animación de vuelo `CubeFigure.fly`), por las puertas de las esferas (D42, D43: sin alfombras) | [santuario3-puestos.md](santuario3-puestos.md); `adapters/three/s3-trainers.ts`; inventario §12; PX-46, PX-47 |
| Retos de la iniciación (13 puestos + lanzamiento; D119, T95: los puestos 1–10 en el Cuartel del santuario 2, que da el permiso del cohete; en el 3, el traje, el lanzamiento y el glaciar) | Cada reto trazado como compuesto químico real; Vista HUD / Vista panel y la cámara encuadra | `retos-trazos.test.ts`, inventario §12; PX-46–48 |
| ~~Helicóptero S-92 y vuelos entre islas~~ | **Retirado del 3 (D118, T93)**: sin helicóptero, helipuertos ni máquinas de navegación; el aterrizaje a mano (puesto «Manual») se va con el entrenamiento al 2 (D119, T95) | §11, §14; [aterrizaje.md](aterrizaje.md) |
| Lanzamiento y paso al santuario 6 | Falcon 9 / Dragon, cita con la Starship en órbita | [santuario3-lanzamiento.md](santuario3-lanzamiento.md); PX-48 |
| **Historia: del 3 directo al 6** (ficción) | En modo historia Doménica pasa del santuario 3 directo al 6 (el 3 es la puerta del 6: su lanzamiento lleva allí), despidiéndose de los amigos que siguen a otros santuarios: Kushal sigue al 4 (`story/data/ruta.ts` `STORY_ROUTE`) | Berón ronda 5 «Domenica en modo historia pasará directo de sanctuary3 a sanctuary6… Kushal que seguirá a sanctuary4» | inventario §12 |
| Interfaz | Mandos de la Switch (los botones mantenidos, en naranja), Tareas («+»), **Mapa** («−», antes «Áreas») con filtros, chip **«Personajes»** (las entrenadoras donde están; «Ir» va a ella) y alcance isla → edificio → piso (sin ventana de alfombras dentro desde D42), etiqueta de la etapa de la pupa o de la larva, tablones del censo | [santuario3-escena.md](santuario3-escena.md); PX-45, PX-51 |

## §13 Volar (antes control gravitatorio) y residencia en el piso de los castillos (ficción)

| Elemento | Detalle | Petición | Prueba / recorrido |
|---|---|---|---|
| **Volar** (antes control gravitatorio) | El hechizo «Volar» del grimorio (T45, D35; sencillo desde T48, D40: sin cambio de gravedad ni andar por paredes): despega solo (~2 m, también desde el agua); en el aire el joystick la lleva, A sube y X baja (mantener), B «Acelerar», L/R las **marchas x1, x3, x6, x9** (mostradas sobre el joystick, también **al correr** con B: x1 = esprint de 6,5 m/s; `domain/gears.ts`), desde T54 (D49) un hechizo de estado: no se posa al tocar suelo ni bajo el agua (vuela a ras, vuela dentro), solo al cancelarlo en el grimorio (T56, D51: sin ZR «Al suelo»); las paredes y el techo de la nave (`ceilingAt`) la paran. Animación del nado. Fuera y dentro; las colisiones del mismo `WalkIndex` | 2026-11-28 «los humanos pueden volar»; «al volar existen velocidades… (x1, x3, x6, x9)»; 2026-12-10 «vamos a quitar el cambio de gravedad, nos quedamos con un volar más normal y fácil de usar» | `domain/vuelo-libre.test.ts`, inventario §13, PX-52; [gravedad-s3.md](gravedad-s3.md) |
| **Residencia: el piso de los castillos** | La cima de Ciencias del santuario 1 entera (losa, plaza, ring, jardín, 4 castillos con 30 aposentos), en su esfera de cristal al oeste-suroeste (D43; antes nacida del muro oeste); «Tu cama» en un aposento libre (+8 h) y el reto de la rutina de sueño (`CAMPUS_IN_S1.residencia`); se llega volando, por la puerta de su esfera (D42: sin alfombras) | 2026-11-28 «tenemos el piso de los castillos de dormir naciendo de la pared… volver a importar el piso entero de sanctuary1» | inventario §13, `layout.test.ts` (cada máquina se alcanza a pie); PX-49 |

**En otras ramas a la vez (2026-11-28)**: `s3-hud-misiones` (los paneles de
ubicación como texto pequeño sin fondo en una esquina, como la primera interfaz de pilotaje; las barras de hambre,
compañía y fuerza; misiones con el modal, el mapa y la flecha del microcosmos de Platón; la salida del microcosmos por el
portal). Al fusionarlas, añadir aquí sus elementos y sus comprobaciones.

![Pisos nacidos del muro norte y la isla central](../screenshots/s3w-isla-movil.png) ![El piso especial del entrenamiento](../screenshots/s3w-piso-especial-movil.png) ![Un piso del santuario 1 en el muro](../screenshots/s3w-piso-muro-movil.png)

![Paneles de estación en los muros](../screenshots/s3m-paneles-movil.png) ![El techo acaba en punta; columnas hasta él](../screenshots/s3m-punta-movil.png) ![El lago claro: una larva en el fondo](../screenshots/s3m-lago-claro-movil.png)

![La pupa sobre su tarima en la isla de hierba](../screenshots/s3i2-isla-pupa-movil.png) ![Un árbol colosal rehecho como glicinia de bloques girados (2026-12-07)](../screenshots/s3t7-glicinia-movil.png) ![El piso de los castillos con su losa y su plaza, en el muro oeste](../screenshots/s3i2-castillos-movil.png) ![Durmiendo en un aposento de los castillos](../screenshots/s3i2-durmiendo-castillos-movil.png)

![Los cedros sin hojas (D32): muchas ramas y se ve a través](../screenshots/s3t43-cedro-sin-hojas.png) ![El centro despejado desde la entrada (D34)](../screenshots/s3t43-centro-despejado.png)

![Antes: columna con ramas pequeñas](../screenshots/s3t7-antes-movil.png) ![La estación del pie sobre una raíz](../screenshots/s3t7-raiz-movil.png) ![La copa: brazos, ramas colgantes y racimos rosas](../screenshots/s3t7-copa-movil.png) ![El Árbol de los Campos](../screenshots/s3t7-glicinia-campos-movil.png)

## §14 Dos escenas y la puerta del mar de nubes (D110–D112, T88, 2026-12-13)

| Elemento | Detalle | Prueba / recorrido |
|---|---|---|
| **Zona** (como el nivel) | `src/nivel-escena.ts` (`zonaEscena`, `ZONA_KEY`); `aerial-sanctuary.ts` `ZONA`: la de la puerta, `?zona=reino\|isla`, la guardada (`AerialState.zona`), la de su sitio guardado, o el reino (partida nueva). Cada zona dibuja y anda solo lo suyo (`mundoDeZona`, `zonaDeArea`: alto en el cielo y lejos del suelo de la montaña = reino) | `reino-nubes.test.ts`, inventario §14 |
| **El reino a ~40 km** (real: Eustace 41 422 m, Baumgartner 38 969 m) | Sin montaña, mar, pájaros ni nubes del Karakórum; cielo negro con el Sol; la Tierra real (radio 6 371 km) con su curva, la franja azul del aire en el horizonte y el mar de nubes con cima a **12 km** y un 22 % de huecos por los que se ve el mar y alguna costa (trazado por píxel, `reino-cielo.ts`); el aire de 1 atm alrededor de los pisos es la membrana mágica (ficción) | captura `s3t88-caida-mar-de-nubes.png` |
| **La caída real** (D112; **retirada** el 2026-12-14, D156, T118: Berón «cuando bajo a las nubes parece que pierdo el control… esto no debería ser así»; su física queda en `domain/caida-libre.ts`, sin usar en la escena) | Bajo el borde del reino (30 m bajo su piso más bajo; andando o saltando del borde, sin límite de caída, o volando hacia abajo) acaba la membrana y empieza la caída con física real: la atmósfera estándar de 1976 y la gravedad con la altura (`domain/caida-libre.ts`): **de 40 a 12 km, 128 s**, máximo 1 362 km/h (Mach 1,26, como Baumgartner: 1 357,6 km/h). La barra muestra altura, km/h, Mach y segundos. Ajuste «Caída del reino»: tiempo real (por defecto), ×4 o ×10 (nuestro) | `caida-libre.test.ts` |
| **Entre reino e isla, volando** (D156, T118, 2026-12-14; Berón: «la idea era volar hacia abajo y al estar por debajo de cualquier piso se ofrezca la opción de bajar a la isla y para subir es similar, si se sube en la isla por encima de todos los interactuables o la punta de la montaña, se ofrece la opción para ir al reino de las nubes») | Sin caída automática ni pérdida del mando. Dos umbrales calculados de los datos (`domain/umbral-zonas.ts`): **reino**, el suelo más bajo de cualquier piso, cubierta o casquete (hoy el casquete del parque, 330 m de la escena) menos 30 m = **300 m**; las columnas de los edificios-árbol, que bajan hasta el corte (280 m), no cuentan; **isla**, lo más alto con lo que se hace algo (techos, repisas, góndolas de los molinos, torres, máquinas, sitios del Mapa) y la cumbre (526 m), más 30 m = **1 057 m** (manda la góndola, 1 027 m); lo que llega a la capa de nubes (columnas y palas de los molinos) no cuenta. Un piso o una máquina nuevos mueven el umbral solos. Bajo el del reino (volando, cayendo o en su suelo del vacío) la Y naranja dice «Bajar» con el aviso de esquina; sobre el de la isla, volando, «Subir». Decir que no es seguir volando. Bajo el reino se puede bajar 300 m más (el suelo del vacío, la membrana: ficción); allí, sin «Volar», A vuelve al último suelo. Al pasar, aparece **en vuelo** con el mando entero sobre el mismo x, z (las dos zonas comparten el plano), 12 m dentro del umbral (bajo el reino o sobre la isla) y en el sitio libre más cercano; «Volar» queda activo. Márgenes: nuestros | `umbral-zonas.test.ts`, `reino-nubes.test.ts`, inventario §14; en vivo (Playwright, iPhone 13, 2026-12-14): capturas `s3t118-bajar-isla.png`, `s3t118-subir-reino.png` |
| **La pregunta** (D112; sustituida por la fila anterior, D156) | A 800 m sobre la cima del mar de nubes se para (ficción) y pregunta «¿Bajar a la isla?» en la esquina: **Y naranja «Bajar»** → carga la isla y llega bajo las nubes planeando hasta el Despegue; **A «Volver al reino»** → de vuelta al último suelo del reino. En la isla, volar hasta la base de la capa (techo de vuelo a 1 200 m) pregunta «¿Subir al reino de las nubes?»: Y «Subir» → carga el reino y sube desde debajo hasta la cima de Ciencias; bajando (X), se queda. Sin modal (reglas §1.2) | `reino-nubes.test.ts` |
| **Cambio de zona** | Guarda la partida con su llegada en la otra zona y recarga la página (`boot.ts` `goThroughClouds`, como el paso al 6), con la pantalla de carga | en vivo (Playwright, 2026-12-13) |
| **Mapa** | Dos entradas, «Reino de las nubes (40 km)» y «La isla (bajo las nubes)», y el filtro «Zona»; el «Ir» a algo de la otra zona carga esa zona (por la puerta; nuestro) | en vivo |
| **Vuelos del reino** (T94) | Sin montaña en el reino, sus vuelos planeados ya no sienten el suelo de la isla ni suben a la cota de la cumbre (570 m): van rectos y rodean lo que no tiene puerta (la esfera de la abeja) (`recintoDeZona`, `reino-nubes.ts`); la isla sigue con su montaña | `reino-nubes.test.ts` |
| **Nombre en la esquina** (T94) | La isla de datos del campus se llama «Reino de las nubes» (antes «Campus sobre las nubes»), y así lo dice la esquina en el reino | en vivo |
| **Lo que falta** (nuestro, pendiente) | Las integrantes en sus horas libres sobre el mar y la clase de elementales (16–18 h) se calculan en las dos zonas: en el reino no se ven las que están en la isla y al revés, pero no se van de una a otra por la puerta | — |

## §15 Molinos-árbol y hidráulica (D115, D117, T90, T92, 2026-12-13)

Detalle, cuentas y fuentes: [molinos-arbol.md](molinos-arbol.md).

| Elemento | Detalle | Prueba / recorrido |
|---|---|---|
| **Molinos-árbol** (ficción: el edificio; real: la máquina) | `data/molinos-arbol.ts`: cada uno, un edificio-árbol del 1 (`buildTowers`, sin copias) con `freeSide` = la cara oeste para la hélice. **D139 (T106)**: en el reino son 7 (`MOLINOS_REINO`, anillo de 1 000 m) y llevan todos los pisos: los de Ciencias, Servicios, Entrenamiento (con el especial), Campos (con el Control de energía), Producción y los 3 del molino en molino-1 y molino-2; sustituyen a los E-33 del 3 | `molinos-arbol.test.ts`, inventario §4b, §15 |
| **La hélice** (real) | Dongfang 26 MW: rotor de 310 m, palas de 153 m, tren semi-directo; a ~10 km (corriente en chorro), con la densidad ISA (0,41 kg/m³) y 30 m/s (OMM): 26 MW (limitada por el generador). En la isla, buje a 1 020 m (9,2 km a 1:9), entera bajo la base de las nubes | `energia-altura.test.ts`, `molinos-arbol.test.ts` |
| **Cuántos** (nuestro) | Energía: 2 (`N_MOLINOS_ENERGIA`) = los que pide la demanda del 3 (~975 kW, Cold Sanctuary) con la potencia mediana de uno + 1 de reserva, con 2 Pelton. Edificios del reino: 7 (`N_MOLINOS`), cada uno con su hélice (1,83 MW con los 30 m/s de la SAO a 40 km: real el viento) | `molinos-arbol.test.ts` |
| **Isla** | Bases en el mar (−150, 330) y (1450, −1450), a > 7 rotores; columnas hasta 1 603 m, dentro de la capa de nubes; góndola con su tren, puntales y rellano | en vivo (Playwright, 2026-12-13), captura `s3t90-isla-molinos-caida.png` |
| **Reino** | Su parte alta (desde 280 m), con sus pisos andables desde 400 m, su tronco de agua y su hélice (buje a 433 m, brazo de 64 m desde la cara oeste, fuera de la membrana); la columna de debajo se funde con lo oscuro | en vivo (Playwright iPhone 13, 2026-12-14), captura `t106-reino-molinos-helices.png` |
| **Hidráulica** (real como almacén; ficción el agua de arriba y la caída entera) | `data/hidraulica-s3.ts`: caída desde la base de las nubes al vaso (Ø 68 m) sobre su torre-tronco de 209 m (1 883 m a 1:9), tubería forzada, casa de máquinas en el mar con 2 Pelton de 26 MW (3,15 m³/s, chorros de 191,5 m/s, como Bieudron) | `hidraulica.test.ts`, `molinos-arbol.test.ts`, inventario §15 |
| **En el Mapa** | Un área por molino (`molino:<id>`) con «Ir» a su primer piso (D139) | inventario §15 |
| **En el Mapa de la isla** (T108) | Las 7 columnas de los molinos (`isla-molino:<id>`) y la torre de la caída con su casa de máquinas (`hidraulica:vaso`, `hidraulica:casa`) | inventario §15, `mapa-nivel.test.ts` |
| **Lo que falta** (nuestro) | Los MW en el Control de energía | — |


## §16 El lanzacohetes del reino (D116, T91, 2026-12-13)

| Elemento | Detalle | Prueba / recorrido |
|---|---|---|
| **Las columnas** | (Desde D144, T109: suben del mar, sin base ni nube en el reino; ver §19.) Dos edificios-árbol del santuario 1 (`buildTowers`, su mismo código y dibujo: tronco de agua, acrílico, puerta con máscaras, armazón de madera, ramas a dos puntas de frutales, base negra) sobre la nube colosal de la plataforma; sus puntas, fuera de la cubierta. **D139 (T106)**: con pisos (`PISOS_LANZACOHETES`), 3 por columna bajo la cubierta: Control de misión, Garaje de la lanzadera y Piso libre (recepción del 6) en la 1; Fábrica de cohetes (desde 2026-12-16 el hangar de integración horizontal con el Falcon 9 y la Crew Dragon, `fab-cohetes`, [santuario3-lanzamiento.md](santuario3-lanzamiento.md#la-fábrica-de-cohetes-2026-12-16)), Taller de la lanzadera y Piso libre (recepción del 6) en la 2; separadas 180 m (antes 120) | `lanzacohetes.test.ts`, inventario §16 |
| **La cubierta y la regla** | Madera de 14 m sobre sus techos; su cima, ≥ lo más alto de alrededor + 30 m (regla de altura de Cold Sanctuary; con D139 lo más alto son las puntas de las hélices: cubierta a 618 m) y a ≥ 300 m de los pisos de los molinos (los de sus columnas se vacían al lanzar) | `lanzacohetes.test.ts` |
| **La 39A a escala real** | Torre fija de 105,8 m (columna de madera y agua con su pararrayos), brazo de acceso a 80,8 m, trinchera de 149,4 × 17,7 × 12,8 m con su deflector, el Falcon 9 en su soporte de 15 m, el diluvio al despegar | `lanzacohetes.test.ts`; PX-48 |
| **El cuartel** | Del piso especial quedan en el 3 el gimnasio y la sala de trajes (`SALAS_ESPECIAL_S3`); lo demás es del 2 (D119) | inventario §4b, §15 |

Detalle, fuentes y lo nuestro: [santuario3-lanzamiento.md](santuario3-lanzamiento.md) «El lanzacohetes del reino».

## §17 El protector: el dragón (D134, D135, T104, 2026-12-14; antes, el de drones: D121, T94)

| Elemento | Detalle | Prueba / recorrido |
|---|---|---|
| **El dragón** (ficción la forma; real el cuerpo) | Cuatro patas, alas de membrana, escamas, cuernos, cresta, cola larga; el cuerpo de un *Quetzalcoatlus*: 11 m, 250 kg, 12 m de alas, 17,8 m² (138 N/m²), 20 % de músculo de vuelo, aleteo 0,81 Hz (Pennycuick) | `data/dragon.test.ts`, `morfologia/dragon.test.ts` |
| **Su talla** (D134) | La de los protectores: tan largo como la anaconda (×324,5: 3 570 m; 3 894 m de alas); se mueve como un gigante (Froude: 321 m/s, un aletazo cada 22 s) | `fauna/domain/protector.test.ts`, `data/dragon.test.ts` |
| **Su ronda** (D152, T116) | Guarda las hélices de los molinos: centro en el medio de sus bujes, radio de lo más lejano del reino (pisos, molinos-árbol y sus hélices, lanzacohetes, nubes, esferas, la de la abeja) + media envergadura + 250 m (~4,6 km), a la altura de las puntas de las palas; rodea la hélice entera de todos los molinos (ninguna fuera) y los sigue si se mueven; tres aletazos y 40 s de planeo; ningún punto de su cuerpo toca nada | `domain/dragon.test.ts`, `data/dragon.test.ts` |
| **Su descanso** | 4 min de cada 12: sube 500 m y planea dormido, como la fragata (Rattenborg et al. 2016) | `domain/dragon.test.ts` |
| **Morfología y conductas** | `dragon` en la librería (alas de brazo, antebrazo y tres dedos con su membrana), 5 conductas, forma «Dragón» del Cambio de forma (Alturas, alada) | `morfologia/dragon.test.ts`, `especies-en-escena.test.ts` |
| **Mapa** | «El dragón (protector)» con su ficha en el reino (D152; en T109 estuvo en la isla), su «Ir» a la cima de Ciencias, donde la esquina dice qué hace; y en «Personajes» (D153), del reino y de la isla | inventario §17, `tasks/application/personajes.test.ts`, capturas `t116-dragon-helices.jpg`, `t116-personajes-dragon.jpg` |
| **Fase 2** | Los 48 drones de T94, su ronda y su hangar: código y pruebas guardados, apagados (`DRONES_EN_ESCENA = false`) | `data/dragon-drones.test.ts` |
| **De nubes y eléctrico** (D149, T114) | Su cuerpo, de bocanadas de cúmulo congesto que siguen sus huesos (una malla instanciada); ojos que brillan, bigotes de luz y rayos intranube cada ~4 s (0,2 s, 3–4 golpes) que lo alumbran por dentro; también en la galería y en el Cambio de forma | `nubes/domain/cuerpo-nube.test.ts`, `nubes/domain/rayos.test.ts`, `adapters/three/cuerpo-nube.test.ts`, inventario §17, captura `t114-dragon-nubes-rayo.jpg` |
| **Boca y detalle** (D158, T116) | La boca abierta con dientes de luz y el rayo dentro (dragon-nubes-2.jpg); el detalle por la distancia real a la cámara (de ~100 000 a ~2 000 triángulos) | `adapters/three/cuerpo-nube.test.ts`, `nubes/domain/cuerpo-nube.test.ts` |
| **Boca llena de rayos** (D159, T122) | Colmillos de nube contra la luz eléctrica de la boca y la garganta, que late con los destellos del cuerpo; arcos que rebotan entre colmillos (tras cada destello y de vez en cuando); visible desde los pisos (tamaños mínimos en píxeles) | `nubes/domain/boca.test.ts`, `adapters/three/cuerpo-nube.test.ts` |

Detalle: [dragon.md](dragon.md); la fase 2, [dragon-drones.md](dragon-drones.md).

## §17b La isla, la segunda parte: su emblema y su guardián (D163, B1, B2, 2026-12-14)

> Berón, 2026-12-14 21:44: «cada sanctuary tendrá 2 partes… un emblema y un guardián en cada parte».

| Elemento | Detalle | Prueba / recorrido |
|---|---|---|
| **El guardián: el Quetzalcoatlus** (B2) | *Quetzalcoatlus northropi* tal cual (sin rasgos de dragón), a la talla de los protectores (×478: 3,57 km, 5 km de alas); ronda bajo las nubes de la isla (600 m) las columnas y rotores de sus molinos, sobre la franja de las aves; ni las puntas de sus alas tocan nubes ni mar | `data/quetzalcoatlus.test.ts`, inventario §17b, captura `b2-quetzalcoatlus-isla.jpg` |
| **El emblema: la paloma bravía** (B1) | *Columba livia* adulta a ×776 (256 m), posada en la orilla ladera abajo de la llegada de la isla; su vientre (huevo de 18 días → pichón que sale y crece fuera), puro y probado; **por dibujar**: el vientre con sus fases y su forma humana | `fauna/domain/vientres.test.ts`, inventario §17b, captura `b1-paloma-bravia-isla.jpg` |
| **Mapa y Personajes** | «El Quetzalcoatlus (guardián)» y «La paloma bravía (emblema de la isla)», con su «Ir» a la llegada de la isla; en Personajes, Protector y Emblema | `tasks/application/personajes.test.ts`, `ligado.test.ts` |

Detalle: [emblemas-y-protectores.md §Los guardianes de la segunda parte](emblemas-y-protectores.md#los-guardianes-de-la-segunda-parte-d163-b2-y-b4).

## §18 La recepción del 6 (D140, T107, 2026-12-14)

| Elemento | Detalle | Prueba / recorrido |
|---|---|---|
| **Lo que faltaba** | Ninguna fábrica (se fabrica en la Tierra; el reino integra); **otra lanzadera** (la Starship no cabe en la 39A) y una **estación de recepción**, que es la misma torre: a 40 km (0,004 kg/m³, menos que Marte) un paracaídas baja a ~116 m/s y una Starship llega a ~1,2 km/s: solo la para un aterrizaje propulsado y la torre la caza | `domain/recepcion.test.ts` |
| **En la 39A** | Sus dos pisos libres: **Sala de integración de cargas** (la Dragon de carga en su soporte, sala limpia, mesa de masas, hipergólicos) y **Almacén de recepción** (bolsas CTB, M-01, congeladores, carretilla, inventario), con sus retos «Carga» y «Almacén» | `data/recepcion-s6.test.ts`, inventario §18 |
| **La torre de la Starship** | Desde D144 (T109) en el anillo de las estructuras (1 050 m, 290°), fuera de la isla, con sus columnas desde el mar (antes en `SITIO_LIBRE_T107`, 500 m del centro, sobre su nube colosal y sobre la ladera de la isla): dos columnas-árbol (`buildTowers`) con 4 pisos (control de captura, garaje del submarino de carga, sala de muestras del 6, taller de naves del 6); la cubierta a la altura de la 39A con la mesa, el Super Heavy y la Starship de carga, la torre de 146 m con sus brazos, la nave de vuelta en su soporte; retos «Captura», «Losetas», «Despegue» | inventario §18, captura `t107-torre-starship.jpg` |
| **Mapa** | «Lanzacohetes · torre de la Starship (recepción del 6)» con su «Ir», y cada piso | inventario §18 |
| **El enlace con el 6** | `viaDelPedido` dice de qué plataforma sale cada envío de `planShipment` y cómo vuelve; desde T121 los envíos en camino del 6 se guardan y se ven en las máquinas de la recepción (y desde T123 en las de la fábrica, con su taller) | `domain/recepcion.test.ts`, `saves/domain/envios-s6.test.ts` |

Detalle, flujo en los dos sentidos y fuentes: [recepcion-s6.md](recepcion-s6.md).

## §18b La fábrica del reino (D160, T123, 2026-12-14; corrige D140)

> Berón: «no entiendo porque dices que no necesitamos la fábrica de compuestos… en mi mente eso significa que se hacen en
> sanctuary3 para aprovechar las instalaciones de cohetes y hacer envíos y recibos directos».

| Qué | Cómo | Prueba |
| --- | --- | --- |
| **Dónde** | Parte del lanzacohetes (D139): un nivel más en cada columna de la torre de la Starship, columnas desde el mar (D144); no en el 1 (habría que subir cada pieza 40 km) | inventario §18 y §18b |
| **Sus cuatro pisos** | **Fundición y estructuras** (horno de vacío para el hierro-níquel del 6, laminadora, bobinas, anillo de 9 m de la Starship en su mesa giratoria, cúpula, soldadora por fricción), **Motores** (impresoras de metal, armario del polvo, fresadora de cinco ejes, tomógrafo, Rutherford y Raptor), **Compuestos de carbono** (congelador del preimpregnado, sala limpia, encintadora AFP, autoclave de 4 × 12 m, ultrasonidos, etapa del Electron) e **Integración y pruebas** (sala limpia ISO 8, naves en su carro, mesa de masas, agitador, cámara de vacío térmico, control de producción) | `data/recepcion-s6.test.ts` (realismo), `data/fabrica-reino.test.ts` |
| **Retos** | «Fundir» (tetrataenita), «Soldar» (argón), «Imprimir» (titanio), «Autoclave» (epoxi), «Pruebas» (nitrógeno), con su botón naranja | inventario §18b, `retos-trazos.test.ts` |
| **Los pedidos del 6** | Cada pedido pasa primero por la fábrica (`imports/domain/fabricacion.ts`: días por encargo, al reloj del viaje) y sus talleres (`domain/fabrica.ts` `rutaDelEncargo`); las máquinas de la fábrica y de la recepción dicen en qué taller va | `domain/fabrica.test.ts`, `imports/domain/fabricacion.test.ts` |
| **Mapa** | Cada piso «Fábrica · …» con su «Ir» | `tasks/application/ligado.test.ts` |

![La fábrica: fundición y estructuras](../screenshots/t123-fabrica-estructuras.jpg)

## §19 Nada flota; molinos, dragón y cielo de la isla (D142–D144, T109, 2026-12-14)

| Elemento | Detalle | Prueba / recorrido |
|---|---|---|
| **Todo nace del mar** (D144) | Las columnas del reino: los 7 molinos, las 2 del lanzacohetes, las 2 de la torre de la Starship (ahora a 1 050 m, 290°, fuera de la isla) y los árboles de los 2 casquetes (lanzadera del Electron y parque, `data/columnas-reino.ts`: el casquete vuelve a ser la copa de su árbol, con cuatro puntales). Ninguna base negra, pie ni cima de nube en el reino; bajo el corte (280 m) cada columna sigue bajando y se funde con lo oscuro | `columnas-reino.test.ts` (ningún suelo del reino sin su columna hasta el borde; en la isla, cada columna sube del mar sin tierra debajo) |
| **En la isla** | Además de los 7 molinos, las 6 columnas del reino (lanzacohetes, torre, casquetes) suben del mar hasta las nubes; la torre de la Starship ya no se dibuja en la isla | `columnas-reino.test.ts`, en vivo |
| **Viento a 40 km** (D143) | Sí hay viento (20–30 m/s, la oscilación semianual sobre el ecuador) pero el aire pesa 300 veces menos: la hélice del reino da 1,83 MW; la de la isla (10 km), 26 MW. Las hélices siguen en el reino (visibles) y la energía la da la isla | [molinos-arbol.md](molinos-arbol.md) §D143 |
| **El dragón, en la isla** (D143) | No hay aves a 40 km (la más alta, 11,3 km); en la isla, sí (la fragata, ~4 km). Rodea por fuera las columnas, a 600 m (5,4 km a 1:9), sobre las aves y bajo las hélices; aletea corto y gira casi plano bajo el techo de nubes | `data/dragon.test.ts`, `domain/dragon.test.ts`, captura `t109-isla-cielo-cubierto-dragon.jpg` |
| **El cielo de la isla** (D142) | La base del mismo mar de nubes vista desde abajo (`MAR_DE_NUBES`, el mismo patrón que se ve desde el reino): altoestrato translúcido gris, más claro donde es fino y con el Sol como tras un vidrio esmerilado, ondulado y estriado, más claro en el cénit que en el horizonte (cielo cubierto de la CIE); por sus huecos, el azul de 12 km; horizonte y niebla grises, luz difusa | en vivo, [nubes.md](nubes.md) §D142 |

## §20 La protección del reino y de la isla (O7b, 2026-12-16)

Berón (2026-12-16 17:37): «cada sanctuary debe tener su protección natural/artificial… van en escalada… ningún animal es
afectado». Con el límite escalonado común (`modules/protecciones`; el mismo del fondo del 2), alrededor del centro de los
pisos (`CENTRO_NUBES`):

| Zona | Protección | Real (fuente) | Nuestro |
| --- | --- | --- | --- |
| El reino (40 km) | **La tormenta eléctrica de la membrana** (artificial; hasta el 2026-12-27, «el viento de la membrana»): en el borde de la membrana del reino el aire la sacude en remolinos de cristales de hielo; luego se cierra la nube, con rayos que suben, y la corriente la devuelve. Es la catástrofe que guarda el reino en las guerras | Los chorros azules, que suben de las nubes de tormenta hasta ~50 km (Wikipedia, Upper-atmospheric lightning); los vientos de la estratosfera tropical (la oscilación cuasi bienal, ~30 m/s; Baldwin et al. 2001, *Rev. Geophys.* 39:179); la turbulencia en aire claro y Kelvin-Helmholtz (Wikipedia) | Artificial: la membrana (el aire a 1 atm del reino, ficción de Cold Sanctuary); su anillo y su fuerza |
| La isla | **Las trombas marinas** (natural): mar adentro, trombas cada vez más grandes; su viento la mece y la devuelve, nadando o volando | Trombas de buen tiempo, < 30 m/s y < 20 min (Wikipedia, Waterspout) | Su anillo y su fuerza |

- La calma: en el reino, 7 800 m (el dragón ronda hasta 7 585 m con su cuerpo entero); en la isla, 7 300 m (el
  quetzalcoatlus, 7 136 m). Luego 400 m de aviso (la mece y la empuja hasta 0,6 m/s) y 800 m que empujan hasta devolverla
  (80 m/s). Sin techo. Un mensaje en la esquina en cada paso.
- **El mar de la isla llega ahora a 11 km** del centro del plano (`MAR_ISLA_M`, antes 4 km; solo el mundo de la isla: el
  del plano sigue en 4 km porque la nave del 2 está más allá): se nada hasta las trombas, nunca fuera del mar.
- **Ningún animal entra** (`protecciones/data/protecciones.test.ts`): los guardianes en toda su ronda y todo lo de cada
  zona (suelos, aguas y sólidos) en la calma.

![Las trombas marinas de la isla empujan de vuelta (iPhone 13)](../screenshots/o7b-trombas-isla.jpg)

![El borde del reino antes de su tormenta eléctrica: remolinos de cristales de hielo (iPhone 13)](../screenshots/o7b-viento-reino.jpg)

## §21 Los dos jefes finales del reino (LS1, 2026-12-27)

Berón (2026-12-26): «en cada santuario tendremos 2 jefes finales, un hombre y una mujer». El Wendigo y la Wendigo de las
Nubes ([jefes-finales.md](jefes-finales.md)), de pie en la tarima de madera de la cima de Ciencias, uno a cada lado del
paso, a 9 m hacia dentro del rellano donde llega Doménica y mirándola (`data/jefes-reino.ts`, nuestro). Con sus espíritus,
su botón naranja («Liberar», «Calmar») y su fila en «Personajes» (desde la isla, su «Ir» cruza la puerta). Los dibuja
`src/jefes-escena.ts`, el mismo de la Sabana y el Polo; aquí cuenta también la altura, porque hay pisos unos sobre otros.
Prueba: `data/jefes-reino.test.ts` (sitio libre, cerca de la llegada, mirándola) y el inventario.

La isla tiene los suyos desde el 2027-01-02 (provisionales): el Wendigo y la Wendigo de la Isla, en la explanada de la cara sur, a 9 m
de donde se llega (`data/jefes-llegada.ts`, con su prueba). El Mapa del 3 lista a los cuatro desde las dos zonas.

## Su gente

Todos los humanos que tenemos (reglas.md §6.6), con `src/gente-escena.ts`: en los pisos del reino (las entrenadoras, cuando su jornada no las tiene ya allí), y en la isla, en la explanada, la estación, la pradera y el glaciar. Cada uno cambia de sitio con la jornada (andando dentro de un
corro, en alfombra de uno a otro), sale en el Mapa («Personajes») y siempre hay varios a la vista donde se llega; nadie se pone a menos de 7 m de un jefe final. Los sitios: `modules/aerial-sanctuary/application/gente.ts`.
