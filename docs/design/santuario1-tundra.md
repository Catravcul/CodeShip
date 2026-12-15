# Santuario 1, segunda parte: la tundra de la isla Wrangel (K5, B6) — SUSTITUIDA (K7)

> **Retirada el 2026-12-15 (K7):** Berón pidió «un área más representativa de la tierra»; la segunda área del 1 es
> ahora la sabana del Serengeti ([santuario1-sabana.md](santuario1-sabana.md)). El código de la tundra (el mamut, el
> lemming, `src/s1-tundra.ts`, `data/tundra-wrangel.ts`) se quitó y queda en la historia de git (antes del commit de
> K7). Lo de abajo es lo que era.

> Berón, 2026-12-15 16:55: «en sanctuary1 además queda pendiente que se cree su segunda área lo cual implica que falta un
> emblema y un guardián; puede que la anaconda se mueva a la segunda área y quede otro protector en el área uno; esto no
> debería afectar porque los guardas nos deberían permitir realizar estos cambios de protectores y emblemas sin dificultad».

**Nuestro, propuesto a Berón** (D163: cada santuario, dos partes, un emblema y un protector en cada una). Cámbialo si
quieres: el emblema y el protector de cada parte son una línea en `fauna/application/guardias.ts` (`PAREJAS`, `GUARDIAS`).

![K5 en vivo (iPhone 13): la portada de la tundra con el mamut sobre el marco; el mamut lanudo en su ronda (3,6 km), con su trompa y sus colmillos; el ventisquero del lemming con su nido de hierba](../screenshots/k5-tundra-wrangel.jpg)

## Qué es y por qué

| | Propuesta | Por qué |
| --- | --- | --- |
| Área | **la tundra de la isla Wrangel** (mar de Chukotka, Rusia) | Bioma terrestre real de una sola región (reglas §1.6), frío como el santuario de hielo: tundra ártica, reserva y Patrimonio de la Humanidad (2004), 417 especies de plantas, la mayor densidad de guaridas de osa polar del mundo, morsas, bueyes almizcleros (1975) y renos (años 1950). Los docs de Cold Sanctuary ya la citan («la isla Wrangel confirma que oso, morsa y tierra conviven», `cold-sanctuary/areas/territorio-polar.md`). |
| Protector | **el mamut lanudo** (*Mammuthus primigenius*) | El último refugio de los mamuts: vivieron en Wrangel hasta hace ~4 000 años (Vartanyan et al. 1993). Sorprendente, real y extinto, como el Quetzalcoatlus y el Ichthyotitan de las otras segundas partes. A la talla de los protectores (D134): 5,5 m × 649 = 3,57 km. |
| Emblema | **el lemming de collar** (*Dicrostonyx groenlandicus*, la población de Wrangel; antes *D. vinogradovi*) | Para concienciar y sorprender: el único roedor que se vuelve blanco en invierno, con doble garra para cavar la nieve; la base de la tundra (de él viven el zorro ártico, el búho nival, el armiño); su «suicidio en masa» es un mito que Disney filmó en 1958 empujándolos por un barranco (*White Wilderness*). A ×776: 109 m. |
| La anaconda | **se queda en la primera parte** | Es nadadora: rodea los casquetes por el mar y recibe al cerdo al pie del globo de agua (K2). La tundra es tierra firme: allí guarda mejor un animal que anda. Moverla dejaría al cerdo con un protector nuevo y rehecho todo K2; si Berón la prefiere en la tundra, basta cambiar su pareja y su guardia (la prueba común revisa la nueva). |

## Cómo se llega y qué hay

Un trozo aparte (`src/s1-tundra.ts`, `import()` como los microcosmos y las escenas tras las compuertas del 2): el
**Mapa del 1** tiene sus sitios en el chip «Tundra de Wrangel»; «Ir» a uno carga la tundra con su **portada** (el mamut
sobre el marco) y la deja allí; «Ir» a cualquier lugar del santuario de hielo la trae de vuelta (con la portada del
hielo un momento). «Personajes» lleva al mamut y al lemming. Se anda en primera persona (el joystick mueve, el otro mira;
6 m/s, nuestro: la tundra mide 15 km). Mientras está en la tundra, el hielo espera como estaba.

Sitios (`data/tundra-wrangel.ts` `sitiosTundra`, cada uno con fuente): la llegada, **el nido del lemming bajo la nieve**,
los bueyes almizcleros, los renos, las zorreras, las guaridas de las osas (en los montes nevados del noroeste) y la playa
de las morsas (en la costa del sur), y el mamut. El terreno (`alturaTundra`, puro): el llano con lomas bajas y manchas de
nieve, los montes y la costa con el mar. Licencia: el trozo es nuestro (la isla real mide ~140 × 80 km).

**La fauna de base** (`FAUNA_TUNDRA`), toda real en Wrangel y ya en la librería del 1: bueyes almizcleros, renos, zorros
árticos, osos polares y morsas, al doble de su tamaño (reglas §6.3; prueba común `tallas-base`, área `s1:tundra`).

## El guardián: el mamut lanudo

`data/tundra-wrangel.ts` (`MAMUT_REAL`, `TALLA_MAMUT`, `rondaMamut`, `cuerpoMamut`, `guardiaMamut`); figura en la librería
(`fauna/data/morfologia/guardianes.ts` `MAMUT`: cuerpo alto de hombros y caído a la grupa, cabeza en cúpula, orejas y
cola pequeñas, trompa de cinco tramos, colmillos curvados hacia dentro, la falda de pelo de guarda y la joroba).
Real: 2,7–3,5 m a la cruz, 4–8 t, colmillos de 2,4–2,7 m, pelo de guarda de hasta 90 cm, zancada de 2 m. Su largo
(5,5 m) es nuestro, de su alzada. **Ronda** la tundra andando (la `planRonda` del dragón, a ras de suelo) alrededor de
todo lo que hay dentro (la llegada, las manadas, las zorreras y, lo más lejano, el ventisquero del lemming, por el que
pasa cerca en cada vuelta); deja fuera los montes y la costa. Anda a 1,4 m/s reales (Hutchinson et al. 2006) a su
escala (Froude: ~36 m/s) y en su descanso pace andando despacio. Su cuerpo para las guardas: el tronco a su altura y
las cuatro patas en el suelo, a paso lateral, y la punta de la trompa (`cuerpoMamut`).

## El emblema: el lemming de collar

`LEMMING_REAL`, `VIENTRE_LEMMING`, `FASES_LEMMING`, `RELOJ_LEMMING`, `NIDO_LEMMING`; figura `LEMMING_COLLAR` (blanco de
invierno, la doble garra). **Su vientre** (D145): el nido de hierba al pie de un ventisquero (real: ADW, «grass nests
are placed beneath the snow or inside a snow bank»), con su madre blanca dentro; gestación de 19–21 días, parto, y la
cría (~4,5 cm, nuestro: 35 m) sale del nido por la abertura del ventisquero hacia el mamut. **K2**: el parto espera al
mamut (si no pasa junto al nido, la línea dice «a punto de nacer, espera al mamut»); desde entonces la cría va con él,
**bajo su vientre, entre sus patas** (como las crías de elefante; la estela común `enEstela` sobre la línea del mamut a
ras de suelo) y crece hasta los 109 m del adulto en ~30 días. Antes de nacer el siguiente, el anterior ya crecido sigue
con el mamut (la licencia del cangrejo del 2).

## Pruebas

`data/tundra-wrangel.test.ts` (fuentes y etiquetas, terreno, tallas a la par, vientre y fases, la ronda libre de todo),
y las comunes, sin cambiarlas: `guardias.test.ts` (su guardia y su pareja), `vientres.test.ts`, `personajes.test.ts`
(el 1, ya con dos partes: B7), `tallas-base.test.ts`, `catalogos.test.ts` (área `s1-tundra`),
`loading-pictures.test.ts` y `loading-guardians.test.ts` (la portada de la tundra con el mamut).

## Queda

- La forma humana del lemming (como las de la paloma y el pez borrón) y su miembro en la jornada.
- El búho nival, la barnacla nival (la colonia de ánsares nivales de Wrangel) y el armiño, que no están en la librería;
  la fauna de la tundra en la cadena y el plan por persona del 1 (reglas §6.1–6.2: hoy solo la del hielo).
- Un paso físico entre las dos partes (hoy, el Mapa) y guardar la partida dentro de la tundra (hoy vuelve al hielo).
- Esculpir el mamut y el lemming (B8), y sus conductas en la galería (cinco, reglas §1.8).
