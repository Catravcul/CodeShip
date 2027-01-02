# Lo que pesa el mundo abierto

Berón 2027-01-02: «Cuando voy muy rápido o volando es muy notorio como se generan modelos 3d de las plantas… ¿Qué lo hace
tan pesado? ¿Las sombras?… se pueden colocar como una setting general… dos modelos de mundo abierto, el que no renderiza
interiores y el que sí». Medido ese día donde se llega en cada mundo (Pixel 7 emulado, `renderer` sin GPU), en triángulos.

## Qué pesa

No son las sombras: ningún mundo abierto tiene sombras en tiempo real (`shadowMap`). Las que se ven están **pintadas**: en la
Sabana, las de los árboles y las nubes, en el sombreador del suelo; en las nubes y earth medio, horneadas en el color del terreno.

Era **la gente**. Una persona entera son de 100 000 a 350 000 triángulos, casi todos de su pelo (una melena, 70 000; los rizos
de Gohageneis, 270 000). Un corro visto desde fuera se dibujaba entero, y en la Sabana, hasta a 400 m.

| Mundo | Antes | Ahora | De ellos, la gente: antes → ahora |
|---|---|---|---|
| Sabana | 1,81 M | 0,78 M | 1 070 000 → 35 000 |
| Selva | 1,92 M | 0,89 M | 1 630 000 → 597 000 |
| Oasis | 2,10 M | 1,62 M | 977 000 → 455 000 |
| Nubes | 1,29 M | 1,08 M | 557 000 → 319 000 |
| Terreno Polar | 2,73 M | 2,41 M (2,08 sin interiores) | 916 000 → 597 000 |
| Polo del dragón | 1,86 M | 1,86 M (1,58 sin interiores) | no hay gente cerca de donde se llega |

## Los ajustes

En el engranaje de la portada y en «Ajustes» del mando. Se guardan en el navegador.

- **Detalle del mundo** (`detalleMundo`; `settings/domain/detalle.ts`): Ligero, Normal o Alto. Cuántas personas se dibujan
  enteras (3, 6 o 12), desde cuántos metros llevan el pelo aligerado (3, 5 o 9) y por cuánto se multiplican las distancias de las
  plantas (0,65, 1 o 1,6). Se aplica al volver a cargar.
- **Sombras** (`sombras`): todas las pintadas. Alivia sobre todo la Sabana; en los demás quita su aspecto y no su peso.
  Se aplica al volver a cargar.
- **Interiores unidos** (`interioresUnidos`, existía para la Sabana desde el 27-12; también en su Mapa): al momento. En «No», la
  Sabana los hace escenas aparte; el polo del dragón y el Terreno Polar dibujan solo los muebles del edificio en el que se
  está (`interiorALaVista`: su caja, y 12 m más al salir). En las nubes y earth medio el interior es siempre otra
  escena, y el oasis y la selva no tienen: allí no cambia nada.

## La gente (`adapters/three/persona-ligera.ts`)

- Los `enteras` más cercanos (`enteros`), enteros; a unos metros de la cámara, con el pelo en menos triángulos (`menosTriangulos`, celdas
  de 1 cm, las mismas esquinas y huesos). Los demás, en una sola malla de 2 000 a 7 000 triángulos en su postura
  (celdas de 4 cm; la ropa manda sobre la piel que tapa). Corriendo, en cuatro zancadas.
- Cada malla se hace una vez, de una en una, cada 120 ms, primero la de quien está más cerca. Hasta tenerla, se ven enteros como
  mucho otros tantos como `enteras`, a menos de 60 m; los demás aparecen al tenerla. Al cambiar de ropa se ve la de antes hasta entonces.
- Solo se aligera el pelo: la ropa la recorta `vestirModelo` y no puede cambiar de geometría a la vez.

## Las plantas

Ya no cambian de golpe: cada una pasa de una malla a otra con una trama de puntos que se va llenando (`fundido.ts`), planta a
planta y no por zonas, y las pequeñas encogen hasta desaparecer. Distancias en Normal:

| Mundo | De detalle a ligera | Lo bajo deja de verse | Hierba |
|---|---|---|---|
| Nubes y earth medio | 160 m (antes, toda la zona de 250 m de golpe, a 130) | 450 m, encogiendo | se aclara hacia su borde |
| Oasis | 75 m (antes 55) | 150 veces su talla | |
| Sabana, en móvil | 380 m (antes 300), de punto a árbol de su tamaño; antes crecían del suelo | | como estaba |

Una clase de planta nueva usa `conFundido` en sus dos materiales y se pone en las dos listas dentro de la banda.
