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

Hecho por vueltas (talleres: 8 en el corte, 5 en la franja; las otras tres, 3 cada una sobre la cápsula común):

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
- Energía (N7): la tracería de los arcos es luz azul; pantallas azules en la galería.

Aún difiere:

- Sin personas en los renders: en el juego las pone la jornada (`SalaInterior.origen`).
- La cápsula mide 38 m; la lámina dibuja muebles y personas como para una de unos 26. Los muebles quedan pequeños.
- Los pilares de S11 son más macizos, con bóvedas de abanico; los nuestros, arcos apuntados con tracería.
- S11 de talleres tiene suelo de piedra clara; el nuestro es de madera (S05).
- S11 de energía mira hacia bóvedas azules y una escalera de oro que aquí queda fuera del cuadro.
- Menos plantas colgando bajo la galería que en S05.

## Salón (S06)

Vistas: `salon-corte` (corte por el centro) y `salon-arbol` (el «árbol luminoso», desde el suelo).

Hecho (3 vueltas): el corte sobre papel con cielo azul; árbol de agua más fino, con la columna de agua azul a la vista y
la savia azulada; canto dorado grueso en la galería; árboles de la galería más frondosos; baranda alrededor del estanque,
donde la lámina pone a la gente mirando.

Aún difiere:

- La cúpula es más alta que la de S06 (la fijó el encaje con la imagen original del exterior).
- Bajo la plataforma S06 dibuja soportes ramificados con verde; aquí, la losa con lianas.
- Las salas bajo la galería se leen poco en el corte.

## Colgantes (S11 N1 cocina, N2 residencia)

Vistas: `cocina`, `residencia` (en diagonal, libres de la escalera que rodea su poste).

Hecho (3 vueltas): camas anchas con cabecero oscuro, ropa blanca y base clara; isla de cocina con verdes además de la
barra; las macetas ya no caen sobre las camas.

Aún difiere: la sala es pequeña (15,6 m) y la lámina la dibuja amplia, con arcos de 4 m; mostradores de nogal y no de
madera miel; sin personas.

## Invernadero (S05 «producción ligera»)

Vista: `invernadero` (desde la entrada, ante el bancal).

Hecho (3 vueltas): bancal curvo de canto miel con verdes bajos delante, plantas grandes detrás, helechos a los lados de
la entrada, nervios de la cúpula arriba.

Aún difiere: la lámina dibuja un bancal redondo sobre patas en el centro; aquí el centro es el tronco y el bancal lo
rodea.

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
