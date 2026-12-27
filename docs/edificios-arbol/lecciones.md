# Edificios-árbol: lecciones

Lo que salió mal en el [centro de entrenamiento](../design/sabana-lengai.md) y cómo se arregló. Si algo se ve raro, busca aquí primero.

## Parecerse a la lámina

| Lo que pasó | La causa | El arreglo |
| --- | --- | --- |
| Hubo que rehacer el edificio entero | Se siguió la lámina 15, no la original | Preguntar cuál manda antes de medir |
| Faltaban un piso de puentes, la punta plana y las banderas | Solo se midió la planta y la vista general | Ampliar y leer cada vista: frente, lado, espalda y corte |
| El edificio quedaba a 4,8 m, entre la fauna | Se tomó la altura de una lámina numerada | Medir el árbol más alto del sitio y pisar por encima |
| El tejado parecía arqueado | `Faldon(alza, hueco, estrella)` curva el faldón | Recto: `alza=0.0, hueco=1.0, estrella=0.0` |
| El emblema se veía pequeño | 3,5 m sobre un tejado de 22 m de ancho | 5,2 m, delante del alero y con sus soportes |
| Los pisos se veían bajos y fríos | 4,7 m de piso a piso y sin luz | `ALTO_PLANTA` de 5,4 y `acogedor` |
| La escuela se veía alta y fina al lado de la lámina | Las alturas se tomaron de la tabla (68 m), y los dibujos miden 46 m para el mismo ancho | Medir los alzados dibujados con `rejilla` y llevar cada altura con una función (`A` en `centro_intelectual.py`); el dibujo manda |

## Que se vea bien

| Lo que pasó | La causa | El arreglo |
| --- | --- | --- |
| De lejos desaparecía el verde | Las hojas son más pequeñas que un píxel | Hojas más grandes en los niveles `media` y `lejos` (`ramo(nivel=…)`) |
| Las copas parecían bolas | Una sola esfera de hojas | Copas en lóbulos |
| La hiedra atravesaba las banderas | Colgaban pegadas al borde | `pendon` las separa 0,3 m |
| De noche, la madera era naranja y plana | Brillo de 0,9 en el material `calida` | 0,16 de día y 0,28 de noche, color `ffb070` |
| Poner lámparas de verdad sería caro | Cada luz se calcula en cada material | Esferas que brillan (`luz`) y madera que devuelve su color (`calida`); ninguna luz real |

## Que se pueda andar

| Lo que pasó | La causa | El arreglo |
| --- | --- | --- |
| Se caía al acabar el caracol | No había suelo entre el último peldaño y la cubierta | Margen en los dos extremos del caracol |
| Se quedaba atrapada bajo el primer tramo | Cabía bajo el extremo bajo de la escalera | Bajo un caracol se para desde 1,9 m |
| No se podía entrar a la escalera | Las raíces tapaban el pie | `arbol(…, pies=False)` en el árbol de la subida, y las señales fuera del paso |
| Una sala entera no tenía suelo | Quedaba fuera del radio de `LLANO_CENTRO` | El radio cubre la cubierta más lejana |
| Un puente nuevo no aparece | Está en `PUENTES` pero en ningún grupo | Añadirlo **al final** de `PUENTES` (los grupos usan el índice) y a un grupo de `GRUPOS` |
| Un puente choca con la baranda o las plantas | El borde no se abrió | Pasar `rumbos(piso)` como `hueco` a `tablero`, `pabellon` y `vergel` |

| Se paraba al salir de una rampa curva | Cada tramo se alargaba más allá de su final y tapaba el suelo bueno | En `EdificioArbol`, pasado el final de un tramo manda el siguiente |
| No se podía pisar el pie de una rampa | La baranda paraba también a ras de suelo | Lo que está a menos de 45 cm del suelo no para |
| La rampa de llegada y la de salida se pisaban | Las dos daban la vuelta por el mismo lado del tronco | Que la de salida empiece donde acaba la de llegada, y la prueba de los 2,2 m de alto libre |

Al cambiar una altura, cámbiala en todas las tablas: `CUBIERTAS`, `ALTAS`, `HELICES` y `ALTO_SALA`. Las pruebas recorren solas todos los
puentes, caracoles, pisos y sitios, y encuentran lo que quede suelto.

## Un edificio a otra escala (la Matriz, 180 m)

| Lo que pasó | La causa | El arreglo |
| --- | --- | --- |
| Las láminas no cuadran con sus cotas | Dibujan el doble de ancho que sus números | Mandan las cotas; `comparar` estira la lámina a los metros del modelo |
| La primera silueta eran cilindros de cristal apilados | Una sala de cristal en cada cubierta de cada tronco | Troncos que se abren arriba, salas bajas de arcos, cúpulas solo arriba; dejar aire entre bandas |
| Las salas salían al doble de altura | `c + polar(...)` con `c` que ya lleva la z | Centro plano (`c.to_2d().to_3d()`) cuando se suma la altura aparte; `vergel` también |
| La cámara de `foto` quedaba dentro del edificio | Se pone a 60 m | `foto_lejos`: a 900 m y `clip_end` 3000 |
| Los niveles de detalle cambiaban demasiado cerca | `NIVELES_CENTRO` (42 y 150 m) es para grupos de 15 m | `niveles` propio en el adaptador (110 y 320 m) |

## Viviendas en balcones (las Residencias, 2026-12-21)

| Lo que pasó | La causa | El arreglo |
| --- | --- | --- |
| No se llegaba a la cama de algunas viviendas | Cada balcón es un piso a la misma altura que su cubierta, y `Caminos` los une por un nudo en mitad de lo que se solapan: caía sobre la pared de la cúpula | Que la cúpula empiece justo pasado el borde de la cubierta (`borde_de`): el nudo queda en el balcón, delante de la puerta |
| La escalera del suelo atravesaba el tronco | El tronco se ensanchaba al pie más que el radio de su caracol | El tronco con su Ø basal del dossier; el ensanche lo dan las raíces, y bajo la primera vuelta del caracol van bajas, a ras de suelo |
| Un sitio del Mapa quedó dentro de una cama | Se amueblan salas que ya tenían sitios | Al amueblar, pasar las pruebas de sitios del edificio |
| Cada vista de un interior tardaba 7 min en la nube | EEVEE por software y el búfer de sombras lleno | Pintar solo el grupo de la sala, y juntar las correcciones antes de pintar |

Camas y sillas: el script las apunta al hacerlas (`CAMAS`, `ASIENTOS`) y el plano guarda, de cada una, dónde quedan los pies y el
sitio libre más cercano desde el que se sube (`acceso_en`); la jornada lleva a cada uno a ese sitio y lo tumba o lo sienta.

## Primero el concepto original (la Matriz, rechazada y rehecha)

| Lo que pasó | La causa | El arreglo |
| --- | --- | --- |
| «Está muy diferente»: la silueta salió de la plantilla 00 | Se construyó desde las láminas numeradas, sin buscar la imagen original | **Pedir o buscar siempre el concepto original sin numerar** antes de empezar (como pasó con el centro); el dossier manda: decisiones > original > maestros > láminas |
| Comparar con láminas que no son proyecciones | Las láminas son ilustrativas, no medidas | Una cámara igual que la imagen original (su horizonte y el pie de los árboles) y comparar la misma vista en cada ronda |
| La imagen y las cotas no cuadran (el salón a 84 m, B a 100 m) | La imagen es un dibujo | Mandan las cotas explícitas; lo demás, de la imagen |
| Un caracol con su pie pegado a otro tronco o bajo un puente | El pie o la subida chocan con lo que hay | Que el caracol suba alejándose de por donde se llega; el pie fuera de raíces y tallos |
| Un hueco de escalera lejos del centro de la cubierta | `corte` es un sector alrededor del centro | El sector que lo envuelve, exacto donde se sale de la escalera, con baranda en los otros lados |

## La imagen manda sobre las cotas: superponer (la Matriz, 2026-12-21)

Berón: «las medidas son orientativas, lo importante es que en la captura se vean iguales». Seguir las cotas del dossier
fue lo que más separó la Matriz de su imagen. Método: calibrar la cámara de la imagen (horizonte, pie del árbol, una
altura), medir cada pieza en píxeles y pasarla a metros en su plano de profundidad; luego pintar la misma vista y
**superponerla al 50 %** sobre la imagen: lo que sobresale salta a la vista. Cada vuelta, la lista entera de diferencias
(no una), hasta seis vueltas antes de enseñarlo. Al crecer el modelo, `puntos_de(..., bandas=...)` solo muestrea las
alturas que lee el plano (si no, la exportación se queda sin memoria).
- Las lianas de hiedra recortada (`colgante`) desaparecen de lejos: el recorte se come las hojas al alejarse. Para que se
  vean desde la vista de la imagen, `liana` (Matriz) usa tarjetas de copa (`FOLLAJE`) en todos los niveles.
- Un captador inclinado hacia la cámara tapa su propia trompeta: la trompeta va vertical bajo el plato y solo se inclina
  al llegar a él.

## Troncos y emblemas como la imagen (la Matriz, sexta tanda, 2026-12-21)

- Un tronco «de muchas maderas entrelazadas» no sale con 20 tallos gruesos: hacen falta además decenas de hebras finas,
  cada una con su giro, su ondulación y su grosor, para que tapen lo de dentro.
- Si el eje de un árbol no está bajo su copa, los tallos se tuercen para llegar y el árbol parece inclinado: mueve la base,
  no el giro.
- Un emblema luminoso (el árbol de agua) se lee con ramas que se bifurcan en tres planos verticales; una red de puntas sobre
  una semiesfera se ve como una mancha. Las ramitas, más apagadas que el tronco, o el brillo las funde.
- Las costillas de una cúpula tapan lo que hay dentro: en el salón, una de cada dos y un solo aro.

## Interiores contra sus láminas (la Matriz, 2026-12-21)

- Una vista `-corte` (en `CORTE`) es ortográfica con `clip_start` 900: recorta lo que hay delante del eje y enseña la
  sección como la lámina. Renderiza solo el grupo de la sala (`-- vistas <dir> <vistas> <grupos>`), con `MUESTRAS=4` en
  los borradores: el salón tarda ~3,5 min, una cápsula ~30 s.
- `torno` cierra su perfil con tapas: un aro hecho con `torno` es un disco que tapa la sala. Para aros, `anillo`.
- Los pilares-árbol con arcos apuntados (`pilares_arco`) son el lenguaje común de los interiores de S06 y S11.
- El blanco luminoso no sale del cian (los colores de vértice no pasan de 1): material propio `savia`.
- `anillo` y `torno` dibujan alrededor del origen: dentro de una sala que no está en (0, 0) van dentro de
  `with m.con(Matrix.Translation(c))`, o salen aros sueltos dentro del tronco.
- Una galería pisable con escalera fuera de su centro: el borde del hueco (`corte`) por donde sale la escalera debe pasar
  por el centro de su último peldaño (si no, queda una franja sin suelo); y las ramas de la copa no deben cruzar una
  cúpula (`en_capsula`): su corteza es sólida en el plano.
- Una puerta de cúpula centrada en una costura choca con la costilla: abrir todos los paños que toca el ancho del puente.

## Vista a vista, diez vueltas (la Matriz, 2026-12-22)

- El material `luz` brilla naranja fijo: un papel blanco o un cielo de fondo hechos con él salen naranjas. Para fondos de
  una vista, materiales de emisión propios en el script (`fondo_de_corte`); `color` es difuso liso.
- En un corte visto un poco desde arriba, el plano que recorta la cámara está inclinado: la máscara de papel que tapa lo de
  debajo del suelo debe seguir esa inclinación, y el contorno del corte va medio metro detrás del plano o se recorta.
- `en_sitio(m, p, a)`: `a` es hacia dónde mira el FRENTE de la pieza. Unos estantes de canto son este error.
- Las luces puntuales en EEVEE por CPU multiplican el tiempo (de 1 a más de 10 minutos): la luz cálida de una sala se da con
  el color del mundo.
- Un material de color liso puede venir sin UV: `escribir_glb` solo exige UV no aplastadas a los que llevan textura.
- Los balaustres al pie de una escalera cierran su entrada en el plano (son sólidos entre 0,5 y 1,6 m): la baranda empieza
  dos postes después.
- Lo que se planta en una sala cambia por dónde se anda: tras mover muebles, `exportar` y `npx vitest run
  src/modules/lengai` (la prueba de subir andando nombra el punto donde se para; con él y el centro de la sala se saca qué
  mueble es).
- La caja de una sala (`medio`, `semi`) puede dar un suelo a 1e-14 del cero por redondeo: `SalaInterior.piso` lo toma por 0.
- Una franja de lámina muy apaisada (3,8:1) con lente de 16 mm solo ve 14° arriba y abajo: el suelo aparece a 5 m del ojo y
  un arco de 4 m, a 10. Lo que la lámina enseña entero tiene que estar a esa distancia, y los arcos, bajos (3,8 m).
- Si la lámina dibuja amplia una sala que en el edificio es pequeña, la sala de dentro se hace aparte y más ancha, con sus
  muebles donde en el edificio pero más lejos del centro (`ANCHA`), y `origen.ancha` lleva así a su gente: el grupo de la
  gente se estira en el suelo y cada persona se encoge lo mismo (solo gira en vertical, así que le queda su anchura).
- Con luz de mundo uniforme el color liso no tiene sombra: los pilares se leen por líneas de otro tono (fustes, nervios),
  no por relieve. La madera con textura (`madera`) sale naranja oscuro con nudos: para el dorado de las láminas, color liso.

## Interiores pintados: fuera no se dibuja lo de dentro (la Matriz, 2026-12-21)

Berón: «¿hay forma de ver lo que yace dentro de las cúpulas sin renderizarlas?… si entro al árbol, el interior es otra
escena». Cada sala de cristal lleva una cáscara (material `interior`) justo dentro del cristal. El script hace en Cycles
el panorama equirectangular de cada sala desde un ojo apartado del centro (donde hay un tronco, un poste o el árbol de
luz), solo con lo que queda dentro de ella (por el centro de cada cara: `dentro_de`), y los junta en un WebP, una fila
por sala (30 s las nueve). El sombreador sigue la mirada hasta la caja de la sala y lee el panorama hacia donde la toca,
así guarda la profundidad; donde está vacío (sobre los muebles) deja ver el cristal de detrás. Lo de dentro va en un
tercer archivo que solo se carga al entrar. Cámara de Cycles: rotación (90°, 0, −90°) pone +X en el centro de la imagen.

## Salas como escena aparte (el Centro de Convivencia, 2026-12-21)

| Lo que pasó | La causa | El arreglo |
| --- | --- | --- |
| La vista iso tapaba las ventanas | Se cortaba media cáscara para ver dentro | Ventanas en el fondo izquierdo (bahías 82–214°) y cortar solo los muros que miran a la cámara (`normal(t).y < -0.3`) |
| El techo de pétalos salía como una estrella | Pétalos de ancho lineal | Perfil `min(1, 1,6 i/k) · sin(π i/k)^0,5` |
| La vista de techo enseñaba el suelo | Se pintaba la sala entera | `cascara(solo_techo=True)` |
| La madera salía roja | `MADERA` del kit pinta oscuro | `COLOR` con el tono miel de la lámina |
| Una escalera recta no se podía andar | Aterrizaba contra la baranda o entre muebles | Abrir la baranda donde aterriza (`en_puente`) y buscar celdas libres en el plano (`ocupado`) antes de fijar sus extremos |
| La madera de las salas no parecía la de las láminas (segunda tanda) | `MADERA` es madera oscura con nudos y `COLOR` es liso | Una textura propia de tabla clara con veta (`miel`), `palo` para que la veta corra a lo largo de un tubo y `MallaSala`, que cambia a esa madera lo que los muebles pintan en tonos miel o con `MADERA` |
| Cada lámina reparte los nichos a su manera | La cáscara tenía dos nichos fijos | `bahias(n)`: seis repartos de los nichos del fondo; los muebles se colocan con `en_nicho(N, d, f)` y no con ángulos fijos |
| Los planos de pared no coincidían con los de la lámina | La lámina dibuja «frontal» los nichos del fondo, «posterior» otra pared de almacén, «izquierda» dos ventanas y «derecha» la puerta | La pared de delante lleva tres nichos de almacén (`almacen`, no en el corte iso) y `PAREDES` dice qué tramo mira cada plano (`PAREDES_SALA` para las láminas que lo cambian) |
| Los muebles se veían pequeños | Las láminas dibujan el mobiliario más grande que a escala real | Escalar las piezas alrededor de 1,2 |
| Pintar tres salas a la vez no ganó tiempo | Un solo Blender ya usa los cuatro núcleos | Una sala cada vez (unos 100 s los nueve planos) |
| El plano «planta» nunca coincidía con el de la lámina | La lámina dibuja la planta en perspectiva: los muros se abren y enseñan su cara interior | Cámara en perspectiva desde arriba y algo adelantada, no ortográfica |
| El contorno de la sala no era el de la lámina | La lámina dibuja un huevo (más ancho del lado de las ventanas) con hombros curvos hacia el cuello de la puerta | `HUEVO` estrecha el ancho según x en `E()`, con la normal numérica; `cuello` hace los hombros; todo lo que mide el borde pasa por `fuera_de` y `extremos_en` |
| Las vistas de pared enseñaban patas y media sala | Se encuadraba la cuerda entera desde fuera | Cámara dentro de la sala (`lejos`), escala por el ancho del tramo y sin patas (`SIN_PATAS`) |
| Un charco de luz hecho con un polígono salió como una estrella rota | Caras casi coplanares con el suelo | No pintar luz con polígonos sobre el suelo: teñir el fondo o usar una lámpara |
| Un pase largo mezcló versiones del código | Cada sala lee el script al arrancar y se parcheó a mitad del lote | Tras el último parche, un pase entero nuevo antes de la revisión final |
| El exterior salía lavado al subir la luz del cielo | El mundo ilumina todo por igual | Película transparente sobre blanco, mundo cálido y bajo, y el sol fuerte y cálido |

## Exterior de una lámina de vistas (las Residencias, N2, 2026-12-22)

- Si la lámina dibuja vistas en perspectiva (laterales, 3/4), no se adivina la cámara: se miden en el recorte el pie de cada
  tronco, la cima de cada copa y dos o tres piezas sueltas (cascada, hojas), y se ajustan ojo, blanco y lente por mínimos
  cuadrados (`scipy.optimize.least_squares`, proyección de cámara con sensor de 36 mm). Si el dibujo no es coherente (IA), se
  fija la altura del ojo a la que se ven las cubiertas de canto y se vuelve a ajustar el resto.
- Las vistas ortográficas a lo largo de y (frente, espalda) no ven la profundidad: mover las copas al norte para destapar las
  cúpulas en la planta no cambia esas dos.
- La sala pintada tras el cristal (ficción del interior): panorama «rollo» de Cycles de la sala de verdad desde su centro
  a 1,3 m, en una concha que mira hacia dentro (`UNA_CARA`, emisiva con su textura: `EMIS_TEX`), solo hasta la altura de
  las paredes. Ponla en `BLANDO`: si no, el plano la toma por pared y la vivienda queda cerrada.
- Escalera escondida en las raíces: núcleo delgado hasta 4 m por encima de la cubierta de llegada, las patas más finas
  arriba, y un hueco sin patas (por su ángulo, sin azar) donde llega la escalera y sale la siguiente.
- Sobre cada cubierta, nada entre la rodilla y la cabeza: ni ramas de la copa (que salgan 3,8 m por encima), ni muebles
  donde sale o llega una escalera, ni caracoles anchos que dejen sin paso hasta las cúpulas del borde.

## Láminas de pieza tipo: puente y cubierta (el Centro de Convivencia, 2026-12-22)

- Una lámina de «pieza tipo» (S08 puente, S09 cubierta) se modela como una función con parámetros (`puente_tipo`,
  `cubierta_tipo`) y un grupo aparte solo para pintarla (`TIPOS`, fuera del modelo del juego); el edificio llama a la misma
  función con sus medidas. Así la revisión contra la lámina y el edificio no se separan.
- Sus vistas son ortográficas con los metros que abarca el recorte (último número de `VISTAS`). La vista desde abajo
  necesita la cámara volteada y esconder el suelo del estudio, o solo se ve el suelo.
- Un alzado de extremo de una pieza larga se pinta cortando una rebanada (`clip_start`/`clip_end`); lo que cruce el
  corte se ve seccionado, así que la rebanada debe abarcar la pila entera.
- La membrana con material de vidrio se transparenta sobre fondo blanco y deja ver la estructura: los pétalos van con
  color liso. Un pétalo necesita su ancho en metros sobre el disco, no un ángulo fijo, o se monta con el vecino cerca
  del cubo.
- En el puente, los arcos de la lámina bajan casi hasta el suelo (flecha de unas tres cuartas partes de la altura) y hay
  media pila en cada rellano: con arcos rebajados parece una pasarela.
- Una sala nueva con sus muebles contra el borde mira al centro con `hacia_centro(p)`; sumar π enseña la espalda.
- Los ayudantes que cambian de carpeta (`cd` al repositorio) necesitan la carpeta de salida absoluta.

## Peso y publicación

- Un solo archivo pesaba 20 MB. Ahora son dos: lo que se ve al llegar (9 MB) y el detalle de cerca (14 MB), que usa los
  materiales del primero.
- **El segundo edificio se viste con las texturas del centro** (`comunes` en `escribir_glb`, `viste` en el adaptador): la escuela pesa
  11 MB y el centro 23. La escala de cada textura va en `extras.escala`.
- De noche el metal se ve negro, porque solo refleja el cielo: `EdificioArbolArte.frame` le da un brillo propio muy suave.
- En los materiales que brillan (`cian`, `luz`) el juego no mezcla el color de cada pieza: si algo tiene que brillar verde, va en `color`.
- Mirando la torre desde la plataforma se dibujan unos 530 000 triángulos. No se ha medido en un teléfono.
- Antes de subir, `git fetch` y fusionar `integracion`: se mueve mucho, y el choque habitual es el CHANGELOG (se quedan las dos líneas).
- El corredor sin npm no comprueba tipos. Lo hace el trabajo «comprobaciones» del CI: míralo después de subir. Los de «experiencia»
  se cancelan cada vez que entra otra subida.
- Borra `tools/blender/__pycache__` antes de guardar los cambios.
- **Luz en las vistas de sala sin pagar sombras**: luces puntuales sin sombra (`luces_de_sala`) dan relieve y brillo a
  la madera de color liso por nada de tiempo; con sombra, cada vista tarda minutos más. A 150 W van bien; a 900 se quema.
- **La sala que se pinta no es siempre la que se juega**: la vista levanta solo el grupo de la sala, pero el modo `salas`
  metía además la madera del árbol que cruza la cúpula. Tras tocar una cúpula por dentro (`por_dentro`), entra en el juego
  y mira arriba antes de darla por buena.
- En `VISTAS`, una vista en perspectiva lleva primero **adónde mira** y luego **el ojo**.

## SAB-006 (2026-12-25)

- **`torno` tapa sus dos extremos** con un disco del radio del primer y del último punto del perfil: un aro hecho con
  `torno` sale macizo (los ventiladores y los quemadores eran discos). Para aros, `sector`.
- **Lo que solo brilla va con color negro**: en un material emisor el color de vértice se suma; con blanco sale pálido.
- **El sol del kit quema los colores lisos claros** en las vistas de sala: se oscurecen un punto los colores, no la luz.
- **Los alzados de una lámina ilustrada no son proyecciones**: vanos desiguales y aplastados. Se da a cada sala su altura
  de muro y su encuadre, y se compara mueble a mueble, no píxel a píxel.
- **Antes de calibrar la cámara, medir la lámina**: con la altura de una terraza conocida (N0) sale la escala en píxeles
  por metro, y de ella el ancho y el alto del encuadre y la altura de las copas. Calibrar a ojo costó varias vueltas.
- **Cuando dos vistas no casan, apuntarlo y seguir a la más rica**; no promediar sin decirlo (terrazas de 19 m en la
  principal y de 12 en la inferior).
- **Una sala por Blender**: once salas con nueve vistas son unos 40 minutos; se lanza el bucle en segundo plano y entre
  tanto se revisa la vuelta anterior y se escriben las correcciones en una copia del script (no sobre el que está
  pintando).
- En este PC no hay `python3` ni PIL: las ediciones en lote van con `sed -f`, y la comprobación de sintaxis, con el Python
  de Blender (`--python-expr "import ast; ast.parse(open(ruta, encoding='utf8').read())"`).
- **La planta dice dónde y de qué tamaño; el alzado, qué hay**: los muebles pegados al muro y poco hondos no se parecen
  a ninguna planta. Se separan del muro (`SEP`) y, al acercarlos al medio, se estrechan en la misma proporción para que
  sigan entre sus dos pilares.
- **Si la isométrica de una lámina corta la sala de otra forma (media sala, cámara más baja), la sala lleva su propio
  corte y su cámara**: comparar la cocina con el corte de las demás no enseñaba nada.
- **Borrar un tramo con `sed 'a,bd'` contando con el siguiente `def`**: comprobar antes qué hay entre los dos (se
  llevaron tres funciones). Tras cada edición en lote, además de la sintaxis, mirar que todo lo que se llama exista.
- **Textura que se tiñe**: una textura clara (media cerca de 0,9) que multiplica el color de cada pieza da veta a todo el
  dorado y todo el acero sin tocar una sola llamada; con poco contraste y casi sin relieve, o de lejos parece camuflaje y
  en los tornos, aros. A 256 px y sin mapa de relieve donde no se va a ver (once salas la cargan).
- **La veta va a lo largo de `u`** en lo que se hace con `tubo` (que cuenta `u` a lo largo): si se pinta «a lo largo de
  `v`» como la madera del kit, en los tubos sale en anillos.
- **Una trenza se lee si hay hueco**: ocho tallos que llenan el contorno son un tronco con nervios; con el 85 % del
  contorno, un corazón oscuro y los tallos pasando por encima y por debajo (radio ± 16 %), se ve la trenza desde lejos.
- **Dentro de una función que es un cierre, no reusar el nombre de la variable capturada** (`k` del árbol): Python la
  hace local en toda la función y falla más arriba, lejos del cambio.
- **Andarlo es revisarlo**: una prueba que anda el plano a pasos de 15 cm desde la puerta del suelo y exige llegar a cada
  terraza y a cada puerta de sala encuentra lo que ninguna vista enseña (una pieza dibujada en el origen por faltarle su
  `m.con`, una pasarela que atraviesa una cúpula, un barandal sin hueco). A pasos de 30 cm se cuela por los barandales.
- **Terrazas que se solapan**: en el arco de una que queda dentro de la otra no va barandal (`lente`), o se cierran el paso
  entre sí aunque estén al mismo nivel.
- **Un caracol y su hueco**: el juego da el caracol hasta su radio más 20 cm y la terraza desde el radio del hueco; si
  entre los dos queda aire, es pared. Y cada tramo necesita su hueco en el barandal donde llega y donde empieza el siguiente.
- **Los asientos fuera de los obstáculos de una sala**: con los respaldos, las mesas de un comedor no dejan paso; se
  quitan al leer los muebles (no del modelo).
- **Una sala y su paisaje de fondo no caben en la misma caja de 16 bits**: `escribir_glb` guarda las esquinas en pasos
  de una sola caja para todos los nodos del archivo (así cierran las piezas que se tocan). Con la sabana de fondo, de
  más de un kilómetro, los pasos de la sala eran de 16 mm: las capas a menos de eso (el tablero de una mesa y su
  taracea, una pantalla y su marco) caían a la misma altura y parpadeaban en el juego, aunque en Blender se vieran bien.
  Con `paso=0.002` cada nodo va en su caja, en pasos de 2 mm (unos 15 kB más por sala). Las salas de SAB-002 siguen en
  la caja común. Y aun así, dos capas vistas de lejos piden un centímetro entre ellas.
- **Un techo, en el juego, solo recibe la luz de abajo**: la escena interior lo alumbra con el color del suelo de su luz
  de hemisferio, tenue y marrón, y un yeso rosado sale pardo oscuro. Un material propio para el techo con brillo
  (`emis` pequeño en Blender, donde casi no se nota; en el glTF va el color entero) lo deja claro sin tocar la luz que
  comparten todas las salas. Dos materiales con la misma textura la guardan una sola vez (`fotos` en `escribir_glb`).
- **Un nervio de techo ancho va plano**: una rama redonda del ancho que dibuja la lámina (más de un metro) colgaría
  hasta la cabeza en una sala de 3 m; una banda plana con el lomo algo levantado (`costilla`) da el mismo dibujo.
- **Mover una pieza crea choques que las vistas no enseñan** (SAB-006, tres tandas seguidas). Las vistas de lámina miran
  de lejos y el plano de pisar no mira la altura libre: una escalera puede pasar bajo una terraza o a través de una
  membrana y todo sale en verde. El guion del edificio lleva una comprobación propia (`choques` en `sab006.py`): muestrea
  la malla dura y mira el paso de cada escalera, pasarela y caracol, el interior de cada cúpula y el hueco de cada tronco.
  Corre en cada exportación y tiene que dar cero. La primera vez encontró 13, la mayoría de vueltas anteriores.

## Modelos de guerra (color por vértice, vistos desde arriba)

- **Simplificar el edificio real no sirve para la guerra**: a 15 000 triángulos sale a jirones. Un modelo propio hecho
  desde la lámina RTS, con piezas grandes, se lee mejor con los mismos triángulos (`rts_edificios.py`).
- La luz de la guerra es cálida y su rebote, marrón: un blanco de lámina se pinta más frío y claro (`0xEEF2FC`), y lo que mira
  hacia abajo, azulado, o sale beis y sucio (`rts_polo.py`).
- Cristal: en su propia malla (`<id>-vidrio`), con material sin luz, azulado y a 0,2 de opacidad; con luz y más opaco se ve gris. Marcos aparte, y plantas y una sala encendida detrás.
- Comparar también el cenital desde la primera tanda: en la guerra se ve la copa antes que el alzado.
- Lo que ha de tomar el color del bando va en su malla (`<id>-tela`) y `encaja` la pone con el molde del edificio, no con el suyo.
- **La luz de la guerra es fuerte y aclara todo**: un color claro se va a blanco y un negro `0x1F1E28` sale gris morado.
  Los colores van más oscuros y saturados de lo que pide la lámina; el negro, casi cero (`0x050508`); el agua que brilla,
  azul medio (`0x0590D6`), no celeste.
- **Un color mezclado en el nervio de una hoja tiñe media hoja** (el color por vértice se reparte por todo el triángulo):
  el filo de oro va en una fila de vértices propia, pegada al borde.
- **Lo que se lee desde arriba son copas, cúpulas y emblemas**: los abanicos solares, la manzana y el escudo van vueltos
  hacia el frente y hacia arriba; las copas, con matas de hojas claras encima (`lobulos`), no con una bola lisa.
- **En la guerra los edificios miran al centro del campo**: los propios se ven por detrás. Lo que distingue al edificio
  tiene que leerse también desde atrás, o cambiar hacia dónde miran (`guerra-vista.ts`).
