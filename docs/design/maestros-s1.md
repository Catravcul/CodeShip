# Los maestros del santuario 1 (D81, T69) y el cerdo que nace en el globo (D80)

> Berón, 2026-12-11 08:10: «se supone que el cerdo reemplazaría al pulpo de modo que nacería en el globo de agua y se
> vería como pasa por sus fases prenatales; se supone que necesitamos los reemplazos a los insectomaestros en cada
> sanctuary, en el 1 la gallina es solo uno de ellos, podemos agregar un miembro de cada otra especie explotada, por
> ejemplo la vaca o el bisonte? Investiga los animales explotados para carne, piel y experimentos y se toma uno de cada
> para hacer de maestro de sanctuary1 con sus hechizos y capacidad para adquirir forma humana y cumplir con las tareas
> de sanctuary1, me parece que otros animales explotados son el conejo y la rata?»

![El embrión del cerdo en su bolsa en el globo de agua (día 72); la vaca en forma humana en el piso de los huertos; la vaca gigante en su prado de la isla (hoy, su tiempo libre; desde T77 duerme en su cama)](../screenshots/maestros-s1.png)

![T77, de noche (iPhone 13): en el 1, los maestros tumbados en las literas de un aposento libre de la Residencia; en el 2, la hydra y los demás maestros en la litera; en el 3, la hormiga y los insectos, a talla humana](../screenshots/maestros-camas.png)

## D80: el cerdo nace en el globo de agua

La bolsa amniótica cuelga en el centro del globo, donde colgaba el huevo del pulpo (`GLOBE.huevo`), con un brillo
tenue para que se vea en su agua oscura. Dentro crece el embrión por sus fases reales (las de `domain/cerdo.ts`: mórula,
blastocisto, el hilo de un metro, la placenta, la organogénesis, el feto, las pezuñas, las cerdas, a punto de nacer). La
línea del HUD, junto al globo: «Embrión de cerdo, día 72 de 114: …». Al nacer se rompe la bolsa y el lechón baja nadando
por la boquilla hasta el mar (cabeza abajo y luego nivelado) y nada a la isla, a su **robledal**, donde vive y duerme
en el nido (`s1-cerdo.ts`). La cinemática lo sigue. Mientras hay bolsa, la anaconda no mete la cabeza en el globo
(`tramoAnaconda(…, huevo)`, D28).

## D81: los maestros, uno de cada especie explotada

`sanctuary-one/data/maestros.ts` `MAESTROS_S1` (lo real con su fuente; ficción: gigantes, con inteligencia humana y forma
humana). El cerdo es la criatura emblema (nace en el globo) y no es maestro; la gallina sí. El bisonte no: casi no se
cría (se caza); la vaca lo representa.

| Maestro | Se le quita | Su piso | Su hechizo |
| --- | --- | --- | --- |
| la gallina | carne, huevos (≈ 75 000 millones de pollos al año) | hospital veterinario | Rastrear · Alarma |
| la vaca | carne, leche, cuero | campos del huerto | Cuidar · Amiga |
| la oveja | carne, lana, piel | taller textil | Rastrear · Caras |
| la cabra | carne, leche, piel | construcción | Impulso · Risco |
| el pato | carne, plumas (foie gras) | restaurante | Impulso · Remo |
| el pavo | carne | asambleas | Impulso · Carrera |
| el conejo | carne, piel y experimentos | carne cultivada | Impulso · Brinco |
| el visón | piel (el más criado por ella) | taller mecánico | Impulso · Buceo |
| el zorro ártico | piel | guardia | Rastrear · Oído |
| el ratón | experimentos (la mitad de los laboratorios) | informática | Cuidar · Empatía |
| la rata | experimentos | laboratorios | Cuidar · Risa |
| la cobaya | experimentos, carne (el cuy) | hospital | Cuidar · Vitamina |
| el beagle | experimentos (toxicología) | hospital veterinario | Rastrear · Sabueso |
| el macaco rhesus | experimentos (el primate de los laboratorios) | laboratorios | Cuidar · Acicalar |

Fuentes de las cifras: Our World in Data / FAOSTAT 2022 (carne), las estadísticas de la UE de 2022 (experimentos), Fur
farming y Humane World for Animals (pieles); cada una en su fila.

**Sus hechizos** (D53, el mínimo): opciones nuevas de Rastrear (4), Impulso (5) y Cuidar (5), cada una lo que su especie
hace de verdad llevado al extremo (`magia/data/hechizos.ts` `m1`). Se aprenden con el botón naranja junto al maestro
(«Aprender «Cuidar · Amiga» de la vaca»); ya sabido, «Escuchar a la vaca» cuenta lo que se le quita a su especie, su
vida y lo que enseña.

**Su jornada**: la de los integrantes (`domain/motion.ts` `WORKDAY`, `data/jornada.ts` `maestroPlaces`): desayuno y
comida en el restaurante, entrenamiento en el piso que le da su **jornada diaria aleatoria** (T112, D148: el gimnasio,
el funcional, el combate o las salas, otro cada día y mezclados con el personal, que también se reparte así por los
pisos de trabajo: `data/jornada.ts` `JORNADA_S1_ENTRENO`, `JORNADA_S1_TAREAS`, del módulo común `modules/jornada`;
[misiones-y-jornada.md](misiones-y-jornada.md) §5), tareas en su piso de trabajo, que dirige (fijo, nuestro), haciendo
sus retos, a la carrera y en alfombra como todos. **Duermen en su cama** (T77, D98, Berón 2026-12-11: «deberían usar las camas… al poder tomar forma
humana, son categorizados como humanos y deben aprovechar todas las instalaciones»): tumbados en su forma humana en una
plaza de abajo de la litera de un aposento libre de la Residencia (`data/jornada.ts` `camaLibre`: la 0 para quien no
tiene aposento, Sadhguru; de la 1 a la 14 los maestros; desde la 15 los cerdos). **Pasan su tiempo libre en su forma de
animal, gigantes** (×40, de 4 a 24 m: `giganteM`), en su prado de la isla de tierra (dos por lóbulo, menos la tundra:
`pradoDe`); al llegar toman su forma con el Cambio de forma y al irse vuelven a la humana
(`adapters/three/s1-maestros.ts` `MaestroAnimal`). Ninguno hace yoga fuera de un piso de yoga (sus entrenos son de
gimnasio, calistenia, combate y salas).

**Su forma humana** (`vestirAnimal`): la figura de los integrantes con su pelo o sus plumas por piel, la cabeza de su
especie (el cráneo de la librería de morfología, con su hocico, orejas, cuernos, pico o cresta) y su cola.

**Sus cuerpos** (`fauna/data/morfologia/explotados.ts`, medidas en metros pasadas a largos) y sus cinco conductas
(`conductas-explotados.ts`), en la galería (`?morfologia=vaca`). El zorro ártico es el de la tundra.

## Pruebas

`data/maestros.test.ts` (una por especie, carne/piel/experimentos, cuerpo y conductas, hechizo, jornada, prados en
tierra sin pisarse), `especies-en-escena.test.ts`, `hechizos.test.ts` (las opciones nuevas), `anaconda.test.ts`.

## Para después

- La cabeza humana es el cráneo de la especie tal cual (sin gestos de cara ni boca que hable).
- Las orejas del beagle salen hacia arriba (la librería no tiene orejas caídas).
- En su forma de animal no pasean por la isla: pastan o descansan en su prado.
