# El guardián catástrofe natural

> Berón, 2026-12-27: «debes crear al guardian catastrofe-natural, tiene el hechizo de cambio de forma con lo cual puede
> adoptar la forma de catastrofe natural y también puede cambiar a su forma gigante, en forma gigante puede causar mas daño
> directo, pero en modo catastrofe cubre mas area de daño aunque baje menos energía, los gigantes y dragones deberían tener
> ataque por área de impacto antes que ataque directo».

Es el segundo guardián de la ley de los santuarios ([../canon/decisiones.md](../canon/decisiones.md)): el dragón y «el que hace
de catástrofe natural para cubrir los límites del mapa», los dos de nivel 4. Su forma gigante es el **gigante elemental** que
[macrocosmos.md](macrocosmos.md) §4 dejaba para más adelante, «formado de su estructura y de su tema».

## Quién es en cada santuario

El de la guerra es el mismo que cierra los límites de su escena (`protecciones.ts`). La lista es `CATASTROFES`
(`data/catastrofe.ts`); están también los de los santuarios que aún no entran en las guerras.

| Santuario | Nombre | Forma de catástrofe | Forma gigante |
|---|---|---|---|
| La Sabana | La tormenta de polvo | columna de polvo que gira, con piedras y chispas dentro | granito y laterita de los kopjes, hierba seca y una acacia en el hombro (*nuestra*) |
| El Polo del dragón | La ventisca | muro de nieve que el viento lleva a ras de suelo; dentro casi no se ve | hielo de glaciar nevado, seracs en la espalda y barba de carámbanos (*nuestra*) |
| El reino de las nubes | La tormenta eléctrica | nube que gira bajo un yunque ancho, con lluvia y rayos al suelo | nube de tormenta con el rayo por dentro (*nuestra*) |
| El fondo del mar | Las corrientes que chocan | seis corrientes, claras y turbias, que llegan de todos lados y estallan hacia arriba donde se encuentran | un **tritón** (Berón), con tridente, caracola y corona de coral |
| El oasis subterráneo | El terremoto | el suelo se abre en grietas que brillan, salta en ondas de losas y caen estalactitas del techo | roca de cueva con vetas de oro, una geoda abierta en el pecho y estalagmitas en la espalda (*nuestra*) |
| La Amazonía | La niebla que da vueltas | niebla de capas que giran al revés unas de otras, con espejismos (un árbol, una choza, una piedra) que cambian de sitio | un **titiritero de hojas** (Berón), con sus muñecos colgados de lianas |

Berón, 2026-12-27: «la ventizca actual […] parece mas un tornado que sería mas bien el guardián de aire no?», «quizás lo que
realmente representaría al de aire sería electricidad?», «corrientes de agua muy potentes que convergen y chocan […] un
tritón», «una niebla que hace que los que entran en ella caminen en circulos […] un titeretero hecho de hojas».

- **La ventisca no gira ni es lluvia de hielo** (real): es viento de más de 35 millas por hora (56 km/h) con nieve que cae o que
  levanta del suelo, y menos de un cuarto de milla de vista durante tres horas o más; la lluvia que se hiela al tocar es otra
  cosa, la tormenta de hielo ([NOAA, tipos de tiempo invernal](https://nssl.noaa.gov/education/svrwx101/winter/types)).
- **La que gira es la tormenta del aire** (real): una supercélula es una nube muy alta, con un yunque ancho y una corriente
  ascendente que gira ([NOAA, supercell](https://www.weather.gov/ama/supercell)).
- Los rayos dentro del polvo son reales: los granos se cargan al rozarse ([Dust storm](https://en.wikipedia.org/wiki/Dust_storm)).
- **Andar en círculos** es real: sin ver el sol, quien cruza un bosque acaba dando vueltas (Souman et al. 2009, *Current
  Biology* 19: 1538–1542, [DOI](https://doi.org/10.1016/j.cub.2009.07.053)).
- **El terremoto** (Berón, 2026-12-28) es real en esas cuevas: el de Ston–Slano, el 5 de septiembre de 1996, de magnitud 6,0, tuvo su
  epicentro a unos 10 km de Vjetrenica ([Wikipedia](https://en.wikipedia.org/wiki/1996_Ston%E2%80%93Slano_earthquake)). Un temblor rompe las
  estalactitas finas y desprende rocas (Becker et al. 2006, *Journal of Seismology* 10, [DOI](https://doi.org/10.1007/s10950-006-9017-z)).
- Dentro de la tormenta se ven sus dos ojos: es alguien, no el tiempo.

## No salen de su base principal

Berón, 2026-12-27: «a diferencia de los dragones y demás unidades los catastrofe no pueden salir de la base principal, de ese
modo nos ahorramos de pensar como se vería el catastrofe del fondo marino fuera del agua» y «todos son atacables en su modo
catastrofe». Es de todos y de sus dos formas; lo confirmó
ese día: «si, las catastrofes no pueden salir del santuario base, en el mundo abierto limitan el mapa y en rts son la defensa
mas poderosa de cada santuario».

- Llegan hasta 66 m de su centro (`BASE_CATASTROFE`, la tierra donde construyen los suyos). Mandados más lejos, van al borde y
  esperan; no persiguen a nadie fuera, y «Tropa» no los elige.
- El rival de la máquina no los lleva en sus oleadas: los llama cuando alguien entra en su base.
- Cualquiera los ataca en sus dos formas, también quien no vuela. En el borde, la catástrofe responde hasta 18 m, más que quien
  lanza de lejos (14 m); el gigante solo llega a 7.

## En el mundo abierto limitan el mapa; en la guerra son la mejor defensa

- **Mundo abierto**: cada una es la que cierra los bordes de su escena (`limite` en `CATASTROFES`, con prueba): `sab-map`,
  `polo`, `reino`, `fondo`, `selva` y `oasis`. El borde del reino pasó a ser su tormenta eléctrica, con rayos que suben.
- **Guerra** (`DEFENSA_CATASTROFE`, números nuestros): ×4 la energía y ×2,5 el golpe de su nivel, en las dos formas. En su base,
  de gigante gana sola a cualquiera de los que se reclutan, también a un jefe final liberado; contra tres a la vez, cede, y la
  base se puede tomar. La tormenta, que quita menos a cada uno, es para cuando vienen muchos: ella sola pierde contra un jefe
  final. Solo el héroe pleno (nivel 6) puede con ella uno contra uno. No desequilibra el ataque porque no sale. Su nivel sigue siendo el 4: más poder tiene el jefe final, que sí ataca.

## La niebla de la Amazonía

Además del golpe de todas (`extravio` en `data/catastrofe.ts`; los números son nuestros): el rival que **anda** dentro da una
vuelta entera sobre sí cada 8 s y solo 2 de ellos acierta con el rumbo, y cada segundo andando le cuesta el 2 % de su energía.
Quien se queda quieto no se cansa. Funciona ya en las reglas; se jugará cuando la Amazonía entre en las guerras.

De gigante lleva también los fantasmas de su zona: [poder-guardianes.md](poder-guardianes.md).

## Las dos formas (los números son nuestros: `data/catastrofe.ts`)

| | Gigante | Catástrofe |
|---|---|---|
| Fuerza de cada golpe, antes del ×2,5 de su defensa | ×1,6 | ×0,45 a cada uno |
| Área | 7 m alrededor de a quien golpea (los de al lado, el 60 %: `COMBATE.salpica`) | 20 m alrededor de sí misma, a todos por igual |
| Paso, dentro de su base | ×0,9 | ×1,2 |

- **El cambio de forma** es su hechizo: tarda 1,6 s, en los que ni anda ni golpea, y se recarga en 10 s. No cuesta energía.
- **Cuál conviene** (`formaMejor`): contra uno, o contra un grupo apiñado, el gigante; contra muchos repartidos (4 o más por
  cada uno que caería bajo su puño), la tormenta. Así decide el rival de la máquina, solo con quien ve y a quien el gigante
  llegaría a pie; sin nadie cerca, la tormenta, que va más rápida. La persona lo decide con su botón.
- Su golpe pasa por la base común de daño por nivel ([macrocosmos.md](macrocosmos.md) §4.1): `golpe` y `estalla` de `partida.ts`.
- Nace gigante, del **Comandante del Agua colosal**, como el dragón. Puede haber uno de cada (tope del nivel 4: 2).

## Dónde está

| Qué | Dónde |
|---|---|
| Números de las formas | `src/modules/macrocosmos/data/catastrofe.ts` |
| El cambio, puro y con pruebas | `src/modules/macrocosmos/domain/catastrofe.ts` |
| Quién es en cada santuario | `CATASTROFES` en `data/catastrofe.ts` (la guerra la toma con `catastrofeDe`) |
| El dibujo del gigante y el cambio | `src/adapters/three/catastrofe-guerra.ts` (`ASPECTO`) |
| Las seis tormentas | `src/adapters/three/catastrofe-tormentas.ts` |
| En el catálogo, con sus dos formas como modos | `src/guardianes-catalogo.ts` (`?guardianes=catastrofe-sabana`) |
| Los gigantes | `tools/blender/gigantes_catastrofe.py` → `public/modelos/guerra/gigante-*.glb.gz` |

Un santuario nuevo en las guerras lleva el suyo con `catastrofe: catastrofeDe("<escenario>")`. Una catástrofe nueva es una
entrada en `CATASTROFES`, su gigante en el programa de Blender, su tormenta (`ASPECTO`) y su miniatura
`public/portada/guardian-catastrofe-<escenario>.webp`.

## Lo que queda

- Verlo también en los santuarios a pie: hoy la catástrofe de los límites sigue siendo solo tiempo, sin nadie dentro.
- Las guerras del fondo del mar y de la Amazonía: sus guardianes ya están (se ven en `?guardianes`), faltan sus santuarios.
- La isla de los molinos ya tiene su límite (las trombas marinas), sin guardián todavía. La nave, dentro de la montaña, no
  tiene borde abierto que limitar.
- Que nazca del lago del colosal por etapas, cuando esté su modelo.
