# Las nubes en mundo abierto: el santuario de aire nuevo

> Berón 2027-01-01: «En air/clouds me parece que ya tenemos primer diseño para edificios y terreno, revísalo y reemplaza al de
> aire en las guerras, también en el mundo abierto créalo, pero mantén la existencia de los anteriores».

Un escenario más del santuario 3: id `nubes`, carga `s3-nubes` (`src/escena-suelta.ts`). El [reino](nubes.md) y la isla siguen
como estaban. Todo lo de `cast-love/air/clouds` es propuesta; aquí, ficción salvo lo que se diga. Su versión de guerra la hace
otro hilo, con los mismos modelos.

## Qué hay

| Parte | Qué es | Código |
| --- | --- | --- |
| El territorio | 1,9 × 1,5 km de tierra continua que flota, con la roca colgando debajo | `modules/nubes-abierto/domain/terreno.ts`, `adapters/three/nubes-abierto-terreno.ts` |
| Cinco hábitats | H01 bosque de niebla, H02 pradera, H03 humedal y laguna, H04 farallones, H05 meseta en tres escalones | `HABITATS_NUBES`, `mezcla` |
| El agua | cinco ríos que nacen en la meseta, los farallones y el bosque; la laguna, donde se nada y se bucea; los saltos al vacío | `RIOS`, `LAGUNA` |
| Diez islas | una por edificio, B01–B10, donde las pone la «Planta · 10 edificios» de la lámina «Santuario de las nubes» (el Maestro al norte, la Gestión hídrica al sur, en el orden del reloj), con el edificio mirando al territorio | `NODOS`, `nubes-abierto-islas.ts` |
| El cielo | de día y desde dentro («no se muestra corte ni carcasa de nave»), con un mar de nubes 820 m por debajo | `nubes-abierto-cielo.ts` |
| Las plantas | las de la lámina «Santuario de las nubes» (2027-01-01): helechos arbóreos en el bosque con helechos bajos y brotes enrollados, colas de caballo y torres en el agua y la ciénaga, piñas y espigas violetas en la pradera, hojas de loto grandes; el árbol en flor queda en las islas. **Sin especie**: los documentos las dejan pendientes | `domain/plantado.ts`, `nubes-abierto-flora.ts` |

Las medidas son nuestras: los documentos no dan ninguna. Las islas miden 160 × 124 m y los edificios entre 103 y 116 m.

## Los edificios

Los diez tienen lámina y modelo (`tools/blender/rts_nubes.py` → `public/modelos/nubes/`, medidas en
`modules/nubes-modelos/data/medidas.json`, de donde sale el tamaño de cada isla). El **Edificio Maestro** y las **Residencias**
llegaron los últimos, con las láminas que Berón trajo el 2027-01-01.

Berón 2027-01-01, de las Residencias: «reúnen a residentes y turistas por igual, tienen las habitaciones y una plaza para fiestas,
juegos, tiendas, parque, piscina, ferias y demás, por ello no solo incrementan la posibilidad de tener personas sino también la
de recibir turistas».

## El comandante

La lámina «Santuario de las nubes» (Berón 2027-01-01: «veo como un dragón que contiene también elementos de los mini») dibuja al
colosal: un dragón de gas translúcido, con velos largos y las burbujas de luz de sus minis dentro del cuerpo, volando entre y
sobre las islas.

- **El colosal**: el dragón, de 1,4 km, da vueltas sobre el anillo de las diez islas a 14 m/s (`DRAGON_NUBES`,
  `domain/dragon.ts`). Su cuerpo se dobla siguiendo el camino y ondea, más hacia la cola. Tamaño, altura y paso son *nuestros*.
- **Los diez minis de Gas**: bajo cada isla, la manta con burbujas dentro de la lámina de las Residencias, con el lomo 24 m por
  debajo de su suelo (`MANTA_BAJO`). Las láminas no coinciden (C14 en [contradicciones.md](../canon/contradicciones.md)).
- **Los minis de Agua**: uno en el lago de cada isla.

Todos son de gas o de agua: se pueden atravesar. Nada sostiene a la vista el territorio central: los documentos no lo dicen.

## Caminarlo

- Entre isla e isla se va volando. A pie, el borde no deja caer; quien se queda sin nada debajo, vuela; y no se aterriza donde no
  hay suelo.
- El territorio se pisa sobre los mismos triángulos que se dibujan (`Malla`).
- Los edificios se pisan tal como son: `domain/solidos.ts` guarda su modelo en columnas de 1 m y de ahí salen pisos, paredes y
  techos. Las hojas y las flores se atraviesan (`esHoja`). Se calcula al acercarse a cada isla (unos 0,3 s en la prueba).
- El borde: la tormenta eléctrica, la misma catástrofe que cierra el reino (`LIMITE_NUBES`): calma hasta 1 650 m y 1 100 de alto.

## Rendimiento

Algo más de un millón de triángulos en toda la escena al llegar y cerca de 1,4 en medio del bosque. Los árboles tienen una forma
ligera a partir de 130 m de su zona; lo bajo, a partir de 80, y desde 450 no se dibuja. Las islas, a partir de 420 m, se ven en una versión que se hace al cargarlas (`domain/ligero.ts`), con menos de la mitad
de triángulos. Los modelos llegan uno tras otro, 12 MB en total, y la escena se abre sin esperarlos.

## Diferencias entre la lámina y los documentos

La meseta (H05): la lámina la pone al norte; el dossier, al sur y al este. Se siguió la lámina.

## Falta

Ver [pendientes.md](../pendientes.md) «NU»: las especies y su fauna, el guardián, las
insignias y los jefes finales del reino en este escenario, los interiores, y las alfombras entre islas.

## Pruebas

`modules/nubes-abierto/**/*.test.ts` (el terreno, las diez islas fuera de él y sin tocarse, lo que se pisa, lo plantado, la versión
ligera), `protecciones.test.ts`, `barreras-escenarios.test.ts` y `tormentas-de-borde.test.ts`.
