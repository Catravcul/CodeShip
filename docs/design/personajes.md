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

## Saltos

Berón: «se supone que son hechos a máximo esfuerzo pero no veo que muevan realmente al personaje ni en vertical ni en
horizontal». Ahora (`aerial-sanctuary/application/free-walk.ts`, `sanctuary-one/domain/effort.ts`): quieta salta en el
sitio (0,5 m); andando, un salto de longitud desde parada (≈ 1,8 m, 2,8 m/s; normas de salto horizontal de la ACSM);
corriendo, conserva la velocidad del esprint (≈ 4 m). En el aire no se gira; una pared la para; saltando desde el borde
de un piso sale al aire y cae abajo (si la caída pasa del límite del nivel, vuelve a donde saltó). En tercera persona la
cámara sube solo un cuarto del salto, para que se vea despegar del suelo.

### Modelos realistas (desde 2026-12-18, Karen como prueba)

`tools/blender/persona_realista.py` parte de las mallas humanas oficiales de Blender (*Human Base Meshes* v1.4.1, CC0;
no están en el repositorio: se descargan de https://download.blender.org/demo/asset-bundles/human-base-meshes/ y se
abre su `.blend` al ejecutar el script). Por partes:

1. **Cuerpo**: la malla realista con un nivel de su multires, escalada a 1,78 m y llevada al esqueleto del juego (brazos
   bajados, rodillas y tobillos en sus pivotes) con pesos de calor calculados en la malla base y copiados.
2. **Cara**: desplazamientos suaves alrededor de puntos de la cara (pómulos, nariz, boca, barbilla) según la foto, y
   piel pintada en 3D (cejas pelo a pelo, línea de pestañas, labios, rubor) sobre un atlas propio de los UV del cuerpo.
   La sonrisa abierta (`teeth`) separa los labios de la malla, que se tocan en una ranura, y pone dos filas de dientes.
3. **Pelo**: casquete proyectado sobre el cráneo hasta la línea del pelo y, si es largo, una melena que cae por gravedad
   y choca con el cuerpo.
4. **Ropa**: prendas cortadas del cuerpo (blusa con volantes, zapatos) o tejidas alrededor (falda con vuelo que sigue a
   los muslos); la piel que tapan se quita. Cuerpo y zapatos se aligeran (la cabeza conserva su detalle).

Cada parte es su propia malla con su material; `persona-modelo.ts` las monta todas sobre las articulaciones de la figura.

    blender -b --factory-startup <bundle>/human_base_meshes_bundle.blend --python tools/blender/persona_realista.py -- public/modelos/personas "" karen
