# Crear un edificio-árbol: plan e índice

Cómo llevar una lámina de edificio de Berón al juego: un script de Blender lo construye, exporta el modelo y también el
plano por donde se anda. Sale de hacer el **centro de entrenamiento de la sabana** (2026-12-18), que es el ejemplo completo:
[sabana-lengai.md](../design/sabana-lengai.md#el-centro-de-entrenamiento-el-primer-edificio-árbol-2026-12-18).

Lee esta página entera antes de empezar y [lecciones.md](lecciones.md) antes de modelar. No hace falta leer las 4 000 líneas
de los scripts: abajo está qué función usar para cada cosa.

## Qué pedir a Berón al empezar

1. **Las láminas, y cuál manda.** Si hay una sin número con varias vistas, pregunta si es la original. En el centro se siguió
   la última numerada y hubo que rehacer el edificio entero: mandaba la original, y las numeradas solo daban las piezas.
2. **En qué santuario va y qué se hace dentro.**
3. **Permiso para descargar**, solo si hacen falta texturas nuevas. Las de madera, corteza, piedra, musgo y helecho ya están.

## Las reglas (de Berón)

- El árbol vivo es la base y se le añaden soportes; no al revés.
- Muy alto, «para que no molesten a la flora y fauna del lugar»: se pisa por encima del árbol más alto del sitio. Debajo
  sigue el paisaje, y en el suelo solo se ocupa el pie de la subida.
- Lleno de plantas, en los tejados y en los bordes.
- Pisos «acogedores altos e iluminados»: 5,4 m de piso a piso, lámparas, guirnaldas, cortinas y alfombra.
- Se sube directamente a `integracion` para probarlo en vivo.

## El plan, por fases

Cada fase acaba con su comprobación, y desde la 2 se publica al final de cada una: Berón corrige viéndolo.

| Fase | Qué se hace | Se acaba cuando |
| --- | --- | --- |
| 0. Leer la lámina | Ampliar **cada** vista (`recortar.py`); tabla con cubiertas, alturas, pisos por torre, puentes por nivel, forma de los tejados, emblema, banderas y luces; elegir el sitio | Cada vista está leída y la tabla responde a la lista de abajo |
| 1. Kit común | Sacar lo reutilizable (ver «El código») sin cambiar el centro | El centro exporta los mismos triángulos y `centro-plano.ts` no cambia |
| 2. Silueta | Árboles, soportes, cubiertas, pisos, tejados lisos y puentes, sin muebles. Publicar | De frente, de lado y desde arriba coincide con la lámina |
| 3. Andar | Plano, escaleras, sitios del Mapa y pruebas del recorrido | Pasan las pruebas y se llega andando desde el suelo a cada piso |
| 4. Por secciones | Una sala cada vez, con su lámina: muebles, cerramientos, luces, plantas | Cada comparación se parece a su lámina, por fuera y desde dentro |
| 5. Acabado | Niveles de detalle, peso, noche, documentos y CHANGELOG | Publicado y comprobado en vivo, de día y de noche |

**La lista de la fase 0**, que son las correcciones que hizo Berón una a una sobre el primero: ¿qué queda en el centro y qué
asoma detrás? ¿A qué altura está lo más bajo? ¿Cuántos pisos tiene cada torre? ¿Cuántos niveles de puentes, y a los dos lados?
¿El tejado es recto o curvo? ¿La punta es plana o aguda? ¿Cuánto mide el emblema respecto al tejado? ¿De dónde cuelgan
las banderas? ¿Qué está iluminado?

## El código

| Archivo | Qué tiene |
| --- | --- |
| `tools/blender/kit_arbol.py` | Materiales, `Malla`, vigas, troncos, ramas, copas, hiedra, `foto`, `comparar`, `escribir_glb` |
| `tools/blender/centro_entrenamiento.py` | Piezas sueltas: `tablero`, `pabellon`, `tejado`, `puente`, `helicoidal`, `baranda`, puertas, ventanas, muebles, baños, depósitos, señales |
| `tools/blender/centro_arbol.py` | El edificio: tablas arriba (`CUBIERTAS`, `ALTAS`, `PUENTES`, `HELICES`), una función por torre, `GRUPOS`, `VISTAS` |
| `src/modules/lengai/data/centro-plano.ts` | Generado al exportar: pisos, puentes, caracoles y celdas ocupadas. No se edita |
| `src/modules/lengai/domain/centro-entrenamiento.ts` | Dónde está, por dónde se anda (`pisoCentro`), dónde no crecen árboles, sitios del Mapa |
| `src/adapters/three/centro-entrenamiento.ts` | Carga en dos archivos, niveles de detalle por cubierta, luces de noche |

**El segundo edificio empieza por la fase 1**, porque hoy parte de lo común está escrito solo para el centro:

- A un `tools/blender/edificio_arbol.py`: `raices`, `vestir`, `arbol`, `soportes`, `vergel`, `anillo_verde`, `pendon`, `brocal`,
  `lampara`, `acogedor`, `iluminar`, `emblema_luz`, `ocupado` y `puntos_de`. No dependen de las tablas del centro.
- `nivel`, `rumbos`, `extremos`, `eje`, `pasarelas`, `levantar` y `escribir_plano` sí leen esas tablas: hay que pasárselas. Importarlas tal
  cual construiría con las medidas del centro.
- En `domain/`, `apoyos` y `pisoCentro` pasan a recibir el plano y el sitio; en el adaptador, la clase recibe el modelo y los pisos.
- `puntos_de` descarta lo que pasa de 45 m de alto: súbelo si el edificio nuevo se pisa más arriba.

La extracción está bien si al exportar el centro salen los mismos triángulos (cerca, media, lejos) y `git diff` no enseña cambios
en `centro-plano.ts`: plataforma 70494 33615 18712; torre 195907 73539 31156; yoga 126190 46919 20188; gimnasio 93740 38283
18904; marciales 103034 43608 17072; observacion 107198 42549 16514; este 66600 24477 9138; acceso 62466 14651 4966; jardin
60496 26108 8220.

## Herramientas

Con la máquina de Berón (sin npm). `BL` es `"/c/Program Files/Blender Foundation/Blender 5.1/blender.exe" -b -t 3 --factory-startup --python-exit-code 1`.

| Para | Orden | Tarda |
| --- | --- | --- |
| Ampliar una vista con cuadrícula | `$BL --python tools/blender/comprobar/recortar.py -- <lámina> <salida.jpg> x0,y0,x1,y1 <alto>` | segundos |
| Pintar el modelo bajo la lámina | `$BL --python tools/blender/centro_arbol.py -- vistas <carpeta> frontal,iso` | 2,5 min |
| Exportar modelo y plano | `$BL --python tools/blender/centro_arbol.py -- exportar public/modelos/centro-entrenamiento.glb.gz src/modules/lengai/data/centro-plano.ts` | 2 min |
| Verlo como en el juego, sin publicar | [visor-edificio.html](../../tools/blender/comprobar/visor-edificio.html) (las instrucciones, en su cabecera) | segundos |
| Pruebas del recorrido sin npm | `bash tools/pruebas-sin-npm/correr.sh src/modules/lengai/domain/centro-entrenamiento.test.ts` | segundos |
| Comprobar en vivo | `?prueba=1`, entrar en la sabana; en la consola, `codeshipPropia.ir("centro:torre")`, `.pies()`, `.prueba.centro`, `.prueba.fijarHora(19.5)` | la web tarda unos minutos en publicarse |

Para ir rápido: junta varias correcciones antes de pintar, pinta solo las vistas que cambian, exporta mientras miras las
imágenes y usa el visor para los interiores. Un solo Blender a la vez: el PC tiene dos núcleos.

## Al acabar

Añade a [lecciones.md](lecciones.md) lo aprendido, corrige aquí lo que ya no sea cierto y pon el edificio en la tabla.

| Edificio | Dónde | Script |
| --- | --- | --- |
| Centro de entrenamiento físico | Sabana | `tools/blender/centro_arbol.py` |
