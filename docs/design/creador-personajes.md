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

Desde Guerras, «Crear personaje» (`#personaje`, `src/ui/creador-personaje.ts`): la persona arriba, que gira con el dedo, y
abajo cuatro hojas (Cuerpo, Cara, Pelo y Ropa), el botón «Al azar» y su nombre. Se guardan hasta seis en el navegador
(`ui/personajes-store.ts`, `domain/guardados.ts`), con una foto de su cara. En Guerras salen los
primeros al elegir héroe (`propio:<id>`), y en la partida se les ve con su cuerpo entero también en el modo ligero.

## 3. Las tropas

`carasDe(santuario)` reparte seis caras, siempre las mismas para ese santuario: tres mujeres y tres hombres, sin repetir
peinado y con tonos de piel separados. Con los siete oficios dan 42 personas distintas. Solo salen en la guerra sin
optimizar ([macrocosmos.md](macrocosmos.md) §7.4).

## 4. Cuánto pesa

Medido el 2026-12-27 en Chromium sin tarjeta gráfica. **Los fotogramas por segundo en un móvil de verdad están sin medir.**

| | Ligeros | Completos |
| --- | --- | --- |
| Una persona de nivel 1 | unos 150 triángulos | unos 105.000 |
| 120 personas a la vista | 0,24 M de triángulos, 65 llamadas | 12,6 M, 325 llamadas |
| Descarga | la de siempre | hasta 18 MB de piezas y 28 MB de uniformes, según lo que salga |

El peso está en el detalle de cada cuerpo, no en la variedad: seis caras en vez de una añaden llamadas de dibujo y
descargas, pero ni un triángulo. Por eso el modo ligero sigue siendo el normal. Si este modo se queda, lo siguiente es
dibujar con menos detalle a quien está lejos.
