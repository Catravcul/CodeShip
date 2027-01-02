# Edificios de guerra (SAB-001…006, BIO-001 y su mini, los del Polo, los del abismo y los del oasis): revisión contra las láminas RTS

Bucle de Berón (2026-12-27: «bucles de revisión y arreglo con iteración ilimitada»): modelar, pintar el modelo con la luz
de la guerra desde el mismo lado que cada vista de la lámina, lista completa de diferencias, arreglar, repetir.

    pip install bpy pillow numpy
    python3 tools/blender/rts_edificios.py [sab-001 …] [--glb <carpeta>]      # hace los modelos
    npx vite --port 5199 &
    python3 tools/guerra/comparar.py <carpeta cast-love-rts> <carpeta de salida> [sab-001 …]

`comparar.py` deja `<id>/<vista>.jpg` (lámina a la izquierda, modelo a la derecha, una imagen por vista) y una hoja por
edificio. Las vistas de cada lámina (su celda, el giro y la altura de la cámara) están en su tabla `VISTAS`.

## Vueltas y lo que aún difiere

**A propósito**: los de la Sabana van sobre troncos más largos que en su lámina (`ELEVA`; [macrocosmos.md](../design/macrocosmos.md) §5.2b).
Para compararlos con ella, hazlos antes sin esa tabla.

Lo que no puede igualarse: las láminas son pintura con miles de hojas, corteza y brillo; el modelo va en color por vértice,
sin texturas ni transparencia, para dibujar muchos a la vez. Se igualan silueta, alturas, piezas y colores.

| Modelo | Vueltas | Aún difiere |
|---|---|---|
| `sab-001` | 4 | Los árboles de la lámina son más anchos y con hojas de la terraza hacia arriba; aquí el follaje va en un anillo bajo cada terraza. Los troncos son haces rectos, sin la corteza retorcida. |
| `sab-002` | 4 | Las copas son más lisas y oscuras que las de la lámina; el invernadero no deja ver sus plantas (no hay cristal transparente); en la vista cenital faltan parte de los techos verdes de las pasarelas. |
| `sab-003` | 3 | El tronco central es un cono con raíces, no los haces abiertos de la lámina; las cúpulas pequeñas salen beis en vez de cristal gris con luz dentro; los abanicos solares no llevan la rejilla de celdas. |
| `sab-004` | 3 | Las copas no tienen los gajos del borde tan marcados; las cúpulas no llevan el reflejo blanco en forma de llama. |
| `sab-005` | 3 | El árbol de agua es más tieso y con menos ramitas; las barandas no llevan todos sus faroles; faltan las flores del estanque. |
| `sab-006` | 3 | Las raíces son más rectas; el árbol de agua no se abre en lámina bajo la manzana; las cúpulas llevan algo de verde en el cristal en vez de plantas dentro. |
| `bio-001` | 5 | Las hojas son rombos grandes (unas 150) y no los cientos de hojas lobuladas; el tronco no tiene placas de corteza; los ríos de los frutos son hilos opacos. Altura 150 m, copa 135 m y raíces 125 m, las del dosier (provisionales). |
| `bio-001-mini` | 2 | Solo tiene de referencia el árbol de agua de la lámina de SAB-005: menos ramitas y sin halo. |

## Polo: los edificios del santuario de hielo (láminas de Berón del 2026-12-27)

Seis plantillas ortográficas (alzados y cenital), en `/mnt/project-files/laminas-polo-rts/`: `comparar.py` las lee de esa
carpeta. Las funciones están en `tools/blender/rts_polo.py`, medidas en los píxeles del alzado frontal de cada lámina.

| Modelo | Vueltas | Aún difiere |
|---|---|---|
| `polo-rts-maestro` | 4 | Las cúpulas de las terrazas son más pálidas; en el perfil, las alas de la copa se ven más finas. El árbol de luz del cenital es de bulto, así que desde arriba se ve su copa y no su dibujo. |
| `polo-rts-residencias` | 4 | Desde arriba asoman menos cúpulas bajo la copa; las cuatro hojas de pie del alzado y las cuatro tumbadas del cenital están a la vez. |
| `polo-rts-entrenamiento` | 8 | Las alas de los lados van unas detrás y otras delante, así que de perfil no se ven tan alineadas. |
| `polo-rts-ciencias` | 9 | Las terrazas de un lado van hacia atrás y las del otro hacia delante, para que el agua se vea de perfil. |
| `polo-rts-cultivo` | 8 | Las enredaderas son menos tupidas (peso). |
| `polo-rts-convivencia` | 9 | Las casas de cristal del foro van a los lados, no en el centro, para dejar a la vista el escenario del alzado frontal. |

- **Las láminas se contradicen** en parte: donde el alzado frontal enseña agua libre, los perfiles y el cenital ponen un ala
  delante. Manda el frontal, que es lo que se ve en la guerra: el ala de arriba lleva el agua pintada en su cristal y la de
  la altura del anillo no está.
- **Puesta al día del 2026-12-30** (base común de `earth/ice`, las láminas no cambiaron): estandartes de la corona casi hasta la
  base en los seis, un escudo de función gigante en el suelo de la base, delante y detrás (`Polo.emblema`), un mini propio por
  edificio y cada uno flotando en su poza de mar (`enMar`, `pozaHielo`). Las plantas asimétricas (maestro en tríada, «Escudo florecido»)
  son propuestas sin aprobar y no se usan.
- **Las láminas mandan también con el tronco de Ø 34 m** (Berón, 2026-12-30: «Las laminas deben coincidir, la idea es que se agrandaba
  el edificio completo en escala»): los 34 m de `earth/ice` se alcanzan agrandando el edificio entero, no ensanchando el tronco. Los
  modelos de guerra son los de su lámina v01, sin cambiar proporciones, y su tamaño en la guerra es el de todos los santuarios; los del
  Terreno Polar los escala `polar_abierto.py` (hecho: `AGUA_LAMINA`, [terreno-polar.md](../design/terreno-polar.md); de `rts_polo.py`
  salieron `TRONCO`, `MURO`, `crece` y `mas`, que ya no usa nadie). La PR 533, que ensanchó el tronco y el exterior, quedó deshecha,
  y el Centro de Entrenamiento ya no va estirado un 22 % en alto (`ELEVA`): en la guerra es más bajo que los demás, como en su lámina.
- **Estandartes** («Banderas de identidad RTS»): su tela, y el campo de los escudos, es una malla aparte (`<id>-tela`), que la guerra
  tiñe del color del bando. Son cuatro, girados 38°, para que se vean de frente y de lado. La lámina de entrenamiento no trae: van en
  mástiles en las puntas de sus alas, con un signo nuestro (alguien que levanta una barra).
- **Minis de los edificios**: en los tres santuarios que los llevan modelados van en su malla (`<id>-mini`), con su sitio, para que
  en otro mapa los cambien los suyos ([macrocosmos.md](../design/macrocosmos.md) §7.10). En Blender, `with m.adorno(pie, alto, ancho):`
  (`rts_piezas.py`). La tela de `sab-001`, `sab-002` y `sab-005` también va aparte, desde el mismo día.
- **Cristal**: va en otra malla (`<id>-vidrio`), transparente de verdad en la guerra (`materialVidrio`, `guerra-modelos.ts`), con las
  plantas y las salas encendidas detrás.
- **El cenital cuenta tanto como el alzado**: la guerra se mira desde arriba. En las residencias, el estanque con la beluga del
  cenital es el techo de la sala encendida que enseña el alzado.
- **Mini Comandante Solar** («energía principal» en las láminas): el krill de la burbuja del centro de entrenamiento sigue modelado; el
  mini propio de cada edificio, sobre su corona ([comandante-solar.md](../design/comandante-solar.md) «En la guerra»).
- **El colosal** (`polo-rts-comandante`, 4 vueltas, `rts_polo_solar.py`): el cenital del estudio trae tres lirios y el alzado dos; van cuatro. Sus
  capullos brillan menos que en el dibujo, porque la guerra no tiene luz propia en los modelos.
- **Las cinco torres** son más altas que anchas y no se achatan: `TALLA_MODELO` en `guerra-vista.ts`.

- **Peso** (medido el 2026-12-27, iPhone 13 emulado, un bando con sus siete edificios a la vista): 587 000 triángulos y 116 llamadas
  de dibujo por fotograma, frente a 472 000 y 102 en la misma escena de la Sabana. El 2026-12-30, con nueve edificios y el colosal nuevo: 714 000 y 135.

El taller del Polo no tiene lámina: sigue siendo `polo-produccion`, el de su escenario simplificado.

## Abismo: el colosal y los edificios del fondo marino (carpeta `cast-love/water/abism` de Berón, 2026-12-27)

Las funciones están en `tools/blender/rts_abismo.py` y, las de las láminas que llegaron después, en `rts_abismo_ciudad.py`. Para comparar:
`python3 tools/guerra/comparar.py <carpeta abism> <salida> [<id> …]`.

| Modelo | De dónde sale | Aún difiere de su lámina |
|---|---|---|
| `abismo-comandante` | Sus tres láminas (cuerpo v02, esfera y tejido, raíces y núcleo) | La cúpula es más alta y las raíces mucho más cortas; el cuerpo es simétrico por delante y por detrás (de perfil, la lámina lo inclina); de lejos, la red de la esfera tapa algo la corona. |
| `abismo-maestro` | Lámina v02 | Más alto y estrecho (medidas comunes); **sin apoyos en la roca**: el dossier los da por fallo, y ahora son zarcillos que acaban libres. El escudo y las telas son nuestros: la lámina no los trae. |
| `abismo-cultivo` | Lámina v02 | Las trece salas van apiladas en tres alturas en vez de en dos anillos anchos; las telas toman el color del bando, no el lila. |
| `abismo-residencias` | Lámina v02 | Más alta y estrecha: las cuatro casas de cada lado van una sobre otra. Detrás, seis más que la lámina solo insinúa. |
| `abismo-ciencias` | Lámina v02 | Los laboratorios van en tres anillos en vez de extenderse a los lados; el manto de coral es más ralo. |
| `abismo-convivencia` | Lámina v02 | La cinta de burbujas sube por detrás y baja, para ocupar menos suelo; las de detrás miran al ojo de agua, y así a la cámara. |
| `abismo-taller` | Lámina v01 (Taller de Biofabricación) | Más ancho (la lámina es tres veces más alta que ancha), con siete pisos y el vientre de la raya tejedora. |
| `abismo-ingenieria` | Lámina v01 (Centro de Ingeniería) | Las tres costillas acaban libres en el agua. **Sin uso todavía**: la guerra no tiene un edificio de ingeniería (SAB-013). |
| `abismo-entrenamiento` | **Propuesta nuestra**: no hay dossier | Ring en su burbuja entre garras, anillo de corriente para nadar y sala de fuerza. |
| `abismo-mini` | El mini-Fuego de la lámina de Cultivo | Pólipo flotante, con llamas y vena propias; está en los puntos clave de la tierra del fondo. |

- **Entre plantillas que no concuerdan vale la más nueva**: la lámina del Comandante del Fuego Abisal (v02) sobre el boceto del
  Comandante Abisal (v01), y los dossiers (sin tocar el lecho) sobre los apoyos de la lámina del Maestro.
- **Flotan dentro del propio modelo**: y = 0 es el suelo, y debajo del edificio solo hay agua y burbujas. Solo el colosal lo toca.
- **Proporción** (alto entre ancho): de 1 a 1,4 los edificios, y de 0,9 a 1,3 el Maestro y el colosal; `abismo-modelos.test.ts` la mide.
- La lámina de Entrenamiento falta: cuando llegue, se rehace su función y se añade su fila a `VISTAS`.
- Cada sala abierta es una `camara` con sus muebles (`MUEBLES`); los emblemas de las láminas son `blason`.

## Oasis: los colosales, los minis y los edificios del santuario subterráneo (láminas de Berón del 2026-12-28)

Las funciones están en `tools/blender/rts_oasis.py` (piezas en `rts_oasis_piezas.py`). Para comparar:
`python3 tools/guerra/comparar.py <carpeta de las láminas> <salida> [<id> …]`.

| Modelo | De dónde sale | Aún difiere de su lámina |
|---|---|---|
| `oasis-comandante` | Lámina del Comandante del Agua | Menos hojas y más grandes; la red de huecos del tronco va en ramas sueltas, no calada. |
| `oasis-comandante-fuego` | Lámina del Comandante del Fuego | Las casas de las raíces son seis, iguales entre sí; las llamas son facetas, sin brillo propio. |
| `oasis-mini-agua`, `oasis-mini-fuego` | El mini de cada una de esas dos láminas | Más simples: se dibujan muchas veces. |
| `oasis-minis`, `-2`, `-3` | **Propuesta nuestra**, de las parejas que se ven en los edificios | Un árbol de agua y uno de fuego enlazados; la hélice y el átomo; la medusa y el loto. Son lo que llevan los puntos de construcción. |
| `oasis-maestro` | Lámina del brote (salón y biblioteca) | **Lectura nuestra**, sin confirmar por Berón. |
| `oasis-entrenamiento` | Lámina del fuego y el agua (plataforma redonda) | **Lectura nuestra**, sin confirmar por Berón. |
| `oasis-residencias` | Lámina de la Residencia | Las casas van apiladas a los dos lados en vez de extenderse. |
| `oasis-ciencias` | Lámina de Ciencias | Faltan salas menores de los lados. |
| `oasis-convivencia` | Lámina de Convivencia | Más alta y estrecha; el foro, con menos gradas. |
| `oasis-alimentacion`, `oasis-cultivo` | Sus láminas | Menos terrazas, y las plantas, en matas. |

- **Los dos colosales no se construyen**: están ya en el mapa. No llevan tela ni roca.
- **Se agarran a paredes y techos** (Berón). La roca va en su propia malla, `<id>-roca`, para dibujarla solo en su tierra: en la
  superficie los edificios flotan y en el mar van en burbuja, sin ella. Dentro del modelo nada toca y = 0, salvo el agua que cae y su charca.
- **Si las lecturas de Maestro y Entrenamiento son al revés**, se cambian en una línea: `MAESTRO, ENTRENAMIENTO` en `rts_oasis.py`
  (y sus dos filas de `VISTAS`).
- `oasis-modelos.test.ts` mide su proporción, su peso y que la roca vaya aparte y detrás.

## Nubes: las islas con su mini de gas, el colosal y los minis (carpeta `cast-love/air/clouds` de Berón, 2027-01-01)

Las funciones están en `tools/blender/rts_nubes.py`: una isla por edificio (`ISLAS`), con su mini de gas debajo (`manta_de_gas`; también quedan `burbujas` y `manta`). Para rehacer uno de la guerra,
`python3 tools/blender/rts_edificios.py nubes-<id>`; los finos del mundo abierto (`public/modelos/nubes/`), `python3 tools/blender/rts_nubes.py [<id> …]`.
Para comparar: `python3 tools/guerra/comparar.py <carpeta de clouds> <salida> nubes-<id> …`.

| Modelo | De dónde sale | Aún difiere de su lámina |
|---|---|---|
| Los ocho edificios | `Edificios/0N-…/Propuesta-…-Nubes` | Menos plantas y más grandes; los interiores, sin muebles pequeños. |
| `nubes-maestro` | «Edificio maestro — Matriz fundacional» | El edificio va más alto que en la lámina, para verse como los demás; el signo de la bandera, simplificado. El lago no está en la lámina: lo piden sus documentos. |
| `nubes-dragon` | «Santuario de las nubes», «Comandantes y recursos» | El gas es opaco, con el color de la luz en la piel; sin las islas de alrededor. |
| `nubes-residencias` | Lámina de Berón de 2027-01-01 17:24 | Las torres, más esbeltas y cerradas; la piscina, a la izquierda como en la vista de frente (la cenital la pone delante); la isla, menos honda que en la cenital. |
| `nubes-mini-gas` | La manta con burbujas de la lámina de las Residencias | Su cola y la capa festoneada vienen de Terreno-Nubes_v01. |
| `nubes-mini` (antes) | La manta que va debajo del islote en la plantilla | Más simple: se dibuja muchas veces. |
| `nubes-comandante` (antes) | **Propuesta nuestra**: la misma manta, colosal, con un islote a la espalda | La plantilla no dibuja el colosal. |

- **Sin lámina**: ninguno.
- El mini de gas va en la malla del edificio, no en la de los minis: sostiene la isla en cualquier mapa. Lo que se cambia con el mapa es el mini de encima.

## Earth medio: las islas-árbol y el colosal de raíz (carpeta `Santuario-de-la-tierra` de Berón, 2027-01-02)

Las funciones están en `tools/blender/rts_tierra.py`: una isla por edificio (`ISLAS`), sobre seis árboles anchos (`ANCHOS`) o doce rectos (`RECTOS`),
con su elemental de raíz y roca (`mini_tierra`). Para rehacer uno de la guerra, `python3 tools/blender/rts_edificios.py tierra-<id>`; los finos del mundo
abierto (`public/modelos/tierra/`) y sus medidas (`src/modules/earth-medium/data/medidas.json`), `python3 tools/blender/rts_tierra.py [<id> …]`.

| Modelo | De dónde sale | Aún difiere de su lámina |
|---|---|---|
| Los diez edificios | `Propuesta-…-Earth_v01` (convivencia y hospital, v02) | Menos plantas y más grandes; los interiores, sin muebles. La bandera roja de Entrenamiento lleva el color del bando. |
| `tierra-maestro` | Propuesta del edificio maestro | Su terminal la hace el hilo de los turistas. |
| `tierra-convivencia`, `tierra-hospital` | Sus v02 | En la guerra, sobre árboles más altos (`ALTOS`), para que no se vean bajos junto a los demás. |
| `tierra-comandante` | «Comandantes y simbiosis» de la plantilla v03 | La roca del cuerpo casi no se ve entre la madera. |
| `tierra-mini` | Los dos pequeños de la misma lámina | Sin diferencias grandes. |

`medidas.test.ts` vigila que por debajo de cada isla quepan los gigantes: 25 m de alto y 20 entre troncos.

## Lo aprendido

Va a [lecciones.md](lecciones.md) «Modelos de guerra».
