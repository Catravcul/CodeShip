# El poder de los guardianes

> Berón, 2026-12-30: «Para los guardianes sus tamaños no hace falta que concuerden pero sí su resultado final debe demostrar su
> poder, por ejemplo emisiones de energía, que podrían ir desde ser simples auras y rayos o cosas así, a fantasmas sin liberar
> como las formas humanas de los wendigos, pero sus fantasmas no irían de animales sino del ambiente, podrían ser nubes o ríos o
> arcoíris o montañas o árboles o lagunas o piedras o tornados y otros elementos que puedan describir a su zona».

> Berón, 2026-12-30, después: «esto es en relación del cuerpo del guardián, si es colosal su energía no se muestra porque tiene
> el cuerpo que la oculta en su interior, pero para casos en que por alguna razón el guardián deba adoptar una forma más pequeña
> la energía comenzaría a volverse visible, todos los guardianes tienen el mismo tamaño, pero dependiendo de dónde se encuentren
> pueden reducir su tamaño a conveniencia con el efecto energético».

## Una talla para todos, y su energía

- **Todos miden lo mismo: el tamaño colosal**, ~3,6 km de la cabeza a la cola (`COLOSAL`). Así su cuerpo esconde su energía: no se ve nada.
- **Cada uno se encoge donde le conviene**, y cuanto más pequeño, más se ve: primero el aura, luego los rayos u ondas y al final los
  fantasmas. Con 16 veces menos (`PLENA`, ~220 m, *elección nuestra*: lo que se encoge el del oasis) se ve entera.

| Dónde | Su tamaño | Su energía |
|---|---|---|
| Sabana, polo, nave, fondo, reino, isla y sobre la Amazonía | colosal | escondida |
| La caverna del oasis (1,25 km) | encogido a 220 m para volar dentro | entera |
| Las guerras | encogido entre los edificios | entera |
| Catálogos | «Encogido» (en el del oasis, «Colosal») cambia de talla a la vista | aparece o se esconde |

- **Una catástrofe es colosal de tormenta y encogida de gigante**: la misma regla.

## Qué enseña cada uno

Todos llevan un **aura** que sigue la línea de su cuerpo, hebras de luz y chispas. Además, unos sueltan **rayos** y otros **ondas**
que recorren el cuerpo. Y alrededor, los **fantasmas de su zona**, a medio manifestar como los animales de un Wendigo en su forma
humana. Qué lleva cada uno es *elección nuestra* sobre la lista de Berón.

| Guardián | Emite | Fantasmas |
|---|---|---|
| El dragón de la Sabana | rayos | volcán, acacia, kopje, tornado, laguna |
| El dragón de hielo | ondas | montaña, halo de sol, dos icebergs, aurora |
| El kraken (la nave) | rayos y ondas | árbol gigante, remolino, ola, agujero negro |
| El Ichthyotitan (el fondo) | ondas | volcán, corriente, remolino, chimeneas hidrotermales |
| El dragón de las nubes | rayos | arcoíris, dos nubes, montaña |
| El Quetzalcoatlus (la isla) | ondas | volcán, ola, árbol, tornado, laguna |
| El dragón del oasis | ondas | árbol gigante, cristales, cascada, poza, estalactitas |
| La anaconda (sobre la Amazonía) | ondas | árbol, río, nube, arcoíris, laguna |
| Las seis catástrofes, de gigante | según su zona | tres o cuatro de su zona |

- **De tormenta, una catástrofe no lleva fantasmas:** su poder es la tormenta.
- **Descansando** (o al acecho, el kraken) el poder baja a menos de la mitad.
- **De cerca se apaga:** dentro de su aura se tiene que ver el escenario.
- **En las guerras** los fantasmas de los dragones van a la mitad de tamaño y algo más tenues, para que se vea a la gente de debajo. Los
  llevan todos, con el modelo ligero (`poderDeLigero`, por la línea de su cuerpo) y con el completo. El Reino manda el cuerpo del dragón de la Sabana, pero con el poder del suyo.
- **Con calima** el poder se pierde en ella como su cuerpo, y desde debajo del agua no se ve.

## Cómo está hecho

| Qué | Dónde |
|---|---|
| Qué lleva cada uno y sus colores | `src/modules/poderes/data/poderes.ts` (`PODERES`) |
| Los elementos, sus sitios y la línea del cuerpo, puro | `src/modules/poderes/domain/poder.ts` |
| Los 21 fantasmas, modelados en código (nada que descargar) | `src/adapters/three/fantasmas-ambiente.ts` |
| Aura, hebras, rayos, ondas y la luz de los fantasmas | `src/adapters/three/poder-guardian.ts` (`PoderVista`) |
| El tamaño colosal y cuánta energía deja ver cada talla, puro | `src/modules/poderes/domain/talla.ts` |
| Qué huesos sigue en cada cuerpo | `src/adapters/three/poderes-guardianes.ts` |

- `PoderVista` cuelga del **mismo grupo que el cuerpo**, no de él: así las montañas siguen derechas cuando el dragón se ladea. Se
  llama a `acompana` **después** de mover el cuerpo.
- Los sitios (`PUESTOS_FANTASMA`) dejan libre la cabeza, su cara y las insignias que la acompañan, y ninguno va por debajo: puede haber
  suelo. En el oasis van a menos de la mitad (`CABE_OASIS`) para no atravesar la bóveda.
- Son de seis a ocho mallas por guardián y hasta 26.000 triángulos de fantasmas, que se dibujan dos veces (antes, solo su
  profundidad). Lo que se mueve lo mueve la tarjeta gráfica.
- **Dentro del agua de la nave** se dibuja antes que ella (`orden`): el agua escribe su profundidad y lo taparía.

## Añadir uno

Un guardián nuevo es una entrada en `PODERES` con su id del catálogo, su santuario en `PODER_EN_GUERRA` y sus huesos en `poderes-guardianes.ts`. Un elemento nuevo es su
nombre en `ELEMENTOS` y su forma en `FORMAS`. Lo vigila `src/adapters/three/poderes-guardianes.test.ts`: ningún guardián sin poder.
