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

## Fase 2 (pendiente, con permiso)

Blender en el PC de Berón por Remote Control: modelos con malla continua y pesos sobre el mismo esqueleto (exportados
a glTF con los 19 huesos con los nombres de `JOINTS`), para caras y ropa aún más fieles.

## Saltos

Berón: «se supone que son hechos a máximo esfuerzo pero no veo que muevan realmente al personaje ni en vertical ni en
horizontal». Ahora (`aerial-sanctuary/application/free-walk.ts`, `sanctuary-one/domain/effort.ts`): quieta salta en el
sitio (0,5 m); andando, un salto de longitud desde parada (≈ 1,8 m, 2,8 m/s; normas de salto horizontal de la ACSM);
corriendo, conserva la velocidad del esprint (≈ 4 m). En el aire no se gira; una pared la para; saltando desde el borde
de un piso sale al aire y cae abajo (si la caída pasa del límite del nivel, vuelve a donde saltó). En tercera persona la
cámara sube solo un cuarto del salto, para que se vea despegar del suelo.
