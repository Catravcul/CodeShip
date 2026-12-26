# Centro de Convivencia (SAB-005): revisión contra las láminas

Bucle de Berón (2026-12-21): modelar, pintar con el ángulo de la lámina, lista completa de diferencias, arreglar, repetir
(hasta 8 vueltas); al final, lo que aún difiere. Comparaciones (lámina arriba, render abajo, una imagen por vista) en
`/mnt/project-files/capturas/convivencia/`.

## Láminas

Recibidas: `original.jpg` (manda), `vistas.jpg`, S01–S04, S04-R01 … R05, S05-R01 … R04, S06-R01 … R03, S07-R01, S07-R02,
S10–S16 y, desde el 2026-12-22, S07-R03 (huerto), S08 (puentes) y S09 (cubiertas y energía). No falta ninguna.

## Exterior (`centro_convivencia.py`, 10 vueltas + 5 de la segunda tanda)

Vistas: `original` (cámara calibrada sobre la imagen base), `frontal`, `posterior`.

Hecho en la primera tanda: silueta y cubiertas en lóbulos; anfiteatro de membrana violeta con arcos de oro; cúpulas
laterales; árbol de agua que sube por los huecos alineados; lago en celdas turquesa; pilares en Y con arcos; corteza
clara (`CORTEZA_T`); gradas color miel; faroles, banderas, lianas y flor violeta en las copas; tres escaleras de subida.

Segunda tanda (2026-12-22), cinco vueltas sobre las tres vistas:

- **Luz**: película transparente sobre blanco, mundo cálido y bajo (`CIELO_E`) y sol fuerte y cálido (`SOL_E`): la
  madera sale dorada con sombra, como en la imagen, y el fondo blanco de la lámina.
- **Cúpula del anfiteatro**: más alta (`DOMO_H` 27,5) y volcada hacia delante; arco de delante grueso con línea de oro.
- **Copas**: cada árbol con la altura de su copa (`zcopa`), más matas por copa; troncos con cintura (anchos abajo, se
  estrechan y vuelven a abrir bajo las ramas).
- **Árbol de agua**: tronco y nueve ramas hacia arriba en cian luminoso, copa más alta y estrecha (`COPA_AGUA`); el lago,
  cian como el agua de la imagen.
- **Arquería**: pilares más gruesos (`PILAR` dorado) y arcos más anchos bajo las cubiertas; corteza y suelo más claros.

Aún difiere:

- Encuadre: la imagen está tomada algo más cerca y más baja; nuestro anfiteatro ocupa más.
- La escalera recta de delante no está en la imagen (hace falta para subir andando en el juego).
- Bajo las cubiertas la imagen tiene arcadas doradas que brillan; aquí son pilares y arcos sin luz propia.
- El árbol de agua de la imagen tiene las ramas más curvas y con rizos finos.
- El lago: agua lisa, sin tantas rocas ni flores en la orilla.
- Las copas, más claras y con menos capas; la corteza, más lisa y sin líneas de luz.
- El frente de la cúpula, sin los cinco gajos brillantes de la imagen.
- Sin puentes de S08 ni cubiertas solares de S09 (faltan las láminas).

## Salas (`convivencia_salas.py`, escena interior aparte)

Segunda tanda (Berón, 2026-12-22): hasta 10 vueltas **por plano** de cada lámina. Cada lámina de sala tiene nueve
planos y `-- vistas` pinta los nueve con su misma cámara y tamaño: isométrica, planta, techo, suelo, estructura y las
paredes frontal, posterior, izquierda y derecha (`PANELES`, `PAREDES`).

Vueltas dadas: la cáscara común, 16 (afecta a los nueve planos de las 14 salas); además, por sala, S04 7, S05 7,
S06 5 y jardines 5. Ningún plano llegó a quedar igual que su lámina: lo que aún difiere está abajo.

Hecho en la cáscara, por plano:

- **Iso**: planta en huevo (`HUEVO`: más ancha del lado de las ventanas) con hombros curvos hacia el cuello
  (`cuello`), muros de 3,5 m, corte como la lámina (muro de delante bajo, barrido hasta el poste de la puerta), cámara
  desde delante y un poco del lado de las ventanas, patas cortas con raíces en arco.
- **Planta**: cámara en perspectiva desde arriba y algo adelantada, como la dibuja la lámina (los muros se abren y
  enseñan su cara interior con nichos y ventanas); sin patas debajo.
- **Techo**: flor de ocho pétalos anchos que se tocan (cada uno llena su octavo y se redondea en el borde), color
  melocotón que brilla desde el centro, nervios dorados, aro del borde con musgo y la tira de techo del cuello.
- **Suelo**: tablas a lo largo en tonos miel, flor de líneas doradas (radio por sala), tarima del teatro.
- **Estructura**: viga del borde con sus bloques de unión y horquillas en Y hacia dentro en cada poste.
- **Paredes**: postes como troncos (anchos abajo, horquilla en Y con triángulo de cielo), nichos hundidos con arco alto,
  línea de luz naranja y halo; ventanas de dos ojivas y tres círculos; pared posterior con tres nichos de almacén
  (`almacen`); cada vista encuadra justo sus vanos, sin lo que hay bajo el suelo.
- **Madera**: textura propia color miel (`miel`); muebles a 1,2–1,5× (las láminas los dibujan gruesos), taburete propio.

Común a todas, aún difiere:

- Planta: el huevo de la lámina es además algo asimétrico (el cuello de la puerta, más abajo) y sus muros, más
  finos; los muebles de la lámina son más pequeños respecto a la sala en la planta que en la iso.
- Iso: la lámina tiene más brillo y sombras suaves; sus muros y postes son más orgánicos (ramas que se funden).
- Paredes: en la lámina los arcos nacen de los postes como ramas y la viga es más fina; el halo de luz es más intenso
  y la madera, más oscura y contrastada; aquí se cuelan en la vista los muebles que hay delante de la pared.
- Techo: el aro del borde de la lámina es fino y dorado (aquí se ve el canto del muro); el cuello, con hombros más
  suaves.
- Suelo: la lámina dibuja el zócalo del muro alrededor y, en S04, la flor con pétalos rellenos.
- Estructura: la lámina dibuja las ramas interiores más largas en el lado del fondo.

| Sala | Lámina | Aún difiere |
| --- | --- | --- |
| Pintura | S04-R01 | Caballetes de delante en otra posición que en la planta (iso y planta de la lámina no coinciden: manda la iso); botes de la mesa más simples |
| Cerámica | S04-R02 | Esculturas más simples; las mesas de trabajo, sin tantas herramientas; fuego del horno más pálido |
| Música | S04-R03 | Violines y chelos de pie más simples; panel de ondas más plano; faltan fundas en el almacén |
| Danza | S04-R04 | El espejo no refleja la sala; emblema del loto más pequeño |
| Teatro | S04-R05 | Focos sin haz de luz; telón con menos pliegues; tocadores con menos bombillas |
| Juegos | S05-R01 | Mesa del mapa con menos relieve; cristales de luz más pequeños; juegos de las estanterías como cajas lisas |
| Lectura | S05-R02 | Sofás del fondo como mesas bajas; isla de lectura con sillas sueltas en vez de sofá en anillo |
| Reuniones | S05-R03 | Sofás curvos de las ventanas como bancos rectos por tramos; panel con menos dibujo; solo dos sillones en la mesa (uno al fondo cerraba el paso) |
| Meditación | S05-R04 | Cascada de piedra más baja; lámparas de sal y terrario más simples |
| Comedor | S06-R01 | Mesas arrimadas al fondo y al frente para dejar pasillo (en la lámina, repartidas); falta la terraza en rampa de delante a la izquierda (la lámina la dibuja dentro del óvalo); buffet con menos platos |
| Cocina | S06-R02 | Sartenes colgadas y especias, menos; armarios morados sin el dibujo de la hoja |
| Degustación | S06-R03 | Mesas más grandes que las de la lámina y recolocadas para dejar paso; vitrina de cristal curvo más simple; fruta del mostrador con menos variedad |
| Jardín | S07-R01 | Árbol y pérgola menos frondosos; faroles de la baranda más pequeños |
| Jardín sensorial | S07-R02 | Cascadita más simple; isla de flores con menos variedad; la pérgola de la lámina es un cenador con sofá; patas más toscas |
| Huerto | S07-R03 | Ver «Tercera tanda» |

## Tercera tanda (2026-12-22): las tres láminas que faltaban

Berón: «Lanza nueva tanda», con S07-R03, S08 y S09. Mismo bucle: modelar, pintar con la cámara de cada plano, apuntar
todas las diferencias, arreglar y volver a mirar.

### Huerto comunitario elevado (S07-R03, sala 15): 9 vueltas

`r33_huerto`: tres bancales curvos elevados (`bancal`: tablas, tierra, canto y línea de oro, cultivos en filas con
`cultivo`: lechuga, col morada, acelga, tomate en caña, trepadoras), el semillero del fondo con sus aros, la mesa de
semilleros, el armario de herramientas, la estantería, los sacos, el fregadero de acero y la arcada alta de madera con
hojas y glicina (`arcada_jardin`). Sus recortes son propios (`PANELES_SALA`: la lámina no reparte los planos como las
otras). En el juego se entra desde la plataforma alta del árbol este (`este-3`).

Cambios que tocan a los tres jardines (S07-R01 … R03): tablas del suelo anaranjadas, baranda más baja, faroles de la
baranda más grandes y claros, patas más cortas y gruesas con arcos más recios y pie encendido, flor del suelo solo de
líneas, pérgola con hojas a lo largo de las costillas.

Aún difiere, por plano:

- Isométrica: falta el brillo cálido de la madera; los cultivos de la lámina tienen más variedad de formas.
- Planta: las hojas de la arcada tapan parte de los bancales del fondo; la lámina dibuja cada planta.
- Pérgola (techo): los pétalos de la lámina son aros más anchos; menos hojas colgando.
- Suelo: los tacos del canto de la lámina son más grandes y dorados.
- Alzados: la arcada de la lámina es más frondosa; aquí se ve el cuello de la puerta (la lámina no lo dibuja); los
  alzados izquierdo y derecho son el lado corto (la lámina los dibuja tan anchos como el frontal).
- Estructura: las costillas de la lámina se abren en abanico con paños encendidos entre ellas; aquí son ramas sueltas.

### Cubierta tipo (S09): 6 vueltas

`cubierta_tipo` en `centro_convivencia.py`: ocho pétalos de membrana hinchados (melocotón en el cubo, lila fuera) con
canto de miel y venas de oro, un panel solar azul con su retícula entre cada par de puntas, cubo dorado, viga del borde con
tacos y, si se piden patas, patas con pie encendido, arcos al borde, musgo y enredaderas. Vistas `cubierta-iso`,
`-planta`, `-inferior`, `-frontal`, `-posterior`, `-izquierda`, `-derecha` (grupo `tipo-cubierta`, fuera del modelo
del juego). En el edificio la lleva el quiosco del oeste.

Corregido en las vueltas 5 y 6 (Berón: «¿puedes realizar las correcciones?»): el borde sube en onda entre cada par de
patas (`onda`), cantos de pétalo más gruesos con su línea encendida, matas de musgo en los cantos, taco del borde con
su placa encendida más grande.

Aún difiere: los arcos y las patas de la lámina son más gruesos y con musgo; desde abajo la lámina no deja ver los
paneles; falta el brillo de la madera. Los detalles de la lámina (panel, membrana, costilla, unión, canalón, conectores y
pérgola de jardín) no se han modelado aparte. El pabellón de arcos de N4 y el anfiteatro conservan su cubierta de la
imagen base.

### Puente tipo (S08): 6 vueltas

`puente_tipo`: tablas atravesadas en dos tonos entre dos vigas de miel con línea de oro, baranda de arquitos con postes
de farol (`baranda_arcos`), arcos frondosos sobre el paso (`pergola_paso`), un arco con su tímpano en cada vano, pilas
de tronco que se abren en Y y aspas bajo cada vano. Vistas `puente-iso`, `-frontal`, `-posterior`, `-izquierda`,
`-derecha`, `-planta`, `-inferior` (grupo `tipo-puente`). Los dos puentes del edificio (`PUENTES`) usan ya este tipo, sin
pilas (cuelgan entre plataformas) y rectos, para que se siga andando por ellos.

Corregido en las vueltas 5 y 6: S más marcada y cámara de la isométrica más de lado; pérgolas de aros finos con la
glicina colgando; la pila se abre en abanico de tres ramas; aspas gruesas; jardineras con flores en los rellanos; arcos
y pilas en un tono más oscuro que las vigas; matas de musgo en arcos y pilas.

Aún difiere: la madera sigue sin veta ni brillo dorado como la lámina; en los alzados de los extremos se ve el tímpano
cortado por la rebanada; las pérgolas de la lámina tienen hojas amarillas y verdes más grandes. Las vistas secundarias de la lámina
(detalles de unión y de baranda) no se han modelado aparte.

### Exterior y salas

- Exterior: una vuelta con las piezas nuevas (cubierta del quiosco y los dos puentes). Sigue difiriendo lo apuntado arriba.
- Las 14 salas: una vuelta común (tablas de pared más oscuras para dar contraste, aro dorado del techo más grueso) y el
  pase final de los nueve planos de las 15.
- Jardines (correcciones): antepecho macizo detrás de los arquitos de la baranda, canto de miel con tacos alrededor del
  suelo, segunda capa de pétalos en la flor, bancales más altos y cultivos un 30 % mayores; las coles moradas son una cabeza pequeña con hojas (las bolas grandes
  se fundían en una mancha morada).
