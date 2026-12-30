# El vuelo por impulsos

> Berón, 2026-12-30: «desde ahora el vuelo no será nadando, la forma en que se vuela es controlando las partículas al rededor y la
> energía, de modo que pueden crear impulsos en cualquier dirección al rededor suyo, e incluso apartar partículas que estén delante,
> de ese modo disminuyen fricción y se mueven por el aire sin necesidad de moverse».

Es ficción, y vale para todo el que vuela con su poder. Quien tiene alas las sigue batiendo, y **dentro del agua se nada**, también
con «Volar» encendido.

## Cómo se ve

- **El cuerpo va quieto**: ni brazadas ni patadas, solo la respiración. Parado, subiendo o bajando va derecho; en marcha se inclina
  hacia donde va (22° en las marchas x1 y x3, 54° en x6 y x9), y también se ladea o se echa atrás. Nunca va tumbado.
- **No hace falta girarse**: en tercera persona sigue mirando a donde mira la cámara, y un impulso la lleva de lado o hacia atrás.
- **El aire se aparta**: las partículas de delante se abren, rodean el cuerpo y se cierran detrás. También se ve en primera persona.
- **Cada impulso es un anillo de energía** que se abre al otro lado de donde empuja: detrás al arrancar, delante al frenar, a un lado
  al girar y debajo para sostenerse quieta. Cuanto más cambia la velocidad, más fuerte.

Los mandos, las marchas y las velocidades son los de antes ([grimorio.md](grimorio.md) «Volar»).

## Quién

| Quién | Ahora |
|---|---|
| Doménica, en todos los escenarios y en los viajes del Mapa | impulsos |
| El Wendigo del Polo en su ronda, de hombre | impulsos |
| Las personas de la clase de elementales; las entrenadoras del 3 de lejos | impulsos (las entrenadoras, de cerca, vuelan con sus alas y su aire no se dibuja) |
| Las formas sin alas del «Cambio de forma» | quietas en el aire; en el agua nadan |
| Las formas con alas (abeja, libélula, dragón…) | baten las suyas, sin anillos |
| En una alfombra que la lleva | de pie, sin impulsos |
| En la nave de agua del 2 | en las burbujas de aire se vuela; en el agua, también las entrenadoras, se nada |
| Las insignias sin alas que acompañan a un guardián en el aire | quietas, solo respiran |
| La anaconda sobre la Amazonía y el dragón del oasis | el cuerpo sigue su camino sin ondular |
| En las guerras, los guardianes que vuelan | anillos de aire detrás o debajo; solo los dragones de la Sabana y de hielo baten alas |

La energía que enseña un guardián según su tamaño es otra cosa: [poder-guardianes.md](poder-guardianes.md).

## Cómo está hecho

| Qué | Dónde |
|---|---|
| Cuándo hay un impulso, hacia dónde y la postura, puro | `src/modules/magia/domain/impulso.ts` |
| El aire y los anillos (cinco mallas como mucho por persona) | `src/adapters/three/impulso-vuelo.ts` (`ImpulsoVuelo`) |
| La postura en el cuerpo; nadar en lo hondo | `CubeFigure.fly` y `CubeFigure.bucea` (`interior/figure.ts`) |
| Verlo de lado y a su ritmo | `tools/vuelo/ver.mjs` |

`ImpulsoVuelo` cuelga del **mismo grupo que el cuerpo**, no de él, y se llama a `update` **después** de moverlo: saca la velocidad de
dónde ha estado. Sin sitio (`undefined`), lo que quedaba se apaga solo.
