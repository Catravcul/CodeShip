# Matriz Fundacional (SAB-003): revisión contra las láminas, vista a vista

Bucle de Berón (2026-12-22): por cada vista de cada lámina, modelar, pintar con el mismo ángulo, apuntar todos los
arreglos, arreglar y volver a mirar, hasta 10 vueltas; luego la siguiente vista. Manda el parecido con el diseño: las
medidas y las reglas son secundarias. Interior y exterior son mundos aparte: desde fuera, el exterior real con un interior
pintado; el interior 3D solo se ve entrando. Comparaciones (lámina arriba, render abajo, una imagen por vista) en
`/mnt/project-files/capturas/matriz/bucle/`.

Vistas: `python3 tools/blender/matriz_fundacional.py -- vistas <carpeta> <vistas> <grupos>` (tabla `VISTAS`; `MUESTRAS=4`
para borradores). Los cortes de las cápsulas se pintan sobre papel blanco con el contorno dorado del corte y el cielo tras
el cristal (`fondo_de_corte`), como S05.

## Cápsulas (S05 «corte interior de módulo» + su franja de S11)

Vistas: `talleres-corte`, `salud-corte`, `biblioteca-corte`, `control-corte` (corte, un poco desde arriba) y `talleres`,
`salud`, `biblioteca`, `control` (desde la puerta, ante los arcos).

Hecho por vueltas (talleres: 8 en el corte, 6 en la franja; las otras tres, 4 cada una sobre la cápsula común; la última,
los pilares-árbol con **abanico** como S11: fustes más oscuros tronco arriba, plemento lleno entre las ramas de cada arco
y nervios sobre él, en `arcada` y, en el salón, `pilares_arco(abanico=)`):

- Cúpula: media elipse apoyada en su ecuador (antes, un huevo que abombaba a los lados), 17 m de alto sobre 38 de ancho;
  nervios de oro mate.
- Galería: frente recto con canto dorado grueso (antes, un anillo pegado al cristal), a dos quintos del alto; baranda de
  madera y oro; pabellón de madera clara con estantes llenos; mesas y un árbol en cada punta.
- Bajo la galería: arcada de pilares-árbol dorados en cuatro vanos (S11), muro crema con ventanas y puertas encendidas,
  estantes, macetas, árboles en los vanos, el árbol dorado en el vano abierto con la sabana detrás.
- Escalera: ancha, de madera miel con balaustres, por la derecha del corte.
- Lianas: un racimo grande y dos menores desde la clave, y otras desde el canto de la galería.
- Suelo de madera clara; fuera los pilares-árbol del frente, que tapaban.
- Talleres (N3): banco blanco largo con el holograma (una lámina de luz con sus figuras), robot blanco a la derecha.
- Salud (N6): pantallas azules grandes sobre pie con su mesa blanca y su holograma, otra colgada ante los arcos, plantas
  grandes a los lados.
- Formación (N5): suelo de aros de luz, mostradores de madera a los lados, pantalla ante los arcos; el poste de la
  escalera de abajo se queda en un remate bajo.
- Energía (N7, 5 vueltas): la tracería de los arcos es luz azul; pantallas azules en la galería; abanicos de luz de
  cinco venas por la bóveda. Su vista mira desde un lado, a través de los pilares-árbol, hacia la escalera de la galería y
  la bóveda, con el cielo azul tras el cristal, como la franja.

Aún difiere:

- Sin personas en los renders: en el juego las pone la jornada (`SalaInterior.origen`).
- La cápsula mide 38 m; la lámina dibuja muebles y personas como para una de unos 26. Los muebles quedan pequeños.
- Los pilares de S11 son más macizos, con bóvedas de abanico; los nuestros, arcos apuntados con tracería.
- S11 de talleres tiene suelo de piedra clara; el nuestro es de madera (S05).
- S11 de energía: la escalera es una rampa ancha de oro con baranda de cristal que barre el cuadro; aquí, una escalera
  recta de madera miel. Las bóvedas de la lámina son abanicos macizos de luz; aquí, venas sobre el cristal.
- Menos plantas colgando bajo la galería que en S05.

## Salón (S06)

Vistas: `salon-corte` (corte por el centro) y `salon-arbol` (el «árbol luminoso», desde el borde interior de la galería:
el árbol contra la cúpula azul, la galería del fondo cruzando tras el tronco, sus pilares a los lados y la baranda del
estanque abajo).

Hecho (3 vueltas el corte, 5 la vista): la vista dejó de mirar desde el suelo hacia arriba (salía un aro de galería y el
árbol blanco sobre cristal pálido) y lleva cielo azul tras la cúpula (`CIELO_DE`); pilares-árbol más dorados (`ORO_MIEL`); el corte sobre papel con cielo azul; árbol de agua más fino, con la columna de agua azul a la vista y
la savia azulada; canto dorado grueso en la galería; árboles de la galería más frondosos; baranda alrededor del estanque,
donde la lámina pone a la gente mirando.

Aún difiere:

- La cúpula es más alta que la de S06 (la fijó el encaje con la imagen original del exterior).
- Bajo la plataforma S06 dibuja soportes ramificados con verde; aquí, la losa con lianas.
- Las salas bajo la galería se leen poco en el corte.

## Colgantes (S11 N1 cocina, N2 residencia)

Vistas: `cocina`, `residencia`, con el grupo `sala-B-n2` o `sala-C-n2` (la sala como escena aparte).

Hecho (10 vueltas): la cápsula pequeña (15,6 m) se queda para verse desde fuera con su interior pintado; al entrar se
carga una **sala aparte** (`sala_colgante`, 31 m), amplia como la lámina: suelo claro en aros de tablas, un aro interior de
doce pilares-árbol dorados con abanico de nervios y arcos apuntados, un paseo de árboles bajos y plataneras entre los
arcos y el cristal, techo de madera con aros de luz. Sus mesas, camas y la escalera del poste están donde en la cápsula,
1,8 veces más lejos del centro (`ANCHA`), y el juego lleva así a su gente (`origen.ancha`). Residencia: las nueve camas
bajas ante los arcos (tarima miel, ropa blanca, cabecero oscuro), mesilla con lámpara, alfombra, una consola con plantas al
pie de cada pilar, cortinas aquí y allá, un diván; la vista va a lo largo de las camas, un pilar entre cada dos. Cocina:
dos barras curvas de tablas miel con encimera clara, placa y fregadero oscuros y producto; bancales de verdes claros en
cajones separados a la izquierda del camino, más tras los arcos, el árbol grande al fondo; las cuatro mesas de tres.

Aún difiere: sin personas en la imagen (en el juego sí están); los arcos de la lámina son más altos y brillan; las camas de
la lámina se ven más de lado y más grandes; la madera de la lámina tiene veta y luz, la nuestra es color liso; menos verde
tras el cristal.

## Invernadero (S05 «producción ligera»)

Vista: `invernadero` (desde la entrada, ante el bancal redondo).

Hecho (6 vueltas): ante la entrada, el bancal redondo sobre patas de la lámina, de canto miel grueso y lleno de verdes
bajos; detrás, un muro de plataneras de hoja grande (`platanera`) de lado a lado sobre el bancal que rodea el tronco, y
otras junto al cristal; cielo azul tras la cúpula.

Aún difiere: los nervios de la cúpula son dorados y la lámina los dibuja oscuros y finos; arriba se ve el hueco por donde
pasa el tronco; las hojas son lisas, sin nervios.

## Exterior (imagen original + S00)

Vistas: `original` (la cámara de la imagen), `frontal`, `lateral`, `superior`.

Hecho en esta ronda: copas más claras (el verde amarillo de la imagen); las cápsulas con su nueva cúpula.

Aún difiere:

- El cristal se pinta claro; en la imagen, el interior es oscuro y cálido (en el juego lo da el interior pintado).
- Las copas de la imagen son paraguas planos y aireados; aquí, más macizas.
- Sin fauna, rocas ni hierba alta alrededor (son del escenario, no del modelo).

## Láminas sin vista propia

01-raíces, 02-troncos, 03-copas, 04-plataformas, 07-puentes, 08-energía, 10-hídrico, 12-integración y 14-materiales son
esquemas con cotas: se miran con `frontal`, `lateral` y `superior`. Falta darles vista propia si Berón quiere revisarlas
una a una.
