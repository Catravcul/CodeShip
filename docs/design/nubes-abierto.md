# Las nubes en mundo abierto: el santuario de aire nuevo

> Berón 2027-01-01: «En air/clouds me parece que ya tenemos primer diseño para edificios y terreno, revísalo y reemplaza al de
> aire en las guerras, también en el mundo abierto créalo, pero mantén la existencia de los anteriores».

Un escenario más del santuario 3: id `nubes`, carga `s3-nubes` (`src/escena-suelta.ts`). El [reino](nubes.md) y la isla siguen
como estaban. Todo lo de `cast-love/air/clouds` es propuesta; aquí, ficción salvo lo que se diga. Su versión de guerra la hace
otro hilo, con los mismos modelos.

## Qué hay

| Parte | Qué es | Código |
| --- | --- | --- |
| El territorio | 1,9 × 1,5 km de tierra continua que flota, con la roca colgando debajo | `modules/nubes-abierto/domain/terreno.ts`, `adapters/three/nubes-abierto-terreno.ts` |
| Cinco hábitats | H01 bosque de niebla, H02 pradera, H03 humedal y laguna, H04 farallones, H05 meseta en tres escalones | `HABITATS_NUBES`, `mezcla` |
| El agua | cinco ríos que nacen en la meseta, los farallones y el bosque; la laguna, donde se nada y se bucea; los saltos al vacío | `RIOS`, `LAGUNA` |
| Diez islas | una por edificio, B01–B10, donde las pone la «Planta · 10 edificios» de la lámina «Santuario de las nubes» (el Maestro al norte, la Gestión hídrica al sur, en el orden del reloj), con el edificio mirando al territorio | `NODOS`, `nubes-abierto-islas.ts` |
| El cielo | de día y desde dentro («no se muestra corte ni carcasa de nave»), con un mar de nubes 820 m por debajo | `nubes-abierto-cielo.ts` |
| Las plantas | las de la lámina «Santuario de las nubes» (2027-01-01): helechos arbóreos en el bosque con helechos bajos y brotes enrollados, colas de caballo y torres en el agua y la ciénaga, piñas y espigas violetas en la pradera, hojas de loto grandes; el árbol en flor queda en las islas. Las cuatro grandes son del Carbonífero, al doble de su tamaño real (ver «Su fauna y su flora») | `domain/plantado.ts`, `nubes-abierto-flora.ts` |

Las medidas son nuestras: los documentos no dan ninguna. Las islas miden 160 × 124 m y los edificios entre 103 y 116 m.

## Los edificios

Los diez tienen lámina y modelo (`tools/blender/rts_nubes.py` → `public/modelos/nubes/`, medidas en
`modules/nubes-modelos/data/medidas.json`, de donde sale el tamaño de cada isla). El **Edificio Maestro** y las **Residencias**
llegaron los últimos, con las láminas que Berón trajo el 2027-01-01.

Berón 2027-01-01, de las Residencias: «reúnen a residentes y turistas por igual, tienen las habitaciones y una plaza para fiestas,
juegos, tiendas, parque, piscina, ferias y demás, por ello no solo incrementan la posibilidad de tener personas sino también la
de recibir turistas».

## El comandante

La lámina «Santuario de las nubes» (Berón 2027-01-01: «veo como un dragón que contiene también elementos de los mini») dibuja al
colosal: un dragón de gas translúcido, con velos largos y las burbujas de luz de sus minis dentro del cuerpo, volando entre y
sobre las islas.

- **El colosal**: el dragón, de 1,4 km, es el guardián de las nubes y da vueltas sobre el anillo de las diez islas a 14 m/s (`DRAGON_NUBES`,
  `domain/dragon.ts`). Su cuerpo se dobla siguiendo el camino y ondea, más hacia la cola. Tamaño, altura y paso son *nuestros*.
- **Los diez minis de Gas**: bajo cada isla, la manta con burbujas dentro de la lámina de las Residencias, con el lomo 24 m por
  debajo de su suelo (`MANTA_BAJO`). Las láminas no coinciden (C14 en [contradicciones.md](../canon/contradicciones.md)).
- **El mini de la isla colosal** (Berón 2027-01-01: «un mini comandante de aire debe estar también bajo la isla colosal»): la misma
  manta, 3,2 veces mayor (594 m), bajo lo más hondo de su roca (`MANTA_COLOSAL`). El tamaño es nuestro.
- **Los minis de Agua**: uno en el lago de cada isla.

Todos son de gas o de agua: se pueden atravesar.

**Todo el mapa es una isla voladora colosal** (Berón 2027-01-01: «en realidad todo ese mapa es de una isla voladora colosal, se
dice en casos de emergencia el colosal de gas podría sostener toda la isla en los aires»). La lleva su propio mini; los otros diez sostienen las
islas de los edificios. La emergencia es canon y aún no se ve en el juego.

## Las islas, por encima

Berón 2027-01-01: «las islas con edificios deben mostrarse sobre la altura de la isla colosal». Su suelo está entre 236 y 281 m,
y hasta lo más bajo de su manta queda por encima de la cima más alta del territorio (169 m); lo vigila `terreno.test.ts`.

## Su gente

Berón 2027-01-01: «de momento en el mundo abierto no tenemos definido personajes concretos para ningún santuario, de modo que se
colocan a los humanos que tenemos en todos los santuarios existentes o que se creen, es regla». Son los 33 de `STAFF`, con su modelo y
la misma jornada de los demás santuarios (`src/gente-propia.ts`, común a los mundos abiertos). Dónde está cada grupo a cada parte
del día es nuestro: `modules/nubes-abierto/data/gente.ts`. Trabajan en las diez islas y en los hábitats, entrenan en el
Centro de entrenamiento, comen en el de alimentación y descansan en la plaza de las Residencias; siempre hay alguien en la pradera de la
llegada, que es un claro de hierba corta. Entre islas van en alfombra. Aquí siempre es de día: la jornada va de las 7 a las 22 y vuelve a
empezar. Salen en el Mapa, en «Personajes».

## Las insignias y los jefes finales

Las seis insignias del reino vuelan delante de la cabeza del dragón de gas (`CORTEJO_NUBES`), y sus dos jefes finales están en la pradera
(`JEFES_NUBES`). Los sitios son nuestros.

## Sus maestros

Uno por cada especie de su fauna (`maestros/data/nubes.ts`), al lado del grupo de los suyos más cercano a la llegada. De 6 a 19 h, en
su forma humana, dan una lección con lo que su especie hacía de verdad; al superarla, enseñan su hechizo. De noche vuelven a la de
animal. Lo que no se sabe por sus fósiles sale de sus parientes de hoy, y la fuente lo dice.

| Maestro | Hechizo |
|---|---|
| La libélula gigante | Impulso: Vuelo en línea |
| El insecto de seis alas | Cuidar: Sorbo de savia |
| El milpiés gigante | Cuidar: Muda a salvo |
| El milpiés de espinas | Cuidar: Guardia del nido |
| El acorazado de las ciénagas | Rastrear: Rastrillo del barro |
| El escorpión gigante | Rastrear: Ojos de día |

## Su fauna y su flora

Berón 2027-01-01: «su fauna son esos insectos prehistóricos con tamaño duplicado, que es la regla para la fauna porque en estos
santuarios la fauna está fortalecida de primeras, y lo mismo para la flora». Las medidas reales, con su fuente, son las de la guerra
(`aerial-sanctuary/data/prehistorico.ts`, `FUERA_PREHISTORICO` = 2); los sitios y el trato, `modules/nubes-abierto/data/fauna.ts`.

| Animal | Dónde |
|---|---|
| Libélula gigante (*Meganeura*) | cuatro grupos, sobre la laguna y los ríos |
| Insecto de seis alas (*Mazothairos*) | la pradera, desde la llegada, y la meseta |
| Milpiés gigante (*Arthropleura*) | el bosque de niebla y la llegada |
| Milpiés de espinas (*Myriacantherpestes*) | el bosque y la meseta |
| Acorazado de las ciénagas (*Hibbertopterus*) | el barro de la orilla |
| Escorpión gigante (*Pulmonoscorpius*) | los farallones; el único que se defiende, y avisa antes |

| Planta | Real | Aquí, adulta |
|---|---|---|
| Helecho arbóreo (*Psaronius*) | 10 m | 20 m; los más viejos, hasta 38 (*licencia*) |
| Licopodio (*Lepidodendron*), la copa en horquillas | 40 m | 80 m |
| *Sigillaria*, los pilares de la ciénaga | 25 m | 50 m |
| *Calamites*, la cola de caballo gigante, con sus ramas en anillos | 20 m | 40 m |

Están en la ventana Fauna, donde se puede ir a cada uno o seguirlo (a los que vuelan, volando a su lado); el que se va a ver así no
huye ni avisa hasta que ella se mueve. Los niveles de las unidades neutras son de las guerras: aquí no
hay niveles. Son 175 animales, 5 por persona (reglas.md §6.2).

## Caminarlo

- Entre isla e isla se va volando. A pie, el borde no deja caer; quien se queda sin nada debajo, vuela; y no se aterriza donde no
  hay suelo.
- El territorio se pisa sobre los mismos triángulos que se dibujan (`Malla`).
- Los edificios se pisan tal como son: `domain/solidos.ts` guarda su modelo en columnas de 1 m y de ahí salen pisos, paredes y
  techos. Las hojas y las flores se atraviesan (`esHoja`). Se calcula al acercarse a cada isla (unos 0,3 s en la prueba).
- El borde: la tormenta eléctrica, la misma catástrofe que cierra el reino (`LIMITE_NUBES`): calma hasta 1 650 m y 1 100 de alto.

## Rendimiento

Algo más de un millón de triángulos en toda la escena al llegar y cerca de 1,4 en medio del bosque. Cada planta pasa a su forma
ligera con un fundido a 160 m (lo bajo, antes; desde 450 no se dibuja), y la gente y los ajustes que lo alivian están en
[rendimiento-mundo.md](rendimiento-mundo.md). Las islas, a partir de 420 m, se ven en una versión que se hace al cargarlas (`domain/ligero.ts`), con menos de la mitad
de triángulos. Cada animal son entre 76 y 224 piezas: a más de 8 m y tres veces su largo se dibuja como una sola (`fauna-propia.ts`, que
también usa el oasis). Los modelos llegan uno tras otro, 12 MB en total, y la escena se abre sin esperarlos.

## Diferencias entre la lámina y los documentos

La meseta (H05): la lámina la pone al norte; el dossier, al sur y al este. Se siguió la lámina.

## Los interiores

Los diez edificios se recorren por dentro (Berón 2027-01-01: «completa el santuario»): 34 salas, sacadas de las láminas y de
`03_plantillas-interiores-y-componentes.md` de air/clouds.

- **La puerta**: un aro naranja ante cada edificio (`PUERTA_ISLA`); con «Entrar», sus salas toman el sitio del edificio en la
  isla, con un jardín alrededor. No es una escena aparte: por los cristales se ven el cielo, las otras islas y el dragón de
  verdad. «Salir» está en la entrada del atrio; también se sale volando por encima del jardín o más allá de la isla. El Mapa
  lleva a cada sala («Interiores»).
- **El plano** (nuestro): un atrio redondo con su ascensor de luz y, alrededor, una cúpula por sala. Cada puerta lleva su nombre.
- **Las salas**: Alimentación (policultivo, hongos y algas, carne cultivada, cosecha), Huerto solar (conversión, generación,
  mantenimiento, paneles), Taller (metalurgia, cerámica, precisión, biofabricación), Hídrica (captación, tratamiento,
  biofiltración, reservas), Entrenamiento (dojo; fuerza, yoga y piscina), Ciencias (aire, química, biología, aula),
  Convivencia (arena, habitaciones, estudio, foro), Hospital (diagnóstico, maternidad, aula clínica, medicina animal),
  Residencias (habitación, galería de lectura) y Maestro (salón fundacional, coordinación). Las dos del Maestro y los tamaños
  son nuestros: su lámina no define salas, solo que conserva las diez funciones. Del hospital faltan quirófanos y morgue, que tampoco están en la lámina.
- **La gente**: mientras ella está dentro, quienes están en ese edificio aparecen en sus salas, cada uno en lo que allí se hace; al cambiar la hora van por las puertas y el atrio (`caminoSalas`), no en alfombra. De cerca, las diez personas más próximas se dibujan enteras.
- **Dos piscinas** donde se nada: la de Entrenamiento y el estanque de las habitaciones de Convivencia.
- **Código**: `tools/blender/nubes_salas.py` hace los modelos (`sala-<edificio>.glb.gz`, 0,5–1 MB, se cargan al entrar) y
  `nubes-modelos/data/salas.json`; `nubes-abierto/domain/interiores.ts`, `src/nubes-interior.ts`, `IslaVista.abre`/`cierra`.
  Su prueba anda cada plano desde la entrada hasta todas las salas y puestos.

## Las alfombras

Una estación en cada isla, ante su edificio, y otra en la pradera donde se llega (`PARADA_ISLA`, `PARADA_PRADERA`). Son las de
los demás santuarios ([reglas §2.8](reglas.md)): en su rellano, «Volar» abre la ventana con las otras diez, y cada una guarda su «viaje o
teletransporte». La alfombra vuela sola, en un arco que sale por el borde de la isla: de 48 m/s de crucero (nuestro), ninguna
pasa de 75 s. Ningún vuelo toca un edificio, el terreno ni un árbol, y de cada estación se llega andando a la puerta: lo
prueba `domain/alfombras.test.ts` con los modelos. El Mapa lleva a cada estación («Alfombras»). Escena: `src/nubes-alfombras.ts`.

## Falta

Nada de lo pedido para el santuario; los jefes finales esperan su lámina ([pendientes.md](../pendientes.md) LS1).
