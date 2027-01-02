# Earth medio en mundo abierto: el santuario de tierra de dificultad media

> Berón 2027-01-02: «Se ha agregado la carpeta para diseño de santuario earth nivel medio que va a reemplazar a amazonas,
> amazonas queda como mapa en guerras, earth-medium se crea en mundo abierto y en las guerras».

Un escenario del santuario 1: id `earth-medium`, carga `s1-earth-medium` (`src/escena-suelta.ts`, `src/earth-medium.ts`). Sale de su
carpeta `Santuario-de-la-tierra`: la cuenca de la formación de Hell Creek, al final del Cretácico, con once edificios alrededor.
Su versión de guerra, en [macrocosmos.md](macrocosmos.md) §7.6b, comparte la fauna, la flora y los modelos. La
[selva](selva-amazonica.md) ya no está en el menú del mundo abierto y queda como mapa de las guerras; una partida guardada en ella se abre igual.

## Qué hay

| Parte | Qué es | Código |
| --- | --- | --- |
| El terreno | 2,9 km de lado con el santuario en medio, y más allá la niebla; el valle baja de norte a sur | `modules/earth-medium/domain/terreno.ts`, `adapters/three/earth-medium-terreno.ts` |
| Cuatro hábitats | E01 bosque abierto al oeste, E02 llanura de helechos, E03 río y lagunas, E04 lomas de capas de colores al nordeste | `HABITATS_TIERRA` |
| El agua | el río con sus brazos y las lagunas: se nada y se bucea | `CAUCES`, `LAGUNAS` |
| Once islas | tierra gruesa a 45 m sobre árboles colosales, una por edificio y todas en el perímetro: por debajo pasan los animales | `NODOS_TIERRA`, `earth-medium-islas.ts` |
| El borde | un talud y una niebla densa; la tormenta es la de todos los santuarios | `earth-medium-cielo.ts`, `LIMITE_EARTH_MEDIUM` |
| Las plantas | las doce de Hell Creek menos la glicina, al doble de su alto real | `domain/plantado.ts` (`ES_TIERRA`), `earth-medium-flora.ts` |
| Los animales | los diez de Hell Creek, al doble, 195 en total: cinco por persona y más | `data/fauna.ts`, `src/earth-medium-fauna.ts` |
| Sus maestros | diez, uno por especie, con su lección y su hechizo | `modules/maestros/data/earth-medium.ts` |
| Su gente | los 33 humanos que tenemos, en corros y en las islas, con su jornada | `application/gente.ts`, `src/gente-escena.ts` |
| Su guardián | el tiranosaurio colosal, el mismo que en las guerras: 3,6 km, a zancadas por las colinas de fuera de la niebla | `domain/guardian.ts`, `adapters/three/tiranosaurio-colosal.ts` |
| El Comandante de la Tierra | el colosal de la lámina, de 173 m, de pie al norte del bosque; se anda entre sus raíces y se posa uno en él | `COMANDANTE_TIERRA`, `adapters/three/earth-medium-comandante.ts` |
| Sus dos jefes finales | el Wendigo y la Wendigo de la Tierra, ante el Comandante; provisionales | `puestoJefeTierra`, [jefes-finales.md](jefes-finales.md) |
| Sus interiores | 45 salas en los diez edificios, las de las láminas; se entra por la puerta de cada uno, con su gente dentro | `data/interiores.ts`, `src/nubes-interior.ts` |
| Las alfombras | una parada por isla, una en la plaza del centro y otra en la llanura donde se llega | `application/alfombras.ts` |

## Lo que se decidió aquí

- **Las medidas son nuestras**: las láminas no dan ninguna. Una isla mide 160 × 124 m, como las de las nubes, y deja 45 m libres
  debajo: pasa el mayor de sus animales al doble.
- **Once edificios, no doce**: la lámina del terreno dibuja doce nodos y el texto habla de once; se montaron los once con nombre.
  El Maestro y la Terminal son vecinos, como pide el texto.
- **Sin hierba**: en Hell Creek no había praderas de hierba; el suelo abierto es de helechos.
- **Las insignias** son las seis de la selva, porque este santuario ocupa su lugar y ninguna especie es insignia de dos
  santuarios (`heredaInsignias` en `ley-santuarios.ts`). Van en corro sobre el centro: junto a la cabeza de su guardián,
  que anda a kilómetros, no se verían.
- **El guardián es el tiranosaurio colosal**, y no el Comandante de la Tierra: en las guerras el Comandante es el núcleo del que
  nacen las unidades, y en el oasis y las nubes también hay un colosal además del guardián. Elección nuestra, a falta de la
  de Berón. Su ronda (radio 4,3 km) nunca entra: `domain/guardian.test.ts`.
- **Los edificios** son los diez modelos de las láminas (`tools/blender/rts_tierra.py` → `public/modelos/tierra/`, medidas en
  `data/medidas.json`), con su isla y sus troncos. Llegan uno tras otro; mientras tanto hay torres provisionales
  nuestras. La Terminal, sin lámina aún, se hace aquí (abajo). Dónde paran las alfombras y dónde se reúne la gente en cada isla (`SUELO_ISLA`) se
  leyó del modelo: `application/islas.test.ts` comprueba que es suelo llano y libre y que ningún vuelo toca un edificio.

## Los interiores

Las láminas de Berón pintan por dentro los diez edificios, y de ahí salen las salas (2027-01-02):

| Edificio | Sus salas |
| --- | --- |
| Maestro | El núcleo; Ciencia y biofabricación; Comunidad y cuidado |
| Residencias | La habitación; Plaza, tiendas y feria; Parque y piscina |
| Alimentación | Propagación; Cultivo vertical; Bioprocesos; Cosecha y biomasa |
| Energético | Conversión electromagnética; Control energético; Almacenamiento y reserva; Nodo resonante |
| Taller | Huerto técnico de material; Desmontaje y reciclaje; Biofabricación viva; Metales y cerámicas; Precisión, montaje y metrología |
| Hídrica | Entrada y muestreo; Tratamiento por corriente; Reservas separadas; Galería de control; Retorno y residuos de filtro |
| Entrenamiento | Fuerza y levantamiento; Cardio y acondicionamiento; Calistenia y agilidad; Dojo y arena; Yoga y movilidad; Vestuarios, recuperación y piscina |
| Ciencias | Biología y ecología; Química y materiales; Física e instrumentación; Datos, aula y seminario |
| Convivencia | Artes escénicas; Artes visuales y plásticas; El foro; Literatura y archivo; La arena |
| Hospital | Recepción y triaje; Cirugía; Recuperación; Maternidad e infancia; Atención animal y rehabilitación; Docencia clínica |

- **Cómo se entra**: igual que en las nubes ([nubes-abierto.md](nubes-abierto.md) «Los interiores»): un aro naranja ante la puerta
  (`PUERTA_TIERRA`, leída del modelo), y las salas toman el sitio del edificio en la isla, con su jardín. El Mapa lleva a cada
  sala («Interiores»). Mientras se está dentro, a esa isla no llega alfombra y
  los vehículos que paran en ella no se ven.
- **El plano es nuestro**: atrio redondo y una cúpula por sala, como en las nubes, con paredes cálidas, nervios de raíz, glicinas
  y estandartes verdes. Las láminas dan qué hay en cada sala, no cómo se une con las demás ni cuánto mide.
- **La gente**: hasta 16 personas dentro, primero las de ese edificio; cada una en lo que allí se hace, y de un sitio a otro por
  las puertas. Por la noche no hay nadie.
- **Dos piscinas** donde se nada: la del parque de las Residencias y la de los vestuarios de Entrenamiento.
- **La Terminal** no tiene interior: le falta la lámina.
- **Código**: `tools/blender/tierra_salas.py` (sobre `nubes_salas.py`) hace los modelos (`public/modelos/tierra/sala-*.glb.gz`, 0,8 a
  1,4 MB, se cargan al entrar) y `data/salas.json`. `data/interiores.test.ts` anda cada plano hasta todas las salas y puestos.

## La Terminal y sus vehículos

De los documentos de Berón (cast-love: `11-Terminal-de-vuelo` y la base común de las nubes): la Terminal es vecina del Maestro; el
transporte público es de las Residencias, la ambulancia del Hospital y el camión de bomberos de Gestión Hídrica, y todos los
vehículos vuelan, ruedan y nadan. Dejan abiertas la forma, las rutas y las cifras: **todo esto es nuestro y provisional**.

- **La Terminal** (`adapters/three/terminal-vuelo.ts`, la misma de los demás mundos: [turismo-abierto.md](turismo-abierto.md)): una pista con su H, una sala de llegadas por la que se entra, con
  mostradores y bancos, una torre de control y un sitio para cada vehículo.
- **El horario** (`application/transporte.ts`) se repite cada 5 minutos y medio, y todo sale de la hora: la nave baja, para 45 s y se va. El
  bus, la ambulancia y los bomberos la esperan en la Terminal. Después el bus va al Maestro, Alimentación, Convivencia y Residencias; la
  ambulancia, al Hospital y al Taller. Los bomberos llenan antes el depósito en la gran laguna, flotando.
- **Dónde se paran** (`APEADEROS`): suelo llano y a cielo abierto de cada isla, lejos de las alfombras, las plazas y las pozas.
- **Los turistas** bajan de la nave, pasan por la sala, suben al bus y se quedan en sus cuatro paradas hasta la ronda siguiente.
- **Son ligeros**: cuatro mallas en total, las formas de las guerras (`guerra-vehiculos.ts`). Parados, no se atraviesan.
- Vigilan: `application/transporte.test.ts` y `adapters/three/terminal-vuelo.test.ts` (nadie atraviesa un edificio, ni da saltos).

## Falta

En [pendientes.md](../pendientes.md) «EM»: la lámina de la Terminal y de sus vehículos, y la de los jefes finales.
