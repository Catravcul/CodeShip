# La sabana recreada del santuario 1 (kopjes de Gol y Ol Doinyo Lengai)

> **Retirada el 2026-12-26** (Berón: «puedes retirar la sabana de lengai»): sus edificios, sus humanos, su dragón y sus diez
> familias viven ahora en [la Sabana nueva](sabana-map.md). Este documento se conserva por el diseño de los edificios-árbol,
> del dragón y de la jornada, que siguen en `modules/lengai`; lo del terreno, el volcán y la charca está solo en git.

Berón 2026-12-17: «el siguiente escenario que vamos a recrear es la sabana, nos quedamos con un solo pack o familia por
especie de momento». Escenario `lengai` (nivel terrestre, carga `s1-lengai`), hecho desde cero con la receta del polo
([receta-escenario.md](../receta-escenario.md)); la sabana del Serengeti de antes (`sabana`, `src/s1-segunda-area.ts`,
con sus misiones, la migración y el deinoterio) sigue igual. Se abre desde el mapa del mundo o desde el Mapa de la selva,
el polo y el ring.

## Las fotos y el sitio

Sus seis fotos: el volcán blanco con su columna de ceniza tras la llanura dorada con ñus y una acacia; kopjes de granito
rojizo con árboles y jirafas al atardecer; elefantes bebiendo en una charca al ponerse el sol; elefantes junto a un
baobab y rocas; una jirafa en la hierba alta con acacias y lomas; una acacia sola contra el sol.

El sitio: **los kopjes de Gol**, en el este del Serengeti (Área de Conservación del Ngorongoro), con **Ol Doinyo Lengai**
al noreste: el único volcán activo de natrocarbonatita, cuya lava se vuelve blanca en horas (por eso la cima parece
nevada en la foto); la erupción de 2007 levantó una columna de ~3 km. La charca con su baobab, del borde del Rift
(Engaruka, Tarangire). Fuentes: `modules/lengai/data/lengai.ts` (`FUENTES_LENGAI`). **Nuestro**: juntarlo en 1,3 × 1,3 km,
el volcán a ~6,7 km (de verdad, ~60 km), la columna de 2007 siempre activa y la forma de cada pieza.

## Código

| Qué | Dónde |
| --- | --- |
| Datos (sitio, estaciones, fauna) | `src/modules/lengai/data/lengai.ts` |
| Tratos (los de la sabana del Serengeti, sin copias) | `src/modules/lengai/data/tratos-lengai.ts` |
| El suelo: kopjes y sus bloques, charca, baobab, acacias, termiteros, madriguera, hierba | `src/modules/lengai/domain/terreno.ts` |
| Una familia por especie y su hogar | `src/modules/lengai/domain/hogares.ts` (+ prueba) |
| Las cinco secciones (compartimentos comunes) | `src/modules/lengai/domain/secciones.ts` |
| El dibujo | `src/adapters/three/lengai-arte.ts` |
| La escena y la fauna | `src/lengai.ts`, `src/lengai-fauna.ts` |
| La barrera: la tormenta de polvo (empuje escalonado, con techo) | `protecciones.ts` `LIMITE_LENGAI`, `ProteccionEscena("lengai")` |
| La escuela: dónde está y sus sitios del Mapa | `src/modules/lengai/domain/escuela.ts` (+ prueba) |
| El centro de entrenamiento: dónde está y por dónde se anda | `src/modules/lengai/domain/centro-entrenamiento.ts` (+ prueba) |
| El Sol real a 2,7° S | `polo/domain/sol.ts` (el mismo) |
| Los humanos: su jornada en los dos edificios | `src/modules/lengai/domain/jornada-sabana.ts` (+ prueba) |
| Por dónde se anda en cada edificio (escaleras, puentes, rampas, cada piso) | `src/modules/lengai/domain/caminos.ts` (+ prueba) |
| Los humanos en escena | `src/lengai-personas.ts` |
| La Matriz Fundacional: dónde está, por dónde se anda y sus sitios del Mapa | `src/modules/lengai/domain/matriz.ts` (+ prueba) |

Lo que se ve es lo que se pisa: la llanura, las cúpulas de granito y sus bloques (se suben; los bloques altos, volando),
los termiteros y la madriguera; la charca se vadea y en lo hondo se nada; el tronco del baobab es pared.

## Secciones

Los kopjes de Gol · la llanura de Ol Doinyo Lengai · la hierba alta · la charca y el baobab · el bosque de acacias. Lo
grande (suelo, kopjes, ~400 acacias de parasol, baobab, volcán, lomas) se dibuja una vez; la hierba mata a mata sigue a
Doménica (170 m a su alrededor, altura real); las piedras sueltas y los animales, por sección.

## Estaciones y hora (Mapa)

**La seca** (agosto, por defecto): hierba dorada como las fotos, la charca encogida con más barro. **Las lluvias**
(febrero): verde, la charca llena (la parición de los ñus en la llanura de ceniza). En el ecuador el sol sale y se pone
casi a las 6 y a las 18; el disco del sol se ve grande y rojo en el horizonte.

## Una familia por especie, en su hogar (2026-12-17)

Crías = la camada media real redondeada (Berón 2026-12-17 21:06; `CAMADA_LENGAI` con fuentes). El padre, en casa o
dibujado donde vive (`fuera`: cerca o nómada, como en el polo; Berón 21:03: «algunas familias no tenían padre»).

| Animal | Familia | Padre | Hogar (construido) |
|---|---|---|---|
| León | macho, leona, 3 cachorros (media 2,5–3) | en casa | la grieta entre bloques del kopje grande de Gol |
| Guepardo | madre y 4 cachorros (media 3,5) | cerca: con su hermano en el termitero de la llanura | escondite aplastado en la hierba alta junto a su termitero-atalaya |
| Hiena manchada | matriarca, hija joven, 2 crías | cerca: macho de rango bajo junto a la madriguera | la madriguera comunal: montículo con seis bocas y huesos |
| Elefante | matriarca, hija, joven, 1 cría | nómada: toro con un toro joven, por la llanura y la charca | entre la charca (baño de barro) y el baobab (corteza arrancada) |
| Hipopótamo | madre y 1 cría | cerca: el macho en la otra punta de la charca | lo hondo de la charca |
| Jirafa | madre, joven, 1 cría | nómada: de grupo en grupo entre acacias y hierba alta | el bosque de acacias |
| Ñu | madre, añojo, 1 ternero | cerca: el toro en su parcela | la llanura de hierba corta |
| Cebra | semental, dos yeguas, 1 potro | en casa | la llanura |
| Gacela de Thomson | madre y 1 cervatillo | cerca: el macho en su territorio | la hierba más corta |
| Búfalo | vaca, añojo, 1 ternero | cerca: con dos toros viejos junto al barro | la hierba alta junto al agua |

Los machos nómadas no se meten bajo los edificios-árbol donde no caben (2026-12-22, al bajar las Residencias su pasarela a
~10 m según N2 y con la fauna al doble): su vuelta (`caminoNomada` en `hogares.ts`, `rodeoDeLazo` en `terreno.ts`) rodea
cada tramo que pasa bajo un piso más bajo que él (`EdificioArbol.techo`, con 1,2 m de canto) o entre raíces, postes y
muebles del suelo, por el camino más corto con holgura para sus flancos, en el mismo tiempo; se calcula una vez al nacer.
Su altura es la de su figura y una décima más (`ALTO_NOMADA_M`: jirafa 5,7 m, elefante 5,9 m, por su escala y por 2). Hoy
la jirafa (~13 m) pasa bajo los pisos altos de las Residencias sin desviarse y el toro elefante rodea raíces de la Matriz.
Tras una carga vuelve a su vuelta al trote por un camino libre (`pasoHacia`); la carga tampoco lo mete bajo un piso.

`hogares.test.ts`: cada especie con un hogar dentro de la barrera y en su sitio (también cada miembro), la familia cabe y
la seguridad de su especie (lejos de sus depredadores, sin escondites alrededor para las presas, cerca del agua para
quien bebe a diario). Mapa: «Fauna» (Ir al hogar de cada una), «Lugares» y la ventana 🐾 Fauna (globo, Ir, Seguir).

## Pendiente (siguientes rondas de la receta)

- Manadas (varias familias por especie), cuando Berón lo pida.
- Más especies de sus hogares propios (damán y klipspringer en los kopjes, avestruz, facóquero en su madriguera,
  buitres en las acacias); necesitan su morfología en la librería.

## La barrera: la tormenta de polvo (2026-12-17 18:03)

Como la ventisca del polo (Berón 17:34: la barrera es la tormenta propia del escenario, no la de caminar en círculos de la
selva): hacia el borde se levantan remolinos de polvo de ceniza y detrás el muro pardo de la tormenta, que empuja de
vuelta cada vez más fuerte y nunca deja llegar al borde; tiene techo (a 400 m, sobre el kopje grande), así que es una
esfera también hacia arriba. El polvo tapa la pantalla (`TormentaPantalla`, tipo arena) y el aire se vuelve ocre.

## El dragón guardián (2026-12-18)

Cómo se hace un dragón así, con las lecciones de este: [dragones-3d](../dragones-3d/README.md).

Berón 2026-12-18: «Crea a detalle el dragón para que sea guardián de la sabana», con su imagen
([referencias/dragon-sabana.jpg](referencias/dragon-sabana.jpg)). Un dragón de cuatro patas y alas de murciélago hecho de
la sabana, a la talla de los protectores (la anaconda: 3,6 km de la trompa a la cola, 3,9 km de alas):

- **Cabeza de elefante africano**: cráneo alto y abombado, trompa anillada que se enrosca y se mece con sus dos «dedos» y
  las narinas, dos colmillos de marfil de 1,9 m, los **cuernos del búfalo cafre** (base ancha en la frente, hacia fuera,
  arriba y atrás, las puntas hacia delante), dos pares de cuernos menores en las mejillas, una cresta de lascas y hierba
  entre los cuernos, y las **orejas** enormes (con la forma del mapa de África) abiertas como una gola con el borde de
  púas; las agita, más deprisa cuando juega. Ojos ámbar con la cara alegre común (`cara-expresiva.ts`).
- **Piel de corteza de acacia de parasol**: placas cuarteadas a lo largo, líquenes y musgo en el lomo (textura dibujada
  una vez); por el lomo y la cola **lascas de corteza y matas de hierba roja** (*Themeda triandra*) agostada; la cola,
  con flecos de lascas y un abanico al final, se ondula y se enrosca en la punta como en la imagen.
- **Cuatro patas** de corteza con rodillas nudosas y cuatro garras ganchudas; las delanteras cuelgan hacia delante, las
  traseras van atrás.
- **Alas de murciélago**: brazo, antebrazo con púas en el borde, el pulgar libre con su garra y cuatro dedos; la
  membrana ámbar con venas, festoneada entre las puntas y hasta el flanco, **se enciende a contraluz** cuando el sol bajo
  está detrás.
- **Su guardia es un baile** (la ronda común `estadoDragon` con `BaileRonda`): alrededor de la sabana **por fuera de la
  tormenta de polvo** (calculado de `LIMITE_LENGAI`), bajo como en la imagen pero con la punta del ala siempre sobre la
  llanura; las olas solo suben y en las crestas rueda con las alas recogidas o hace la reverencia del perro; descansa
  planeando dormido más alto. En el Mapa: «Personajes» → «El dragón guardián» la sube a 260 m mirándolo.

Su cuerpo vuela como el dragón del 3 (la masa, el ala y el aleteo del *Quetzalcoatlus*). Real: las piezas de elefante,
búfalo, acacia y hierba (fuentes en `FUENTES_DRAGON_SABANA`); ficción: que sea un dragón, su tamaño y que guarde la sabana.
Nuestro: que ronde por fuera de la barrera (como la anaconda de la selva por encima de la suya).

**Ronda 2 (2026-12-18, Berón: «El dragón de la sabana está muy diferente»)**, rehecho comparando capturas con la imagen en
su mismo ángulo: cuerpo macizo y jorobado de verde oliva (antes, un lagarto fino casi negro), cuello corto y vuelo con el
morro alto; alas de 17 m (ficción, de la imagen; antes 12) doradas y luminosas, en V y barridas hacia atrás, con los
dedos abiertos y la membrana hasta la cadera; gola de corteza tras la cabeza, los cuernos en media luna hacia delante y
tres pares de colmillos (el grande de marfil, los otros oscuros); patas gruesas, las delanteras hacia delante; la cola,
más larga y gruesa, colgando y enroscada en la punta, con flecos grandes. Para que la punta del ala no baje al llano con
el ala más larga, su aletazo y su alabeo son más cortos y planea con más diedro.

**Ronda 3 (2026-12-18, Berón: «¿puedes utilizar Blender en este PC para crear el dragón de la sabana?»)**: el dragón ya
no se dibuja con código de Three.js sino que es un **modelo de Blender** (`public/modelos/dragon-sabana.glb`, 24 000
vértices, 2,5 MB) construido por un script (`tools/blender/dragon_sabana.py`), con texturas propias (corteza: color y
relieve de placas cuarteadas, líquenes y musgo; membrana dorada con venas), esqueleto de 54 huesos (espina, cuello,
cabeza, trompa, orejas, alas con cuatro dedos, patas, cola) y un aleteo («aleteo») para verlo en Blender. En el juego
los huesos se mueven cada fotograma con su vuelo y su baile (`estadoDragon`), como antes. Para rehacerlo:
`blender -b --factory-startup --python tools/blender/dragon_sabana.py -- public/modelos/dragon-sabana.glb [dragon.blend] [carpeta-de-capturas]`.

**Ronda 4 (2026-12-18, los planos de Berón)**: Berón mandó sus planos en metros (DR-001 a DR-015:
[vistas](referencias/dragon-sabana-planos-vistas.jpg), [cabeza](referencias/dragon-sabana-planos-cabeza.jpg),
[piezas](referencias/dragon-sabana-planos-piezas.jpg), [anatomía](referencias/dragon-sabana-planos-anatomia.jpg)) y el
modelo se rehízo con sus medidas: 18,5 m de largo (cabeza 2,9, cuello 2,5, torso 4,2, cola 10,5) y 24 m de alas; la
cabeza de dragón de los planos (mandíbula abierta con dientes, colmillos de 0,85 m, cuernos principales de 1,4 m, cuatro
secundarios y cuatro menores, una melena de placas de corteza en forma de hoja; ya sin trompa), armadura de escamas y
placas solapadas, espinas dorsales de 0,55/0,40/0,25 m y de cola, patas de 2,9 y 3,4 m con garras de 0,3–0,4 m. En la
escena mide lo mismo que antes (la talla de los protectores); sus alas, en proporción, algo más cortas (24/18,5).

**Ronda 5 (2026-12-18, Berón: «puedes seguir con las 15 secciones una por una con la lámina, comprobaciones y
correcciones»)**: cada pieza se rehízo comparando renders ortográficos con su lámina a la misma escala (el script tiene
un modo «pieza»: `... -- salida.glb "" capturas/ cabeza,cuello,torso,patas,cola,conjunto`, que pinta solo esa pieza en
las vistas de su lámina). Cabeza (DR-002) de 2,80 m con hocico corto, ojos ámbar, placas en hoja y melena en abanico;
cuernos (DR-003) con anillos de crecimiento; cuello y torso (DR-004/005) más delgados, cubiertos de filas de placas
en hoja y escudos en el vientre; alas (DR-006/007) con codo y muñeca altos, dedos de hueso con nudillos y membrana
naranja con red de venas; patas (DR-008/009) cubiertas de placas, dedos con falanges y garras ocre (DR-010); espinas
de cola grandes hasta la punta (DR-011/012); cola en 20 huesos (DR-014). 65 000 vértices, 5,3 MB.

**Ronda 6 (2026-12-18, Berón: «he creado nuevos planos para las secciones que faltaban»)**: ocho láminas nuevas
(`docs/design/referencias/dragon-sabana-DR-*.jpg`). Torso (DR-03) hondo y con quilla, pecho de placas en V, cuernos en
el hombro; alas (DR-04) con la muñeca adelantada, cuatro dedos en abanico y dos puntales desde el codo, el borde gastado;
patas (DR-05) de muslo fuerte, cuatro dedos abiertos con nudillos y espolón; cola (DR-06) de 8,5 m, más fina, con espinas
arriba, abajo y a los lados; placas (DR-07/08) de piedra cuarteada, solapadas como tejas, con la punta gastada en ocre.
El vuelo (DR-09/13) es pesado: cada articulación sigue a la anterior con retraso, la muñeca cede al subir, el cuerpo
sube con cada batida y la cola guía el giro. 85 000 vértices, 7,1 MB.

**Ronda 7 (2026-12-18, Berón: «las patas están muy juntas en lugar de nacer de los costados, todavía no tiene el torso y
espalda anchos y en el vuelo no recoge las patas»)**: torso de 3,8 m en los hombros (secciones de DR-03) con la espalda
ancha y plana; las patas nacen de los costados; en vuelo las delanteras se pliegan al pecho y las traseras se estiran
hacia la cola, con músculo en cadera y rodilla (`RECOGIDA`; vista de comprobación «vuelo» del script); placas del costado solapadas y cayendo hacia
atrás; la punta de la cola, enroscada sobre sí (DR-06). 93 000 vértices, 8,3 MB.

**Ronda 8 (2026-12-18)**: la cara, medida sobre las vistas frontal y lateral de DR-002: hocico corto y hondo con pico,
fosas nasales alargadas, ojos con iris, pupila y párpados bajo una ceja en ceño, placas de hueso claro iguales a los dos
lados, quijada muy abierta en punta con lengua, cuernos en media luna, dos largos hacia atrás, tres pares de colmillos
que se curvan hacia arriba y un abanico de placas tras las mejillas.

**Hombros (2026-12-18, Berón: «las patas delanteras se ven un poco raras, quizás les falta hombros»)**: la pata delantera
nace medio metro más arriba, bajo la raíz del ala; omóplato desde la cruz, pectoral desde la quilla y tres filas de
placas grandes que caen sobre el brazo (DR-03); el pecho, algo más estrecho entre los dos hombros.

**Patas y alas recogidas (2026-12-18, Berón: «se deberían recoger hacia el centro del cuerpo y así cubriría zonas vitales
además de ganar aerodinámica»)**: las cuatro patas se pliegan bajo el pecho y el vientre, con los pies juntos en la quilla
(`RECOGIDA`). En la voltereta las alas se pliegan como las de un murciélago, en abanico junto al costado (`PLEGADA`):
antes los dedos se cruzaban sobre el lomo y las púas los atravesaban.

| Qué | Dónde |
| --- | --- |
| El modelo (Blender → glTF) y su script | `public/modelos/dragon-sabana.glb`, `tools/blender/dragon_sabana.py` |
| Datos y fuentes, talla | `src/modules/lengai/data/dragon-sabana.ts` |
| Su ronda (fuera de la tormenta, ala sobre el llano, baile) | `src/modules/lengai/domain/guardian.ts` (+ prueba) |
| La carga del modelo y su animación (huesos) | `src/adapters/three/dragon-sabana.ts` |
| Galería a tamaño real (`view=foto`: el ángulo de la imagen) | `npx vite`, luego `/tools/dragon-sabana/?view=three\|side\|top\|front\|under\|head&t=30` |

![El dragón guardián sobre las acacias al atardecer, desde el bosque de acacias](../screenshots/lengai-dragon-acacias.jpg)

![Ronda 2: la imagen de Berón, la galería en el mismo ángulo y de perfil](../screenshots/lengai-dragon-vistas.jpg)

![Ronda 3: el modelo de Blender, desde abajo como en la imagen](../screenshots/lengai-dragon-blender.jpg)

![Ronda 4: el modelo con las medidas de los planos](../screenshots/lengai-dragon-planos.jpg)

## El centro de entrenamiento, el primer edificio-árbol (2026-12-18)

Berón 2026-12-18: «vamos a crear el primer edificio-arbol para la sabana, tendrá las áreas de entrenamiento físico, se debe
crear a detalle, por tandas para modelar por secciones comparar y corregir». La primera versión siguió la lámina 15 (baja, a
4,8 m) y él la corrigió: «el diseño que realmente buscamos recrear es el original que puedes ver que no tiene número […] las
estructuras son muy altas […] tiene una estructura central descubierta y la que ahora esta de central asoma detrás». Manda,
pues, [vista-general-1](referencias/centro-entrenamiento/vista-general-1.jpg); las láminas 01 a 15 dan las piezas (salas,
tejados, puentes, escaleras, adornos).

Cómo se hace otro, con las lecciones de este: [edificios-arbol](../edificios-arbol/README.md).

**Las reglas de un edificio-árbol** (valen para los que vengan):

- El árbol vivo es la base y se le añaden soportes; no al revés.
- Va muy alto, «para que no molesten a la flora y fauna del lugar»: se pisa por encima del árbol más alto del sitio. Aquí la
  acacia mayor mide 20 m y la cubierta más baja está a 24. Debajo sigue la sabana; solo se pisa el patio de la escalera.
- Lleno de plantas, sobre los tejados y en los bordes.
- Se sube directamente a `integracion` para probarlo en vivo.

**Las medidas** son las de esa lámina: 72 × 65 m y 48 m de alto. La planta está medida sobre su «Planta Superior».

| Pieza | Altura del piso | Qué hay |
| --- | --- | --- |
| Plataforma central | 25 m | El círculo descubierto del loto, de 26 m |
| Torre (detrás) | 25, 30,4 y 35,8 m | Vestuarios, sala de meditación y área de descanso; el tejado acaba plano en una terraza con su aguja, y de los pisos altos caen las banderas |
| Yoga (torre oeste) | 27 y 32,4 m | Esterillas, cojines y altar; arriba, el corro de cojines |
| Gimnasio y artes marciales | 24 m, y 29 m encima | La sala y, encima, un disco de práctica descubierto |
| Torre de observación (este) | 27 y 32,4 m | Dos plantas |
| Puentes | dos pisos | Abajo, de cubierta a cubierta; arriba, de la galería de la torre (35,8 m) a las plantas altas de yoga y de observación |
| Terrazas del este, jardín y depósito | 24,4 a 26,4 m | Tatami al aire libre, mirador, jardineras y barriles |
| Árbol del sur | del suelo a 25 m | El caracol por donde se sube |

**La torre es acogedora** (Berón, 2026-12-18: «los pisos son mas acogedores altos e iluminados»): pisos de 5,4 m, faldones rectos, el loto encendido de 5 m sobre el alero, y en cada sala lámparas de papel, una guirnalda de luces de poste a poste, cortinas donde no llega un puente y alfombra. La madera de dentro (material `calida`) devuelve su propio color como si la alumbraran las lámparas, un poco más de noche; no hay luces reales. Lo ponen `acogedor` e `iluminar`.

**Cómo se hizo.** `tools/blender/centro_arbol.py` levanta los árboles (tronco, raíces, ramas que llegan al borde, copas,
hiedra), los soportes y las cubiertas con las piezas de `centro_entrenamiento.py` y `kit_arbol.py`, y lo pinta bajo las vistas
de la propia lámina para compararlo. Cada cubierta elige su nivel de detalle por separado. Va en dos archivos: primero lo que
se ve al llegar (8 MB), después el detalle de cerca (12,5 MB).

**Por dónde se anda.** El mismo script escribe `src/modules/lengai/data/centro-plano.ts`: pisos, puentes, caracoles y las celdas
con algo sólido, leídas de la malla. `pisoCentro(x, z, y)` da el piso más alto al que ella puede subir desde donde está; en los
bordes la baranda la para. Volando, los tejados no la paran.

**Superficies de fotografía.** De [Poly Haven](https://polyhaven.com) (CC0), con el permiso de Berón: `weathered_brown_planks`,
`bark_brown_02`, `rock_boulder_dry`, `mossy_rock` y `fern_02`, recortadas por `preparar_texturas.py`.

**Nuestro**: subir las cubiertas unos metros respecto a la lámina para librar las acacias, el sitio en la sabana y el nombre de
cada terraza (la lámina los lista sin decir cuál es cuál).

## La escuela, el segundo edificio-árbol (2026-12-19)

Berón 2026-12-19: «vamos a crear un nuevo edificio […] el siguiente es una escuela también para la sabana, se debe crear al
detalle con tandas/revisiones/correcciones». Es el «Edificio 02 — Centro de Formación Intelectual». Manda la lámina sin número,
[vista-general-1](referencias/centro-intelectual/vista-general-1.jpg), con las medidas de la [01](referencias/centro-intelectual/01-volumetria.jpg)
(76 × 54 × 68 m); las numeradas dan las salas. Donde no coinciden (las 10, 11 y 15 dibujan pabellones de piedra clara; la 12 y la 13,
carpas sobre la biblioteca), se siguió la original: carpas en química y física, cúpulas en biología, biblioteca y observatorio.

Sigue las [reglas de los edificios-árbol](../edificios-arbol/README.md). Las alturas son las de los dibujos de la lámina 01, no las de su
tabla (Berón 2026-12-21: «sigue el diseño tal cual»): 48 m de alto para 76 de ancho, la recepción a 6,4 m, en un claro sin acacias.

| Plataforma | Altura | Qué hay |
| --- | --- | --- |
| Recepción | 6,4 m | El mostrador bajo su arco, con el átomo de luz; mesas de orientación, corros de mesas bajo las velas, sofás de espera |
| Química | 11 m | Bajo la carpa: la isla del destilador, cuatro mesas de prácticas, estanterías de reactivos, pizarra de luz |
| Física, mecánica e ingeniería | 13 m | Esfera armilar, bobina de Tesla, péndulo, banco óptico, globo de plasma; tren de engranajes, brazo articulado, holograma y taller |
| Aula al aire libre | 13 m | Donde se encuentran las rampas |
| Invernadero de biología | 22 m | Estanque de nenúfares, bancales de cultivo, microscopios, cámara de cultivo y biorreactor |
| Biblioteca | 23 m | Estanterías de 3,5 m alrededor, mesas de lectura, clase de matemáticas y archivo de luz; encima, la terraza que rodea la cúpula |
| Terrazas de estudio, de las velas, balcón e investigación | 23 a 29 m | Mesas, cartas del cielo y globo celeste |
| Observatorio | 37 m | El gran telescopio asomado a la cúpula abierta, sus puestos de control, astrolabio y proyector estelar |

**Cómo se sube.** Una rampa da la vuelta al árbol central hasta la recepción; de ahí, una escalera y otra rampa hasta el aula, con
el puente de química a un lado y el de física al otro; después la ronda, el paseo que une biología y biblioteca, la escalinata y la
escalera exterior del observatorio. La rampa del suelo a la recepción no está en la lámina, que no dibuja cómo se llega: es nuestra.

**Cómo se hizo.** `tools/blender/centro_intelectual.py` (árboles, plataformas, rampas, cúpulas y carpas), `salas_escuela.py` (cada
sala) y `mobiliario_escuela.py` (los muebles e instrumentos, para cualquier otro edificio donde se enseñe). Lleva las texturas del
centro de entrenamiento, así que solo añade las suyas. De noche brillan las lámparas cian, los faroles y la madera de las salas.

## La Matriz Fundacional, el tercer edificio-árbol (2026-12-21)

Berón 2026-12-21: «sigue con el siguiente edificio, recuerda seguir el plan», con las 20 plantillas de «SAB-003 — Núcleo del
Santuario: Matriz Fundacional» ([referencias/matriz-fundacional](referencias/matriz-fundacional/)). La primera silueta, hecha
desde la plantilla 00, fue rechazada («está muy diferente, se supone que debes resolver por secciones y pasar revisiones y
correcciones») y mandó el dossier V2.0 ([dossier-v2.md](referencias/matriz-fundacional/dossier-v2.md)), cuya regla es:
**decisiones explícitas y modelo aprobado > concepto original > documentos maestros > láminas ilustrativas**. Se rehízo
desde el **concepto original** ([original.jpg](referencias/matriz-fundacional/original.jpg)), sección a sección con la
misma cámara que la imagen (vista `original` del script: a 330 m al sur y 22,5 m de alto, su horizonte y el pie de los
árboles) y rondas de comparación y corrección.

**Las cotas explícitas del dossier mandan sobre la imagen**: 260 m de ancho; A en (0, 0) y B y C en (∓85, 30); A de 180 m, B y
C de 135–145 m; troncos A 22–26 m y B/C 16–20 m, raíces 30 / 25 m; el salón en N4 (cubierta Ø 60 m, cristal Ø 48 m y 28 m de
alto, a 96 m: la imagen lo pone a 84 m); plataformas laterales Ø 35–45 m; módulos Ø 24–32 m; puentes de 7 m con 50–55 m de
altura libre y ninguno más; captadores Ø 40–55 m. Está al este, en la hierba alta (300, 30), con el frente al sur.

| Pieza | Cómo es (de la imagen) | Dónde |
| --- | --- | --- |
| Árbol A | 20 tallos de ficus dorado entrelazados en dos familias que giran poco y serpentean, de grosor desigual, en reloj de arena (cintura a 30 m, vaso bajo el salón); 15 raíces en campana que suben por el tronco hasta 20–30 m y se abren arqueadas sobre la hierba hasta 35–40 m; brillo cian dentro entre los tallos | (0, 0) |
| Anillo de los puentes | Cubierta anular con su platillo dorado y luz cálida en el borde | A, 55 m (Ø 46 m) |
| Salón central | Burbuja de cristal con costillas doradas, el árbol de luz cian sobre la poza de la que sale la cascada, bancos | A, 96 m |
| Cuatro cápsulas | Burbujas de Ø 29 m sobre cubiertas de Ø 34–35 m, apoyadas en ramas de A (no en postes): talleres (oeste) y salud (este) pegadas al salón; biblioteca y control de la energía detrás y más altas | 96 y 120 m |
| Árboles B y C | Como A pero más finos, inclinados 6 m hacia fuera; el tronco se abre en jarrón (9 ramas) bajo la plataforma Ø 45 m con invernadero (burbuja con bancales) y la cápsula colgante debajo, hacia fuera (cocina en B, residencia en C) | 80 y 68 m |
| Puentes | Abiertos y algo arqueados (2,2 m en medio), sobre la rama viva que sale del tronco de A y corre pegada debajo, barandillas, lianas y glicinas | A (55 m) → B y C (50,5 m) |
| Captadores | A: la «mariposa», dos hojas de células azules sobre costillas doradas, inclinadas al sur, en su tallo dorado que brilla; B y C: abanicos festoneados en trompeta dorada, inclinados 36° para que se vea su cara | A 155–172 m; B/C 117–145 m |
| Copas | Acacia: A una sola cúpula de 160 m de ancho (el dossier: «ajustar copas a la referencia original»), con hojas también entre sus pisos y a los lados de las cápsulas; B y C de ~90 m en dos alturas bajo su captador | A hasta 179 m |
| Agua | La cascada baja por delante de A (fuera de los tallos, por el hueco del anillo) a un estanque de piedra alto y salta por tres pozas más entre rocas grandes; sigue un arroyo corto al sur | Frente de A, hasta 125 m |

**Nuestro** (la imagen no lo dibuja): por dónde se sube: un caracol alrededor de la cintura de A desde el suelo (sale al
sureste y da la vuelta por detrás de la cascada) hasta el anillo; una puerta entre los tallos (se cruzan en parejas a esa
altura y dejan siete huecos) y otro caracol por el hueco de A hasta el salón; los caracoles de las cápsulas altas desde su
rellano; en B y C, del rellano del puente a la cápsula colgante y por su poste a la plataforma del invernadero. Qué hay en
cada sala; las bandas N1–N7 «organizan funciones, no pisos» (dossier). BIO-001 no está (provisional).

**Cómo se hizo.** `tools/blender/matriz_fundacional.py` (tablas `PERFIL`, `TALLOS`, `PISOS`, `_ESCALERAS`, `PUENTES`,
`COPAS`, `CAPTADOR_A`, `CAPTADORES`, `MANANTIAL`; vistas `original`, `cerca`, `alto`); el plano por donde se anda,
`data/matriz-plano.ts`; dónde está y sus sitios del Mapa, `domain/matriz.ts` (+ prueba que sube andando a cada cubierta).
Pesa 14 + 16 MB (segunda tanda).

**Segunda tanda (2026-12-21, Berón: «se parece más pero lo sigo viendo diferente»).** Medido pieza a pieza con la
misma vista que la imagen: raíces en campana, tallos irregulares sin la «X», puentes arqueados, cápsulas más grandes sobre
ramas, la copa de A como una cúpula, B y C en jarrón con copas más gruesas y captadores en trompeta, más pozas.

**Tercera tanda: ajustada a la imagen, no a las cotas (2026-12-21).** Berón: «las medidas son orientativas, lo importante
es que en la captura se vean iguales». Con la cámara de la imagen calibrada (`tools/blender/matriz_fundacional.py`, vista
`original`) se mide cada pieza en la imagen y se pasa a metros; después se superpone el render al 50 % sobre la imagen y
se corrige lo que sobresale, en seis vueltas con la lista entera de diferencias. Quedó así (manda sobre la tabla de
arriba): B y C a ±101 m (inclinados hasta ±110 m); el anillo a 60 m (Ø 56 m); el salón a 83 m, cubierta Ø 72 m, cristal Ø 60
m y 39 m de alto; talleres y salud Ø 44 m a 85 m, a los lados y algo detrás; biblioteca y control Ø 48 m a 121 m, detrás;
invernaderos Ø 54 m a 86 m; captadores de B y C Ø 64 m a 144 m e inclinados 35°; la mariposa a 161 m; la copa de A en
cúpula hasta ~190 m; A de 16 tallos más finos (se ve el brillo entre ellos) con un cáliz de ramas desde el anillo hasta el
salón; B y C abiertos en jarrón con ramas que salen por fuera con lianas. Pesa 16 + 19 MB. La corteza clara es un material nuevo del kit, `ficus`.

**Cuarta tanda: la lista que quedaba (2026-12-21).** Cuatro vueltas más con la lista entera contra la imagen: los bajos de
todas las cubiertas brillan dorados (tres bandas de luz y filas de focos, más el filo encendido); cortinas de lianas
largas y densas (8–32 m) de las cubiertas, los puentes y las ramas, hechas con hojas de copa (`liana`: la hiedra recortada
desaparece de lejos); la cápsula colgante de B y C sube a 71 m, más baja (7,6 m), pegada al plato del invernadero y delante,
hacia A (−62° / −118°), con sus caracoles; las cápsulas tienen madera cálida y luces dentro; los invernaderos, más verdes;
los captadores de B y C, a 148 m, con su trompeta dorada vertical bajo el plato (se abre hacia él); más ramas en jarrón bajo
los invernaderos y copas más amarillas (`copa(..., tinte)` en el kit). Pesa 20 + 21 MB. Sigue distinto: la luz de sol
cálida de la imagen, el jarrón de ramas de B y C (empieza más abajo en la imagen, donde está el caracol), gente y animales.

**Quinta tanda: troncos, cúpula, agua e interiores (2026-12-21).** Berón: «los troncos y ramas se ven muy diferentes y la
cúpula con el árbol debe sobresalir, se trata de un árbol de agua que genera el lago de la base, el cual debería ser más
notorio»; «los interiores falsos solo son desde fuera, si entro al árbol… el interior del árbol es otra escena y se carga
cuando se entra». El tronco de A es ahora un reloj de arena hueco como en la imagen: 20 tallos en dos familias que se
cruzan cuatro veces entre el suelo y el anillo (celosía con huecos en rombo), cintura de 40 m a 30 m de altura, jarrón tan
ancho como el anillo a 60 m y abierto hasta el plato del salón, agua turquesa subiendo por dentro. Se entra por el hueco
entre los tallos a −18° y la escalera sube por dentro del tronco (r 10,5–14,5) hasta el anillo, que queda dentro del jarrón
(R 20); los puentes salen entre los tallos. B y C, más retorcidos, también con agua dentro. El salón: cristal Ø 66 m y
46 m de alto, árbol de luz de 40 m. La cascada cae blanca por fuera del tronco (a 26 m del eje) a cuatro estanques que bajan
hasta el lago a 160 m (llano de 170 m), con cantos rodados. **Interiores**: desde fuera, cada sala de cristal (salón, cuatro
cápsulas, dos invernaderos, dos colgantes) es una cáscara dentro del cristal que pinta el panorama de la sala tomado en
Blender (`matriz-fundacional-interiores.webp`, 280 KB) con paralaje; lo de dentro no se dibuja. Cada sala es una
**escena aparte** (cargador común `escena-interior.ts`, registro `salas-interiores.ts`); desde el 2026-12-26 se entra por la
única puerta del edificio y se va andando de una a otra ([../edificios-arbol/README.md](../edificios-arbol/README.md)) (`matriz-<sala>.glb.gz`, ~2 MB: la sala con su cristal, la madera de su árbol que la cruza y la sabana
pintada alrededor; modo `salas` de `matriz_fundacional.py`, centrada y con el suelo a 0). Dentro se anda con el plano del
edificio llevado a la sala (`SalaInterior.piso`): galerías y escaleras se pisan; el hueco de la escalera de abajo y lo que
pasa del techo, pared. Pesa 17 + 17 MB por fuera.

**Sexta tanda: entrelazado, troncos rectos y el árbol de agua del diseño (2026-12-21).** Berón: «al central le falta
riqueza, en el original veo un entrelazado de muchas maderas de modo que casi oculta por completo su agua interior, y los
secundarios se ven torcidos… debes mover sus bases; el agua que cae del árbol de agua debería ser tan fina como el mismo
árbol… la forma del árbol de agua está diferente a la del diseño… la cúpula central parece más alta que la original». A
lleva además de sus 20 tallos 72 hebras finas (48 en el reloj de arena, 24 en el jarrón), cada una con su giro y su
ondulación, que tapan casi todo el agua; B y C tienen 18 hebras y sus bases están ahora justo bajo sus copas (±110, 30),
rectos y con poco giro. La cascada son tres cintas finas. El salón vuelve a Ø 60 m y baja a 35 m de alto, con la mitad de
costillas y un solo aro, para que se vea dentro; el árbol de agua es el emblema del diseño: tronco corto con raíces sobre
la fuente y una copa redonda el doble de ancha que alta, hecha de ramas que se bifurcan cuatro veces en tres planos
verticales (se lee igual desde cualquier lado), con las puntas unidas en el contorno. Comparación:
`capturas/matriz/v7-*.jpg`. Sigue distinto: el cristal se ve más blanco que el de la imagen (que deja ver un fondo verde
azulado oscuro), luz cálida, gente y animales.

**Interiores como sus láminas, sala por sala (2026-12-21).** Berón: «deberías ir en bucle por cada interior realizando
revisiones y arreglos por componente para que quede idéntico… si un diseño difiere entre plantillas toma el más rico»;
«no hace falta que ensambles ni tenga coherencia interior y exterior… una escena de solo interior con exterior ficticio».
Cada sala tiene su vista en `VISTAS` con la cámara de su lámina (las `-corte` cortan el modelo por su eje: la cámara
recorta lo de delante). **Salón** (S06 corte y «árbol luminoso central»): árbol de agua con tronco de cristal de agua y
bandas de savia (material `savia`, blanco azulado), copa de ramas largas que se bifurcan hasta el cristal; entreplanta a
11 m con barandilla de madera miel, árboles en jardinera, mesas y lámparas, sobre pilares-árbol dorados con arcos
apuntados; salas de cristal y pantallas azules debajo; barandilla alrededor del estanque; cúpula con costillas gruesas y
dos aros. **Cápsulas** (S05 «corte interior de módulo» + bandas N3/N5/N6/N7 de S11): galería sobre la mitad del fondo con
postes finos, salas con ventanas cálidas y estanterías debajo, escalera curva junto al cristal, lianas desde la cúpula,
arcos de pilares-árbol al frente y árboles; talleres con mostradores blancos, holograma y un gran brazo robot blanco; salud
con pantallas sobre pie, mostradores blancos y plantas grandes; formación con suelo redondo ceñido de luz y jardineras
bajas; energía con venas de luz azul por la bóveda y consolas. **Colgantes** (N1 cocina, N2 residencia): arcos dorados
finos dentro del cristal, techo de nervios de madera miel con aro de luz; la cocina con mostrador de producto y bancales de
verdura; la residencia con camas de ropa blanca y madera clara. **Invernaderos** (S05 «producción ligera»): bancal elevado
redondo alrededor del tronco y plantas de hoja grande junto al cristal. Comparaciones: `capturas/matriz/interiores/`.
Las **galerías se pisan** (`GALERIAS`, pisos `<sala>-galeria` del plano): la del salón por un caracol entre dos pilares
(`ESCALERA_SALON`, 234°), la de cada cápsula por su escalera curva junto al cristal; su losa deja el hueco de la escalera
(`corte`; en las cápsulas, el complemento de su media vuelta). La madera de las salas es `calida`: en el juego brilla con la
luz cálida de las lámparas. Las puertas de cristal abren todos los paños que tocan 3 m a cada lado del puente.

**Vista a vista, hasta diez vueltas (2026-12-22).** Berón: «se debe trabajar en bucles, cada que se tiene una vista de un
plano se modela y revisa, se apuntan los arreglos, se arregla y se vuelve a revisar… hasta 10 iteraciones por vista… las
medidas y descripciones y reglas son secundarias, lo primordial es máxima similitud modelo/diseño». Cambia sobre lo de
arriba: las **cápsulas** tienen cúpula de media elipse apoyada en su ecuador (17 m sobre 38 de ancho; 18,8 sobre 42 las
altas) con nervios de oro mate; su **galería** es de frente recto (`G_FRENTE`, 4 m tras el centro; el anillo del plano más
allá lo cierra la baranda) con canto dorado grueso, pabellón de madera clara con estantes llenos, mesas y dos árboles;
debajo, una **arcada** recta de pilares-árbol en cuatro vanos (`arcada`), muro crema con ventanas y puertas encendidas,
estantes, árboles en los vanos y el árbol dorado en el vano abierto; escalera ancha de madera miel con balaustres (su
baranda empieza dos postes después del pie, para que se entre); suelo de madera clara. Talleres: banco blanco, lámina de
luz con figuras y robot blanco. Salud: pantallas claras sobre pie. Formación: suelo ceñido de luz, jardineras y un
mostrador miel a cada lado. Energía: tracería de luz azul en los arcos y paneles a lo largo de la galería. En las dos altas
la escalera de abajo sale bajo la galería: de ella a la escalera de la galería se va rodeando el hueco a 6,5 m, y nada se
planta en ese aro. **Salón**: el árbol de agua más fino, barandilla alrededor del estanque, árboles mayores en la
entreplanta. **Colgantes**: isla de cocina, camas de madera clara con una planta entre cada dos, pilares dorados.
**Invernaderos**: ante la entrada, el bancal redondo sobre patas de S05, y detrás un muro de plataneras de hoja grande. Los cortes se pintan como S05: papel
blanco, contorno dorado del corte y cielo tras el cristal (`fondo_de_corte`); las vistas desde dentro, con la sabana pintada
alrededor y luz cálida (`fondo_de_sala`, `luces_de_sala`). Lo hecho y lo que aún difiere, vista a vista:
[edificios-arbol/matriz-revision.md](../edificios-arbol/matriz-revision.md).

**Las colgantes por dentro son salas aparte (2026-12-22, segunda tanda).** La cocina (B-n2) y la residencia (C-n2) se ven
desde fuera como la cápsula pequeña con su interior pintado; al entrar se carga una sala amplia hecha sola
(`sala_colgante`, 31 m de ancho, como S11 N1 y N2): aro interior de pilares-árbol dorados con abanico de nervios y arcos
apuntados, paseo de árboles tras ellos y cristal. Sus mesas, camas y escalera están donde en la cápsula pero 1,8 veces más
lejos del centro (`ANCHA`): `origen.ancha` lleva así a la gente de la cápsula, que se ve en sus camas y sillas
(`Personas.ancha` les guarda su anchura). No lleva `piso`: suelo llano y sus muebles como obstáculos
(`data/matriz-salas.ts`, que escribe el modo `salas` con su tercer argumento); se llega a la vista de la lámina. Los
pilares-árbol de las cápsulas y del salón llevan ahora el abanico de S11 (fustes, plemento y nervios).

**El salón y los invernaderos, por dentro, como su lámina (2026-12-22, tercera tanda).** Las salas se exportan con
`por_dentro()`: el salón lleva la cúpula baja de S06 (68 m de ancho, 30 de alto, cristal azul hondo; por fuera sigue la
burbuja de la imagen original), el árbol de luz abriéndose sobre la galería y suelo claro; los invernaderos, la cúpula
entera de nervios finos y oscuros de S05, con un jardín de hoja grande donde por fuera pasa el tronco. En esas tres
escenas no entra la madera de su árbol (`SIN_ARBOL`). Lo que se pisa sigue saliendo del plano del edificio. Cada
pilar-árbol lleva una franja de luz tronco arriba.

## Las Residencias Comunitarias, el cuarto edificio-árbol (2026-12-21)

Berón 2026-12-21: «no sé la capacidad del edificio maestro para albergar a todos, ahora mismo se pueden distribuir entre el
maestro y el nuevo edificio de residencias, créalo a detalle siguiendo el plan», con el dossier «SAB-004 V2.0» y sus láminas
S02–S20 ([referencias/residencias](referencias/residencias/)). **Desde el 2026-12-22 el exterior es el de la lámina N2**
(`N2-exterior-noche.jpg`: el exterior de noche sobre blanco en siete vistas; «lo primordial es máxima similitud
modelo/diseño», medidas y reglas secundarias). Está al norte del centro, junto al bosque de acacias (−130, 175).

| Árbol | Cubierta | Altura | Ø | Qué hay | Cúpulas |
| --- | --- | --- | --- | --- | --- |
| A01 (0, 0), 52 m, a la derecha | N1 | 10,5 m | 20 m | El comedor: 6 mesas redondas, 24 sillas | — |
| | N2 | 19 m | 22 m | Talleres; el gran invernadero Ø 21; el cáliz de la cascada | V03, V04, inv-A01 |
| | N3 | 28,5 m | 19 m | Sala de reunión | V05 especial, V06, V07, crianza |
| | N4 | 35,5 m | 20 m | Biblioteca | V08 especial, V09, V10 |
| A02 (−68, 1), 43 m, a la izquierda | N1 / N2 / N3 | 15 / 21,5 / 30 m | 19 / 16 / 17 m | Despensa; huerto; miradores | V11–V13, inv-A02; V14 especial, V15, V01; V16, V02 |
| A03 (−40, −3), 21 m, en medio | N1 | 11,5 m | 12 m | Salud | V17, V18 |

**18 viviendas** (N2 dibuja menos cúpulas y más grandes; las mismas 64 plazas): 2 compactas, 2 estándar, 11 amplias y
3 especiales de 4 camas, cúpulas bajas de costillas doradas finas. Por fuera, cada una enseña **su sala pintada por dentro
del cristal** (la «ficción del interior»: la sala de verdad, `residencias_salas.py`, desenrollada en un panorama de Cycles,
`ficciones/vivienda.jpg`, sobre una concha que mira hacia dentro y solo se ve desde fuera); la de verdad se carga al entrar.
**Pasarelas** curvas de 3,6 m con su propia flecha (A02-N1–A03-N1–A01-N1 abajo, A02-N2–A01-N2 y A02-N3–A01-N4 arriba),
**dos hojas solares** azules sobre las copas, la **cascada** azul que cae del cáliz bajo la cubierta del invernadero a un
estanque pequeño (sin arroyo), copas de paraguas en lóbulos que se inclinan al norte (la planta deja ver las cúpulas del sur),
árboles de pie sobre una **campana de raíces**, y por debajo cada cubierta y cada cúpula oscuras con un abanico de ramas
claras encendidas (la vista desde abajo).

**Nuestro**: cómo se sube (N2 no dibuja escalera): del suelo a A01-N1, un caracol **escondido dentro de la campana de raíces**
de A01 alrededor de su núcleo delgado, con el pie hacia el patio por un hueco entre las raíces (225–275°); de ahí arriba,
caracoles ceñidos al tronco (A01: 5–7 m y 4,6–6,6 m; A02: 3,4–5,2 m) para que quede un anillo libre hasta las cúpulas; ningún
mueble donde sale o llega una escalera y ninguna rama a la altura de la cabeza sobre una cubierta. Qué vivienda va a cada lado;
los muebles; el sitio. Fuera: BIO-001 y el ascensor de S08.

**Quién vive dónde** (`jornada-sabana.ts`, nuestro): 24 en las Residencias (la familia de Ducristin, Gallarle y Neo junta, en
V02; los demás, uno por vivienda y luego un segundo en las que tienen más camas) y comen en su comedor; los otros 9 en la
residencia de la Matriz (sus 9 camas, la cabecera al cristal de la cápsula colgante C) y comen en su cocina (la cápsula
colgante B, 4 mesas de 3). Cada uno tiene su cama y su silla (`CAMAS_*`/`ASIENTOS_*` del plano), y van andando.

**Cómo se hizo.** `tools/blender/residencias_comunitarias.py` (tablas `ARBOLES`, `PISOS`, `TIPOS`, `MODULOS`, `PUENTES`,
`HOJAS`; una función por lámina); el plano, `data/residencias-plano.ts` (las cubiertas y cada balcón son pisos a la misma
altura: se pasa de uno al otro); `domain/residencias.ts` (+ prueba). Se revisó sección por sección contra su lámina:
árboles (S02/S03, dos rondas), cubiertas y puentes contra la imagen original, módulo e interior (S04), comedor (S12).
Vista completa contra la imagen original (vista `iso`, su misma cámara: A01 a la derecha, A02 a la izquierda, desde 4 m de
alto): las copas pasan a ser paraguas planos por encima de la cubierta más alta (sus ramas nacen sobre ella, sin cortar el
paso), troncos de higuera clara como los de la imagen y los bajos de las cubiertas dorados.

**Una imagen por vista** (Berón 2026-12-21: «sería ideal una imagen por vista y con mismos ángulos»; y en cada revisión la
lista completa de diferencias, hasta 6 vueltas por modelo). `-- vistas <dir> <vista> [grupos]` pinta cada vista con la
cámara de su lámina (tabla `VISTAS`: alzados de A01/A02/A03 y sección de S03, planta, módulo e interior de S04, comedor e
invernadero de S12, vista completa de la imagen original) y `par()` pone el recorte de la lámina y el render al mismo
tamaño. Variables: `PX` (resolución), `MUESTRAS` (EEVEE; 4–6 en las salas, que tardan 20 min), `SIN_COPA=1` (planta sin
copas, suelo claro y sin sombras). Seis vueltas: copas como cúpula de matas redondas más anchas que las cubiertas (la imagen
manda sobre el Ø copa de la tabla), raíces de contrafuerte más abiertas, trenzas del tronco, hojas solares sobre la copa,
cápsulas de vidrio claro con anillo de coronación y barandilla dorada gruesa, interiores con zócalo, cocinita y plantas,
invernadero con bancales desbordados y cortinas verdes, comedor con glicinas y vetas cian. La planta ilustrada de S03 no
cuadra con su tabla de coordenadas (el dossier dice que manda la tabla): se deja la tabla.

**Comedor abierto, torre de escalera y planta de S03** (Berón 2026-12-21, tras ver las vistas: sacar la escalera del
comedor, pared de madera y cama doble en el interior, y la planta como la dibuja S03, porque «las medidas son orientativas»).
Los árboles están donde los dibuja la planta: A02 (−39,5, −7,2) al oeste y A03 (35,9, 17,2) al este (antes, la tabla del
dossier). Del suelo a A01-N1 y de ahí a A01-N2 se sube por una torre propia (`TORRE`: S08 «rampa espiral integrada», una
columna viva a 17,4 m de A01 hacia 165°, escalera de 2,2 m de ancho, pie mirando al patio) con un rellano a cada cubierta;
las escaleras de más arriba y las de A02 y A03 siguen alrededor del tronco. El comedor queda abierto como en S12: el estanque
de luz alrededor del tronco y dos anillos de mesas. Las ramas que sostienen cubiertas y cápsulas salen del tronco por encima
de la cabeza de quien está en la cubierta de abajo (`arranque`), y sobre el techo del comedor. Interior (S04): pared de madera
hasta 2,4 m con ventanal sobre las camas, cama doble a la izquierda y cocina a la derecha.


**Interiores aparte, idénticos a su lámina** (Berón 2026-12-21 21:32: «ir en bucle por cada interior… por componente para que
quede idéntico… las medidas, aforo y demás descripciones teóricas no son relevantes… si un diseño difiere entre plantillas toma
el más rico»; 21:52: «son mundos aparte… una escena de solo exterior con interiores ficticios… y una escena de solo interior con
exterior ficticio»). `tools/blender/residencias_salas.py` levanta cada sala sola, con la sabana pintada alrededor (acacias de
copa plana, colinas azules), y la pinta con la cámara de su lámina (`-- sala <dir> [dormitorio,comedor,huerto]`, ~1–4 min):
dormitorio = S13 «vista interior general» (más rica que S04: ventanal orgánico, hornacina con el árbol de agua, cama sobre
tarima, cama de día, mesa con orbe, estanque, estantes en el tronco), comedor = S14 «comedor y convivencia» (troncos vivos en
arco, bóveda de madera, el árbol de agua: columna blanca-azul sobre su barra redonda y copa de ramas de luz bajo la bóveda,
mesas con sillones de tonel, sofás), huerto = S06 «interiores de referencia» (árbol dorado que sostiene la cúpula, agua azul
bajando por el tronco a la mesa redonda de macetas, torres de cultivo, bancos curvos de macetas blancas, glicinias). Materiales
de S17 añadidos al kit en tiempo de ejecución: `dorada` (madera viva #D8A24C con veta), `tarima`, `pavimento`, `trenzado`,
`agualuz`/`nucleo` (agua que brilla), `calidez` (lámparas), `cristal`. Seis vueltas por sala con su lista de diferencias por
componente; `-- exportar <dir>` deja cada sala en `public/modelos/residencias-<sala>.glb.gz`.

**Se entra en ellas** (Berón 20:50, para todos los edificios: «para realmente ver e interactuar con el interior 3d es necesario
entrar en el árbol»): en cualquiera de las 24 viviendas el botón naranja ofrece «Entrar: La vivienda» (S13), en la cubierta del
comedor de A01 «El comedor del árbol de agua» (S14) y en los dos invernaderos «El invernadero» (S06); también desde el Mapa,
«Interiores». La sala es otra escena (`salas-interiores.ts`, `escena-interior.ts`): solo ella, la sabana pintada tras el cristal,
la luz de la hora; se anda por su suelo, los muebles grandes paran y la cámara no sale de los muros. «Salir» vuelve a donde estaba.
(Desde el 2026-12-26: una sola entrada y una sola salida por edificio, y entre salas se anda; [../edificios-arbol/README.md](../edificios-arbol/README.md).)

**Tercera tanda: siete salas, en bucles por vista** (Berón 2026-12-22 05:16: «cada edificio tendrá su interior como si fuese una
escena aparte… cada que se tiene una vista de un plano se modela y revisa, se apuntan los arreglos, se arregla y se vuelve a
revisar… hasta 10 iteraciones por vista… lo primordial es máxima similitud modelo/diseño»; 07:01 mandó las láminas nuevas
N1–N5, en [referencias/residencias](referencias/residencias/)). Cada vista de cada lámina tiene su cámara en `VISTAS` de
`residencias_salas.py` (iso, planta, techo, los cuatro alzados como «rollo» cilíndrico de Cycles desde el centro, sección):

| Sala (GLB `residencias-<k>`) | Lámina | Bucles | Puerta en el exterior |
|---|---|---|---|
| `vivienda`: la cápsula de cúpula de 9 m | S04 | 10 por vista | las viviendas de 4,4 y 5,9 m |
| `dormitorio`: la vivienda grande (contorno irregular, cama sobre alfombra redonda, baño de cristal, árbol de agua) | N1 (sustituye a S13) | 6 | las viviendas de 7,4 m o más |
| `cocina`: isla de estantes con palmera de cristal, fogones, horno de cúpula | N3 | 9 | cubierta A01-N2 |
| `salon`: sofá curvo, sillas huevo, rosetón | N4 | 10 | A01-N3 y A02-N1 |
| `bano`: lavabo doble, ducha de cristal, bañera exenta, flor de luz | N5 | 9 | A02-N2 y A03-N1 |
| `comedor` | S14 | (tanda 2) | A01-N1 |
| `huerto`: rehecho como el corte de S06 (plataforma sobre el árbol, árbol en Y que vierte su copa al depósito, 8 zonas) | S06 | 6 | los dos invernaderos |
| `crianza`: cúpula baja de 24 × 20 m sobre planta de cuatro lóbulos, árbol de agua en el núcleo (7), seis zonas en óvalos de bordillo dorado (alcobas con dosel, juego con casita del árbol, puente y tobogán, estudio con globos de luz, talleres con cristales morados, salud con burbuja de cristal, convivencia con pecera, nido, percha y cueva), galería sobre arcos | S15 (vista general, corte, planta y las cuatro zonas) | 6 | la cápsula de crianza |

Las funciones de S05 (salón, cocina, baño comunes) quedan en N3–N5 y S14. Las salas de
hojas (huerto) se pintan en Cycles (`CYCLES_SALA`, ~8 s la vista en vez de ~10 min en EEVEE por software).
`-- obstaculos <ts>` deja en `data/residencias-obstaculos.ts` las celdas de 0,2 m donde algo se alza entre la rodilla y la
cabeza, y la llegada de cada sala (junto a su puerta); la prueba exige que desde ella se llegue al otro lado de la sala. Por eso
la cama de N1 está 0,25 m más lejos de la pared que en el dibujo y las mesas del anillo del huerto solo llevan sillas al sur.
Capturas: project-files/capturas/residencias/tanda3/.

**El exterior de N2, en bucles por vista** (misma tanda; Berón 07:01 mandó N2). `-- vistas <dir> frente,espalda,lado-noreste,
lado-suroeste,planta,abajo,tres-cuartos`: cada vista con la cámara de su recuadro de N2 (frente, espalda, planta y desde abajo
ortográficas; los dos laterales y la 3/4 en perspectiva, ojo, blanco y lente ajustados por mínimos cuadrados a dónde dibuja la
lámina el pie de cada tronco, la cima de cada copa, la cascada y las hojas), de noche sobre blanco (`NOCHE`, película
transparente). Frente: 9 bucles; las otras seis: 6. Lo que aún difiere: más cúpulas a la vista que en N2; copas en grumos
más que en pisos planos; raíces menos fundidas que la campana de N2; desde abajo se ven los discos de las cúpulas donde N2
dibuja ramas claras; en la planta las cúpulas del sur quedan más al sur que en la lámina.

## El Centro de Convivencia, el quinto edificio-árbol (2026-12-21)

Berón mandó el dossier SAB-005 V1.1 y luego las láminas (en `docs/design/referencias/convivencia/`: `original.jpg` es la imagen base
aprobada y manda; `vistas.jpg`, S01–S04, las 15 salas S04-R01 … S07-R03, S08 puentes, S09 cubiertas y S10–S16). El huerto
S07-R03, el puente tipo S08 y la cubierta tipo S09 llegaron el 2026-12-22 (tercera tanda).

- **Dos escenas** («son mundos aparte»): el exterior (`tools/blender/centro_convivencia.py`) y las salas (`tools/blender/convivencia_salas.py`),
  que no tienen que encajar.
- **Exterior**: tres árboles colosales (oeste, centro, este; 35–43 m) con copas de lóbulos y flor violeta; cubiertas en lóbulos a
  N1 10,5 m, N2 16,5, N3 21,5, N4 26 y N5 30,5; el anfiteatro cubierto (membrana violeta y arcos de oro) como protagonista en N1;
  cúpulas de cristal a los lados; el árbol de agua BIO-001 (ramas hacia arriba, el tronco sigue como río vertical por los
  huecos alineados hasta el lago); pilares vivos en Y con arcos, faroles, banderas violetas y lianas.
- **Andar**: del suelo a N2 (la plaza), de N2 a N3 y de N3 a N4 por tres escaleras rectas (`ESCALERAS`, sendas del plano).
  El sitio, (-150, -300), al suroeste del centro; `domain/convivencia.ts`, sitios del Mapa `convivencia:entrada|plaza|agua|oeste|salas|n3|pabellon`.
- **Salas** (interior): una cáscara común (planta en huevo, más ancha del lado de las ventanas, con hombros curvos hacia
  el cuello de la puerta; postes como troncos en Y con musgo, ventanas de dos ojivas y tres círculos, nichos hundidos con
  línea de luz, tarima con flor de líneas doradas, techo de 8 pétalos traslúcido) amueblada según su lámina: pintura,
  cerámica, música, danza, teatro, juegos, lectura, reuniones, meditación, comedor, cocina, degustación, jardín y jardín
  sensorial. Se pintan los nueve planos de cada lámina con su misma cámara (iso, planta, techo, suelo, estructura y las
  cuatro paredes). Se entra por el cargador común de salas; los muebles paran y dejan paso hasta el fondo (prueba).
- **Segunda tanda** (Berón 2026-12-22, hasta 10 vueltas por plano): cáscara rehecha (14 vueltas), muebles a la escala
  gruesa de las láminas, jardines con sendero, río e isla de flores; exterior con luz cálida, cúpula volcada hacia
  delante, árbol de agua cian y troncos con cintura.
- Revisión: rondas y lo que aún difiere en [convivencia-revision.md](../edificios-arbol/convivencia-revision.md).

## Los humanos y su jornada (2026-12-20)

Berón 2026-12-20: «agrega a los humanos a la nueva sabana, imagino que allí no podrán realizar jornadas?». Sí pueden: con
el centro de entrenamiento y la escuela la sabana tiene dónde entrenar y dónde trabajar. Los 33 humanos del santuario 1
(`STAFF`, cada uno con su modelo de Blender) hacen el día del 1 (`WORKDAY`: desayuno 7, entrenamiento 8 y 14, tareas 9,
12 y 15, comida 11, libre 16, dormir 22) con la jornada diaria aleatoria común (D148: cada día otra sala, mezclados):

| Bloque | Dónde | Qué se les ve hacer |
| --- | --- | --- |
| Entrenamiento | centro: yoga (8), planta alta de yoga (5), meditación (8), gimnasio (8) y su disco (8), artes marciales (6) y su disco (6), tatami (4) | la clase de yoga pasa las asanas a la vez (14 s cada una), meditan en loto, fuerza (sentadilla, peso muerto, dominadas, swing, plancha, curl), guardia y golpes |
| Tareas | escuela: química, física y biología (6), biblioteca (8), aula (4), terraza de investigación (4), observatorio (5) | de pie en los laboratorios y el observatorio, sentados estudiando |
| Libre | miradores, jardín colgante, terrazas del este, de las velas, de la biblioteca y de estudio | mirar la llanura, estudiar |
| Desayuno y comida | en casa: el comedor de las Residencias o la cocina comunitaria de la Matriz (2026-12-21) | sentados en su silla |
| Dormir | en casa: su vivienda de las Residencias o su cama en la residencia de la Matriz (2026-12-21) | tumbados en su cama |

Lo fijo: Sadhguru da yoga y en las tareas medita; la Magnate enseña en la biblioteca; Neo va al aula y entrena en el
tatami. Entre paréntesis, los aforos (nuestros: lo que cabe con 1,2 m entre uno y otro; la prueba lo comprueba).

**Sin teletransportes**: corren a su sitio a la carrera (D47) por los caminos de verdad de cada edificio
(`caminos.ts`): la escalera de caracol o la rampa, los puentes y cada piso rodeando muebles, troncos y barandillas (A*
sobre lo que `piso` deja pisar); de un edificio al otro, bajan, cruzan la llanura y suben. La prueba recorre cada camino
cada 25 cm: lo que se anda es lo que se pisa. Mapa: «Personajes» lleva junto a cada uno («Ahora en la biblioteca»).

Nuestro y pendiente: los animales no los tratan aún (van casi siempre a 24 m o más, sobre las acacias).
