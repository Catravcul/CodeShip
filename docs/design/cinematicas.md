# Las cinemáticas

Berón (2026-12-11, D72): «para eventos únicos como el nacimiento del pulpo o la abeja, etc, se debe pasar a modo
cinematográfico, de modo que se oculta toda la interfaz de usuario, se ofrece solo botón de "skip" y la cámara pasa a
enfocar el evento; vamos a tener dos tipos de cinematográfica, la segunda sería pasar a mostrar un vídeo hiperrealista
del evento».

Un solo modo para todo el juego: `src/ui/cinematica.ts` (`Cine`), sus datos en
`modules/cinematicas/data/cinematicas.ts` y la cámara (pura, con pruebas) en `modules/cinematicas/domain/orbita.ts`.

## Tipo 1: de cámara

- Se oculta **toda** la interfaz (`body.en-cinematica`: solo quedan el lienzo de la escena y «Saltar ▸▸»), con bandas
  negras de cine arriba y abajo.
- La cámara gira despacio alrededor del evento, algo por encima, a una distancia que lo ve entero (4 veces su tamaño,
  entre 3 y 400 m). Empieza con un **corte** directo al evento (como en el cine) y lo sigue si se mueve.
- **Sin pelea por la cámara** (T74, D91; Berón: «la cámara parecía tambalear, ¿existe una pelea por el control de la
  cámara?»): la sí había. Cada fotograma la escena devuelve su cámara a Doménica y la cinemática se acercaba desde
  ahí, así que la cámara iba y venía (con la abeja ni llegaba). Ahora la cinemática guarda su propia posición de un
  fotograma a otro y nunca parte de la de la escena; y el balanceo del propio evento (nadar, aletear) se suaviza en el
  punto al que mira, de modo que solo se mueve la órbita lenta.
- El evento se **acelera** para caber en su duración (16 s): un nacimiento real dura minutos (`ritmoCine`).
- Acaba sola (el evento termina y la cámara se queda 2,5 s) o con **Saltar** (también Esc, Intro o Espacio), que
  termina el evento al momento. Después, el mensaje del evento sale en la esquina del HUD (letras sin fondo).
- No empieza si hay un reto abierto (ni pilotando a mano o en un duelo, en el 3).

## El área de diálogo (T74, D92)

Berón: «cuando se generan las animaciones que no son MP4 se debe mostrar en la parte baja un área de diálogo junto a
una ventana que muestra la cara del personaje del jugador en 3d, la imagen iría a la izquierda y a la derecha se podría
escribir lo que dice o piensa… la narradora es la magnate… es como el modelo de Warcraft 3».

- Abajo, en lugar de la banda negra: a la izquierda el **retrato en 3D** de quien habla, enmarcado; a la derecha su
  nombre (dorado) y sus palabras, que se escriben al decirlas. «Saltar» sube por encima.
- El retrato (`adapters/three/retrato.ts`) es la cabeza de verdad del personaje (la figura esculpida del juego, su
  `look`) en un lienzo pequeño propio: **abre la boca al hablar**, parpadea, asiente, y pone la **expresión** de la
  línea (sonrisa, sorpresa: cabeza atrás y boca abierta; pensativa: ojos entornados y cabeza ladeada).
- **La Magnate narra** (Nevaeh, «la Magnate»); Doménica dice o **piensa**: lo que va entre paréntesis sale en cursiva y
  sin mover la boca. Sirve para cualquier personaje por su nombre.
- Las líneas de cada cinemática, con su segundo y su expresión, en `cinematicas.ts` `dialogo`; el ritmo, la boca y
  los párpados, puros en `modules/cinematicas/domain/dialogo.ts` (con pruebas).
- Solo en las de cámara: un vídeo lleva su propio sonido y texto.

## Tipo 2: de vídeo

- Preparado: un evento con `video` en `cinematicas.ts` reproduce ese archivo a pantalla completa con «Saltar»; si el
  archivo falta o no carga, se ve la de cámara.
- **Cómo poner un vídeo**: dejar el archivo (mp4 H.264 o webm, horizontal o vertical: se recorta para llenar la
  pantalla) en `public/cinematicas/` y escribir su nombre, p. ej. `video: "pulpo-nace.mp4"`. Claude no genera vídeo:
  Berón lo aporta (herramientas de vídeo por IA o su propio montaje) y lo subimos al proyecto.

## Eventos

| Id | Qué | Dónde | Tipo hoy |
| --- | --- | --- | --- |
| `pulpo-nace` | El pulpo sale del huevo, baja por el globo y la boquilla al mar | Era del santuario 1; desde T63 (D66) el pulpo se fue al 2: queda para allí (T64) | Cámara |
| `cerdo-nace` | Desde D104 (T84): primero repasa la gestación, 2,5 s por estadio con la narradora (D127: 18 fases reales, del cigoto al parto; la cámara baja hasta 0,2 m para el cigoto de 12 cm, `ORBITA.minM`) (`cerdo-feto.ts` `kRepaso`, `lineasRepaso`; la cámara se acerca a lo pequeño con `radioM` variable); luego se rompe la bolsa en el globo de agua y el lechón baja nadando al mar. `REPASO_S` + 16 s | Santuario 1 (`sanctuary-one.ts`, `cineCerdo`; T63, D67, D80, D104) | Cámara |
| `abeja-nace` | La abeja sale del agujero negro y vuela a su reposo | Santuario 3 (`s3-abeja.ts`, `cine`) | Cámara |
| `domenica-humana` | Doménica, ofanim, entra en el pozo que parece el universo: sus anillos se cierran sobre su ojo, un destello y sale humana del lago (la cámara se acerca al salir: `radioM` variable). Al acabar, la llegada a la Tierra (T126, D168) | Santuario 8, en el centro del Sol (`santuario-sol.ts`, `entrarEnPozo`) | Cámara |

Un evento nuevo: su entrada en `CINEMATICAS` y, en la escena, `Cine.reproducir({ id, foco, radioM, fin, alSaltar })`
y `Cine.camara(camera, dt)` tras su propia cámara (las escenas ya lo llaman). Solo se abre si lo que enfoca se dibuja
en la escena donde está ella (la abeja sale del agujero negro en la nave; desde las nubes del 3 no se ve, y no hay
cinemática). T63 (el cerdo en el 1) y T65 (la abeja en una nube) mantienen `Cine.reproducir` en sus nacimientos.
