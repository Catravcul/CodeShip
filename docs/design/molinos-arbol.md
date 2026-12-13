# Los molinos-árbol y la hidráulica del santuario 3 (T90, T92; D115, D117)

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
- **Sus pisos** (en el reino), planos del 1: «Mecánica del molino» (`mecanica`), «Obra del molino» (`construccion`) y el
  «Garaje del submarino» (`garaje-submarino`: el submarino de obra sube las piezas por el tronco, ficción de Cold
  Sanctuary). Tres por molino.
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

Sitios (nuestro): molino 1 en (−150, 330), al oeste de la isla y junto a la nube del parque; molino 2 en (1450, −1450),
al sur. A 2,4 km: más de 7 rotores, la separación habitual de los parques marinos.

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
| El mismo rotor a 40 km con 30 m/s | 1,8 MW: por eso la hélice no está en el reino | cuenta |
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
- **Reserva**: los troncos de los dos molinos (72 millones de m³) a 1 869 m guardan ~330 GWh: unas 338 000 h de la
  demanda del 3, de sobra para cualquier calma.
- **Cómo se ve en la isla** (al suroeste, en el mar, en (900, −820)): la caída sale de la base de las nubes (1 200 m) y
  cae, con sus estrías y su espuma, en el **vaso de recogida** (Ø 68 m) en lo alto de su **torre**, que es otro tronco de
  edificio-árbol (el mismo código: agua, acrílico, armazón cada 8 m, base negra en el mar) de 209 m (1 883 m a 1:9). La
  **tubería forzada** (Ø 1,8 m, con sus macizos de anclaje cada 40 m) baja por su cara este hasta la **casa de máquinas**
  en su plataforma: tres paredes y tejado, abierta al sur, con las dos Pelton de eje vertical (rodete con 22 cucharas, 5
  toberas en su anillo, generador encima) y el canal de desagüe al mar. Se anda por el borde del vaso, la plataforma y el
  tejado.

## Lo que falta (nuestro, pendiente)

- Los molinos y la torre aún no están en el mapa ni en las áreas del 3 (no tienen letrero de área ni «Ir»).
- La pantalla del balance (Control de energía) no muestra todavía los MW de los molinos ni el agua guardada.
- En el reino no se ve girar ninguna hélice (está 30 km más abajo, bajo el mar de nubes): es lo real.
