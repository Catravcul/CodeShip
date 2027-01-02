# Centro de Alimentación (SAB-006): revisión contra las láminas

Bucle de Berón (2026-12-25: «pase bucles sin límite hasta crear un modelo fiel al diseño»): modelar, pintar con la cámara
de la lámina, lista completa de diferencias, arreglar, repetir. Aquí queda qué se decidió, en qué se contradicen las
láminas y lo que aún difiere. El paquete (`SAB-006_Paquete_Blender`, en Documentos del PC de Berón) no se toca: se trabaja
sobre una copia. Las comparaciones (lámina arriba o a la izquierda, render abajo o a la derecha, una imagen por vista) se
vuelven a sacar con las órdenes del final.

## Láminas

`00_Plantilla_original_V03.png` (manda: vista principal, frontal, posterior, dos laterales, cenital e inferior), S03-C a
S08-A (una lámina por sala: planta, cuatro alzados A–D, dos isométricas y, en algunas, techo y suelo), S09-B (núcleo
vertical) y S11-K (plantas por nivel). `INDICE.csv` las lista. `PROMPT_CODEX.md` y los `.docx` son documentación del
paquete, no órdenes.

## Exterior (`tools/blender/sab006.py`, 32 vueltas)

Ejes: x al este, y al norte, el frente (la manzana y el lago) al sur. Tres manzanos: A detrás (0, 25) y B, C delante
(∓30, −8). Niveles: N0 16,6 m, N1 26, N2 31,5 y N3 36,5. Grupos con su nivel de detalle: `arbolA|B|C`, `lobuloA|B|C` (las
dos terrazas de cada árbol), `centro` (salón, invernaderos, mirador y ascensor), `cubierta` (membrana, manzana y hojas
solares) y `agua` (cascada y lago).

Hecho, vuelta a vuelta: troncos gruesos con raíces largas y arcos vivos de tronco a tronco; terrazas N0 y N1 con barandal,
mesas, palmeras, glicinas y lianas; entre las dos, el pabellón de acero con sus depósitos; cúpulas de invernadero a tres
alturas; la membrana de cristal con nervios de oro que nace en la manzana y se abre hacia los lados; la manzana roja con su
marco de oro y su hoja; la cascada que cae de su pie al lago de rocas; cuatro hojas solares azules sobre tallos de oro;
copas anchas y planas con manzanas rojas y amarillas; el caracol de subida bajo el salón y el tubo de cristal del ascensor.

### Donde las láminas se contradicen (y qué se siguió)

- **Tamaño de las terrazas**: la vista principal las dibuja anchas (radio de unos 19 m la baja y 15 la alta); la frontal
  y la inferior, de 12 o 13 m. Manda la principal, que es la más rica: 19 y 15.
- **Orden de los árboles en las laterales**: las dos laterales ponen el árbol grande en medio y uno menor detrás, lo que
  no sale de ninguna planta con dos árboles delante y uno detrás. Se sigue la planta (frontal, posterior, cenital e
  inferior coinciden en ella).
- **Cenital**: es un esquema (cuatro pétalos solares en cruz con la manzana en medio). En el modelo las hojas están donde
  las pone la vista principal, y desde arriba se ven las copas.
- **Hojas solares**: en la frontal son bajas y cortas; en la principal, altas, sobre tallos. Manda la principal.
- **Árbol de detrás en la principal**: está corrido a la derecha y su copa es mayor de lo que da una proyección con los
  otros dos. Se centró, como en la frontal y la posterior.
- **Medidas del dossier** (provisionales, «no cierran»): 108 × 108 m y 85 m de alto, niveles a 22, 29, 36 y 43 m. Con la
  frontal a 108 m de ancho, la imagen da 58 m de alto y la primera terraza a 17: manda la imagen (111 × 90 × 60 m).
  Desde el 2026-12-27 el modelo sale al doble (`ESCALA`, 222 × 180 × 120 m), con los muebles a su tamaño.
- **Altura de las copas**: la frontal y la posterior las ponen unos 3 m más altas que la principal; se quedaron entre las
  dos (centro de copa a 41 m delante y 51,5 detrás).

### Aún difiere

- Los troncos son una trenza (cuatro tallos gruesos giran a un lado y cuatro al otro, por encima y por debajo, con el
  corazón oscuro en los rombos), las raíces bajan en campana y, desde la vuelta 23, entre ellas corre por el suelo una
  maraña de raíces finas y claras con musgo y helechos. Las de la lámina se entrelazan más entre sí.
- La membrana (vueltas 23 y 24) es una capucha: su cresta, a 39,5 m detrás de la manzana, es el pico de la frontal; su
  contorno cae del pico a las puntas (a 33 m, junto al tallo de las hojas solares) sin hundirse entre ellos, y su piel es
  un nácar azulado, menos transparente. El borde bajo sube recto del pie a la punta, como en la principal; en la frontal
  de la lámina hace una ese pegada a la manzana. Vuelta 33: ampliadas, las dos láminas lo dibujan recto de la punta al
  costado bajo del marco, así que se queda recto (probado subiendo junto a la manzana: tapaba menos terraza pero la
  membrana quedaba en visera plana). Sus puntas bajan 2,4 m (a 30,6) y la cresta sube 2,4 (a 40,4): en la principal la
  cresta queda a 0,4 manzanas sobre las puntas (la lámina, 0,6) y las puntas a un cuarto de manzana sobre su borde
  alto (la lámina, a ras). Más bajas no caben: rozan la cabeza en la terraza alta. Más adelantadas (probado, 6 m) la
  piel pasa por delante del marco de la manzana y lo tapa.
- El marco de la manzana (vuelta 33) es oro amarillo vivo (`ORO_MARCO`), como en las láminas; el resto del oro sigue
  siendo la madera dorada, más cálida.
- Las copas (vuelta 24) llevan racimos que cuelgan por el borde, como las cabezas redondas de la principal; las de la
  lámina dejan ver más ramas entre racimo y racimo. Los del árbol de atrás que caían delante de la cúpula grande van
  altos (vuelta 25): en la principal la cúpula se ve entera, con el tronco y sus ramas detrás. Los de los dos árboles
  de delante van altos por el frente y los lados (vuelta 28, `cae = -0.15` donde `sin(a) < 0.3`): la copa queda
  despegada de su terraza alta y se ven el tronco, las ramas que la llevan y la cúpula pequeña, como en la principal
  y la frontal; por detrás siguen colgando.
- Bajo la terraza baja de cada árbol hay un cuenco de madera dorada (vuelta 29, `cuenco`): el tronco se abre hacia
  él, y por debajo es una rueda de dieciséis radios y cuatro aros, como en la principal y la inferior. Tapa los
  radios rectos de la losa y el arranque de las ménsulas. Solo en N0: bajo N1 está el piso de las salas.
- La cascada (vuelta 30) cae en columna y solo se abre al llegar al estanque, hasta unos 5 m: la frontal la dibuja
  en abanico hasta abajo y la principal, que manda, en columna; hasta entonces se abría a 7 m. El jardín del estanque
  y del claro lleva macizos redondos de verde bajo las hojas (`macizo`) y cuatro palmeras detrás del estanque, como
  en la principal. Las piedras llevan el tono rosado de la lámina (vuelta 31, `roca_calida`); siguen talladas, y las de
  la lámina son redondas. Desde la vuelta 33 las del estanque y sus saltos son cantos rodados (`canto`: una bola con
  bultos suaves, más clara por arriba, con el musgo pintado en la misma piel; 320 caras de cerca y 80 de lejos: en el
  juego, con 80 y el musgo en otro material, de cerca se veían talladas), la mitad más grandes (4,2 a 6,2 m),
  y se tocan como en la principal; las del arroyo siguen talladas.
- Las hojas solares (vuelta 31) llevan el borde en cinco lóbulos por lado, un nervio a cada muesca, el nervio central
  grueso y un tallo dorado recio que se abre como una trompeta donde empieza la hoja, como en la principal y la frontal.
- Las hojas solares son azules también por debajo (las laterales las enseñan así).
- La madera dorada, el acero, el lago y la membrana llevan textura (veta, cepillado, ondas, nácar); el trazo de contorno
  y los brillos pintados de la ilustración no se imitan.
- En la posterior de la lámina no se ven depósitos entre las terrazas; aquí el pabellón da toda la vuelta.
- En las laterales de la lámina la membrana sale unos 12 m por delante de las terrazas, como una concha sobre la
  cascada, y las copas quedan muy por encima; aquí la copa del árbol de delante la tapa en parte (la frontal y la
  principal ponen las copas a esta altura, y mandan).
- La principal dibuja una sola cúpula grande detrás de la membrana; la frontal y la posterior, dos pequeñas en la
  terraza alta. Desde la vuelta 24 hay las dos cosas, que es lo más rico: al oeste, la grande de la principal (15 m de
  ancho, sobre su tambor de cristal y su propio anillo de terraza, unido a la terraza alta), y al este, la pequeña.
- La inferior de la lámina une los tres discos con galerías curvas acristaladas; aquí los unen las pasarelas y los discos
  de los invernaderos.
- La cenital y la inferior se pintan con un encuadre mayor que el de la lámina: el modelo es más hondo (el lago queda
  delante, como en la principal) y con el encuadre de la lámina se cortaba.
- Paneles de la plantilla que no se compararon: plantas, esquema de componentes y leyenda.

## Salas (`tools/blender/sab006_salas.py`, 22 vueltas)

Once salas redondas, cada una un GLB y una escena aparte (`sab-006-<sala>.glb.gz`): no se dibujan desde el exterior ni el
exterior desde ellas. Todas comparten la envolvente de las láminas: doce vanos de arco dorado sobre pilares en Y, radio
11,3 m, cristal azul, y en medio el tronco vivo en su jardinera (en la cocina, la columna dorada). Se entra por la puerta
del sur (270° del plano).

| Sala | Lámina | Nivel | En el edificio |
| --- | --- | --- | --- |
| Comedor comunitario multiespecie | S07-A | N0 | árbol B |
| Distribución alimentaria | S07-B | N0 | árbol C |
| Almacén general | S06-C | N0 | árbol A |
| Escuela gastronómica | S04-A | N1 | árbol B |
| Preparación | S04-B | N1 | árbol C |
| Cocina profesional nocturna | S03-C | N1 | árbol A |
| Procesamiento | S05-A | N1 | invernadero oeste |
| Conservación | S06-B | N1 | invernadero este |
| Laboratorio nutricional | S05-B | N2 | invernadero de B |
| Cámara frigorífica | S06-A | N2 | invernadero de C |
| Invernadero complementario | S08-A | N3 | cúpula grande de la terraza alta |

El reparto por niveles sale de S11-K (N0 comedor, N1 cocina y escuela, N2 procesamiento y conservación, N3 invernaderos);
lo que S11-K no nombra se puso junto a lo suyo.

### Decisiones

- **Los alzados están aplastados**: dibujan los doce vanos desiguales y más bajos de lo que da la planta. No se pueden
  calcar; cada sala lleva su altura de muro (`altos`) y su encuadre (`grados`) para que los muebles casen con su alzado.
- **Manda el alzado en los muros y la planta en el suelo**: lo que va contra el muro sigue al alzado de su lado; las islas,
  mesas y canteros siguen a la planta. Donde chocan (por ejemplo, los depósitos de conservación), gana el alzado.
- **Muebles más hondos que en la realidad y separados del muro** (`FONDO` 2,0 y `SEP` 0,7): las plantas los dibujan así
  de grandes y con un paso detrás. Al separarlos se estrechan lo justo para seguir entre sus dos pilares, como en el
  alzado. El comedor no se separa (`sep=0`): sus sofás ya van sueltos.
- **Las islas, a la medida de la planta**: unos 5 m del medio y 1,5 de fondo (antes, más hondas y pegadas al árbol).
- **Una puerta a 270° siempre**, aunque la lámina la tape con el corte de la isométrica: hace falta para entrar y salir.
- **Las isométricas de la lámina cortan el muro**: el render lo corta igual (más bajo delante) y deja la puerta.
- **La cocina es de noche y más alta** (S03-C): cristal oscuro, suelo gris con aros de oro, encimeras con canto de oro y
  la columna dorada hasta su aro de luz a 7,2 m. Su isométrica corta la sala por la mitad (medio muro entero detrás, nada
  delante) y mira desde 20°: el render hace lo mismo.
- **Procesamiento**: las marmitas son más altas que una persona, con su campana encima, y van metidas en la sala, igual
  que la cinta con la envasadora, el puesto de lavado y la mesa de control (planta e isométrica). El alzado A no dibuja
  puerta entre las marmitas y la planta sí: se dejó la puerta.
- **Escuela**: los seis puestos son rectos, perpendiculares al radio. **Comedor**: sillas con respaldo.
- **La cámara frigorífica** lleva vanos grises sin cristal al cielo, techo de paneles con las barras de luz y el evaporador.

### Aún difiere

- Los pilares (vuelta 13) son finos, de 0,4 m, sobre un pie en campana, como en los alzados; el brote verde de la
  horquilla es aquí un ramo de hiedra.
- Vanos (vuelta 15, según los alzados de S07-A, los más claros): las dos ramas de cada arco nacen de dentro del tronco,
  como una horquilla, y no apoyadas en él; el ventanal lleva un travesaño a media altura, dos ramas que salen del centro
  del alféizar y se abren hasta el arco, y un poste bajo el travesaño a cada cuarto; en la horquilla, un brote mayor
  con su fruto verde. En el comedor la lámina pone el alféizar más bajo (0,4 m) que en las demás salas; aquí va a 0,8 m
  en todas.
- Vuelta 16: cada rama de un arco baja dentro de su tronco y lo engruesa (antes hacían una V sobre un poste fino). El
  comedor lleva los sofás de la planta y la isométrica: gruesos, en C, de espaldas a una maceta en su hueco, y los
  dispensadores de B y D en pareja. En distribución las pantallas van sobre su pedestal, como en los alzados.
- Vuelta 21: en el muro A del invernadero la pantalla grande va de pie sobre su mueble, con una hoja dibujada, y el
  estante se llena de lechugas en sus cajas (`cargar`, carga «lechugas»), como en el alzado.
- Vuelta 20: los canteros del invernadero van entre 4,75 y 7,7 m del centro (la planta los pone entre 4,8 y 7,9);
  llegaban a 8,4 m y detrás no cabía un cuerpo, así que el pasillo junto al muro no se podía andar (aviso de la
  revisión de la décima tanda: solo se alcanzaba el 81 % del suelo libre). Con un cuerpo de 0,35 m se llega ahora al
  95 %; lo que queda son rendijas entre los muebles y el muro.
- Vuelta 19: la cúpula del invernadero sigue a su lámina («CÚPULA»): ocho costillas gruesas de la corona a los tacos
  del aro, que se ensanchan al pie, y entre cada dos una costilla menor que baja a la clave de un arco de medio punto
  nacido de sus pies; van en el propio cristal, para verse por dentro y por fuera, con un collarín en la corona. Sube
  8,4 m sobre el aro (`H_CUPULA`; antes 4,6 m y una rejilla fina de dieciséis meridianos y tres anillos). La lámina
  la dibuja casi media esfera (unos 9 m) y la vista «TECHO» solo enseña las ocho costillas gruesas: manda la de
  lado, que es la más rica. La cúpula del exterior no cambia (sigue a la vista principal). Las plantas de los
  canteros quedan dentro de sus cubetas, con el borde claro a la vista y las dos filas separadas, como en la planta.
- Vuelta 18: los cuatro muebles curvos de conservación son vitrinas frías a la altura del pecho (`vitrina_curva`: acero,
  extremos romos, tres ventanas encendidas por cara y tres cristales arriba; ámbar junto al muro A y azul junto al C),
  como en la planta y las isométricas; hasta la vuelta 17 eran mostradores bajos. Las islas del laboratorio llevan los
  extremos romos y una pantalla grande inclinada cada una (`pantallon`, vuelta al centro en las dos del fondo), y los
  mostradores de distribución, los extremos romos.
- Vuelta 17: las islas de la cocina nocturna son las de su planta (una larga de 116° tras la columna y dos de 70°
  delante, de 2,1 m de fondo, con los extremos romos, banda de oro y bandejas anchas de comida) y su columna, de oro más
  claro con las estrías brillantes; las islas de preparación llevan también los extremos romos (`isla(..., redonda=True)`).
  En procesamiento, la barandilla de acero alrededor del árbol y las campanas de las marmitas en cono claro. En el
  comedor, la base de madera de los sofás asoma bajo el cojín y los dispensadores de los lados son anchos.
- El cristal de los vanos es más azul y menos espejo (vuelta 13); el de las láminas lleva además reflejos pintados.
- Las láminas son ilustraciones con contorno y brillo. Desde la vuelta 12 el modelo lleva textura (madera dorada con
  veta, acero cepillado, mármol claro en suelos y encimeras, yeso en techos y muros), con la luz del juego; el contorno y
  los brillos pintados no se imitan.
- Techo (vuelta 13): los nervios son bandas anchas y planas que se abren en trompeta hasta su bloque (una rama redonda
  de ese ancho colgaría hasta la cabeza), el cubo mide 3,5 m, el yeso es rosado y, en las salas de luz fría, malva, con
  una barra corta de luz en cada pétalo; los nervios rectos van a los ejes, como en las láminas. En los techos de ramas
  (escuela), las de la lámina se cruzan de un par a otro; aquí cada par va a sus dos bloques. Los techos de nervios rectos sin luz fría
  (preparación, procesamiento, laboratorio) llevan desde la vuelta 14 una gota de luz cálida en cada trompeta, con el
  extremo grueso hacia el borde, como la lámina del laboratorio.
- Suelo: ocho rayos dorados (cuatro rectos y cuatro diagonales) y dos aros; la lámina «SUELO» pone los aros más adentro
  que las isométricas, y se siguió a estas (el aro pequeño quedaría bajo la jardinera).
- Cada alzado se ve algo más ancho o estrecho que el suyo: es el aplastamiento de arriba.
- Mirado en el juego (vuelta 13), los techos quedaban pardos: allí un techo solo recibe la luz de abajo, que es tenue
  y marrón. Desde la vuelta 14 el yeso de los techos y sus nervios dorados son materiales propios (`techo006`, `orotecho006`) con un brillo suave, que en
  Blender apenas se nota y en el juego los deja claros y rosados como en las láminas.
- Las isométricas de las láminas agrandan los muebles frente a la sala; aquí guardan su medida.
- Preparación: la planta pone dos neveras dobles en B y cubetas en D; se siguieron los alzados (tres neveras; lavado en D).
- Laboratorio: la planta pone tres neveras en A; se siguió el alzado (banco, pantalla grande y una nevera).
- Invernadero (vuelta 14): hojas grandes en los bancales curvos, pocas por bancal, y la jardinera del centro rebosante;
  las de la lámina son hojas enteras y anchas, y aquí son ramos de hiedra agrandados.
- Almacén (vuelta 14): las estanterías curvas son tan altas como hondas (1,8 por 1,4 m), con su tapa clara y más hueco
  entre una y otra; los muebles del muro siguen a los alzados (estantes abiertos) y la planta dibuja cajas cerradas.
- Distribución: las vitrinas del muro son mostradores abiertos; en la lámina, cajas de cristal.
- Comedor (vuelta 13): las dos pantallas del bufé enseñan la campana y la gota, con sus tuberías a los dispensadores, y
  hay mesas con taburetes bajo las ventanas que no tapan los sofás; desde la vuelta 14, un mostrador bajo con dos termos a cada lado.
- En las isométricas y las plantas, el muro cortado lleva ya los dos pasamanos redondos y los bloques de canto romo de
  las láminas, y el tronco cortado es la trompeta alta y hueca. Solo cambia la comparación: en el juego el muro va entero.

## Por dónde se anda (la sabana nueva, sector G3)

`sab006.py` escribe al exportar, en `sab006-grupos.ts`, el plano de pisar (`PLANO_SAB006`), leído de la malla: 17 terrazas
con lo sólido de cada una entre la rodilla y la cabeza (barandales, mesas, pabellones, cúpulas), las pasarelas, los dos
caracoles del salón (del suelo a N0 y de N0 a N1), el caracol que sube a la terraza alta (colgado de una rama del árbol
de atrás, al noroeste, con una pasarela a su pie desde N1 y otra de su cabeza a la terraza), las dos escaleras de N1 a
los invernaderos de B y C y lo sólido del suelo (raíces, rocas y el lago: no se vadea). Donde dos terrazas
de un nivel se solapan no hay barandal (`lente`). `sab006_salas.py` escribe en `sab006-salas.ts` dónde está cada sala
en el edificio, el radio de lo que la guarda (`fuera`: su puerta se ofrece alrededor, en su terraza), sus muebles como
celdas (`ocupado`; los asientos no paran) y el sitio libre junto a su puerta del sur donde se llega.

Lo vigila `src/modules/sabana/domain/edificios.test.ts`: anda a pasos de 15 cm desde la puerta del suelo y tiene que llegar
a las 17 terrazas y a la puerta de las once salas. Esa prueba encontró tres fallos del modelo que las vistas no enseñaban:
el muro del núcleo de cada pabellón se dibujaba en el origen (un tambor en medio del salón), las dos pasarelas largas de
N1 atravesaban las cúpulas de los invernaderos grandes, y el barandal del salón cerraba el paso a la terraza del mirador.

## Choques que encontró el revisor en la cuarta tanda (corregidos en la quinta)

- La gran cúpula del invernadero alto se metía en el tronco del árbol A y su terraza lo atravesaba: va ahora en
  (−12, 17,2), a 14,3 m del tronco, con su anillo de 9 m (queda a 5,3 m del eje; el hueco de la terraza alta es de 5,1).
  La cúpula pequeña del este, que también rozaba el tronco, pasó a (10,4, 20,95).
- Los macizos colgantes del árbol A que caían sobre esa cúpula van por encima de la copa (`cae = -0.2` en `g_arbol`):
  su hoja más baja queda a unos 46 m y el cristal acaba a 43,5.
- Las mesas de ventana del comedor a 30, 150, 210 y 330° se quitaron: caían dentro de los sofás curvos. Los alzados B y
  D dibujan mesa bajo cada ventana y la planta y las isométricas, los sofás con sus jardineras; el suelo sigue a la planta.

## Lo que encontró el revisor en la quinta tanda (corregido en la sexta)

- La cúpula pequeña del este salía de la terraza alta y la barandilla le cruzaba el cristal: tiene ahora su propio
  anillo de terraza, como la grande (centro 10,95, 20,75; cúpula de 5,6 m, anillo de 6,3), unido a la terraza alta sin
  barandal donde se solapan, con su rama del tronco debajo y su entrada en el plano de pisar (`invernadero-altoE`, 17
  terrazas). El anillo queda a 5,45 m del eje del tronco y no llega a la escalera que sube del invernadero del este.
- Los techos brillaban todos del mismo rosa: hay un material de yeso por tinte (`techo006-0` a `-3`: rosado, malva de
  las salas de luz fría, el del comedor y el de distribución), cada uno con el brillo de su color; el techo de la cámara
  fría y sus piezas doradas no brillan.
- Los postes de la estantería curva del almacén van a 9 cm del borde, dentro de sus baldas.
- La rejilla de obstáculos del invernadero se vuelve a sacar en cada exportación (`obstaculos_de` reconstruye la sala);
  no cambió porque crecieron las hojas, que no cuentan como obstáculo, y los bancales y la jardinera guardan su planta.

## Lo que encontró el revisor en la sexta tanda (corregido en la séptima) y la comprobación de choques

La exportación se para si `choques` no da cero (lo añadió la revisión de la séptima tanda).

El anillo de la cúpula pequeña del este quedaba encima de la escalera recta que subía del invernadero del este a la
terraza alta: se subía sin altura libre, atravesando vigas y cristal. Era la tercera tanda seguida en la que mover una
cúpula creaba un choque, porque las vistas no los enseñan y el plano de pisar no mira la altura libre. Desde la vuelta
27 `sab006.py` lleva `choques`, que corre en cada exportación (y sola: `-- choques`) y tiene que dar `CHOQUES 0`:

- el paso de cada escalera, pasarela y caracol: nada duro entre 0,75 y 2,35 m sobre la línea de sus peldaños;
- cada cúpula: nada duro ajeno dentro de su cristal (troncos, ramas, barandales, mesas), ni hojas de una copa;
- cada terraza: ningún tronco fuera de su hueco.

La primera vez dio 13 avisos, varios de antes. Lo que se cambió:

- Las dos escaleras rectas de los invernaderos grandes a la terraza alta pasaban las dos bajo un anillo y salían a través
  de la losa. Se quitan: sube ahora un caracol colgado de una rama del árbol de atrás, fuera del borde de la terraza, al
  noroeste (a 160° del tronco, el lado donde la vista posterior dibuja su escalera), con una pasarela a su pie desde el
  N1 del árbol de atrás y otra de su cabeza a la terraza. La prueba de andar lo sube paso a paso.
- Las escaleras de los invernaderos de B y C a su terraza salían por delante, junto a la punta de la membrana, y la
  atravesaban. Salen ahora rectas desde el borde de su cubierta por el lado de atrás y bajan sobre la propia terraza
  N1, sin mesa donde pisan.
- Un aro de vigas bajo las losas del salón cruzaba su hueco, a la altura de la cabeza sobre los dos caracoles: `losa` ya
  no pone aros dentro del hueco.
- Hojas de las copas de B y C colgaban dentro de cuatro cúpulas: `podar` quita las hojas que caen dentro de un cristal.
- El hueco de las terrazas alrededor de su tronco se queda a 0,9 m (el eje del tronco se mece hasta 0,85 m).
- `arcos_libres` une los huecos de barandal que se solapan (antes, dos huecos solapados dejaban barandal donde no debía).

La cúpula pequeña del este queda medio tapada por la copa del árbol C vista desde delante: la lámina principal tampoco
la enseña por ese lado (se ve en las vistas frontal y posterior).

## Lo que encontró el revisor en la octava tanda (corregido en la novena)

- Cocina y preparación (`sab006_salas.py`, islas con `redonda=True`): cada extremo romo es un cilindro entero centrado en el final de la isla, así que su mitad queda dentro del cuerpo, y la tapa de mármol (z = h) y la franja de oro (z = h − 0,02) caen en el mismo plano que las del cuerpo, con otras UV: pueden parpadear al pasar la cámara. Dibujar solo el medio disco de fuera, o bajar unos milímetros esas tapas.
  Hecho en la novena: `medio()` dibuja solo la mitad de fuera de cada extremo, abierta por su cara plana, en las islas (`isla`, `mostrador`) y en las vitrinas de conservación (`vitrina_curva`); nada del extremo cae ya en los planos del cuerpo.

## Lo que encontró el revisor en la novena tanda (corregido en la décima)

- Se reexportaron los GLB de cocina, preparación, laboratorio, conservación y distribución, pero no `src/modules/lengai/data/sab006-salas.ts`: `exportar` solo lo reescribe si se construyen todas las salas (`len(OBSTACULOS) == len(SALAS)`). Sus rejillas `ocupado` siguen siendo las de los muebles viejos: en el juego se atraviesan las vitrinas curvas de conservación y los extremos y pantallas nuevos, y paran celdas ya vacías. Correr `exportar` con todas las salas (tabla de órdenes) y subir el `sab006-salas.ts` regenerado.
  Hecho en la décima: exportadas todas las salas y subido el archivo regenerado; además `exportar` renueva ya siempre el archivo, también con una sola sala (cambia solo su línea y deja las demás), e imprime `SALAS … renovadas: <salas>`. Al exportar hay que ver en esa línea las salas cuyos muebles cambian.

## Lo que encontró el revisor en la duodécima tanda (corregido en la decimotercera)

- Invernadero, muro A (90°): la pantalla grande no queda «de pie sobre su mueble». Va en `P(90, RS - 0.4)` (a 10,85–10,95 m
  del centro), pero el banco va en `W(90)` (a `RS - 0.75 - SEP`) y `mueble` dobla su fondo con `FONDO`, así que su borde de
  atrás llega a unos 10,23 m: la pantalla flota unos 0,6 m detrás del banco, con el pie a 0,92 m sobre el suelo vacío.
  Arreglo: ponerla en el marco del propio banco (`W(90)`, y ≈ 0,33, z = 0,9, la encimera) o darle un pie. Los obstáculos no
  cambian (va por encima del banco).

Hecho en la decimotercera tanda: la pantalla va en el marco del banco (`W(90)`, y = 0,3, su marco apoyado en la
encimera). Mirada en el juego desde dentro de la sala: queda de pie sobre el banco. Los cuencos de los otros dos árboles
se miraron también desde debajo en el juego, sin nada raro (los cruzan las ramas que ya llevaban la terraza).

En esa misma tanda, una prueba de `edificios.test.ts` (la subida por el caracol de bajo el salón) falló tras exportar:
los macizos nuevos del claro (`macizo`, material duro) contaban como pared en `suelo.ocupado`, que toma lo sólido entre
0,55 y 1,55 m, y uno quedaba sobre el primer peldaño. Los del claro son ahora cojines de menos de 0,5 m (`bajo=True`);
los de la orilla del estanque, entre sus piedras, siguen altos y paran como ellas. **Lo que se añada al suelo del claro
con material duro, por debajo de la rodilla o en `BLANDO`.**

## Lo que encontró el revisor en la decimotercera tanda (corregido en la decimocuarta)

- Exterior, jardín del estanque: una de las cuatro palmeras nuevas sale del agua del arroyo que lo alimenta. La de
  `E(2.1, 1.5, 0.0)` cae en (−14,4, −22,0), a 1,4 m del eje del primer tramo del arroyo (de `E(2.5, 0.96)` a (−17, −13)),
  que allí tiene unos 2,4 m de ancho a cada lado: el tronco se levanta en la lámina de agua, entre las piedras de la
  orilla. Arreglo: moverla (a ≈ 1,9, o k ≈ 1,8) o saltar las palmeras que caigan en la banda de `orilla`.
- Comprobado sin Blender: la orilla del estanque se anda. Del suelo libre entre 1 y 1,6 veces los semiejes del lago, el
  95 % está unido al claro (antes, 97 %); el trozo del sur, un poco al este, baja del 95 % al 71 %, con bolsas cerradas
  entre macizos y piedras.

Hecho en la decimocuarta tanda: la palmera va en `E(1.9, 1.5)`, (−9,2, −20,5), a unos 4 m de la orilla del arroyo; mirada
en el juego desde el estanque, queda en seco detrás de las piedras. Los macizos de la orilla de delante (`sin(a) < 0.1`)
son cojines bajos como los del claro. Medido sobre `suelo.ocupado` con un cuerpo de 0,35 m, entre 1 y 1,6 veces los
semiejes del lago: unido al claro el 97,3 % (antes 96,6 %); por sectores de 45°, el suroeste sube del 83 % al 99 %, el
sur queda en el 89 % y el sureste en el 85 %: lo que cierra ahí son las piedras del borde y las de las cuatro
represas, que la lámina dibuja juntas.

## Lo que encontró el revisor en la decimocuarta tanda (corregido en la decimoquinta)

- Exterior, hojas solares: el tallo nuevo se abre en trompeta (`0.85 - 0.35 * t + 0.6 * t ** 8`) hasta 1,1 m de radio
  justo donde empieza la hoja, que allí mide unos 0,54 m de medio ancho (`w(0)` con `ancho` 7). `tubo` cierra el extremo
  con una tapa plana de seis lados, de cara al tallo: en cada una de las cuatro hojas asoma un disco dorado de unos 2,2 m
  a los lados de su arranque. Arreglo: acabar la trompeta en el medio ancho de la hoja (o abrirla antes y volver a
  estrecharla), y dejar el extremo sin tapa o con más lados.
- Comprobado sin Blender: el 96,8 % de la orilla libre del estanque (entre 1 y 1,6 semiejes) está unido al claro; el
  tramo sur-sureste pasa del 71 % al 95 %.

Hecho en la decimoquinta tanda (vuelta 32 del exterior): el tallo se hincha un poco antes de la hoja y acaba en 0,45 m de
radio, menos que el medio ancho del arranque de la hoja. `CHOQUES 0`.

## Salas, vuelta 23 (decimoquinta tanda)

- El acero de las láminas es plata claro y sus frentes casi blancos; el del modelo salía gris medio. `ACERO_C` y
  `ACERO_M` suben a (0,77, 0,79, 0,84) y (0,94, 0,95, 0,98): cambia el tono de las once salas.
- Estanterías (`estante`): postes de 8 cm y baldas de 6 cm, recios como en los alzados. Ollas con tapa, pomo y asas.
- Cocina, alzado A: dos fogones (`fogon`) con un horno de cristal oscuro encendido en cada frente y sus mandos, un mueble
  estrecho entre los dos, seis ollas recias y campanas altas con faldón, cuello y doble tubo (`campana(..., tubos=2)`).
- Laboratorio, alzado A: la pantalla grande queda de pie sobre su banco, en el marco del banco (colgada de la pared
  flotaba detrás, como la del invernadero); la primera estantería lleva ollas, botes y vidrio, y la tercera es más baja.
- Queda: en el laboratorio, la planta y la isométrica dibujan tres neveras juntas en A y una vitrina verde en B, y los
  alzados (que mandan por ser más ricos) una nevera doble y bancos de máquinas.

## Salas más anchas y comunicadas (decimosexta tanda, 2026-12-26)

Berón entró en el juego: no veía cómo pasar de un piso a otro, chocaba con sillas y mesas y el botón de salir salía en
toda la sala. Medido con los obstáculos del juego, un cuerpo de 2 m (tres personas juntas) solo cubría entre el 3 %
(comedor) y el 75 % del suelo que anda una persona sola.

- **La sala del juego es la de la lámina hecha más ancha** (`HOLGURA` 1,3; el comedor, la cámara fría y el invernadero,
  1,45): la cáscara crece (bahías, puertas y árbol con ella) y cada grupo de muebles conserva su tamaño y se aleja
  (`holgar`): una fila contra el muro sigue igual de cerca de él, y lo demás queda esas veces más lejos del medio. Las
  salas pasan de 22,6 m a 29,4 m (o 32,8 m) de lado a lado. Los alzados se comparan con la sala de la lámina (sin
  ensanchar); la planta y las isométricas enseñan la del juego.
- **Puertas a las salas vecinas** (`PASOS`): por su árbol, arriba (120°) y abajo (60°), y por su nivel (0° y 180°; 90° en
  procesamiento y distribución, que ya la tenían en su lámina). La del sur (270°) es la salida. Comedor ↔ escuela ↔
  laboratorio; distribución ↔ preparación ↔ cámara; almacén ↔ cocina ↔ invernadero; y por niveles, comedor ↔
  distribución, escuela ↔ procesamiento ↔ cocina ↔ conservación ↔ preparación y laboratorio ↔ cámara. Lo que la lámina
  pone ante una de esas puertas (o ante la del sur) se quita.
  (Desde el 2026-12-26 la salida es solo la del comedor, y los pasos son pasillos abiertos: [README.md](README.md).)
- **Las sillas también paran** (antes se atravesaban para dejar paso entre las mesas).
- **Medida final** (`salas-interiores.test.ts`): en las once salas un cuerpo de 2 m va de la salida a todas las puertas
  y cubre del 87 % al 96 % del suelo; lo que queda son rincones entre muebles del muro.
- Para probar otra anchura sin exportar: `$BL --python sab006_salas.py -- obstaculos <copia de sab006-salas.ts> <salas> [holgura]`.
- Queda: las láminas no dibujan estas puertas ni esta anchura; es lo que pide Berón por encima de la lámina.

## Lo que encontró el revisor en la decimosexta tanda

- Por corregir (Blender): `holgar` escala como la envolvente todo grupo de muebles que cruza los dos ejes (su caja pasa de
  −0,5 a 0,5 m en x y en y). Un anillo de mesas y sillas o un mostrador hecho en un solo bloque alrededor del árbol crece
  1,3–1,45 veces en lugar de separarse, contra §2.15 («los muebles conservan su tamaño»). Arreglo: a los grupos que rodean
  el medio, mover cada pieza hacia fuera (como a los demás) en lugar de escalar sus vértices. Mirar el comedor (1,45).
  **Hecho** (2026-12-26): un grupo que rodea el medio se parte en sus muebles sueltos (`racimos`: los trozos cuyas plantas
  se tocan van juntos; una mesa con sus sillas es uno, dos mesas son dos) y cada uno se mueve por su cuenta sin cambiar
  de tamaño. Solo crece con la cáscara lo que es una sola cosa alrededor del árbol. Medido con `HOLGAR_VER=1` (dice qué
  trozos acaban más grandes de como se hicieron): en las once salas, ninguno salvo la barandilla de la jardinera del
  árbol de procesamiento, que crece con su jardinera. En el comedor las mesas ya conservaban su tamaño (cada una es un
  grupo propio); los modelos y los obstáculos no cambian.
- Corregido al fusionar: en SAB-002 la luz de la puerta de cada sala en su terraza quedaba dentro de la sala (el punto del
  catálogo es el de llegada); ahora sale por la misma línea hasta la terraza, dentro del aro donde se ofrece «Entrar».
- Corregido al fusionar: en las salas de varios niveles (`piso`, la Matriz), «Salir» y «Pasar» se ofrecían también en una
  galería encima de su punto; `pasoEn` mira ya la altura de su luz.

## Exterior, vuelta 33 (decimoséptima tanda)

Comparadas la principal y la frontal: el borde bajo y las puntas de la membrana, el marco de la manzana y las piedras del
estanque (arriba, en «Aún difiere», lo que se cambió y lo que se probó y no). Comprobado al exportar: `CHOQUES 0`; el
plano de pisar cambia en el suelo (las piedras, más grandes) y en el borde de las terrazas de los invernaderos B y C
(la punta de la membrana cruza su barandilla 2,4 m más abajo: 133 y 75 celdas más de 6728, en el borde; el anillo se
sigue andando por el otro lado). Peso: 6,42 MB el de lejos (antes 6,50) y 5,14 MB el de cerca (antes 5,11). Mirado en el juego (sabana nueva): la
manzana con su marco amarillo y, junto al estanque, las piedras redondas con su musgo.

Avisos del revisor al fusionarla (piden Blender; el plano del juego está comprobado: el anillo de B y C conserva su
mayor trozo andable para un cuerpo de 2 m, 856 y 791 celdas, en los mismos sectores, y los rellanos de las escaleras
no cambian):
- `racimos` (sab006_salas.py) une los trozos por sus cajas en planta: si en un grupo hay una pieza que rodea el árbol
  (barandilla, mostrador en anillo), su caja cubre el medio y arrastra a su racimo todo lo que hay dentro, que vuelve a
  crecer con la cáscara. Hoy no pasa (`HOLGAR_VER=1`: solo la barandilla de la jardinera), pero se puede colar en otra
  sala. Arreglo: apartar antes lo que rodea el medio, o juntar por la huella y no por la caja.
  **Hecho** (decimoctava tanda): `racimos(..., aparte=rodea)` deja solo, sin juntarlo con nada, cada trozo cuya caja
  rodea el medio; el resto se junta entre sí. Los obstáculos de las once salas salen idénticos.
- `canto` (sab006.py) lee `f.normal` después de mover los vértices llamando solo a `recalc_face_normals`; si no se
  recalculan las normales, el tono claro de arriba y el musgo caen donde miraba la esfera sin deformar. Añadir
  `bm.normal_update()` tras el bucle de vértices y mirar de cerca una piedra aplastada por debajo.
  **Hecho** (decimoctava tanda): añadido; en el juego el musgo queda en lo alto de cada piedra.
- Las piedras del estanque, ahora de 4,2–6,2 m, solo dejan libre 0,12 rad alrededor de cada salto: en el eje corto
  (ry 12) eso es 1,5 m y una piedra vecina puede tapar la cascada y media poza. Hacer el hueco según la piedra
  (`cerca(a, b) < (s / 2 + 2) / (rx * 1.08)`) y mirar los seis saltos.
  **Hecho** (decimoctava tanda): el hueco se mide en metros sobre el borde (de la piedra al medio del salto más
  cercano, no en radianes: en una elipse no valen lo mismo en cada eje). Una piedra a la que le falta sitio se hace tan
  pequeña como quepa (su mitad con sus bultos y los 2 m del salto) y, si quedara en menos de un tercio, no se pone.
  Mirados los seis saltos en el juego (sabana nueva), de frente y desde fuera: los seis se ven enteros con su poza.
  `CHOQUES 0`. Peso: 6,41 MB el de lejos y 5,13 MB el de cerca.
  Queda: en la vista principal las piedras del frente, entre los saltos, salen más pequeñas que las de la lámina, que
  las dibuja grandes y tocándose con el salto en un hueco estrecho; a ese tamaño tapaban el salto en el juego.

## Salas, vuelta 25 (decimoctava tanda)

Comparados otra vez los alzados de distribución, almacén, conservación y la escuela con sus láminas:

- Distribución (S08-B, alzados): las vitrinas del muro eran mostradores abiertos con una visera; la lámina dibuja un
  cuerpo bajo de acero, la bandeja de género bajo una campana alta de cristal con la frente redondeada, y encima una
  lámpara azul claro sobre dos postes. Es `expositor_caja` (las diez del muro; el bufé del comedor sigue con
  `expositor`). Su cuerpo sube hasta 0,72 m: con 0,6 m el plano de lo que estorba (entre la rodilla, 0,55 m, y la
  cabeza) no veía la vitrina, porque el cristal no cuenta, y se la habría atravesado.
- Zócalo: bajo los ventanales, distribución, almacén y conservación llevan en sus láminas una piedra gris clara donde
  las demás salas lo llevan crema. Una sala lo dice con `zocalo=(color)` en `SALAS`; `cascara` lo deja en `ZOCALO`
  para `bahia`.
- Puertas doradas (S04-A, alzado A, y las demás salas que las llevan): las ramas de cada hoja eran palos rectos; la
  lámina las dibuja como una planta, todas curvas (un tallo en ese, una rama hacia la clave y dos hacia fuera), y con
  un travesaño de oro abajo. Las ramas pasan por una curva suave (`rama`, dentro de `puerta_oro`) y adelgazan hacia
  la punta. Solo en el nivel de cerca.
- Pantallas de pie (S08-B y S09-A): `terminal` lleva el marco claro y ancho, una línea de texto y barras de luz que
  suben, y una tira de luz en el pie; admite ancho y altura. El almacén usa `terminal` donde su lámina dibuja pantallas
  sobre un pie (junto a la puerta y junto a los bidones); llevaba `consola`, una caja con la pantalla encima.
- Almacén (S09-A, alzado A): los tres bidones son de esmalte claro con dos aros y un pomo en la tapa, sin luz
  (`bidon(..., palido=True)`); eran de acero con una tira de luz.
- Queda: la lámina de conservación no dibuja puerta donde el juego la necesita (alzado C: en su sitio hay tres arcones
  y una pantalla); el azul de las pantallas es más vivo en las láminas (`PANTALLA` es de todas las salas: no se tocó).

Comprobado: el paso de tres personas no cambia (87 % a 96 % del suelo libre, todas las puertas con paso). Peso de las
salas que cambian: escuela, preparación y procesamiento suben unos 35 KB cada una (las ramas curvas de sus puertas).

Avisos del revisor al fusionar la vuelta 25 de las salas (piden Blender):
- Junto a los saltos, el hueco de las piedras (`hueco < s * 0.5 + 2.0`) cuenta la media piedra sin los bultos de
  `canto`, que la estiran hasta ~1,3 veces, y la lámina de agua se abre a 1,95 m al pie: una piedra de 6 m con dos
  bultos a lo largo de la orilla puede volver a tapar parte de la cascada. Contar `s * 0.5 * 1.35` (o que `canto` diga
  su bulto mayor) frente al ancho mayor del salto.
  **Hecho** (decimonovena tanda): el hueco cuenta `s * 0.675` más los 2 m del salto.
- El travesaño bajo de las puertas doradas (`sab006_salas.py`, un tubo de 0,13 m de radio a 0,13 m de altura de punta a
  punta) cruza también el umbral: se pasa por encima de una barra de oro de 26 cm que el plano no ve (está bajo la
  rodilla). Ponerlo solo bajo cada hoja, o subirlo y adelgazarlo como parte del marco.
  **Hecho** (decimonovena tanda): queda como un umbral bajo y fino (un tubo de 6 cm de radio a 5 cm del suelo).

## Salas, vuelta 26 (decimonovena tanda)

Comparados los alzados C (el de la puerta) de la cámara fría y del comedor, y con ellos las puertas de todas las salas:

- Puertas de acero (todas las láminas, alzado C): eran un marco oscuro y plano en el plano del muro, de 3 m de hojas y
  con el dintel en la clave del arco, de modo que las ramas del arco le cruzaban las esquinas. La lámina dibuja un
  portal que ocupa medio vano, más bajo que la clave, con un marco de tubo claro y grueso de hombros redondos.
  `puerta_acero` es ahora ese portal: sale del muro por delante de las ramas del arco, mide `XF_ACERO` (1,38 m) de
  medio ancho y su tubo llega a nueve décimos de la clave.
- Cámara fría (S06-A, alzado C): los copos de nieve de las hojas y su marco de tubo eran muebles puestos ante la
  puerta, y desde la decimosexta tanda se quitaban con todo lo que queda ante una puerta. Son ya de la puerta
  (`copos=True` en `SALAS`): un copo en cada hoja y una tira de luz al pie.
- Comedor (S07-A, alzado C): junto a la puerta, dos papeleras a la izquierda y dos quioscos a la derecha
  (`papelera`, `quiosco`); eran cuatro armarios iguales. Las jardineras llevan una cabeza de verde bajo las hojas y
  más hojas (`jardinera`): la lámina las dibuja rebosantes.
- Lo que flanquea una puerta ya no se quita al ensanchar la sala: en `holgar`, una cosa fina (hasta 1 m de ancho, con
  lo que la toca) que la lámina pone al lado de la puerta y no delante se corre a lo largo del muro hasta quedar junto
  al portal, una tras otra por cada lado, si cabe en su vano y no hay nada en ese sitio; si no cabe, se quita como
  antes. Lo que ya está libre no se mueve. Antes, en la sala ensanchada, la puerta crecía con la cáscara y alcanzaba a
  las pantallas, papeleras y quioscos de sus lados, que desaparecían todos en el juego. `HOLGAR_VER=1` dice cuántas
  se corren (`CORRIDAS`) y cuáles no caben (`SIN SITIO`, `TOPA`): cámara 2, conservación 1, almacén 2, comedor 3,
  distribución 4, invernadero 3; ninguna se queda sin sitio.
- Lo que se barre ante una puerta de acero es su propio ancho (el portal es más estrecho que la puerta vieja) y un
  palmo más; ante una dorada, como antes.
- Cámara fría: el banco con su pantalla pasa de −2,35 a −2,5 (quedaba dentro de lo que se barre ante la puerta).

Avisos del revisor al fusionar la vuelta 26 de las salas (piden Blender):
- **Puertas de acero bajas**: `h = 0.93 * H_ARCO - 0.33` deja las hojas a 1,87 m y el dintel por debajo a ~1,82 m en
  las salas `BAJOS` (cámara, conservación, comedor, distribución, laboratorio): menos que una persona de 1,85 m, y en
  las salas de K = 1,45 la puerta queda mucho más ancha (~4,4 m) que alta. Poner un mínimo de paso libre
  (`max(2.1, …)`) o subir solo el marco.
  **Hecho** (vigésima tanda): `h = max(2.15, …)` (el dintel queda a 2,10 m por debajo) y la puerta de acero conserva
  el tamaño de la lámina en la sala ensanchada: la cáscara apunta sus vértices (`ACEROS`) y `holgar` la lleva afuera con
  su muro, como a una fila de muebles, en vez de ensancharla. Mide 2,76 m de ancho en todas las salas.
- `fina` (lo fino junto a la puerta) compara la posición ya ensanchada con el ancho de puerta de la lámina: un grupo que
  no va en fila de pared y estaba delante de la puerta puede acabar contando como «al lado» y salvarse. Decidirlo con la
  posición de antes de `holgar`.
  **Hecho** (vigésima tanda): `en_lamina` guarda dónde está todo antes de mover nada, y «al lado» se decide con eso.
- `topa` mira cajas en planta a cualquier altura y también piezas de la misma puerta que aún no han pasado a `fuera`:
  una lámpara colgada o una alfombra bastan para que un quiosco o una papelera se quiten en vez de correrse. Contar solo
  lo que se solapa en altura y llenar `fuera` antes de correr lo fino.
  **Hecho** (vigésima tanda): las cajas llevan su altura, y primero se quita lo que está ante cualquier puerta y solo
  después se corre lo fino.
- Cada puerta hace su pasada y mueve de verdad: lo corrido para una puede caer en el barrido de otra y quitarse después
  (sale como CORRIDAS, no SIN SITIO). Al probar el hueco nuevo, mirar también los barridos de las otras puertas.
  **Hecho** (vigésima tanda): un hueco que barre otra puerta no vale (`OTRA PUERTA` con `HOLGAR_VER=1`).

## Salas, vuelta 27 (vigésima tanda)

- Pantallas (todas las láminas): cada monitor, pantalla grande, consola y analizador muestra algo encendido, y eran
  cristal azul liso. `grafica` les pone dos líneas de texto y cuatro barras que suben, como ya llevaban las pantallas
  de pie; el marco de monitores y consolas es claro y grueso.
- Cámara fría (S06-A, isométricas): los arcones llevan en la base cristales azules bajo cada pozo y en los extremos;
  eran dos rayas de luz sobre acero.
- Estanterías (S09 y las demás): las cajas de `cargar` llevan tapa y etiqueta; eran bloques lisos de color.
- Con la puerta de acero a su tamaño de lámina, lo que la flanquea ya no necesita correrse: solo se corre una cosa en
  conservación (junto a una puerta dorada, que sí crece con su arco).

Avisos del revisor al fusionar la vuelta 27 de las salas (piden Blender):
- `finas` guarda `dentro`, `r0` y `r1` de cada grupo fino para cada puerta antes de mover nada: un quiosco en la
  ventana de dos puertas se corre para la primera y luego otra vez para la segunda con los datos viejos (puede acabar en
  la pared o fuera del vano). Tras correr un grupo, saltar sus otras entradas o recalcularlas desde `cajas`/`m.v`.
- `holgar` toma los vértices de las puertas de acero del `ACEROS` global que llena `cascara`; solo funciona porque
  `construir` llama a las dos seguidas sobre la misma malla. Pasar los tramos de `cascara` a `holgar` (o guardarlos en
  `m`) o comprobar que todos quedan por debajo de `nv0`.

## Salas, vuelta 28, y exterior, vuelta 34 (vigesimoprimera tanda; las vueltas se paran aquí el 26 de diciembre)

Hecho, exportado y comprobado (exterior con `CHOQUES 0`; las once salas con paso de tres personas del 87 % al 96 % y
todas las puertas con paso; `tsc`, `lint:arch` y las dos pruebas tocadas pasan; las 98 vistas de las salas y las
siete del exterior están pintadas y en la galería):

- Pilares de las salas: cada rama del arco acaba en el eje de su tronco y más fina que él, dentro de él (`bahia`,
  `punta`). Acababa al lado del eje y tan gruesa como el tronco, y su extremo plano asomaba bajo la horquilla, sobre
  todo en las salas bajas. Visto en el juego en la sala de distribución.
- Exterior, raíces (`sab006.py`, `g_arbol`): las raíces grandes son un cuarto más gruesas y las menores un quinto,
  como en la vista hero. El plano de pisar del suelo pierde 16 m² de unos 10 800 y no cierra ningún paso (comparado
  celda a celda con el anterior, con una persona y con tres juntas). Pesa 2 KB más.
- Los dos avisos del revisor sobre la vuelta 27. **Hecho**: un grupo fino que ya se corrió para una puerta no se
  vuelve a correr para otra con las medidas viejas (`movidas`, avisa `YA CORRIDA` con `HOLGAR_VER`), y los tramos
  de las puertas de acero viajan en la malla (`m.aceros`) en vez de en una lista del módulo, recortados a `nv0`. Los
  once modelos de las salas salen idénticos byte a byte a los de antes de tocar esto.

Falta:

- Ver el exterior en el juego con las raíces nuevas (solo se ha comprobado en los renders y en el plano de pisar).

Diferencias que siguen apuntadas para las vueltas siguientes:

- Exterior: ver «Exterior, vuelta 35» y «vueltas 36 a 39».
- Salas: en el laboratorio, la cocina, el comedor y el procesamiento hay una puerta donde la lámina dibuja muebles (los
  pasos entre salas obligan); la conservación no dibuja puerta en su alzado C; el azul de `PANTALLA` es más apagado
  que el de las láminas; las isométricas cortan los muros a distinta altura que las láminas.

Para seguir desde otra sesión: rama nueva desde la última `sab-006-<letra>` (trayendo antes `integracion`), en el
worktree `sabana-modelo-3d\CodeShip-sab006`; los renders de cada vuelta están en
`sabana-modelo-3d\sab006-trabajo\renders` (`salas28`, `v35` los últimos) y la fuente de la galería en
`sab006-trabajo\galeria` (se copian los `*-comparacion.jpg` a `galeria\img\<parte>-<vista>.jpg` y se reescribe la
frase de `index.html`).

## Exterior, vuelta 35: el Comandante del Agua, entero (26 de diciembre)

Berón: «el Comandante del Agua que está tras la manzana parece no tener copa». Era verdad: el modelo tenía solo una
columna de agua que acababa en el pie de la manzana. Los cortes A-A y B-B, las dos laterales y S10-C y S10-D dibujan un
árbol de agua entero, y las laterales sacan la membrana por delante de las terrazas, con el tronco de agua debajo.

- **La cubierta sale unos 12 m**: el pie de la membrana pasa de y = −32 a −44,6, su cresta de −24,5 a −36,5 y la manzana
  de −33 a −44,8. La manzana sube 2,5 m: la vista principal mira desde arriba y así cae en el mismo sitio de la lámina.
  Las puntas no se mueven. La membrana es una concha redonda (la altura cae con `t ** 1.7`); era una carpa de lados rectos.
- **El Comandante (`g_comandante`, grupo propio)** está en el lago, 10 m detrás de la manzana y 10 m delante del mirador:
  raíces sobre el agua, tronco de hebras trenzadas y 24 ramas en tres pisos (hasta 13,5 m a los lados y 36 m de alto)
  que se arquean y caen, con flores lilas y gotas. En la principal asoman a los dos lados del marco, como en la lámina.
- **`choques` lo vigila**: ninguna cara del Comandante corta a la manzana, la membrana, las terrazas o los árboles.
- **La manzana** sigue el contorno de la principal (`SILUETA`): dos hombros redondos, el hueco del rabo y el pie estrecho;
  el marco es más fino, y el rabo y la hoja, mayores.
- **El oro** de la madera es más amarillo (el de la lámina mide 222, 180, 62; el del modelo daba 233, 166, 95).
- **Cuencos**: bajo la terraza baja, madera parda con dieciséis ramas doradas que se abren en arco hacia el borde.
- **Mesas** de las terrazas: redondas y doradas, con sus taburetes; eran bancos corridos. Con ellas pasan mejor tres
  personas juntas: el mayor trozo andable sube de 44 a 97 m² en N1 de B y C y de 305 a 381 en N0; ninguna terraza baja
  más de 2 m².
- **Estanque**: cuatro saltos delante, donde los pone la principal, y las piedras repartidas entre ellos a su medida.
- **Raíces** con dedos largos y claros sobre el suelo, más lianas y glicinas, y copas de un verde más amarillo. Los tallos
  de las hojas solares pasan por delante de las copas, que los tapaban.

Comprobado: `CHOQUES 0`, `edificios.test.ts` (se anda hasta las 17 terrazas y las once puertas) y mirado en el juego
desde el catálogo. Peso: 6,38 MB el de lejos (antes 6,41) y 5,85 MB el de cerca (antes 5,13).

Queda: las piedras de delante del estanque no se tocan entre sí (el hueco de 2 m a cada lado de un salto lo pidió el
revisor de la vuelta 33); las hojas de las copas no son las rosetas puntiagudas de la lámina; las raíces de la lámina se
entrelazan más. Lo de «Aún difiere» sobre la cascada, las laterales y el tamaño de las piedras queda sustituido por esto.

Se puede trabajar sin el PC de Berón: `pip install bpy==5.1.2` (Python 3.13, más `libegl1` y `libgl1-mesa-dri`) y las
mismas órdenes con `python sab006.py -- …`. De cerca, el motor Cycles con 10 muestras tarda unos 10 s por imagen y EEVEE
sin tarjeta gráfica, más de un minuto.

## Exterior, vueltas 36 a 39 (26 de diciembre)

- **Copas**: la textura (`manzano_tex`) dibuja rosetas de hojas puntiagudas, como en la principal; eran manchas redondas.
- **Raíces**: doce más por árbol, que se cruzan por encima y por debajo de las gruesas.

- **Vuelta 37**: hojas de un verde más claro y amarillo; saltos del estanque más estrechos (2,1 m), para que sus piedras
  lleguen hasta ellos y se toquen entre salto y salto.

- **Vuelta 38**, con las siete vistas delante. Las ramas que llevan la copa se abren desde abajo, se bifurcan bajo las hojas y
  dejan ver el cielo entre ellas (`rama_libre` las aparta de los invernaderos y de la cabeza de las escaleras); bajo el centro
  de la copa ya no hay hojas (`quitar_hojas`) y de su borde cuelgan tiras. Cada mata, clara por arriba y oscura en el pliegue.
  Manzanas: 60 y 54, algo mayores (eran 46 y 42). Raíces: hebras claras por el lomo de cada raíz grande, que se separan al
  llegar al suelo, sobre las menores en sombra; curvas, sin codos (`suave`).

- **Vuelta 39**: por detrás, las matas del borde colgaban unos 2,5 m más; ya no, y las copas son el mismo paraguas por delante y
  por detrás, con las ramas y el tronco a la vista (posterior y laterales). Repasadas las siete vistas.

Queda distinto porque las láminas se contradicen entre sí (manda la principal):

- **Ancho de la copa del árbol de atrás**: unos 40 m en la frontal, la posterior y las laterales; en la principal es más ancha
  que las de delante. El modelo, 49 m, queda en medio.
- **La cenital** pone la manzana tumbada en el centro, con cuatro hojas en cruz; la frontal y la principal, de pie y delante,
  con las hojas a los lados.
- **Las laterales** ponen el árbol más alto en medio; la frontal y la posterior, detrás.

## Salas, vuelta 29 (26 de diciembre)

Miradas las once en su isométrica 1 y su alzado A; las demás vistas no se repasaron en esta vuelta. Corregido:

- **El árbol del centro** crecía con la sala ensanchada (hasta 1,45 veces) y sus raíces tapaban la jardinera. Guarda ya el
  tamaño de la lámina (`m.centro` en `holgar`; solo su copa sigue al techo): tronco esbelto, cinco raíces y cojines de verde a
  la vista. `medio` pasa a 2,8 m (2,1 en la cocina) y queda más suelo libre. La barandilla de procesamiento va con él.
- **Brotes de los pilares**: un brote, como en los alzados; eran un arbusto.
- **Conservación**: tanques más altos y finos, sobre pies cortos.
- **Invernadero**: enredaderas a lo largo de cada arco, sobre el cristal.
- **Comedor**: las cuatro mesas pequeñas, unos centímetros más afuera, para que tres personas juntas rodeen el árbol.

Comprobado: `salas-interiores.test.ts` (tres personas juntas llegan a todas las puertas y cubren más del 85 % del suelo) y
miradas en el juego comedor, invernadero, conservación y procesamiento.

Queda: las salas del juego son más anchas que las de la lámina, así que se ven más vacías (lo pidió Berón para caber tres);
el sofá curvo del comedor abraza menos su jardinera; las marmitas de procesamiento llevan patas más largas; hay puertas
donde la lámina dibuja muebles.

Para exportar en paralelo, cada proceso con su copia de `sab006-salas.ts` (el archivo se reescribe entero) y juntar las líneas.

## Órdenes

`BL` = `"/c/Program Files/Blender Foundation/Blender 5.1/blender.exe" -b --factory-startup`, desde `tools/blender/`.
La variable de entorno `SAB006` dice dónde está la copia del paquete (sus láminas, en `Referencias/`).

| Para | Orden |
| --- | --- |
| Comparar el exterior | `$BL --python sab006.py -- vistas <carpeta> [hero,frontal,…]` (7 vistas, unos 2 min) |
| Comparar una sala | `$BL --python sab006_salas.py -- vistas <carpeta> <sala> [planta,A,B,C,D,iso1,iso2,techo,suelo]` (2 o 3 min) |
| Exportar el exterior y su plano de pisar | `$BL --python sab006.py -- exportar ../../public/modelos/sab-006.glb.gz ../../src/modules/lengai/data/sab006-grupos.ts` |
| Exportar las salas y sus obstáculos | `$BL --python sab006_salas.py -- exportar ../../public/modelos ../../src/modules/lengai/data/sab006-salas.ts` |
| Verlo | `?edificios=SAB-006` (y «Entrar» para cada sala) |

## Salas, vueltas 30 a 32 (26 de diciembre)

Miradas las once en sus alzados B, C y D. Corregido:

- **Cocina**: al abrir puertas se habían quitado sus muebles propios. Vuelven a los tramos libres las cámaras frías, los dos
  hornos grandes con sus bandejas de pan a la vista, la consola, la vitrina y el estante; zócalo y paños altos, marrón oscuro.
- **Plantas**: jardineras, macetas y estantes de cultivo llenos de verde en el comedor, el invernadero, el laboratorio y
  el procesamiento.
- **Vuelta 31**: el sofá del comedor es más bajo y abraza más su jardinera, que asoma por la boca de la C; las marmitas de
  procesamiento, más bajas, en su bastidor con travesaños.

- **Vuelta 32**, con las once plantas e isométricas delante. Las islas crecen en planta con su sala (`ISLA` en `holgar`; no en
  alto), y el anillo alrededor del árbol se llena como en la lámina. Lo que quedaba ante una puerta ya no se quita sin más: va
  por el muro al hueco libre más cercano, hasta 60° (37 muebles recuperados). Tomates en los canteros del invernadero.

Queda distinto, y no se puede corregir sin perder el paso de tres personas (`salas-interiores.test.ts` pide las puertas libres y
más del 85 % del suelo):

- **Muebles sin hueco** en su muro, porque hay una puerta en su sitio y los tramos vecinos están llenos: escuela 5, preparación
  4, cámara y comedor 3 cada una, conservación, distribución e invernadero 2, cocina, laboratorio y procesamiento 1. Se
  listan con `HOLGAR_VER=1` al exportar («SIN HUECO»).
- **Islas que crecen menos**: las de preparación (cubría el 84 % con más) y la cámara. Las mesas del comedor no crecen: sus sillas saldrían
  mayores que una persona sentada.
