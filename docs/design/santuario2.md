# El santuario 2: la nave de agua

> **2026-12-12 (D119, D122–D130, [plan-2026-12-12.md](../plan-2026-12-12.md)) manda sobre lo de abajo donde difiera.**
> Los tres ejes del 2: la **planta nuclear**, el **entrenamiento de piloto** (los puestos de formación vienen del 3; al
> acabarlos se da el permiso del cohete del 3) y el **fondo más profundo del mar** (la fosa de las Sandwich del Sur, la Factorian Deep, 7 434 m —el plan decía 8 265 m, la Meteor Deep, que está en el Atlántico—,
> en lugar de los 500 m del mar de Ross), más los pisos estándar. La nave tiene **dos compuertas sin túnel**: la de arriba
> (en la punta, donde estaba el centro de la Vía Láctea) sale al fondo del mar (**hecho en T96**: «Las compuertas y el fondo de la fosa»; la fosa a 7 434 m, la Factorian Deep), y la otra lleva a la planta nuclear (**hecho en T97**: [planta-nuclear.md](planta-nuclear.md)),
> cada una a su escena. La planta, real y a escala, separada por la roca (Cold Sanctuary `sitio-nuclear.md` §4 y §25). En
> la esfera: fuera las estatuas y sus terrazas (quedan las esferas), planetas que caben en su órbita, todo (también el Sol)
> quieto o igual de lento, y el agujero negro transparente para ver las fases del emblema. Protector del 2: el **kraken**
> (desde T115, D150: un pulpo gigante de catorce brazos y cabeza enorme, a la escala de la anaconda; antes, T103, el de la leyenda de Pontoppidan); emblema: el **cangrejo herradura** (sangre azul, D130); el pulpo queda de maestro. Tareas T95–T101.

El santuario 2 (Santuario Marino, nivel 2) es la nave de la montaña: una esfera llena de agua con burbujas de aire para
cada construcción ([montana-hueca.md](montana-hueca.md) «La nave de agua», D59–D61). Es la misma escena que el 3
(`src/aerial-sanctuary.ts` con `nivelEscena() === 2`, layout «nave»). Cada tema tiene su sección.

## El emblema y el protector (D129, D130, T101; 2026-12-13)

Todo en [emblemas-y-protectores.md](emblemas-y-protectores.md). El **emblema** del 2 es el **cangrejo herradura**
(*Limulus polyphemus*: sangre azul, el LAL, ~600 000 sangrados al año y un 10–30 % que muere): nace en el agujero negro
transparente y pasa allí sus fases reales (huevo, embrión, larva «trilobites», mudas) a la escala común (×776); cuando
ya no cabe sale por la compuerta de arriba al fondo de la fosa, donde yace el adulto (466 m); dentro de la nave vive en
su forma humana con los maestros (duerme, come, aprende). Su cinemática repasa sus fases. El **protector** es el
**kraken**, un **pulpo gigante de cabeza enorme** (T115, D150–D151: ficción sobre el pulpo real; antes, T103, el lomo-isla
de la leyenda de Pontoppidan, que queda como su historia): manto de 1 275 × 1 020 m, el doble que el de un pulpo para sus
brazos (su intelecto: el pulpo real tiene ~500 millones de neuronas, dos tercios en los brazos), ojos ámbar que brillan y
catorce brazos de 1 912 m con ventosas, tan largo como la anaconda del 1 (3,6 km). Vive agarrado a la cúpula de la nave,
con los brazos por la pared, lejos del eje y de la compuerta de arriba y por encima de los pisos, el Sol y los planetas;
sus brazos ondulan, exploran y se enroscan; guarda la cuna, recibe al cangrejo al nacer y lo lleva siempre en su estela, dentro de la nave (K1, K2), repta por
la cúpula alrededor de la compuerta de día (con un chorro del sifón a ratos) y acecha de noche, oscuro y erizado; su
armadura de placas es la fase 2, preparada y apagada ([emblemas-y-protectores.md](emblemas-y-protectores.md)). Los dos tienen su área en el Mapa. El **pulpo** queda solo de maestro, y el maestro que
entra por el cangrejo es el **gusano de Pompeya** ([maestros-s2.md](maestros-s2.md)).

## El Cuartel de entrenamiento (D119, T95; 2026-12-13)

El piso especial del entrenamiento de la nave es en el 2 el **Cuartel de entrenamiento**: sus diez puestos (1–10) con
sus entrenadoras, sus encargados y sus salas reales. El puesto 6 es la **flotabilidad neutra en el agua de la nave**: la
grúa de la NBL la baja al agua, junto a un tramo de la ISS hundido allí, con dos buzos de seguridad (NASA: 7 h de agua por
hora de paseo). Al superar los diez, el **permiso** para tomar el cohete del santuario 3 queda en la partida. Detalle:
[santuario3-puestos.md](santuario3-puestos.md) «El cuartel en el 2 y el permiso del cohete».

## Fondo marino y autosustento (D65, T65; 2026-12-11)

Berón (2026-12-11): «la nave que ha pasado a sanctuary2 en teoría está bajo el fondo marino, es una excavación sobre la
superficie del fondo marino… la idea será esta de qué se basa en una esfera bajo tierra que está llena de agua y tiene
burbujas gigantes para cada construcción, se deben implementar medidas como las estipuladas en coldsanctuary para que
sanctuary2 sea autosustentable».

Datos: `src/modules/aerial-sanctuary/data/fondo-marino.ts`. Balance del día: `domain/autosustento-s2.ts`. Montaje en la
nave: `data/planta-s2.ts`. Dibujo: `adapters/three/s2-fondo.ts`. Pruebas: `fondo-marino.test.ts`,
`autosustento-s2.test.ts`, inventario §4 y `montana.test.ts`.

### Dónde está

Es lo que Cold Sanctuary (CS) ya decidió para su Santuario Marino. Fuentes: `world-topology-and-planes.md` §3.1, y
`sitio-nuclear.md` §4, §9, §12, §16, §20, §21, §25 y §26.

| Dato | Valor | Etiqueta | Fuente |
| --- | --- | --- | --- |
| Mar encima | **7 434 m** (D123, T96; antes 500 m, el mar de Ross de CS §9 y §20) | real | La **Factorian Deep** de la fosa de las Sandwich del Sur, el punto más hondo del océano Austral: Vescovo bajó el 4-02-2019 en el DSV Limiting Factor (Five Deeps; Bongiovanni et al. 2021: 7 434 ± 13 m). El plan decía 8 265 m: es la Meteor Deep, la más honda de la fosa, pero queda al norte de 60°S, en el Atlántico (**nuestro**: el dato real manda; cambiable). Es la única zona hadal bajo cero (−0,05 °C). |
| Roca entre el fondo y la cima de la esfera | **60 m** | real | [SFR de Forsmark](https://en.wikipedia.org/wiki/Forsmark_Nuclear_Power_Plant): un almacén a 60 m bajo el fondo del Báltico desde 1988. Lo mismo que las cavernas de CS §4. |
| Cotas bajo el mar | fondo −7 434; cima de la esfera −7 494; centro −8 519; base −9 544 m | — | Calculadas (`cotasS2`): 7 434 + 60 + el radio de la nave (1025 m). |
| La excavación | una esfera de 2,05 km excavada en la roca | **ficción** | La mayor caverna excavada para el público mide 61 m de ancho ([Gjøvik](https://en.wikipedia.org/wiki/Gj%C3%B8vik_Olympic_Cavern_Hall)). |
| Presión en la cima | ~750 bar (~744 en el fondo de la fosa) | real | ~1 bar cada 10 m de agua (`presionBar`). |
| Burbujas a 1 atmósfera | — | **ficción** | CS §3.1: «membrana mágica». Sin ella, el aire de cada burbuja estaría a la presión de su agua, como en el moon pool de [Aquarius](https://en.wikipedia.org/wiki/Aquarius_Reef_Base) (19 m, 2,9 bar). |

**Cómo se entra** (`ENTRADA_S2`, ficción construida con precedentes reales). **Desde T96 (D124) manda «Las compuertas»
(abajo)**: la esclusa está en la punta de arriba de la esfera, sin pozo ni casa de la esclusa; lo de esta lista es T65–T80:

1. En el fondo, a 500 m, hay una casa de esclusa con un **moon pool**. Es un pozo abierto en su suelo, como el de Aquarius: el
   submarino sale a la superficie dentro de la casa.
2. Desde ella baja un **pozo** de 60 m por la roca, con su revestimiento de hormigón (CS §4: «pozo… con una esclusa»).
3. Al pie del pozo hay una **esclusa de agua** con dos compuertas. Se cambia el agua de mar (−1,8 °C, salada) por el agua
   clara de la nave antes de abrir la compuerta de dentro.
4. El pozo entra en la esfera a 24° del polo de arriba, por el sur. Bajo la boca, amarrado en el agua de la esfera, espera el submarino del santuario 1, un Triton
   3300/3 que baja hasta 1000 m ([Triton](https://en.wikipedia.org/wiki/Triton_Submarines)).
5. En el juego, la boca del pozo es un sitio de vuelo, la **«Esclusa de la nave»**, y está en Áreas.

**Cómo se ve la excavación.** La pared de la esfera es roca excavada. Su revestimiento sigue pintado con el cielo, porque
Berón quiere el agujero negro, el sistema solar y la Vía Láctea en la nave. Alrededor de la boca del pozo (70 m) se
cortó la pintura y se ve la roca desnuda: basalto oscuro con bultos. Ahí están el brocal de hormigón, su anillo de luces,
y la compuerta de la esclusa, que cierra la boca a ras de la roca (acero, con su aro amarillo y su volante); el pozo
queda detrás, porque el cielo pintado tapa todo lo que hay más allá de la pared. Si
Berón prefiere ver más roca (toda la pared, o una banda en el ecuador), es cambiar `ENTRADA_S2.rocaR`.

> **Desde T98 (D126)** la planta está dentro del Sol, en su nivel más bajo, en su propio cristal, bajo los dos pisos
> pequeños de Servicios (`PLANTA_EN_EL_SOL` en `data/pisos-esfera.ts`); los demás pisos, en Júpiter, Saturno, Urano y
> Neptuno. La esfera ya no tiene estatuas ni terrazas; los planetas, encogidos por 0,73, están en sus órbitas y quietos;
> Sagitario A\* es un velo transparente con el sitio del nacimiento del emblema (montana-hueca.md «La esfera limpia»).

### Lo que la hace habitable y autosustentable

Se toma la **base habitable** de CS (§21 fase 2, §26): **12 residentes fijos** con dormitorios, despensa, invernadero
de 276 m², enfermería y taller. Cada sistema lleva su etiqueta y su fuente (`AUTOSUSTENTO_S2`). El balance del día se
calcula en `balanceS2` con las tasas de `TASAS_S2`.

| Sistema | Instalación | Qué hace (12 personas, al día) | Dónde | Etiqueta | Fuente |
| --- | --- | --- | --- | --- | --- |
| Aire (O₂) | **Generador de oxígeno** (OGA y Sabatier, bastidor de la ISS) | Electrólisis del agua de la nave: el O₂ que no dan las plantas, ~2,5 kg (~20 kWh, ~2,9 kg de agua). Sacar el aire disuelto del agua costaría 20 veces más. | Planta | real | CS §16 (7,7 kWh/kg); [ISS ECLSS](https://en.wikipedia.org/wiki/ISS_ECLSS) |
| CO₂ | **Bastidor de aire** (CDRA y TCCS) | Quita el CO₂ que no toman las plantas (~2,5 de 12,5 kg) y los contaminantes traza. | Planta | real | [BVAD](https://ntrs.nasa.gov/citations/20180001338) |
| Agua | **Recuperación de agua** (UPA, WPA y BPA) | El 98 % de los ~46 kg del día vuelve a ser potable. | Planta | real | [NASA 2023](https://phys.org/news/2023-06-nasa-recovery-milestone-international-space.pdf) |
| Agua | **Ósmosis inversa** del agua de mar | Repone lo que se pierde (~4 kg, ~0,01 kWh) y el agua que sale con cada paso de la esclusa. A 7 434 m el mar empuja ~744 bar, diez veces lo que aguanta una membrana (55–80 bar): una válvula reductora baja la presión antes de ella y una turbina recupera la energía (T96). | Esclusa | real | CS §16 (~3 kWh/m³); [Reverse osmosis](https://en.wikipedia.org/wiki/Reverse_osmosis) |
| Energía | **Microrreactor** en su caverna | Da la corriente de todo, ~5 MWe, con 60 m de roca encima. En las cavernas no se anda. | Roca | en desarrollo | CS §4 y §25; [Halden](https://en.wikipedia.org/wiki/Halden_Reactor) |
| Energía | **Pozos geotérmicos** bajo la esfera | La roca sube ~30 °C por km desde los −0,05 °C del fondo: ~63 °C en la base y ~108 °C con 1,5 km más de pozo. Basta para un ciclo orgánico de Rankine como el de Chena (74 °C). | Roca | real | [Gradiente](https://en.wikipedia.org/wiki/Geothermal_gradient), [Chena](https://en.wikipedia.org/wiki/Chena_Hot_Springs_Resort) |
| Calor | **Control térmico** (lazos de agua y termosifón) | Lleva el calor de las máquinas y de los LED al fondo del mar, sin bomba. | Planta | real | CS §4 |
| Comida | **Huerto vertical con LED** | 20 estantes de cuatro pisos: 288 m², 23 m² por persona (Lunar Palace 1). Da ~6,5 kg de O₂ y toma su CO₂. | Planta | real | CS §16 y §26; [BPC](https://ntrs.nasa.gov/citations/20040089951) |
| Comida | **Fotobiorreactores de espirulina** | Cuatro arpas (48 m²): proteína de suplemento y ~0,8 kg de O₂. | Planta | real | [MELiSSA](https://en.wikipedia.org/wiki/MELiSSA) |
| Residuos | **Compostadores** y bucle de residuos | Paja y restos vuelven a CO₂ y abono. | Planta | en desarrollo | [Lunar Palace 365](https://www.biorxiv.org/content/10.1101/2021.01.12.426282v1.full-text) |

- **Sin granjas de animales.** No hay acuaponía con peces para comer ni gallinas. CS construye «sin hacerles daño»
  (`docs/areas/construccion-sostenible.md` de CS), y su refugio ya dijo no a las gallinas (§16): comen cinco veces lo que dan y
  ensucian el aire cerrado. La comida es de plantas y espirulina (`SIN_ANIMALES_DE_GRANJA`).
- **La planta en el juego.** Es una burbuja más (`PLANTA_S2`, «Planta de autosustento»), entre los pisos del este y el
  piso especial (azimut 62°, a 620 m del eje y 140 m de alto). Tiene un piso de acero de 40 × 40 m, como todos los
  pisos (reglas §2.9), sin nada a más de 6 m de algo (§2.10). Lleva:
  - los **bastidores de la ISS** en fila en el borde norte, los mismos modelos de la estación (`eclss-racks.ts`);
  - las **arpas de espirulina** y su cuadro;
  - **20 estantes LED** en cuatro filas;
  - el dosificador y dos compostadores.

  Los modelos son del santuario 1 (Producción y la fachada de fotobiorreactores) y los dibuja su escena, como las cosas
  de sus pisos.
- **Retos.** Cada máquina con reto da «Empezar el reto» con el botón naranja (`RETOS_S2`). Los retos son los mismos de
  siempre:
  - de la ISS: la bomba del OGA, los lechos de zeolita del CDRA, el lecho de multifiltración de la WPA y la bomba del
    lazo térmico;
  - del santuario 1: la solución nutritiva del huerto vertical y el cuidado de los fotobiorreactores.
- **Mapa y Áreas.** Aparecen:
  - el edificio «Planta de autosustento», con la planta y una entrada por máquina (su «Ir» lleva junto a ella);
  - la «Esclusa de la nave»;
  - el microrreactor, los pozos geotérmicos y la ósmosis, con su «Ir» a la esclusa.

  El santuario 3, sobre las nubes, no tiene nada de esto.
- **T108 (D136, D138)**: el Mapa del 2 solo lleva sitios del 2 (antes listaba la isla de Galápagos y las demás islas
  del 3) y tiene tres escenas, con su chip: la nave, la **planta nuclear** (cada sala en su sitio; «Ir» cruza su
  compuerta y anda hasta la sala) y el **fondo de la fosa** (la compuerta, el Limiting Factor, el cangrejo herradura
  adulto, las chimeneas, el volcán, la carroña con la fauna hadal y los xenofióforos; «Ir» sale a nado con «Abismo» y
  «Luz», o en submarino, y nada hasta el sitio). La Guía del 2 dibuja solo su nave. Detalle: [areas.md](areas.md).

### Lo que queda

- Que la planta lleve las cuentas en marcha: las máquinas que se desajustan y el balance que baja si no se atienden,
  como la pestaña Vida de la estación ([autosustento.md](autosustento.md)). Hoy el balance es un dato y los retos no
  cambian nada.
- Despensa, enfermería y taller propios de la base de CS. Hoy los dan los pisos del santuario 1 que ya están en la nave
  (restaurante, clínica, taller). Los dormitorios y el comedor ya se usan (T77, D98): las literas de los aposentos de la
  Residencia (240 plazas) y el comedor para 30, para los 12 residentes y los 14 maestros; los maestros duermen allí.
- ~~Que la casa de la esclusa y el moon pool se vean por dentro~~: hecho en T80 (abajo).

### El balance en vivo y el interior de la esclusa (D103, T80)

- **Consola de la planta** (`CONSOLA_PLANTA`, un puesto de operador del 1 entre los bastidores y el huerto; lugar
  «autosustento:consola» en el Mapa): al estar junto a ella, su tarjeta (`src/s2-consola-planta.ts`, como el tablón del
  censo, nunca un modal en una puerta) da el balance de esta hora (`domain/autosustento-s2.ts balanceEnHora`): O₂ que se
  respira, el de las plantas y la espirulina (solo con los LED encendidos, 16 h de 6:00 a 22:00: Kozai et al. 2019), el
  del electrolizador y el **tanque de O₂** (guarda un día de reserva; se llena de día y cubre la noche); el agua usada,
  la recuperada (98 %), la del electrolizador y la desalada; los kW de ahora y los kWh del día. Sumado el día, todo da el
  balance diario (`autosustento-s2.test.ts`).
- **La esclusa por dentro** (`data/planta-s2.ts viajeEsclusa`, dibujo en `s2-fondo.ts`): el submarino (ahora su propia
  malla, ya no un mueble fijo) espera amarrado bajo el pozo; su máquina «Subir al submarino: la esclusa y el pozo» lo lleva
  con ella sentada en la cúpula: la compuerta interior se abre (dos hojas que se meten en la roca), entra en la cámara, se
  cierra y se cambia el agua de la nave por la del mar (las dos compuertas nunca abiertas a la vez), se abre la exterior y
  sube los ~164 m del pozo (lámparas cada 10 m y una escala en la pared) hasta el moon pool de la casa de la esclusa en el
  fondo del mar; luego baja y vuelve al amarre. La cámara lo sigue desde abajo, por dentro del pozo. El cielo pintado
  tiene un agujero donde entra el pozo (`abrirCieloAlPozo`): antes lo tapaba todo.

![La consola de la planta con el balance de esta hora](../screenshots/t80-s2-consola-planta.jpg)
![El submarino sube por el pozo: lámparas, escala y la compuerta exterior](../screenshots/t80-s2-esclusa-pozo.jpg)

![La planta de autosustento: bastidores de la ISS, espirulina y huerto LED en su burbuja](../screenshots/s2t65-planta.png)
![La boca del pozo de la esclusa en la roca excavada, bajo el cielo pintado](../screenshots/s2t65-esclusa-roca.png)

## Las compuertas y el fondo de la fosa (D123, D124, T96; 2026-12-13)

Datos: `data/compuertas.ts` (las compuertas), `data/fondo-hadal.ts` (el sitio, la luz, el submarino y la fauna hadal),
`data/fondo-marino.ts` y `data/planta-s2.ts` (cotas, esclusa). Vida: `application/fauna-hadal.ts`. Escena: `src/fondo-hadal.ts`,
cargada aparte por `src/compuerta-host.ts`. Submarino: `adapters/three/limiting-factor.ts`. Pruebas: `fondo-marino.test.ts`,
`application/fauna-hadal.test.ts`, `especies-en-escena.test.ts`.

### La compuerta de arriba

> **D146 (T110)**: la nave es ×3 (3 075 m) y la compuerta, a la medida de lo que sale: el pozo de 39 m de radio y la cámara de la esclusa de 153 m para el cangrejo herradura al salir (`PASO_ARRIBA.cangrejoSale`, T111 decide; sin él, 9 m y 19 m), con hojas de acero de 13,5 m como las compuertas rodantes de Panamá, su marco y sus rieles: [montana-hueca.md](montana-hueca.md) «El Sol a su escala, la nave ×3…».

- **Dónde**: en la punta de arriba de la esfera, donde estaba pintado Sagitario A\* (`ENTRADA_S2.polarDeg = 0`). Alrededor,
  70 m de roca desnuda (`rocaR`) que tapan el disco pintado de Sagitario A\*: la compuerta queda en el centro de la Vía
  Láctea (nuestro; no se tocó `cielo-nave.ts`, la pintura sigue igual debajo).
- **Sin túnel (D124)**: la esclusa de T80 sin su pozo de 60 m ni su casa en el fondo. El submarino amarrado debajo
  («Subir al submarino», o «Ir» a la «Esclusa de la nave») entra por la compuerta interior, se cierra, se cambia el agua
  de la nave por la del mar (−0,05 °C, ~744 bar; las dos compuertas nunca abiertas a la vez) y, al abrirse la exterior,
  **la escena cambia** al fondo de la fosa. Para volver, el botón naranja **«Volver»** junto a la compuerta del fondo: el
  submarino entra por la esclusa y vuelve a su amarre.
- **A nado (T105, D137)**: al llegar volando o nadando a menos de 36 m de la compuerta (`ALCANCE_COMPUERTA_M`; antes
  había que estar a ~1 m del submarino y a su misma altura, por eso Berón no veía la opción), el botón naranja
  «Compuerta» abre su tarjeta: **«Salir nadando al fondo»** (primero) o «Subir al submarino (Limiting Factor)». A nado se
  lanzan «Abismo» (respirar el agua, los ~744 bar y los −0,05 °C) y «Luz» ([grimorio.md](grimorio.md) «Abismo y Luz»;
  si no los sabe, los maestros del 2 se los enseñan allí: nuestro), la esclusa cambia el agua y se abre la escena del
  fondo con ella nadando. «Volver» junto a la compuerta la trae nadando al agua bajo la compuerta (sus hechizos siguen
  activos hasta que los cancele). Para encontrarla: un cartel «⤒ Compuerta: al fondo del mar» bajo ella, que se lee
  desde el centro de la nave (como el «☢ Planta nuclear» de la otra), y en Áreas, «Esclusa de la nave».
- **La compuerta de la planta** (T97) tiene el mismo alcance: volando hacia ella por el agua, su botón sale a ~36 m, y
  dentro la planta se recorre (en vivo, T105: la esclusa, la galería de las cavernas con sus carteles del TRIGA y la Central).
- **El submarino** es el **DSV Limiting Factor** (Triton 36000/2), el que bajó a la Factorian Deep: piloto y observador en
  una esfera de titanio de 1,5 m, 4,6 × 1,9 × 3,7 m, certificado a 11 000 m, diez focos LED de 20 000 lm. El Triton
  3300/3 de antes no pasa de 1 000 m. Los colores del carenado, nuestros.

### El mecanismo genérico «compuerta → otra escena» (para T97)

1. Su fila en `COMPUERTAS_S2` (`data/compuertas.ts`): id, nombre, `destino` (añadir el valor a `DestinoCompuerta`, p. ej.
   `"planta-nuclear"`, ya previsto), dónde en la esfera (`polarDeg`, `azDeg`; `dondeCompuerta` da el punto) y el texto al cruzar.
2. Su escena en `src/<destino>.ts`, que exporta `crearEscena(host, compuerta)` y devuelve un `EscenaCompuerta`
   (`scene`, `frame(dt)`, `dispose()`). El `host` le da el renderer, la cámara, el `walker` (joysticks) y `exit()`.
   Pide el mando al anfitrión con `host.mando(this, { medio, moves, plus?, areas? })` (T119, D157; un solo mecanismo con
   el de T117, D154): el anfitrión le pone lo que la nave comparte (`naveMando`: los **hechizos**, **Misiones** en «+», el
   **Mapa** en «−», que dentro de la escena lleva a sus sitios con `EscenaCompuerta.ir`; ganan a los «+»/«−» de la
   escena, que solo valen sin nave), lo común de toda escena tras compuerta (Acercar/Alejar, Ajustes, **Vista** 1.ª/3.ª
   persona, la de la nave, primera por defecto: `host.terceraPersona()`, y las **marchas** L/R, las de la nave:
   `host.ritmo(medio)` o, con física propia como el nado del fondo, `host.marchas`) y sus botones, y lo suelta al salir.
   Al abrirse la escena la nave aparta lo suyo que tapaba el mando (`apartarNave`: la tarjeta de la máquina, el Mapa, la
   barra del viaje); antes, cruzar desde la tarjeta dejaba `body.panel-on` y el mando oculto, solo los joysticks. Prueba:
   `src/compuerta-host.test.ts` (entrar por el Mapa o por la compuerta, varias veces, siempre el mando entero y la vista).
3. Su `import()` en `ESCENAS_COMPUERTA` (`src/compuerta-host.ts`): el trozo se descarga solo al cruzar.
4. En la nave, lo que la cruza (una máquina, un sitio) llama a `compuertaHost.enter(id)` (en `src/aerial-sanctuary.ts`);
   al volver, `back(compuerta)` deja a la jugadora en la nave (hoy, el viaje de vuelta por la esclusa de arriba; la de
   abajo pondrá el suyo). En vivo: `window.codeshipS3.compuertas.enter(id)` / `.leave()` / `.current`.

### El fondo de la fosa (la escena)

Un fondo plano de sedimento (una cuenca del eje de la fosa, 840 × 280 m) y las paredes que suben a los lados (desde J1,
con los tipos de terreno de una fosa: ver «El fondo, realista»). Ella pilota
el Limiting Factor (o, desde T105, **va a nado**, con el submarino amarrado junto a la compuerta: la misma figura de la
nave nadando, con la física de nado de la nave desde T117; la cámara a 5 m; su «Luz» (D10: dos conos desde sus ojos, como los focos del submarino; y la «Ecovisión», ver por eco: [grimorio.md](grimorio.md) §Luz de los ojos y Ecovisión) alumbra el sedimento y en la esquina
están sus hechizos): «Moverse» lo lleva hacia donde mira, «Mirar» lo gira, **A sube, X baja**; «+» abre la **Guía** con lo
que hay y sus fuentes. Arriba a la izquierda, la profundidad, la presión, la temperatura y la distancia a la compuerta.

**Un entorno como cualquier otro (T117, D154**; Berón 2026-12-14: «la movilidad era reducida y se perdía en mapa… el
fondo marino es igual a cualquier otro entorno… sin el submarino no podía subir y veía un cubo gigante sobre la
compuerta»):

- **El fallo**: a nado se movía la figura (`yo.root`), pero la figura escribe su pelvis en ese nodo cada fotograma: no se
  movía ni subía, y la cámara quedaba a ras del aro de la compuerta, donde sus lámparas (cajas de 0,6 m) y las motas se
  veían como cubos grandes. Ahora se mueve un grupo que la lleva (`nadadora`), sale 4 m sobre la compuerta y las lámparas
  son cúpulas pequeñas.
- **El mismo mando que la nave** (`host.mando` del anfitrión, que junta lo de la nave con `mandoDeEscena` de
  `aerial-sanctuary/application/nado-fondo.ts`; pruebas: nado-fondo.test.ts y src/compuerta-host.test.ts): los
  **hechizos**, **Misiones** en «+», el **Mapa** en «−», **Ajustes**, la **Vista** (la de la nave, T119) y el zoom; A sube
  y X baja; L y R las **marchas del agua** de la nave (nadar, crol, x3, x6, x9; también el submarino). La Guía pasa a un botón del HUD, arriba a la derecha.
- **La misma física de nado** (`NadoFondo`, sobre `application/free-walk.ts`): «Moverse» la lleva hacia donde mira y
  mirar arriba o abajo la sube o la baja, a 0,9 m/s por la marcha; A y X en vertical a su paso. El agua es una columna
  del sedimento hasta la gran ola interna del borde (K11; antes, un techo seco a 300 m: **nuestro**; la
  superficie real está 7 434 m arriba).
- **El Mapa dentro**: sus sitios del fondo (`fondo-hadal:…`) llevan allí sin salir (`EscenaCompuerta.ir`); cualquier
  otro sitio vuelve antes por la compuerta y sigue desde la nave (`irConCompuertaAbierta`, domain/mapa-nivel.ts, con su
  prueba). Dentro, el Mapa no marca «aquí» un área de la nave.
- **Las motas** (D158): el plancton y la nieve marina, puntos redondos de 3 y 2 cm que menguan con la distancia, con un
  tope de 5 y 3 px cerca de la cámara (antes, cuadrados de 35 y 12 cm).
- **Abismo** es pasivo desde T117 ([grimorio.md](grimorio.md) «Los pasivos»): el chip de la esquina lo marca siempre.

![A nado en el fondo: el mando de la nave (Tareas, Mapa, Vista, marchas), subiendo sobre la compuerta](../screenshots/t117-fondo-entorno.jpg)

| Qué se ve | Cómo | Etiqueta y fuente |
| --- | --- | --- |
| Oscuridad total | Sin sol ni luz ambiente; niebla negra | real: por debajo de ~1 000 m no llega luz ([Aphotic zone](https://en.wikipedia.org/wiki/Aphotic_zone)) |
| Los focos | Dos conos de luz con su dispersión en el agua, que se apaga a ~40–60 m; la nieve marina brilla en ellos | real: los diez LED del Limiting Factor; el alcance, nuestro |
| Bioluminiscencia | El plancton se enciende azul al rozarlo el submarino y se apaga en un segundo | real: Martini y Haddock 2017 (el 76 % de los animales del agua profunda dan luz) |
| Las chimeneas | Un campo de chimeneas negras de 2 a 15 m y una torre de 40 m, con su humo negro, su halo de tapetes y un brillo rojo débil en la boca (O6, más abajo) | real: White et al. 2002 (luz térmica débil a 350 °C); el sitio, nuestro (las fuentes de verdad están en la dorsal de Escocia del Este, Rogers et al. 2012) |
| El volcán | Al oeste, contra la pared del arco, del tamaño del cono de Kemp (O6): cono de lava almohadillada, colada al rojo que late, pómez, columna de burbujas y ceniza (J1) | real: West Mata 2009 (NOAA; Resing et al. 2011); el sitio, nuestro (el arco de las Sandwich del Sur es volcánico) |
| Infrarrojo | Nada | real: el agua lo absorbe en centímetros |
| Xenofióforos | Bultos sobre el sedimento | real: protistas gigantes (no animales), hasta 20 cm |

**La fauna hadal y su cadena (reglas.md §6)**, la que se vio **en esta fosa** (Jamieson et al. 2021, cámaras con cebo de
Five Deeps), no la del plan (Pseudoliparis swirei e Hirondellea gigas son de las Marianas, Alicella gigantea de Kermadec;
**nuestro**, por la regla §1.6 de una sola región). Todo viene de arriba: la **nieve marina** (la fosa hace de embudo)
y la **carroña** que cae (un pez muerto en el sedimento).

| Nivel | Especie | Come | Fuente |
| --- | --- | --- | --- |
| Presa | Holoturia *Elpidia* (6 cm) | la nieve marina del sedimento | Jamieson et al. 2021 |
| Presa | Anfípodo *Hirondellea dubia* (3 cm) | carroña, en enjambre | Jamieson et al. 2021; el largo, del género |
| Meso | Anfípodo gigante *Eurythenes andhakarae* (10 cm) | carroña, y caza anfípodos pequeños y holoturias (**supuesto**: depredador oportunista) | Jamieson et al. 2021; Wikipedia, *Eurythenes* |
| Ápice | Pez caracol hadal (Liparidae, 25 cm) | anfípodos | Jamieson et al. 2021; Gerringer et al. 2017; Linley et al. 2016 |

Viven con el `Ecosystem` compartido (`FaunaHadal`): los anfípodos y el pez caracol alrededor de la carroña, las holoturias
por la cuenca. Por persona: 12 × 5 = 60 animales (`faunaHadalPlan`); al doble de su tamaño real (`escalaHadal`). Cada una
con su catálogo propio (`fauna/data/morfologia/santuario2-hadal.ts`, cinco conductas). El récord de un pez, 8 336 m
(*Pseudoliparis belyaevi*, Izu-Ogasawara 2022), sale en la Guía.

En vivo (iPhone 13): la esclusa en la punta con el submarino dentro; en la fosa, los conos de los focos sobre el
sedimento, la lava roja del volcán a lo lejos, las chimeneas con su brillo rojo y su tapete, los anfípodos rojos en la
carroña; «Volver» junto a la compuerta trae de vuelta por la esclusa.

![El volcán de la fosa: la lava al rojo en la oscuridad](../screenshots/t96-fosa-volcan.jpg)
![Las chimeneas con su brillo débil, en los focos del Limiting Factor](../screenshots/t96-fosa-chimeneas.jpg)

### El fondo, realista (J1, T132, D170; 2026-12-15)

Berón: «fuera lo que no tenga base real; el volcán como uno submarino real; el terreno con los tipos propios de una fosa;
las olas internas; la fauna y la flora del fondo visibles».

- **El «cubo gigante» sobre la compuerta** era el **cangrejo herradura adulto** (el emblema, ×776: 466 m de largo y ~290 de
  ancho) dibujado con los bloques de su esqueleto, con la cabeza y el costado encima de la compuerta. Se queda (es el
  emblema, D130, ficción) pero **se ve como lo que es**: esculpido (`fauna/data/morfologia/esculturas-limulo.ts`, con su
  prueba: caparazón en herradura abombado, bisagra, opistosoma más estrecho, telson en punta, dos ojos; también en la
  galería) y apartado a la primera terraza de la pared exterior (`EMBLEMA_HADAL` −330, 160): su costado a ≥ 155 m y su
  cabeza a ≥ 80 m de la compuerta siempre. Al acercarse, un aviso decía qué es. **K1 (Berón 2026-12-15 16:55: «el
  cangrejo debería quedarse dentro de la nave»): se quitó del fondo**; el adulto vive con el kraken en la nave, y el
  emblema del fondo es el pez borrón.
- **El terreno** (`domain/terreno-fosa.ts`, `alturaFosa` y `tipoTerreno`, con prueba; Stewart y Jamieson 2018): la
  **llanura de sedimento** del eje (plana alrededor de la compuerta); la **pared exterior en cinco escalones** de fallas
  normales (terrazas y escarpes de roca); la **pared interior** con la **cicatriz de un deslizamiento** (x ≈ 150) y su
  **lengua de derrubios** sobre el eje, con bloques de roca; **afloramientos** donde la pared es empinada. Cada tipo, su
  color (sedimento claro, roca casi negra) y su párrafo en la Guía. Las chimeneas y la carroña siguen.
- **El volcán, como West Mata** (`VOLCAN_SUBMARINO`, Resing et al. 2011; Carey et al. 2018): un cono de basalto cubierto
  de **almohadas de lava** (420 instancias), la **colada** al rojo desde la boca encendida, **piedra pómez** clara y
  derrubios en su falda y la **columna de burbujas** (deprisa) **y de ceniza** (despacio, en penacho), alumbradas desde
  abajo por la lava y apagándose al subir.
- **Las olas internas** (`domain/olas-internas.ts`, con prueba; van Haren 2020): tres láminas de partículas (el techo
  de la capa nefeloide a ~18 m, el agua antártica de fondo a ~55 m, la marea interna a ~120 m) alrededor de ella que
  suben y bajan con su ola (4, 9 y 16 m); de verdad una o dos horas por ola, aquí ×60. Nadando entre dos se ve una
  lámina ondulando debajo.
- **La fauna y la «flora» visibles** (sin cambiar tallas: lo hace J4): la **carroña delante de la compuerta** (a 30 m,
  donde se mira al salir) con el **módulo de cebo** de la expedición (`MODULO_CEBO`: trípode, flotador amarillo, cámara,
  focos y caja de cebo; los de Five Deeps filmaron esta fauna, Jamieson et al. 2021), cuya luz (16 m) alumbra a los
  anfípodos y al pez caracol; las holoturias pastan a ≤ 45 m de la compuerta (antes 120 m) y los xenofióforos, a la luz
  de sus lámparas. Plantas no hay (sin luz no hay fotosíntesis): lo dice la Guía; la «flora» son los tapetes de las
  chimeneas y los xenofióforos.
- En vivo (iPhone 13, a oscuras salvo donde se dice): al salir, el módulo de cebo con los anfípodos rojos y la carroña;
  el volcán con su colada y su columna de lejos; con «Fondo iluminado», el cangrejo esculpido sobre los escalones.

![El módulo de cebo delante de la compuerta, con la carroña y los anfípodos](../screenshots/j1-fondo-cebo-fauna.jpg)
![El volcán: la colada al rojo y la columna de burbujas y ceniza](../screenshots/j1-fondo-volcan.jpg)
![El cangrejo herradura esculpido sobre la pared escalonada (Fondo iluminado)](../screenshots/j1-fondo-limulo-escalones.jpg)

### Los límites naturales y el guardián al alcance (K11, 2026-12-16)

Berón (13:31): «en el fondo marino veo que hay una limitación de hasta donde se puede llegar pero rompe el diseño, se ve
irreal, quizás… las olas submarinas que dijimos o torbellinos y otros fenómenos naturales exagerados para que hagan de
verdaderos limitantes… me ha dado la impresión de que el guardián estaba fuera del área permitida y por eso no me puedo
acercar a tocarlo?; la regla de doble tamaño también se debe aplicar a la flora… que la flora y fauna se encuentre sobre»
el suelo.

- **Lo que había**: un rectángulo de 1 240 × 680 m (el fondo y 200 m de paredes) con el techo a 300 m, cortado en seco
  (`BORDE_FONDO`, `TECHO_FONDO_M`). El guardián ronda a 1 714 m del centro y a 678 m de alto (su cuerpo de 3,6 km llega a
  2,9 km): **siempre estaba fuera**.
- **El sitio, calculado del guardián** (`data/limites-fondo.ts`, `huecoGuardian`): un círculo con todo él dentro (cabeza,
  cola y aletas, a cualquier hora) y 150 m de agua tranquila más: hoy 3 267 m de radio y 1 246 m de alto. Si su ronda se
  abre, el sitio también. Fuera de la malla fina de la fosa, la **meseta** sobre sus paredes (celdas de 40 m); las
  cabeceras de la cuenca ya no suben por encima de las paredes (`alturaFosa`, para que no corte al guardián).
- **Los límites, naturales** (`domain/limites-fondo.ts`, con prueba): de lado, **un anillo de torbellinos** (dos filas de
  columnas que giran al revés, de sedimento levantado y chispas de plancton, `adapters/three/fondo-torbellinos.ts`); arriba,
  **la gran ola interna** (una lámina azul como las de J1, `OLA_TECHO`). Su corriente empieza en cero y crece con el
  cuadrado de lo entrado en la banda (350 m de lado, 200 arriba) hasta 80 m/s; los torbellinos además arrastran de lado
  (×0,6). Quien nada a v se para donde la corriente vale v: a paso tranquilo, unos 37 m dentro; a x9, unos 165 m; ni pared
  ni rebote. El tope, por si acaso, donde ninguna marcha llega. Vale también para el submarino. Al entrar, un aviso
  dice qué es. Etiquetas: los fenómenos, **reales** (tormentas bentónicas: Hollister y McCave 1984; olas internas de
  ~170 m: Alford et al. 2015); su fuerza, el anillo y la ola fija, **ficción** (`FENOMENOS_BORDE`).
- **Tocar al guardián**: el Mapa («El guardián») lleva **bajo su vientre**, donde esté (yendo, a donde estará al llegar:
  nada más deprisa que el «Ir»; por teletransporte, al momento); a menos de 6 m de su tronco un aviso dice que se le
  toca (`bajoElVientre`, `distanciaAlGuardian`). Prueba: `data/limites-fondo.test.ts`.
- **La flora al doble** (reglas.md §6.3): los xenofióforos entran en la guarda de tallas como flora (`FLORA_HADAL`,
  `FUERA_S2.flora`), dibujados de 1 a 1,35 × el doble; el bosque fijo, de 1 a 1,4 × el doble (antes 0,7–1,15: los
  pequeños quedaban por debajo del doble).
- **Sobre el suelo, ni flotando ni enterrados** (`sueloFondo`: el terreno, el cono del volcán y la losa de la compuerta
  con sus hojas): cada fijo con lo más bajo de su figura en lo más bajo bajo su base (`asentar`; en los escarpes, el lado
  de arriba clavado como una raíz, ≤ 15 %); antes, los corales del volcán quedaban dentro de su cono y los del fondo
  flotaban 1–2 cm. Los xenofióforos, cúpulas con la base en el suelo (antes, medio hundidos), ninguno en la losa ni en
  las hojas. La fauna que anda, a ras; la que nada, nunca bajo el suelo (`apoyoDe`, de su figura). El cono del volcán
  se dibuja con la misma función. Prueba: `application/fondo-rico.test.ts`.
- En vivo (iPhone 13): nadando hacia fuera, la corriente la frena poco a poco y sale el aviso; las columnas de sedimento
  girando cerca del borde; la lámina de la gran ola arriba; bajo el vientre del guardián, su piel alumbrada por su «Luz».

### El fondo cuidado (K10, 2026-12-16)

Berón: «¿hay suficiente fauna en el fondo marino? He ido y me parece haber visto solo un animal… al ser un fondo marino
cuidado por los miembros del santuario imagino que podría tener más riqueza de flora y fauna de lo normal».

- **Por qué se veía uno**: había 60 animales (5 × 12) de 4 especies de 3 a 25 cm (al doble, de 6 a 50 cm); los anfípodos
  y el pez caracol, a 12–30 m de la carroña; todo a oscuras salvo los 16 m del módulo de cebo, con niebla. Solo el pez
  caracol se distinguía.
- **La regla en el fondo** (reglas.md §6.2): el fondo no tiene residentes; lo cuidan los 12 de la nave
  (`PERSONAS_FONDO`), y por ser un fondo cuidado lleva el triple (`CUIDADO_FONDO`, licencia): **5 × 12 × 3 = 180** que se
  mueven (`faunaHadalPlan`), más el **bosque fijo** (`FIJOS_HADAL`, 141), que hace de «flora» donde no hay plantas.
- **Más especies**: Bathycallisoma schellenbergi y las ofiuras, vistas en esta fosa (Jamieson et al. 2021); Enypniastes
  eximia (del océano Austral, a menos hondura), un poliqueto de escamas (Macellicephala) y un pez cusk (Bassozetus; un
  pariente, a 8 370 m en Puerto Rico), licencia. Fijos: Hyalonema, Bathycrinus y Umbellula en el sedimento;
  Bathypathes y Keratoisis en la roca. El pez cusk caza ofiuras, poliquetos, anfípodos y holoturias nadadoras; el
  poliqueto, anfípodos.
- **Dónde** (`CASAS_HADAL`, `application/fondo-rico.ts`): alrededor de la compuerta (por donde sale ella: más de 40
  animales de 8 especies a menos de 40 m), la carroña, el campo de xenofióforos, las chimeneas, el pie del volcán, junto
  al pez borrón, los derrubios y la parte baja de las paredes.
- **La luz**: los que dan luz (Enypniastes, la pluma de mar y el coral bambú, reales: Johnsen et al. 2012; la ofiura y el
  poliqueto, licencia) laten tenues y se encienden al pasar a menos de 7 m. Con «Luz», los focos o la Ecovisión (que
  también ve el bosque fijo) se ven sus cuerpos.
- **Rendimiento**: el bosque fijo se pone una vez (dos llamadas de dibujo); la fauna que se mueve se dibuja solo a menos
  de 70 m (más 40 largos) de la cámara; la luz, un `Points` (una llamada; los lejanos se ven por su luz, como a oscuras).
  La cadena con 180 decide en ~1,3 ms cada 0,25 s (60: ~0,4 ms; medido en Node), el `Ecosystem` compartido sin tocar.
- **Prueba común** (`fauna/application/censo-areas.ts`): cada área de fauna de base (las del registro de tallas, también
  las futuras) tiene su censo con al menos K × personas; la sabana del 1, desde el 2026-12-16 con 171 (antes 107). El
  ×3 del fondo cuidado, aceptado por Berón (2026-12-16 08:18: «vale»). ![El fondo junto a la compuerta](../screenshots/k10-fondo-rico.jpg)


- **Recorrido PX-53** (`tools/experiencia/s2-planta.mjs`, D6): Mapa → una sala de la planta (cruza la compuerta, frente a su
  equipo) → otra sala por el Mapa de dentro → fuera por un sitio de la nave → delante de la compuerta (mirándola: `placeAtPoint`
  orienta a ella al llegar por «Ir» o al volver de la planta), su tarjeta, la esclusa y «Volver».
- **El cartel «☢ Planta nuclear»** no se leía de lejos (7,8 m a 2,4 km son ~2 px): ahora crece con la distancia para no bajar
  de ~2° a la vista (`cartelLegible`, `adapters/three/interior/sign.ts`): de cerca, su alto; desde el otro lado de la nave,
  se lee. ![El cartel de la planta desde 2,4 km](../screenshots/t129-cartel-planta-lejos.jpg)
- Visto: el criadero del cangrejo herradura en el Mapa (quitado en K2: el cangrejo va con el kraken); el kraken sólido (nadando contra
  su cuerpo se queda a ~1 m de su piel) y de su color (gris azulado con sus corazones rojos, sin verde: D2); un vuelo «Ir» de
  5,4 km de punta a punta de la nave, ~40 s (a la escala de la nave); en el fondo, nadando, la figura horizontal (1,5–1,7 m
  a lo largo, 0,4–0,6 m de alto) y el Mapa del fondo con teletransporte la deja al borde del sitio, mirándolo (A4).
  ![Kraken](../screenshots/t129-kraken-color.jpg)

### El fondo vivo y a escala (O5, O6, O7; 2026-12-16)

Berón (17:37): «sigo sin ver fauna o quizás es muy pequeña para que la vea en el fondo marino? Estoy en modo iluminado…
las fosas termales y volcán están hechas a escala?… tampoco he visto los remolinos ni olas, se supone que deben ser lo
suficientemente fuertes como para ser visibles además van en escalada de modo que alguien que se acerque va sintiendo el
movimiento y evita acercarse más de ese modo ningún animal es afectado, estás corrientes son artificiales y sirven como
protección del sanctuary, cada sanctuary debe tener su protección natural/artificial».

- **O5, por qué no se veía la fauna**: sus tallas reales son de 2,5 a 35 cm; al doble, de 5 a 70 cm, y la cámara va 5 m
  detrás de ella: a 10–20 m un anfípodo eran 2–3 px (los 180 estaban, pero no se distinguían de la nieve marina). Además
  los cuatro primeros (holoturia, dos anfípodos, pez caracol) vivían solo junto a la compuerta y la carroña, y en las
  chimeneas, el volcán y el borrón había menos de diez. Ahora cada animal que se mueve se dibuja **a su doble más 0,8 m**
  (`TALLA_VISIBLE_HADAL`, licencia; los grandes siguen más grandes; la biología, real); los cuatro primeros también viven
  por los sitios del Mapa (`casas`), y la casa de la compuerta se ciñe a 30 m. Guarda (`application/fondo-rico.test.ts`
  «O5»): donde llega ella, 30 animales o más de talla visible a menos de 25 m, de 6 especies, durante diez minutos y
  moviéndose; en cada sitio del Mapa, donde la deja el «Ir» (`llegadaSitio`), 10 o más de 3 especies a menos de 30 m.
  ![La llegada, con fondo iluminado](../screenshots/o5-fondo-fauna-visible.jpg)
- **O6, las chimeneas a escala**: antes, tres de 14, 9 y 6 m. Ahora un campo de diez como **E2 de la dorsal de Escocia
  del Este**, las fuentes de verdad de esta región (real: chimeneas de hasta 15 m, humo negro a 352,6 °C; Rogers et al.
  2012, PLoS Biology 10: e1001234), de 2 a 15 m, alrededor de **una torre de 40 m como Godzilla** (licencia: la mayor
  vista, frente a Oregón, 40 m antes de caer en 1996). Cada una con repisas, vetas de óxido, el brillo rojo débil de la
  boca, **humo negro** que sube y se abre (sulfuros al tocar el agua fría), derrubios de sulfuro a su pie y un **halo de
  tapetes de bacterias** (real, E2). **Sin gusanos tubícolas**: no los hay en estas fuentes (real: Rogers et al. 2012; ni
  alvinélidos, mejillones ni gambas alvinocarídidas); lo que manda allí es el cangrejo yeti *Kiwa* (600/m²), lapas
  peltospíridas y percebes *Vulcanolepas*: pendientes como especies (catálogo y cinco conductas cada una). El sitio a
  7 434 m sigue siendo nuestro (las de verdad, a 2 400–2 600 m). `CHIMENEAS_HADAL`, `adapters/three/fondo-chimeneas.ts`.
  ![El campo de chimeneas con la torre de 40 m](../screenshots/o6-chimeneas-escala.jpg)
- **O6, el volcán a escala**: antes, un cono de 90 m de alto y 240 de ancho. Ahora **del tamaño del cono resurgente de
  la caldera Kemp**, el volcán submarino de este mismo arco con fuentes hidrotermales (real: ~250 m de alto y ~1 km de
  ancho; Kürzinger et al. 2023, G-cubed; Wikipedia, Kemp Caldera), alzado desde el fondo de la cuenca en su extremo oeste
  (−560, −260), contra la pared del arco; su erupción, como West Mata (licencia: Kemp tiene fumarolas blancas de
  103–202 °C, no lava). Almohadas tumbadas y aplastadas (1 400), colada de cara a la compuerta, pómez y una columna de
  260 m. `VOLCAN_SUBMARINO.tamano`, `alturaVolcan` (desde `base`). Guarda: `data/fondo-escala.test.ts`.
- **O7, la protección del santuario 2** (O13: hoy, una esfera; abajo): los torbellinos y la gran ola interna del borde (K11) son **una corriente
  artificial** (`FENOMENOS_BORDE.artificial`, ficción; los fenómenos que imita, reales) que **va en escalada**
  (`nivelBorde`, `mecerBorde`): pasada el agua tranquila, 150 m de **aviso** donde el agua la mece (la cámara y ella se
  balancean) y la empuja suave (hasta 0,6 m/s, menos que nadar despacio: se nota y se puede seguir); luego **los
  torbellinos** empujan hacia dentro y de lado cada vez más, y al final **la devuelven** (hasta 80 m/s); arriba, igual con
  la gran ola. Cada paso, un aviso que dice que es la protección del santuario. **Se ve**: tres anillos de columnas (las
  del aviso, pequeñas y lentas; las de dentro, cada vez más rápidas), de polvo de sedimento pardo y chispas de plancton,
  más grandes y vistas de 420 m; y **la corriente alrededor de ella** (1 400 motas que corren con el agua, más densas y
  rápidas cuanto más la mece); la gran ola, una lámina de 480 m con olas de 320 m que se ven ondular. **Ningún animal
  entra**: la fauna (una hora de vida), el bosque fijo y los xenofióforos, todos en el agua tranquila
  (`data/limites-fondo.test.ts` «O7»), y el guardián ronda dentro (K11).
- **Cada santuario, su protección** (O7b, `protecciones/data/protecciones.ts` `PROTECCIONES_SANTUARIOS`): el límite de
  este fondo es hoy el **límite escalonado común** (`protecciones/domain/limite-escalonado.ts`; `aerial-sanctuary/domain/
  limites-fondo.ts` solo lo reexporta) y su escalada y sus mensajes, los de todas (`ProteccionViva`, con sus textos en
  los datos); el dibujo (`fondo-torbellinos.ts`), con la paleta de cada una. **La nave del 2 no necesita protección**:
  está dentro de la montaña, su casco la cierra y solo se sale por las compuertas (la de arriba lleva a este fondo).

### La barrera esférica del fondo (O13, 2026-12-16)

Berón (21:07): «he subido y he atravesado las burbujas y vi el mensaje de que sería empujado, ¿es realista? En mi mente el
fondo marino se parecería a la nave… unos límites como si estuviera en una esfera y dichos límites se verían parecido al
cielo de sanctuary3 pero más animado, como si estuviera lleno de nubes que chocan y fusionan entre sí… al acercarme me
vería arrastrado débilmente o expulsado, pero podría seguir y llegar a un punto en que la corriente es tan fuerte que me
manda a volar a gran velocidad… también ocultaría lo que hay al otro lado». El «cuadrado de burbujas» era la lámina de la
gran ola interna (480 m de partículas a 1,6 km de alto): fuera, con los anillos de columnas.

- **Una esfera** (`protecciones/domain/barrera-esferica.ts`, con prueba): la misma distancia al centro da lo mismo de
  lado, arriba o en diagonal. Centro y radio (`data/limites-fondo.ts` `esferaFondo`): la esfera mínima, centrada en el
  eje de la ronda, que contiene todo el Ichthyotitan a cualquier hora (centro a 900 m sobre el fondo, 3 606 m), más
  150 m: agua tranquila hasta 3 756 m. El fondo la corta por abajo; la pared sale del suelo por todos lados.
- **Tres capas en escalada**: el **aviso** (150 m) la arrastra débilmente (≤ 0,6 m/s, menos que nadar despacio), sobre
  todo a lo largo de la pared, y según el frente la expulsa o la deja ir un poco hacia fuera; la **expulsión** (300 m)
  la echa hacia dentro con el cuadrado de lo entrado hasta 15 m/s (más que un maelstrom; a ×6, 12 m/s, se para; se
  lucha y no se gana); la **capa que lanza** (60 m), a la que solo llega el crol a ×9 (18 m/s), la despide hacia dentro a
  20 m/s (como la corriente de turbidez de Grand Banks) y el agua la frena en ~4 s (`BarreraViva`, `FRENO_S`); nunca se
  pasa (`dentroDeLaBarrera`). Mensaje en la esquina al entrar en cada capa, sin tarjeta.
- **Masas que chocan y se funden**: nueve celdas (remolinos) sobre la esfera, cada una deriva alrededor de su eje y su
  fuerza late y cambia de signo (periodo 120 s); el flujo es tangente (función de corriente de campanas de von Mises) y
  donde dos celdas de signo contrario se encuentran hay un frente. Así la dirección del arrastre cambia en el tiempo y de
  un sitio a otro.
- **Se ve** (`adapters/three/fondo-barrera.ts`): una pared opaca justo fuera de la capa que lanza (no deja ver lo de
  detrás) y, de cerca (a menos de 600 m), un velo y una masa translúcidos; un shader por esfera, sin niebla, con nubes
  de sedimento (fbm) llevadas por **el mismo flujo** que empuja (mapa de flujo de dos fases), frentes revueltos con
  chispas de plancton y hebras de sedimento que corren con el agua; más viva cuanto más cerca. Alrededor de ella, la
  corriente de motas de siempre (`CorrienteVista`).
- **Real y nuestro** (`FENOMENOS_BARRERA`): corrientes de fondo de ~0,4 m/s (Hollister y McCave 1984) y la del Golfo
  ~2,5 m/s; remolinos de submesoescala (1–10 km, McWilliams 2016) y mesoescala (Chelton et al. 2011) que se encuentran
  en frentes; maelstroms de ~10 m/s (Saltstraumen, Moskstraumen); corrientes de turbidez de hasta ~19 m/s (Heezen y
  Ewing 1952); capas nefeloides que no dejan ver. La esfera, las capas y su fuerza: ficción, nuestra.
- **Ningún animal entra**: la fauna, el bosque fijo, los xenofióforos y todo el guardián, en la calma; cada sitio del
  Mapa y el volcán entero, también (`data/limites-fondo.test.ts`).

### Las esferas giran (D8, T131)

Todo el sistema solar de la nave gira como **un solo cuerpo**, una vuelta en 6 h de juego (`MOVIMIENTO.vueltaHoras`,
data/centro-galactico.ts; Mercurio a ~0,2 m/s, Neptuno a ~0,8 m/s), y se anda, se usan los pisos, los maestros, el Mapa,
«Ir» y el teletransporte mientras gira. Cómo (domain/marco-giro.ts, con prueba):

- **El marco que gira con el sistema**: en él todo está quieto (las esferas en su sitio inicial, sus pisos y muebles, los
  maestros y sus rutas, los puntos del Mapa). `aMarco`/`deMarco` giran alrededor de la vertical del Sol; `aBordo(p)` dice
  en qué burbuja (en su sitio inicial) está un punto del marco.
- **A bordo** (dentro de una burbuja) ella anda en el marco con las cajas de siempre; **en el agua**, en la nave (el mundo),
  con las burbujas donde están ahora y sin las cajas de los pisos (serían fantasmas). Al cruzar la piel de una burbuja pasa
  de uno a otro (`alCruzar`) sin salto: el mismo sitio del mundo y la misma mirada (el rumbo se arrastra: `yaw ± a`); su
  vuelo también. Dos mundos de andar en la escena (`WORLD_MARCO`, `WORLD_MUNDO`).
- **Escena**: el grupo `sistema` (pisos de las esferas, los edificios del 1 en ellos, sus muebles y los maestros) y
  `sistema-escena` (los escenarios de los puestos, las entrenadoras, el haz de la misión, los tanques) se giran `a` cada
  fotograma; su figura y sus hechizos (`cuerpo`) y la cámara, solo a bordo. Las esferas, el agujero negro, la pared, las
  compuertas, la fauna y el kraken siguen siendo de la nave: les llega ella en la nave (`enElMundo`); a los maestros, en el
  marco.
- **Mapa, «Ir» y teletransporte** siguen en el marco: un punto a bordo es del marco; los demás (compuertas, esclusa,
  agua), de la nave. Un vuelo «Ir» entre esferas va en el marco (arrastrado con el sistema).
- Visto en vivo (T131, ×300 de rapidez): andando por un piso de Júpiter el giro la lleva con él (a la misma distancia de
  su centro); teletransportada a un piso de Júpiter con el sistema girado, de pie en él; volando sale de la burbuja y
  vuelve a entrar sin salto; «Ir» de Júpiter al Sol, en pie al llegar.
  ![En un piso de Júpiter mientras gira](../screenshots/t131-esferas-giro.jpg)

### Lo que queda

- **Lo fijo en el agua planeado con las esferas quietas**: la ronda del kraken y el sitio donde recibe al cangrejo
  (`recepcionKraken`) se comprueban con las esferas en su sitio inicial (`libreDelSistemaSolar(…, 0)`); girando, un planeta puede
  cruzar la ronda del kraken. Replanearlos por los huecos entre órbitas.
- Al cargar una partida el giro vuelve a empezar (el reloj del centro no se guarda).
- ~~La segunda compuerta~~: hecha en T97, ver [planta-nuclear.md](planta-nuclear.md).
- Más vida en la columna de agua hadal (gambas decápodas, ofiuras) y su censo en el tablón.
- Una cabina por dentro del Limiting Factor (hoy se le ve desde fuera).

## La fauna abisal y su cadena alimenticia (D86, D87, T72; 2026-12-11)

Berón (2026-12-11 08:52): «en sanctuary2 imagino que faltan maestros y fauna… la fauna sí que está a medias y se puede
completar… se debe reconstruir la cadena alimenticia abisal, es una regla que cada sanctuary cumpla con una cadena
alimenticia además de la regla de animales por persona, y el duplicado de tamaño en la flora y fauna también es una
regla que se aplica a todos los sanctuarys». La flora del 2 sigue en pausa (D86). Los maestros (de 4 a 15):
[maestros-s2.md](maestros-s2.md).

Datos: `aerial-sanctuary/data/fauna-s2.ts`. Vida: `application/fauna-abisal.ts` (`FaunaAbisal`, con el `Ecosystem` del
módulo de fauna, [fauna.md](fauna.md)). Dibujo: `adapters/three/s2-fauna-abisal.ts`. Morfologías y conductas:
`fauna/data/morfologia/santuario2.ts`, `santuario2-mas.ts`, `conductas-s2.ts`, `conductas-s2-mas.ts`. Pruebas:
`application/fauna-abisal.test.ts`, `especies-en-escena.test.ts` (D22).

### La cadena (real: Van Dover 2000; Smith et al. 2008)

Sin luz, la vida del fondo empieza en la química de las fuentes hidrotermales y en lo que cae de arriba:

| Nivel | Qué | Come | Fuente |
| --- | --- | --- | --- |
| Productores | **Tapete de bacterias** de las tres fuentes hidrotermales del fondo de la esfera (chimeneas negras con su humo) | sulfuro y oxígeno (quimiosíntesis) | Jannasch y Mottl 1985 |
| Productores | **Nieve marina** (copos que caen por toda la esfera) | — (restos de lo que vive arriba) | Alldredge y Silver 1988 |
| — | **Zooplancton** (copépodos) y los **restos** de los cazados | la nieve marina / se pudren | Steinberg et al. 2008 |
| Presas | gamba de las fuentes (*Rimicaris exoculata*) | las bacterias que cultiva en las branquias | Zbinden et al. 2008 |
| Presas | cerdito de mar (*Scotoplanes globosa*) y calamar vampiro (*Vampyroteuthis infernalis*) | la nieve marina | Miller et al. 2000; Hoving y Robison 2012 |
| Presas | pez linterna (*Myctophum punctatum*) | el zooplancton | Wikipedia, Lanternfish |
| Meso | isópodo gigante (*Bathynomus giganteus*) | carroña, nieve, y caza cerditos de mar | Wikipedia, *B. giganteus* |
| Meso | medusa Atolla (*Atolla wyvillei*) y pulpo dumbo (*Grimpoteuthis*) | gambas | Wikipedia |
| Meso | pez víbora (*Chauliodus sloani*) y rape abisal (*Melanocetus johnsonii*) | peces linterna y gambas | Sutton y Hopkins 1996; Pietsch 2009 |
| Ápice | tiburón duende (*Mitsukurina owstoni*) | víboras, rapes, linternas, calamares, isópodos y dumbos | Nakaya et al. 2016 |

**Cómo vive** (como el 1 y el 3: el `Ecosystem` de Cold Sanctuary): cada animal tiene hambre y cansancio; huye de quien
puede cazarlo; los cazadores buscan, persiguen y atrapan a sus presas acertando como su especie (el 30–50 %) y las
devoran; los demás comen de los productores, que se cuentan en kg y crecen, caen o se pudren (`ALIMENTOS_S2`); el
isópodo, sin presa a mano, come restos. Un cazado deja sus restos y su sitio lo ocupa una cría a los 0,5 días de juego,
que crece hasta adulta en uno (nuestro, la puesta resumida). El ecosistema decide en el plano; la altura la da cada
modo: por el fondo de la esfera (el isópodo, el cerdito), en las fuentes (la gamba), a media agua (los demás; quien
caza sube o baja hasta su presa). Siempre dentro del agua y fuera de las burbujas de aire (las de los pisos y las del
sistema solar, `L.hollow.aire`). En una prueba de 4 días de juego cazan el rape, el pulpo dumbo, la Atolla y el pez
víbora a las gambas, el isópodo a los cerditos y el tiburón a los peces linterna, y todos comen.

**La regla de animales por persona** (`faunaS2Plan`, `allocate` de `fauna/domain/population.ts`, como el 1 y el 3): todos
los humanos y Doménica (34, reglas.md §6.6; hasta el 2027-01-01, los 12 residentes) × K, la K del ajuste **«Animales por persona»** de todos los santuarios (3–6, **5** por
defecto; T75: antes, 3 fija) = **170 animales** por defecto, 70 / 22 / 8 % por nivel y por el peso de cada especie, dos de
cada una al menos.

**Al doble (D87, T75; [reglas.md](reglas.md) §6.3)**: la fauna, **×2 sobre su tamaño real, sin tope desde D175** (antes, 20 m), como el 1
y el 3 (`FUERA_S2`, `escalaS2`, `largoDibujoS2`). T72 la ponía ×200 con un tope de 60 m: chocaba con la regla (los
gigantes del 2 son sus maestros, no su fauna). Ahora: la gamba 10 cm, el pez linterna 20 cm, la Atolla 34 cm, el
cerdito 30 cm, el rape 36 cm, el calamar vampiro y el pulpo dumbo 60 cm, el pez víbora 70 cm, el isópodo 72 cm y el
tiburón duende 7 m. La biología sigue real (masas, raciones); los nados y los sentidos van a su tamaño dibujado, y
quién caza a quién no cambia con el doble (`reglas-s2.test.ts`).

**Cómo se ven en una esfera de ~1 km (T75)**: viven en los **oasis de las tres fuentes hidrotermales** del fondo
(`FaunaAbisal.casa`, `OASIS_M` = 50 m alrededor de cada una y hasta 60 m de alto; el tiburón duende ronda el doble),
como la vida real del abismo, que se apiña alrededor de las fuentes (Van Dover 2000). Para verlos: bajar a una fuente
(las chimeneas negras con su humo y su tapete blanco de 60 m se ven de lejos) y mirar a su alrededor; los maestros
juegan con ellos allí en su tiempo libre. Sin el oasis, a tamaño real ×2 no se encontrarían (ni entre ellos ni la
jugadora). El hechizo Rastrear (opción «Siglos» del tiburón de Groenlandia, animales a 800 m) los marca a distancia.

En vivo (iPhone 13, T75): una medusa Atolla (roja, 34 cm) caza una gamba sobre el tapete de una fuente; las chimeneas
del oasis; la estrella de mar maestra (gigante) en su tiempo libre, en el agua sobre el oasis.

![Fauna al doble en el oasis](../screenshots/s2t75-fauna-doble.jpg)

### Lo que queda

- ~~El censo a la vista, `Defensas` y celo, menos miedo, tallas que se distinguen~~: hecho en T80 (abajo).

### Censo, celo, defensas y miedo (D103, T80)

- **Censo a la vista**: el tablón de la nave del 2 («Censo del santuario 2», en el piso de cría) muestra primero la
  fauna abisal (`censoS2`, `abisalHtml` de `s3-biome.ts`): por nivel trófico, cuántos nadan y cuántas crías, los que están
  en celo y las que esperan cría, su época, qué come y quién lo come, cómo defienden las madres y los últimos sucesos
  (cazas, apareamientos, nacimientos); luego los maestros.
- **Celo con su época** (`CELO_S2`): la gamba de las fuentes en diciembre y enero (sus hembras llevan huevos de enero a
  abril: Methou et al. 2022); las demás, todo el año con un mes propio cada adulto (el abismo no tiene estaciones; donde no
  se sabe, `supuesto`). Va con el calendario del tablón. El `Ecosystem` del 2 ya recibe sexo, celo y madre: cortejan, se
  aparean y la cría que ocupa el sitio de un cazado nace junto a una hembra de su especie (la preñada primero).
- **Las madres** (`DEFENSAS_S2`): solo las que llevan a sus crías encima (el isópodo gigante, con su marsupio; la gamba,
  con la puesta bajo el abdomen, en el enjambre); las demás no cuidan a sus crías, con su motivo (`SIN_DEFENSA_S2`).
- **Menos miedo**: los sentidos a oscuras alcanzan 6 m + 4 cuerpos (antes 60 m + 8: en un oasis de 50 m todos veían a
  todos y el 62 % del tiempo huían); ahora huye ~2 % del tiempo y siguen las cazas (`fauna-abisal.test.ts`).
- **Tallas**: sin tope (D175; la prueba común `fauna/application/tallas-base.test.ts`): cada una al doble de su largo real (el tiburón duende, 70 veces la
  gamba), probado.

![El censo del santuario 2 con la fauna abisal](../screenshots/t80-s2-censo-abisal.jpg)

## Su gente

Todos los humanos que tenemos (reglas.md §6.6), con `src/gente-escena.ts`: en los pisos de la nave (las entrenadoras, cuando su jornada no las tiene ya allí), y en el fondo, junto a la compuerta, los xenofióforos y las chimeneas. Cada uno cambia de sitio con la jornada (andando dentro de un
corro, en alfombra de uno a otro), sale en el Mapa («Personajes») y siempre hay varios a la vista donde se llega; nadie se pone a menos de 7 m de un jefe final. Los sitios: `modules/aerial-sanctuary/application/gente.ts`.
