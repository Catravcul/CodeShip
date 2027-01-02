# Personajes por piezas: el creador y las tropas al azar

Berón, 2026-12-27: «para los humanos imagino que sería posible crear modelos random con la librería actual de blender?
quizás se puede crear peinados, cuerpos, caras y tal, crear componentes para creación de personaje? así ofreceríamos al
jugador la posibilidad de crear personaje propio además de poder crear modelos random para las unidades de nivel 1 o sería
muy pesado y mejor creamos un modelo estándar para cada santuario?».

**Decisión, medida (§4): mezclas al azar.** Un modelo estándar por santuario pesaría lo mismo por persona, así que no hace
falta la regla de que cada santuario tenga el suyo. Lo que sí tiene cada uno son sus seis caras, que salen solas de su nombre.

## 1. Las piezas

Las hace `tools/blender/componentes.py` en `public/modelos/piezas/` a partir de las Human Base Meshes de Blender (CC0) y de
las formas de peinar que ya tenía `persona_realista.py`. No llevan la cara de ninguna persona real.

| Pieza | Cuántas |
| --- | --- |
| Cabeza | 2 (mujer y hombre), cada una con 12 rasgos que se deslizan de −1 a 1 |
| Peinado | 6 por base, en gris: el juego les da uno de 9 colores; o sin pelo |
| Piel | 8 tonos; cejas (3), labios (4) y barbas (5) se pintan encima con máscaras |
| Ojos | 5 colores, dibujados por el juego |
| Cuerpo | 4 complexiones, y la altura de 1,50 a 2,00 m |
| Ropa | los 14 uniformes que ya había (`uniformes.py`), ajustados a la complexión |

El catálogo con sus nombres: `src/modules/personajes/data/piezas.ts`. Una persona es una **receta**
(`domain/receta.ts`): qué piezas, cuánto de cada rasgo y qué colores. `adapters/three/personaje.ts` la construye sobre el
esqueleto del juego, así que se mueve como cualquier otra figura.

## 2. El creador

Página propia de los menús, fuera de las guerras (Berón, 2026-12-30: «se debe mover fuera, pasaría a ser externo a las
guerras y serviría para jugar modo libre y guerras»): «Tu personaje» en la portada y «Personaje» en la barra
(`#personaje`, `src/ui/creador-personaje.ts`): la persona arriba, que gira con el dedo, y
abajo cuatro hojas (Cuerpo, Cara, Pelo y Ropa), el botón «Al azar» y su nombre. Se guardan hasta seis en el navegador
(`ui/personajes-store.ts`, `domain/guardados.ts`), con una foto de su cara. Una vez guardado, dos botones llevan a jugar con él:

- **Modo libre**: abre el mapa del mundo con él elegido. La ficha de cada santuario dice «Juegas como…» y deja cambiar
  entre Doménica, los propios y «+» (crear otro) (`ui/juegas-como.ts`).
- **Guerras**: abre Guerras con él como héroe de tu bando (`propio:<id>`); también salen los primeros al elegir héroe. En
  la partida se les ve con su cuerpo entero también en el modo ligero.

### En el modo libre

Leemos «modo libre» como Simulación: todos los escenarios. Historia es siempre de Doménica, también al seguir allí una
partida empezada con otro.

- `boot.ts` fija quién juega antes de cargar la escena (`modules/personajes/application/jugadora.ts`) y lo guarda en la
  pestaña, porque al pasar de un escenario a otro la página se recarga.
- Cada escena pide su figura a `figuraJugadora` (`adapters/three/jugadora.ts`), nunca `personFigure("Doménica")`: es ella,
  o el personaje con su altura, su ropa y los uniformes del juego ajustados a él (`cuerpo-propio.ts`).
- Mientras cargan sus piezas, con ropa sin uniforme modelado (la túnica de los microcosmos) y en el retrato de los
  diálogos, sale la figura esculpida con sus colores (`domain/aspecto.ts`).
- Los textos están escritos con el nombre de Doménica; con un personaje propio, lo que llega a la página dice el suyo
  (`ui/nombra-jugadora.ts`, un solo sitio), y los letreros dibujados en lienzo pasan por `conNombre`. Las
  frases en femenino se le dicen de otra forma que vale para cualquiera (`data/frases-neutras.ts`: «Querida Doménica» →
  «Hola, Bruno»), porque el creador guarda un cuerpo, no cómo quiere que le hablen; con Doménica no cambia ninguna.
- Los ojos en primera persona van a la altura de ella.

## 3. Las tropas

`carasDe(santuario)` reparte seis caras, siempre las mismas para ese santuario: tres mujeres y tres hombres, sin repetir
peinado y con tonos de piel separados. Con los siete oficios dan 42 personas distintas. Salen en los dos
modos de la guerra: enteras en el completo y aligeradas en el normal ([macrocosmos.md](macrocosmos.md) §7.4).

## 4. Cuánto pesa

Medido el 2026-12-27 en Chromium sin tarjeta gráfica. **Los fotogramas por segundo en un móvil de verdad están sin medir.**

| | Ligeros | Completos |
| --- | --- | --- |
| Una persona de nivel 1 | unos 2.000 triángulos (desde el 2027-01-02; antes, 150) | unos 105.000 |
| 120 personas a la vista | 0,24 M de triángulos, 65 llamadas | 12,6 M, 325 llamadas |
| Descarga | la de siempre | hasta 18 MB de piezas y 28 MB de uniformes, según lo que salga |

El peso está en el detalle de cada cuerpo, no en la variedad: seis caras en vez de una añaden llamadas de dibujo y
descargas, pero ni un triángulo. Por eso el modo ligero sigue siendo el normal. Si este modo se queda, lo siguiente es
dibujar con menos detalle a quien está lejos.
