# Centro de Convivencia (SAB-005): revisión contra las láminas

Bucle de Berón (2026-12-21): modelar, pintar con el ángulo de la lámina, lista completa de diferencias, arreglar, repetir
(hasta 8 vueltas); al final, lo que aún difiere. Comparaciones (lámina arriba, render abajo, una imagen por vista) en
`/mnt/project-files/capturas/convivencia/`.

## Láminas

Recibidas: `original.jpg` (manda), `vistas.jpg`, S01–S04, S04-R01 … R05, S05-R01 … R04, S06-R01 … R03, S07-R01, S07-R02,
S10–S16. **Faltan**: S07-R03 (huerto), S08 (puentes), S09 (cubiertas y energía).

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
