# Crear un edificio-árbol: plan e índice

Cómo llevar una lámina de edificio de Berón al juego: un script de Blender lo construye, exporta el modelo y también el
plano por donde se anda. Sale de hacer el [centro de entrenamiento](../design/sabana-lengai.md#el-centro-de-entrenamiento-el-primer-edificio-árbol-2026-12-18)
y la [escuela](../design/sabana-lengai.md#la-escuela-el-segundo-edificio-árbol-2026-12-19) de la sabana.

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
- **Lo primero es que se parezca al diseño** (2026-12-21): las medidas, el aforo, las descripciones y las reglas del dossier son
  orientativas; manda lo que se ve en la imagen. Si dos láminas no coinciden, la más rica. Que no falte ningún componente,
  dentro ni fuera, y que las texturas sean las mismas.

## Lo que dice el maestro de la Sabana (V4.8, [../canon/sabana.md](../canon/sabana.md))

Leer del maestro la fila del edificio (§05) y su actualización (§13–§19). Reglas que valen para todos:

- **Códigos estables SAB-001 a SAB-026** (§05), cada uno con su zona (A ciencia NO, B formación física NE, C comunidad
  E central, D producción O central, E salud y simbiosis SO, F movilidad SE) y su papel RTS y de mundo abierto. En el
  código: SAB-001 = `centro`, SAB-002 = `escuela` (y su variación `SAB-002`), SAB-003 Matriz, SAB-004 Residencias,
  SAB-005 Convivencia, SAB-006 Alimentación. El orden de trabajo no cambia los códigos.
- **El árbol conserva tronco, ramas, copa y follaje completos** (§16): nunca pilares desnudos. Varios pisos útiles antes
  de ocupar otro punto del suelo; troncos separados, paso de fauna debajo y puentes con destino.
- **Se lee desde arriba** (§16): silueta, planta, elemento protagonista y emblema grande visible a zoom RTS.
- **Una plantilla por interior** (§17): código Ixx por sala (sufijos A, B, C si no cabe), planta sin techo, cada pared
  (las curvas por sectores), suelo, techo, dos isométricas, cortes y componentes aislados; puertas y muebles en la misma
  posición en todas las vistas; fondo neutro. No juntar salas distintas en una lámina.
- **Extensión de BIO-001** (§15, §18, §19, [../canon/bio-001.md](../canon/bio-001.md)): agua organizada del mismo ser,
  sin reactor propio ni papel estructural, subordinada al conjunto; los servicios esenciales del edificio funcionan sin
  ella (SAB-008).
- Iluminación localizada, **sin fuego abierto** (§03); paleta orientativa en §03. Blender a 1 unidad = 1 m.
- Las vistas generadas de caras ocultas son hipótesis; la imagen aprobada y las decisiones de Berón mandan (§11).

## Exterior e interior: dos mundos aparte (Berón, 2026-12-21)

«Son mundos aparte»: cada edificio tiene **dos escenas** que no tienen que encajar entre sí.

- **Exterior** (lo que se ve desde la sabana): el árbol, las cubiertas, los puentes y las salas por fuera. Tras los cristales
  van interiores ficticios (pintados, `interiores-pintados.ts`), para no pesar.
- **Interior** (se carga al entrar en el árbol): las salas de verdad, detalladas al máximo, con un exterior ficticio en las
  ventanas. No importa que su tamaño o su sitio no cuadren con el exterior.

Así cada escena se modela contra sus propias láminas y se revisa por separado. En los scripts: uno para el exterior
(`<edificio>.py`) y otro para las salas (`<edificio>_salas.py`), cada sala de pie sola, con su lámina.

**La escena interior en el juego (común a todos los edificios).** Cada sala es un archivo suelto,
`public/modelos/<edificio>-<sala>.glb.gz`, con la sala y la sabana pintada alrededor para el catálogo (modo `exportar` de
`<edificio>_salas.py` o `salas_anchas.py`, que llama a `residencias_salas.sabana`). `src/modules/lengai/domain/salas-interiores.ts` la da de
alta en `SALAS_INTERIORES`: modelo, forma del suelo, muebles que paran, techo, dónde aparece y qué mira.

**Se recorre entero andando (Berón, 2026-12-26: «sería ideal si en su lugar existieran caminos abiertos hacia las demás
salas… y seguiría siendo óptimo»).** `src/modules/lengai/domain/interior-edificio.ts` pone todas las salas de un edificio
en un plano común (`INTERIORES`, por id del emplazamiento) y las une con pasillos de 2,2 m. No hay botones ni luces entre
salas: solo «Entrar» en la única puerta de fuera y «Salir» en la única salida de dentro, cada una con su luz naranja
(`adapters/three/baliza-paso.ts`; la de dentro, baja, para no velar la sala). Hay dos formas:

- **Pasillos de dos en dos** (`conPasillos`: SAB-002, SAB-003, SAB-006). Las salas y los ángulos de sus puertas están en
  `lengai/data/interiores-planta.ts`; las colocó `tools/interiores/planta.mjs`, que busca un sitio donde ninguna sala pise a
  otra ni ningún pasillo cruce una sala. Las puertas de SAB-006 y SAB-002 son las de sus modelos o las que ya se habían
  acordado; las de la Matriz, sitios despejados junto al muro.
- **Una galería común** (`conGaleria`: SAB-004, SAB-005), con vestíbulo y puerta de calle. Es nuestra: sus láminas dan a
  cada sala una sola puerta, así que todas dan a la galería.

`EscenaInterior.abrirEdificio` dibuja la sala donde está y las contiguas (`cercanas`: 5 a la vez como mucho, 7 en memoria,
2 descargas a la vez); la puerta de una sala que aún no ha llegado se ve cerrada y no deja pasar. Al cargar cada modelo,
`adapters/three/huecos-sala.ts` abre en él los huecos del plano (el muro, y lo que estorbe en medio) y
`adapters/three/pasillos-interior.ts` hace el pasillo, los marcos, las hojas y el rótulo con la sala a la que da. En
`sabana.ts`, «Entrar» en la puerta (o el Mapa, «Interiores», que deja en la sala elegida) cambia la escena, el suelo que
pisa y la cámara; «Salir» la deja siempre en la puerta del edificio.

Para un edificio nuevo: exportar sus salas, sumarlas a `SALAS_INTERIORES` y darle su entrada en `INTERIORES`; la prueba
`interior-edificio.test.ts` recorre cada edificio andando y exige que se llegue a todas sus salas y se vuelva.

**Holgura (regla §2.15).** Entre los muebles y por las puertas pasan tres personas juntas (2 m): si la lámina los junta
más, la sala se exporta más ancha con los muebles a su tamaño (`HOLGURA` y `holgar` en `sab006_salas.py`, que también
quita lo que queda ante una puerta), y la prueba mide con los obstáculos del juego que un cuerpo de 2 m va de donde se
llega a todas las puertas.
Una sala cortada del propio modelo del edificio (la Matriz, modo `salas` de `matriz_fundacional.py`) puede llevar `piso`
(anda con el plano del edificio llevado a la sala: galerías y escaleras) y `origen` (dónde está en el plano: así se ven dentro
los humanos que están allí en su jornada, `enSala`/`deSala`/`dentroDeSala`). Si la lámina la dibuja más amplia que su sitio
en el edificio, se hace aparte y más ancha con `origen.ancha` (las colgantes de la Matriz, `sala_colgante`).

**Unido o aparte (Berón, 2026-12-27: «agrega una setting para realizar la separación o no… podré navegar por el edificio
completo»).** El ajuste «Interiores unidos» (`settings.interioresUnidos`, arranca encendido; también en el Mapa,
«Interiores») elige:

- **Unidos.** No hay escena aparte ni botón «Entrar»: las salas están en las terrazas y cúpulas del propio edificio y se va
  de una a otra por sus puentes, caminos y escaleras. Sus muebles los coloca `tools/blender/salas_en_sitio.py` (con
  `acomodar.py`: cada mueble entero y a su tamaño, pegado a otro o a la baranda, o con 2 m libres; los faroles que colgaban
  del techo, sobre un poste; si un mueble no cabe, el programa se para y no escribe la sala), en un modelo `<edificio>-<sala>-sitio.glb.gz` y sus celdas en `lengai/data/salas-sitio-*.ts`.
  `lengai/domain/salas-sitio.ts` dice qué sala va en qué piso; `adapters/three/muebles-sitio.ts` trae solo las cercanas.
  El Mapa («sala:…») deja en la terraza de esa sala.
- **Aparte.** Lo de arriba (`INTERIORES`), cerrado del todo: cristales tintados alrededor de cada sala y a los lados de los
  pasillos (`adapters/three/vidriera.ts`), sin huecos por los que se vea el exterior. Las salas de SAB-004 y SAB-005 las
  exporta `tools/blender/salas_anchas.py`: la cáscara de su lámina, más ancha, y todos sus muebles recolocados con 2 m.

**Si los muebles no caben, crece el edificio entero, no los muebles** (Berón, 2026-12-27: «agrandar las salas sin quitar
nada… se incrementaría la escala de todo el grupo excepto muebles»). `ESCALA` en el programa de cada uno: Residencias 1,4,
Convivencia 2 y Alimentación 2 (lo mínimo con lo que cabe todo con 2 m de paso). La malla se dibuja a la escala de su lámina
y crece al exportar (`agrandar`); barandillas, escalones, camas y mesas van dentro de `a_medida`, a su tamaño real. El plano
sale ya en metros del juego, con `ESCALA_*` para lo que se mide desde él (llano, entradas, miradores, claros del mapa).

**Orden al cambiar un edificio:** exportar el edificio (su plano), después `salas_en_sitio.py` (lee ese plano), y las pruebas.
Los puentes, caminos y escaleras del modelo miden al menos 2,2 m entre barandas (mejor 2,8) y nada los estorba: lo vigila
`sabana/domain/interiores-unidos.test.ts`, que además llega andando a cada piso y a cada sala con los muebles puestos.

## El bucle de revisión (Berón, 2026-12-21)

Por cada **plano** de cada lámina (una sala son nueve: isométrica, planta, techo, suelo, estructura y las cuatro
paredes; del exterior, cada vista):

1. Modelar.
2. Pintar **con el mismo ángulo y encuadre que la lámina** (cámara ortográfica si la lámina es isométrica, planta o techo).
3. Comparar lado a lado, lámina y render del mismo tamaño, y escribir la **lista completa** de diferencias: componentes que
   faltan, formas, texturas, colores, luz. No una sola.
4. Arreglarlas todas y volver al 2. **Hasta 10 vueltas por plano** (2026-12-22; antes 8 por modelo); se para antes solo
   si ya es idéntico.
5. Revisión final: apuntar lo que aún difiere (en `docs/edificios-arbol/<edificio>-revision.md`) y pasar a la siguiente.

Al acabar se enseñan a Berón las comparaciones, **una imagen por vista**, en `/mnt/project-files/capturas/<edificio>/`.

## El plan, por fases

Cada fase acaba con su comprobación, y desde la 2 se publica al final de cada una: Berón corrige viéndolo.

| Fase | Qué se hace | Se acaba cuando |
| --- | --- | --- |
| 0. Leer la lámina | Ampliar **cada** vista (`recortar.py`); tabla con cubiertas, alturas, pisos por torre, puentes por nivel, forma de los tejados, emblema, banderas y luces; elegir el sitio | Cada vista está leída y la tabla responde a la lista de abajo |
| 1. Medidas | Las tablas del script: cubiertas, troncos y sendas, medidas sobre la lámina | Los números cuadran con sus cotas |
| 2. Silueta | Árboles, soportes, cubiertas, pisos, tejados lisos y puentes, sin muebles. Publicar | De frente, de lado y desde arriba coincide con la lámina |
| 3. Andar | Plano, escaleras, sitios del Mapa y pruebas del recorrido | Pasan las pruebas y se llega andando desde el suelo a cada piso |
| 4. Por secciones | Una sala cada vez, en la escena interior, con su lámina y el bucle de arriba: cáscara, suelo, techo, muebles, luces, plantas | Cada comparación se parece a su lámina en todas sus vistas (iso, planta, techo) |
| 5. Acabado | Niveles de detalle, peso, noche, documentos y CHANGELOG | Publicado y comprobado en vivo, de día y de noche |

**La lista de la fase 0**, que son las correcciones que hizo Berón una a una sobre el primero: ¿qué queda en el centro y qué
asoma detrás? ¿A qué altura está lo más bajo? ¿Cuántos pisos tiene cada torre? ¿Cuántos niveles de puentes, y a los dos lados?
¿El tejado es recto o curvo? ¿La punta es plana o aguda? ¿Cuánto mide el emblema respecto al tejado? ¿De dónde cuelgan
las banderas? ¿Qué está iluminado?

## El código

| Archivo | Qué tiene |
| --- | --- |
| `tools/blender/kit_arbol.py` | Materiales (también vidrio, luz cian, libros y pantallas), `Malla`, vigas, troncos, ramas, copas, hiedra, `foto`, `comparar`, `escribir_glb` |
| `tools/blender/edificio_arbol.py` | Lo común a cualquier edificio: `arbol`, `raices`, `vestir`, `soportes`, `vergel`, `pendon`, `lampara`, `acogedor`, `iluminar`, `ocupado`, `puntos_de` |
| `tools/blender/centro_entrenamiento.py` | Piezas sueltas: `tablero`, `pabellon`, `tejado`, `puente`, `helicoidal`, `baranda`, puertas, ventanas, muebles, baños, depósitos, señales |
| `tools/blender/mobiliario_escuela.py` | Mesas, sillas, estanterías, pizarras, puestos con pantalla, matraces, engranajes, bobina de Tesla, esfera armilar, estanque, bancales… |
| `tools/blender/centro_arbol.py` | El centro: tablas arriba (`CUBIERTAS`, `ALTAS`, `PUENTES`, `HELICES`), una función por torre, `GRUPOS`, `VISTAS` |
| `tools/blender/centro_intelectual.py` y `salas_escuela.py` | La escuela: `CUBIERTAS`, `TRONCOS`, `SENDAS` (rampas, paseos y escaleras curvas), cúpulas de cristal, carpas y velas; y sus salas, una función por plataforma |
| `tools/blender/convivencia_salas.py` | Escena interior hecha de salas sueltas (SAB-005): una **cáscara** común (`cascara`: muros de tablas, nichos y ventanas en arco, postes en Y, suelo con flor, techo de 8 pétalos) y una función por sala; `vistas` pinta los nueve planos de cada lámina (`PANELES`) con sus mismos encuadres y los pega debajo; `bahias(n)` reparte los nichos de cada sala, `MallaSala` da a los muebles la madera clara de las láminas, `almacen` llena la pared de delante. Es la plantilla para las salas de cualquier edificio |
| `tools/blender/residencias_salas.py` | Las salas de las Residencias (vivienda, vivienda grande, cocina, salón, baño, comedor, huerto), con la cámara de cada vista de su lámina (`VISTAS`); `muebles(m)` marca qué es mueble y qué es cáscara |
| `tools/blender/acomodar.py`, `salas_en_sitio.py` y `salas_anchas.py` | Separan los muebles de una sala y los recolocan con 2 m para pasar: en su terraza del edificio (interiores unidos) o en su sala más ancha (aparte) |
| `src/modules/lengai/data/*-plano.ts` | Generados al exportar: pisos, puentes, caracoles, sendas y celdas ocupadas. No se editan |
| `src/modules/lengai/domain/edificio-arbol.ts` | `EdificioArbol`: con un plano y un sitio, por dónde se anda (`piso`), dónde no crecen árboles y los sitios del Mapa |
| `src/modules/lengai/domain/centro-entrenamiento.ts`, `escuela.ts`, `matriz.ts`, `residencias.ts`, `convivencia.ts` | Dónde está cada uno y sus sitios del Mapa |
| `src/adapters/three/centro-entrenamiento.ts` | `EdificioArbolArte`: carga en dos archivos, niveles de detalle por grupo, luces de noche, y `viste`, que reutiliza las texturas de otro edificio |
| `src/modules/lengai/domain/salas-interiores.ts` y `src/adapters/three/escena-interior.ts` | Las salas como escena aparte: el catálogo, el suelo y el techo de cada sala; la escena que dibuja la sala actual y las contiguas |
| `src/modules/lengai/domain/interior-edificio.ts`, `src/adapters/three/huecos-sala.ts` y `pasillos-interior.ts` | El interior entero de un edificio: el plano común de sus salas, los pasillos, la entrada y la salida; los huecos abiertos en los modelos y lo que se ve de los pasillos |
| `src/adapters/three/interiores-pintados.ts` | Salas de cristal pintadas desde fuera: la cáscara `interior` dentro del cristal muestra el panorama de la sala (modo `interiores` del script, una fila por sala) con paralaje; al entrar en el árbol (`EdificioArbol.dentro`) se carga `<nombre>-interior.glb.gz` con las salas de verdad. Hoy, la Matriz |

**Un edificio nuevo** copia la forma de `centro_convivencia.py` (exterior: tablas `LOBULOS`, `PUENTES`, `ESCALERAS`, una función
por grupo, `exportar` y `vistas`) y de `convivencia_salas.py` (interior). Las subidas rectas entre niveles van en `ESCALERAS`
y salen al plano como `sendas`; sus huecos en la baranda los abre `en_puente`. En el juego son cuatro pasos: su `domain/<nombre>.ts` con `new EdificioArbol(plano, sitio)`, su sitio en
`EDIFICIOS_SABANA` (`sabana/domain/edificios.ts`), una subclase de `EdificioArbolArte` con `viste: centro` y su entrada en `CATALOGO_EDIFICIOS`.

Si tocas el código común, exporta el centro de entrenamiento: tienen que salir los mismos triángulos (cerca, media, lejos) y `git diff`
no debe enseñar cambios en `centro-plano.ts`: plataforma 70494 33615 18712; torre 195907 73539 31156; yoga 126190 46919 20188;
gimnasio 93740 38283 18904; marciales 103034 43608 17072; observacion 107198 42549 16514; este 66600 24477 9138; acceso 62466
14651 4966; jardin 60496 26108 8220.

## Herramientas

Con la máquina de Berón (sin npm). También corre en el contenedor de la nube: `pip install bpy` (Blender como módulo de
Python) y, para pintar con EEVEE sin tarjeta, `apt-get install libegl1 libgl1-mesa-dri`; entonces `BL` es `python3` y cada
vista tarda ~2 min. `BL` es `"/c/Program Files/Blender Foundation/Blender 5.1/blender.exe" -b -t 3 --factory-startup --python-exit-code 1`.

| Para | Orden | Tarda |
| --- | --- | --- |
| Ampliar una vista con cuadrícula | `$BL --python tools/blender/comprobar/recortar.py -- <lámina> <salida.jpg> x0,y0,x1,y1 <alto>` | segundos |
| Pintar el modelo bajo la lámina | `$BL --python tools/blender/centro_arbol.py -- vistas <carpeta> frontal,iso` | 2,5 min |
| Exportar modelo y plano | `$BL --python tools/blender/centro_arbol.py -- exportar public/modelos/centro-entrenamiento.glb.gz src/modules/lengai/data/centro-plano.ts` | 2 min |
| Verlo como en el juego, sin publicar | [visor-edificio.html](../../tools/blender/comprobar/visor-edificio.html) (las instrucciones, en su cabecera) | segundos |
| Pruebas del recorrido sin npm | `bash tools/pruebas-sin-npm/correr.sh src/modules/lengai/domain/centro-entrenamiento.test.ts` | segundos |
| Comprobar en vivo | `?prueba=1`, entrar en la sabana; en la consola, `codeshipPropia.ir("centro:torre")`, `.pies()`, `.prueba.centro`, `.prueba.fijarHora(19.5)` | la web tarda unos minutos en publicarse |

Para ir rápido: junta varias correcciones antes de pintar, pinta solo las vistas que cambian, exporta mientras miras las
imágenes y usa el visor para los interiores: pintar una sala con cristales en Blender tarda de 2 a 5 minutos, y en el visor es
inmediato. Un solo Blender a la vez: el PC tiene dos núcleos.

## Al acabar

Añade a [lecciones.md](lecciones.md) lo aprendido, corrige aquí lo que ya no sea cierto y pon el edificio en la tabla.

| Edificio | Dónde | Script |
| --- | --- | --- |
| Centro de entrenamiento físico | Sabana | `tools/blender/centro_arbol.py` |
| Centro de formación intelectual (la escuela) | Sabana | `tools/blender/centro_intelectual.py` |
| Matriz Fundacional (SAB-003, el núcleo) | Sabana | `tools/blender/matriz_fundacional.py`; revisión vista a vista en [matriz-revision.md](matriz-revision.md) |
| Residencias Comunitarias (SAB-004) | Sabana | `tools/blender/residencias_comunitarias.py` |
| Centro de Convivencia (SAB-005) | Sabana | `tools/blender/centro_convivencia.py` (exterior) y `convivencia_salas.py` (15 salas) |
| SAB-002, variación de la escuela | Sabana nueva, sector D2 | `tools/blender/sab002.py` (la escuela con los cambios de su paquete y los materiales de Berón) y `sab002_juego.py` (3 niveles y 5 salas aparte); revisión en [sab002-revision.md](sab002-revision.md) |
| Centro de Alimentación (SAB-006) | Sabana nueva, sector G3 | `tools/blender/sab006.py` (exterior) y `sab006_salas.py` (11 salas aparte); revisión en [sab006-revision.md](sab006-revision.md) |

## El catálogo de edificios (2026-12-25)

**Los de todos los santuarios, con su filtro** (Berón 2026-12-30): `src/edificios-catalogo.ts` (`FICHAS_EDIFICIOS`) reúne los
de la Sabana (la tabla de abajo), los edificios-árbol del polo del dragón, los seis del Terreno Polar y su colosal, los
molinos-árbol del reino, los del oasis, la Casa Santuario y todo lo que cada santuario levanta en las guerras. Salen de los datos de su
escena (`SITIOS_POLARES`, `ARBOLES_POLO`, `especsReino`, `EDIFICIOS` del oasis, `SANTUARIOS_GUERRA`): uno nuevo allí entra
solo, y `edificios-catalogo.test.ts` vigila que no falte ninguno; solo hay que subir `MODELOS.edificios` (`ui/catalogo-marco.ts`). El que
está en los dos sitios es una ficha con dos vistas, «Mundo abierto» y «Guerra». En la dirección: `&vista=guerra`,
`&santuario=polo-dragon`. Los de la guerra sin lámina están dibujados por código y su ficha lo dice. Fuera quedan los pisos en
esferas de la nave de agua y la planta nuclear (no son edificios con exterior) y los de plasma del Sol, sin rehacer.

`?edificios` (portada: «Catálogo de edificios») enseña cada edificio. Los de la Sabana salen de la tabla común `src/adapters/three/catalogo-edificios.ts`
(`CATALOGO_EDIFICIOS`: su exterior con los niveles, sus puertas y sus salas, en coordenadas del modelo). **Un edificio nuevo
de la Sabana es una entrada allí**, y así se revisa antes de ponerlo en una sabana; la sabana nueva lee la misma tabla. «Entrar» abre sus
salas (`EscenaInterior`), «Salir» vuelve a su puerta; abajo se fuerza un nivel de detalle (cerca, media, lejos) para mirarlos
uno a uno. En consola: `codeshipEdificios.ver("SAB-002", "sab-002:biblioteca", "cerca")`, `.estado()`.

**Un edificio que llega en GLB ya hecho** (como SAB-002, de `Santuario_V05/GLB_arquitectura/`): `sab002_juego.py` es la
receta. Renombra los nodos a `<grupo>-cerca|media|lejos`, junta media y lejos en un archivo, cuantiza (de 85 a 9,5 MB),
saca las texturas una vez a `public/modelos/<nombre>/` y corta cada sala cerrada del plano (`dentro`) en su propio GLB,
quitando del exterior sus muebles (los nodos `*mueble` de `sab002.py`). El techo de cada sala lo dan su cristal y su tela, y lo que está
sobre otro piso del plano no es de la sala.

