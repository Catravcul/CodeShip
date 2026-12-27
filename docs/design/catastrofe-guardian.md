# El guardián catástrofe natural

> Berón, 2026-12-27: «debes crear al guardian catastrofe-natural, tiene el hechizo de cambio de forma con lo cual puede
> adoptar la forma de catastrofe natural y también puede cambiar a su forma gigante, en forma gigante puede causar mas daño
> directo, pero en modo catastrofe cubre mas area de daño aunque baje menos energía, los gigantes y dragones deberían tener
> ataque por área de impacto antes que ataque directo».

Es el segundo guardián de la ley de los santuarios ([../canon/decisiones.md](../canon/decisiones.md)): el dragón y «el que hace
de catástrofe natural para cubrir los límites del mapa», los dos de nivel 4. Su forma gigante es el **gigante elemental** que
[macrocosmos.md](macrocosmos.md) §4 dejaba para más adelante, «formado de su estructura y de su tema».

## Quién es en cada santuario

El de la guerra es el mismo que cierra los límites de su escena (`protecciones.ts`).

| Santuario | Nombre | Forma de catástrofe | Forma gigante (*propuesta nuestra*) |
|---|---|---|---|
| La Sabana | La tormenta de polvo | columna de polvo que gira, con piedras y rayos dentro | granito y laterita de los kopjes, hierba seca en las grietas y una acacia en el hombro |
| El Polo del dragón | La ventisca | columna de nieve y hielo | hielo de glaciar nevado, seracs en la espalda y barba de carámbanos |

- Los rayos dentro del polvo son reales: los granos se cargan al rozarse ([Dust storm](https://en.wikipedia.org/wiki/Dust_storm)).
- Dentro de la tormenta se ven sus dos ojos: es alguien, no el tiempo.

## Las dos formas (los números son nuestros: `data/catastrofe.ts`)

| | Gigante | Catástrofe |
|---|---|---|
| Fuerza de cada golpe, en veces la de su nivel | ×1,6 | ×0,45 a cada uno |
| Área | 7 m alrededor de a quien golpea (los de al lado, el 60 %: `COMBATE.salpica`) | 20 m alrededor de sí misma, a todos por igual |
| Paso | ×0,9, por los caminos | ×1,2, por encima de montes y bosques |

- **El cambio de forma** es su hechizo: tarda 1,6 s, en los que ni anda ni golpea, y se recarga en 10 s. No cuesta energía.
- **Cuál conviene** (`formaMejor`): contra uno, o contra un grupo apiñado, el gigante; contra muchos repartidos (4 o más por
  cada uno que caería bajo su puño), la tormenta. Así decide el rival de la máquina, solo con quien ve y a quien el gigante
  llegaría a pie, y además viaja en tormenta. La persona lo decide con su botón.
- Su golpe pasa por la base común de daño por nivel ([macrocosmos.md](macrocosmos.md) §4.1): `golpe` y `estalla` de `partida.ts`.
- Nace gigante, del **Comandante del Agua colosal**, como el dragón. Puede haber uno de cada (tope del nivel 4: 2).
- Si vuelve a gigante encima de un monte o un bosque, baja al sitio pisable más cercano.

## Dónde está

| Qué | Dónde |
|---|---|
| Números de las formas | `src/modules/macrocosmos/data/catastrofe.ts` |
| El cambio, puro y con pruebas | `src/modules/macrocosmos/domain/catastrofe.ts` |
| Quién es en cada santuario | `catastrofe` en `data/santuarios-guerra.ts` |
| El dibujo de las dos formas | `src/adapters/three/catastrofe-guerra.ts` |
| En el catálogo, con sus dos formas como modos | `src/guardianes-catalogo.ts` (`?guardianes=catastrofe-sabana`) |
| Los gigantes | `tools/blender/gigantes_catastrofe.py` → `public/modelos/guerra/gigante-*.glb.gz` |

Un santuario nuevo en las guerras lleva el suyo: una entrada `catastrofe`, su gigante en el programa de Blender y sus colores
en `ASPECTO`.

## Lo que queda

- Verlo también en los santuarios a pie: hoy la catástrofe de los límites sigue siendo solo tiempo, sin nadie dentro.
- Que nazca del lago del colosal por etapas, cuando esté su modelo.
