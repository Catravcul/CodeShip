# Los mandos del cuerpo (SIC) en el yoga del Terreno Polar

Berón, 2026-12-30: la carpeta de hielo «contiene información para crear juegos/simulaciones que incluyen nuevos
mandos». Son las páginas de mandos del cuerpo de la sala de Yoga del Centro de Entrenamiento Polar. Aquí están montadas
tal como las describen sus documentos, solo en el [Terreno Polar](terreno-polar.md); el polo del dragón y el resto del
juego no cambian.

## De dónde sale cada cosa

| Qué | Fuente (cast-love/earth/ice, `Centro-Entrenamiento-Polar/plantillas/yoga-SIC/`) | Etiqueta |
| --- | --- | --- |
| Los 84 canales del cuerpo y sus ejes | `plantilla-rig-corporal-SIC.json` (esquema `SIC-YOG-RIG-01`, «0.1-propuesta») | en desarrollo |
| Las páginas: 11 de 8 mandos en horizontal, 14 de 6 en vertical | `control-pages-SIC.json` y la hoja `YOG-SIC-CONTROLES-01.png` | en desarrollo |
| El contrato de los mandos | los dos JSON (`contract`, `control_contract`) | en desarrollo |
| El ejercicio de ejemplo (Tadasana, nueve fases A–I) | `YOG-TAD-EXAMPLE-01.json` | en desarrollo, sin revisar por instructor |
| Los siete ejercicios de pie de Mysore (2026-12-30): Surya Namaskara B (17 fases), Padangusthasana (6), Padahastasana (7), Utthita Trikonasana (6), Parivritta Trikonasana (6), Utthita Parsvakonasana (6), Parivritta Parsvakonasana (6) | `YOG-MYS-SAL-B-01`, `-PAD-01`, `-PADH-01`, `-TRI-01`, `-PAR-TRI-01`, `-PARSV-01`, `-PARSV-REV-01` (`.json`), y sus fichas 27 a 33 (los nombres de las fases, qué se articula y su contacto, en español) | en desarrollo: «targets pending teacher review»; siguen la rama publicada de Ashtanga Yoga Denver (real, [ayd.yoga](https://ayd.yoga/primary-series/)), que la carpeta toma como una rama y no como norma de Mysore |
| El cuerpo que se mueve (maniquí) y cuánto gira cada articulación | nuestro, para poder ver los mandos | ficción (no es anatomía medida) |

Los JSON se copian tal cual a los archivos del proyecto (`terreno-polar/yoga-SIC/`, y las fichas a su `fichas/`) y de
ahí salen los datos del juego: `python3 tools/polar/sic_datos.py <carpeta>` escribe
`src/modules/sic/data/sic-datos.ts` (no se edita a mano). Entra todo `YOG-*.json` que tenga fases, en el orden de la
práctica (`ORDEN` en el script); uno nuevo de la carpeta entra con solo volver a correrlo, detrás de los demás. Las
plantillas de escuela sin fases (Hatha, Kundalini, Shambhavi, Surya Kriya y la de Mysore) no entran: son esqueletos
vacíos a la espera de fuente e instructor.

## El contrato (del documento, sin cambios)

- Un canal por mando: no hay macro de postura ni botón que coloque el cuerpo.
- Nada se encaja solo: no hay imán hacia la postura.
- Al soltar un mando, el canal se queda donde llegó.
- Cambiar de página conserva lo movido y los contactos.
- La cámara gira aparte del cuerpo (arrastrando fuera de los mandos).
- La respiración va sola; si ella mueve un canal de respiración pasa a manual, y al restablecer vuelve a ir sola.
- El ciclo de aprendizaje de la carpeta: tarea → inspección → preparación → acción → señal → interpretación →
  restablecimiento. Se ve en la cabecera (por ejemplo «4/7 acción»).

## Cómo se juega

En la sala «Fuerza · Yoga» del Centro de Entrenamiento Polar aparece la acción **Yoga**. Abre la pantalla de mandos:
arriba la página («H03 / 11 · Brazo proximal») y la fase del ejercicio; a los lados los mandos de la página (los
izquierdos del documento a la izquierda, los derechos a la derecha); abajo, pasar página, el camino de páginas, pasar
fase, Revisar, Restablecer y Salir. Mientras está abierta solo se ven los mandos y la escena (regla 4.3).

- **Arrastrar un mando** mueve su canal mientras se sostiene: arriba y abajo un grado, a los lados otro. Un toque sin
  arrastrar pasa a los otros grados del canal cuando tiene más de dos.
- **Las marcas** no dependen solo del color (regla 5.6): el lado izquierdo lleva aro sencillo, el derecho aro doble, el
  eje del cuerpo aro de rayas; un punto ● señala los canales que pide la fase.
- **La cámara** mira a las articulaciones de la página, se pone del lado de la mano o el pie que toca, se acerca a la
  articulación que se mueve en las páginas de dedos y no se queda detrás de una pared.
- **Girar el móvil** la deja con las mismas articulaciones: pasa a la página de la otra pantalla que las tiene, y lo
  movido se conserva. Cambiar de plano un mando no suelta los otros que se sostienen.
- En tercera persona su figura se esconde mientras están abiertos: el cuerpo es el de los mandos. Si en la sala hay
  alguien con quien hablar (un maestro, un guardián), el botón es el suyo; el de Yoga aparece cuando no hay nadie cerca.
- **Ejercicio** abre la lista (el de ejemplo y los siete de pie de Mysore, en el orden de la práctica); elegir uno
  empieza por su primera fase y **no mueve el cuerpo**: sigue como ella lo dejó, porque el contrato prohíbe encajar
  posturas y porque los de pie se enlazan sin volver al principio (Padangusthasana entrega a Padahastasana, los
  Trikonasana y los Parsvakonasana heredan la base amplia). El elegido se conserva al salir y volver a entrar. Al pasar
  de fase se dice su contacto o evento como lo escribe su ficha.
- **Revisar** dice cuántos canales de la fase se han movido. Ningún ejercicio trae objetivos todavía (todos «pendiente
  o no evaluable; no equivale a encajado»), así que el juego **no evalúa ni da nada por encajado**: lo dice tal cual y
  espera los objetivos de un instructor.

## Lo que es nuestro (el documento no lo fija)

- Qué eje va a qué sentido del mando (el primero del plano, vertical; el segundo, horizontal) y el toque para cambiar de
  plano.
- Los ejes opuestos de un mismo giro se juntan en uno con dos sentidos (flexión ↔ extensión, pronación ↔ supinación,
  dorsiflexión ↔ flexión plantar).
- La velocidad: de un extremo al centro en 1,25 s sosteniendo el mando a fondo.
- Los giros del maniquí: de presentación, no medidos. Los canales opcionales o virtuales (lengua, laringe, labios,
  expansión del tórax) tienen su mando pero casi no se ven en el cuerpo.
- A qué paso del ciclo lleva cada gesto: mirar (girar la cámara) → inspección; cambiar de plano o de página →
  preparación; mover → acción; soltar → señal; Revisar → interpretación; Restablecer → restablecimiento.

## Lo que el documento deja pendiente y aquí no se resuelve

Lo dice él mismo (`estado: propuesta pendiente de pruebas de alcance`): el alcance del pulgar y el modo de una mano, el
cambio de página con dedos apoyados (aquí, cambiar de página suelta los mandos), los rangos de cada articulación, el rig
final y los objetivos de cada fase escritos por un instructor.

## La regla 4.1 y la decisión de Berón

[reglas.md](reglas.md) §4.1 dice que «todo se hace con retos de código», y nombra el yoga. La propuesta SIC hace el
yoga moviendo el cuerpo a mano, canal a canal, sin código. Berón, 2026-12-30 ([D-C11](../canon/decisiones.md)): «Lo
probaremos en las salas de yoga por ahora, luego veremos de llevarlo a otras áreas». Así que los mandos del cuerpo son
una excepción para las salas de yoga; lo demás sigue con sus retos de código.

## Dónde está

- Datos: `src/modules/sic/data/sic-datos.ts` (generado). Reglas: `src/modules/sic/domain/sesion.ts` con sus pruebas.
- Cuerpo: `src/adapters/three/sic-cuerpo.ts`. Pantalla: `src/ui/sic-mandos.ts` y `.css`. Unión: `src/sic-yoga.ts`,
  abierto desde `src/polo.ts` (solo con `edificios: "polares"`).

## Lo que falta

- Las otras rebanadas del ciclo de aprendizaje que nombra la carpeta: jaula de fuerza, cinta, anillas y remo.
- Que el cuerpo sea ella y no un maniquí, sobre su esterilla, con contactos (pies, manos) que se vean.
- Objetivos de instructor por fase, y con ellos la evaluación.
- Acercar y alejar la cámara con dos dedos.

![Los mandos del cuerpo en la sala de Yoga, página del brazo](../screenshots/terreno-polar-yoga-sic.jpg)
