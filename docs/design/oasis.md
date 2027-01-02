# El oasis subterráneo: el santuario 4 en mundo abierto

> Berón 2026-12-28: «con la ayuda de los colosales agua y fuego crearon un oasis artificial bajo tierra»; «la criatura es el
> dragón del santuario subterráneo; además de crear el RTS, también debes crear su santuario de mundo abierto, recuerda seguir
> las imágenes que te di de cómo es el oasis».

Su versión de guerra está en [macrocosmos.md](macrocosmos.md) §7.9. Se entra por el mapa del mundo: el punto del 4, bajo el
karst dinárico (`escenarios.ts`, id `oasis`; carga `s4-oasis` en `src/escena-suelta.ts`).

## Qué hay

| Parte | Qué es | Código | Etiqueta |
| --- | --- | --- | --- |
| La caverna | 1,25 km de lado a lado, 265 m de alto en el centro; estalactitas, musgo, agua que cae | `modules/oasis/data/oasis.ts`, `domain/caverna.ts`, `adapters/three/oasis-roca.ts` | ficción (la mayor sala conocida, Sarawak, mide unos 600 × 435 m) |
| El lago | 18 m de hondo, tres islas; se nada y se bucea; abajo, corales de cristal, micelio y estalagmitas que brillan | `oasis-agua.ts` | ficción |
| Las terrazas | nueve pozas de travertino, del colosal de fuego al lago, y una bajo la cascada | `oasis-roca.ts`, `oasis-agua.ts` | cómo crece el travertino, real; su sitio, ficción |
| El gran árbol violeta | 104 m sobre su meseta, con cascadas; es la luz de la caverna | `oasis-flora.ts` `granArbol` | ficción de la lámina |
| Setas, sombrillas, flores y lámparas de hilos | de las láminas; los hongos que brillan y los hilos de las larvas de Waitomo existen | `oasis-flora.ts` | la luz, real; los tamaños, ficción |
| Los dos colosales | el de Agua al este y el de Fuego al oeste; estaban antes que el oasis | `COLOSALES`, `oasis-construido.ts` | ficción |
| Siete edificios | agarrados a la pared del este, los mismos modelos de la guerra | `EDIFICIOS` | ficción |

## Su ley (`levels/data/ley-santuarios.ts`)

- **Guardián: el dragón del oasis.** De la lámina de Berón: cuerpo de anguila, branquias de pluma como las del proteo, piel de
  travertino, musgo en el lomo y alas pequeñas de adorno. En 1689 Valvasor contó que la gente tomaba a los proteos por crías de
  los dragones de bajo tierra (real). Nada en el aire entre la copa del árbol y la bóveda (`domain/dragon.ts`). **Mide 220 m, y no
  de 3,5 a 5 como en la lámina**: los demás guardianes miden 3,6 km, y 220 es lo que cabe volando aquí dentro (*decisión nuestra*). Es tan colosal como ellos y se encoge para caber; por eso se le ve la energía ([poder-guardianes.md](poder-guardianes.md)).
  Modelo: `tools/blender/dragon_oasis.py`; escena: `adapters/three/dragon-oasis.ts`.
- **Seis insignias**, junto a su cabeza: proteo, ajolote, murciélago moreno, salangana, perrito de la pradera y conejo
  ([emblemas-y-protectores.md](emblemas-y-protectores.md)).
- **Catástrofe: el terremoto** (`LIMITE_OASIS`). Desde 540 m del centro el suelo tiembla y empuja de vuelta; a unos 595 no se
  pasa. Sacude primero deprisa y poco, y luego a bandazos, como las ondas P y S. Al este la pared está antes (a unos 500 m) y es
  ella la que cierra. Por arriba, la bóveda.
- **Jefes finales** ([jefes-finales.md](jefes-finales.md)): el hombre, de agua, ante el colosal de Agua; la mujer, de fuego, ante
  el de Fuego (`application/sitios.ts` `puestoJefe`). Son mestizos brasileños, la mezcla que pidió Berón. Provisionales.
- **Fauna** (`data/fauna.ts`, `src/oasis-fauna.ts`): los siete animales reales de Vjetrenica y Popovo, al doble de su tamaño:
  proteo, gaovica, gamba, anfípodo, murciélago de herradura, cochinilla y escarabajo. Son pequeños: la ventana Fauna lleva hasta
  ellos y los sigue. Ninguno hace daño.
- **Falta**: sus maestros, uno por especie (pendientes LS31).

## Lo que cuesta dibujarlo

La flora son unas 15.000 plantas. Cada clase tiene una forma con detalle, hasta unos 75 m, y otra ligera para lejos, con un fundido entre las dos ([rendimiento-mundo.md](rendimiento-mundo.md)); las pequeñas
no se dibujan a más de 150 veces su talla (`Mata`, en `oasis-flora.ts`). Desde el mirador son 1,4 millones de triángulos; sin eso
eran 4,7. Una clase nueva da sus dos formas: `g: (lejos) => …`.

## Pruebas

`modules/oasis/**/*.test.ts` (la caverna, el camino del dragón, los sitios), `src/oasis-fauna.test.ts` (nadie sale de su medio),
`protecciones.test.ts` (todo dentro de la calma), `guardias.test.ts` (el dragón no toca el árbol, los colosales ni la bóveda).

## Su gente

Todos los humanos que tenemos (reglas.md §6.6), con `src/gente-escena.ts`: en el mirador, las repisas, el gran árbol, la meseta y la isla del lago. Cada uno cambia de sitio con la jornada (andando dentro de un
corro, en alfombra de uno a otro), sale en el Mapa («Personajes») y siempre hay varios a la vista donde se llega. Los sitios: `modules/oasis/application/gente.ts`.
