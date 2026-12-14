# El dragón de drones (fase 2)

> **FASE 2 desde el 2026-12-14 (T104, D135)**: Berón: «el dragón de drones no lo veo como dragón… primero crear un dragón
> realista y su migración a drones se vuelve fase 2». El protector del 3 es ahora el dragón de carne
> ([dragon.md](dragon.md)). Todo lo de aquí se guarda con sus pruebas (`data/dragon-drones.ts` `DRONES_EN_ESCENA =
> false`): ni el reino construye el hangar ni la escena vuela los drones; su ficha del Mapa tampoco sale. Se apagó el
> hangar porque sin drones sería una cubierta vacía (nuestro). Lo de abajo describe la fase 2 tal como quedó.

> **2026-12-13 (T94, D121)**: Berón (2026-12-12): «el protector del 3: el dragón de drones de Cold Sanctuary, la
> contraparte de la anaconda del 1, vuela alrededor del reino». Hecho: 48 drones de espectáculo reales dibujan un dragón
> (cabeza, cuerpo y alas) y dan la vuelta al reino de las nubes; luego se posan en su hangar y cargan. Plan:
> [plan-2026-12-12.md](../plan-2026-12-12.md) (T94, D121, D129).

![El dragón de drones de perfil, visto desde dentro del reino: cabeza dorada con el ojo rojo, cuerpo verde, alas naranjas](../screenshots/s3t94-dragon-de-drones.png) ![Su hangar con los 48 drones posados en sus plataformas de carga](../screenshots/s3t94-hangar-dragon-recarga.png)

## De dónde viene

En Cold Sanctuary, `DroneDragon` (`Assets/Scripts/World/DroneDragon.cs`; `/docs/areas/energia.md` §7): 48 drones que
dibujan una serpiente durante 45 s alrededor de una turbina parada y esperan 5 min. Allí es un adorno («ninguna fuente
dice que un dragón ahuyente aves»). En Codeship estaba apagado tras `REAL_ONLY`
([santuario3-iniciacion.md](santuario3-iniciacion.md) §3). Con D121 pasa a ser **el protector del 3**, como la anaconda
lo es del 1 (D129): siempre presente, rodeando lo que guarda.

## Los drones (real)

**Verge Aero X7** (hoja técnica de Verge Aero, v.2026.03), un cuadricóptero de espectáculo de luces:

| Dato | Valor | Etiqueta |
| --- | --- | --- |
| Tamaño | 48 cm de hélice a hélice, 28 cm de eje a eje, 14 cm de alto | real |
| Masa | 830 g | real |
| Autonomía | 16 min de espectáculo, 21 min de vuelo | real |
| Velocidad máxima | 10 m/s en horizontal, 6 m/s en vertical | real |
| Luces | 4 LED RGBW de 3 W, 1 600 lm en blanco | real |
| Batería | Li-ion 10,8 V, 4 200 mAh (45,4 Wh), USB-C | real |
| Recarga | menos de 1 h por USB-C (se toma 1 h) | real (la hora entera: nuestro) |
| Viento | 9 m/s sostenido | real (en el reino no hay viento: la membrana) |

Se compara con el **Intel Shooting Star** (el de los récords: 500 a la vez en 2016, 1 218 en PyeongChang 2018): menos de
330 g, 384 × 384 × 93 mm, LED de más de 4 000 millones de colores, 20 min de vuelo, pero anima a 3 m/s como mucho (Intel,
*Drone Light Show Fact Sheet*; Engadget, 2016-11-06; Wikipedia, «Shooting Star (drone)»). Con él la ronda no cabría en su
batería, por eso se eligió el X7. Datos en `aerial-sanctuary/data/dragon-drones.ts` (`DRON`).

## La figura (nuestro)

- **48 drones, los de Cold Sanctuary**: la **cabeza** (6: hocico, dos ojos rojos, dos cuernos, mandíbula), el **cuerpo y
  la cola** (26, de verde a turquesa) y las **alas** (16: 4 en el borde de ataque y 4 en el de salida de cada una,
  naranjas). A 5 m entre vecinos (los espectáculos guardan 1,5–3 m como mínimo): ~135 m de largo, alas de ~25 m.
- **De perfil hacia el reino**: la figura se dibuja en el plano vertical que mira al centro, como un espectáculo dibuja de
  cara a su público; desde los pisos se ve el perfil del dragón. El cuerpo sigue a la cabeza por la misma línea en el
  aire (cada dron vuela la misma línea un poco después, como el cuerpo de una serpiente), que ondula arriba y abajo (4 m
  cada 120 m) y sube y baja despacio (10 m cada 600 m). Las alas, levantadas y hacia atrás en V, baten girando sobre el
  cuerpo (±0,15 rad cada 8 s).
- **Visto de lejos, un dron es su luz**: un punto brillante de tamaño fijo en la pantalla; de cerca se ve el
  cuadricóptero (cubo, brazos, motores, hélices que giran en vuelo, patas) con su LED.

## Su día: ronda, aterrizaje, recarga, despegue

`aerial-sanctuary/domain/dragon-drones.ts` (`cicloDragon`, `estadoDragon`, `formacionDragon`), puro y con pruebas:

| Fase | Qué | Cuánto |
| --- | --- | --- |
| Ronda | Una vuelta al reino a **1 400 m** del centro de la corona (fuera de todo: el casquete del parque llega a ~1 320 m) y a **560 m** de altura (por encima de los pisos, 400–470 m, y de la esfera de la abeja: se ve contra el cielo negro), a **9,5 m/s** | 15,4 min (< 16 de espectáculo) |
| Aterriza | Cada dron, en línea recta a su plataforma, a menos del 90 % de sus velocidades; la asignación de plataformas ordena las filas para que las líneas no se crucen (como planea un espectáculo: nuestro) | ~30 s |
| Recarga | Posados y apagados, cada uno en su plataforma de carga | 60 min |
| Despega | Al revés, hasta su sitio en la figura | ~30 s |

El vuelo entero (~16,4 min) deja un 22 % de batería de reserva (prueba: nunca baja del 15 %). Ningún dron pasa de 10 m/s
ni de 6 m/s en ningún momento, ni se acercan dos a menos de 2 m (pruebas, con los datos de verdad). Al abrir el reino
está empezando la ronda (se ve volando al llegar). El reloj es el de la escena (segundos reales).

## El hangar (nuestro)

En el arranque de la ronda, al nordeste de la corona (azimut 30°, a 1 400 m del centro): una **cubierta de madera** de
40 × 40 m a la altura de los pisos (440 m), con **48 plataformas de carga** naranjas (8 × 6, a 3 m; carga por contacto,
como las estaciones de drones automáticas) y una **caseta** abierta hacia ellas con las cajas de transporte de los drones
en sus estantes. Se anda por la cubierta y se llega volando (`porAire`, como las estructuras del reino).

## En el Mapa

«**El dragón de drones (protector)**», en el reino, con su descripción (los drones, la ronda y la recarga). Su «Ir» lleva
a la cubierta del hangar; allí la esquina dice qué hace: «Dragón: de ronda, vuelve en 12 min», «cargando 63 %, despega
en 22 min», «aterrizando», «despegando».

## Código

| Archivo | Qué |
| --- | --- |
| `aerial-sanctuary/domain/dragon-drones.ts` | La figura, el ciclo, la batería y cada dron en cada momento |
| `aerial-sanctuary/data/dragon-drones.ts` | `DRON` (Verge Aero X7, con fuente), `DRAGON` (figura y ronda), `HANGAR_DRAGON`, las plataformas, la caseta y `hangarDragon` (cubierta, sólido, punto y ficha del Mapa; lo llama `data/layout.ts` en el reino) |
| `adapters/three/s3-dragon-drones.ts` | `DragonDronesVista`: los 48 drones (3 mallas instanciadas), sus luces (un `Points`) y el hangar |
| `src/aerial-sanctuary.ts` | Lo crea solo en el reino, lo mueve cada fotograma y lo da en `codeshipS3.dragon` |

Pruebas: `domain/dragon-drones.test.ts` (partes, ciclo y batería, límites de velocidad, separación, plataformas),
`data/dragon-drones.test.ts` (fuente, ficha del Mapa en el reino y su camino, hangar, ronda sin tocar nada, límites con
los datos reales), inventario §15.

## Para después

- Que haga algo de protector: hoy solo vigila (su ronda). Podría acudir a donde esté la jugadora en peligro o a la puerta
  del mar de nubes (a decidir con Berón).
- Si el lanzacohetes (T91) o los molinos (T90) crecen más allá de ~1 320 m del centro, hay que abrir la ronda (la
  prueba «su ronda rodea todo el reino sin tocar nada» avisará).
- La forma del dragón es nuestra; Berón puede pedir otra (más drones, otra figura, otros colores).
