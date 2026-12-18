# 2. Modelar el dragón con código

[Índice](README.md) · Anterior: [1-referencias.md](1-referencias.md) · Siguiente: [3-huesos-y-vuelo.md](3-huesos-y-vuelo.md)

Ejemplo: `tools/blender/dragon_sabana.py`. Busca cada función por su nombre; los números de línea cambian.

## Coordenadas

- Se escribe en metros con `P(f, u, s)`: adelante, arriba, al lado. En Blender es `(s, -f, u)`.
- En el juego, tras exportar: +Z adelante, +Y arriba, la misma X. El origen son las raíces de las alas (`ORIGEN`).
- `s = 1` es `_der` (x positiva) y `s = -1` es `_izq`. Construye cada miembro en un bucle `for s in (-1, 1)`.
- La cabeza tiene su propio marco, `H(f, u, s)`, desde el punto entre los ojos. `Hs` es el mismo punto ya escalado con
  `ESC_CAB`: huesos y vistas usan `Hs`, la malla usa `H`.

## El kit

| Función | Hace | Se usa para |
| --- | --- | --- |
| `Malla` | Junta vértices, caras, UV, color, material, huesos permitidos y pieza | Todo va a la malla única `M` |
| `catmull`, `marcos` | Curva suave por unos puntos y sus ejes, sin torsión | La base de todo lo alargado |
| `tubo` | Tubo de sección elíptica a lo largo de una curva | Patas, brazos, dedos, músculos |
| `loft` | Lo mismo con cualquier sección; devuelve `sup(k, th)`: punto, normal y tangente | Cuerpo, cráneo y mandíbula, donde luego se apoyan piezas |
| `cuerno` | Cono curvado con anillos de crecimiento | Cuernos, colmillos, garras, espinas |
| `hoja` | Placa de piedra con borde gastado y raíz oscura | Toda la armadura |
| `escamas` | Filas de `hoja` alrededor de un tubo | Patas y brazos |
| `material`, `imagen`, `*_tex` | Materiales y texturas dibujadas con numpy | Sin descargar nada |

`M.actual` dice a qué pieza pertenece lo que se construye: con eso el modo «pieza» puede pintar la cabeza sola.

## Orden y anatomía

Construye de dentro afuera. Los valores son los del dragón de la sabana (18,5 m de largo, 24 m de envergadura).

1. **Cuerpo**: una sola piel de la nuca a la punta de la cola, `CUERPO` = filas (adelante, arriba, medio ancho, medio
   alto). Espalda ancha y plana, costados que se cierran hacia una quilla abajo. Ancho con placas: 3,8 m en los hombros,
   3,2 m detrás. Las placas añaden volumen: la piel va más estrecha que la cota.
2. **Patas**: cuatro puntos (hombro o cadera, rodilla, talón, pie). Tienen que nacer **en el costado**, con la rodilla más
   afuera que el hombro.
3. **Hombro y cadera**: sin ellos la pata parece pegada. El hombro son tres masas (omóplato desde la cruz, pectoral desde
   la quilla y filas de placas grandes sobre el brazo); la cadera, una bola de músculo. Otra bola en cada rodilla, cubierta
   de placas **por todos lados**: al doblar la pata se ve la parte de atrás.
4. **Alas**: hombro, codo y muñeca; cuatro dedos desde la muñeca y dos puntales desde el codo. La membrana son paneles
   entre huesos vecinos, con el borde en festón y algo hundida. El último panel acaba en el flanco (`F`), fuera de la
   línea de púas del lomo.
5. **Cabeza**: cráneo con `loft`, ojos y fosas nasales colocados sobre su superficie (`en_craneo`), luego párpados, ceja,
   mandíbula, dientes, placas, cuernos y melena. Detalle abajo.
6. **Cola**: la punta enroscada forma parte de la misma piel; espinas arriba, abajo y a los lados, cada vez menores.
7. **Armadura**: filas alternas de placas tumbadas hacia atrás y solapadas como tejas.

### La cara

- Mide las vistas frontal y lateral de la lámina y coloca ojo, ceja, fosas y pico con esas cotas antes de poner placas.
- La ceja va por encima del ojo y sobresale; hundida, el ojo desaparece.
- Fosas alargadas e inclinadas: redondas y grandes parecen de cerdo.
- El iris en sombra se ve negro en el juego: se aclara en el adaptador.
- Las placas de la cara, iguales a los dos lados y ordenadas en filas; al azar, la cara se pierde.

## Color y materiales

- El color final es textura × tinte del vértice. Elige los tintes como sRGB (`color_srgb`).
- Cada placa usa un trozo distinto de la misma textura y un tono al azar: con una sola textura no se nota la repetición.
- Raíz oscura y borde ocre en cada placa. Es lo que más acerca la armadura a la lámina, y no cuesta vértices.
- Una semilla fija por pieza (`random.Random(17)`): cambiar las patas no debe mover las placas del cuello.
- Todas las caras hacia fuera antes de exportar (`recalc_face_normals`).

## Construir y comparar

    bash tools/blender/comprobar/piezas.sh dragon-sabana r9 cabeza,patas

Escribe el `.glb`, los renders de cada vista y las comparaciones en una carpeta temporal que dice al empezar; no toca el
repositorio. Dos piezas tardan unos dos minutos en el PC de Berón. Piezas: `cabeza`, `torso`, `patas`, `cola`, `conjunto`
y `vuelo`.

Para otro dragón hacen falta `tools/blender/<dragon>.py` con su `VPIEZA` (cámara, centro, tamaño y px/m de cada vista) y
`PARTES`, y `tools/blender/comprobar/<dragon>.cajas`. Si el nombre lleva guion, el script va con guion bajo.

Mira la comparación y corrige lo que más se aparte; con una o dos cosas por vuelta se ve qué cambió cada una. Cuando una
zona oscura parezca un agujero, amplíala con `recortar.py`: puede ser piel oscura entre placas, que se tapa con más placas.

## Cuánto puede pesar

El dragón de la sabana tiene 102 384 vértices y 9,0 MB. Con `glb_ligero.py` se queda en 6,1 MB, pero **todavía no se le
aplica**: está medido, no visto en el juego. Para uno nuevo, intenta no pasar de ahí; el juego es primero para móvil. Lo
que más pesa son las placas: en zonas que no se ven, bajo otras placas, no pongas.
