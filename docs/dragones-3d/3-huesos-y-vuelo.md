# 3. Huesos, pesos, pose de vuelo y aleteo

[Índice](README.md) · Anterior: [2-modelo.md](2-modelo.md) · Siguiente: [4-juego-y-publicar.md](4-juego-y-publicar.md)

## El esqueleto

72 huesos en el dragón de la sabana. Usa los mismos nombres en otro dragón y el código que lo anima valdrá casi tal cual.

| Grupo | Huesos |
| --- | --- |
| Tronco | `raiz`, `pecho`, `vientre`, `cadera` |
| Cuello y cabeza | `cuello`, `cuello2`, `cabeza`, `quijada`, `oreja_der/izq` (mueven la melena) |
| Cola | `cola1` a `cola20`, en cadena |
| Cada pata | `muslo_del`, `canilla_del`, `pie_del` y `muslo_tras`, `canilla_tras`, `pie_tras`, con `_der/_izq` |
| Cada ala | `ala_brazo`, `ala_antebrazo`, `ala_mano`; `dedo1a/b` a `dedo4a/b` desde la mano; `dedo5a/b` y `dedo6a/b` desde el **brazo** |

Los ojos son objetos vacíos (`ojo-izq`, `ojo-der`) colgados de `cabeza`, orientados hacia donde miran.

## Los pesos

Cada pieza dice a qué huesos puede seguir:

- `("fijo", hueso)`: rígida. Cuernos, garras, dientes y bolas de músculo.
- `("cerca", [huesos])`: mezcla los tres más cercanos **de esa lista**. Piel, membrana, placas sobre un miembro.

La lista es lo importante. Si una placa del costado puede seguir al brazo, se estira con cada aletazo. Cada panel de
membrana sigue solo a los huesos de sus dos bordes.

## Girar un hueso

En los dos lados se gira desde el reposo alrededor de un eje **del modelo**, no del hueso:

- Blender: `girar(pb, eje, ang)`, un solo giro. Para componer dos: `q_de_fuera @ q_de_dentro`.
- Juego: `girar(nombre, [X, a], [Z, b])`. Se aplican en orden: el último es el de más afuera.

| Eje en el juego | Eje en Blender | Sirve para |
| --- | --- | --- |
| X | X | Doblar rodillas, mandíbula, cabeceo |
| Y | Z (arriba) | Barrer el ala atrás, llevar la canilla hacia dentro |
| Z | −Y (adelante) | Subir y bajar el ala, llevar el muslo hacia dentro |

El signo del ángulo es el mismo en los dos sitios. En Y y Z multiplica por `s` para el espejo; en X, no.

## Las patas en vuelo (`RECOGIDA`)

Berón: recogidas **hacia el centro del cuerpo**, cubriendo pecho y vientre. El muslo gira hacia dentro (Z), la canilla se
dobla (X) y el pie se tumba hacia atrás (X); los pies quedan juntos en la quilla. Los mismos valores están en el script
(vista «vuelo») y en el adaptador: **si cambias uno, cambia el otro**. Encima va un vaivén pequeño, de 0,03 rad o así.

Al recogerlas aparecen los huecos. Compruébalo con `piezas.sh <dragon> r1 vuelo`, en `abajo` y `panza`.

## Las alas

**El aleteo** es pesado porque cada articulación repite el ángulo del hombro con retraso: antebrazo 0,07 de batida, mano
0,13, dedos 0,19. Al subir, la muñeca cede y el ala se cierra un poco. El cuerpo sube cuando el ala baja, y el cuello lo
compensa para que la cabeza no bote.

**El pliegue** (`PLEGADA`) es para la voltereta. Se cierra como un murciélago: codo atrás, muñeca delante junto al hombro
y dedos en abanico por el costado. El error fue girar cada articulación un poco «hacia atrás» a ojo: los dedos acababan
cruzados sobre el lomo. Hay que decidir **dónde debe quedar cada articulación** y calcular el ángulo.

`e.pliegue` va de 0 a 1 y mezcla las dos poses: `aleteo * (1 - pl) + PLEGADA * pl`.

## Calcular una pose en vez de tantear

`tools/blender/comprobar/en-vivo.js` lo hace con el modelo publicado, sin reconstruir nada. Con la sabana abierta con
`?prueba=1`, carga el archivo en la página ([cómo](4-juego-y-publicar.md#comprobar-en-vivo)) y:

    await banco.resolver([
      // hueso, su extremo en reposo (f, u, s), adónde debe apuntar (x, y, z), ejes, giro máximo
      ["muslo_del", [2.75, 0.05, 2.02], [0.85, -1.6, 0.85], "xz", 1.1],
      ["canilla_del", [2.15, -1.2, 1.88], [0.36, -2.0, -0.45], "xy", 1.5],
    ]);

Devuelve los ángulos y deja la pose puesta para mirarla.

- El reposo sale de `PATAS` y `ALA` en el script. El objetivo va en el marco del juego, con el origen en las alas.
- De la raíz a la punta, porque cada hueso se calcula sobre los anteriores.
- Pon un tope de giro. Sin él encontró soluciones retorcidas de más de 2 rad que daban la vuelta a la membrana.
- Los puntales (5 y 6) se resuelven con `"xy"`; los demás dedos, con `"zy"`.
- El coste tiene que quedar por debajo de 0,1. Si no, ese punto no se alcanza: mueve el objetivo.

## Qué mirar

Siempre estos tres momentos, desde atrás, desde arriba y desde abajo:

    await banco.batida();                                        // alas en lo más alto
    await banco.vista({ pliegue: 0.5, cabeceo: -0.8 });          // a medio plegar, desde arriba
    await banco.vista({ pliegue: 1, cabeceo: 0.9 });             // plegadas, desde abajo

La pose intermedia importa: dos poses buenas pueden cruzarse por el camino.
