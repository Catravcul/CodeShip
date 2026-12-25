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

## Pendiente

- **Tanda 4.** Amueblar las salas con las 24 actividades (I01–I24), agrupadas en los pabellones que ya existen, sin
  ampliarlos. Hay que dejar paso para tres personas juntas entre los muebles y por las puertas (`docs/design/reglas.md`).
- Química y física abiertas, como en el concepto (por ahora siguen con sus fachadas de vidrio).

- **Aviso del revisor (fusión de la tanda 3).** El mini Comandante del Agua (`MINI`, 6,6 m a −95° en la recepción) queda bajo
  la rampa `espiral`, que pasa por −93° a unos 6,7 m del centro y a 9,1 m de alto, 2,7 m sobre la recepción: la rampa
  atraviesa su chorro y sus ramas. Moverlo fuera de la huella de la espiral (radio de 9 m o más, u otro ángulo).
- **Aviso del revisor (fusión de la tanda 3).** El emblema atómico cuelga 0,4 m fuera del borde de la terraza del
  observatorio y 2,4 m por debajo; sus dos soportes suben solo 0,6 m y no tocan nada (`docs/design/reglas.md`: nada en el
  aire). Llevar los soportes hasta la cara de abajo de la terraza, o subir el emblema hasta que la toquen.
- Hecho al fusionar (sin Blender): el patio va a 10 m del pie de la rampa con 5 m de radio, fuera de la campana de raíces
  del árbol izquierdo (lo vigila `edificios.test.ts`), y la puerta del catálogo es la misma que la de la sabana
  (`PUERTA_PLANO_SAB002`).

## Reproducir

```sh
blender -b --factory-startup --python tools/blender/sab002.py -- vistas <carpeta> concepto
blender -b --factory-startup --python tools/blender/sab002.py -- exportar <carpeta de los glb>
"<python de Blender>" tools/blender/sab002_juego.py <carpeta de los glb>
```
