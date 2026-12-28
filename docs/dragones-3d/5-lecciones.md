# 5. Lo que salió mal y cómo se arregló

[Índice](README.md) · Anterior: [4-juego-y-publicar.md](4-juego-y-publicar.md)

Todo pasó de verdad con el dragón de la sabana (2026-12-18). Busca lo que ves; si encuentras algo nuevo, añade su fila.

## Forma

| Se ve | Causa | Arreglo |
| --- | --- | --- |
| Hueco o transparente a trozos, solo en el juego | Las caras de los tubos miraban hacia dentro | `recalc_face_normals` antes de exportar |
| Parece un lagarto flaco | Se copió el perfil sin secciones de ancho | Medir los anchos en las secciones y en la vista superior |
| Patas pegadas entre sí | Torso estrecho, no patas mal puestas | Ensanchar `CUERPO` y después sacar hombro y rodilla |
| Pata delantera rara, como enchufada | Falta el hombro | Nacer más arriba; omóplato, pectoral y placas sobre el brazo |
| Cabeza pequeña | Escala leída de otra vista de la lámina | Px/m de una cota de la misma vista; `ESC_CAB` |
| Nariz de cerdo | Fosas redondas y grandes | Alargadas, finas e inclinadas |
| Ojo que no se ve | Ceja hundida en el cráneo | Subirla y sacarla; aclarar el iris |
| Pestaña negra sobre el ojo, solo en el juego | El arco que dibuja `CaraExpresiva` | `sinArco: true` |
| Cara confusa | Placas al azar | Filas iguales a los dos lados; zonas de hueso liso |

## Huecos y cruces al mover

| Se ve | Causa | Arreglo |
| --- | --- | --- |
| Hueco en cadera o rodilla al doblar | El tubo se pliega y las placas se abren | Bola de músculo, fija a su hueso, con placas por todos lados |
| Rendijas oscuras entre placas | Piel oscura a la vista | Ampliar con `recortar.py`; más placas en esa zona |
| Patas colgando en vuelo | La pose de reposo es con patas bajadas | `RECOGIDA` |
| Alas cruzadas sobre el lomo | Ángulos de pliegue puestos a ojo; **no** era el aleteo | `banco.resolver` con la posición de cada articulación |
| Púas que atraviesan la membrana | Lo mismo: el ala plegada pasaba por encima del lomo | Plegar junto al costado |
| Membrana del revés al plegar | Solución con giros de más de 2 rad | Tope de giro |
| Placas que se estiran al batir | Pueden seguir a un hueso que no les toca | Acortar su lista `("cerca", […])` |

Queda pendiente: de cerca y desde abajo aún se ven algunas rendijas oscuras en la cadera y en la base del cuello.

## Herramientas

| Pasa | Arreglo |
| --- | --- |
| La web sigue enseñando el modelo viejo | `fetch` con `cache: "reload"` y otro `v=` en la dirección |
| El dragón se sale de cuadro al congelarlo en otro momento | Volver a encuadrar; `banco.batida()` ya lo hace |
| `const` «ya declarada» o variable perdida entre dos ejecuciones en la página | Guardar en `window` lo que se reutilice |
| Al recorrer el modelo, falla si se quitan nodos | Juntarlos primero y quitarlos después |
| Blender no encuentra la imagen con una ruta relativa | `os.path.abspath` |
| Error raro en un bucle del script | Una variable de una letra (`d`, `s`, `k`) pisada por otro bucle |
| Con poco cambio se mueve todo el detalle | Otra pieza usa el mismo generador de azar: uno por pieza |

## Cómo se trabajó mejor

- **Un cuerpo de anguila se posa sobre su camino, no se anima** (el del oasis): cada hueso gira lo que gira el camino entre su
  articulación y la anterior (`adapters/three/dragon-oasis.ts` `tira`), y encima una onda que crece hacia la cola.
- **Dentro de una cueva, el dragón necesita algo de su propio color** (`propia`, 0,38): una luz emisiva lisa lo deja gris.
- **Diagnosticar antes de tocar.** «Las alas se cruzan al batir» era falso: medir las articulaciones en 24 momentos del
  aleteo mostró que el cruce estaba en el pliegue.
- **Probar la pose en el juego antes de escribirla.** Segundos por intento, frente a minutos de reconstruir y publicar.
- **No pedir permiso en cada tanda.** Berón dijo que se siga «muchas horas y tandas». Publica y sigue con la siguiente
  pieza. Pregunta solo si cambia lo que él pidió.
- **No prometer parecido.** Berón preguntó si era igual al 100 %. Enseña la comparación con la lámina y di qué falta.
