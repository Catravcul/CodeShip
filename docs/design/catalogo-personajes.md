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

### Gallarle — novena versión (2026-12-21)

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

### Gohageneis — octava versión (2026-12-21)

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

### Goluis — octava versión (2026-12-21)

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

### Irosene — tercera versión (2026-12-21)

- **Lleva:** mujer mayor y gordita, pelo largo ondulado rubio canoso con un mechón de lado sobre la frente, ojos gris
  azulados con pestañas largas y delineado, piel clara y rosada, sonrisa suave. Abrigo de lana caqui sobre un jersey de
  lana crema, pantalón claro y botas marrón claro.
- **De dónde sale:** de una foto de cerca y de lo que contó Berón: viste de lana, abrigos y botas en crema o caqui.
- **Supuesto:** todo el cuerpo, el perfil y la ropa, que no se ven en la foto. El pelo parte del de Gallarle.
- **Segunda versión:** cuerpo más grueso en torso, brazos y piernas; hombros caídos. Saco rojo con textura de lana
  de alpaca y cuello alto. Mide unos 1,5 m (la estatura la pone el juego, looks.ts).
- **Tercera versión:** cuerpo aún más ancho.

### Ivelyna — segunda versión (2026-12-21)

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

### Josedrilo — primera versión (2026-12-21)

- **Lleva:** hombre de cara larga y estrecha, pómulos marcados, nariz larga y recta, cejas rectas y bajas, sonrisa
  leve, sombra de barba. Pelo castaño oscuro largo peinado hacia atrás (swept) hasta la nuca. Chaqueta de cuero negra
  sobre una camiseta oscura, pantalón rojo óxido y zapatos oscuros.
- **De dónde sale:** de la foto con Maite y Shalva (él es el de la izquierda).
- **Supuesto:** las piernas y los zapatos, que la mesa tapa.
- **Ojo:** con chaqueta de manga larga en el cuerpo de hombre hay que poner bodyDecimate=0; si no, el diezmado
  estira el cuello hasta el cuello de la chaqueta.

### Julian — primera versión (2026-12-21)

- **Lleva:** hombre joven, pelo castaño oscuro ondulado con flequillo que cae sobre la frente, gafas redondas de montura
  clara (nueva opción glasses), sonrisa amplia con dientes, ojos castaños. Camisa blanca de lino de manga corta con el
  cuello abierto y pantalón oscuro.
- **De dónde sale:** de julito.jpg.
- **Supuesto:** el pantalón, los zapatos y la espalda.

### Lale — primera versión (2026-12-21)

- **Lleva:** hombre joven de cara ovalada y barbilla fina, pelo oscuro corto con volumen peinado hacia arriba y atrás,
  sonrisa amplia con dientes, ojos oscuros. Chaqueta negra con cremallera sobre una camiseta blanca, vaqueros oscuros.
- **De dónde sale:** de lale.jpg. La chaqueta de la foto es de estilo universitario; aquí va lisa, sin letras ni marcas.
- **Supuesto:** las piernas, los zapatos y la espalda.

Al terminar a alguien se añade aquí su ficha en el mismo commit: qué lleva, qué es supuesto y qué queda.
