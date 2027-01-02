# Personajes: caras, cuerpos y ropa

Pedido de Berón (2026-11-28): «la imagen de perfil de la magnate (Nevaeh) se vería mejor en sanctuary6 que en el
modelo 3d y lo mismo con Kushal y Doménica… con threejs tienes más apertura a crear caras y cuerpos/vestimenta más fiel
a los diseños… recuerda tener en cuenta el esqueleto para que puedan seguir realizando todas las posturas de yoga».

## Qué cambió (fase 1, Three.js)

Las cajas de Cold Sanctuary se cambian por **piezas esculpidas** (`adapters/three/interior/figure-parts.ts`): torso,
cadera y extremidades por perfiles de revolución, cabeza con mandíbula según la persona, orejas y nariz; la cara con
ojos grandes (blanco, iris de su color, pupila, brillo, párpado y pestañas), cejas y labios; el pelo por estilo (casquete
hasta la línea del pelo y lo que cae: media melena, melena larga lisa u ondulada, flequillo recto, mechones delanteros,
coleta, moño, rizos) y barba, bigote, gafas redondas o de sol, gorro, gorra, turbante, pendientes y piercing de la nariz
(`figure-gear.ts`). La ropa: blusa con cuello alto, bolero o chaleco abierto (con cuello de borrego), chaqueta, corsé
con ribete, mangas abullonadas, bombachos, botas, falda o vestido, corbata, cinturón y rodillas rotas.

**El esqueleto no cambia** (`body/domain/skeleton.ts`, `CUBE_FIGURE`): las mismas 19 articulaciones y pivotes; las piezas
tienen el tamaño de las cajas que sustituyen (el pie apoya en el mismo plano; la palma está donde el IK la espera), así
que las 48 asanas, el IK, el apoyo y los ejercicios siguen igual (`figure.test.ts`). La clase se sigue llamando
`CubeFigure` para no tocar los niveles que la usan; `personFigure(nombre)` da a cualquiera vestido como él mismo.

## Quién es quién (`sanctuary-one/data/looks.ts`)

| Persona | De dónde | Rasgos |
| --- | --- | --- |
| Doménica (`DOMENICA_LOOK`) | su retrato (`src/assets/domenica-face.webp`) | melena lavanda ondulada con raya al medio, piercing en la nariz, pendientes, top verde |
| Nevaeh, la Magnate | hoja de diseño (magnate2.jpg) | corte hime azul marino con flequillo recto y mechones largos, labios morados, blusa blanca de cuello alto, bolero morado de mangas abullonadas, corsé granate con ribete dorado, bombachos celestes, botas azul marino, figura de reloj de arena |
| Kushal | hoja de diseño (kushal.png) | gorro rojo, pelo negro a la mandíbula, gafas redondas, barba de días, camiseta azul marino, chaleco morado con cuello de borrego, pantalón verde roto en las rodillas, zapatillas grises |
| Nesvitor, Amykhuz, Karen, Alicita, Ducristin, Josedrilo, Maite, Shalva, Adaguchi, Lale, Ivelyna, Malena, Julian, Neo, Tote, Lizmibet, Sadhguru, Andrea, Goluis, Gohageneis, Irosene, Linduarda | fotos de Berón (2026-11-28) | cada uno con su pelo, piel, gafas, barba o bigote y la ropa de su foto |

Suposiciones (para que Berón las corrija): nestor.jpg = Nesvitor, amahuz = Amykhuz, alicia = Alicita, dukristy = Ducristin,
julito = Julian; en josedrilo_maite_shalva.jpg, de izquierda a derecha Josedrilo, Maite y Shalva; en ivelyna_malena.jpg
la joven es Ivelyna y la mayor Malena; tote.jpg viste a Tote (JefeConstruccion) con camisa rosa, pantalón gris y gafas
oscuras. Los formadores del santuario 3 con ficha usan el mismo aspecto (`s3-trainers.ts`, `namedLook`).

Galería para revisar: `npx vite` y abrir `/tools/figuras/?who=Doménica,Nevaeh,Kushal&view=face` (`view` = body, face,
side, back, three; `asana=<id>` para ver una postura). `node tools/figuras/shot.mjs <url> <png>` guarda la captura.

## Rendimiento

Unos 5 000–7 500 triángulos y 20–30 llamadas por persona (geometrías compartidas en caché por forma). Santuario 1 en la
vista más cargada (mapa alto): 358 llamadas y 414 000 triángulos (antes 340 y 357 000; límites 500 y 550 000,
`tools/rendimiento-s1.mjs`).

## Fase 2: modelos de Blender (2026-12-18)

Pedido de Berón (2026-12-18): «¿puedes crear en blender también los personajes humanos?», con las fotos de cada uno.

`tools/blender/personajes.py` construye en Blender, desde código, un glTF por persona en `public/modelos/personas/<id>.glb`
(28: Doménica, Nevaeh, Kushal y los 25 del santuario con foto, más Panterilia sin foto):

- **Cuerpo**: una malla continua y suave. Torso por perfiles (complexión, cintura, cadera, pecho, glúteos, músculo),
  brazos y piernas por anillos, manos con pulgar y zapatos.
- **Cabeza esculpida**: cráneo, mandíbula, pómulos, arco de la ceja, cuencas, nariz con aletas, labios, barbilla y
  orejas, con medidas propias de cada uno sacadas de su foto. Lleva globos oculares, párpados, pestañas y cejas.
- **Cara pintada** en una textura pequeña (512 px): labios, sonrisa con dientes, rubor, barba de días, arrugas,
  fosas nasales e iris.
- **Pelo por estilo**: casquete con su línea del pelo, melena, ondas, rizos, flequillo, moño, coleta, tupé o degradado
  con puntas decoloradas. Además barba, bigote, perilla, gafas, gafas de sol, gorra, gorro, turbante, pendientes y collares.
- **Ropa**: el color de cada zona del cuerpo (camiseta, mangas, escote, pantalón, cortos, estampados) y prendas encima
  (chaqueta abierta, chaleco, abrigo, falda, botas, cuellos, corbata, cinturón y estola).
- Una sola malla, un material y una llamada de dibujo por persona; de 300 a 500 KB por glb
  (`tools/blender/glb_ligero.py` cuantiza normales, UV, colores y pesos).

**El esqueleto no cambia.** Los modelos se atan a las 19 articulaciones de `CUBE_FIGURE` en sus mismos pivotes, y
`adapters/three/persona-modelo.ts` los pone sobre los grupos de la propia `CubeFigure` (`modelar(nombre)`). Así los
gestos, el andar, las 48 asanas con su IK, los ejercicios y la lucha mueven el modelo sin tocar nada. Mientras carga, o
si no carga, se ve la figura esculpida. Con ropa de trabajo (`wear`) vuelve la figura esculpida, que es la que sabe
ponérsela. Los retratos de los diálogos siguen con la figura esculpida, porque le dibujan boca y párpados propios.

Regenerar (Blender 5.1):
`blender -b --factory-startup --python tools/blender/personajes.py -- public/modelos/personas <carpeta de renders> [id,id]`.
Los colores y la complexión salen de `looks.ts`; la forma de la cara, la expresión y los detalles de la ropa salen de su
foto y están en `PERSONAS` dentro del script. Si se cambia uno, hay que cambiar el otro.

Fotos (2026-12-18): las de 2026-11-28, más `gallarle_luciana.jpg` (Gallarle a la izquierda, Luciana a la derecha),
`semigod.jpg` (otra de Ducristin), `lizmibet-y-esposo.jpg` (Lizmibet y Tote), `goluis 2.jpg`, `irosene 2.jpg`,
`Linduarda 2.jpg` y `Gohageneis 2.jpg`. Las fotos no se suben al repositorio (la web es pública): de ellas solo se
apuntan rasgos de aspecto.

## Fase 3: modelos realistas, uno a uno (desde 2026-12-18)

Pedido de Berón (2026-12-18): hacerlos «por partes y con revisiones y correcciones», empezando por uno. Karen fue la
prueba y ya está publicada. **Estado y tareas: [pendientes.md](../pendientes.md) §S.** **Para retocar a alguien ya hecho: [catalogo-personajes.md](catalogo-personajes.md).** El resto sigue con los modelos de
la fase 2 hasta que le toque; los dos tipos conviven (misma carpeta, mismo cargador `persona-modelo.ts`).

`tools/blender/persona_realista.py` parte de las mallas humanas oficiales de Blender (*Human Base Meshes* v1.4.1, CC0;
no están en el repositorio: se descargan de https://download.blender.org/demo/asset-bundles/human-base-meshes/ y se
abre su `.blend` al ejecutar el script; en el PC de Berón, `Documents/BlenderAssets/human-base-meshes/`):

    blender -b --factory-startup <bundle>/human_base_meshes_bundle.blend --python tools/blender/persona_realista.py -- public/modelos/personas <carpeta de renders> karen

### Las partes (cada una, su malla y su material)

| Parte | Función | Qué hace | Se ajusta en `PERSONAS[id]` |
| --- | --- | --- | --- |
| Cuerpo | `body_mesh`, `fit_to_skeleton` | La malla a 1,78 m sobre los 19 pivotes del juego, con pesos de calor | `base` (`mujer`, `hombre`), `armX`, `robust` (más corpulento), `muscle`, `bodyDecimate` |
| Cara | `sculpt`, `face_to_head` | Desplazamientos suaves alrededor de los puntos de `FACE[base]`; la cara pesa 100 % en `Head` | `face` (lista de `move`/`scale`) |
| Perfil y proporciones de lámina | `molde`, `talle` | El perfil va adonde lo tiene la lámina; al final, cuerpo y ropa toman sus proporciones ([catalogo-personajes.md](catalogo-personajes.md), «Cuarta ronda») | `molde`, `talle` |
| Sonrisa | `open_mouth`, `build_teeth` | Separa los labios de la malla y pone dos filas de dientes | `teeth`, `openW`, `smileCurve`; cerrada, sin `teeth`: `lipCurve` |
| Piel | `paint_skin` | Cejas, pestañas, labios y rubor pintados en 3D; nunca la textura de una foto | `skin`, `brow*`, `lip*`, `blush`, `stubble` (barba de días), `fold` (pliegues de la sonrisa), `crow` (arruguitas de los ojos que sonríen) |
| Pelo | `combed_hair` (largo y peinado), `curls` (rizos arriba, corto a los lados; `curlTidy` de 0 despeinado a 1 peinado, `ringlets` ricitos sueltos, `hairSide` y `curlDiag` flequillo a un lado, `curlSweep` mechones que siguen la línea del pelo, `capTuck` casquete pegado a la piel en el borde, `sideLocks` mechones cortos a los lados y en la nuca), `build_hair` (casquete) | Mechones desde la raya, con volumen y la línea del pelo de su foto | `hairline`, `part`, `hairVol`, `hairEnd` |
| Ropa | `dress` y una función por prenda | Anillos tejidos alrededor del cuerpo o prendas cortadas de él; quita la piel que tapan | `top`, `skirt`, `shoes`… |

### Prendas ya hechas (reutilizarlas antes de crear otra)

| Prenda | Función | Opciones |
| --- | --- | --- |
| Blusa holgada con volantes y tirantes | `build_loose_top` | `looseTop`, `tiers` (volantes), `topEase` (holgura) |
| Top ajustado sin mangas | `build_top` | escote y tirantes |
| Falda de dos capas con cascada y estampado | `build_layered_skirt`, `daisy_texture` | `skirt.layered`, `hem`, `hemTop`, `cascadeAt` |
| Falda con vuelo | `build_skirt`, `floral_texture` | `skirt.len`, `flare`, `flowers` |
| Camiseta de manga corta y cuello redondo | `build_tee` | `tee`: `hem`, `sleeve`, `neckFront`, `neckBack`, `ease` |
| Chaleco o sudadera sin mangas, con escote en pico, capucha caída y cremallera | `build_tee` + `build_hood` | `tee`: `vneck` (punta del pico), `armhole` (hasta dónde llega el hombro), `hood` (`drop`, `puff`, `zip`) |
| Chaleco formal abierto, con botones y ojales, encima de otra prenda | `build_waistcoat` | `tee.waistcoat`: `color`, `edge` (dónde cae el borde), `buttons`, `gap`, `point` (picos del bajo) |
| Pantalón corto deportivo, abierto al costado; con `hem` bajo la rodilla, pantalón largo | `build_shorts` | `shorts`: `waist`, `hem`, `flare`, `notch` |
| Cadena con cruz, o de bolitas sin cruz | `build_necklace` | `necklace`: `low` (hasta dónde baja), `beads` (colores), `under` (bajo la ropa) |
| Pendientes largos por piezas | `build_charms` | `charms`: lista de piezas por oreja, o `"sol"` / `"luna"` (tres aros enlazados, `sky_earring`) |
| Pendiente de botón | `build_extras` | `earring=True, stud=True`; `lobeZ` (1,57) es la altura mínima donde se busca el lóbulo |
| Perilla separada del labio | `paint_skin` | `goateeTop` (0,013): distancia bajo la boca donde empieza la perilla |
| Pulseras y reloj | `build_extras` | `bracelets`: (mano, `cuentas`/`cordon`/`banda`/`planetas`/`reloj`/`pulsera-reloj`, altura sobre la muñeca, color) |
| Anillos gruesos con piedra | `build_rings` | `rings`: (mano, dedo de 0 índice a 3 meñique, metal, piedra) |
| Chaqueta acolchada de dos colores, con cuello alto abierto, cremallera y camiseta debajo | `build_tee` + `jacket_panels`, `build_undershirt`, `build_collar`, `build_zip` | `tee`: `sleeve` (hasta la muñeca, 0,918), `jacket` (`color2`, `yoke` altura de la costura, `quilt`, `puff`, `label`, `under`: una capa o una lista, de dentro afuera; con `hood` en vez de `collar` es un impermeable con capucha, y `rough` le da el brillo), `collar` (`high`, `color`, `zip`) |
| Polo: cuello doblado con dos picos, tapeta y botones | `build_tee` + `build_polo` | `tee`: `vneck` (punta del cuello), `polo` (`buttons` alturas, `button` color, `placket` largo de la tapeta, `color`) |
| Bolso cruzado con correa y cremallera | `build_bag`, `camo_image` | `bag`: `side` (1 cadera izquierda, −1 derecha), `size`, `camo` (colores del camuflaje), `strap`, `w` |
| Traje con solapas, camisa y corbata | `build_tee` + `build_suit` (y `build_polo` para el cuello de la camisa) | `tee.suit`: `lapel` (ancho), `buttons` (alturas), `tie`, `shirt`, `tieTop`; la V de `tee.vneck` es donde cierra; `tee.straightSleeve` manga recta sin marcar el brazo, `tee.crease` arrugas |
| Americana con blusa de cuello abierto | el mismo `build_suit` sin corbata | `tee.suit.openCollar`: altura donde acaba la V de la blusa; `shirt` su color; la blusa, en `tee.jacket.under` |
| Pelo largo con raya, también por delante del hombro | `wavy_hair` | familias nombradas en `wavy.long`: curvas guía en milímetros (x, y, z), separadas solas de la piel y la ropa |
| Gorra | `build_cap` | `cap`: `color` (delante), `back` (lados y atrás), `brimColor`, `brim` (largo de la visera), `off`, `rim` (alto del borde de delante a atrás), `frontTo` |
| Degradado y perilla pintados | `paint_skin` | `fade`: `low`, `high`, `alpha`; `goatee` (fuerza), `goateeLow`, `goateeW`, `beardColor` |
| Aros gruesos | `build_charms` | `charms`: `("aro-grueso", radio, color)`; `charmOut` los saca por delante del pelo |
| Capucha forrada de borrego, caída a la espalda, con bolsillos a los costados | `build_collar` + `jacket_pockets` | `tee.collar`: `hoodDrop` (hasta dónde cae), `hoodPuff`, `strip` (vista de tela junto a la cremallera), `pull` (tirador grande); `tee.jacket`: `pockets` (punta de arriba y de abajo), `pocket`, `hemBand` (bajo oscuro) |
| Chaqueta lisa con cuello de borrego abierto y su cremallera | `build_tee` + `jacket_panels`, `build_collar`, `fleece_image` | `tee.collar`: `fleece` (color del borrego), `wide` y `rise` (hasta dónde caen las puntas), `high`; `tee.jacket`: `yoke` baja para un solo color, `tag` parche liso; `tee.wrist` quita la piel hasta el puño |
| Botas con suela, cordones y caña | `build_boots` | `boots`: `color`, `sole`, `laces`, `top` (altura de la caña), `soleH` |
| Zapatos genéricos | `build_shoes` | `shoes` (provisionales, §S5 de pendientes) |

Una prenda nueva se escribe como función con opciones (color, largo, holgura, estampado), no atada a una persona: es el
principio del **catálogo de prendas** que Berón quiere sacar al rehacer los trajes de las jornadas.

### Cómo se hace una persona (el orden ahorra rondas)

1. Ampliar su foto por zonas (cara, pelo y **cada prenda**) antes de modelar. Casi todas las correcciones de Karen eran
   detalles que se veían al ampliar: dientes, línea del pelo, frente, volantes de la blusa y capas de la falda.
2. Añadirla a `PERSONAS` con lo que se ve y generar solo a ella. Comparar sus vistas con la foto: frente, tres cuartos y perfil.
   Medir, no estimar: poner la foto y el render de frente **a la misma escala, con las pupilas niveladas y a la misma
   distancia**, y trazar líneas horizontales. Así se vio que a Adaguchi le faltaba cara por abajo (`lowerFace`), que la
   línea del pelo iba baja (`hairline`) y que el iris era demasiado grande (`irisDeg`, `pupilDeg`).
   Con una sola foto no basta: con una segunda de frente se vio que la mandíbula sobraba y que la línea del pelo es
   cuadrada, no en arco. Comparar el ancho a cada altura (sienes, cejas, boca, barbilla) en todas las fotos que haya.
3. Mirar el glb **en el navegador** con las posturas de brazos en alto, pierna levantada y andando: ahí salen la piel que
   atraviesa la ropa y los dientes que asoman por la mejilla, que en el render quieto no se ven.
4. Enseñar las vistas a Berón, corregir lo que diga y pasar a la siguiente cuando la dé por buena.

Reglas: las fotos no se suben nunca (la web es pública y hay un menor); solo se apuntan rasgos de aspecto. Las prendas
toman los pesos de la piel que tienen debajo. Tamaño por persona: unos 2 MB.

### Lo que ya mordió

- **La piel sale por la ropa al moverse**: copiar los pesos de la piel cercana (media de 14 vértices) y quitar la piel tapada.
- **La pierna atraviesa la falda**: la tela sigue al muslo en un 80 % y debajo va un short pintado en la piel.
- **Parece calva o con la frente tapada**: la línea del pelo se define por ángulos (`hairline`); la oreja está entre 1,15 y 1,55 rad.
- **Manchas al pintar en 3D**: los píxeles de las costuras del atlas mezclan dos sitios del cuerpo; hay que excluirlos.
- **Agujeros en la axila**: el costado del torso también pesa en el brazo; `is_arm` los separa por la dirección de la piel.
- **Pulseras y anillos sueltos**: seguir el contorno real de la muñeca o el dedo (`hug`), no un óvalo.
- **Ojos que ríen**: los dos párpados en arco hacia arriba y las comisuras bajas; `lidsOver` impide que el globo atraviese el párpado.
- **Foto con mucho contraste**: aclararla (elevar a 0,4) antes de apuntar colores y prendas; el negro esconde capas, botones y el tono del pelo.
- **Inclinación de ojos y cejas**: medirla en la foto descontando la inclinación de la cabeza (la recta entre las dos pupilas).
- **Ojos claros**: la pupila necesita textura (`eyeTex`), los vértices no bastan.
- **Marcas de expresión**: líneas finas parecen arrugas; mejor anchas y suaves.
- **Joyas de varios colores**: `palette_mesh` las une en una malla con una paleta.
- **El hombro asoma por la sisa al subir el brazo**: el suavizado desliza la tela; hay que volver a copiarle los pesos de la piel que tapa (`with_skin`).
- **Pantalón largo roto por la pantorrilla**: la pierna no es recta; el eje de la caída la sigue (`polar_hang` con `cx`, `cy` en función de la altura).
- **Bajos dentados**: cortar la prenda con un plano (`cut_below`), no por vértices.
- **Dedos en punta**: si la ropa tapa casi toda la piel, aligerar el cuerpo se come las manos; con `bodyDecimate=0` no se aligera.
- **El pelo largo atraviesa el cuello de la chaqueta**: `hairOff` lo lleva hacia atrás desde la nuca.
- **Una foto oscura engaña con la ropa**: aclararla antes de decidir colores y capas (la chaqueta negra de Alicita parecía azul y acolchada).
- **El navegador enseña el glb anterior**: pedirlo con `?t=<hora>`.

### Uniformes como prendas sueltas (2026-12-21)

`tools/blender/uniformes.py` viste un maniquí (hombre = gohageneis, mujer = karen, sin su ropa) con cada uniforme de las
láminas PER-001.x de Berón y exporta, por cada base (hombre y mujer), solo las prendas y la piel que dejan a la vista
**sin la cabeza**, con el esqueleto del juego: `public/modelos/uniformes/<uniforme>-<base>.glb` (0,9-1,8 MB). Cada prenda
es una función (`camisa`, `chaqueta`, `pantalon`, `cargo`, `ajustado`, `casco`, `gorro`, `faldon`, `cinturon`,
`arnes_kit`, `guantes`, `botas_kit`, `visera`...) con opciones de color, bajos y holgura; los paneles se pintan
en una textura por reglas de posición, para cambiarlos en bloque.

En el juego (`src/adapters/three/uniforme-modelo.ts`): el traje de trabajo de cada piso (`ropa.ts`, campo `uniforme`)
pone el uniforme sobre el modelo realista de la persona: se queda su cabeza (cara, ojos, dientes, pendientes y el pelo
si el uniforme no lo tapa: obra, quirófano, electricista y nuclear lo tapan), se esconde el resto de su ropa y su cuerpo, y la piel del
uniforme usa el material de piel de la persona (misma malla base, mismos UV), así el tono casa y el cuello no se nota.
Los modelos antiguos (fase 2, una sola malla) siguen con la ropa de colores de la figura esculpida.

Uso: `blender -b human_base_meshes_bundle.blend --python tools/blender/uniformes.py -- public/modelos/uniformes <renders> [obra,cocina...] "" [hombre,mujer]`
(también con el `bpy` de pip). Galería para comprobarlo: `/tools/figuras/?who=Karen,Gohageneis&uniforme=obra`.
Hechos los 11 (v6). Método de revisión (Berón, 2026-12-21): por cada uniforme y por cada vista (frente, espalda y
perfil, cada una partida en mitad de arriba y de abajo junto a la misma zona de la lámina), lista completa de diferencias por
sección (cabeza, torso, brazos, espalda, piernas, pies), corregirlas todas, volver a renderizar las
mismas vistas y repetir, hasta 6 vueltas; solo se para antes si cada vista y sección se ve igual. Las listas viven en
`referencias/uniformes/revision/diferencias/`. Piezas comunes que salieron de la ronda 2: `arnes` (placa en la
espalda pegada a la prenda con `plateY="auto"`, tramos delante y detrás a medida), `cinturon(..., cross=True, back=True,
backPlate=...)`, `faldon` con bordes y bajo que cambian con la altura (falda cruzada, abertura trasera), `hoja_a` (hoja
dibujada por ángulo alrededor del cuerpo), `delantal(..., panels=..., backPath=..., knot=False)`, `guantes(..., side,
fingerless, leaf)`, `casco(..., alaEdge=...)`, `gafas_frente(..., pair=True)`, `picos_cuello` y `ajustado(..., racer=...)`. Calzado común: `zapatillas` y `botas`
recortan la pala en recto (`recortar_arriba`), le ponen un cuello acolchado (`cuello_zapato`), franja lateral que sube al
talón, puntera, talón y cordones (`calzado_reglas`), suela de dos tonos (`suela`: `outsole`, `midLine`) y, en las botas,
caña oscura (`shaft`) y correa (`strap`); el pantalón termina por encima (`cut`) y el calcetín no baja al pie. Vistas de
revisión extra: `pies` y `pies-detras`.
`leg_angle` mide el centro real de cada pierna en cada altura (antes era fijo y torcía las franjas hacia dentro). Comunes a todos: las camisas van
ajustadas (`camisa(..., loose=True)` solo para la bata del médico), la tela lleva un moteado suave y las costuras entre
paneles se oscurecen solas en `paint`, y el arnés baja en V. Los pantalones de trabajo van
recogidos al tobillo o dentro de la bota (`pantalon(..., jogger=...)`), los cuellos altos son `cuello`, el sombrero de
ala es `casco(..., ala=...)` y el neopreno es `ajustado(..., sleeves=True)`. Las láminas y las hojas de revisión
viven en los archivos del proyecto (`referencias/uniformes/`), no en el repo. La tableta del médico, la bandeja del
camarero y la coleta de entrenamiento no son del uniforme: son objetos de la acción o el pelo de cada persona.

**v2, láminas completas (Berón 2026-12-21 19:02: «te paso nuevos diseños más completos para que diseñes cada pieza al
detalle»).** Las láminas `referencias/uniformes/laminas-v2/PER-001.01–.15` (vuelta completa + cada pieza suelta)
sustituyen a las de antes; todas comparten un kit: chaqueta de cuello alto (`chaqueta`), cargo con bolsillos y
rodilleras (`cargo`), botas altas con suela de luz turquesa (`botas_kit`), guantes con hoja y puño turquesa, cinturón
con hebilla en X y la diadema-visor (`visera`). Rehechos los 14 desde cero, cada uno en 2–5 vueltas por vista
(frente, espalda, perfil) con su lista en `revision/diferencias/v2/<uid>.md` y la comparación `<uid>-final.jpg`. Nuevos:
informática (.14: bata abierta crema y violeta, hexágono en la espalda, tableta en la cadera), nuclear (.10) y guardias
y cuidadores (.13). «medico» es ahora médico y veterinario (.15: bata blanca larga abierta con solapas y vivos
turquesa, emblema hoja y cruz en el bolsillo y en la espalda, media trabilla y abertura forrada, camisa azul,
pantalón marino, zapatillas blancas, estetoscopio y reloj); la .05 (médico y laboratorio) no llegó en v2. Piezas nuevas:
`ocultar_bajo` (mete la prenda de dentro bajo la de fuera, sin asomar), `cortar` (cortes limpios por planos: escote en
V, bata abierta, bajos en pico), `dist_borde` (vivo en cada borde abierto), `chaqueta(..., prep=...)` (cortar antes de
pintar), `hoja_cruz` y `estetoscopio`. El código de los uniformes viejos sin uso se quitó.

**v3, ajuste fino (Berón 2026-12-21 21:18: «fallas en los cuellos, gafas, elementos en el pantalón y cinturones que se
ven todos tan anchos y sobresalientes y chalecos»).** Repaso de cerca por sección (cuello, cintura, piernas) y vista
contra cada lámina; listas en `revision/diferencias/v3/<uid>.md`. Reglas que quedan para todas las piezas: el cuello
(`cuello`) nace del escote de la prenda (`garment=`) y se ciñe al cuello (máx. 8 mm), puede abrirse en V
(`abierto`/`collarOpen`) con forro de otro color (`forro`/`collarLining`); la visera es una lente transparente
ajustada a la cara con rayos sobre la cabeza, sin banda opaca (`alto` la sube a la frente como cinta); correas,
hebillas y placas van a 3–7 mm del cuerpo y las placas se apoyan en el punto más saliente de su zona; el cinturón es
una banda de 5 mm con bolsas planas (`pouchScale` las agranda donde la lámina las dibuja grandes); bolsillos, solapas
y rodilleras son parches sobre la tela (`parche`, con `forma=4` para el óvalo redondeado de las rodilleras y ribete),
no cajas ni recortes de la malla del pantalón. El médico lleva cuello de camisa en punta sobre tirilla y la camisa
metida (se ve el cinturón); el quirófano, bolsillos de verdad en el faldón.

**v4, por componente (Berón 2026-12-22: «realiza otra tanda de bucles revisión/corrección por componente de cada
prenda, veo cinturones muy delgados»).** Medido en las 14 láminas, el cinturón de faena mide un 3,2–3,7 % de la figura
(unos 6,5 cm) y el de la v3 se quedaba en 4–4,8 cm. Ahora `cinturon` hace una banda de 6,6 cm (`h`) y 7 mm que sigue
el estrechamiento del cuerpo (tres contornos: bajo, medio y alto, así no se hunde ni se despega), con rebordes en
relieve (`edge`, dorados donde la lámina los tiene), remaches (`studs`), hebilla de marco, placa y aspa o gema (1,2
veces la banda; `buckleK`, `buckleIn`) y trabillas; las bolsas cuelgan del borde alto de la banda con el tamaño y el
sitio de cada lámina, solapa (`flapColor`), ribete (`pouchEdge`), línea en el borde de la solapa (`flap`) y broche
(`clasp`, `glowClasp`); `plain=True` deja el cinturón de vestir del médico. Del kit: rodilleras abombadas
(`kneeDome`), la suela de las botas con luz solo en puntera y talón (`contorno(arcos=)`) y suela exterior oscura más
alta, y `shoulderZ` para que la hombrera oscura no baje por toda la manga. Por uniforme, lo que cambió y lo que queda
está en `revision/diferencias/v4/<uid>.md` (casco, cuello, mangas, espalda y bolsillos del nuclear; ala entera y arnés
naranja en obra; hombros y placa del mecánico; canesú crema del entrenamiento; cuellos de sanitario, cocina y guardias;
gorro del quirófano; bolsillos del muslo más grandes y adelantados donde la lámina los lleva al frente). Las botas
siguen genéricas (S5).

**v5, otra tanda por componente (Berón 2026-12-22: «deben quedar iguales las chaquetas, gafas, protectores,
complementos, cascos, chalecos, mandiles, guantes»).** Cada uniforme se comparó entero, vista por vista, con el giro de
su lámina y con los paneles de piezas, y lo que difería en estructura se rehízo (de 2 a 4 vueltas por uniforme; listas
en `revision/diferencias/v5/<uid>.md`). Lo que entra en el kit:
- **Parches planos** `parche_torso` (pecho o espalda entre dos X) y `parche_brazo` (alrededor del centro del brazo):
  los bolsillos de manga eran cajas (`armPocket`) y ahora son escudos o parches sobre la tela, con su brote
  (`brote_mesh`) o su luz. `pegado` pone una pieza pequeña (luz, tacha, pantalla, cruz) donde un rayo toca una
  superficie, siempre mirando hacia quien la ve (hay caras de bolsa giradas al revés).
- **Bolsas colgadas del muslo** `bolsas_muslo` (con correa y dos luces) en lugar de bolsillos planos; rodilleras con
  cuna (`kneeCrescent`) y luz (`kneeGlow`).
- **Cuellos**: `collarOff`, `collarTrimR`, `collarBase` (segunda viva en la base) y `neck`/`neckH` (un cuello interior
  ceñido para que no se vea piel en el cuello abierto). **Chaqueta**: `bandTopF` (las bandas de delante pueden nacer
  en la sisa, como ya hacía `bandTop` detrás).
- **Gafas**: lente clara (`alpha`, `glass`) con la viva del color de cada lámina; `band=False` y `suf` dejan poner
  unas gafas bajo la cinta de la frente (buceo).
- **Arnés**: `edge`, `legStrap*`, `loop*`; **cinturón**: `pouchEdgeW`.
- **Mangas**: `sleeve` por debajo de 1,10 es manga larga y el bajo queda cerca del valor (1,085–1,092 lo deja en el
  codo); desde 1,10 es manga corta y el bajo queda en 1,19–1,20 sea cual sea el valor.
- **Bordes de panel en las piernas**: `leg_angle` suaviza el centro de la pierna a lo alto y los límites se escriben
  con `np.interp` (curvas), no con rectángulos que dejaban escalones.
- **Pesos**: cada pieza añadida dice `arms=True` (va en el brazo) o `arms=False` (tronco, cinturón, piernas); las que
  mezclaban parches de brazo con piezas del pecho se partieron en dos objetos.

Siguen distintas las botas (S5), el pelo bajo cascos y gorros, las herramientas dentro de las bolsas y el cuerpo base,
más ancho que el figurín de las láminas.

**v6, los bucles hasta 6 vueltas (2026-12-22, misma petición de Berón: no parar en 2).** Cada uniforme siguió su bucle
(lista entera de diferencias, corregir, renderizar) contra la lámina entera y contra sus secciones ampliadas (torso y
piernas), hasta 6 vueltas (el camarero, 7); listas en `revision/diferencias/v6/<uid>.md`, comparaciones por vista en `revision/v6/`.
Lo que entra en el kit:
- **Manga remangada** `roll=dict(h, t, color, edge, edgeH, trim, at)` en `chaqueta`: la vuelta de tela es una pieza
  (`vueltas-manga`, `arms=True`), un tubo de un solo contorno medido un poco por encima de la boca de la manga (la manga
  se ensancha 2,5 cm en 5 cm y la vuelta que la seguía salía en embudo); `edge`/`edgeH` tiñen su franja baja, `trim`
  pone la viva arriba.
- **Gafas** `temples=True` (con `band=False`): patillas hasta detrás de la oreja con su plaquita; `bandColor` para la
  cinta oscura con montura de otro color. Cada lámina dice cuál lleva: patillas en cocina, mecánico, electricista e
  informática; cinta en guardias, huerto, sanitario, médico, camarero y entrenamiento.
  **Quitadas de todos el 2026-12-23** (Berón: «siguen sin parecer gafas, mejor quítalas»): ningún uniforme llama ya a
  `visera`, ni sobre los ojos ni subida a la frente (entrenamiento, buceo). La pieza queda en el equipo; si vuelven,
  que sea con un diseño nuevo de gafas, no con esta lente corrida.
- **Brote** `hollow` (de contorno, la tela se ve dentro de cada hoja) y `leafFn` en `chaqueta` para elegir el dibujo.
  De contorno en cocina, huerto, guardias, mecánico y el pecho del camarero; macizo en los demás (se pusieron todos de
  contorno y hubo que volver atrás: mirar la lámina de cada uno).
- **Rodilleras** `kneeForma="oct"` con `kneeChaf` y `kneeTaper` (esquinas cortadas, más estrecha abajo);
  **pantalón** `bag` (abolsado sobre el puño del tobillo).
- **`brazo_fuera(c)`** devuelve `(outer, crest)`: cuánto queda un punto por fuera del centro del brazo a su altura y
  cuánto por encima de la línea del hombro. Las hombreras y franjas de brazo se pintan con eso; elegidas por la normal
  salían con el borde a dientes.
- **`parche`** `forma="oct"`, `chaf`, `taper`; **`faldon`** `offTop`/`offTopH` (arranca pegado a la chaqueta y se
  separa más abajo: la bata ya no hace escalón en la cintura); **arnés** `backColor`/`backTrim`, `legStrapsBack`,
  `loop=False`, `loopBuckle`; **chaqueta** `placketW`; el filo del panel `hombros` sigue a `shoulderZ`.
- **`picos_cuello`**: por encima del escote el rayo pasaba por la abertura del cuello y daba en la espalda de la
  camisa, y las esquinas altas de los picos quedaban detrás de la nuca (médico, camarero); ahí el pico se apoya en el
  cuello del cuerpo.
- Piezas nuevas por uniforme: capucha tendida en la espalda y correas naranjas (obra), hombreras acolchadas (buceo),
  luz en la garganta y hombreras anchas (guardias), bolsas de herramientas colgadas (obra, mecánico), muñequeras
  (entrenamiento, camarero, mecánico, quirófano).

Siguen distintas las botas (S5), el pelo bajo cascos y gorros, las herramientas dentro de las bolsas, el cuerpo base
(más ancho que el figurín) y detalles pequeños de cada lámina, apuntados en su lista.

**Pesos de lo que cuelga junto a la mano (`piel`).** Visto en la planta nuclear con los brazos en alto: las bolsas del
cinturón y los bolsillos del muslo se estiraban hasta las manos, porque en reposo la mano cuelga junto a la cadera y
`with_skin` les daba los pesos de la piel más cercana, la de la mano (en la base de mujer el antebrazo llega a rozar
las bolsas laterales). `piel` reparte los pesos isla por isla: una isla solo toma pesos de los brazos si se ciñe a uno
(la mayor parte más cerca de un brazo que del resto del cuerpo y a menos de 12 mm: un brazalete, un bolsillo de manga,
la luz de un guante); las demás los toman del cuerpo sin brazos (con la mezcla del hombro). Lo que nunca va en un
brazo lo dice con `arms=False`: el cinturón y sus bolsas, los bolsillos y broches del muslo, rodilleras, faldones,
arnés, correas de la pierna. Para verlo sin entrar en una escena: la galería con una postura de brazos en alto,
`tools/figuras/?who=Karen&uniforme=obra&asana=utkatasana-silla` (o `virabhadrasana-i-guerrero-i`). Con esa misma
postura salió una mancha dorada en el costado del nuclear: su panel lateral empieza en una X fija (`ladosX` 0,15) y una
cintura estrecha no llega a ella, así que el ribete se extendía por el costado; ahora el costado cuenta como lateral
por su normal y el ribete mantiene su ancho donde la tela gira (`chaqueta`, paneles con `ladosX` ≥ 0,13).

Qué piso lleva qué (`ropa.ts`): obras → obra; gimnasios → entrenamiento; quirófanos y hospital → quirófano; hospital
veterinario, laboratorios, química, biología, cría y carne cultivada → médico; informática → informática; sala de
guardia y asambleas-guardia → guardias; urgencias → sanitario; restaurante → cocina o camarero según la persona; mecánica y
garajes → mecánico; molinos, paneles y control de energía → electricista; campos y huertos → huerto. Nuclear (Berón
2026-12-22: «tenemos la planta nuclear junto a la nave en el fondo marino»): lo lleva el personal de la planta nuclear
del santuario 2 (`NUCLEAR` en `ropa.ts`, puesto en `planta-nuclear.ts`; también los pisos `planta-nuclear`,
`central-nuclear` y `planta-atomica` si un santuario los tiene). Buceo (Berón:
«el buceo es dentro de los troncos de agua»): lo lleva quien nada por un tronco o rama de agua (`treeWater`), la
persona en su ruta (`q.swim`) y Doménica.


**Uniformes sobre una bestia (Berón 2026-12-27: «¿sería posible crear versiones de los uniformes para las versiones liberadas? ¿o sería muy pesado?»).** No hay archivos nuevos: `src/adapters/three/uniforme-bestia.ts` toma el mismo uniforme que viste una persona y lo ata a los huesos propios de la bestia. Cada tramo de la prenda (cadera, tronco, brazo, antebrazo, muslo, pierna) coge el largo y el grosor del cuerpo de la bestia en su hueso; el grosor se mide en sus piezas al vestirla (`tramoDe`, el 80 % de sus puntos: púas, placas y jirones atraviesan la tela) y la prenda va un 12 % más ancha. La bestia conserva todo su cuerpo debajo; cabeza, manos y pies van desnudos (sin gorros, guantes ni botas). Lo que una bestia nueva necesita es su **patrón**: qué hueso suyo hace de cada articulación de la persona y entre qué alturas de ese hueso está su cuerpo (`Wendigo.patron`), y un `viste(uniforme)`. Peso: cero bytes nuevos en el repositorio; al vestirla se descarga el uniforme de siempre (de 1,6 a 2,4 MB cada uno, compartido con las personas) y `figuras.json` (204 kB, 18 kB comprimido). Se prueba en el catálogo de guardianes (`?guardianes=wendigo&modo=liberada`, botón «Ropa»). Vale para los maestros animales de forma humanoide cuando lleguen sus plantillas.

## Catálogo de personajes humanos (2026-12-23)

Berón: «puedes agregar otro catálogo de humanos como el que tenemos de animales, así además comprobamos animaciones,
comportamientos, etc». Se abre desde la portada («Catálogo de personajes humanos», bajo la galería de animales) o con
`?personas` (`?personas=Karen&anim=correr&ropa=cocina`, `&sin-modelo` para la figura esculpida, `&t=2` congela el tiempo).

- **Nada copiado**: cada persona es `personFigure(nombre)`, la misma figura del juego, con su glb de
  `public/modelos/personas/` en cuanto carga; un modelo nuevo o retocado sale aquí solo.
- **Los Wendigos** ya no salen aquí: tienen su sección, con la forma humana y la liberada como modos (`?guardianes`,
  [portada.md](portada.md)).
- **Qué lista** (`src/adapters/three/personas-animaciones.ts`): personas (`STAFF` y Doménica), ropas (su ropa y cada
  uniforme con el `Outfit` de su sitio de trabajo), animaciones por grupo (moverse, `POSES`, asanas, máquinas de la nave,
  `MOTIONS` del 1 por `motion()`, pasos de los retos por `gesture()`, `POSTURAS` del ring) y comportamientos, que encadenan
  esas animaciones con su desplazamiento (andar a 1,4 m/s, correr, nadar y volar en círculo, saltos con su vuelo, las
  secuencias de yoga, gimnasio, cocinar, cuidar, taller, combate de sombra, dormir, sentarse a trabajar).
- **Su guarda**: `personas-animaciones.test.ts` falla si una persona, un modelo, una postura, una asana, un movimiento, una
  técnica del ring o un uniforme del juego no sale en el catálogo, o si alguna animación rompe la figura. Al añadir una
  animación al juego, ponerla en su grupo de ese archivo.
- Solo se ve el cuerpo: las máquinas, la barra, los utensilios y el agua no salen (en las máquinas parece flotar).
- Para revisar en vivo: `window.codeshipPersonas.ver(nombre, animId, ropaId, t)`, `.camara(th, ph, r)`, `.conModelo()`.

## Saltos

Berón: «se supone que son hechos a máximo esfuerzo pero no veo que muevan realmente al personaje ni en vertical ni en
horizontal». Ahora (`aerial-sanctuary/application/free-walk.ts`, `sanctuary-one/domain/effort.ts`): quieta salta en el
sitio (0,5 m); andando, un salto de longitud desde parada (≈ 1,8 m, 2,8 m/s; normas de salto horizontal de la ACSM);
corriendo, conserva la velocidad del esprint (≈ 4 m). En el aire no se gira; una pared la para; saltando desde el borde
de un piso sale al aire y cae abajo (si la caída pasa del límite del nivel, vuelve a donde saltó). En tercera persona la
cámara sube solo un cuarto del salto, para que se vea despegar del suelo.
