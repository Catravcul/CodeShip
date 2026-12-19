# Santuario 3 · fase 6: el lanzamiento (`s3-lanzamiento`)

> **2026-12-13 (D116, T91; D119, T95)**: el lanzamiento sale del **lanzacohetes del reino de las nubes**, un edificio-árbol
> de agua con la 39A a escala real (abajo, «El lanzacohetes del reino»). Los puestos 1–10 (también el 10, el Electron) son
> del Cuartel de entrenamiento del santuario 2, que da el permiso; en el 3 quedan el traje (13) y el lanzamiento. Sin
> helicóptero (D118): a la plataforma se va volando («Ir»). Lo de abajo sobre el puesto 10 y el helicóptero es historia.

La última fase de la iniciación ([santuario3-iniciacion.md](santuario3-iniciacion.md) §4 y §5.3): los puestos 10 y 13, su
propio lanzamiento en una Crew Dragon sobre un Falcon 9 desde la plataforma de tripulación, la cita con la Starship en
órbita baja y el paso al santuario 6. Recorrido: PX-48 `iniciacion-completa`. Casos: AER-27 a AER-30.

Código: `application/launch.ts` (los retos), `domain/launch-sequence.ts` (el orden del día), `data/facts.ts`
(`ELECTRON_COUNTDOWN`, `ELECTRON_FLIGHT`, `CREW_DAY`, `RENDEZVOUS`, `BENNU_TRIP`), `data/stages.ts` (puestos 10 y 13 y
`launchStage`), `adapters/three/s3-launch.ts` (el Electron, el Falcon 9, el brazo, la pantalla de la Dragon),
`saves/domain/launch-handover.ts` (del 3 al 6), `src/bennu-cruise.ts` (el crucero).

## El lanzacohetes del reino (D116, T91, 2026-12-13)

> Berón, 2026-12-12: «la plataforma también es un edificio-árbol con relleno de agua (la torre de la Starship mide 146 m;
> la plataforma de Cold Sanctuary sube por la regla de altura). Despegar desde 40 km sale del 99 % de la atmósfera».

Código: `data/lanzacohetes.ts` (los datos y el plano), `domain/lanzamiento-alto.ts` (el aire de debajo y la regla de
altura en el reino), `data/layout.ts` `buildLanzacohetes` (lo que se anda), `adapters/three/s3-lanzacohetes.ts` (el
dibujo; lo añade `s3-launch.ts`, que enciende el diluvio). Pruebas: `data/lanzacohetes.test.ts`,
`domain/lanzamiento-alto.test.ts`, inventario §15. Captura: `docs/screenshots/t91-lanzacohetes.jpg`.

| Pieza | Qué es | Etiqueta, fuente |
| --- | --- | --- |
| **Dónde** | En el reino de las nubes (~40 km), sobre la nube colosal de la plataforma de tripulación (`NUBES_ESTRUCTURAS.plataforma`, cima a 345 m de la escena), a unos 480 m de los pisos | nuestro; regla de distancia de Cold Sanctuary (≥ 300 m de todo edificio-árbol e isla: `LaunchHeightRule.MinDistance`) |
| **Las columnas** | Dos edificios-árbol del santuario 1 hechos con su propio código (`buildTowers`, sin copiar): tronco de agua (con su acrílico y la puerta de abajo con las máscaras), armazón de madera, ramas a sus dos puntas de frutales, base negra sobre la nube; sus puntas quedan fuera de la cubierta. **Con pisos (D139, T106)**: 3 por columna bajo la cubierta (`PISOS_LANZACOHETES`): en la 1 el **Control de misión** (`lanzadera-control`, antes en su nube; desde 2026-12-16 con su plano, `control-mision-39a`), el Garaje de la lanzadera y la Sala de integración de cargas (D140, T107); en la 2 la Fábrica de cohetes (desde 2026-12-16 el hangar de integración horizontal, [abajo](#la-fábrica-de-cohetes-2026-12-16)), el Taller de la lanzadera y el Almacén de recepción (T107; [recepcion-s6.md](recepcion-s6.md)). Se vuela a cada uno. La regla de los 300 m los vacía al lanzar (como la plataforma). **T121**: bajo sus pisos, sus ramas de frutales en hélice hasta el corte del reino ([molinos-arbol.md](molinos-arbol.md)) | ficción de Cold Sanctuary (los edificios-árbol); D116 |
| **La cubierta** | Madera de 14 m de grueso sobre los techos de las columnas, de 32 × ~190 m; en ella, la trinchera. Su altura por **la regla de altura de Cold Sanctuary**: ≥ lo más alto de alrededor + 30 m (con D139, lo más alto son las puntas de las hélices de los molinos-árbol → **618 m** de la escena; antes 502 m por los pisos); un elemento nuevo más alto la hace subir. La franja de las aves es la del ave más alta vista, un buitre de Rüppell a 11,3 km: a 40 km no vuela ninguna | regla: real en su origen (FAA 14 CFR 420, Cold Sanctuary `LaunchHeightRule`); ave: Laybourne (1974), *The Wilson Bulletin* 86 (4) |
| **La trinchera de llamas** | 149,4 × 17,7 × 12,8 m (490 × 58 × 42 pies), desde 8 m detrás del cohete; en su fondo el deflector en V de acero y hormigón refractario, bajo el soporte | real: NASA KSC, ficha *Launch Complex 39* (LC39-08) |
| **El soporte** | El Falcon 9 (70 m) sobre su soporte de 15 m encima de la trinchera: así la escotilla de la Dragon queda a la altura real del brazo | real el cohete; la altura del soporte, nuestra (sale de la del brazo) |
| **La torre fija** | 105,8 m hasta la punta del pararrayos (347 pies), una columna de la madera de los árboles con su agua dentro hasta el nivel del brazo (+8 m) y el pararrayos de acero encima; 12,2 m de lado | altura real (NASA KSC); su forma y su planta, nuestras |
| **El brazo de acceso** | A **80,8 m** sobre la cubierta (el nivel de 265 pies), de 25 m hasta la sala blanca junto a la escotilla; gira hacia la torre antes de cargar el propulsante (`s3-launch.ts`) | real: Space.com (2018) |
| **El diluvio** | Seis toberas alrededor del soporte; el agua sale justo antes del encendido y se ve en la trinchera mientras el cohete sube (sus primeros 20 s). Real en la 39A: depósito de 88,4 m con 1 136 m³ y un pico de 56,8 m³/s 9 s después del despegue (cifras del transbordador; SpaceX usa menos). Aquí el agua sube por los troncos (unos 140 000 m³ cada uno: de sobra) | real los datos; el agua de los troncos, nuestra |
| **Despegar desde 40 km** | A 40 km queda abajo el **99,7 %** del aire (presión de la atmósfera estándar de 1976: `atmosferaDebajo`). Es lo que buscan los lanzamientos desde el aire: el Pegasus XL lo suelta el L-1011 a 11,9 km (~80 % del aire abajo) y los *rockoons* de Van Allen (1952) colgaban de un globo que subía a ~21 km (~96 %). El cohete sigue siendo el Falcon 9 entero (la reducción de propulsante que daría no se usa: nuestro) | real: NASA (2016, CYGNSS), Wikipedia *Rockoon*, U.S. Standard Atmosphere 1976 |

![El lanzacohetes del reino: las dos columnas de agua, la cubierta con la trinchera, el Falcon 9 en su soporte y la torre fija con el brazo](../screenshots/t91-lanzacohetes.jpg)

Lo **nuestro**: la cubierta de madera y su grueso, la torre como columna de agua, las dos columnas y su separación (180 m desde D139: caben sus pisos),
el soporte de 15 m, el agua del diluvio desde los troncos. La plataforma de tripulación de antes (la Odyssey sobre su nube)
queda solo en el plano de la nave (`buildLayout(k, "nave")`).

## La fábrica de cohetes (2026-12-16)

> Berón: «¿la fábrica de cohetes es realista? ¿Tenemos un guarda que se asegure que cada piso/construcción se haga al
> detalle?»

**Antes no lo era**: su descripción prometía la integración horizontal de las etapas en sus cunas con el puente grúa,
como el hangar de SpaceX en la 39A, pero se amueblaba con `construccion`, la obra del santuario 1 (miniexcavadora,
ladrillos, tejas); el Control de misión, con doce puestos y una pantalla en su descripción, no tenía plano (solo su
máquina). Ahora cada uno tiene el suyo (`sanctuary-one/data/floors/cohetes.ts`, modelos en `models/cohetes.ts`):

| Qué | Cómo es | Fuente | Etiqueta |
|---|---|---|---|
| **Fábrica de cohetes** (`fab-cohetes`, columna 2, piso 1) | El hangar de integración horizontal: la **primera etapa del Falcon 9** (41,2 m × 3,7 m) tumbada en sus dos cunas, con los 9 Merlin, las cuatro patas plegadas, las aletas de rejilla y la interetapa negra, en el lado abierto; en medio, la **segunda etapa** (13,8 m, tobera del Merlin de vacío) **unida a la Crew Dragon** tumbada (8,1 m × 4 m, maletero de células solares) bajo el **puente grúa de 30 t** (un solo modelo: el reparto del piso no los separa); tres **plataformas de trabajo** de 3,5 m, dos plataformas de tijera, carretilla, carros, bancos y estanterías, y el puesto de la integración junto al tronco | SpaceX (Falcon 9, Dragon); hoja del Falcon 9 FT; Wikipedia «Horizontal integration facility» (la de la 39A: 5 primeras etapas lado a lado; la de la SLC-40: 69 × 23 × 15 m); AIAA, Falcon (etapas en horizontal; grúas de 30 t) | real (cunas, plataformas y grúa: medidas de modelos comunes) |
| **El piso mide 48 × 48 m** | El único cuadrado en que la etapa de 41,2 m cabe con su borde libre de 2,5 m (§2.10); la columna 2 crece con él (`towerSquare`); sus otros dos pisos siguen de 40 m dentro | nuestro | nuestro |
| **El transportador-erector** | No está en el piso: mide lo que el cohete (70 m) y espera fuera, en la rampa, como en la 39A (el cohete se carga en él tumbado y se levanta una vez) | AIAA, Falcon | real |
| **Control de misión** (`control-mision-39a`, columna 1, piso 1) | La pantalla de 16 × 5 m y **doce puestos en tres filas de cuatro** mirándola; detrás, el director de lanzamiento, seguridad del alcance, meteorología, telemetría y el enlace con la Dragon; la radio, el tablero de la cuenta atrás, los manuales | su descripción; las salas de lanzamiento de SpaceX y Kennedy | real (disposición nuestra) |

Los dos pisos se colocan **a mano** (`aMano` de `floors/kit.ts`: el reparto automático no los mueve, porque cada
plataforma va junto a su etapa y cada fila mira a la pantalla); la regla de distribución los mide igual.

**La guarda** (`sanctuary-one/data/pisos-al-detalle.test.ts`, reglas §2.14, [edificios-y-pisos.md](edificios-y-pisos.md)
E20): todos los pisos de todos los santuarios declaran en `floors/promesas.ts` lo que promete su descripción, trozo a
trozo, y la prueba exige que esté en su plano y en la escena, con fuente y 80 puntos de realismo, sin el kit de otro uso y
sin huecos de más de 6 m. Lo que sacó a la luz (10 pisos y 10 huecos) quedó hecho el mismo día y sus listas, a 0: los
pisos de los molinos de mantenimiento con su taller de la góndola y su obra ([molinos-arbol.md](molinos-arbol.md)); los
seis de los árboles de la nave del 2 con plano propio en su piso de 32 m (`floors/energia.ts`), amueblados en la escena
con el catálogo del 1 (`muebleArbol` en `layout.ts`, fijos `modelo-s1`): la **Fábrica del Electron** (antes «Fábrica de
cohetes»: la primera etapa bajo el puente grúa, la segunda con la Curie en su cuna, la carga en su cofia de 2,5 m en la
sala limpia, como el hangar de Rocket Lab en el Launch Complex 1), su Control de misión (la pantalla al fondo y los doce
puestos mirándola: la puerta del árbol es fija y su paso queda libre), el Garaje, el Control de energía (el muro del
balance, los puestos del reparto y el radar de aves que para los molinos), el Garaje del parque y el Taller de paneles
(simulador solar, palés de paneles, inversores y baterías); y los 10 planos con huecos, colocados a mano en su 40 × 40
(`aMano`). El Taller de la lanzadera dice ya qué tiene (el tractor en su elevador, la grúa de motores, el banco, la
soldadura y el compresor).

![La fábrica de cohetes: la primera etapa del Falcon 9 en sus cunas y la segunda unida a la Crew Dragon bajo el puente grúa](../screenshots/fabrica-cohetes-39a.jpg)

## Puesto 10: un Electron desde el control de misión

- **Dónde**: en el control de misión de la isla de entrenamiento, sentada en el puesto del director de vuelo (FLIGHT). El
  árbol de la lanzadera tiene su piso de control, pero está a menos de 300 m del Electron: la regla de distancia lo vacía
  al lanzar (como Rocket Lab, que lanza desde lejos de la plataforma, y Sea Launch, con la gente a 5 km). **Decisión
  nuestra**, por la regla.
- **Quién**: Luciana (en Cold Sanctuary, piloto y control de misión de la lanzadera: `Professions.cs`), todo el día.
- **Reto**: la cuenta atrás de Rocket Lab en orden (T−6 h carretera cerrada … T−2 s encendido de los 9 Rutherford), con la
  trampa de cargar el oxígeno con gente en la plataforma, y la distancia de seguridad del Electron con la regla de Cold
  Sanctuary (20 % del propulsante en TNT, 15,87·∛TNT, +50 %): **unos 300 m**.
- **Se ve**: en la pantalla grande del frente, el Electron en la corona de la lanzadera desde una cámara a la distancia de
  seguridad: carga, despega y sube. La aceleración que se ve es nuestra (solo el aspecto).
- Fuentes: [NZ Herald, la cuenta atrás de Rocket Lab](https://www.nzherald.co.nz/hawkes-bay-today/news/rocket-lab-countdown-what-you-need-to-know/FJQCE7IZFILXJALXBTI5TYMUMQ) (real), Cold Sanctuary `LaunchHeightRule` (real: FAA 14 CFR 420).

## Puesto 13: el traje

- **Dónde**: la sala de trajes de la isla de entrenamiento (148, −106), como la del edificio de la tripulación (Neil
  Armstrong O&C) el día del lanzamiento: el traje hecho a medida, los sillones reclinables donde se conecta y se
  comprueban las fugas, las taquillas y el puesto de pruebas. La distribución es **nuestra**.
- **Quién**: Irosene (letras y textil en Cold Sanctuary: el traje a medida), todo el día.
- **Reto**: ponerse el traje, guantes y casco, conectar el umbilical, comprobar fugas y salir; la trampa es salir sin
  comprobar las fugas (la misma regla que el EMU, [paseo-espacial.md](paseo-espacial.md)). La pregunta: sale a T−3 h 22 min
  (Crew-5), ¿cuánto falta para el despegue?
- **Antes**: el traje y la torre esperan al **permiso del cohete** (D119, T95: los diez puestos del Cuartel de
  entrenamiento del santuario 2, `saves/domain/permiso-cohete.ts`); sin él, la tarjeta dice que primero hay que completar
  el entrenamiento en el 2. (Hasta T95, el traje esperaba a los puestos 1–12.)
- Fuentes: [Spaceflight Now, Crew-5](https://spaceflightnow.com/2022/10/05/crew-5-mission-timeline/), [Everyday Astronaut, Demo-2](https://everydayastronaut.com/crew-dragon-timeline/) (unos 38 min de traje).

## Su día de lanzamiento, en la plataforma

A la plataforma se va **volando** («Ir» del lanzamiento o del Mapa: D118, sin helicóptero), a la cubierta del
lanzacohetes del reino; antes, en helicóptero desde la navegación. En la torre,
«Empezar el lanzamiento» (solo con el traje). La tripulación es ella: nadie da estos retos. Cada paso es un reto y se
encadena con el siguiente; un reto sin terminar **suspende** el lanzamiento (vuelve a la cubierta y se empieza desde la torre).

| Paso | Reto (pasos reales) | Pregunta | Se ve | Fuente |
| --- | --- | --- | --- | --- |
| Torre | T−2 h 55 min sube; T−2 h 40 min por el brazo a la sala blanca; entra con el asiento recto; comunicaciones; reclinar; fugas; escotilla a T−1 h 55 min. Trampa: cerrar sin comprobar fugas | Espera atada: 1 h 55 min | El brazo de acceso y la sala blanca a la altura de la escotilla; ella en su asiento | Crew-5, Demo-2, [NASA, la sala blanca](https://www.nasa.gov/blogs/commercialcrew/2023/02/26/boarding-process-for-dragon-endeavour-underway/), [Space.com, el brazo](https://www.space.com/41631-spacex-new-astronaut-walkway-launch-pad.html) |
| Cuenta atrás | T−45 min «go»; T−42 min se retira el brazo; T−38 min escape armado; T−35 min RP-1 y LOX; T−19 min LOX de la 2.ª; despegue. Trampa: cargar con el escape sin armar | La distancia del Falcon 9 tripulado con la regla: unos 1,1 km | El brazo que gira hacia la torre; el despegue | Crew-5 |
| Ascenso | Max-Q T+1:02, MECO 2:36, separación 2:39, SECO 8:49, la Dragon sola a los 12 min. Trampa: separar con los motores encendidos | En órbita a los 8 min 49 s | La 1.ª etapa que cae, después la 2.ª: la Dragon sola | Crew-5 |
| Cita | Encendidos de 16,11, 44,2 y 57,89 m/s; «go» para la esfera de 400 m; Waypoint 0 (400 m), 1 (220 m), 2 (20 m); contacto a 0,05–0,10 m/s. Trampa: entrar en la esfera sin «go» | Δv total: 118,2 m/s | La pantalla de la Dragon ante su asiento con la cámara de acople en cada waypoint | Demo-2 (Everyday Astronaut) |

**«Manual»** (el ajuste de los vuelos): la cita se hace a mano desde el Waypoint 2 (20 m) con la misma pantalla táctil y
los límites del IDSS que el simulador del puesto 8 (`dockPractice(20)`). Fuera de límites o sin terminar: se suspende.

## Del 3 al 6 y el crucero a Bennu

- Acoplada, la ranura de la partida pasa a **nivel 6** con un traspaso (`launchHandover`): los días, los puestos y el
  crucero por hacer. `checkSpaceState` lo acepta. La página se recarga y sigue sola en el 6 (`sessionStorage`
  `codeship.seguir`) 3,5 s después, sin la pantalla de inicio: antes de recargar el 3 para su bucle, enseña la
  pantalla de carga del 6 y suelta la GPU (`leaveForLevel6`). Con `?prueba`, `codeshipS3.holdReload()` retiene la
  recarga hasta `goOnToLevel6()` (PX-48 captura la cita antes; en CI la captura caía en la recarga). Desde el primer guardado del 6 la ranura tiene su estado completo
  ([partidas.md](partidas.md), «Del 3 al 6»).
- En el 6 empieza una partida nueva con ella en la cubierta de vuelo de la Starship y el **crucero a Bennu**: 816 días
  reales (lo que tardó OSIRIS-REx, [NASASpaceflight](https://www.nasaspaceflight.com/2018/12/osiris-rex-arrives-asteroid-bennu/)),
  a ×60 con el tope de 10 min de los viajes ([viajes.md](viajes.md)). Mientras, las tareas de a bordo; los asteroides no se
  ven hasta llegar. El 6 se sigue empezando también desde la pantalla de inicio.

## Lo nuestro y lo que falta (huecos)

- **Nuestro**: el control del puesto 10 (hoy en el cuartel del 2); la sala de trajes y su distribución (los sillones salen
  de las fotos de la Demo-2; su sitio no); el vuelo a la plataforma (la tripulación real va en coche a la 39A); la
  plataforma en el reino en lugar de la 39A en Florida (licencia; antes, en el mar); la forma de la torre, del brazo y de la sala blanca; la altura de la
  escotilla sobre el maletero; las aceleraciones que se ven al despegar; la Starship como blanco de la cita (la Dragon real
  se acopla a la ISS); el crucero de la Starship con la duración de OSIRIS-REx (licencia); el crucero apretado en 10 min.
- **Sin fuente**: los límites de viento y nubes del Electron (Rocket Lab no los publica: el reto no los usa); el empuje al
  despegar del Electron y del Falcon 9 (no se usan: la aceleración que se ve es nuestra).
- **Hecho (2026-11-19)**: el crucero se guarda con la partida y, si se recarga a medio crucero, «Continuar» sigue
  donde estaba ([partidas.md](partidas.md), «Viajes en marcha»); durante el crucero el LM no se desacopla (el interruptor
  dice por qué) ni se programa otro viaje. La ficha del crucero sale solo en el puesto de pilotaje; en cualquier sitio,
  «Trayecto» en el menú.
- Quién da cada puesto (Luciana el 10, Irosene el 13, Andrea pasa al 3) es **licencia**: Cold Sanctuary da los oficios.
