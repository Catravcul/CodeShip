# HUD: la esquina y la guía de misiones

Berón (2026-11-28): «los paneles que avisan de donde estoy estorban, quizás podrían quedar bien solo como palabras sin
fondo sobre una esquina de la pantalla y con letra pequeña, la ui debe ser como fue la primera ui para pilotar la
nave… luego recuerdo que se creó una ui para ver al jugador y sus stats de hambre, compañía y fuerza física pero
desaparecieron de la nada… las misiones deben aprovechar el sistema y modal del microcosmos que se ha preparado de
Platón, me parece mucho más amigable como la flecha te guía además el mapa es más colorido».

Compartido por todos los santuarios (reglas.md §5.3: todos equivalentes). No copiar: cada escena llama a lo mismo.

## 1. La esquina (`ui/corner-hud.ts`, `ui/corner-hud.css`)

- **Estilo**: el de la primera UI de pilotar (commit `2fcf622e`, 2026-11-11, `src/ui/style.css` `.hud`): letra
  monoespaciada pequeña (11 px), color `#bfefff`, **sin fondo**, arriba a la izquierda. Para leerse sobre cualquier
  escena lleva sombra de texto negra además del brillo azul del original.
- **La línea de lugar** («hora · lugar · sala») es el `.cab-where` que cada escena ya escribe (santuario 1, 3,
  microcosmos, habitáculo y puente del módulo, Starship y estación). `cornerHud(whereEl)` la mete en `.hud-corner`
  (mismo padre: lo que oculta la interfaz de la escena la oculta) y añade debajo las necesidades. El texto de
  `.cab-where` no cambia (los recorridos lo leen).
- **Las necesidades** de la jugadora: Saciedad (hambre), Compañía (1 − soledad) y Fuerza física, en %; en naranja y con
  dos palabras («tiene hambre», «se siente sola», «débil») cuando bajan del umbral. Pura y con pruebas:
  `modules/crew/application/needs-readout.ts`. Se redibuja solo al cambiar un 5 %.
- **De quién**: `CornerHud.crew = () => …`, una vez por juego: santuario 1 y microcosmos, `domenica`; santuario 3, su
  propia `domenica` (nueva: cada día de a bordo baja como en el 1; los servicios del campus dan su recompensa y cada
  puesto de la iniciación, fuerza); santuario 6, `habitat.crew`. En vuelo (6) van como filas del HUD de vuelo (`ui/hud.ts`,
  `needsRowsHtml`), que es el original.
- **Por qué habían desaparecido**: estaban en el HUD del interior antiguo (`src/interior.ts`, `renderHud`: retrato de
  Doménica y barras de Saciedad, Forma, Calma y Compañía, desde el 2026-11-11/13). El reinicio a lo real
  (`REAL_ONLY`, 2026-11-16) cambió ese interior por la Starship, que no las mostraba; el santuario 1 nació después con
  `domenica` (sus recompensas) pero sin enseñarlas. El dominio (`crew/domain/crew-member.ts`) nunca se quitó.
- Ocultas con el reto, Tareas, Áreas, Misiones y ajustes. Se guardan con la partida en 1, 3 y 6 ([partidas.md](partidas.md)).

## 2. La guía de misiones (`ui/mission-guide.ts`, `ui/mission-guide.css`, `adapters/three/guide-beacon.ts`)

Lo del microcosmos de Platón, sacado a piezas compartidas (dominio puro con pruebas: `modules/missions/domain/guia.ts`):

| Pieza | Qué |
| --- | --- |
| `GuideWindow` | La ventana de Misiones: plano de colores (cada santuario pone su dibujo SVG y su color de fondo), los pasos numerados en su sitio (el actual late), el punto azul de ella, y la lista en dibujos con «Ir» (o el candado y por qué). Botones extra debajo (el portal del microcosmos) |
| `GuideArrow` | La flecha de arriba con el dibujo del paso y la distancia (m o km), girada según la cámara (`guideArrow`) |
| `GuideBeacon` | El haz de luz con la gema que gira sobre el sitio del paso actual |

El mando compartido (`ui/action-pad.ts`): un botón de mantener (A «Subir» y X «Bajar» al volar, el zoom de la cruceta)
toma el estilo activo naranja mientras se mantiene, como un interruptor encendido (Berón, ronda 5). «−» abre el **Mapa**
(antes «Áreas»: [areas.md](areas.md)); con Correr o en vuelo, L y R son las marchas ([gravedad-s3.md](gravedad-s3.md)).
Dónde va cada botón: [ux-acciones.md](ux-acciones.md) («Los botones orbitan los joysticks»; D12: todas las filas con el
hueco de la de arriba, `ui/pad-layout.ts`). Entre los joysticks, el conmutador **«Hechizos» / «Mover»** (tecla H; T55,
D50): en el modo hechizos se ocultan los joysticks y sus botones y el área del mando se llena de hechizos (22 de pie, 32
tumbado), con los catálogos encima como menú árbol (T66, D69: Estado, Mundo, Cuerpo, Elementos, sin «Todos»; [menu-arbol.md](menu-arbol.md)), las opciones de un hechizo en los mismos casilleros y los de
estado encendidos mientras duran (`ui/spell-pad.ts`; [ux-acciones.md](ux-acciones.md) «El modo hechizos»). La esquina y
la flecha de arriba no cambian: los hechizos solo ocupan la parte de abajo.

**La energía mágica** (T56, D54: «no la veo y tampoco sé cómo se recarga»): en el modo hechizos, una **barra** sobre los
filtros («Energía mágica 55 % · llena en 17 s · ×1,6: comer la acelera»; naranja por debajo del 30 % o si el hechizo
del selector abierto cuesta más de lo que queda); en «mover», el **anillo** del conmutador (5 px, violeta, vivo dos
veces por segundo). **T66 (D71)**: la barra se fue a la esquina: la línea **«Magia 62 % · llena en 23 s · ×1,6: comer la
acelera»** bajo Fuerza física (naranja por debajo del 30 %), donde hay grimorio. **D70**: bajo ella, los **mensajes**
(el aviso de cada escena, `.cab-toast`/`.toast`, y los de misión, `.ml-toast`) como letras sin fondo; la flecha de la
misión baja si la esquina crece (`--hud-corner-bottom`). Fuera de la esquina (cabinas, EVA) los avisos tampoco tienen
fondo. **D84 (T74, T71)**: los avisos propios de cada escena de los santuarios (lo que dice el maestro cercano del 2 y el
3, la etapa de la pupa, el paso de un reto en curso) llevan `.hud-aviso` y la esquina los adopta como líneas sin fondo;
si aún no hay esquina, también son letras sin fondo arriba a la izquierda. Nunca una tarjeta: lo vigila
`tools/mensajes-esquina.test.mjs` (todo `role="status"` de las escenas del 1, 2 y 3 es `.cab-toast` o `.hud-aviso`, y
ninguna regla de CSS les pone fondo, borde ni sombra). Los eventos únicos son cinemáticas: [cinematicas.md](cinematicas.md). El sistema y el aviso cuando falta:
[grimorio.md](grimorio.md) §La energía mágica.

![Junto al pulpo en la nave de agua (santuario 2, iPhone 13): lo que dice, una línea más de la esquina, sin fondo](../screenshots/s2t71-maestro-esquina.png)
![Junto a la mosca de la fruta en el campus sobre las nubes (santuario 3): igual](../screenshots/s3t71-maestro-esquina.png)

Tareas = la jornada; Misiones = la historia (Berón). Dónde se usa:

| Dónde | Misiones | Flecha y haz a |
| --- | --- | --- |
| Microcosmos (Academia) | Los 8 pasos de la historia; botón «Volver al santuario por el portal» | El sitio del paso |
| Santuario 3 | La iniciación (13 puestos en su orden y el lanzamiento), botón «Misiones» del menú y «＋» del mando (Tareas no está en el mando: sigue en el menú árbol, para que con el mando no quede fuera de alcance). El campus está dentro de la montaña (otra parte del mundo): en el plano se dibuja donde está la montaña y, desde el otro lado de la pared, la flecha lleva a la compuerta más cercana | El primer puesto sin superar |
| Santuario 1 | Las misiones de la jornada (las mismas de [misiones-y-jornada.md](misiones-y-jornada.md) §3: bloqueo por hora y día): plano con el mar, los casquetes, la tierra y la base de cada árbol; numeradas en el plano las de su reparto de hoy | La misión del bloque (o la que va a hacer tras «Ir»), salvo en su piso |
| Santuario 6 | Sin cambio: las misiones de Nevaeh son en el espacio (registro de misiones y mapa de navegación) | — |

Pendiente para Berón: en el santuario 1 la ventana se llama Misiones pero son de la jornada; cuando haya historia del 1,
irá aquí y la jornada pasará a Tareas.
