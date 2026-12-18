# Crear un dragón 3D: plan e índice

Cómo llevar un dragón de las láminas de Berón al juego: un script de Blender lo construye, se exporta a glTF y Three.js
mueve sus huesos. Sale de hacer el **dragón de la sabana** (2026-12-18, una decena de rondas), que es el ejemplo completo:
todo lo que se dice aquí se puede ver en su código.

**Lee esta página entera y, de las demás, solo la de la fase en la que estés.** No hace falta leer las 1 600 líneas del
script: las guías dicen qué función usar.

## Qué leer según lo que vayas a hacer

| Vas a… | Lee |
| --- | --- |
| Empezar un dragón: qué pedir a Berón, cómo medir una lámina | [1-referencias.md](1-referencias.md) |
| Modelar: cuerpo, cabeza, patas, alas, cola, placas, texturas | [2-modelo.md](2-modelo.md) |
| Poner huesos y pesos, la pose de vuelo, el aleteo o el pliegue | [3-huesos-y-vuelo.md](3-huesos-y-vuelo.md) |
| Meterlo en el juego, publicarlo y comprobarlo en vivo | [4-juego-y-publicar.md](4-juego-y-publicar.md) |
| Arreglar algo que se ve mal | [5-lecciones.md](5-lecciones.md) (tabla: lo que se ve, la causa y el arreglo) |

## Las cinco reglas que más tiempo ahorran

1. **Todo sale del script, nada a mano en Blender.** Así cada corrección de Berón es cambiar unos números y reconstruir.
2. **Pide las láminas antes de modelar.** Las tres primeras rondas, hechas con una sola imagen, se tiraron enteras.
3. **Primero la silueta, luego el detalle.** Berón corrigió sobre todo proporciones (torso estrecho, patas juntas, sin
   hombros), no texturas. Cambiar el cuerpo después de poner las placas obliga a revisar todo lo que va encima.
4. **Compara cada pieza bajo su lámina, a la misma escala**, con `piezas.sh`. A ojo, un modelo siempre parece mejor de lo que es.
5. **Míralo en el juego, volando, desde atrás y desde abajo.** Los peores fallos (hueco por dentro, alas cruzadas, patas
   colgando) no salían en los renders de Blender.

## El plan, por fases

Cada fase acaba con su comprobación. No pases a la siguiente sin ella, y publica al final de cada una desde la 3: Berón
corrige mucho mejor viéndolo en el juego.

| Fase | Qué se hace | Se acaba cuando | Guía |
| --- | --- | --- | --- |
| 0. Preparar | Worktree y rama propios desde `integracion`; láminas en `docs/design/referencias/`; tabla de medidas | Hay una medida para cada parte y están claras las contradicciones entre láminas | 1 |
| 1. Silueta | Cuerpo, cabeza en bloque, patas con hombros y caderas, alas y cola, sin placas | De perfil, de frente y desde arriba coincide con la lámina del conjunto | 2 |
| 2. Huesos | Esqueleto, pesos, patas recogidas y alas plegadas | En las vistas de «vuelo» no hay huecos ni piezas que se atraviesen | 3 |
| 3. Al juego | Datos, ronda, adaptador y galería; primera publicación | Vuela en la web de pruebas sin errores en la consola | 4 |
| 4. Pieza a pieza | Cabeza, torso, patas, alas, cola y placas, cada una con su lámina | Cada comparación se parece a su lámina | 2 |
| 5. Vuelo | Retrasos entre articulaciones, pliegue, cola, mirada, cara | Sin cruces al batir, a medio plegar y plegado | 3 |
| 6. Acabado | Luz, peso del archivo, documentación | Publicado, comprobado en vivo y con su sección en el documento del santuario | 4 |

El dragón de la sabana hizo la 2 y la 5 al final y salió caro: al recoger las patas aparecieron huecos en cadera y
rodillas, y hubo que rehacer los músculos. Por eso aquí van antes.

## Por dónde empezar el código

Hoy las funciones reutilizables viven dentro de `tools/blender/dragon_sabana.py`, que construye el dragón al ejecutarse,
así que **no se puede importar**. El primer chat que haga otro dragón debe sacar un `tools/blender/kit_dragon.py` con lo
común (lista en [2-modelo.md](2-modelo.md#el-kit)) y dejar en cada script solo lo propio. La extracción está bien si el
dragón de la sabana reconstruido da los mismos números: **102 384 vértices, 90 522 caras y 72 huesos**. Si dos chats van a
hacer dragones a la vez, que ese paso lo haga uno solo y el otro espere a que esté en `integracion`.

## Herramientas

| Herramienta | Para qué |
| --- | --- |
| `tools/blender/comprobar/piezas.sh` | Construye, pinta las piezas pedidas y pone cada una bajo los recortes de su lámina |
| `tools/blender/comprobar/<dragon>.cajas` | Qué recorte de qué lámina va con cada vista |
| `tools/blender/comprobar/recortar.py` | Amplía un recorte con una cuadrícula de píxeles, para leer cotas o mirar un hueco |
| `tools/blender/comprobar/en-vivo.js` | Banco de poses en el juego: congela, gira, prueba ángulos y los calcula |
| `tools/blender/glb_ligero.py` | Aligera el `.glb` sin cambiar lo que se ve |

## Repartir el trabajo entre chats

- **Un chat por dragón.** Las piezas comparten script y `.glb`, y dos chats sobre el mismo dragón se pisan.
- Cada uno en **su worktree**: la carpeta principal del PC de Berón la usan varios chats a la vez.
- Al acabar, añade a [5-lecciones.md](5-lecciones.md) lo que hayas aprendido y corrige aquí lo que ya no sea cierto.

## Estado (2026-12-18)

| Dragón | Cómo está hecho | Documento |
| --- | --- | --- |
| Sabana | Blender, con este método | [sabana-lengai.md](../design/sabana-lengai.md#el-dragón-guardián-2026-12-18) |
| Hielo | Dibujado con código de Three.js (`dragon-hielo.ts`); una foto de referencia, sin láminas | [polo.md](../design/polo.md) |
| Nubes | Dibujado con código de Three.js, de bocanadas de nube; dos imágenes | [dragon.md](../design/dragon.md) |

Pasar los otros dos a Blender no está pedido: es decisión de Berón.
