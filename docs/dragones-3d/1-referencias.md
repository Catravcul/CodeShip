# 1. Referencias: qué pedir y cómo medir

[Índice](README.md) · Siguiente: [2-modelo.md](2-modelo.md)

## Qué pedir a Berón

Berón prepara las láminas él mismo y lo hace bien: pídeselas todas juntas, al principio. En orden de lo que más sirvió:

| Lámina | Debe traer | Por qué |
| --- | --- | --- |
| Conjunto | Perfil, frente y desde arriba; largo, envergadura y alto en metros | Fija la silueta; sin vista superior no se sabe el ancho |
| Torso | **Secciones transversales** en hombros, centro y cadera, con su ancho | Sin ellas el torso salió estrecho dos veces |
| Cabeza | Frente, lado, arriba y detrás a la misma escala; boca abierta o cerrada | Es lo que más se mira y lo que más rondas llevó |
| Patas | Delantera y trasera de lado y de frente, hombro y cadera incluidos; pie y garras | El hombro no se veía claro y faltó en el modelo |
| Alas | Desplegada desde arriba y **plegada**; cuántos dedos y de dónde nacen | De aquí salen los huesos |
| Cola, espinas y placas | Largo, grosor, tipos de placa y cómo se solapan | |
| Materiales | Muestras de piel, placa, cuerno, membrana y garra | Da la paleta |
| Vuelo | Secuencia del aleteo; postura de las patas en vuelo | La animación y la pose recogida |

Con una sola imagen se puede hacer un boceto, pero dilo así. Si falta una lámina, sigue con las piezas que sí la tienen.

Ejemplo completo: `docs/design/referencias/dragon-sabana-planos-*.jpg` (DR-001 a DR-015) y `dragon-sabana-DR-*.jpg`.

## Guardarlas

En `docs/design/referencias/`, con el nombre `<dragon>-<codigo>-<parte>.jpg`. Si llegan como adjuntos del proyecto, se
copian con la herramienta que lee archivos del proyecto y se guardan en el repositorio en el primer commit.

## Medir una lámina

1. Amplíala con cuadrícula: los números de la cuadrícula son píxeles de la lámina original.

       blender -b --factory-startup --python tools/blender/comprobar/recortar.py -- <lámina.jpg> <salida.jpg> x0,y0,x1,y1 900

2. Saca los píxeles por metro **de una cota de esa misma vista**. Cada vista tiene su escala: en el dragón de la sabana
   iban de 25 a 100 px/m, y usar la de otra lámina dejó la cabeza pequeña.
3. Apunta el punto de cada articulación y el ancho de cada sección en el sistema del modelo: adelante, arriba y al lado.
4. Escribe la escala y la caja en `VPIEZA` (script) y en `<dragon>.cajas`: así cada render sale a la escala de su lámina.

## Cuando las láminas no coinciden

Pasa: la cola medía 10,5 m en una lámina y 8,5 m en otra. Manda, por este orden, lo último que haya dicho Berón, la
lámina de detalle de esa pieza y la del conjunto. Anota en un comentario del script de qué lámina sale cada medida. No
pares a preguntar por una diferencia pequeña: elige, sigue y cuéntalo.

## Lo que dice Berón manda sobre la lámina

Sus correcciones son cortas y hablan de anatomía. Detrás de una frase suele haber una causa concreta que hay que buscar:

| Dijo | Era |
| --- | --- |
| «da la impresión de estar hueco» | Las caras miraban hacia dentro y el juego no las pintaba |
| «las patas están muy juntas en lugar de nacer de los costados» | El torso era estrecho: se ensanchó el cuerpo y luego se movieron las patas |
| «se ven un poco raras, quizás les falta hombros» | Nacían demasiado abajo, sin omóplato ni pectoral |
| «se deberían recoger hacia el centro del cuerpo» | Se plegaban en un solo eje, sin giro hacia dentro |
