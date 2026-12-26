# Los molinos-árbol y la hidráulica del santuario 3 (T90, T92, T106; D115, D117, D139)

> Berón, 2026-12-12 (plan [plan-2026-12-12.md](../plan-2026-12-12.md)): «los molinos pasan a ser edificios-árbol
> colosales… la hélice ocupa una cara y las otras caras quedan para los pisos… rotor de 310 m como mínimo… desde la isla
> se ven como columnas gigantes que suben hasta las nubes» (D115); «el agua cae desde el reino y en la isla una
> estructura la recoge (y mueve sus turbinas)» (D117).

Código: `aerial-sanctuary/data/molinos-arbol.ts` (datos, cuentas y el edificio con `buildTowers` del 1),
`data/hidraulica-s3.ts`, `domain/energy.ts` (`isaDensidad`, `potenciaRotorKW`, `vientoNominal`, `molinosPara`),
`domain/hidraulica.ts` (Pelton y almacén), dibujo `adapters/three/s3-molinos.ts`, en escena `src/s3-molinos.ts` (una
línea en `aerial-sanctuary.ts`). Pruebas: `domain/energia-altura.test.ts`, `domain/hidraulica.test.ts`,
`data/molinos-arbol.test.ts`, inventario §15.

![La isla: los dos molinos-árbol suben a las nubes, la caída de agua y su torre](../screenshots/s3t90-isla-molinos-caida.png)

## El edificio

- **El mismo edificio-árbol del 1, sin copias**: cada molino es un `TowerSpec` que construye `buildTowers` del
  santuario 1 (tronco de agua con su acrílico y su corriente, armazón de madera con su rejilla, puertas, tornapuntas,
  ramas a las puntas de frutales, base negra sobre el mar). Lo único nuevo del 1 es `TowerSpec.freeSide`: un lado sin
  pisos ni ramas, la **cara de la hélice** (la oeste, de donde sopla el chorro). Los pisos van en molinete por las otras
  tres caras (2 en los niveles impares, 1 en los pares).
- **Sus pisos** (en el reino): «Mecánica del molino» (`taller-molino`, 2026-12-16: el taller de la góndola, que entera no
  cabe: la multiplicadora del tren semidirecto bajo un puente grúa de 20 t, el buje de 7,9 m, el rodamiento principal, un
  rodamiento de pala de 5,2 m y los motorreductores; medidas del IEA 15 MW de referencia), «Obra del molino»
  (`obra-molino`: la grúa y la minicargadora, las placas de acrílico del tronco, la plataforma de acceso a las palas y el
  carro de fibra y resina para repararlas) y el «Garaje del submarino» (`garaje-submarino`: el submarino de obra sube las
  piezas por el tronco, ficción de Cold Sanctuary). Tres por molino; planos en `sanctuary-one/data/floors/energia.ts`,
  modelos en `models/energia.ts`.
- **La sección del mecanismo** (en la isla, donde está la hélice): la góndola sale de la cara oeste (32 × 14 × 14 m,
  abierta por el norte para ver el tren), con el **tren semi-directo del Dongfang** (real: eje, multiplicadora y generador
  en una unidad; dibujados rodamiento, eje, multiplicadora y generador de imanes permanentes, el orden nuestro); dos
  puntales de acero al tronco; un rellano de madera alrededor del tronco bajo la góndola; el buje y **tres palas de
  153 m** (blancas, punta roja de balizamiento), girando a ~5,5 rpm (punta a 90 m/s, nuestro).
- **Etiquetas**: la máquina, real (Dongfang 26 MW); el edificio-árbol que la sostiene 40 km, ficción (la magia de Cold
  Sanctuary: ningún material aguanta una columna así).

## Las escalas (nuestro)

| Zona | Qué se ve | Cómo |
|---|---|---|
| Isla (alturas 1:9, como la montaña y la capa de nubes) | La base sobre el mar, la columna que sube y se pierde en la capa de nubes (hasta 1 603 m), y la hélice entera bajo la base de las nubes | 10 km a 1:9 serían 1 111 m y la hélice (a su tamaño real, 310 m) acabaría dentro de las nubes; el buje va a **1 020 m** (9,2 km a 1:9, aún en la franja de 8–10 km de mayor potencia) para verla entera. Rejilla de madera cada 16 m (vista de lejos) |
| Reino (1:1, a 40 km) | La parte alta con sus pisos, a la altura de las estructuras (340–407 m de la escena); debajo, la columna que baja y se funde con lo oscuro (5,2 km dibujados, sin andar) | Lo de debajo de 280 m no se construye (la base está 40 km más abajo); bajar nadando por el tronco hasta su fondo es salir del reino (la caída real) |

Sitios en la isla (nuestro; en el reino, ver D139): molino 1 en (−150, 330), al oeste de la isla y junto a la nube del parque; molino 2 en (1450, −1450),
al sur. A 2,4 km: más de 7 rotores, la separación habitual de los parques marinos.

## D139 (T106, 2026-12-14): todos los pisos del reino, en molinos-árbol con su hélice

> Berón, 2026-12-14 (plan [plan-2026-12-14.md](../plan-2026-12-14.md)): en el reino no vio molinos, solo edificios-árbol
> normales. Regla: **todos los pisos del reino van en edificios-árbol que son molinos** (cada uno con su hélice visible
> en su cara libre) **o en el lanzacohetes**, que también es un edificio-árbol con pisos. Ningún edificio-árbol «normal».

![El reino desde un piso del molino-1: el molino-árbol de los Campos con su hélice en la cara oeste](../screenshots/t106-reino-molinos-helices.png)

- **Siete molinos-árbol en el reino** (`pisos-nube.ts` `MOLINOS_REINO`, en un anillo de **1 000 m** alrededor de la
  cumbre, `RING_MOLINOS_M`, cada 26° desde el sur hacia el oeste): Ciencias (0°, con su cima y los castillos),
  Servicios (26°), Entrenamiento (52°, con el piso especial colgado de su cara sur), Campos (78°, con el Control de
  energía en su nivel 3), molino-1 (104°) y molino-2 (156°) con los tres pisos del molino (mecánica, obra, garaje del
  submarino), y Producción (130°). Cada uno es su edificio del santuario 1 tal cual (`TOWERS` con sus pisos, colocados
  por `buildTowers` en molinete) con `freeSide` = la cara oeste: sus 26 pisos (los 18 del 1, la cima de Ciencias, el
  especial y los 6 del molino) **no se pierde ninguno** (inventario §4b, §15). Sin esferas ni nubes bajo los pisos: el
  piso es el del árbol (la burbuja de cada piso queda como obstáculo de vuelo; el rellano, en su piso). Sin ramas en el
  reino (las puntas de frutales tocarían la hélice).
- **La hélice en cada uno** (`ESCALA_MOLINO.hubReino` = 433 m de la escena, `voladizo` 64 m): la góndola sale de la cara
  oeste sobre un brazo de acero (64 m: lo que separa la hélice de los pisos del lado 2, que sobresalen al oeste), con el
  mismo tren, buje y tres palas de 153 m del Dongfang. La hélice queda **fuera de la membrana** de 1 atm de cada piso (la
  magia solo envuelve los pisos; fuera está el aire real de 40 km). Entre dos molinos vecinos hay ~450 m (> 1,4 rotores:
  las palas no se tocan, `molinos-arbol.test.ts`); el más lejano, a ~1 000 m + 155 m de pala del centro, dentro de la
  ronda del dragón, que desde D152 (T116) rodea todas las hélices a su altura ([dragon.md](dragon.md)).
- **El viento a 40 km (real, con fuentes)**: la estratosfera alta no tiene corriente en chorro; en el ecuador (la isla
  es de Galápagos) manda la **oscilación cuasi-bienal (QBO)**, que alterna este y oeste cada ~28 meses con ~10–20 m/s a
  20–35 km ([Baldwin et al. 2001, *Rev. Geophys.* 39:179](https://www.gfdl.noaa.gov/bibliography/related_files/baldwin0101.pdf)),
  y encima la **oscilación semianual (SAO)**, con ~30 m/s a 40–50 km
  ([Kawatani et al. 2020, *ACP* 20:9115](https://acp.copernicus.org/articles/20/9115/2020/)). En invierno, en latitudes
  altas, el **vórtice polar** llega a ~60 m/s ([Waugh, Sobel y Polvani 2017, *BAMS* 98:37](https://doi.org/10.1175/BAMS-D-15-00212.1)).

| Viento a 40 km (ρ = 0,0040 kg/m³, ISA) | Potencia del rotor de 310 m (½ρAv³Cp, Cp 0,45) | Etiqueta |
|---|---|---|
| QBO, 15 m/s | **0,23 MW** | real el viento; cuenta |
| SAO, 30 m/s (el de diseño en el reino) | **1,83 MW** (`POTENCIA_REINO_KW`) | real el viento; cuenta |
| Vórtice polar, 60 m/s | **14,7 MW** | real el viento (no pasa por el ecuador) |
| Para los 26 MW nominales | 72,6 m/s de viento, o un rotor de ~1,17 km con 30 m/s | cuenta |

- **Decisión (nuestro)**: la misma máquina de 310 m (la mayor real; una de 1,2 km no existe y las palas no se fabrican),
  orientada a sotavento cuando el viento es del este (como el Hitachi HTW5.2, real), con la punta a 90 m/s (Mach ~0,28
  en el aire frío de 40 km). Los 7 molinos dan ~13 MW con el viento de la SAO: más que la demanda del 3 (~975 kW). La
  energía se cuenta como antes: **2 molinos de energía** (`N_MOLINOS_ENERGIA` = `molinosPara`, con su hélice a ~10 km en
  la isla, N + 1) y las **2 Pelton** de la hidráulica; los 7 del reino (`N_MOLINOS`) son los edificios de los pisos, y
  sus 7 troncos suman a la reserva de agua.
- **Ficción**: los 40 km de columna bajo cada molino (no hay material), la membrana de los pisos, que el viento de la
  SAO sople en el reino todo el año (en verdad cambia de sentido cada medio año).
- **Sitio para T107** (lo que manda el santuario 6): `SITIO_LIBRE_T107` en `pisos-nube.ts`, el anillo de 640 m de la
  corona de antes. Desde T107 (D140) tiene la torre de la Starship del lanzacohetes, y los dos pisos libres de la 39A
  son la sala de integración de cargas y el almacén ([recepcion-s6.md](recepcion-s6.md)).
- **En el Mapa**: cada molino tiene su área `molino:<id>` («Molino-árbol de …», con su hélice, su potencia y sus pisos,
  «Ir» a su primer piso); el lanzacohetes, la suya (`lanzacohetes`, con el Control de misión en su columna 1).

## D143, D144 (T109, 2026-12-14): ¿hay viento en el reino?, el dragón y las columnas desde el mar

> Berón, 2026-12-14: «Acabo de ver los molinos, están en la isla, ¿no es posible colocarlos en el reino de las nubes?
> ¿Quizás allí no habría suficiente viento? En ese caso el dragón tendría que ir en la isla pues su deber es proteger
> que ningún ave vaya hacia los molinos»; «todos los edificio-árbol deben ir desde el mar que es donde está su base».

![El reino: las columnas del lanzacohetes y de los molinos bajan hacia el mar de nubes; el casquete del Electron, sobre el tronco de su árbol](../screenshots/t109-reino-columnas-desde-el-mar.jpg)

**La respuesta corta para Berón**: sí, hay viento a 40 km, pero casi no da energía. Sobre el ecuador (Galápagos) sopla
la oscilación semianual cerca de la estratopausa, ~20–30 m/s, y debajo la cuasi-bienal, ~15 m/s del oeste y hasta
~30 del este (Kawatani et al. 2020; Baldwin et al. 2001, fuentes en la tabla de D139). Lo que falta es aire: a 40 km
pesa 0,004 kg/m³, 300 veces menos que en el mar y 100 veces menos que a 10 km. La potencia va con la densidad: el mismo
rotor de 310 m da **1,83 MW** con 30 m/s en el reino y **26 MW** (su generador) en la corriente en chorro a 10 km; para
sus 26 MW en el reino necesitaría 72,6 m/s o un rotor de 1,2 km, que no existe. Por eso **las hélices del reino se
quedan** (son las caras de los molinos-árbol, se ven y dan ~13 MW los siete, más que la demanda), y **la energía
contada viene de las hélices de la isla, a ~10 km**: las dos de energía (N + 1) con las dos Pelton.

**El dragón baja a la isla** (D143, nuestro; **deshecho por D152, T116**: el dragón vuelve al reino y ronda las hélices que se ven, [dragon.md](dragon.md)): a 40 km no hay aves (la más alta, un buitre de Rüppell a 11,3 km,
Laybourne 1974); en la isla sí, y las columnas de los molinos atraviesan todo su cielo: la fragata grande sube dentro de
los cúmulos hasta ~4 km (Weimerskirch et al. 2016, *Science* 353: 74). El dragón rodea por fuera las columnas de la isla
(las 7 de los molinos con sus hélices a ~9–10 km y las otras 6 del reino), a 600 m de la escena (5,4 km a 1:9), sobre
la franja de las aves y bajo las hélices: ninguna ave llega a una columna sin cruzar su ronda. Detalle: [dragon.md](dragon.md).

**Todo nace del mar** (D144): las 13 columnas del reino (los 7 molinos, las 2 del lanzacohetes, las 2 de la torre de la
Starship y los árboles de los 2 casquetes, `data/columnas-reino.ts`) tienen su base en el mar; en el reino cada una baja
desde el corte (280 m) fundiéndose con lo oscuro, sin fin visible; en la isla cada una sube del mar a las nubes, y la
torre de la Starship pasa al anillo de las estructuras (1 050 m, 290°) para que su base quede en el mar y no en la ladera
de la isla. Prueba: `columnas-reino.test.ts` (ningún suelo del reino sin su columna; en la isla, ninguna base sobre tierra).

## La energía (real, con su cuenta)

| Dato | Valor | Etiqueta / fuente |
|---|---|---|
| Rotor | Dongfang 26 MW: 310 m, palas de 153 m, 77 000 m², semi-directo | real ([offshoreWIND.biz, 2025-09-03](https://www.offshorewind.biz/2025/09/03/dongfang-installs-worlds-largest-single-capacity-offshore-wind-turbine-for-testing)) |
| Altura de la hélice | ~10 km, en la corriente en chorro | real: la mayor densidad de potencia está entre 8 y 10 km ([Archer y Caldeira 2009](https://www.mdpi.com/1996-1073/2/2/307)) |
| Densidad del aire | 0,4135 kg/m³ a 10 km (un tercio del nivel del mar); 0,0040 a 40 km | real (atmósfera estándar ISA, `isaDensidad`) |
| Viento de diseño | 30 m/s | real: el mínimo de una corriente en chorro (definición de la OMM) |
| Potencia | ½ ρ A v³ Cp, con Cp 0,45 (nuestro; Betz 0,593), **limitada por el generador a 26 MW**: con 30 m/s daría 193 MW | `potenciaRotorKW` |
| Viento nominal en el chorro | 15,5 m/s (al nivel del mar, 10,8) | cuenta |
| Con la mediana global de 10 km (2 282 W/m²) | 26 MW | real (Archer y Caldeira) |
| Con el 5 % más flojo (sobre Japón, 0,5 kW/m²) | 17 MW | real (Archer y Caldeira) |
| El mismo rotor a 40 km con 30 m/s | 1,8 MW: por eso la hélice de la energía está a ~10 km (la del reino, D139, da poco) | cuenta |
| **¿Más de 310 m?** | No: en el chorro llega a 26 MW con 15,5 m/s y el chorro sopla a ≥ 30; un rotor mayor no da más energía, solo la da con menos viento. Lo que limita es el generador | nuestro |
| Demanda del 3 | ~975 kW de media: los 20 pisos del 1 en el reino, con la cuenta de Cold Sanctuary (~800 kW + 175 kW de fachadas y huerto); la membrana de 1 atm es magia | licencia (Cold Sanctuary, `docs/areas/energia.md`) |
| **Cuántos** | `molinosPara`: los que cubren la demanda con la potencia mediana de uno (1) **+ 1 de reserva** (N + 1: mantenimiento y horas de calma) = **2** | nuestro |

Nota (nuestro): la isla es de Galápagos, en el ecuador, y el chorro pasa por latitudes medias (el subtropical, a ~30°);
el reino queda «donde pasa el chorro» como licencia. Aun con el viento flojo de la alta troposfera ecuatorial (~8 m/s)
un rotor daría ~3–4 MW, más que la demanda.

Sustituyen a los tres **E-33** del 3 (en la nube del parque ya no se ponen, `layout.ts`; el 2 conserva los suyos y
sus paradas por aves). El campo solar y las baterías siguen en la nube del parque.

## Hidráulica (T92, D117)

![El reino: los pisos de un molino-árbol, su tronco y su armazón](../screenshots/s3t90-reino-molino-pisos.png)

- **Qué es real**: un almacén por bombeo con **turbinas Pelton** con el salto de **Bieudron** (Grande Dixence, Suiza):
  1 883 m brutos y 1 869 m netos, el mayor salto en uso; 3 Pelton de 423 MW con 25 m³/s cada una (η ≈ 0,92) y 5 chorros
  de 191,5 m/s ([Wikipedia](https://en.wikipedia.org/wiki/Bieudron_Hydroelectric_Power_Station),
  [Grande Dixence](https://grande-dixence.ch/en/the-complex/production-plants/bieudron-102)). Aquí, **una Pelton de 26 MW
  por molino** (nuestro: el almacén puede sustituir a todo el viento): 2 × 1,58 m³/s = **3,15 m³/s**; sus chorros salen a
  √(2gH) = 191,5 m/s, como los de Bieudron.
- **Qué es ficción**: el origen del agua arriba, los **troncos de agua de los molinos** (40 km de columna; lo que sobra del
  viento la sube por ellos) y que caiga **desde las nubes como una columna**: una caída libre real de más de ~1 km se hace
  niebla (el Salto Ángel, 979 m). Con caída libre solo se aprovecha el salto del vaso: subir 1 m³ a 40 km cuesta 109 kWh
  y bajar por el vaso devuelve 4,6 (el 4 %); con una tubería cerrada de 40 km se recuperaría casi todo, pero ninguna
  aguanta 392 MPa.
- **Reserva**: los troncos de los siete molinos-árbol (D139; antes dos: 72 millones de m³) suman ~252 millones de m³;
  a 1 869 m guardan ~1 150 GWh: más de un millón de horas de la demanda del 3, de sobra para cualquier calma.
- **Cómo se ve en la isla** (al suroeste, en el mar, en (900, −820)): la caída sale de la base de las nubes (1 200 m) y
  cae, con sus estrías y su espuma, en el **vaso de recogida** (Ø 68 m) en lo alto de su **torre**, que es otro tronco de
  edificio-árbol (el mismo código: agua, acrílico, armazón cada 8 m, base negra en el mar) de 209 m (1 883 m a 1:9). La
  **tubería forzada** (Ø 1,8 m, con sus macizos de anclaje cada 40 m) baja por su cara este hasta la **casa de máquinas**
  en su plataforma: tres paredes y tejado, abierta al sur, con las dos Pelton de eje vertical (rodete con 22 cucharas, 5
  toberas en su anillo, generador encima) y el canal de desagüe al mar. Se anda por el borde del vaso, la plataforma y el
  tejado.

## Lo que falta (nuestro, pendiente)

- Los molinos del reino y el lanzacohetes ya están en el Mapa (D139); desde T108 también las 7 columnas de la isla (`isla-molino:<id>`, «Ir» vuela a su base en el mar) y la torre de la caída (`hidraulica:vaso`) con su casa de máquinas (`hidraulica:casa`).
- La pantalla del balance (Control de energía) no muestra todavía los MW de los molinos ni el agua guardada.
- En el reino ya se ven las 7 hélices (D139). **T121 (D158)**: los vuelos planeados rodean lo sólido del reino
  (`domain/vuelo-cajas.ts`: derecho si nada estorba; si no, salen a cielo abierto y, si hace falta, suben por encima de
  lo que hay entre los dos y bajan; las cajas son los sólidos, los pisos, los troncos y sus ramas y los discos de las
  hélices: `data/vuelo-reino.ts`); prueba: ningún vuelo entre dos sitios de vuelo del reino cruza un sólido ni un tronco
  (`data/vuelo-reino.test.ts`). En cada tronco del reino se entra por una puerta y se nada hasta el corte (los de los
  casquetes, por su puerta bajo la cubierta, `arbolesCasquetes`); bajar del corte es salir del reino (T118). Bajo sus
  pisos, cada columna lleva **ramas de frutales** cada 44 m, una cara tras otra como una hélice (`ramasBajo`,
  `ramasDelReino`: el tubo de 10,6 m, su columna y su punta de 20 m con frutales en maceta, como el santuario 1), que se
  nadan desde el tronco y se pisan; el acrílico del tronco se dibuja entero sobre su boca (nuestro).
