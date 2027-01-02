# SAB-002, Centro de Formación Intelectual: revisión contra su paquete

Berón (2026-12-25) descargó el paquete entero (`SAB-002_Paquete_entero`, en Documentos de su PC; no se toca) y pidió
revisar si el modelo requiere arreglos, «bucles sin límite de iteraciones». El LEEME manda: el concepto original
(`00_Concepto_original`) y el dossier prevalecen sobre todas las láminas; las de M01–M15 y E01–E06 son auxiliares.
Medidas de referencia: 76 × 54 × 68 m (nunca 116 × 86 × 72).

## Cómo se hace

SAB-002 es la escuela de Lengai (`tools/blender/centro_intelectual.py`) con los materiales que Berón rehízo en
Santuario_V05. `tools/blender/sab002.py` importa la escuela y sobrescribe solo lo que cambia, así la escuela de Lengai
queda igual. Exporta los tres niveles como los GLB de Berón (sus materiales y texturas por nombre), y
`tools/blender/sab002_juego.py` los convierte como antes (exterior, cinco salas aparte, texturas compartidas). El plano
para andar sale del mismo modelo: `src/modules/lengai/data/sab002-plano.ts`. La puerta y el patio de la sabana
(`src/modules/sabana/domain/edificios.ts`) se calculan desde el pie de su rampa.

La cámara del concepto se calculó con ocho puntos de la imagen (los pies de los tres árboles, las cumbres de cúpulas y
toldos), con un error medio de 35 px. Cada vuelta se pinta desde ella, al lado del concepto.

## Hecho

1. **El telescopio y las copas.** Telescopio de latón con aros de oro que sale por la ranura de la cúpula. El dossier lo
   pide identificable en RTS. El pie sigue donde estaba el de la escuela, para que el observatorio se vea por dentro.
   Las copas suben, se ensanchan y se redondean como en el concepto, sin tocar ninguna cúpula.
2. **La subida.** El concepto no tiene el pórtico de la lámina 07 ni la gran rampa delante del árbol central. La rampa
   desde el suelo sale del oeste (170°) y rodea el tronco por el norte hasta la recepción (13 %). Con
   `ENTRADA_ESCUELA = True` vuelve la de la escuela: se exporta otra vez, y el plano, el patio y la puerta la siguen.
3. **El agua y el emblema.** El dossier 03 pide un solo mini Comandante del Agua, de hilos de agua translúcidos con
   ramas hacia el cielo, en su propio eje, en la sala de monitoreo. Aquí esa sala es la cubierta abierta de la
   recepción. Su chorro cae por un hueco con barandilla hasta un manantial entre las raíces, nunca desde la cúpula. El
   gran emblema atómico dorado va de pie, bajo el observatorio y mirando al sur.
4. **Las salas y sus actividades (tanda 4).** Las 24 actividades (I01–I24) van en los cinco pabellones que ya había,
   sin ampliarlos. Química lleva su aula al oeste, cuatro vitrinas de gases, bancos y armarios de reactivos, de
   seguridad y de frío. Física, su aula al este, la bobina de Tesla, el banco óptico, el plasma, el péndulo, los
   engranajes, la esfera armilar y el brazo mecánico. Biología, los bancales, la cabina de bioseguridad, la cámara de
   cultivo, el biorreactor, los microscopios y dos acuarios. La biblioteca, mesas de lectura, el aula de matemáticas
   y dos armarios de servidores. Entre los muebles y por las puertas pasan tres personas juntas (§2.15 de
   `docs/design/reglas.md`). `sab002.py paso` lo mide sobre el modelo; `salas-interiores.test.ts` lo prueba en el
   juego, de la salida a cada puerta.
5. **Puertas entre salas.** Química con física, biología con la biblioteca, física con la biblioteca, y el
   observatorio con biología y con la biblioteca. Química no tiene sitio libre para una puerta a biología; se llega por
   física y la biblioteca.
6. **Choques.** `sab002.py choques` busca algo duro en el paso de la rampa nueva y sobre el mini Comandante, y
   `exportar` se para si encuentra alguno. El mini Comandante va a 9,6 m del eje, fuera de la espiral, con su hueco y
   su manantial delante. El emblema cuelga de la cara de abajo de la terraza del observatorio por dos barras de oro.
   El pie de la rampa sigue la curva: con la esquina recta, la baranda de un tramo cruzaba el paso del otro. Las
   rampas propias de la escuela (`espiral`, `ronda`, `paseo`…) tienen pasos con la cabeza justa bajo su terraza que la
   escuela de Lengai también tiene; no se tocan aquí.

7. **Química y física abiertas.** Como en el concepto, son pabellones abiertos: la carpa sobre postes finos y arcos
   apuntados, con una baranda baja de oro y bronce entre los postes en lugar del cristal (la escuela, por las láminas
   09 y 12, los acristala). `SAB002_LABS_CERRADOS=1` vuelve al cristal. En el observatorio, las dos consolas junto a la
   pared sur salen y el atril se aparta, para que haya 2 m de paso hasta cada pieza.
8. **Avisos del revisor, resueltos.** El mini Comandante va a 11 m del eje (a −100°), fuera del alcance de la espiral
   con sus ramas (su hueco, en el punto 10). `choques` mira
   ahora cada camino del edificio junto al Comandante, por debajo de su copa y una cabeza por encima, así que la
   espiral cuenta, y también en `exportar`. El pie de la rampa se alarga solo 1,5 m por la curva y arranca a 11,1 m del
   tronco izquierdo, fuera de su campana de raíces (lo vigila `edificios.test.ts`).

9. **Lo que el dossier pide y aún no estaba (tanda 6).** La recepción es la sala de monitoreo (I01). El mini Comandante
   queda libre en su frente, con dos puestos de monitoreo que lo miran desde el lado del tronco. El mostrador de la
   escuela pisaba el hueco del agua y se aparta al este. Junto al hueco está el banco de investigación hídrica (I22). Al
   fondo de la cubierta van los aseos (I24: dos cabinas cerradas, puertas anchas y a ras del suelo) y las instalaciones
   técnicas (I23: depósitos de agua potable y de riego, bombas y cuadros). La terraza de investigación es el taller de
   ingeniería (I12), diseño y simulación (I13) y robótica (I14), con su banco de engranajes, un puesto de dos pantallas,
   el brazo y un pequeño robot de seis ruedas. El estudio colectivo (I18) es la terraza de estudio, y el control
   astronómico (I21), las consolas del observatorio. Con eso, las 24 actividades tienen su sitio.
   `sab002.py vistas <carpeta> agua,terrazas` las pinta de cerca.

10. **Láminas I01 y E05.** Como en I01-A, el mini Comandante sale del propio hueco con barandilla (de −110° a −90°,
    entre 9 y 13 m del eje): su tronco de agua es el chorro que cae hasta el manantial. Los puestos de monitoreo lo
    miran desde los dos lados del hueco. Como en E05-A, el manantial lleva nenúfares, juncos y un arroyo que sale hacia
    la sabana entre piedras, el agua a la que llegan los animales.

11. **Lámina I20-D.** El emblema lleva el núcleo de oro, con un brillo cian en la cintura, y un electrón cian en cada
    órbita. El núcleo se sujeta con dos barras a la órbita horizontal, para que no flote. Las banderas siguen verdes,
    como en el concepto: azules solo aparecen en esa lámina tardía. Lámina E03 (accesos): un rellano redondo al pie de
    la rampa quedaba encajado entre las raíces de los dos árboles, así que no se pone. `vistas … pie,emblema` los
    enseña.

12. **Avisos del revisor sobre la recepción, resueltos.** La mesa de investigación hídrica recibe el ángulo en grados
    (`mesa_lab` lo convierte) y queda a −64°, junto al hueco y fuera de donde se baja de la rampa. Los puestos de
    monitoreo sientan a la persona del lado de fuera, mirando al Comandante por encima de las pantallas. El anillo del
    suelo se corta sobre el hueco (`anillo_suelo`). El mostrador pasa a 9 m y −45° sin el arco de la escuela, porque
    encima pasan la rampa y una rama del tronco, y su átomo baja a 2 m. Los aseos van a −170°. La vela de −156° pasa
    sobre los puestos de orientación (8,4 m, −141°) y la de 176° se quita, porque su sitio es el de los aseos
    (`VELAS`). La mesa de −160° se quita y la de −12° pasa a −6° y 10,4 m, lejos del poste de la vela. Los sofás se
    acercan a 11,1 m, fuera de los postes de la arcada, y la maceta que estaba sobre la llegada de la rampa se quita.
    `choques` revisa ahora también los muebles de la recepción (`choques_muebles`): ninguna pieza a menos de 12 cm de
    otra ni del edificio (postes, barandillas, tronco, velas) entre 8 cm y 4,8 m sobre el suelo, ninguna sobre el
    hueco y ninguna en una senda. Con la colocación anterior encontraba diez choques, y ahora ninguno.

13. **Revisión final (2026-12-26, tanda 7).** Vista por vista contra el concepto, y mirando los GLB del juego, no solo los
    renders de Blender. Diferencias encontradas y corregidas:
    - **Telescopio.** `sab002_juego.py` adivinaba por la forma qué era mueble y qué cúpula, y cortaba el tubo dentro de
      la cúpula: flotaba, con el borde hecho tiras. Ahora `sab002.py` exporta los muebles en nodos aparte (`*mueble`) y lo
      construido queda entero. El tubo es más fino (boca de 2,5 m) y lleva más aros.
    - **Toldos** verdes con costuras crema y el paño del frente crema (salían al revés). **Barandillas** abiertas, de
      postes y cables, sin cristal. **Recepción** sin la arcada de la lámina 06, que cruzaba la copa del mini Comandante.
      **Cristal** verde azulado oscuro en el observatorio y la biblioteca, y dos paños de lona en la cúpula.
    - **Salas vistas desde fuera.** Los laboratorios abiertos se veían vacíos, con armarios a medio cortar. Los nodos
      `*fuera` (`vista_sala`) ponen solo lo que enseña el concepto: vasijas cian, esfera armilar, plantas y libros. Es
      el «interior ficticio, malla simple» del dossier; el interior de verdad sigue sin dibujarse desde fuera.
    - **Arroyo** en una sola cinta curva, a ras del suelo (antes se hundía). **Copa izquierda** 4 m más baja.
    - **Dentro de las salas.** Cada escena lleva su terraza entera y los árboles que la cruzan, cortados limpios
      (`de_la_sala`, `recortar`). Antes los troncos acababan en astillas, el piso en dientes de sierra y asomaban trozos de
      otras terrazas. Con eso se va el parpadeo de SM9.
    - Comprobado: `choques` 0; `paso`, todo al alcance en las cinco salas; polígonos, 435 265 / 244 173 / 77 524.
    - `exportar` ya no necesita el GLB de Berón: si no está, toma los materiales y texturas de lo publicado.

14. **Pizarras por materia y hoja dorada (2026-12-26).** Cada pizarra y pantalla enseña lo de su sala, como en I02, I05,
    I08, I17 e I20: moléculas, órbitas y onda, planta y ADN, figuras, galaxia y fases de la luna; en la recepción, el mini
    Comandante y sus lecturas. Los pendones llevan la hoja dorada del concepto, no el átomo de I20-D (el concepto manda).
    Son dos texturas nuevas, `pizarras.png` y `pendon-hoja.png` (`tools/blender/texturas_sab002.py`). Las de Berón,
    `pantalla.png` y `pendon.png`, siguen en `public/modelos/sab-002/`; para volver a ellas, exportar con
    `SAB002_TEXTURAS_ORIGINALES=1`.

## Pendiente

- El patio va a 12 m del pie de la rampa, girado 40° al norte, con 5 m de
  radio, y la puerta a 13,5 m. Los dos quedan fuera de las raíces del árbol izquierdo (lo vigila `edificios.test.ts`),
  y la del catálogo es la misma que la de la sabana (`PUERTA_PLANO_SAB002`).

- **Corregido al fusionar la recepción** (sin Blender): `choques_muebles` aclaraba una pieza de más de 5 000 puntos y
  la seguía aclarando en cada trozo, hasta dejar huecos de medio metro por donde un poste pasaba sin verse. Ahora parte
  en trozos los puntos del otro y nunca la pieza (probado con numpy: un poste dentro de una pieza de 12 000 puntos sale).
  Repetir `choques` en la próxima exportación. Paso en la recepción, medido sobre su plano: desde la llegada de la
  rampa, un cuerpo de 2 m llega al pie de la espiral y a 22 de 24 sectores (como antes), y su centro queda a 1,2–2,2 m
  de cada mueble (a 3,7 m del medio del mostrador, de radio 1,7).

## Reproducir

```sh
blender -b --factory-startup --python tools/blender/sab002.py -- vistas <carpeta> concepto
blender -b --factory-startup --python tools/blender/sab002.py -- exportar <carpeta de los glb>
"<python de Blender>" tools/blender/sab002_juego.py <carpeta de los glb>
```
