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

## Pendiente


- Hecho al fusionar (sin Blender): el patio va a 10 m del pie de la rampa con 5 m de radio, fuera de la campana de raíces
  del árbol izquierdo (lo vigila `edificios.test.ts`), y la puerta del catálogo es la misma que la de la sabana
  (`PUERTA_PLANO_SAB002`).

- **Avisos del revisor (fusión de las salas con actividades).**
  - `sab002.py choques` no ve el choque para el que se hizo: mira de 5,8 a 7 m sobre la recepción y `exportar` solo
    comprueba la senda `entrada`, no `espiral`, que pasa a 2,7–2,9 m. El mini Comandante (radio 9,6 m, ramas hasta 2,2 m)
    llega a 7,4 m del centro, y la espiral va de 5,2 a 8,2 m hacia −100°: si sus ramas cruzan el borde de la rampa, la
    guarda da 0. Mirar desde la rampa (unos 2,7 m) hasta la cabeza (unos 4,9 m), sin contar la malla del propio Comandante,
    o añadir `espiral` a las sendas que se comprueban junto a `MINI`.
  - El pie nuevo de la rampa (`entrada` pts[0] = (−17,46, 0,03), alargada por la tangente `_ini - _tan * 3.0`) queda a
    9,76 m del tronco izquierdo (−23, −8), dentro de su campana de raíces de 10,5 m. En el plano se anda (no la bloquea),
    pero puede arrancar entre raíces o piedras: acortar o girar ese tramo y vigilarlo con una prueba como la del patio.

## Reproducir

```sh
blender -b --factory-startup --python tools/blender/sab002.py -- vistas <carpeta> concepto
blender -b --factory-startup --python tools/blender/sab002.py -- exportar <carpeta de los glb>
"<python de Blender>" tools/blender/sab002_juego.py <carpeta de los glb>
```
