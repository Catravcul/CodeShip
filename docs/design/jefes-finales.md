# Jefes finales (nivel 5)

Regla de Berón (2026-12-26, [canon/decisiones.md](../canon/decisiones.md)): cada santuario tiene **dos, un hombre y una mujer**.
En paz están en su **forma humana**; la **liberada**, más poderosa, solo sale cuando es necesario.

| Santuario | Hombre | Mujer |
|---|---|---|
| Polo del dragón | el Wendigo (1,92 m; liberado, 3,50 m en su lámina) | la Wendigo (1,80 m; liberada, 2,75 m, 3,20 m con las astas: estimadas, su lámina no da cifra legible) |
| Sabana | «Sabana, el jefe final» (1,92 m; 3,20 m) | «Sabana, la jefa final» (1,92 m; 3,20 m) |

Los nombres de la Sabana son provisionales: sus láminas solo dicen «Sabana».

## Cómo está hecho

- **Datos:** `src/modules/jefes/data/jefes.ts` (`JEFES`); uno nuevo es una entrada, y la ley de los santuarios la lee.
- **Cambio de forma** (`jefes/domain/forma.ts`, `adapters/three/jefe-final.ts` `JefeFinalVista`): 2,4 s; una luz sube de los pies y
  quema una forma mientras aparece la otra, que crece. Vuelve a la humana tras 8 s de calma. La luz de sus espíritus los ilumina
  un poco: a contraluz se les ve la cara.
- **Espíritus** (`jefes/domain/espiritus.ts`, `adapters/three/espiritus.ts`, modelos de `tools/blender/espiritus.py`): elefante, jirafa,
  león, rinoceronte, guepardo y chacal, los mismos para los dos de la Sabana. Nunca pasan por delante de la cara.
- **En la escena** (`src/jefes-escena.ts`, hoy en la Sabana): se cargan a 120 m; sus espíritus se dibujan a 45 m, y la forma liberada se pide a 70 m
  (o al hacer falta) para que esté lista. Peso en el móvil: los seis espíritus, 67.000 triángulos (antes 196.000).

## Cuándo es «necesario» (*elección nuestra*)

1. Un animal amenaza a Doménica a menos de 90 m de uno de ellos: se libera y, mientras el animal siga cerca, la
   guarda y la dejan. En la Sabana están a unos 120 m del hogar de los leones, fuera de su alcance, para que pase de verdad.
2. Ella se lo pide con el botón naranja («Liberar», 20 s; «Calmar» lo termina antes).

## En el Polo

- **La Wendigo** está de pie en el centro de la ronda del Wendigo, mirando a donde llega Doménica (`JefesEscena` en `src/polo.ts`).
  Plantada con los pies separados, como en su lámina (`poses`: `firme` en paz, `imponente` liberada).
  Hoy solo se libera si se lo piden con el botón naranja: la fauna del Polo aún no avisa de una amenaza (pendiente).
- **El Wendigo** sigue su ronda (`polo/domain/guardian.ts`): de hombre mientras anda, liberado mientras vuela con el grimorio
  (`formaGuardianPolo`): se libera al despegar y vuelve a hombre en cuanto se posa, sin los 8 s de calma de quien se libera
  ante una amenaza (`calmaS = 0`). A menos de 120 m el cambio lo hace `JefeFinalVista`, con sus espíritus: su forma liberada es la bestia
  de siempre (`adapters/three/wendigo.ts`, no una persona), colgada de la vista bajo un grupo que deshace su propio sitio y giro.
  De lejos, como antes: la bestia al volar, el hombre al andar.
- **Espíritus** (`tools/blender/espiritus.py`): del Wendigo, oso polar, ballena, pingüino, foca y reno (y la morsa, liberado);
  de la Wendigo, lobo, oso polar, reno y cuervo (su lámina dibuja lobo, oso, ciervo y cuervo «entre otros»).
- **Modelos:** el Wendigo, `tools/blender/lamina_wendigo.py` y `wendigo_liberado.py`; la Wendigo, `tools/blender/lamina_wendigo_ella.py`
  (`… salida.glb` y `… salida.glb libre`; ids `wendigomujer` y `wendigomujerlibre`). Detalle en [catalogo-personajes.md](catalogo-personajes.md).

## Los modelos de la Sabana

    python3 tools/blender/lamina_sabana.py <human_base_meshes_bundle.blend> salida.glb             # ella, humana
    python3 tools/blender/lamina_sabana_el.py <bundle> salida.glb                                  # él, humano
    python3 tools/blender/lamina_sabana_libre.py <bundle> salida.glb ella|el                       # liberados
    python3 tools/blender/aligerar_glb.py salida.glb public/modelos/personas/<id>.glb

Ids: `sabanamujer`, `sabanahombre`, `sabanamujerlibre`, `sabanahombrelibre` (también en el catálogo de personas). Las láminas no
están en el repo. Para compararlos con ellas: `node tools/jefes/foto.mjs "modelo=/modelos/personas/<id>.glb&alto=3.2&pose=imponente" foto.png`
(`pose`: la del juego; en paz `serena` y `firme`; liberados, ella `imponente` y él `acechante`: `poses` en `jefes.ts`).

- **Astillas** (`astilla`): dos caras planas con quilla y un hilo de luz en el borde. Lisas o muy levantadas parecían plumas; con la línea quebrada
  (`quiebro`) y pegadas al músculo parecen madera. Las que se levantan son ramas (`rama`), no astillas.
- **Cintura y cinturón** (Berón, 2026-12-27): la de ella era demasiado delgada (`waistIn` .13 → .06); los cinturones van ajustados
  al cuerpo (a medio centímetro de la piel, no a tres) y lo que cuelga de ellos, también.
- **Ella liberada** (Berón, 2026-12-27: «agrégale las placas y una máscara propia»): `placas_ella`, de corteza dorada y de la piedra
  gris de él, con la línea del vientre libre; `mascara_ella` le cubre la cara: larga, de mentón en punta, cejas en ala y sus marcas
  de pintura talladas y encendidas (*el diseño de la máscara es elección nuestra: su lámina la dibuja a cara descubierta*).
- **Cabeza** (`menor`): reducida al 90 % sobre el mismo cuerpo (86 % él liberado); las láminas los dibujan de unas ocho cabezas.
- **Pintura fuera de la cara** (`rayas`): tiras pegadas a la piel; en la textura los bordes salían a cuadros.
- **Pesos** (`solo`): junto a la cadera, la piel más cercana a la muñeca no siempre es del brazo; al abrir los brazos salían púas.
- **Melena** (`melena_raices`): los mechones sueltos salen a lo largo de toda la melena; todos a la misma altura hacían un sombrero.
- **Manos** (`manazas`): crecidas y giradas (`GIRO`) para que enseñen el dorso de frente, como en las láminas.
- **Tallas a facetas** (`astillada`): la máscara, los cuernos y los pies, lisos, parecían de plástico.
- **Grietas** (`Brasas`): cintas con luz propia pegadas a la piel; dan mejor lectura de lejos que la pintura.
