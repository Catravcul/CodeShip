# Catálogo de personajes realistas (para retocarlos)

Berón (2026-12-19): «¿están los personajes guardados de modo que nos sea fácil retocarlos a futuro? Quizás necesitamos
un catálogo». Aquí está qué tiene cada uno, qué parámetro toca cada parte y qué quedó pendiente. El método completo, las
partes y las lecciones: [personajes.md](personajes.md#fase-3-modelos-realistas-uno-a-uno-desde-2026-12-18). El orden y lo
que falta: [pendientes.md](../pendientes.md) §S.

## Qué se guarda de cada uno

| Qué | Dónde |
| --- | --- |
| **La ficha**: medidas, colores, pelo y ropa. Es la fuente: se retoca aquí | `PERSONAS["<id>"]` en `tools/blender/persona_realista.py` |
| El modelo que carga el juego. Sale de la ficha, no se edita a mano | `public/modelos/personas/<id>.glb` |
| Las versiones anteriores | el historial de git de esos dos archivos |

No hay un `.blend` por persona: el script la vuelve a construir entera desde la ficha en un par de minutos. Comprobado
el 2026-12-19: Andrea y Adaguchi vuelven a salir iguales a lo publicado, y Karen con diferencias de milímetros en el pelo
y el cuerpo, porque el script cambió después de publicarla. Si se toca código compartido, conviene regenerar a los demás
y mirar que no cambien. Las fotos **no** están en el repositorio (la web es pública): las tiene Berón, y para retocar un parecido hay que
pedírselas si no se tienen.

## Retocar uno

1. Cambiar su ficha (tabla de abajo).
2. Regenerarlo solo a él, con vistas (`<bundle>` es el de *Human Base Meshes*, ver personajes.md):

       blender -b --factory-startup <bundle>/human_base_meshes_bundle.blend --python tools/blender/persona_realista.py -- <carpeta glb> <carpeta de vistas> <id>

3. Con foto, medir antes de estimar: `tools/blender/comparar_foto.py` pone fotos y vistas a la misma escala, con las
   pupilas niveladas. Usar la vista que mira desde donde mira la foto: `cara` de frente, `media` a 27°, `tres` a 37°.
4. Mirar el glb en el navegador andando y con los brazos en alto, copiarlo a `public/modelos/personas/` y publicar.

| Si la corrección es de… | Se toca |
| --- | --- |
| Tamaño del iris y la pupila, color | `irisDeg`, `pupilDeg`, `eyes`, `eyeWhite` |
| Ojos más abiertos, cerrados, caídos o risueños | `face`: los `move` de `eye` |
| Cejas | `browY` altura, `browThick` grosor, `browArch` y `browPeak` arco, `browIn` y `browOut` extremos, `browInner` y `browTail` caída, `browHairs` trazos de pelo, `browColor` |
| Frente y línea del pelo | `hairline`: pares (ángulo desde el frente en radianes, altura en metros) |
| Cara más larga por abajo | `lowerFace` (con dientes, bajar `slitZ` unos dos tercios de lo mismo) |
| Mandíbula, pómulos, barbilla, nariz | `face`: `jaw`, `cheek`, `chin`, `nose_tip`, `ala`, `bridge` |
| Sonrisa | con dientes: `openW` ancho, `teeth` cuánto se abre, `smileCurve`, `teethW` (menor que `openW`, o asoman por la comisura); cerrada: `lipCurve` |
| Pelo | `hairColor`, `hairVol`, `hairEnd`, `part`; peinado: `swept` hacia atrás desde el nacimiento (sin él, de lado desde la raya), `sideburn` patillas, `headband` diadema, `hairFall` que caiga suelto y no como una cola, `hairOff` que pase por detrás del cuello o la capucha; con rizos: `curls`, `curlTidy`, `sideLocks`; ondulado y con volumen: `wavy` (familias de mechones, las que se quieran, como `right`, `left`, `back`, `top`, `born`; si el nombre empieza por `loose`, es un mechón fino suelto; cada una con curvas guía de ángulo, elevación y milímetros sobre el cráneo; `locks`, `amp`, `wave`); corto y liso: `short` (`top`, `side` y `front` volumen, `long` y `longSide` largo del mechón, `messy` desorden, `from` de dónde nace; con raya: `part`, `fringe` flequillo y hasta dónde baja, `overEar` sobre las orejas) |
| Bigote y barba | `moustache` bigote fino, `stubble` sombra de afeitado, `beardColor` |
| Ropa | su diccionario (`tee`, `shorts`, `skirt`…); las prendas y sus opciones están en personajes.md |
| Color de la cara | `skin`, `blush` y `blushR` (fuerza y tamaño del rubor), `rosy` (nariz, boca y barbilla) |
| Ropa más ancha o más ajustada | en `tee`: `ease`, `slope` (vuelo hacia abajo), `sleeveEase` |
| Complexión | `robust`, `muscle` (negativo: brazos y hombros más delgados) |

## Modelos rehechos a mano por Berón (2026-12-22)

Berón rehízo varios personajes en copias de Blender, fuera de `persona_realista.py`. Sus glb mandan: **no se
reconstruyen desde el código**, porque el constructor los pisaría con la versión anterior. Para retocarlos se abre
su .blend y se exporta con el esqueleto `esqueleto` y todas las mallas ligadas a él (glb, +Y arriba, con skins, sin
animaciones). Las entradas de estos personajes en `persona_realista.py` quedan solo como referencia.

| Personaje | .blend de Berón (Documents/Codex/2026-12-22) | glb | Nota |
|---|---|---|---|
| Yulito (id `julian`) | pue/outputs/Julito_ondas_refinadas.blend | 14 MB | lo exportó Berón |
| Josedrilo | (ya no) | 7,0 MB | 2026-12-26: rehecho desde su lámina a petición de Berón, con `personas_lamina.py` (abajo); el glb anterior está en git |
| Gohageneis | ten/outputs/Gohageneis_frente_ojos.blend | 39 MB | un millón de triángulos, casi todo pelo: pesado para el móvil |
| Goluis | (ya no) | | 2026-12-23: Berón prefiere el diseño anterior a sus cambios; vuelve a salir de `persona_realista.py` (glb del commit b3625a96) |
| Lale | (ya no) | 5,7 MB | 2026-12-26: rehecho desde su lámina a petición de Berón, con `personas_lamina.py` (abajo); el glb anterior está en git |

**Al exportar un .blend de Berón hay que hornear las shape keys** (2026-12-23). En Lale van encadenadas (cada una
relativa a la anterior) y glTF solo sabe de claves relativas a la base: exportadas tal cual, la cara sale rota. Se
añade una clave con la mezcla (`shape_key_add(from_mix=True)`), se copian sus posiciones a la malla y se borran las
claves antes de exportar. El pelo de estas copias se aligera con un Decimate antes del Armature (Gohageneis 39 → 14 MB,
Lale 28 → 15 MB, Yulito 14 → 7,5 MB, Josedrilo 6,7 → 5,2 MB) sin cambio visible.

Retoques del 2026-12-23 sobre las copias: Josedrilo con la raya del pelo a la izquierda (archivo nuevo
Josedrilo_raya_izquierda.blend, hecho sobre Josedrilo_cola_volumen.blend); Gohageneis con el acabado de piel del modelo
anterior (rugosidad 0,62) y 9 mm más de frente; Yulito con el iris repuesto.

## Fichas

### Karen — aprobada (2026-12-18)

- **Lleva:** pelo largo peinado con raya a un lado, flor, sonrisa con dientes, blusa holgada con volantes, falda de dos capas estampada.
- **Queda:** zapatos (§S5).

### Andrea — así de momento, a la espera de más fotos (2026-12-19)

- **Lleva:** rizos peinados con ricitos en la frente, sonrisa amplia con ojos que ríen, barba de días, camiseta y pantalón
  corto, cadena, aros de sol y luna, pulsera de planetas, reloj y cuatro anillos.
- **Supuesto, no se ve en las fotos:** en qué dedos van los anillos y el color de sus piedras.
- **Queda:** afinar el parecido cuando lleguen más fotos; zapatos.

### Adaguchi — así de momento (2026-12-19, cuarta versión)

- **Lleva:** pelo corto a los lados con flequillo a un lado, ojos verde oscuro, sonrisa cerrada, chaleco de dos capas
  (una suave con capucha y cremallera, otra formal con botones), cadena de bolitas y un pendiente con aro y pluma.
- **Supuesto:** el pantalón largo, cuántos botones lleva el chaleco y las puntas de su bajo.
- **Queda:** un pliegue de la cremallera al levantar la rodilla; zapatos.

### Alicita — así de momento, a la espera de más referencias (2026-12-20, tercera versión)

- **Lleva:** pelo negro largo y suelto, peinado hacia atrás desde la frente (se ve cómo nace cada mechón), con diadema, patillas delante de las orejas y cubriendo la nuca; cejas
  onduladas, frente alta y ancha, mejillas coloradas, sonrisa amplia con dientes y pendientes plateados que cuelgan.
  Chaqueta negra de lluvia con capucha y cremallera, suéter negro debajo y camiseta verde lima.
- **Corrigió Berón (2026-12-20):** en la tercera, que no quedara la nuca sin pelo, el nacimiento del pelo, el color y la forma de la cara y la chaqueta más angosta; en la segunda, la frente, el pelo que faltaba a los lados, que parecía recogido en cola en vez de con
  diadema, las cejas, y la ropa (la primera versión llevaba una chaqueta azul acolchada que no era).
- **Supuesto:** el color de la diadema (negra y fina, en la foto no se distingue), el pantalón, los zapatos y la cara de
  frente y de perfil: la única foto es de tres cuartos y algo movida. La marca de la chaqueta no se copia.
- **Queda:** zapatos.

### Amykhuz — así de momento (2026-12-20, sexta versión)

- **Lleva:** pelo casi negro, ondulado y con mucho volumen, peinado hacia adelante: sobresale de la frente, cruza hacia su
  derecha, deja un mechón suelto junto a esa ceja, tapa media oreja y baja por la nuca; cejas gruesas y oscuras que suben hacia fuera, nariz recta de puente ancho y punta
  redonda, labios llenos en reposo, bozo muy suave, mejillas algo llenas y mandíbula redonda. Chaqueta granate con capucha forrada de borrego
  caída a la espalda, cremallera de metal con tirador grande, bolsillos inclinados a los costados, puños y bajo negros;
  camiseta gris de ribete azul, pantalón gris ancho y botas negras con cordones.
- **Corrigió Berón (2026-12-20):** en la quinta y la sexta, la cara un poquito más ancha y la piel más oscura, después el mismo color que Ducristin y un poco más de cachete; en la cuarta, menos cachete, el mechón que cae a un lado, que el pelo no se abra a los
  lados y sobresalga hacia adelante, y la frente menos circular; en la tercera, con dos fotos más, el pelo (ondulado, no liso), la capucha y los bolsillos,
  la nariz y la forma de la cara; en la segunda, las cejas y el pelo, y mandó una foto con la ropa completa y los zapatos.
- **Otra ropa guardada:** el polo azul marino con pulsera-reloj y bolso cruzado de la primera foto, en `OTRAS_ROPAS`.
- **Supuesto:** el perfil, la nuca, la espalda de la capucha, la altura e inclinación de los bolsillos (en las fotos quedan
  tapados) y la forma de las botas, que están en sombra. El parche de la chaqueta va liso, sin marca.

### Ducristin — tercera versión (2026-12-20)

- **Lleva:** pelo casi negro y corto, levantado en tupé sobre la frente y peinado hacia atrás, liso y brillante, como con
  gel, en puntas a los lados y detrás, y patillas rectas; cejas gruesas, ojos oscuros alargados con la esquina de fuera más baja, nariz fuerte de punta ancha, sonrisa
  alegre con la boca cerrada, cara ancha y mandíbula redonda. Traje azul marino de solapas con muesca, dos botones y bolsillos con tapa;
  camisa blanca, corbata azul claro y zapatos negros.
- **Corrigió Berón (2026-12-20):** en la tercera, el pelo de delante, que va hacia su izquierda (la derecha de la foto) hasta juntarse con las puntas; en la segunda, la expresión más alegre, los ojos, las cejas más cortas (acababan demasiado
  cerca del final del ojo) y el pelo más liso y en puntas.
- **De dónde sale:** el traje, el pelo y la cara, del retrato de tres cuartos; la foto informal (camisa celeste de cuadros,
  gafas de sol, pulsera roja) confirma el tupé y la nariz. Esa ropa informal no está modelada: en las notas solo era para la galería.
- **Supuesto:** la cara de frente y de perfil, la nuca, los botones y bolsillos del traje, el pantalón y los zapatos, que no
  se ven en las fotos.

### Gallarle — décima versión (2026-12-22)

- **Lleva:** pelo casi negro, largo y liso, con la raya en medio; cae pegado a la cabeza y por delante de los dos hombros.
  Cara redonda y llena con la frente alta, cejas castañas finas y suaves, ojos almendrados color avellana, nariz fina,
  sonrisa pequeña con los dientes de arriba a la vista y labios rosados; piel clara. Aros gruesos negros, americana negra
  y blusa crema de cuello abierto.
- **De dónde sale:** de dos fotos nuevas de frente (2026-12-21), revisadas por partes: frente, ojos y cejas, nariz y
  boca, pelo y piel. La ropa sigue siendo la de la segunda versión.
- **Supuesto:** el perfil, la nuca, el pantalón y los zapatos negros. El reloj y las pulseras de la segunda foto aún no.
- **Corrigió Berón:** «está muy diferente» (2026-12-20) llevó a la segunda; las fotos nuevas, a la tercera; «sigo viendo
  mucha diferencia» a la cuarta: cara comparada de frente con la foto, alineada por las pupilas, zona por zona (contorno y
  barbilla, ojos, nariz, boca, pelo). La cara se estrecha hacia una barbilla más corta, los ojos son más pequeños y
  abiertos, y mechones a los lados tapan las orejas.
- **Quinta versión:** seis revisiones más de frente contra la foto, apuntando todas las diferencias en cada una: boca más
  abajo con las comisuras curvas, dientes de arriba más anchos y altos, labios rosados, labio de abajo más pequeño, cejas
  más largas y finas, pelo que baja más por las sienes. La coronilla ya está cubierta.
- **Sexta versión:** con las notas de Berón. El pelo sigue la primera foto: raya a su izquierda y un mechón que cruza la
  frente y cae por su lado derecho. Ojos verdes apagados. Labio de abajo menos saliente. Mandíbula con los lados más rectos y
  la barbilla un poco más abajo. Berón señaló la foto con gafas como la que mejor muestra su cara.
- **Séptima versión:** cara un poco más cuadrada, ojos más largos de lado a lado y cejas más anchas.
- **Octava versión:** mandíbula y barbilla más anchas, para una cara más cuadrada.
- **Novena versión:** cuerpo tan ancho como el de Irosene, hombros caídos.
- **Queda:** las próximas correcciones de Berón.
- **Quinta tanda (2026-12-22):** la cara vuelve a ser la de la octava versión. El ensanche del cuerpo (robust) movía
  también el cuello y la parte baja de la cara; ahora se corta por altura (nada por encima de 1,49 m) y el constructor
  imprime «robust: head moved», que debe dar 0. Los hombros crecen hacia los lados, no hacia arriba, y caen redondos
  (shoulderBelow=0.13).

### Gohageneis — undécima versión (2026-12-22)

- **Lleva:** pelo corto castaño muy oscuro, denso y ordenado, con las sienes cubiertas y degradado solo abajo; barba
  corta con bigote por la mandíbula; cejas finas, ojos pequeños entornados por la sonrisa, nariz ancha de punta redonda,
  sonrisa ancha con los dientes de arriba a la vista (como en la foto en que va de negro); piel morena; pendiente de botón plateado y reloj. Camisa blanca de manga corta abotonada,
  pantalón negro largo y zapatos negros.
- **De dónde sale:** de dos fotos nuevas (2026-12-21): un primer plano de tres cuartos y una de cuerpo entero. Berón pidió
  la camisa blanca con pantalón y zapatos negros.
- **Supuesto:** la nuca y la espalda. Falta el tatuaje del antebrazo.
- **Quinta versión:** con las notas de Berón. Pelo ondulado, más largo arriba, con el borde de delante siguiendo la frente
  hacia su derecha y los lados en degradado que se unen con la nuca. Frente más estrecha. Barba en candado: el bigote baja por
  las comisuras y se cierra en la barbilla. Cejas más gruesas y rectas, con ángulo al final. Párpado de arriba más marcado,
  cachetes llenos y la parte baja de la cara más ancha. Botón plateado solo en la oreja izquierda. Cadena plateada fina.
  Camisa con relieve de tela y cuello grande abierto, para que se vea la cadena.
- **Sexta versión:** sin flequillo, con la frente libre; el pelo, pegado a la cabeza, va hacia su derecha con ondas
  pequeñas. Cejas más altas, con más caída al final.
- **Séptima versión:** barba afeitada como sombra bajo la quijada, desde la barbilla hasta el ángulo de la mandíbula.
  Frente libre, copete hacia arriba y a su derecha, cejas más anguladas al final y ojos más sonrientes.
- **Octava versión:** sin barba en la cara: solo la sombra bajo la quijada y otra sobre el labio. Frente cuadrada y
  libre salvo su esquina derecha; pómulos más anchos para una cara más ovalada.
- **Quinta tanda (2026-12-22):** cejas más altas (browY .0205) y sin inclinación, orejas más despegadas (una
  operación move centrada en la oreja: jaw + (0.026, 0.055, 0.075)), ojos algo más abiertos y el labio de arriba más
  recto en la sonrisa (smileCurve .0008). La cara sigue la foto de la camisa negra, que es el diseño principal; la
  ropa sigue siendo la camisa blanca con pantalón y zapatos negros que pidió Berón.
- **Cejas sin inclinación (Berón, 2026-12-22):** «rectas» quería decir que no estén inclinadas: aunque sonría, las
  cejas siguen en su posición normal. Con la curva plana la ceja se veía caer hacia fuera, porque la frente se va
  hacia atrás en las sienes; browSlope .0045 sube el extremo de fuera hasta dejarla nivelada en el render de frente.
  Como en la foto, son más finas (browThick .0030) y con un arco suave (browArch .30). Lo mismo se hizo en Lale,
  Yulito y Josedrilo. Antes de tocar un rasgo hay que mirar el diseño con el recorte bien expuesto (lz.py con el
  último número en 1: es la gamma, no el aumento).

### Goluis — décima versión (2026-12-22)

- **Lleva:** cara redonda y llena de mejillas anchas, piel algo más clara, cejas negras arqueadas y más finas, ojos
  oscuros entornados por una sonrisa suave, labios gruesos; bigote fino y perilla redondeada en la barbilla, separada del
  labio, más ancha; pelo negro corto y fino en punta, con el flequillo cayendo sobre la frente, con los lados en degradado; pendiente de botón plateado en el lóbulo. Polo claro de
  manga corta, pantalón azul oscuro y zapatillas claras.
- **De dónde sale:** de dos fotos nuevas de cerca (2026-12-21), revisadas por partes.
- **Supuesto:** el perfil, la nuca, el pantalón y los zapatos. Faltan los tatuajes de los antebrazos.
- **Quinta versión:** con las notas de Berón. La perilla va en la quijada y no bajo el labio. Cara más redonda por los
  cachetes. Cejas más rectas. Ojos igual de entornados pero con el pliegue de arriba más visible. Pelo con gel: solo los
  mechones de delante largos y en punta hacia delante, los costados de arriba algo más largos y sueltos. Aro simple sin
  colgante en la oreja izquierda. Collar dorado con un árbol (el colgante real no se distingue; Berón eligió el árbol).
- **Sexta versión:** doce puntas de pelo con gel, separadas, que llegan a media frente; el pelo de los lados va hacia
  delante y pegado. La barba es una chiva corta bajo la barbilla, casi una sombra. Cara más circular, bolsas bajo los ojos
  y algo más de sonrisa.
- **Séptima versión:** la chiva solo cubre la parte baja de la barbilla. Las puntas son más redondeadas y nacen a la
  misma altura. Cara menos cuadrada.
- **Octava versión:** más cachetes. Las puntas llegan a media frente y se doblan unas a la izquierda y otras a la
  derecha (spikes.sway). La chiva va más abajo, bajo la quijada, y se ve más (vello de 1 mm, sin relieve).
- **Quinta tanda (2026-12-22):** el punto «cheek» está a la altura del pómulo; los cachetes van unos 3,5 cm más
  abajo, junto a la boca, y es ahí donde se engorda para que la cara se vea redonda de frente (antes crecían los
  pómulos y seguía cuadrada). Esquina de la mandíbula suavizada. Mechones delanteros finos y juntos, como con gel,
  que salen del mismo pelo de arriba y ondulan (spikes: w .0066, wave .050, waves 1.4, root 1.800). Cejas rectas y en
  ángulo (browArch .06, browSlope .0028), más párpado de arriba (creaseD .0068, creaseA .38) y la esquina de fuera
  del ojo algo caída.

### Irosene — cuarta versión (2026-12-22)

- **Lleva:** mujer mayor y gordita, pelo largo ondulado rubio canoso con un mechón de lado sobre la frente, ojos gris
  azulados con pestañas largas y delineado, piel clara y rosada, sonrisa suave. Abrigo de lana caqui sobre un jersey de
  lana crema, pantalón claro y botas marrón claro.
- **De dónde sale:** de una foto de cerca y de lo que contó Berón: viste de lana, abrigos y botas en crema o caqui.
- **Supuesto:** todo el cuerpo, el perfil y la ropa, que no se ven en la foto. El pelo parte del de Gallarle.
- **Segunda versión:** cuerpo más grueso en torso, brazos y piernas; hombros caídos. Saco rojo con textura de lana
  de alpaca y cuello alto. Mide unos 1,5 m (la estatura la pone el juego, looks.ts).
- **Tercera versión:** cuerpo aún más ancho.
- **Quinta tanda (2026-12-22):** la cara vuelve a ser la de antes del ensanche; el cuerpo sigue igual de ancho
  (robust .070) pero ya no toca cabeza ni cuello, y los hombros caen redondos (shoulderBelow=0.13).

### Ivelyna — tercera versión (2026-12-22)

- **Lleva:** mujer joven, cara ovalada con mejillas llenas, ojos castaños almendrados, cejas finas y oscuras, sonrisa
  suave con la boca cerrada, piel clara cálida. Pelo negro largo y ondulado con raya al medio, sobre los hombros y el
  pecho. Camiseta blanca de manga corta, falda corta blanca de cuatro volantes, zapatillas blancas y dos pulseras en la
  muñeca derecha (una banda negra y una de cuentas claras).
- **De dónde sale:** de la foto con Malena (ella es la joven de la izquierda). Herramienta nueva: falda de volantes por
  pisos (skirt.tiers, plain, cascade=False).
- **Supuesto:** el perfil, la espalda y los zapatos.
- **Segunda versión:** un carro rojo genérico en la camiseta (build_print; el de la foto es un personaje de marca y no
  se copia). Piel como la de Amykhuz. Pelo hacia su derecha hasta el filo de la ceja derecha; el lado izquierdo va
  hacia atrás tras el hombro. Ojos más abiertos y sonrientes, cejas más rectas y altas, sonrisa más alta a su derecha
  (operaciones moveR/moveL).
- **Quinta tanda (2026-12-22):** el carro rojo se ve de frente y con más detalle (print view="front": parabrisas,
  retrovisores, capó, faros, rejilla, matrícula y ruedas; es un carro propio, sin cara ni marca). Más volumen de pelo;
  el mechón derecho baja hasta el pómulo y el izquierdo cubre todo el contorno izquierdo de la cara hasta el cuello y
  se va hacia atrás (guías rightFront y leftFront). La boca es una línea inclinada y solo los extremos suben
  (smilePow=5, smileTilt, dientes ocultos con teethHidden). Cejas rectas y más altas; el párpado de abajo sobresale.

### Josedrilo — segunda versión (2026-12-22)

- **Lleva:** hombre de cara larga y estrecha, pómulos marcados, nariz larga y recta, cejas rectas y bajas, sonrisa
  leve, sombra de barba. Pelo castaño oscuro largo peinado hacia atrás (swept) hasta la nuca. Chaqueta de cuero negra
  sobre una camiseta oscura, pantalón rojo óxido y zapatos oscuros.
- **De dónde sale:** de la foto con Maite y Shalva (él es el de la izquierda).
- **Supuesto:** las piernas y los zapatos, que la mesa tapa.
- **Ojo:** con chaqueta de manga larga en el cuerpo de hombre hay que poner bodyDecimate=0; si no, el diezmado
  estira el cuello hasta el cuello de la chaqueta.
- **Quinta tanda (2026-12-22):** rehecho contra la foto. Cara más larga y estrecha (lowerFace .0165, mandíbula a
  .83), nariz más larga y saliente, cejas gruesas, niveladas y bajas, sonrisa cerrada algo más alta de un lado, piel
  oliva clara. El pelo ya no va hacia atrás sin raya: es largo, con la raya casi al centro, pasa por detrás de las
  orejas y cae hasta los hombros (combed con part=-0.10).
- **Ojo:** estrechar la cara con una escala grande centrada en el puente mueve la piel pero no los ojos ni los
  dientes, que quedan flotando. Se estrecha solo por los lados (mandíbula y sienes).

### Yulito (id `julian`) — segunda versión (2026-12-22)

- **Lleva:** hombre joven, pelo castaño oscuro ondulado con flequillo que cae sobre la frente, gafas redondas de montura
  clara (nueva opción glasses), sonrisa amplia con dientes, ojos castaños. Camisa blanca de lino de manga corta con el
  cuello abierto y pantalón oscuro.
- **De dónde sale:** de julito.jpg.
- **Supuesto:** el pantalón, los zapatos y la espalda.
- **Nombre:** Berón aclaró el 2026-12-22 que en realidad es Yulo o Yulito. En el código el id sigue siendo `julian`
  (modelo, turnos y pruebas); cambiarlo es un trabajo aparte.
- **Quinta tanda (2026-12-22):** rehecho contra la foto. Cara más estrecha con la barbilla en punta, nariz menos
  ancha, sonrisa más ancha que enseña los dientes de arriba, cejas suaves y niveladas, gafas redondas grandes de alambre
  dorado fino, y el pelo ondulado en mechones largos que salen de la coronilla y caen sobre la frente a los dos lados
  (short: long .060, wave 1.15, messy .28, w .0038).

### Lale — segunda versión (2026-12-22)

- **Lleva:** hombre joven de cara ovalada y barbilla fina, pelo oscuro corto con volumen peinado hacia arriba y atrás,
  sonrisa amplia con dientes, ojos oscuros. Chaqueta negra con cremallera sobre una camiseta blanca, vaqueros oscuros.
- **De dónde sale:** de lale.jpg. La chaqueta de la foto es de estilo universitario; aquí va lisa, sin letras ni marcas.
- **Supuesto:** las piernas, los zapatos y la espalda.
- **Quinta tanda (2026-12-22):** rehecho contra la foto. Cara más estrecha con la barbilla en punta, nariz más fina,
  sonrisa más ancha con los dientes de arriba, cejas finas, niveladas y con arco suave, ojos entrecerrados por la
  sonrisa, pelo negro largo arriba, peinado hacia arriba y a los lados con volumen (short: long .070, top .044), con
  los lados rapados en degradado (fade), y la chaqueta en dos colores: mangas y hombros negros con el cuerpo crema
  (yoke=1.34, color2), sin letras ni marcas.

### Nesvitor — primera versión (2026-12-22)

- **Lleva:** hombre mayor de piel morena curtida, cara ancha y seria, pelo gris oscuro corto peinado hacia atrás con
  entradas, bigote gris poblado (opciones nuevas moustThick, moustW, moustMin, moustTuft), sombra de barba gris,
  nariz ancha, ojos oscuros con párpados pesados. Chaqueta polar negra con cremallera sobre camisa blanca y pantalón
  gris.
- **De dónde sale:** de nestor.jpg.
- **Supuesto:** las piernas, los zapatos y la espalda.
- **Queda:** las arrugas de la frente y de los lados de la boca, la camisa de cuadros con la camiseta amarilla debajo.

### Tote — primera versión (2026-12-22)

- **Lleva:** hombre mayor y robusto (robust .030) de piel morena, pelo negro corto con raya a un lado, gafas de sol
  oscuras (opción nueva lens en glasses), cara ancha y seria. Camisa rosa, pantalón gris y zapatos marrones.
- **De dónde sale:** de tote.jpg.
- **Supuesto:** los ojos, que las gafas tapan, y la espalda.
- **Queda:** las gafas son redondas y en la foto son rectangulares; la camisa es de manga larga remangada y a rayas
  finas; el cinturón y el reloj.

### Neo — primera versión (2026-12-22)

- **Lleva:** niño pequeño de piel clara, cara redonda con cachetes llenos, nariz corta, ojos oscuros grandes, pelo
  castaño oscuro con flequillo. Chaqueta beige con cremallera sobre camiseta roja y pantalón oscuro.
- **Cabeza de niño:** headScale=1.24 agranda todo lo que hay por encima del cuello (cabeza, ojos, pelo) sobre el mismo
  esqueleto; el sitio escala la figura entera por su altura. Sin pliegues junto a la nariz ni ojeras (fold=0, crow=0).
- **De dónde sale:** de neo.jpg.
- **Supuesto:** las piernas, los zapatos y la espalda.
- **Ojo:** lowerFace negativo tuerce la boca hacia abajo; la cara corta se hace subiendo barbilla y nariz.
- **Queda:** la boca es ancha para un niño; el cuerpo sigue teniendo hombros de adulto.

### Luciana — primera versión (2026-12-22)

- **Lleva:** joven de piel clara, cara ovalada, ojos castaños oscuros, boca pequeña cerrada, pelo castaño oscuro largo
  y liso con raya al medio (los mismos mechones que Gallarle). Vestido crema de manga corta abullonada (tee con
  sleeveEase 1.1 más falda lisa por capas del mismo color).
- **De dónde sale:** de gallarle_luciana.jpg (derecha).
- **Supuesto:** la falda, las piernas, los zapatos y la espalda.
- **Queda:** bultos junto a las comisuras; el escote es cuadrado y más abierto en la foto; el pelo cae más suelto.

### Shalva — primera versión (2026-12-22)

- **Lleva:** hombre joven de piel clara, cara cuadrada, pelo castaño corto revuelto hacia delante, cejas rectas
  oscuras, boca cerrada. Chaqueta verde oliva con cremallera (en la foto es un jersey de punto grueso) y vaqueros.
- **De dónde sale:** de josedrilo_maite_shalva.jpg (derecha).
- **Supuesto:** las piernas, los zapatos y la espalda.
- **Queda:** el jersey de punto en lugar de la chaqueta; la cara es demasiado ancha y seria.

### Maite — primera versión (2026-12-22)

- **Lleva:** mujer joven de piel clara, sonrisa abierta, pelo castaño largo y ondulado con raya al medio (los mechones
  de Ivelyna). Chaqueta marrón oliva sobre camiseta gris y pantalón oscuro.
- **De dónde sale:** de josedrilo_maite_shalva.jpg (centro).
- **Supuesto:** las piernas, los zapatos y la espalda.
- **Queda:** los dientes tienen el borde irregular; el pelo va peinado hacia atrás y no tapa la frente; la chaqueta
  lleva capucha y no solapas; hombreras demasiado marcadas.

### Malena — primera versión (2026-12-22)

- **Lleva:** mujer de piel morena clara, cara redonda, sonrisa suave, pelo negro tirante recogido en un moño (opción
  nueva bun: una bola de pelo detrás de la cabeza sobre pelo "corto" peinado hacia atrás). Abrigo beige sobre blusa
  blanca, pantalón blanco ancho y zapatillas blancas.
- **De dónde sale:** de ivelyna_malena.jpg (derecha).
- **Supuesto:** la espalda y los zapatos.
- **Ojo:** un bajo de chaqueta por debajo de 0.79 se rompe sobre el pantalón.
- **Queda:** el abrigo llega a medio muslo en la foto; la blusa es de cuello alto; las gafas de sol sobre la cabeza.

### Sadhguru — primera versión (2026-12-22)

- **Lleva:** hombre mayor de piel oscura, cejas, bigote y pelo blancos, barba blanca llena (opción nueva beard: una
  malla alrededor de la mandíbula que baja en punta), turbante crema (cap con brim=0, button=False y bulge), ropa
  blanca con una prenda verde agua debajo.
- **De dónde sale:** de sadguru.jpg.
- **Supuesto:** los ojos abiertos (en la foto están cerrados), las piernas y los zapatos.
- **Segunda vuelta:** barba más larga y ondulada (tip 1.345, puff, curl) y turbante con vueltas (ridge, ridges).
- **Queda:** la barba sigue siendo una malla lisa, sin fibras; al turbante le falta la banda granate; la ropa debería ser una túnica sin mangas con chal, no una chaqueta.

### Kushal — primera versión (2026-12-22)

- **Lleva:** joven delgado de piel clara, pelo negro, gorro rojo sin visera, gafas redondas de montura fina, camiseta
  azul marino, pantalón verde oscuro y zapatillas grises.
- **De dónde sale:** de kushal.png, que es un dibujo, no una foto.
- **Sin el arma:** el rifle del dibujo no se modela.
- **Queda:** el pelo debería llegar a la barbilla; falta el chaleco morado sin mangas; la cara es ancha y en el dibujo
  es alargada; la camiseta lleva cuello y botones que no tocan.

### Lizmibet — primera versión (2026-12-22)

- **Lleva:** mujer mayor de piel clara, cara redonda, pelo corto rizado castaño rojizo, gafas pequeñas, sonrisa suave,
  blusa blanca suelta y falda blanca larga por capas, zapatos blancos.
- **De dónde sale:** de lizmibet-y-esposo.jpg (izquierda), en la carpeta del proyecto.
- **Supuesto:** la espalda.
- **Queda:** las gafas son rectangulares y tintadas en la foto; la blusa es de manga larga con cuello fruncido; la
  falda es lisa, sin capas; faltan las pecas y más arrugas.

### Linduarda — primera versión (2026-12-22)

- **Lleva:** mujer joven de piel clara, cara ovalada, cejas negras marcadas, labios rojos, pelo negro tirante en un
  moño alto, gafas redondas grandes de montura dorada fina, uniforme sanitario azul claro con cuello de pico.
- **De dónde sale:** de Linduarda.jpg, en la carpeta del proyecto.
- **Supuesto:** el pantalón, los zapatos y la espalda.
- **Queda:** el jersey blanco de cuello alto y manga larga bajo el uniforme; la coleta alta en lugar del moño; las
  mangas no deben ir abullonadas.

### Doménica — primera versión (2026-12-22)

- **Lleva:** piel morena, ojos anaranjados, melena lavanda larga y ondulada con raya al medio, chaqueta verde y
  pantalón oscuro.
- **De dónde sale:** de su retrato dibujado (src/assets/domenica-face.webp) y de docs/design/personajes.md.
- **Supuesto:** todo el cuerpo y la ropa por debajo del cuello.
- **Queda:** el piercing de la nariz y los pendientes; el top verde en lugar de la chaqueta; las cejas gruesas.

### Nevaeh — primera versión (2026-12-22)

- **Lleva:** piel muy clara, ojos castaños, labios morados, pelo azul marino largo y liso, bolero morado sobre blusa
  blanca, pantalón celeste y botas azul marino.
- **De dónde sale:** de la lámina magnate2.jpg (carpeta del proyecto).
- **Queda:** el corte hime (flequillo recto y melena a la altura de la barbilla con mechones largos); el corsé granate
  con ribete dorado; los bombachos y las mangas abullonadas; la figura de reloj de arena; las botas altas.

### Panterilia — primera versión (2026-12-22)

- **Lleva:** mujer delgada de unos 42 años, melena leonada larga, ojos ámbar, chaqueta y pantalón verde oliva.
- **De dónde sale:** de su ficha escrita (docs/cold-sanctuary/personajes/panterilia.md); no hay foto ni dibujo.
- **Supuesto:** la cara entera.

Al terminar a alguien se añade aquí su ficha en el mismo commit: qué lleva, qué es supuesto y qué queda.

## Aligerar los glb (2026-12-23)

El visor carga los glb sin Draco ni meshopt, así que el peso se baja por geometría y por el tamaño de los datos de cada vértice:

- `tools/blender/decimar_glb.py -- entrada.glb salida.glb "pelo=0.5"` (con Blender) reduce a la mitad el pelo largo ondulado del constructor (unos 173 mil triángulos) sin cambiar su dibujo.
- `tools/blender/aligerar_glb.py entrada.glb salida.glb` (Python solo) guarda normales en int8, UV en uint16 y pesos en uint8 (`KHR_mesh_quantization`, que GLTFLoader lee sin decodificador). No cambia la forma. No admite accesores dispersos (Julián se queda como está).
- Aplicado a Ivelyna, Luciana, Doménica, Gallarle, Irosene y Maite (de 8 a 9 MB a unos 5,7 MB) y, solo el segundo paso, a Lale (15,5 a 9,8 MB), Gohageneis (14,3 a 9,2 MB) y Josedrilo (4,8 a 3,2 MB). Un glb recién salido del constructor vuelve a pesar lo de antes: hay que repetir los dos pasos tras cada reconstrucción de un personaje de pelo largo.

## Vueltas del 2026-12-23

Opciones nuevas del constructor (`tools/blender/persona_realista.py`), para reutilizar en otros personajes:

- `cap=dict(knit=…, ribs=…, cuff=…, cuffOff=…, tall=…)`: gorro de punto con canalé y vuelta (Kushal).
- `strips=[dict(path=[…], w=…, color=…, color2=…, tassels=…)]`: tiras de tela colgantes, para puntas de bufanda o caídas de fajín.
- `shawl=dict(stripes=[(t0, t1, color[, True])…])`: franjas tejidas en ponchos y chales (Doménica, Panterilia).
- `necklace=dict(pendant="luna")`: colgante de media luna.
- `bun=dict(coils=…, back=True)`: moño de trenza enrollada (Nevaeh, Malena, Linduarda).
- `foreheadLines`: líneas finas en la frente (Nesvitor, Tote).
- `waistcoat=dict(armhole=…)`: chaleco o corpiño sin mangas.
- Una `skirt` lisa desde la cintura (`waist=1.010`, sin `layered`) del color de la chaqueta sirve de abrigo largo (Malena) o de kurta (Sadhguru); con `waist` más bajo se rompe sobre el pantalón. Con pliegues es la falda plisada de Panterilia.

Vuelta publicada de cada personaje ese día: Nevaeh 6, Kushal 6, Doménica 6, Panterilia 6, Sadhguru 4, Nesvitor 3, Tote 3, Malena 3, Luciana 3, Neo 2, Shalva 2, Lizmibet 2, Linduarda 2. Pendiente: pelo revuelto de Kushal, plumas de Doménica, pulseras de Nevaeh, camisa abierta de Tote y Nesvitor.

Añadido más tarde ese día: `shag` (pelo peinado con puntas revueltas, Kushal), `bracelets` en Nevaeh, Kushal y Tote, `strips` con `taper=True` para plumas (Doménica), `shawl.fringe` para flecos y `skirt.smoothZ` para que un abrigo o una kurta no muestren ondas de anillo en anillo. Vueltas al cierre: Kushal 8, Doménica 8, Sadhguru 5, Malena 4, Luciana 4, Tote 4. Probado y descartado: camisa metida por dentro con cinturón en Tote (la camisa queda como un top corto) y una banda amarilla al cuello para la camiseta de Nesvitor (no se ve bajo la camisa).

### Tarde del 2026-12-23

- `shawl.stripes` admite un quinto valor (amplitud) que convierte la franja en zigzag; Doménica lo usa en el poncho (vuelta 9).
- `waistcoat.pockets=[(x, z, medioAncho, medioAlto)]` con `pocket` y `flap`: bolsillos de parche con solapa, apoyados sobre la tela del chaleco; Kushal lleva cuatro (vuelta 9).
- `collar.noZip=True`: cuello sin cremallera, para un jersey; Shalva (vuelta 4).
- Maite vuelta 3: sonrisa con la boca cerrada (`teethHidden`) y `hairVol`. Shalva vuelta 3: pliegues suaves, media sonrisa y jersey sin acolchado.
- Sin hacer: los rotos del pantalón de Kushal y la chaqueta abierta de Nesvitor; el constructor no abre chaquetas ni pega parches sobre el pantalón.
- Neo vuelta 3: flequillo corto y ladeado (`short.front=0.018`, `over=0.012`, `sweep=0.5`) que deja ver frente y cejas. Nesvitor vuelta 5: bigote más poblado (`moustThick=0.0072`); con 0.0085 y color casi negro quedaba como un bloque.
- Panterilia vuelta 7: falda a media pierna (`len=0.630`) y chal granate oscuro con franjas en zigzag azul y ocre, con `fringe`.
- Nevaeh vuelta 7: dos `strips` con borlas como caídas del fajín (delante a la izquierda y en la cadera derecha) y botas más altas (`boots.top=0.340`).
- `beard.locks`: mechones ondulados y borde inferior irregular en la barba larga; Sadhguru vuelta 6 (`locks=0.050`), antes se veía como un babero liso.
- `jacket.under` admite `low` y `out` en cada capa: una tira hasta el bajo y más afuera que la chaqueta, para que esta se lea abierta. Nesvitor vuelta 6 (camiseta amarilla `out=0.033`, camisa blanca `out=0.036`, `low=0.900`, `collar.noZip`); con `out` de 0.02 la chaqueta asomaba a través de la camisa. La camisa va lisa, sin cuadros.
- Kushal vuelta 10: gorro con `knit=0.0009, ribs=44`; con 24 canalés se veía plisado.

### Plantillas de Kushal, Nevaeh y Doménica (2026-12-23, tarde)

Berón pidió centrarse en estos tres: Kushal en rostro y cabello, Nevaeh en cabello, ropa, figura y rostro, Doménica en ropa.

- `shawl.open` (radianes): el poncho no cubre el centro del pecho y se lee abierto. De paso se cierra la costura que quedaba delante en los chales con `side`.
- `waistcoat.ceil`: corta el chaleco por encima de esa altura y queda un corsé en la cintura.
- `skirt.tiers` son alturas del bajo de cada capa, no largos; `lowest` es hasta dónde se calcula la falda.
- `shorts.hem` no puede bajar de 0.40 si hay botas: el constructor falla.
- Mechones sueltos de pelo: `strips` con `taper=True` en el color del pelo y `joint="Head"`; sobre la frente necesitan y entre -0.112 y -0.130, más atrás quedan dentro de la cabeza.
- Kushal v11: gorro más bajo, `eyeScale=0.80` y párpado superior bajado, mandíbula y mentón más estrechos, mechones sobre frente y orejas.
- Nevaeh v8: `robust=-0.006`, ojos 1.06 con `eyeShadow` oscuro como delineado, labios más llenos, moño mayor, ocho trenzas gruesas, corsé con `ceil=1.225`, escote 1.370, fajín aplanado.
- Doménica v10: poncho abierto, falda de tres capas hasta media pierna con las botas a la vista, panel delantero y laterales, pulseras.
- Cuarta tanda: `build_shorts` admite bombachos por debajo de la rodilla con botas (`hem` 0.33); `boots.soleH` sube la suela; top corto de Doménica con `jacket.hem=1.075`; Kushal con la cara media más estrecha.
- Quinta tanda: `boots.heel`, `heelW`, `heelColor` añaden un tacón de bloque; labios oscuros de Nevaeh con `lipAlpha=1.0`; panel delantero de Doménica más ancho; Kushal con mandíbula y cara media más estrechas.
- `jacket.under[i].checks=(color de línea, tamaño de cuadro, grosor)`: tela de cuadros de ventana con textura propia. Nesvitor vuelta 7 la lleva en la camisa blanca con líneas celestes. Vistas nuevas `pies` y `torso` para las hojas. El tacón de bloque de Nevaeh queda tapado por la bota vista de frente: un tacón de verdad pide levantar el talón del cuerpo.

### Retoques del 2026-12-25 (Josedrilo, Lale, Goluis)

Pedidos por Berón. Josedrilo y Lale se retocan con campos de escultura sobre el modelo acabado (script de trabajo `cara_campos.py`: frente adelante `fr`, mejillas `ck`, pómulos atrás `cb`, cejas arriba `brow`, pelo pegado `tight`, pelo en la nuca `nape`), sin tocar los .blend de Berón.

- Josedrilo (archivo nuevo Josedrilo_recogido_nuca.blend, hecho sobre Josedrilo_cara_cuerpo.blend): pelo recogido y pegado a la cabeza, pelo desde la base de la nuca (cáscara del cuero cabelludo con el material del pelo), cejas 9 mm más altas, mejillas rellenas, frente 14 mm más recta de perfil.
- Lale (sobre el glb publicado): pómulos 12 mm hacia atrás y frente 12 mm más recta de perfil. Los ojos y los dientes no se mueven.
- Goluis vuelta 11 (constructor): los cuatro `move` de cachete a la mitad, mandíbula 1.04 → 1.01 y un `move` nuevo que adelanta la frente 4 mm.
- Lección: subir las cejas deslizando las UV de la piel las rompe; se sube la geometría de la ceja con una rampa que no toca el párpado.
- 2026-12-25, sexta tanda de los tres principales (Berón: sin tope de vueltas): Kushal `robust=-0.035`, `muscle=-0.006`, piel 0x9c6c4a, gorro `tall=0.030`, bufanda plana (`r=0.015, kz=1.9`), pantalón `flare=0.030`; Nevaeh bombachos `flare=0.130`, moño mayor, `robust=-0.012`; Doménica seria (`smileCurve=0`, `fold=0`), cejas `browThick=0.0052` rectas, piel 0xa87250, labios más llenos, `robust=0.010`.
- Doménica vuelta 15: el top deja de ser chaqueta con solapas y pasa a camiseta corta (`tee` con `neckFront=1.385, hem=1.075`), poncho más largo (`hem=1.05, point=0.32`). En Nevaeh `sleeveEase=2.0` no cambia la manga corta abullonada.
- Octava tanda: pulsera nueva `"miton"` (bandas acanaladas del antebrazo a los nudillos, mitón sin dedos); Kushal con `bodyDecimate=0` porque la simplificación del cuerpo dejaba los dedos como púas; Doménica con vueltas de cuero y vuelta de piel en las botas (`bands` con `joint="Shin…"`), `wavy.amp=0.018` y `skirt.ruffle=0.030`; fajín de Nevaeh más plano (`r=0.010, kz=3.0`).
- Novena tanda: cara de Kushal más delgada y larga (mejilla −0.0075, mandíbula alta 0.82, mentón −0.0075); labios de Nevaeh ciruela (`lipColor=0x5a1630, lipAlpha=0.95`) y `smile=0.25`.
- Décima tanda: el moño de trenzas admite `ky` (óvalo) y `tilt` (inclinación) y sirve de corona trenzada (Doménica: `at=(0,-0.014,1.738)`, `coils=((0.070,0),)`, `ky=1.06`, `tilt=-0.30`); pelo de Doménica `amp=0.023, clump=0.024, w=0.005`; Kushal con ocho mechones finos por lado en capas (tiras de 0.0085) en lugar de las dos paletas.
- Tanda 11: opción `tee.sleevePuff` (manga corta abullonada, llena en el centro y recogida en el puño; Nevaeh 0.022) y nudo del fajín de Nevaeh con dos `bands` en la cadera izquierda (la argolla dorada queda tapada por la caída).
- Tanda 12: opción `boots.arch` (recorta la suela bajo el arco entre el tacón y la planta, sin cambiar el esqueleto) y tacón marrón de Nevaeh (`heel=0.0005, heelW=0.030`), `lashOut=0.90`, argolla del fajín a la vista; Kushal con mechones laterales 2,8 cm más cortos y coleta trenzada en la nuca (`braids`); Doménica con dos collares y medallón como `bands` (no se ven en la vista de torso: quedan bajo el top o el poncho, pendiente).
- Tanda 13: `bands` admiten `kx`; opción `wing` (delineado en ala pintado; en Nevaeh 0.011 casi no se aprecia); pendientes de Nevaeh 0.0185; medallón de Doménica a la vista sobre el top (y −0.180), los collares siguen casi ocultos.
- Tanda 14: opción `shorts.gather` (la tela se recoge en el bajo: bombachos de Nevaeh `flare=0.170, gather=0.95`; pantalón de Kushal `gather=0.85`); nariz de Kushal más pequeña; Doménica con pelo 0x36204c y falda larga terrosa (`lowest=0.30, tiers=(0.320, 0.520, 0.740), ruffle=0.045`).
- Tanda 15: opciones `waistIn`/`hipsOut` (figura de reloj de arena; Nevaeh 0.10/0.07) y `skirt.frontRise`/`frontW` (falda abierta por delante, el bajo sube en pico sin pasar de la cintura); Nevaeh con escote en pico (`vneck=1.315`) y fajín ancho (`kz=5.5`); poncho de Doménica en tonos tierra (0x7a3426 y 0x24484a) con `fringe=0.060`; gorro de Kushal más atrás. Lección: `hairVol=0.016` en Kushal atraviesa el gorro; se queda en 0.005.
- Tanda 16: emblema del sol en la espalda del chaleco de Kushal (dos `bands` doradas en y 0.076) y roto de la rodilla izquierda (tira color piel); Doménica con vendas en los antebrazos (`miton` a 0.150 y 0.235) y `browInner=-0.004`. Vista de espaldas de los tres revisada.
- Tanda 17: melena de Kushal con `shag=0.032` (el volumen solo actúa por debajo de z 1.67, bajo el borde del gorro, y no lo atraviesa), ocho rayos en el emblema, ribetes dorados en bufanda y fajín de Kushal y en el fajín de Nevaeh. Hojas finales: tres-principales-final-frente-perfil.jpg y tres-principales-final-espalda.jpg.

### Bucles por secciones sin tope (Berón, 2026-12-25: «bucles sin límite de iteración para dejarlo igual, en la cara, torso y piernas»)
- Cara, vuelta 1: Kushal más suave (`lowerFace=0.0085`, `eyeScale=0.92`, mandíbula 0.86/0.88, nariz más corta, `smile=0.20`); Nevaeh `eyeScale=1.15`, `smile=0.38`, `wing=0.017`, `browThick=0.0036`; Doménica `browInner=-0.007`, `browY=0.0195`, `eyeScale=0.93`.
- Piernas: opción `boots.lift` (talón levantado: la bota y la suela suben por detrás de la planta, el tobillo y el esqueleto no cambian) con tacón de bloque; Nevaeh `lift=0.038`.
- Secciones, vuelta 2: Nevaeh mentón en punta, gargantilla ancha con gema, mangas hasta el codo (`sleeve=1.235`, `sleevePuff=0.032`), botas con suela oscura y remate dorado arriba, caída trasera del fajín, tercer brazalete; Kushal zapatillas altas (`top=0.165`) con cordones blancos, cadena y argolla en la cadera; Doménica `hairColor=0x4c2a6a`, mandíbula 1.01, labios más llenos, delineado, pendientes 0.0235, cinturones con hebilla, falda `frontRise=0.52, frontW=0.44`, `robust=0.022`.
- Secciones, vuelta 3: Kushal párpados más caídos y muñequeras de cuero; Nevaeh rastas `r=0.0085` y banda dorada del moño más ancha; Doménica medallón por delante del top (y −0.194) y botas con `soleH=0.034`.
- Secciones, vuelta 4: Kushal cara más corta (`lowerFace=0.004`), `eyeScale=1.0`, mejillas menos hundidas; Nevaeh gargantilla `R=0.062` con gema por delante; Doménica `browThick=0.0042`.
- Secciones, vuelta 5: Nevaeh gargantilla `R=0.067, r=0.008` (ya se ve la banda por delante); Doménica cinturones subidos a z 1.052 y 1.022 con hebilla, por encima de la falda.
- Secciones, vuelta 6: Kushal bufanda `R=0.068, r=0.021` y `shag=0.040`; Nevaeh gargantilla con `kx=1.10`.
- Secciones, vueltas 7 y 8: Kushal bufanda bajada a z 1.478 (ya no tapa la barbilla); Nevaeh gargantilla en `at=(0, -0.003, 1.466), R=0.067` (el cuello está centrado más adelante de lo que suponía: con y +0.012 solo asomaba por la nuca).
- Secciones, vuelta 9: Doménica pelo con más volumen (`wavy.amp=0.030, clump=0.031`, `short.top=0.022, side=0.014`).
- Secciones, vueltas 10 a 12: Doménica melena trasera alargada hasta media espalda (dos puntos más por mechón en `rightBack`/`leftBack`, hasta z 1.045). Para que caiga por encima del poncho los puntos por debajo de z 1.48 van a y ≥ 0.135, por debajo de 1.40 a y ≥ 0.168 y por debajo de 1.30 a y ≥ 0.188; con menos queda tapada por el poncho.
- Secciones, vuelta 13: Nevaeh caídas del fajín hasta la rodilla (delantera `w=0.088` hasta z 0.545, lateral `w=0.075` hasta z 0.520).
- Secciones, vueltas 14 y 15: Doménica tres tiras de tela con flecos colgando del cinturón (roja y verde delante, roja al costado). Para que queden por fuera de los volantes van hasta y −0.285 delante y x −0.310 al costado; pegadas a la cadera quedan tapadas.
- Secciones, vuelta 16: Kushal mechones laterales de `w=0.0085` a `w=0.015` (el pelo se lee como capas planas de melena en vez de hebras).
- Secciones, vuelta 17: Nevaeh `waistIn=0.15, hipsOut=0.11` (el corsé recto apenas deja ver el cambio) y pendientes de disco 0.022.
- Secciones, vuelta 18: Doménica gesto más fiero (`smileCurve=-0.0022`, `browInner=-0.010`). Ojo: `smileCurve` va en metros (valores de ±0.002 a ±0.008); con −0.35 la boca se deforma entera.
- Secciones, vueltas 19 a 21: Nevaeh corsé cerrado por delante (`waistcoat.gap=0.014`) y blusa con `hem=1.015` para que no asome blanca por debajo del fajín. Probé `waistIn=0.20` (sacaba la blusa por la cadera, vuelve a 0.15) y un ribete dorado en el borde del corsé como `band` (sobresalía por un costado, lo quité).
- Secciones, vuelta 22: opción nueva `skirt.ragged` en la falda por capas (el borde de cada volante sube en picos desiguales, como tela rota); Doménica `ragged=0.085`. Medido: el poncho le cubre el antebrazo entero (x hasta 0.294 a z 1.0), así que la pintura de los brazos no se vería y no se modela.
- Secciones, vuelta 23: opción nueva `zig=True` en las tiras (`strips`): un zigzag tejido del segundo color que baja por la tela. Aplicada a la bufanda de Kushal y a las tres caídas del fajín de Nevaeh.
- Secciones, vuelta 24: opción nueva `discoSol=True` (sol en relieve, botón central y ocho rayos, sobre los pendientes de disco; Nevaeh) y sexto valor en las franjas del chal para el periodo del zigzag (Doménica: amplitud 0.20, periodo 16, azul marino 0x2a3450 en lugar del verde).
- Secciones, vuelta 25: segundo roto en el pantalón de Kushal (muslo derecho, tira `taper` en ThighRight) y pico del poncho de Doménica más largo (`point=0.44`). Comparación de frente, perfil y espalda: quedan la espalda del corsé y el moño de Nevaeh y la trenza central de Doménica.
- Secciones, vuelta 26: Nevaeh con moño más grande (`rope=0.022`, espiras hasta 0.092) y espalda morada del corsé como tira en la espalda (y 0.088 a 0.132, de z 1.452 a 1.165, `w=0.092`); Doménica con trenza central en la espalda (`r=0.017`, de z 1.60 a 1.12, y hasta 0.222 para quedar sobre el pelo) y dos plumas (blanca y oscura) en la sien derecha, `w` 0.013 y 0.012 (con 0.020 tapaban el lado de la cara).
- Secciones, vuelta 27: bufanda de Kushal más ancha (`w=0.062`) y larga hasta la rodilla (z 0.620). Lección: `shag=0.052, hairVol=0.010` saca picos negros planos junto a la mandíbula; se queda en `shag=0.040, hairVol=0.005`.
- Secciones, vuelta 28: rayos en punta en el sol del chaleco de Kushal, como ocho tiras `taper` radiales (de 0.046 a 0.076 del centro, `across` tangente, `fold=0`). Dos de los ocho quedan medio hundidos en la tela del lado izquierdo.
- Secciones, vuelta 29: opción nueva `boots.toeCap` (color; chapa sobre la puntera, proyectada desde arriba, `toeLen` 0.040) en las botas de Nevaeh; espalda de su chaleco más ancha (`w=0.112`); rayos del sol de Kushal a y 0.0835 (a 0.0775 se hundían dos); mechones de Kushal `w=0.0190`. Lección confirmada: `shag=0.050` también saca picos, se queda en 0.040. La puntera sale con el borde delantero irregular.
- Secciones, vuelta 30: cadena de Kushal en la cadera por detrás (aro `R=0.050` en y 0.118, z 0.915, Hips); dos telas con zigzag y flecos sobre la falda de Doménica por detrás (y de 0.200 a 0.300) y más pulseras (`aro` 0.062 y `banda` 0.078 en cada mano).
- Secciones, vuelta 31: puntera de Nevaeh recortada (empieza a 0.011 de la punta, ancho ±0.026, `toeLen=0.046`); el borde delantero sigue irregular porque asoman los dientes de la suela. Doménica: dos vueltas más de cuero por bota y una tela verde al costado izquierdo de la falda; en las vistas de frente apenas se notan.
- Secciones, vuelta 32 (piezas nuevas): `hairShell` (melena en capas modelada sobre el cráneo: elipse `a`, `b`, `cy`, `top`, `front` en radianes desde la cara, `tiers=[(dobladillo, salida)]`, bordes en picos y más corta y pegada junto a la cara; Kushal medido: cráneo x ±0.082, y −0.14 a 0.068, gorro x ±0.097); `waistcoat.ceilBack` (la espalda del chaleco sube hasta esa altura siguiendo el torso; Nevaeh 1.455, sustituye a la tira recta); `boots.toeCap` rehecha con los polígonos de la propia bota por encima de la suela. La puntera sigue saliendo a trozos: casi toda la punta de la bota queda dentro de la suela.
- Secciones, vuelta 33: `boots.toeCap` como pieza propia (pared alrededor de la punta de la suela, a 0.008 por fuera, que sube por la bota con rayos hacia dentro y se cierra en abanico arriba); queda entera y tapa los dientes de la suela, con un pico pequeño hacia los cordones. Melena de Kushal con `top=1.686` para que no asome sobre el borde del gorro.
- Secciones, vuelta 34: opción nueva `skirt.patches` (colores; retales cosidos en la parte baja de cada volante de la falda por capas, en bloques de `patchW` columnas); Doménica con rojo, azul marino, verde y tostado.
- Secciones, vuelta 35: borde dorado del corsé de Nevaeh (aro en y −0.055, z 1.226, `R=0.1445, ky=0.78`, centrado con la medida del chaleco: x ±0.142, y −0.163 a 0.069; solo asoma en el centro del frente) y tiras de cuero cruzadas en la cintura de Doménica (dos aros inclinados ±0.20 en z 1.100, `R=0.173, ky=0.86`; también asoman solo al centro).
- Secciones, vuelta 36: piezas nuevas `waistcoat.piping` (color; corta la tela a nivel en `ceil` y pone un cordón de cuatro caras por todo el borde superior; `pipingR`) y `fur` en `bands` (mechones al azar, los de abajo colgando, caras planas). Nevaeh: cordón dorado en todo el borde del corsé y `toeLen=0.036`. Doménica: puños de piel en las botas, paño delantero más estrecho, corto y a su derecha, y medallón en el cinturón.
- Secciones, vuelta 37: opción nueva `motif=True` en `strips` (tejido fino de 12 columnas y 14 filas por tramo, con signos delgados de 8×8 del segundo color, `STRIP_SIGNS`, entre dos líneas de borde); sustituye a los bloques gruesos en la bufanda de Kushal y en las tres tiras del fajín de Nevaeh.
- Secciones, vuelta 38: opción nueva `folds=(n, fondo)` en `bands` (pliegues de tela que dan la vuelta, para una bufanda enrollada) y `tasselR` en `strips`. Kushal: bufanda al cuello con pliegues, zapatillas con `top=0.205` y puntera blanca. Nevaeh: borlas del fajín más gruesas.
- Secciones, vuelta 39: opción nueva `fit=True` en `bands` (venda de tela que se apoya punto a punto sobre la prenda con rayos desde fuera y la rodea entera; alto `r*kz`, inclinación con `axis`). Los aros elípticos solo asomaban en el centro del torso; con `fit` la venda sigue la forma. Doménica: dos vendas granates bajo el pecho, otro collar y medallón más grande con centro turquesa.
- Secciones, vuelta 40: las tiras de cuero de la cintura de Doménica pasan a `fit=True` (dan la vuelta entera al top, cruzadas con `axis=(±0.16, 0, 1)`), más una venda azul fina sobre las granates.
- Secciones, vuelta 41: top de Doménica con `armhole=0.150` (sin mangas; ya no asoman hombreras crema fuera del poncho, se ve el hombro).
- Secciones, vuelta 42: `fit` admite `on=(nombres de prenda)` y `out` (abombado), con cinco filas. El fajín de Nevaeh pasa de aro rígido (separado 5 cm por detrás) a tela inclinada que sigue la cadera sobre camiseta, chaleco y pantalón, con sus dos ribetes dorados.
- Secciones, vuelta 43: el fajín verde de Kushal y su ribete dorado pasan a `fit` sobre camiseta, chaleco y pantalón, inclinados con `axis=(-0.10, 0, 1)` y `out=0.016`.
- Secciones, vuelta 44: melena de Kushal con `jag=0.046, locks=6.5, frontUp=0.080, front=1.32` (más picos y borde junto a la cara más abierto). Queda algún pico negro asomando sobre el borde del gorro por detrás de la sien.
- Secciones, vuelta 45: en `hairShell` el dobladillo nunca sube por encima del arranque (`bottom <= top - 0.03`); con `frontUp` y `jag` altos se daba la vuelta y asomaba en picos sobre el gorro.
- Secciones, vuelta 46: `hairShell.ramp` (a qué ritmo se abre la melena bajo el arranque; Kushal 1.3). Sigue un bloque negro sobre el borde del gorro detrás de la oreja, que no es de la melena nueva (medido: `melena*` y `pelo` quedan dentro del gorro a z 1.69–1.71); falta localizar la pieza.
- Secciones, vuelta 47: el bloque negro sobre el gorro de Kushal eran los mechones laterales de atrás (`strips` con arranque en z 1.705 y x ±0.084, fuera del gorro, que ahí es más estrecho y baja más); ahora arrancan en x ±0.076 y z 1.690 a 1.664. Se localizó con `$SP/lado.py` (cada malla de un color, vista de ambos lados). El tope de `hairShell` pasa a `top - 0.004`.
- Secciones, vuelta 48: `necklaces=[…]` (varios collares, cada uno con las opciones de `necklace`). Doménica lleva dos de cuentas (granate y turquesa; crema y bronce) apoyados sobre el pecho; los aros que hacían de collar quedaban hundidos.
- Secciones, vuelta 49: Nevaeh con `waistIn=0.18, hipsOut=0.14` (antes 0.15 y 0.11); revisada de frente y de espalda, la blusa no asoma. El cambio es pequeño.
- Secciones, vuelta 50: los tres paños delanteros de Doménica más estrechos y oscuros (granate `0x6e2430` y azul `0x232a44`) con `motif=True`; el central crema más estrecho.
- Secciones, vuelta 51: botas de Doménica envueltas en cuatro vendas `fit` por pierna (`on=("zapatos",)`). Opción nueva `reach` en las vendas `fit`: distancia desde la que se lanzan los rayos (0.6 por defecto); con 0.095 la venda no alcanza la otra pierna.
- Secciones, vuelta 52: `strips[].drape=(recogido, fondo)`: la tira nace recogida y se abre hacia abajo, con pliegues hondos que se apagan. Colas del fajín de Nevaeh con `drape=(0.5, 0.011)` y borlas `tasselR=0.014`.

### Rehechos desde su lámina (2026-12-26): Kushal, Nevaeh y Doménica

Retocar opciones (vueltas 1 a 53) no acercaba más el modelo a la lámina: la ropa se recortaba de las caras del cuerpo, que son grandes e irregulares. Ahora cada uno tiene su guion, `tools/blender/lamina_<id>.py`, con su ropa, su pelo y su calzado:

- **Prendas como rejillas** (`lamina_base.py`): `torno` lanza rayos desde fuera sobre el cuerpo y cada prenda es una superficie limpia, con su bajo, su escote y su abertura dibujados como curvas. Lo que va encima lanza los rayos sobre lo de debajo (`bvh_rejilla`).
- **Telas pintadas en metros** (`Lienzo`): cada punto de la imagen sabe en qué sitio de la prenda cae; costuras, bolsillos, grecas y emblemas se dibujan donde están en la lámina. Los rotos, flecos y bajos deshilachados los corta el alfa de la imagen (MASK), y las imágenes van en WebP dentro del glb.
- **Cara**: `lamina=True` en su ficha de `PERSONAS`; `faceX` da el ancho de la cara por alturas, y los labios se dibujan sobre la línea real de la boca (`lipZ`). `pintar`, si su guion lo tiene, pinta sobre la piel (Doménica: cara, antebrazos y manos).
- **Lección**: si un punto de la malla queda sin peso, Blender añade el hueso `neutral_bone` y el juego descarta el modelo sin avisar. El constructor ahora falla («puntos sin peso») y lo vigila `src/adapters/three/persona-modelo.test.ts`.
- **Lección**: la tela que toca el hombro lleva los mismos pesos que la piel (también los del hombro); si no, la piel asoma al mover los brazos. Mirar siempre andando, corriendo y con los brazos en alto en `?personas`.
- Las opciones viejas (`waistcoat`, `strips`, `hairShell`…) siguen para los demás personajes.
- **Segunda ronda, mismo día**: Nevaeh `eyeScale=1.21` con `eyeBack=0.0036` (sin echar el ojo atrás, el párpado de abajo hace bolsa), comisuras con `move corner` y `lipCurve`; Kushal `neckSlim=0.22` (con más, la cabeza baila en el cuello del uniforme), `muscle=-0.015` (con -0.019 el codo queda en hueso) y mangas ceñidas abajo. En Doménica, `ai` es el ángulo donde empieza el poncho en su hombro izquierdo, y las telas en pico de la cadera van por fuera de los paños (radio .248), solo por delante (más atrás tocan las manos), y los colgantes doblan su borde y caen rectos (.280). Con uniforme, la piel del uniforme se corta en el cuello (`sinCabeza` en `uniforme-modelo.ts`): su mandíbula, más ancha, asomaba bajo las caras estrechas.
- **Tercera ronda, mismo día**: los de `lamina=True` ya admiten la boca abierta (`teeth`): Nevaeh `teeth=(0.0016, 0.0070)`, `slitZ=1.5795`. `slitZ` tiene que caer en la raja real de la boca: 3 mm más abajo, el labio se rompe en el centro. La cadena y el cinturón de Kushal por detrás van a su derecha, apoyados en el pantalón (`detras`) y con sus mismos pesos. La camiseta de debajo lleva los pesos del chaleco: con otros, lo atravesaba al correr y tapaba el emblema.
- **Cuarta ronda, mismo día** (Berón: el cuerpo de Nevaeh «se ve extremadamente diferente a su diseño», los brazos de Kushal «parecen de papel», bocas salientes y frentes hundidas de perfil):
  - **`talle`** en su ficha: al final, con todo puesto, cuerpo y ropa se llevan juntos a las proporciones de la lámina. `ancho` por alturas, `alto` (sube la cintura), `piernas`, `brazo` (dónde cuelga y cuánto grosor guarda), `cabeza` y `partes` para una prenda con ancho propio. La ropa se diseña sobre el cuerpo sin estrechar.
  - **`molde`** en su ficha: después de pintar la piel, un campo suave lleva los puntos del perfil (y de los lados) adonde los tiene la lámina, y los ojos con sus párpados. Sustituye a empujar labios y nariz a ojo.
  - **Ojos**: Berón aprobó agrandarlos para acercarse al dibujo; en estos tres manda la lámina, no la cara realista de la Fase 3. Nevaeh `eyeScale=1.42`, iris de 47°, delineado apoyado en el párpado. La boca abierta de la tercera ronda se retira: el retrato y el perfil la tienen cerrada.
  - **En el juego**, `TALLE` (`persona-modelo.ts`) pone los hombros de la figura donde los tiene su modelo y estrecha los uniformes; si cambia `brazo` en la ficha, cambiarlo también ahí (lo vigila `persona-modelo.test.ts`). El tronco y las piernas de un uniforme no usan una regla por persona: toman su **figura medida** (`FIGURAS`, ver la decimoquinta ronda).
  - **Lección**: medir la silueta antes que los detalles. Poner lámina y modelo a la misma escala, de la suela al mentón, enseñó que los tres eran un 30 % más anchos; tres rondas de detalles no lo habían visto.
  - **Lección**: una pernera ancha no lleva pesos de la otra pierna (`otra_pierna`): al correr se rasgaba por dentro.
- **Quinta ronda, mismo día** (caras y peinado, midiendo de frente contra la lámina):
  - Nevaeh: `eyeScale` 1,62 y el hueco del ojo más ancho que alto (1,80 por 1,42), con el iris más pequeño para que se vea el blanco; `faceX` afila la mandíbula. Las rastas de delante salen de una raya al medio, corren por la frente y vuelven al moño.
  - Doménica: labios más altos, no más anchos, con las comisuras menos caídas; mechones que salen de la raya y cubren las esquinas de la frente.
  - `jawFade=(z alto, z bajo)`: dónde pasa `faceX` de la cara al cuello. Con el paso corto de siempre, una mandíbula muy fina dejaba un escalón en el cuello.
- **Sexta ronda, mismo día** (Berón: el párpado que resalta es el alto; Kushal es introspectivo y mira hacia abajo; Nevaeh tiene más frente y el iris más pequeño, sin agrandar más los ojos):
  - `ojera` en `molde`: rellena el hueco bajo el ojo, que hacía resaltar el párpado bajo (`sin_ojera`).
  - `pestanas(..., pliegue=)`: la línea fina del pliegue sobre el párpado alto. Kushal lleva también línea de pestañas.
  - Kushal: `gazeUp=-17` y el párpado alto casi cerrado; `lidDeep` evita que el globo asome. Nevaeh: `irisDeg` 28 (antes 38) y el nacimiento del pelo unos 2 cm más arriba.
- **Séptima ronda, mismo día**: el moño de Nevaeh son tres anillos de bucles de tamaños distintos (`rastas`), no una sola corona igual; las correas de Doménica son tiras planas con canto, en seis tonos, y la del empeine lleva hebilla y remaches (`botas`).
- **Luz de la cara, mismo día**: `luz_cara` inclina las normales de la cara hacia un óvalo, como `luz_suave` en Lale y Josedrilo. Se regula con `luz=(toda la cara, alrededor de los ojos)` en la ficha. **Lección**: mirar la cara también dentro del juego; la luz de arriba oscurecía las cuencas y las hojas de comparación no lo enseñaban.
- **Octava ronda, mismo día**: `cuello=(semiancho del cuello, dónde empieza el hombro, altura de arriba, altura de abajo[, cuánto se empina, cuánta parte es curva])` en la ficha cambia la pendiente recta que iba de debajo de la mandíbula al hombro (un cono) por una curva: empinada junto al cuello y suave hacia el hombro. La última cifra se elige para que la curva llegue al hombro con su misma pendiente; con más, queda una esquina o un bulto en el hombro. Berón dio dos hojas nuevas de frente (Kushal y Doménica, fuera del repo): de ellas salen el ancho de la cara, la separación y el tamaño de los ojos, el largo de la nariz y el ancho de la boca, medidos en distancias entre pupilas. Donde la hoja nueva y la lámina no coinciden (las gafas y el bindi de Kushal), queda un punto medio.
- **Novena ronda, mismo día**: el labio de Kushal sale de dos `move` sobre `mouth` (como los de Doménica) y de un punto del `perfil` más adelantado; solo con el color pintado no se veía.
- **Décima ronda, mismo día**: el grosor se midió, no se estimó a ojo: en la lámina, el ancho de las partes desnudas (cintura, cuello, antebrazos) fila a fila; en el modelo, el ancho de la malla a la misma altura. Nevaeh tenía la cintura de 10,8 cm contra los 15,7 de la lámina; ahora mide 16,1. Las caderas ya coincidían y no se tocan, así que la proporción de reloj de arena es la de la lámina. Con el tronco más ancho cambian también `hombro`, `tronco` y `brazo` de `TALLE` en `persona-modelo.ts`, de los que salen los uniformes. La falda de Doménica (`partes.panos`) lleva en las caderas el mismo ancho que el cuerpo, para que no la atraviese.
- **Undécima ronda, mismo día**: en la décima se ensanchó de más la cintura de Nevaeh por guiarse de la vista de espaldas; ahora la malla desnuda mide 13,9 cm de cintura contra 33,3 de caderas (antes 16,1 contra 30,9), el glúteo tiene su punto más saliente más arriba y el pecho se abulta con un parámetro nuevo de la ficha, `busto=(cuánto, altura[, medio ancho, medio alto])`, antes de vestir, para que la blusa lo siga. El fajín ya no toma el radio del pantalón por encima de la cadera: se ciñe a la cintura y sube más en su cadera derecha. Las filas de rastas se separan del cráneo en su recorrido (volumen) y la trenza de delante nace en la sien (`nacimiento(±1.22)`), no sobre la frente, que por eso se veía estrecha. `pestanas(..., abajo=grosor)` dibuja también la línea de las pestañas de abajo (Nevaeh y, más fina, Kushal). En Kushal, medido contra la hoja de frente en fracciones de la distancia entre pupilas: el ojo era un 25 % más ancho y el iris un 40 % mayor que en la hoja (`eyeScale`, `irisDeg` y `pupilDeg`); las gafas eran redondas y altas, y en la hoja son ovaladas y el ojo queda en su tercio alto (`rect=(medio ancho, medio alto, 2)`); las cejas eran el doble de gruesas en el centro y con el extremo de la nariz fino y caído (`browMid` fuera: gruesas en el extremo de la nariz, como en la hoja).
- **Duodécima ronda, mismo día**: la blusa de Nevaeh seguía al cuerpo por debajo del pecho y de perfil acababa en punta; ahora, de frente, la tela cae desde la fila más saliente de cada columna y solo se recoge al llegar al corsé. El pantalón medía 34,6 cm de ancho a medio muslo contra los 37 de la lámina de espaldas (a 537 px por metro; las botas y el bombacho ya coincidían): el radio mínimo de la tela sube en el muslo y la cadera.
- **Decimotercera ronda, mismo día**: Berón vio el cuello de Nevaeh mucho más largo que en la lámina. Medida la malla (no la captura, que por la perspectiva sube lo que está arriba), la barbilla (1,525) y los ojos (1,62) coinciden con la lámina de perfil a menos de 1 cm: lo que alargaba el cuello era la piel a la vista, con un escote ancho que dejaba los trapecios desnudos y la gargantilla a media altura. Ahora el escote se cierra hacia el cuello (`escote`: ancho por altura), la gargantilla se apoya en el pie del cuello y `alto` sube los hombros 1 cm. El pecho apuntaba hacia fuera porque la base lo trae separado: `busto` admite dos valores más, cuánto se acerca cada pecho al centro y a qué distancia queda su centro. El ensanche del muslo de la duodécima ronda se deshace: Berón lee la lámina con el pantalón ceñido hasta la rodilla y abombado solo sobre las botas.
- **Decimocuarta ronda, mismo día**: Berón le cambió la ropa a Nevaeh y vio que con uniforme no tenía los glúteos que su pantalón anunciaba. Eran dos cosas: el uniforme solo se estrecha a su talle (queda plano por detrás) y el pantalón propio iba a 1 cm del cuerpo con el relieve alisado. Ahora `TALLE.nevaeh.gluteo = 0.03` abulta 3 cm el uniforme por detrás, el pantalón va a 5 mm del cuerpo con menos alisado, y el fondo del glúteo del cuerpo baja un poco (`ky` .87 en vez de .90) para que las dos ropas digan lo mismo.
- **Decimoquinta ronda (Berón, 2026-12-27)**: «Debe mostrar la misma figura con todos los uniformes y sin trucos que sean solo para ella». Se retira `gluteo`. Los uniformes se hacen sobre un maniquí (`MANIQUI` de `uniformes.py`: Karen y Gohageneis) y antes solo se estrechaban por igual; ahora `tools/blender/figura.py` mide el cuerpo desnudo del maniquí y el de cada persona con `talle`, cada 2 cm de altura (ancho del tronco, fondo por delante y por detrás, centro y grosor de cada pierna, y a qué altura queda cada fila), y lo escribía en `src/adapters/three/figuras.ts` (desde la decimosexta ronda, `public/modelos/uniformes/figuras.json`). En el juego, `aFigura` (`figura.ts`) lleva cada punto del uniforme de la figura del maniquí a la de quien lo viste, y `estrechar` lo usa hasta la axila; de ahí al hombro vuelve al ancho de sus hombros (`tronco`), porque los brazos cuelgan de las articulaciones del juego. Vale para cualquiera: Kushal y Doménica también visten ya su figura.
  - **Al cambiar un `talle` o el esculpido de un cuerpo**, volver a correr `figura.py` (cabecera del archivo); `persona-modelo.test.ts` falla si alguien con modelo no tiene figura.
  - La ropa propia ya se construye en Blender sobre ese mismo cuerpo (el pantalón de Nevaeh, a 5 mm), así que las dos ropas enseñan la misma figura.
  - Glúteos y cadera de Nevaeh, un poco mayores, como pidió Berón: en su `ancho`, cadera `kx` .82/.89/.91/.92 y fondo `ky` .88/.90/.93/.92 (antes .80/.865/.88/.90 y .86/.85/.87/.87).
  - **Lección**: un arreglo que solo vale para un personaje es señal de que falta un dato general. Aquí faltaba la figura de cada uno.
- **Decimosexta ronda (Berón, 2026-12-27)**: «las ropas deben hacerse para que se peguen a los cuerpos de los personajes y no cambiarles el cuerpo» (probó los uniformes en los Wendigos: les cambiaba el cuerpo y al jefe liberado de la Sabana se le iba la cabeza), y los tres de lámina «se ven muy delgados con respecto a los demás humanos».
  - **La figura de todos, no solo de los de `talle`**: `figura.py` mide ahora a cada persona con modelo (las fichas de `persona_realista.py` y las de las láminas: Wendigos y jefes de la Sabana, también liberados) y añade los **brazos** (dónde cuelgan y su grosor, por alturas). Lo escribe en `public/modelos/uniformes/figuras.json` (`maniquies` por cuerpo base y `personas` por id), que el juego pide una vez al vestir el primer uniforme. `estrechar` ajusta con ello tronco, piernas y brazos de cualquier uniforme; `TALLE` queda para los hombros de las articulaciones y el tamaño de la cabeza.
  - **La cabeza que no es de piel**: con uniforme, de cada prenda propia se queda lo que cuelga sobre todo de la cabeza (`vestirModelo`): la máscara de corteza y las astas de los liberados, la calavera y las astas del tocado del Wendigo. Bajo un casco se esconden, salvo que la persona no tenga cabeza de piel.
  - **No se arregla aquí**: Gohageneis no puede vestir uniformes (su modelo, hecho a mano, no lleva material «piel») y sale la figura esculpida; la cola y el espinazo de los Wendigos van dentro de su malla «traje» y se esconden con el uniforme.
  - **`grosor=(k, kb)`** en `talle`: engorda todo el cuerpo por igual en ancho y fondo sin cambiar la figura (tronco y piernas por `k`, los brazos cuelgan `k` más afuera y engordan `kb`); cuello y cabeza quedan. Kushal `(1.18, 1.09)` (los brazos, la mitad, como pidió Berón), Nevaeh `(1.14, 1.14)`, Doménica `(1.10, 1.10)`. `TALLE.hombro` y `TALLE.brazo` llevan ese factor (lo vigila la prueba). Para más o menos grosor se cambia ese número, se reconstruye el modelo y se vuelve a correr `figura.py`.

### Rehechos desde su lámina (2026-12-26): Josedrilo y Lale

Hechos por código desde las dos láminas de Berón (no están en el repo), en unas 50 vueltas de comparación vista por vista. La
ropa sale de `tools/blender/personas_lamina.py` y el pelo de `tools/blender/pelo_lamina.py`, con las herramientas de `tools/blender/ropa_lamina.py`; la cara
y las manos, del cuerpo base con los campos de escultura de `persona_realista.py` (fichas en `CARAS`).

    python3 tools/blender/personas_lamina.py <human_base_meshes_bundle.blend> lale salida.glb    # con pip install bpy
    python3 tools/blender/aligerar_glb.py salida.glb public/modelos/personas/lale.glb

- **Josedrilo lleva:** chaqueta de cuero marrón gastado, abierta, con cuello de camisa, canesú y cremalleras de latón;
  camiseta negra, pantalón marrón, botines de lona de suela clara; pelo castaño a la nuca, peinado hacia atrás.
- **Lale lleva:** chaqueta negra y crema de cuello alto, con cremallera y ribetes; tirantes de mochila, bolsa de tela al
  hombro izquierdo, pantalón cargo negro y zapatillas altas en blanco y negro; pelo negro corto y revuelto, sonrisa abierta.
- **Sin marcas:** donde la lámina lleva un rótulo ajeno, la chaqueta dice CAST LOVE, el nombre del juego, con un emblema propio, y las zapatillas
  llevan una banda recta lisa.
- **Supuesto:** la lámina de Lale enseña los tirantes de frente, pero de espaldas no hay mochila; van solo los tirantes.
- **Prendas de una pieza:** tubos fundidos con un remallado, con los pliegues en la forma y también en el color de vértice.
- **Lección:** las mangas se funden con los brazos abiertos y las perneras con las piernas abiertas, y luego se bajan
  (`lower_arms`). Fundidas en reposo quedan soldadas al costado y, al levantar el brazo, arrastran la chaqueta entera.
  Cada punto guarda cuánto es manga (`manga`): el brazo solo mueve la manga.
- **Lección:** el antebrazo del cuerpo base va hacia delante; la manga sigue su eje (`arm_centre`) o la mano no sale del puño.
- **Peso:** el diezmado va antes de los cortes (los bordes entre colores quedan limpios) y las piezas pequeñas se unen en
  una (`detalles`): 226.000 triángulos Lale (antes 368.000) y 266.000 Josedrilo.
- **Cara:** la ficha de `CARAS` más unos empujes suaves al final (`RETOQUES`, `retocar`), medidos en la lámina de frente y de
  perfil. Lale: 4,5 mm más de cara bajo los ojos, pómulos más anchos que la frente, ángulo de la mandíbula más ancho y
  labios más atrás. Josedrilo: boca más ancha y pómulos a la par de la frente (155 mm los dos). Los empujes no tocan el ojo ni
  sus párpados; `ojos` los alarga juntos, solo a lo ancho (Lale, 1,15).
- **Nariz** (`nariz`, factor de ancho según la altura): puente al 70 %, que se abre hacia la punta y las aletas (1,12 a 1,16),
  sin hueco hundido a los lados. Las fosas van pintadas oscuras (`nostril`, a la altura `nostrilZ`).
  De perfil es recta: `dorso_recto` lleva la línea del centro a una recta de la raíz a la punta, y la punta sube un poco. Sin
  eso el cuerpo base da una nariz aguileña.
- **Contorno de la cara** (`contorno`, factor de ancho según la altura, solo en los lados): baja en diagonal de los pómulos a
  la base del labio inferior y se inclina más hasta la barbilla cuadrada.
- **Lección (Berón prefirió la vuelta 22 a la 45):** ajustar la cara de forma automática a los puntos de los dos retratos
  acertaba en esa postura, pero de frente dejaba una cara ancha, sin párpados y con demasiada sonrisa. Va mejor partir del
  modelo que gusta y dar pocos empujes medidos; y mirar siempre de frente, de tres cuartos y de perfil.
- **Lección:** los «perfiles» de las láminas están girados unos 75 grados, no 90. Se compara con el modelo en esa misma
  postura, no de perfil puro.
- **Luz:** la luz de arriba del juego deja negras las cuencas y apaga la parte baja de la cara, que en la lámina es tan clara
  como la frente. `luz_suave` inclina hacia un óvalo solo las normales de las cuencas, y las de la parte baja un poco hacia
  arriba y al frente. Inclinar toda la cara hacia el óvalo la oscurecía entera, como si le cayera una sombra.
- **Cintura:** el pantalón baja recto de la cinturilla a la cadera (`waistR`, `waistD`), y los bajos de chaqueta y
  camiseta van medio centímetro por fuera.
- **Pelo** (`pelo_lamina.py`): mechones anchos con hebras pintadas que nacen en la línea del pelo (`hairline`: altura de la raíz
  según el ángulo). De frente no pasa del ancho que da la lámina; una versión de penachos finos ensanchaba la cabeza (está
  en git, commit c01fd26).
- **Piel por una sola cara:** dibujada por las dos, los bordes de sus pliegues salían como puntos oscuros bajo los ojos. El juego
  respeta ahora el `doubleSided` de cada material del glb. En Chromium sin GPU aún sale algún píxel suelto: es su suavizado por
  programa (sin `antialias` no hay ninguno, y la malla de la cara no tiene bordes abiertos).
- **Lección:** toda pieza pequeña de la manga (`puno`, `broche`…) toma los pesos de la chaqueta entera; con los del tronco
  se queda flotando al mover el brazo.
- **Lo que no se puede igualar a la lámina, y por qué:** el contorno de tinta y el sombreado plano (el juego ilumina a todos
  con materiales realistas); las manos en los bolsillos y el cuerpo apoyado en una pierna (la postura la ponen las animaciones
  comunes); la cinturilla y la caña del calzado, que tapan la camiseta y el pantalón; y los rótulos de marca, sustituidos.
- **Lo que queda algo distinto por peso en el móvil:** el pelo de la lámina va hilo a hilo; igualarlo pediría varias veces más
  triángulos en una sola cabeza, que ya gasta un tercio de la figura. En la nuca de Josedrilo las ondas son más suaves que en el dibujo.

### El Wendigo, forma humana, desde su lámina (2026-12-26, en curso)

Berón: «ya tenemos diseño para el wendigo en su forma humana que sería como se vería en el santuario en tiempos de paz, la
forma liberada es más poderosa y solo la usa cuando es necesario», con bucles sin tope hasta dejarlo igual. La lámina no
está en el repo.

    python3 tools/blender/lamina_wendigo.py <human_base_meshes_bundle.blend> salida.glb    # pip install bpy scipy scikit-image
    python3 tools/blender/aligerar_glb.py salida.glb public/modelos/personas/wendigo.glb

- **Lleva:** piel gris pálida con cuchillas negras tatuadas en los brazos y grietas finas bajo los ojos azul claro; melena
  negra hasta el pecho; tocado de cráneo de ave en marfil (más blanco que sus otros huesos) con el pico entre los ojos, un ala a cada lado que
  baja en punta sobre la sien, dos cuernos claros y astas; chaleco negro de
  cuello alto, manto de plumas (negras, azul marino y crema), hombreras de placas negras con canto de hueso y colmillos;
  cadena con cráneo astado al pecho; cinturón con cráneo de lobo, placas, cadenas y el medallón del oso; pantalón corto
  negro y falda de tiras y plumas; un espinazo a la espalda que sigue como cola de hueso; brazales de cuero y placas;
  botas de cuero con hebilla y colmillos sobre zapatillas negras y hueso.
- **Cómo está hecho:** el cuerpo, la cara y el pelo como Lale y Josedrilo (`personas_lamina.desnudo`, ficha en `CARAS`).
  Los huesos, cuernos, cuero y placas se esculpen como campos de distancia (`tools/blender/esculpir.py`: barridos, uniones
  suaves, cáscaras recortadas) y se sacan a malla con color por vértice; cada pieza cuelga de un hueso del esqueleto
  (`Percha`), así que anda y hace las posturas de cualquier persona.
- **Lección:** un barrido cuya curva corre a lo largo de su propia normal no tiene lados: salía una losa plana infinita
  (las botas de la vuelta 2). `marcos` elige otro lado cuando la normal es paralela a la tangente.
- **Lección:** la superficie de `marching_cubes` salía con las normales hacia dentro (todo negro): va con
  `gradient_direction="ascent"` y las caras invertidas.
- **Peso:** 272.000 triángulos y 7,1 MB (660.000 en la vuelta 2), como Josedrilo: eslabones de 30 triángulos, menos caras por pieza esculpida, cuerpo y pelo diezmados. Pasados 300 m no se dibuja en el Polo.
  `WENDIGO_SIN=cintura,manto…` deja fuera piezas para mirar antes una parte.
- **En el juego:** su sección del catálogo (`?guardianes=wendigo`) y su ronda del Polo (`src/polo.ts`): de hombre,
  ande o vuele (Berón 2026-12-27); liberado (el héroe de hueso de 3,50 m), según la regla de los jefes ([jefes-finales.md](jefes-finales.md)).
- **Vuelta 6:** el tocado en marfil con las alas en punta (antes una varilla de la cinta se leía como un hueso cruzado
  sobre la frente), labios más llenos, piel algo más cálida (medida sobre la lámina) y menos sombra en las mejillas.
- **Vuelta 7:** la melena en ondas (`melena`: más vueltas y más onda por mechón) con 44 mechones sueltos que se
  salen de la masa, y la suela del calzado oscura.
- **Vuelta 8:** el cuero de las botas sube hasta debajo de la rodilla (antes, a media pantorrilla), con la hebilla y
  las cadenas arriba y un par de colmillos más en la caña (cuelga solo de la espinilla: su boca queda a 6,5 cm del
  gozne de la rodilla, el grueso del muslo, para no clavarse en él al sentarse); la puntera del calzado es negra, clara solo en su borde.
- **Vuelta 9:** sombra ahumada alrededor de los ojos (`eyeShadow`), astas más oscuras y dos colmillos con su anilla
  atados a los mechones a cada lado de la cara, por fuera del pelo (`casco`).
- **Vuelta 10 (Berón 2026-12-27: «el cuerpo del hombre se ve más grueso que el del diseño»):** lleva el cuerpo fino del
  jefe de la Sabana (`CUERPO_FINO`: sin músculo añadido, tronco más estrecho, cintura entrada y cuello fino; los mismos
  valores que `lamina_sabana_el.py`). La venda del dorso de la mano ya no puede pegarse al muslo (`Percha.solo`).
- **Pendiente de las vueltas:** placas de la cadera más
  grandes; la falda aún cuelga solo de la cadera (las piernas la atraviesan al andar). Sus espíritus y su forma liberada
  ya están ([jefes-finales.md](jefes-finales.md)); en las guerras el héroe sigue midiendo 3 m (`macrocosmos/data/ejercito.ts`),
  por resolver.

### El Wendigo, forma liberada, desde su lámina (2026-12-26, en curso)

    python3 tools/blender/wendigo_liberado.py salida.glb       # las piezas, para el juego
    python3 tools/blender/wendigo_liberado.py salida.blend     # de pie como anda, para mirarlo
    python3 tools/blender/aligerar_glb.py salida.glb public/modelos/wendigo-liberado.glb

- **No es una persona:** es el cuerpo de `adapters/three/wendigo.ts`, con sus huesos de siempre. El script esculpe una
  pieza por hueso (`cabeza`, `mandibula`, `cuello`, `torso`, `pelvis`, `brazo`, `antebrazo`, `mano`, `dedo`, `una`, `muslo`,
  `pierna`, `pie`, `cola0`…`cola2`, `cola-punta`), cada una en el espacio de su hueso y con las medidas del código; lo que
  brilla en azul va en `<hueso>_brillo`. El juego las cuelga de cada hueso (`vestir`) y refleja las de un lado.
- **Medidas:** 142.000 triángulos dibujados (las piezas repetidas se comparten) y 2,0 MB. De pie mide 3,70 de las
  unidades del código (`ALTO_ESCULPIDO` en `wendigo.ts`: si cambian las astas o la postura, se vuelve a medir sobre el
  `.blend`), que el juego lleva a sus 4,6 de siempre; a escala de héroe, 3,50 m con las astas.
- **Las astas** son una lira, como en la vista de frente de su lámina: suben entre un sexto y un quinto de su altura
  sobre el cráneo y abren como sus hombros (antes eran un cuarto de él, y el cuerpo quedaba pequeño dentro de los 3,50 m).
- **Brazos y piernas** llevan filas de placas de hueso, una fila sobre la siguiente, por fuera, delante y
  detrás (`escamas`); por dentro se ve el tendón negro.
- **La cola** sale hacia atrás, se arquea hasta correr cerca del suelo y riza la punta hacia arriba, como en su
  vista de perfil (`COLA` en `wendigo.ts`, la misma en el script). Sus números salen de las cuentas de la zancada: con
  el vaivén de la cola queda a 0,15 o más de la espinilla que va atrás y a 0,3 del suelo; colgando a plomo detrás de las
  patas, como la dibuja la lámina, las atravesaba. Arrodillado (santuario 1), la raíz sube (`arrodillado`) porque el
  cuerpo baja.
- **Vuelta 7:** es más negro que hueso, como lo pinta la lámina: el hueso es gris (medido sobre ella) en vez de pardo,
  las placas de los miembros (`ESCAMA`) y las manos son casi negras con la arista gris, y las garras (`GARRA`), oscuras,
  más gruesas y curvas. Los miembros son más finos, con menos placas y más largas, y las hombreras acaban en punta.
- **`WENDIGO_SOLO=cabeza,torso`** esculpe solo esas piezas, para mirar antes una parte.
- **Postura:** el tronco va muy encorvado (`ENCORVA` en `wendigo.ts`, la misma en el script), casi a cuatro patas como en su lámina.
- **Pendiente de las vueltas:** de pie y erguido como en su vista de frente (en el juego siempre anda encorvado o
  vuela); runas azules en el tendón; el modelo ligero de las guerras.

### La Wendigo, forma humana, desde su lámina (2026-12-26, en curso)

Mide 1,92 m, como él (Berón 2026-12-27: «sus tamaños son similares en las dos formas»; antes 1,80 m, estimado).

Berón: «en cada santuario tendremos 2 jefes-finales, un hombre y una mujer» y «te comparto lamina de wendigo mujer»; de
su lámina se hacen la forma humana y la liberada («la forma humana-desatada fue un error, no se hace»), con bucles sin
tope. La lámina no está en el repo.

    python3 tools/blender/lamina_wendigo_ella.py <human_base_meshes_bundle.blend> salida.glb    # pip install bpy scipy scikit-image
    python3 tools/blender/aligerar_glb.py salida.glb public/modelos/personas/wendigomujer.glb

- **Lleva:** piel gris parda oscura pintada con luz pálida (un dardo en la frente con dos alas en V, trazos bajo los ojos y en el mentón,
  líneas en brazos y muslos, un rombo en cada rodilla), humo negro alrededor de los ojos claros que brillan; melena negra
  muy larga, con raya en medio, hasta la cadera; astas curtidas (oscuras, claras solo donde les da la luz) que salen de la sien hacia fuera y suben, con una punta
  hacia la frente y otra atrás, un cerco de huesos con pocas espinas, un tridente de
  hueso sobre la frente y sartas con colmillos y plumas junto a las orejas; gargantilla de colmillos y collar de huesos
  con su rombo de bronce; corpiño de piel con dientes en el bajo; penachos de plumas y puntas de hueso en los hombros;
  cinta con puntas en cada brazo y brazales de piel enrollada con una cresta de colmillos; cinturón bajo con cráneo astado,
  huesos y dientes, del que cuelgan una punta larga delante y otra detrás, tiras rotas y plumas (cortas sobre los muslos);
  polainas de piel enrollada con colmillos, pies descalzos; garras oscuras.
- **Cómo está hecho:** el cuerpo es el de mujer de la base (`CARAS["wendigo-ella"]`, `base="mujer"`; `personas_lamina.desnudo`
  toma la base de la ficha y, sin `RETOQUES`, da la cara con su `molde`). La pintura de la piel es `pintar` del propio
  guion. Reusa las herramientas del hombre (`lamina_wendigo.py`: `Percha`, `talla`, `tira`, `pluma`, `Torso`) y añade
  `Miembro` (el eje y el grosor de un brazo o una pierna medidos sobre la piel, con sus cortes perpendiculares al miembro),
  `cinta` y `venda` (bandas pegadas a la piel o enrolladas), `pega` (el punto de piel más cercano) y `Huesos` (colmillo,
  espina, huesito y rombo esculpidos una vez y copiados).
- **Lección:** el antebrazo de la base cuelga inclinado hacia delante: medido con cortes horizontales, y desde el eje del
  brazo del hombre, los brazales salían como barriles. El eje se saca de los puntos con peso del brazo y los cortes van
  perpendiculares a él.
- **Lección:** las tiras de la falda que bajan rectas desde el cinturón atraviesan los glúteos (se veían dos huecos de
  piel por detrás): `baja` abulta el arranque, más por detrás.
- **Columna y cola (Berón 2026-12-27: «a la wendigo polar le debes agregar la columna de hueso y cola en su forma
  humana»):** `espinazo`, como el de él: 22 vértebras desde la nuca, por encima de la melena (cada punto se lleva detrás
  del mechón más saliente, con rayos contra el pelo: pegada a la piel quedaba tapada), y sigue como cola hasta las
  espinillas, un poco hacia su izquierda (la de él, hacia su derecha) y por fuera de las tiras de la falda; vértebras
  a 0,88 de las de él. Por encima de la cadera sigue a la piel; la cola va fija a la cadera, como la de él.
- **Peso:** 236.000 triángulos y 5,4 MB.
- **En el juego:** su sección del catálogo (`?guardianes=wendigo-mujer`); la clave de su look y de su
  modelo es `wendigomujer` (antes que `wendigo`, porque `lookKey` toma la primera clave que el nombre contiene). Mide
  1,80 m: estimación sobre las figuras de la lámina frente al hombre (su cifra no se lee). En el Polo, en el centro de
  la ronda del Wendigo ([jefes-finales.md](jefes-finales.md) «En el Polo»).
- **Vuelta 5:** ramitas del color de las astas (`Huesos.ramita`) enredadas en el pelo donde sale cada asta y por espinas
  del cerco (antes, espinas gruesas y claras: una diadema), y huesecillos ensartados en las sartas junto a la cara.
- **Vuelta 6:** por detrás, como su vista de espalda: la melena llega a la cintura y no es más ancha que la espalda
  (antes tapaba los brazos y la cadera), lleva huesecillos atados (`huesos_del_pelo`) y la falda cae recta desde el
  cinto en vez de abultar a los lados.
- **Pendiente de las vueltas:** proporciones de la lámina (piernas más largas, cabeza menor: el esqueleto del juego manda),
  las piernas a la vista entre las tiras de la falda por detrás, manos y garras al detalle.

### La Wendigo, forma liberada: una bestia de hueso como la de él (2026-12-27, en curso)

    python3 tools/blender/wendigo_liberada.py salida.glb          # las piezas, para el juego
    python3 tools/blender/wendigo_liberada.py salida.blend        # de pie como en el juego, para mirarla
    python3 tools/blender/aligerar_glb.py salida.glb public/modelos/wendigo-liberada.glb

- **Por qué cambió** (Berón 2026-12-27: «a la mujer dale también una forma liberada parecida al hombre, sus tamaños son
  similares en las dos formas»): hasta entonces era una persona sobre el esqueleto del juego (2,75 m; siete vueltas, en
  git: `lamina_wendigo_ella.py … libre`, modelo `wendigomujerlibre`), que no daba los brazos ni las garras de su lámina.
  Ahora es la misma bestia de él, con sus huesos (`Wendigo` con `CUERPO_ELLA` en `adapters/three/wendigo.ts`), 3,50 m con las astas.
- **La figura es la de él** (Berón 2026-12-27, por la tarde: «la versión liberada debe ser más animal, ahora mismo
  nuestra versión liberada del wendigo hombre es la que mejor representa cómo debe verse… a la mujer se la debe arreglar
  para que tenga una figura más parecida a la del hombre en modo liberada»): encorvada, las patas dobladas como las de
  una bestia, los brazos colgando por delante y su cola de hueso. `CUERPO_ELLA` es `CUERPO_EL` con su modelo y su alto,
  y `wendigo_liberada.py` ya no cambia la postura. Hasta entonces (vueltas 1 a 8, abajo) estaba erguida, con las
  piernas rectas, más fina y sin cola, como la figura de su lámina.
- **Lleva** (de su lámina): el hueso, hierro viejo; astas como un árbol seco; cráneo mayor con colmillos largos; melena
  negra desde la coronilla por el cuello y el lomo; corpiño de hueso; cinto de cadena con huesecillos; falda corta de
  tiras negras a los lados y por detrás, abierta delante y en el centro por detrás, por donde sale la cola; tiras que
  cuelgan de los antebrazos; grebas de púas hasta el pie. Un poco más fina que él (`fino` 0,90 a 0,95).
- **Cómo está hecho:** `wendigo_liberada.py` toma las piezas de `wendigo_liberado.py` y cambia lo suyo: tonos, `astas`,
  `cabeza` (el pelo), `pelvis`, `muslo`, `antebrazo`, y `AJUSTE` (`fino`: estrecha cada pieza alrededor de su hueso, y la
  cintura). La postura (`ENCORVA`, `CUELLO`, `CABEZA`, `HOMBRO`, `CODO`, `CADERA`, `PIERNA`, `PELVIS`) es la misma de `CUERPO_ELLA`; al armarla
  de pie el script dice su alto (`ALTO`), que es `altoEsculpido`, y a cuánto del suelo le quedan los pies (`SUELO pie`:
  0 cuando `PELVIS` está bien).
- **Peso:** 130.000 triángulos y 2,7 MB (la persona de antes, 218.000 y 5,9 MB).
- **En las guerras:** el cuerpo entero es la misma clase `Wendigo` con `CUERPO_ELLA`; el ligero se rehace con
  `node tools/guerra/ligeros.mjs wendigo-ella` (con `npx vite --port 5199` en marcha) cada vez que cambia su modelo. El
  ligero se cuece ya con su postura (`ligeros-pagina.ts` le da un fotograma de pie antes de recoger las mallas; sin él
  salía con las patas rectas, los pies bajo el suelo y los brazos tiesos). El de él (`wendigo.glb.gz`) era
  todavía el Wendigo dibujado por código, de antes de su lámina, y sin postura: está rehecho desde su bestia esculpida,
  posado y envuelto en una piel como el de ella (`ENVUELTOS`: simplificado como una malla, salía en jirones). Su modelo
  grande no cambia.
- **En el juego:** en el Polo, de pie en su sitio (`quieta`), al pedir la muestra con el botón naranja o cuando su regla
  la libere ([jefes-finales.md](jefes-finales.md)). No está en el catálogo de personas: no es una persona.
- **Vuelta 2:** el cráneo es más estrecho, lleva una hoja alta de hueso sobre la frente y las cuencas oscuras (su
  lámina no les pone luz); sobre el pecho, un corpiño de hueso (`torso`: dos placas, hojas que cierran en punta hacia
  abajo y un broche; `PECHO` deja fuera lo que él lleva ahí: las hojas que cuelgan de las costillas, su cadena y el fuego del
  centro); la quijada y las cadenas bajo ella entran con el cráneo (`ESTRECHA`); las puntas de las astas, más finas.
- **Vuelta 3:** piernas más largas y rectas (`PIERNA` y `PELVIS`; en el juego, `piernas` y `pelvisY` de `CUERPO_ELLA`),
  con lo que la falda le llega a las espinillas; las vigas de las astas salen casi a nivel y suben en curva; tres
  huesecillos colgados de los mechones junto al cráneo; púas finas que erizan los hombros.
- **Vuelta 4:** pies propios (`pie`): tres dedos más largos y gruesos, tumbados en el suelo (los de él suben con el
  hueso del pie; los de ella bajan lo que su pie se inclina, `PIE_CAE`), con la garra hacia delante; las garras de las
  manos, un 22 % más largas (`AJUSTE["una"]`); ocho esquirlas largas de hueso cuelgan entre las tiras de la falda, por detrás (a los
  lados quedarían dentro de los muslos).
- **Vuelta 5:** la falda se abre hacia los lados al caer, como en su lámina (`caida`: cada tira sale del cinto, pasa
  por encima de la cadera y baja inclinada hacia su lado, sin cruzar el muslo; antes las de los costados colgaban por
  dentro de los muslos); los huesos del cinto y las esquirlas cuelgan por encima de la falda, a lo largo de sus tiras
  (a plomo quedaban tapados por ella); dos colmillos largos al final del hocico y un par más corto detrás, por fuera
  de la mandíbula, que se mueve (comprobado con ella entre 0,22 y 0,38: más de 1 cm libre). Una tira que sube antes
  de caer se retuerce: `caida` nunca sube y la cara de la tira mira hacia arriba y hacia fuera.
- **Vuelta 6:** la espinilla es suya (`pierna`): oscura, con una greba de hojas de hueso con las puntas hacia fuera
  hasta el tobillo, filas de hojas pequeñas alrededor y tiras rotas, en vez del hueso desnudo de él; el corpiño deja
  el vientre oscuro a la vista: placas más pequeñas en el pecho, una hoja de cada hombro al esternón, tres costillas
  finas que cierran la cintura y una hoja estrecha por el centro.
- **Vuelta 7:** medido en su lámina, el cráneo es un sexto de la envergadura de las astas y estas, la mitad de su
  altura; en el modelo eran un décimo y siete décimos. El cráneo, la mandíbula, la melena y los colmillos crecen
  (`MAYOR` 1,15) y se estrechan menos (`ESTRECHA` 0,92), y las astas se cierran (`ASTAS_X` 0,85). La mandíbula cuelga
  en el juego del mismo punto del hueso que la de él, así que lo que el cráneo mayor mueve ese punto va dentro de la
  pieza (`mayor`); colmillos y mandíbula, a más de 1,4 cm entre 0,22 y 0,38.
- **Vuelta 8:** el hueso largo del pie va vestido como la espinilla (piel oscura, púas hacia fuera, filas de hojas
  pequeñas y tiras), porque en su lámina la pierna es igual de gruesa hasta el pie; lo que cuelga se queda por encima
  del suelo (el guion lo imprime: `SUELO pie`).
- **Vuelta 9 (la figura de él):** postura y cola de él; el muslo vuelve a ser el de él (hueso y tendón; el de piel
  oscura era de la figura erguida); cuerpo menos fino; la melena larga ya no cuelga de la cabeza (encorvada, atravesaba
  los hombros): mechones cortos en la cabeza y `melena` por los lados del cuello y del lomo, que salen por el costado y
  caen según el abajo del mundo en ese hueso; falda más corta (las patas se doblan debajo) y abierta por detrás para la
  cola (`COLA_A`); garras a 1,08 de las de él (a 1,22 se metían 2 cm en el suelo con sus brazos: `SUELO una`). Anda
  como él (antes no tenía postura al andar).
- **Pendiente de las vueltas:** plumas entre las tiras de la falda y de los antebrazos.
