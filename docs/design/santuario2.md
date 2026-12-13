# El santuario 2: la nave de agua

> **2026-12-12 (D119, D122–D130, [plan-2026-12-12.md](../plan-2026-12-12.md)) manda sobre lo de abajo donde difiera.**
> Los tres ejes del 2: la **planta nuclear**, el **entrenamiento de piloto** (los puestos de formación vienen del 3; al
> acabarlos se da el permiso del cohete del 3) y el **fondo más profundo del mar** (la fosa de las Sandwich del Sur, 8 265 m,
> en lugar de los 500 m del mar de Ross), más los pisos estándar. La nave tiene **dos compuertas sin túnel**: la de arriba
> (en la punta, donde hoy está el centro de la Vía Láctea) sale al fondo del mar, y la otra lleva a la planta nuclear,
> cada una a su escena. La planta, real y a escala, separada por la roca (Cold Sanctuary `sitio-nuclear.md` §4 y §25). En
> la esfera: fuera las estatuas y sus terrazas (quedan las esferas), planetas que caben en su órbita, todo (también el Sol)
> quieto o igual de lento, y el agujero negro transparente para ver las fases del emblema. Protector del 2: el **kraken**
> (ficticio, cuerpo del calamar colosal); emblema: el **cangrejo herradura** (sangre azul, D130); el pulpo queda de maestro. Tareas T95–T101.

El santuario 2 (Santuario Marino, nivel 2) es la nave de la montaña: una esfera llena de agua con burbujas de aire para
cada construcción ([montana-hueca.md](montana-hueca.md) «La nave de agua», D59–D61). Es la misma escena que el 3
(`src/aerial-sanctuary.ts` con `nivelEscena() === 2`, layout «nave»). Cada tema tiene su sección.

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
| Mar encima | **500 m** | real | CS §9 y §20 (`SeaRule.MarineDepth`): la plataforma del mar de Ross, de más de 500 m de media ([Ross Sea](https://en.wikipedia.org/wiki/Ross_Sea)). |
| Roca entre el fondo y la cima de la esfera | **60 m** | real | [SFR de Forsmark](https://en.wikipedia.org/wiki/Forsmark_Nuclear_Power_Plant): un almacén a 60 m bajo el fondo del Báltico desde 1988. Lo mismo que las cavernas de CS §4. |
| Cotas bajo el mar | fondo −500; cima de la esfera −560; centro −1585; base −2610 m | — | Calculadas (`cotasS2`): 500 + 60 + el radio de la nave (1025 m). |
| La excavación | una esfera de 2,05 km excavada en la roca | **ficción** | La mayor caverna excavada para el público mide 61 m de ancho ([Gjøvik](https://en.wikipedia.org/wiki/Gj%C3%B8vik_Olympic_Cavern_Hall)). |
| Presión en la cima | ~57 bar | real | ~1 bar cada 10 m de agua. |
| Burbujas a 1 atmósfera | — | **ficción** | CS §3.1: «membrana mágica». Sin ella, el aire de cada burbuja estaría a la presión de su agua, como en el moon pool de [Aquarius](https://en.wikipedia.org/wiki/Aquarius_Reef_Base) (19 m, 2,9 bar). |

**Cómo se entra** (`ENTRADA_S2`, ficción construida con precedentes reales):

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

> **Desde T68 (D79)** la burbuja de la planta está dentro del Sol, en su terraza 1, detrás de las estatuas
> (`PLANTA_EN_EL_SOL` en `data/pisos-esfera.ts`); el resto de pisos también está dentro del Sol (montana-hueca.md).

### Lo que la hace habitable y autosustentable

Se toma la **base habitable** de CS (§21 fase 2, §26): **12 residentes fijos** con dormitorios, despensa, invernadero
de 276 m², enfermería y taller. Cada sistema lleva su etiqueta y su fuente (`AUTOSUSTENTO_S2`). El balance del día se
calcula en `balanceS2` con las tasas de `TASAS_S2`.

| Sistema | Instalación | Qué hace (12 personas, al día) | Dónde | Etiqueta | Fuente |
| --- | --- | --- | --- | --- | --- |
| Aire (O₂) | **Generador de oxígeno** (OGA y Sabatier, bastidor de la ISS) | Electrólisis del agua de la nave: el O₂ que no dan las plantas, ~2,5 kg (~20 kWh, ~2,9 kg de agua). Sacar el aire disuelto del agua costaría 20 veces más. | Planta | real | CS §16 (7,7 kWh/kg); [ISS ECLSS](https://en.wikipedia.org/wiki/ISS_ECLSS) |
| CO₂ | **Bastidor de aire** (CDRA y TCCS) | Quita el CO₂ que no toman las plantas (~2,5 de 12,5 kg) y los contaminantes traza. | Planta | real | [BVAD](https://ntrs.nasa.gov/citations/20180001338) |
| Agua | **Recuperación de agua** (UPA, WPA y BPA) | El 98 % de los ~46 kg del día vuelve a ser potable. | Planta | real | [NASA 2023](https://phys.org/news/2023-06-nasa-recovery-milestone-international-space.pdf) |
| Agua | **Ósmosis inversa** del agua de mar | Repone lo que se pierde (~4 kg, ~0,01 kWh) y el agua que sale con cada paso de la esclusa. | Casa de la esclusa | real | CS §16 (~3 kWh/m³) |
| Energía | **Microrreactor** en su caverna | Da la corriente de todo, ~5 MWe, con 60 m de roca encima. En las cavernas no se anda. | Roca | en desarrollo | CS §4 y §25; [Halden](https://en.wikipedia.org/wiki/Halden_Reactor) |
| Energía | **Pozos geotérmicos** bajo la esfera | La roca sube ~30 °C por km: ~62 °C en la base y ~107 °C con 1,5 km más de pozo. Basta para un ciclo orgánico de Rankine como el de Chena (74 °C). | Roca | real | [Gradiente](https://en.wikipedia.org/wiki/Geothermal_gradient), [Chena](https://en.wikipedia.org/wiki/Chena_Hot_Springs_Resort) |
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

**La regla de animales por persona** (`faunaS2Plan`, `allocate` de `fauna/domain/population.ts`, como el 1 y el 3): 12
residentes (`RESIDENTES_S2`) × K, la K del ajuste **«Animales por persona»** de todos los santuarios (3–6, **5** por
defecto; T75: antes, 3 fija) = **60 animales** por defecto, 70 / 22 / 8 % por nivel y por el peso de cada especie, dos de
cada una al menos.

**Al doble (D87, T75; [reglas.md](reglas.md) §6.3)**: la fauna, **×2 sobre su tamaño real con el tope de 20 m**, como el 1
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
- **Tallas**: ninguna especie llega al tope de 20 m: cada una al doble de su largo real (el tiburón duende, 70 veces la
  gamba), probado.

![El censo del santuario 2 con la fauna abisal](../screenshots/t80-s2-censo-abisal.jpg)
