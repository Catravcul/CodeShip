# Centro de Convivencia (SAB-005): revisión contra las láminas

Bucle de Berón (2026-12-21): modelar, pintar con el ángulo de la lámina, lista completa de diferencias, arreglar, repetir
(hasta 8 vueltas); al final, lo que aún difiere. Comparaciones (lámina arriba, render abajo, una imagen por vista) en
`/mnt/project-files/capturas/convivencia/`.

## Láminas

Recibidas: `original.jpg` (manda), `vistas.jpg`, S01–S04, S04-R01 … R05, S05-R01 … R04, S06-R01 … R03, S07-R01, S07-R02,
S10–S16. **Faltan**: S07-R03 (huerto), S08 (puentes), S09 (cubiertas y energía).

## Exterior (`centro_convivencia.py`, 10 vueltas)

Vistas: `original` (cámara calibrada sobre la imagen base), `frontal`, `posterior`.

Hecho por vueltas: silueta y cubiertas en lóbulos; anfiteatro de membrana violeta con arcos de oro; cúpulas laterales;
árbol de agua que sube por los huecos alineados; lago en celdas turquesa; pilares en Y con arcos; corteza clara
(`CORTEZA_T`); gradas color miel; faroles, banderas, lianas y flor violeta en las copas; tres escaleras de subida.

Aún difiere:

- Las copas, más densas y bajas que en la imagen, tapan en parte las salas del centro.
- Los arcos entre pilares se leen poco.
- El anillo de agua de N2 y los troncos, más lisos que en la imagen.
- Luz: la imagen es más cálida y con más contraste.
- Sin puentes de S08 ni cubiertas solares de S09 (faltan las láminas).

## Salas (`convivencia_salas.py`, escena interior aparte)

Cada sala: iso 5–6 vueltas; planta y techo 2 (techo crema que brilla y nervios gruesos, planta sin sombras arrojadas;
madera menos naranja, menos losa bajo el suelo, más musgo en los postes, cámara iso más baja).

Común a todas, aún difiere:

- Cámara: la lámina mira casi de frente y más baja; el óvalo sale más ancho y el muro de delante, más bajo y curvo
  (sube hacia los lados). En el render el corte es plano a 0,6 m.
- Color y textura: las láminas tienen vetas, sombras suaves y mucho contraste (pared de tablas oscura, arcos de luz
  brillantes); el render es liso y más pálido.
- Postes en Y: en la lámina, grandes, retorcidos y con mucho musgo, con patas en arco bajo el suelo.
- Ventanas: la lámina tiene tres arcos con tracería de círculos; el render, menos y más simples.
- Plantas colgantes en los arcos y macetas grandes: pocas en el render.

| Sala | Lámina | Aún difiere |
| --- | --- | --- |
| Pintura | S04-R01 | Mesa de trabajo más simple; faltan lienzos apilados y cuadros en la pared |
| Cerámica | S04-R02 | Estantes del fondo con menos piezas; horno sin chimenea de metal hasta arriba; esculturas más simples |
| Música | S04-R03 | Faltan guitarras y violines colgados y en el suelo delante; batería pequeña; panel de ondas plano |
| Danza | S04-R04 | Espejo y barra más cortos; faltan el emblema dorado sobre el espejo y las toallas a la vista |
| Teatro | S04-R05 | Faltan focos encendidos, el suelo brillante del escenario y el burro de ropa con colores |
| Juegos | S05-R01 | Faltan estanterías llenas en los tres nichos del fondo y sofás curvos a la izquierda; mesas más pequeñas |
| Lectura | S05-R02 | Estanterías menos llenas; sillones cuadrados; isla de lectura sin cojines |
| Reuniones | S05-R03 | Pantalla luminosa sin el emblema de loto; pufs pocos; falta el sofá curvo bajo las ventanas |
| Meditación | S05-R04 | Faltan la cascada de piedra encendida, faroles y cuencos de sal brillantes |
| Comedor | S06-R01 | Falta la baranda con faroles delante; buffet con menos color |
| Cocina | S06-R02 | La campana es gris y su chimenea sube hasta arriba; faltan ollas colgadas y la nevera plateada |
| Degustación | S06-R03 | Mostrador central con menos fruta; sofás curvos; vitrina más simple |
| Jardín | S07-R01 | Pérgola menos frondosa; faltan farolas de luz en la baranda y el bancal curvo con cojines; patas bajo la terraza |
| Jardín sensorial | S07-R02 | Falta la cascadita al borde; senda de piedra menos visible; pérgola sin cojines al fondo |
