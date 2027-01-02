# Los animales emblema y los protectores (todos los santuarios; T99, T101)

> Berón, 2026-12-12 18:51 (D128–D130): «la abeja, el emblema del 2 y el cerdo con un solo factor de escala»; «la idea es
> tener animales diferentes… la idea del emblema es que sea un animal sobre el que se deba concientizar o que sea muy
> sorprendente, y lo mismo para el protector, pero el protector puede también ser una criatura ficticia».

![T101 en vivo (iPhone 13): el huevo verde del cangrejo herradura con su puesta, dentro del agujero negro transparente; un juvenil (muda 13, ~18 cm reales) en su sitio limpio; el repaso de sus fases en su cinemática; el kraken rondando la cuna](../screenshots/t101-emblema-kraken-s2.jpg)

Cada santuario tiene un **animal emblema** (nace en su santuario y crece por sus fases reales; dentro, en su forma humana,
vive como un miembro) y un **protector** (guarda la cuna del emblema; puede ser ficticio).

| Santuario | Emblema | Dónde nace | Protector |
| --- | --- | --- | --- |
| 1 Terrestre | el cerdo ([cerdo-gigante.md](cerdo-gigante.md)), en el santuario de hielo; **el pangolín terrestre** (*Smutsia temminckii*) en la sabana del Serengeti (K7; antes, K5, el lemming de la tundra) | el globo de agua; su madriguera | **el Wendigo** (ficción, R9: `sanctuary-one/domain/wendigo.ts`; antes la anaconda, que vuelve cambiando `GUARDIAN_DE_EMBLEMA_S1` en `sanctuary-one/application/personajes.ts`), en el santuario de hielo; **el deinoterio** (*Deinotherium bozasi*) en la sabana (K7, nuestro, propuesto a Berón; antes el mamut) |
| 2 Marino | **el cangrejo herradura** (*Limulus polyphemus*), en la nave; **el pez borrón** (*Psychrolutes marcidus*) en el fondo (B3) | el agujero negro transparente (T98) | **el kraken**, un pulpo gigante de cabeza enorme (T115), en la nave; **el Ichthyotitan** en el fondo de la fosa (D163, B4) |
| 3 Aéreo | la abeja ([pupa-abeja.md](pupa-abeja.md)), en el reino; **la paloma bravía** (*Columba livia*) en la isla (B1) | su esfera (T94) | **el dragón** ([dragon.md](dragon.md); el de drones, fase 2), en el reino; **el Quetzalcoatlus** en la isla (D163, B2) |

**D163 (Berón 2026-12-14 21:44: «cada sanctuary tendrá 2 partes… un emblema y un guardián en cada parte»).** Cada
santuario tiene dos partes; en la tabla, el protector de cada una (el «guardián» de la segunda parte es un protector
más: misma talla, misma clase en Personajes). Los emblemas de la segunda parte (la paloma bravía de la isla, el pez
borrón del fondo) están en [pendientes.md §B](../pendientes.md). Ver §Los guardianes de la segunda parte, abajo.

El **pulpo** ya no es emblema de nadie: es maestro del 2 ([maestros-s2.md](maestros-s2.md)).

## Los vientres (D145, T111)

> Berón, 2026-12-14: «el agujero negro, el globo de agua y la esfera del reinonube serían como vientres que pueden
> desarrollar mamíferos o incluso huevos, pero en cuanto nace el animal debe salir de allí, se supone que las fases
> embrionarias se crean a escala».

Una regla para todos los santuarios (`fauna/domain/vientre.ts` `faltasVientre`, pura): **una fase va en el vientre
solo si es prenatal; al nacer sale enseguida, mientras sale no crece, y crece fuera**. Cada emblema declara su vientre
y qué es nacer para él (`VIENTRE_CERDO`, `vientreLimulo`, `VIENTRE_ABEJA`); la prueba `fauna/domain/vientres.test.ts`
lo comprueba para los tres y **obliga a todo emblema nuevo** de la tabla de arriba a tener el suyo (si no, falla).

| Santuario | Vientre | Prenatal (dentro) | Nacer | Después |
| --- | --- | --- | --- | --- |
| 1 | el globo de agua | cigoto → feto (114 días) | el parto: se rompe la bolsa | sale por la boquilla al mar, a su talla de recién nacido (217 m) |
| 2 | el agujero negro | huevo → embrión a punto de nacer (estadios 1–21) | la eclosión de la larva «trilobites» | el kraken la recibe junto al agujero negro y crece en su estela, muda a muda, siempre dentro de la nave (K1, K2) |
| 3 | la esfera del reino | huevo, larva, prepupa y pupa en su celda | la emergencia de la adulta (día 19) | sale por la bruma y se agarra a la esfera por fuera, a su talla de adulta |
| 3 · isla (D163, B1) | el nido de una cornisa (nuestro; T128, `src/s3-nido-paloma.ts`) | el huevo (39 mm reales: 30 m), 18 días | la eclosión del pichón (altricial, pero fuera del huevo) | crece fuera hasta su talla de adulta (256 m) a los ~30 días |
| 2 · fondo (D163, B3) | el nido del fondo (nuestro; T128, `src/s2-nido-borron.ts`; como los de *Psychrolutes phrictus*, Drazen et al. 2003) | el huevo (~4 mm: 3 m), 30 días (ficción: no se sabe) | la eclosión de la larva libre | crece fuera hasta su talla de adulto (233 m) en ~un año (ficción) |

**La abeja (nuestro, argumentado):** la eclosión del huevo (día 3) no es su nacimiento: la larva nunca sale de su celda
(las nodrizas la alimentan dentro y la tapan con cera el día 8; teje su capullo y se hace pupa allí); los apicultores dicen
que una abeja «nace» cuando roe el opérculo, a los 19–21 días. Para el cangrejo herradura, en cambio, la larva que
eclosiona es libre (nada unos días en la arena y el agua): es su nacimiento. El cerdo y la abeja ya cumplían la regla
(solo se corrigió el letrero de la abeja al nacer, que aún hablaba del agujero negro); el cangrejo crecía dentro del
agujero negro hasta la muda 13 y se ha rehecho.

## Una sola escala para los emblemas (D128, T99)

`fauna/domain/emblema.ts` `ESCALA_EMBLEMA` = **776** (ficción: la escala de la anaconda, D85), el único factor de
todos los emblemas, en todas sus fases: el cerdo (`sanctuary-one/domain/cerdo.ts` `ESCALA`), la abeja
(`aerial-sanctuary/data/pupa-abeja.ts` `LARGO_ABEJA`: obrera real de 10,7 mm → **~8,3 m**; antes ~86 m con una escala
propia de ~×8 000) y el cangrejo herradura (`aerial-sanctuary/domain/limulo.ts`: adulto de 60 cm → **466 m**).
`sanctuary-one/domain/emblema.ts` lo reexporta. La prueba `fauna/domain/emblema.test.ts` cambia el factor (500) y
comprueba que los tres cambian.

Con la abeja diez veces más pequeña, su salida de la nube y su vuelo al flanco se alargan lo que la nube pide (nuestro:
`salidaDelAgujero`, `bajadaAbeja`); su esfera de nacimiento la cambia T94 (otro agente).

## Una sola talla para los protectores (D134, T104)

> Berón, 2026-12-14: «los protectores deben tener un tamaño similar entre sí entonces creo que deben crecer para estar a
> la par con la anaconda».

`fauna/domain/protector.ts`: `LARGO_PROTECTOR` = la anaconda adulta (4,6 m) a ×776 = **3 569,6 m** de cabeza a cola
(ficción). Cada protector se dibuja con `escalaProtector(su largo real)` y `aLaPar` comprueba que no se aparta más del
15 % (nuestro). El dragón del 3 (11 m reales, ×324,5): 3,57 km de cabeza a cola y 3,9 km de alas. El kraken del 2 crece
con la misma regla (T103; desde T115, manto, cabeza y brazo). Prueba: `fauna/domain/protector.test.ts` y la de cada protector.

## El protector del 3: el dragón (D135, T104)

Un dragón de carne, escamas, cuernos, cuatro patas y alas de membrana (ficción: el de la heráldica europea) con el cuerpo
de un volador posible, el del pterosaurio *Quetzalcoatlus* (250 kg, 12 m de alas, 20 % de músculo de vuelo), a la talla
de los protectores; ronda el reino de las nubes aleteando y planeando, lejos de todo (su ronda se calcula de lo que hay
en el reino), y descansa planeando dormido en lo alto, como la fragata. Su ficha: el Mapa («El dragón (protector)»).
Detalle: [dragon.md](dragon.md). Los 48 drones de T94 pasan a fase 2 ([dragon-drones.md](dragon-drones.md)).

**Desde D149 (T114) es un dragón de nubes eléctrico** (Berón: «el dragón debe representar al aire y nubes… también
resalta que es eléctrico»): la misma anatomía, talla y ronda (en la isla, alrededor de las columnas de los molinos), pero
su cuerpo es una nube de bultos de cúmulo que siguen sus huesos, con ojos que brillan, bigotes de luz y rayos intranube
que lo cruzan y lo alumbran por dentro ([dragon.md §Su aspecto](dragon.md#su-aspecto-de-nubes-y-eléctrico-d149-t114)).

## El emblema del 2: el cangrejo herradura (D130, T101)

**Por qué concientizar** (real): su sangre es **azul** (la hemocianina, con cobre, ~50 g/l) y de sus amebocitos se hace
el **LAL**, la prueba con que se revisan las vacunas y los fármacos inyectables. Por ella se capturan cada año en la costa
atlántica de EE. UU. unos **500 000–700 000** (~700 000 en 2020, más de 100 000 muertos según la ASMFC), se les saca
hasta un tercio de la sangre y se sueltan; muere entre el **10 y el 30 %** de los sangrados. Desde 2003 existe una prueba
sintética, el **factor C recombinante** (rFC), que no necesita sangrar a ninguno. Su linaje tiene más de 445 millones de
años. Fuentes: Wikipedia «Atlantic horseshoe crab» y «Horseshoe crab»; USFWS; UF/IFAS FA254; National Geographic 2023
(cifras de la ASMFC); ASMFC, *Biomedical BMPs* 2023 (`LIMULO.source`).

**Sus fases** (`ETAPAS_LIMULO`, cada una con su fuente y su etiqueta; T111 las rehízo con la embriología real):

![T111 en vivo (iPhone 13): las siete fases prenatales en el agujero negro, vistas desde su mirador (7 m), y fuera, en su criadero, el juvenil de la muda 13 y el adulto de 466 m](../screenshots/t111-limulo-vientre.jpg)

| Fase | Estadios | Real | ×776 | Se ve |
| --- | --- | --- | --- | --- |
| Huevo recién puesto | 1 | ~2 mm | 1,55 m | bola verde opaca de vitelo, bajo el corion; su puesta alrededor |
| Segmentación | 2–6 | ~2 mm | 1,55 m | el mismo huevo dividido en células (surcos oscuros) |
| Blastodermo y disco germinal | 7–9 | ~2 mm | 1,55 m | una mancha clara en un lado |
| Banda germinal | 10–16 | ~2 mm | 1,55 m | una franja clara con segmentos y yemas de patas |
| Primera muda embrionaria | 17–18 | ~2,4 mm | 1,9 m | el corion verde se raja en dos; dentro, la membrana clara, el vitelo y el embrión |
| Cápsula hinchada | 19–20 | ~3,3 mm | 2,6 m | la cápsula transparente; el embrión con forma de trilobites sobre el vitelo |
| A punto de nacer | 21 | ~3,6 mm | 2,8 m | gira dentro, las branquias laten |
| **Nace**: larva «trilobites», sin cola larga | — | ~3,5 mm | 2,7 m | sale del agujero negro nadando boca arriba |
| 17 mudas juveniles, cada una ~33 % más grande | — | 4,7 mm → 60 cm | 3,7 m → 466 m | con el kraken, nadando en su estela (K2) |

Fuentes: Sekiguchi, Yamamichi y Costlow 1982 (los 21 estadios y 4 mudas embrionarias; Penn y Brockmann 1994); Vasquez y
otros 2015, *J. Exp. Biol.* 218: 2355 (el diámetro casi igual del estadio 1 al 18 y el hinchado rápido en el 19–20);
*Frontiers in Zoology* 9: 4 (2012) (qué se ve en los estadios 18–21; nace a los 13–33 días); UF/IFAS (huevos verdes);
USFWS; Wikipedia (17 mudas, ~33 %). Los tamaños en milímetros son **supuestos** dentro de los rangos (huevo 1,5–3 mm,
larva 3–4 mm). El dibujo de cada fase es nuestro (sencillo: bolas, casquetes, la figura de la librería).

**Por qué le pareció pequeño (T111):** la escala estaba bien (un huevo de 2 mm ×776 = 1,55 m, comprobado en vivo:
`largo` 1,552), pero el mirador del Mapa estaba a 44 m del huevo, 12 m por encima, dentro de un agujero negro de 90 m de
sombra y 163 m de alcance: el huevo ocupaba un par de grados de la pantalla, tapado por los botones. Ahora el mirador
está a **7 m** del huevo y a su altura (`MIRA_CUNA`), y la cinemática acerca la cámara a 2,4 veces la fase. Al lado del
agujero negro o de la nave, una fase de 1,5–3 m es pequeña de verdad: es la escala común.

**Al nacer, el kraken lo recibe (K2; antes, D145–T120, salía a su criadero y crecido se iba al fondo).** Berón,
2026-12-15 16:55: «los protectores les hagan de madre apenas nacen, les reciban y sean su primer contacto … el cangrejo
debería quedarse dentro de la nave, la nave se supone que se ha agrandado para ello justamente». Cuando falta una vuelta
para la eclosión (su ronda a `VEL_KRAKEN`, ~13 min), el kraken nada su ronda hasta el **sitio donde lo recibe**
(`data/ronda-kraken.ts` `recepcionKraken`, calculado una vez a los 4 s de cargar: el punto de su ronda donde el nado de
la larva, en línea recta desde el centro del agujero negro hasta su sitio en la estela del kraken, es más corto y pasa
libre de su cuerpo con `MARGEN_RECIBE`, 20 m, y del Sol y los planetas), de día o de noche (`tramoKraken(…, "va")`), y
allí espera quieto (`"espera"`). La eclosión **espera al kraken**. La larva sale nadando boca arriba hasta él (la cámara
la sigue) y desde entonces **va con él siempre**: en su estela de día, quieta detrás de él de noche, muda a muda hasta
adulto (466 m), **dentro de la nave**. Su estela es la del adulto para todas las tallas (`aprendizDelKraken` con `de`:
su cabeza, donde iría la del adulto), así no cambia de sitio al mudar. Ya no hay criadero, ni salida por la compuerta de
arriba, ni adulto en el fondo (K1: se quitaron `data/criadero-limulo.ts`, `domain/limulo-fondo.ts`, `EMBLEMA_HADAL` y el
paso del cangrejo por el pozo, `PASO_ARRIBA.cangrejoSale = false`). En vivo (iPhone 13):

![K2 en vivo (iPhone 13): el cangrejo herradura adulto detrás del manto del kraken, en la nave del 2, con su rótulo](../screenshots/k2-cangrejo-con-kraken.jpg)

Su reloj (`CICLO_LIMULO`, nuestro): 40 minutos por ciclo; el 30 % las fases prenatales, el 6 % el nado de la larva hasta
el kraken y el resto las mudas y crecido con él. **Licencia** (nuestro): se dibuja un solo cangrejo con el kraken;
mientras se gesta el siguiente, el anterior (ya adulto) sigue en su estela (`anterior`), y al nacer el nuevo ocupa su
sitio. El letrero sale junto al agujero negro y junto al cangrejo.

**Su cinemática** `limulo-nace` (como D104 del cerdo): el **repaso de sus siete fases prenatales** (2,5 s cada una, la
cámara cerca), con la Magnate contando lo de su sangre y el LAL, y luego **su nacimiento**: la larva sale del agujero
negro y la cámara la sigue hasta el kraken (T120: de cerca, a ~3 veces su largo, y en el centro del encuadre: la cámara
se mueve con la velocidad suavizada de lo que sigue, `cinematicas/domain/orbita.ts` `seguirFoco`; antes se quedaba v/3 m
detrás y la larva salía pequeña y descentrada). Se ve la primera vez que ella entra en el agujero negro (solo el repaso) y
en cada eclosión. «Saltar» la acaba. **El kraken** guarda mientras hay un huevo en el agujero negro, va a recibir
al cangrejo cuando está a punto de nacer, y si no ronda de día y acecha de noche, siempre con el cangrejo en su estela.

**Su forma humana** (`data/maestros.ts` `EMBLEMA_S2`, `LIMULUS_HUMANO`): va en el plan de los maestros del 2, detrás de
ellos, **sin contar entre ellos**; vive como ellos (duerme en su cama de la Residencia, come en el comedor, va a las
áreas de la rotación), pero **aprende** en el aula y nunca guía el yoga; en su tiempo libre la deja en su aposento y
ronda con el kraken, de aprendiz (D172, abajo). Nuestro:
está ya nacido (el primero de su puesta); los que se gestan en el agujero negro son sus hermanos. Su ficha: el Mapa (el
área del emblema) y su etiqueta cerca de él.

## El protector del 2: el kraken, un pulpo gigante de cabeza enorme (D150, D151, T115; antes D133–D134, T103)

![Antes (T115, en vivo, iPhone 13): el kraken agarrado a la cúpula de la nave, visto desde el eje: su manto enorme y abombado, gris azulado y rugoso, los ojos ámbar de pupila en raya y sus catorce brazos abiertos por la pared con las puntas enroscadas; de cerca, un brazo con sus ventosas](../screenshots/t115-kraken-pulpo-s2.jpg)

Berón, 2026-12-14 10:24: «el kraken debe comportarse como un pulpo, tener muchos tentáculos y una cabeza gigante porque
resaltará sobre todo por su enorme intelecto… para fase 2 se explotaría la posibilidad de colocarle placas encima que
harían de armadura». Su imagen: [referencias/kraken-pulpo.webp](referencias/kraken-pulpo.webp) (un pulpo colosal gris
azulado de piel rugosa, manto enorme, ojos ámbar que brillan y muchos brazos largos que se enroscan, junto a un
submarino). Sustituye a la forma de T103 (el lomo-isla de Pontoppidan); la leyenda noruega queda como su **historia**
(`LEYENDA_KRAKEN`: el bajío, el remolino; Pontoppidan 1755, Britannica 1778).

**Lo real del pulpo, en lo que se apoya** (`MENTE_PULPO`, `FUENTES_KRAKEN` en `domain/kraken.ts`): ~500 millones de
neuronas, dos tercios en los brazos, que tantean cada uno por su cuenta (Hochner 2012, Current Biology 22: R887); el
cerebro central, en rosquilla alrededor del esófago (Wikipedia «Octopus»); aprende mirando a otro (Fiorito y Scotto 1992,
Science 256: 545); usa herramientas: carga cáscaras de coco para esconderse (Finn et al. 2009, Current Biology 19: R1069);
cambia de color y de textura con cromatóforos y papilas (Hanlon 2007); elige y arregla su guarida (Mather 1994); repta con
los brazos y huye con el chorro del sifón (Wells 1978); duerme con ondas de color en su sueño activo (Medeiros et al. 2021).

**Su forma (ficción, nuestra)**, hecha para no confundirse con el pulpo maestro (*Octopus vulgaris*, ocho brazos, rojizo,
de 2 a 60 m):
- la **cabeza enorme**: su manto es mayor que el de un pulpo para sus brazos (T115: el doble, brazos de 1,5 mantos en
  vez de los ~3 reales, FAO 2016; desde D164, 1,25: brazos de 2,4 mantos), ancho (0,8) y abombado (0,6), gris azulado,
  rugoso, con manchas y papilas; la cabeza ancha (0,62) bajo él;
- **ojos ámbar que brillan** (0,12 del manto, como el real; emisivos en la nave), con su pupila en raya horizontal y un
  pliegue de piel encima;
- **catorce brazos** (`BRAZOS_KRAKEN`, nuestro: «muchos tentáculos»), gruesos, largos y afilados (0,86), con dos filas
  de ventosas pálidas azuladas por su lado de dentro; el sifón, en el vientre; **sin boca ni pico** (D164, abajo).
En la librería (`fauna/data/morfologia/santuario2-protector.ts`, plan «segmentado», sus brazos de 12 piezas que se mecen)
es la forma del Cambio de forma y de la galería; sus seis conductas son las reales del pulpo, con su fuente
(`conductas-s2-mas.ts`: tantea con las puntas, aprende mirando, cambia de color y textura, arregla su guarida, lleva su
refugio consigo, duerme y cambia de color en sueños).

**Sin boca (D164, T124).** Berón, 2026-12-15 08:24: «sin boca… los brazos ocupan toda la base… el doble de anchos y 1,6
veces más largos». No tiene boca ni pico: sus catorce brazos, repartidos todo alrededor (`CORONA.libre` 0°), lado a lado
y sin hueco, cubren la base de la cabeza hasta su borde (`CORONA.raiz` + medio brazo = media cabeza); en medio, la
membrana entre ellos (real en el pulpo; que lo cierre todo, ficción). Para su cuerpo, cada brazo es **el doble de grueso**
y **1,6 veces más largo** que en T115 (`D164`, `KRAKEN_T115`): 2,4 mantos en vez de 1,5. Su manto sigue mayor que el de un
pulpo para sus brazos (`CABEZA_KRAKEN` = 3 / 2,4 = 1,25). En la librería de morfología no tiene `pico` (`sinBoca`:
«comer» no mueve boca alguna).

**Su tamaño (D134, la misma regla; D164)** (`tallaKraken`, con pruebas): manto, cabeza y brazo miden lo que la anaconda del
1 tal como está en el juego (**3 569 m**): se reescala entero y cambian sus proporciones, no su largo. Manto de **965 ×
772 m**, cabeza de 598 m de ancho, ojos de **116 m** y brazos de **2 315 m** y **243 m** de grueso en su raíz (antes
1 912 m y 161 m). Si la anaconda cambia, el kraken la sigue.

![T124 en vivo (iPhone 13): el kraken nadando su ronda, con el manto delante, sin boca y los catorce brazos gruesos detrás, los tres corazones brillando en rojo a través del manto; de lado, su ojo ámbar y los cordones de los brazos; por el vientre, los corazones latiendo; de cerca, un brazo con su cordón nervioso y un ganglio por ventosa brillando en azul y las fibras de su músculo](../screenshots/t124-kraken-sin-boca.jpg)

**Sus cerebros, sus corazones y su músculo, a la vista (D165, T124)** (`NERVIOS_KRAKEN`, `CORAZONES_KRAKEN`,
`MUSCULO_KRAKEN`, con su fuente cada uno):
- **cerebros, en parte**: dos tercios de sus ~500 millones de neuronas están en los brazos; cada brazo lleva un **cordón
  nervioso axial** con **un ganglio sobre cada ventosa**, que mueve el brazo sin el cerebro central (real: Hochner 2012;
  Young 1963). Se dibuja en cada brazo la línea del cordón con una cuenta por ventosa (64 por brazo), en azul que brilla
  a través de la piel (nuestro) por el lado de las ventosas y por el de fuera;
- **corazones, no en los brazos**: **tres en el manto**, dos **branquiales** en la base de cada branquia y uno
  **sistémico** entre ellos (real: Wells y Smith 1987), del lado del vientre; laten a **~45 por minuto** (real: 40–50 en
  un pulpo de 500 g a 22 °C, Wells 1979), los branquiales un poco antes que el sistémico; rojos, y su brillo se ve en la
  piel entre ellos y quien mira (nuestro);
- **músculo**: sus brazos son un **hidrostato muscular** (sin huesos; real: Kier y Smith 1985) de fibras
  **longitudinales, transversales y oblicuas** alrededor del cordón (real: Kier y Stella 2007), y el manto, de fibras
  circulares que lo cierran para el chorro (real: Wells 1978). Se marcan en la piel (bandas en relieve; cada pieza del
  brazo abulta un poco entre sus nudos): nuestro.

**Dónde va: su ronda por toda la nave (D166, T124; antes, T115, agarrado a la cúpula)** (`data/ronda-kraken.ts`
`RONDA_KRAKEN`, `rondaKraken`; `domain/kraken.ts` `rondaCerrada`, `krakenEnRonda`). Nada una ronda cerrada de **~24 km**
(curva suave por 15 puntos), **a chorro, como un pulpo de verdad** (Berón 2026-12-16; ver «Cómo se mueve» abajo): el
manto por delante, la cabeza detrás y los catorce brazos juntos arrastrados detrás, en estela. Antes, D171, nadaba de
cara con los brazos juntos por delante: ningún pulpo lo hace deprisa. Nada a **~30 m/s** de media (antes 8: no se le veía
moverse), su ronda en ~13 min. Sigue la ronda: junto a la compuerta de la planta, sobre Neptuno y
Marte, sube junto a la compuerta de arriba, sobre Saturno y la Tierra, cruza el plano de los planetas entre la Tierra
y Urano, baja hasta el agujero negro (la cuna del emblema), vuelve a subir por Urano, sobre Venus, junto a las
compuertas del sur, sobre Júpiter y Mercurio. Su lomo mira a la pared y su vientre (los corazones) al centro de la nave.
Todo su cuerpo cabe en `radioKraken` (~390 m) alrededor de la línea; `ronda-kraken.test.ts` lo comprueba con la nave
real: pasa a menos de **un cuarto de su largo** (892 m) de cada burbuja de pisos (el Sol y los 8 planetas), de las
compuertas y de la cuna, y **no atraviesa nada** (la pared, el Sol y los planetas, el agujero negro, las compuertas y sus
túneles) con 30 m de margen; nunca entra en la columna del eje (`NAVE_KRAKEN`), esté donde esté de su ronda. Su mirador del Mapa (en el eje) queda
libre de él.

**Cómo se mueve: como un cefalópodo (Berón 2026-12-16: «nadaba con los tentáculos por delante juntos, ¿es así como se
mueve un pulpo? Se debe recrear su movimiento realista»)** (`MODOS_KRAKEN`, `modoKraken`, `pulsoKraken`, `PULSO_KRAKEN`,
`GIRO_KRAKEN`, `krakenEnRonda`, `miradaKraken`, `velKraken` en `domain/kraken.ts`; dibujo en `src/s2-kraken.ts`; pruebas
en `kraken.test.ts`, «se mueve como un pulpo de verdad»).

![En vivo (iPhone 13, de lado): arriba, lleno de agua, el manto hinchado mientras planea; abajo, se contrae y el chorro sale por el sifón hacia atrás; el manto por delante y los catorce brazos juntos detrás, en estela](../screenshots/kraken-chorro-manto-delante.jpg)

- **Real** (con fuente en `MODOS_KRAKEN`): un pulpo deprisa va **a chorro**: el **manto por delante** y los **brazos
  juntos arrastrados detrás**, en estela (Huffard 2006, *Abdopus aculeatus*). A pulsos: el manto **se hincha al tomar
  agua** y **se contrae al expulsarla por el sifón**; cada contracción es un empujón y luego planea mientras se llena
  (Anderson y DeMont 2000; Wells 1990: respira y nada con el mismo bombeo). Despacio o al girar **dirige el sifón** y
  abre los brazos, que hacen de timón (Bartol et al. 2001; Wells 1978). Sobre el fondo o una pared **repta** con los
  brazos, el manto encima (Levy et al. 2015), y hasta anda sobre dos (Huffard et al. 2005). Quieto, solo respira.
- **Cómo lo elige el kraken** (`modoKraken`): nadando por lo recto, **chorro**; en las curvas cerradas de su ronda
  (radio de menos de ~800 m, `GIRO_KRAKEN`), **sifón**: el sifón girado hacia fuera de la curva (el chorro lo empuja hacia
  dentro), los brazos algo abiertos y los ojos hacia dentro de la curva; quieto (recibe, acecha), solo **respira**: el manto
  se hincha y deshincha despacio, sin chorros. **Reptar no se usa en la nave**: su ronda pasa siempre a más de su radio
  de toda superficie (pared, burbujas, compuertas; `ronda-kraken.test.ts`); para que repte haría falta llevarlo a una
  superficie (por ejemplo, de noche a una pared libre de compuertas, como en T115): propuesta para Berón.
- **Nuestro**: el ritmo a su escala (`PULSO_KRAKEN`: un ciclo cada 6 s, el 70 % llenándose despacio y el 30 % expulsando
  deprisa; el manto encoge un 14 % al vaciarse y nunca pasa de su talla); la velocidad late con él (empuja al contraerse
  y planea al llenarse; media, `VEL_KRAKEN`) y cada 30 s da un chorro más fuerte (hasta ~75 m/s); los brazos se separan un
  poco al planear y se juntan con el empujón; el chorro se ve como un penacho claro que sale del sifón. Los ojos, altos a
  los lados de la cabeza, miran hacia delante **por fuera del manto** (la prueba comprueba que el manto no les tapa la
  vista) y nunca a la pared de su espalda.
- El cangrejo herradura sigue en su estela, ahora detrás de las puntas de los brazos (`aprendizDelKraken` no cambia: el
  cuerpo ocupa el mismo tramo de ronda), y lo recibe junto al agujero negro como antes (`recepcionKraken`).

**Cómo guarda**: sus brazos ondulan y exploran con la punta. Su piel cambia con lo que hace:
- **guarda** (crece un cangrejo en el agujero negro): nada su ronda, que pasa por la cuna;
- **ronda** (de día, cuna vacía): nada su ronda;
- **recibe** (K2: el cangrejo va a nacer): nada su ronda hasta el sitio donde lo recibe y lo espera **quieto**, pálido;
- **acecha** (20–6 h): quieto donde está, **oscuro** y con la piel **erizada en papilas**, los ojos y los nervios más
  apagados.

### Fase 2: su armadura de placas (D151, preparada y apagada)

Berón: «para fase 2 se explotaría la posibilidad de colocarle placas encima que harían de armadura». `ARMADURA_KRAKEN`
(`activa: false`): 5 filas de 7 placas solapadas sobre la cara de dentro del manto, de la cabeza a la punta, de 18 m de
grueso (nuestro). `placasArmadura(K)` ya las calcula y `kraken.test.ts` comprueba que van sobre la piel del manto y
dentro de la nave; `src/s2-kraken.ts` las dibuja (metal gris) solo si `activa`. Encenderla es cambiar ese interruptor;
queda por decidir con Berón de qué son (quitina, metal, roca), si cubren también la cabeza y los brazos y si se ganan.

**Su cuerpo es sólido para los demás (T120, D158).** Berón veía la fauna abisal y los maestros que nadan atravesarlo. Ahora
(`domain/kraken.ts`): `bolasKraken(K)` lo cubre con bolas (cada brazo, una bola cada dos piezas; la cabeza y el manto,
una tan ancha como su mitad más larga), y la fauna abisal se queda fuera de ellas como de las burbujas de aire
(`S2Emblema.aireConKraken`); `esquivaKraken(camino, E, K, margen, libre)` dobla los caminos de los maestros (su
`vida.vuelo`) y los «Ir» de la jugadora (`flyBetween`) para que ningún tramo pase a menos de `MARGEN_KRAKEN` (60 m) de él
(D166: esté donde esté): el tramo que lo cruzaría pasa por el punto a un lado más cercano que deja libres los dos tramos
(y libres del Sol y los planetas); desde entre sus brazos, primero hacia fuera. El cuerpo se recalcula cada 0,5 s.
**D1**: ni volando ni nadando se le atraviesa: el punto de la jugadora que cae dentro de una de sus bolas sale a su piel
(`fueraDeBolas`, en `frameFly` y, desde T124, en el nado de `frameFree`). Pruebas en `kraken.test.ts` (las bolas lo
cubren; 300 rutas al azar por toda la nave, ninguna lo toca). Nuestro.

## La guardia de todos los protectores (D166, T124)

Berón, 2026-12-15: «todos los protectores hacen guardia». Cada uno ronda lo que guarda: la anaconda los casquetes (por
fuera de los edificios-árbol), el kraken toda la nave, el Ichthyotitan la cuenca del fondo, el dragón las hélices de los
molinos del reino y el Quetzalcoatlus las columnas de la isla. **Registro común** (`fauna/application/guardias.ts`
`GUARDIAS`, una entrada por fila de protector de «Personajes», hecha de lo que hay en su santuario) y **una prueba**
(`guardias.test.ts`) que recorre los protectores de los censos de **todos** los santuarios (`CENSOS`, uno por `LevelId`:
un santuario nuevo, como el 8, no compila sin su entrada) y falla si alguno no tiene guardia; de cada uno, en un ciclo
(`fauna/domain/guardia.ts` `revisaGuardia`, puro): que **se mueva de verdad** (más de `MUEVE_MINIMO`, 1 km), que **pase
cerca de todo lo que guarda** (a menos de su `cerca`: su largo, o un cuarto en el kraken; nunca más de `CERCA_MAXIMA`) y
que **no atraviese nada** (`choca`). La anaconda nada su anillo a `NADA_ANACONDA` (20 m/s, ahora en
`domain/anaconda.ts`); los de ronda en círculo, con su `planRonda` (lo que rodean, medido en el plano a su altura).

## Los emblemas, con su protector desde que nacen (K2; antes D172, T133, solo en su tiempo libre)

> Berón, 2026-12-15 16:55: «los emblemas pueden seguir a los protectores desde que nacen … que los protectores les hagan
> de madre apenas nacen, les reciban y sean su primer contacto … los guardas nos deberían permitir realizar estos cambios
> de protectores y emblemas sin dificultad». (Antes, 14:40: «los emblemas hacen guardia, de aprendices», en su tiempo libre.)

**Qué sigue al protector (nuestro).** El emblema en su **forma animal** (su fila de «Personajes» de clase «emblema», forma
«animal»: hoy una por área), **de cualquier talla**, desde que nace: el protector va a recibirlo al sitio donde nace
(antes del parto o la eclosión, que lo esperan), es lo primero que ve y desde entonces lo lleva en su estela (su guardia).
**La forma humana** (decisión nuestra, a confirmar con Berón): es la primera nacida de la puesta o la camada, ya crecida;
sigue su jornada entera (Residencia, comedor, clases) y en su tiempo libre descansa a la vista en su aposento (ya no se
esconde, `application/maestros.ts`). Los animales que nacen en cada ciclo son los que van con el protector.

| Área | Emblema | Protector | Dónde nace (lo recibe) | Adulto |
| --- | --- | --- | --- | --- |
| 1 | el cerdo (217 m al nacer) | el Wendigo (R9; antes la anaconda) | de rodillas en su anillo, la mano tendida bajo la esfera de agua | ~800 m |
| 1 · sabana (K7) | el pangolín terrestre (116 m al nacer) | el deinoterio | junto a su madriguera (`MADRIGUERA_PANGOLIN`); va bajo su vientre | 388 m |
| 1 · Polo del dragón (*propuesta nuestra*) | la morsa (877 m al nacer) | el dragón de hielo | su esfera, sobre la ronda del dragón al sur; va por fuera, junto a su cabeza, también cuando él se sienta en su témpano | 2 328 m |
| 1 · Sabana nueva (*propuesta nuestra*) | el pangolín terrestre (116 m al nacer) | el dragón de la sabana | desde 2026-12-27, el lago del Comandante del Agua ([comandante-colosal.md](comandante-colosal.md)); el dragón la recoge al norte de su ronda; va junto a su cabeza | 388 m |
| 2 · nave | el cangrejo herradura (larva 2,7 m) | el kraken | junto al agujero negro | 466 m |
| 2 · fondo | el pez borrón (larva) | el Ichthyotitan | su nido (`NIDO_BORRON`) | 233 m |
| 3 · reino | la abeja | el dragón | su esfera | 8,3 m |
| 3 · isla | la paloma bravía (pichón) | el Quetzalcoatlus | su nido en la isla (`NIDO_PALOMA`) | 256 m |

**El registro común** (`fauna/application/guardias.ts` `PAREJAS`, una pareja emblema–protector por emblema en forma
animal: su protector, dónde nace (`nace()`), su talla al nacer y de adulto y su ancho). Cambiar el protector de un
emblema (la anaconda podría pasar a la segunda área del 1) es cambiar su `protector` aquí; la prueba lo revisa con la
guardia del nuevo. `recepcionDe` dice dónde y cuándo lo recibe (`recibe` de `fauna/domain/guardia.ts`: el momento de su
ronda en que pasa más cerca de donde nace); `aprendizDe(emblema, largo, atras)`, su estela a cualquier talla.

**En su estela** (`fauna/domain/guardia.ts` `enEstela`, puro): sigue la línea por la que nada o vuela su protector
(`Guardia.linea`), una distancia fija detrás medida a lo largo de ella: detrás de lo último de su cuerpo, más
`MARGEN_APRENDIZ` (30 m) y su medio largo, y `atras` m más si van varios en fila (los cerdos del 1); si algo le estorba,
se aparta a un lado lo justo. Lo último de su cuerpo solo cuenta las bolas que están junto a la línea (a lo ancho): la
anaconda enroscada tenía bolas lejos de su estela que echaban al cerdo 800 m atrás. El kraken tiene la suya
(`Guardia.estela`, de `domain/kraken.ts` `aprendizDelKraken`, la misma en la prueba y en la escena).

**La prueba común** (`fauna/application/guardias.test.ts`): recorre los emblemas en forma animal de los censos de
**todos** los santuarios y falla si alguno no tiene su pareja (un emblema futuro también); cada uno con un protector de
«Personajes» con guardia (uno por protector); que su protector pase a menos de `RECIBE_MAXIMO` (1,5 km) de donde nace; y,
recién nacido, a la talla media y de adulto, en un ciclo de su protector (`revisaAprendiz`): que se mueva más de 1 km, que
nunca esté a menos de 30 m de él ni a más de `JUNTO_MAXIMO` (1,5 km, piel a piel) y que no atraviese nada.

**En escena.** **La nave del 2** (`src/s2-emblema.ts`): el kraken va a recibirlo, la larva nada hasta él y crece en su
estela (arriba). **El 1** (`src/sanctuary-one.ts`, `src/adapters/three/s1-anaconda.ts`): la anaconda ya no mete la
cabeza en el globo; a `RECIBE_ANTES_S` (7 min) del parto (`vaARecibir`) entra por el canal hasta el pie de la boquilla y
lo espera en el agua (`RECIBE_LECHON`, el parto la espera); los cerdos en forma gigante, en sus tramos de guardia y de
nado, van en la estela de la anaconda en fila ([cerdo-gigante.md](cerdo-gigante.md)). **Queda (J3b)**: dibujarlos en el
fondo, el reino y la isla (hoy, solo la prueba) y la evolución de los emblemas (J5, Berón).

## Los guardianes de la segunda parte (D163, B2 y B4)

Los dos, a la talla de los protectores (`escalaProtector`), con su ronda calculada de lo que guardan (la misma
`planRonda` del dragón, `aerial-sanctuary/domain/dragon.ts`, que ahora dice qué hace al batir, al deslizarse y al
descansar), su sitio en el Mapa (`PROTAGONISTAS`, `ligado-s23.ts`) y su fila en Personajes (clase «Protector»).
Sus cuerpos: `fauna/data/morfologia/guardianes.ts`.

**El Quetzalcoatlus, guardián de la isla del 3 (B2)** (`data/quetzalcoatlus.ts`, prueba `quetzalcoatlus.test.ts`,
dibujo `adapters/three/s3-dragon.ts` con sus opciones de volador). El pterosaurio *Quetzalcoatlus northropi* tal cual,
sin rasgos de dragón: pico de ~2,5 m sin dientes, cuello de ~3 m, alas de membrana de un solo dedo (el cuarto) con el
metacarpo largo y tres deditos con garra, sin patas delanteras aparte, cola corta, picnofibras claras (color: nuestro).
Real: 10,5 m de alas y 250 kg (Witton et al. 2010; Paul 2002); el largo, ~7,5 m de pico a cola (nuestro: Q. lawsoni,
3,5 m según Paul 2022, por la razón de sus alas). A ×478: 3,57 km de pico a cola y 5 km de alas. Ronda bajo las nubes
de la isla, a 600 m de la escena (5,4 km a la escala 1:9 de sus alturas), alrededor de las columnas y rotores de los
molinos de la isla, sobre la franja de las aves (la fragata sube a ~4 km): ninguna ave llega a una columna sin cruzar
su ronda (lo que D143 le daba al dragón antes de subir al reino, D152). Bate corto y gira casi plano (el cielo de la
isla es bajo para sus alas): ni las puntas tocan las nubes ni el mar, y la prueba lo mira en todo su día.

**El Ichthyotitan, guardián del fondo de la fosa del 2 (B4)** (`data/ichthyotitan.ts`, prueba `ichthyotitan.test.ts`,
dibujo `adapters/three/s2-ichthyotitan.ts`, en `src/fondo-hadal.ts`). *Ichthyotitan severnensis*, ictiosaurio del
Triásico final de ~25 m (Lomax et al. 2024, PLOS ONE 19(4): e0300289), el mayor reptil marino conocido, más que el
megalodón: cuerpo de pez hondo, hocico largo, cuatro aletas y la cola con su aleta vertical. A ×143. Nada con la cola
(Strouhal 0,3: ~0,1 Hz; Taylor et al. 2003) a aletazos y deslizamientos (Weihs 1974) y descansa derivando más arriba.
Ronda la cuenca por encima de sus paredes, alrededor de todos los sitios del fondo y del emblema adulto entero. **En la
oscuridad se le ve por el plancton que enciende al rozarlo** (nuestro, con la bioluminiscencia real de la escena): un
contorno azul tenue que la turbidez no apaga. Licencias: un ictiosaurio respiraba aire (no viviría a 7 434 m); su talla
y que guarde, ficción. Su sitio en el Mapa: «El guardián: el Ichthyotitan» (`fondo-hadal:guardian`), en medio de la
cuenca, desde donde se le ve arriba.

## Los emblemas de la segunda parte (D163, B1 y B3)

Con la escala de los emblemas (×776) y su vientre puro y probado (`data/emblemas-segunda-parte.ts`, `VIENTRE_PALOMA`,
`VIENTRE_BORRON`, en `fauna/domain/vientres.test.ts`); sus cuerpos en `fauna/data/morfologia/guardianes.ts`.

- **La paloma bravía** (*Columba livia*), emblema de la isla del 3: la primera ave domesticada (≥ ~5 000 años),
  mensajera, comida y plaga a la vez. El cuerpo de la paloma nival de la librería (mismo género y talla) con el plumaje
  de la bravía (gris azulado, cuello verde iridiscente, barras negras, patas rojas). El adulto (33 cm: 256 m) está posado
  en la orilla, ladera abajo de la llegada de la isla, con su ficha en el Mapa y su fila en Personajes.
- **El pez borrón** (*Psychrolutes marcidus*), emblema del fondo de la fosa del 2: tal como es en su agua (cabeza grande,
  cuerpo de renacuajo, carne gelatinosa); «el animal más feo» solo fuera de ella. Licencia: vive a 600–1 200 m, la fosa
  tiene 7 434 m. El adulto (30 cm: 233 m) flota sobre el sedimento al este de la compuerta (sitio del Mapa
  `fondo-hadal:borron`), en la oscuridad: se le ve con los focos o la «Luz».

**Sus vientres, dibujados (T128).** Las fases de cada nido (`FASES_PALOMA`, `FASES_BORRON`, cada una con lo que se ve,
su lugar del vientre y su fuente) cubren el ciclo de su vientre; el reloj de la escena va por tramos
(`fauna/domain/vientre.ts` `kDeReloj`, `faseEn`: el huevo deprisa, la eclosión despacio, ≥ 8 s, y el crecimiento
deprisa; ~70–75 s por ciclo). Pruebas: `data/emblemas-segunda-parte.test.ts` y `fauna/domain/vientres.test.ts`.

- **La paloma** (`NIDO_PALOMA`, `pichonPaloma`; dibujo `src/s3-nido-paloma.ts`): un risco de basalto en la orilla, junto
  a la adulta, con su repisa a 120 m y un hueco encima (el vientre) donde está el nido de ramitas (156 m) con su huevo
  blanco (30 m; la puesta real es de dos, aquí uno). El último día se ve la grieta y el huevo se mece (el diente de
  huevo); nace: el pichón (47 m, con plumón amarillo) sale del nido a la repisa entre las cáscaras; crece en la repisa
  (con la leche de buche de sus padres), a la mitad cambia el plumón por el plumaje de la bravía, y a los ~30 días vuela
  y deja el nido vacío. Licencia (D145): de verdad el pichón sigue en el nido hasta volar.
- **El pez borrón** (`NIDO_BORRON`, `larvasBorron`; dibujo `src/s2-nido-borron.ts`): junto al flanco del adulto, que lo
  guarda, un montón de 1 800 huevos rosados de ~3 m (miles, como los nidos de *P. phrictus*, Drazen et al. 2003);
  al eclosionar palidecen y se mueven; las larvas (~8 m) salen nadando hacia arriba y se dispersan, la del emblema se
  queda rondando el nido y crece fuera hasta 233 m; las cáscaras se deshacen. En la oscuridad: con los focos, la «Luz»
  o la Ecovisión (la cría da eco).
- **Sus formas humanas** (H9; `fauna/data/morfologia/criatura-humana.ts` `PALOMA_HUMANA`, `BORRON_HUMANO`; planes en
  `plan-humano.ts`; galería `?morfologia=paloma-bravia&humano`): la paloma con el pecho gris abombado, la cabeza
  pequeña con pico, cera e iris naranja sobre su cuello iridiscente, los brazos de sus alas con las remeras y las dos
  barras negras, la cola con su banda y las piernas rojas de cuatro dedos; el borrón como es en su agua, la gran cabeza
  sin cuello con los ojos grandes y la boca de labios gruesos, las pectorales anchas bajo los brazos nuevos y las piernas
  de su cola, cada una con un lóbulo de la caudal.

![T128 en vivo (iPhone 13): arriba, el nido de la cornisa de la paloma: el huevo, nace y sale, el pichón en la repisa, la joven ya emplumada; abajo, el nido del pez borrón junto al adulto: los huevos, las larvas que salen nadando, el nido deshecho (con luz de prueba: la fosa está a oscuras)](../screenshots/t128-nidos.jpg)

**Las conductas del cangrejo herradura adulto del fondo (D9, T128) se quitaron en K1** (Berón 2026-12-15 16:55: «el
cangrejo debería quedarse dentro de la nave»): el adulto vive con el kraken, en la nave. Lo aprendido (ara el sedimento,
se entierra, nada boca arriba y se endereza con el telson; Botton 1984, Chabot et al. 2004, Vosatka 1970) queda en la
historia de git (`domain/limulo-fondo.ts`) por si vuelve a hacer falta.

## La segunda área del 1: la sabana del Serengeti (K7, B6; nuestro, propuesto a Berón)

Berón, 2026-12-15 22:47: «la idea de separar sanctuary1 en áreas sería tener el área polar y un área más representativa
de la tierra, quizás la sabana africana? O la selva amazónica? O la India?». Sustituye a la tundra de Wrangel de K5 (el
mamut y el lemming: [santuario1-tundra.md](santuario1-tundra.md), retirada).

- **Protector: el deinoterio** (*Deinotherium bozasi*), un gigante real extinto **de la región**: vivió en el este de
  África (en la garganta de Olduvai, en el borde del Serengeti) hasta hace ~1 millón de años, junto a los primeros
  humanos; ~3,6 m a la cruz y ~9 t, con sus colmillos de la mandíbula de abajo curvados hacia abajo y atrás (Larramendi
  2016). Sorprende (no es un elefante: otra familia, Deinotheriidae) y no repite al mamut. A la talla de los
  protectores: 7 m × 510 = 3,57 km. Ronda la sabana alrededor de todo lo que hay en ella.
- **Emblema: el pangolín terrestre** (*Smutsia temminckii*), para concienciar: **el mamífero salvaje más traficado del
  mundo** (escamas y carne; las ocho especies en el Apéndice I de CITES desde 2017), el único mamífero de escamas. Nace
  en su madriguera tras ~139 días (su vientre, D145) y el deinoterio lo recibe y lo lleva bajo su vientre (K2; de verdad
  la cría sale montada en la cola de su madre). A ×776: 116 m al nacer, 388 m de adulto (cabeza y cuerpo).
- La anaconda se queda en el santuario de hielo (nada su anillo por el mar y recibe al cerdo).

El bioma es **datos** (`sanctuary-one/data/segunda-area.ts` `AREA2_S1`): si Berón prefiere la selva amazónica o la
India, se escribe otro archivo como `sabana-serengeti.ts` y se cambia esa línea. Todo, con fuentes y capturas:
[santuario1-sabana.md](santuario1-sabana.md).

## Esculpidos (B8)

Berón, 2026-12-15: «¿los dinosaurios han sido hechos a detalle?». Los cuatro de la segunda parte ya no se ven como sus
bloques: su esqueleto de la librería (`guardianes.ts`, el que mueven sus gestos y miden las pruebas de talla) va oculto
y encima lleva su **escultura** (`fauna/domain/escultura.ts`, pura y probada; datos y fuentes en
`fauna/data/morfologia/esculturas.ts`, prueba `esculturas.test.ts`; dibujo `adapters/three/esculpido.ts`), al nivel del
kraken: **tubos** (lofts) por sus huesos con su sección a lo largo, **membranas** entre dos bordes, **láminas** (crestas y
aletas con su contorno) y ojos; los tubos que cruzan huesos y las membranas se rehacen en cada fotograma con sus gestos
(búferes reutilizados), lo demás cuelga de su hueso. Materiales con textura de lienzo (color y relieve) y contrasombreado
en los vértices. Tallas, rondas y escalas, las mismas (la figura no cambia de escala).

| Animal | Lo que tiene (real, con fuente en `esculturas.ts`) | Nuestro |
| --- | --- | --- |
| Quetzalcoatlus | Pico recto sin dientes, en punta, con su vaina de queratina y la mandíbula igual de larga; cráneo alto atrás con cresta baja; cuello largo y rígido (un hueso); tronco corto; ala de membrana del cuarto dedo, con el pteroide y su propatagio delante del brazo y tres deditos con garra; patas atrás en vuelo; pelusa de picnofibras y actinofibrillas en la membrana | Colores (pelo claro de cigüeña, membrana parda, cresta roja); la membrana llega a media tibia (no al tobillo) para que las patas atrás no la estiren en un triángulo; en vuelo la cabeza casi en línea con el cuello (`GIROS_VUELO_QUETZAL`) |
| Ichthyotitan | Un solo cuerpo de pez del hocico largo a la cola; aleta caudal vertical y semilunar con la columna doblada hacia su lóbulo de abajo; aleta dorsal; cuatro aletas (las de delante, mayores); ojos grandes en su anillo esclerótico; sin dientes; lomo oscuro y vientre claro (Lindgren et al. 2018) | El ojo de 50 cm (escalado de Temnodontosaurus); en la fosa, su contorno brilla azul (el plancton, ya antes) con un brillo de silueta en el sombreado |
| Paloma bravía | Gris azulado, cuello verde y morado iridiscente (película fina: Yin et al. 2006, el material de iridiscencia), dos barras negras y primarias oscuras en el ala plegada, banda negra al final de la cola, ojo naranja, pico oscuro con su cera blanca, patas rojas con cuatro dedos | Posada con el cuello alto y la cabeza horizontal (`GIROS_PALOMA_POSADA`, sobre su «calma») |
| Pez borrón | Como es en su agua: cabeza grande y redonda (casi la mitad), cuerpo de renacuajo, cola fina; piel suelta rosada y gris; ojos grandes y oscuros; boca ancha; pectorales anchas | La forma de la boca; como antes, en la fosa solo se le ve de cerca con focos o la «Luz» |

Triángulos: 3 800–5 500 cada uno (la prueba pide ≤ 8 000); no hizo falta LOD. Capturas:
`docs/screenshots/b1-paloma-bravia-isla.jpg`, `b2-quetzalcoatlus-isla.jpg`, `b4-ichthyotitan-fondo.jpg` (en vivo, de cerca y
de lejos) y `b3-pez-borron.jpg` (aparte, iluminado: en la fosa casi no se ve).

**B8 (2026-12-16), el cangrejo herradura, no una mantarraya.** Berón: «el emblema de la nave me ha parecido que se veía
más bien como una mantarraya». Su escultura (`esculturas-limulo.ts`, J1) era una sola cúpula que se afilaba atrás, sin
nada debajo. Ahora, con su anatomía (Shuster, Barlow y Brockmann 2003; Battelle 2006): el **prosoma en herradura**
(redondo delante, lo más ancho atrás, el borde de la bisagra recto), su quilla con una espinita, las crestas con los
**dos ojos compuestos** laterales y los **dos ocelos** delante de la quilla, las **espinas genales**; la bisagra y el
**opistosoma** más estrecho y hexagonal con sus **seis espinas móviles por lado** (cada una en su hueso), las fijas entre
ellas y las tres del medio; el **telson**, una espina tan larga como el cuerpo; y **debajo**: los quelíceros, **cinco
pares de patas** plegadas bajo el prosoma (cuatro con pinza, las empujadoras con su flabelo) y **cinco pares de
branquias en libro** que laten al nadar. Su ancho, el real (0,45 de su largo, `ANCHO_LIMULO`). La larva y el joven
también van esculpidos (`s2-emblema.ts`): **el joven nada boca arriba** (real) y crecido va del derecho, como anda por el
fondo. ~6 800 triángulos (prueba ≤ 7 000). Nuestro: las patas no se mueven con el gesto (dibujadas en el prosoma: el giro
de la coxa las sacaba por el caparazón). Captura: `docs/screenshots/b8-deinoterio-pangolin-limulo.jpg` (abajo a la
derecha, en la galería: por arriba y por debajo).

**Los tubos ya no se retuercen** (B8): cada anillo lleva el lado del anterior (transporte paralelo); antes, donde un tubo
se ponía vertical (una pata) el lado cambiaba de referencia y el tubo se estrangulaba, como roto por las rodillas.

## El maestro que entra: el gusano de Pompeya

El cangrejo herradura deja su sitio de maestro; para no bajar de 14 entra **el gusano de Pompeya** (*Alvinella
pompejana*), en «Resistir lo imposible» ([maestros-s2.md](maestros-s2.md)).

## Las portadas: una por área, con su guardián (A7; Berón 2026-12-15)

> Berón, 2026-12-15 05:35: «actualizar las imágenes para que representen mejor a los sanctuarys, imagen por área de
> sanctuary». Antes (00:16): el dibujo conserva su tamaño, centrado, y el guardián va en el margen grande que lo rodea.

![Las portadas nuevas en vivo (iPhone 13): el 1, la nave, la planta y el fondo del 2, el reino y la isla del 3](../screenshots/portadas-areas.png)

Cada área tiene su dibujo (`src/ui/loading-pictures.ts` `PORTADAS`, SVG 360 × 300) y el guardián de su parte
alrededor (`src/ui/loading-guardians.ts`); el rótulo dice el santuario y el área. Prueba: `loading-pictures.test.ts`
y `loading-guardians.test.ts` (cada área de cada santuario jugable con portada y guardián; cada compuerta del 2 con la
suya: `DESTINOS_COMPUERTA_AREA` no compila sin ella).

| Santuario · área | Dibujo | Guardián |
| --- | --- | --- |
| 1 · el santuario de hielo | casquetes, mar, edificios-árbol con tronco de agua, pisos y frutales, el globo de agua con el feto del cerdo, el cerdo en el hielo, aurora | la anaconda |
| 1 · la sabana del Serengeti (K7) | la llanura dorada al amanecer, acacias de parasol, un kopje con una leona, la migración de ñus y cebras en fila, una jirafa, el río con los ojos de un cocodrilo, la madriguera y el pangolín | el deinoterio, andando por el borde de arriba del marco, con sus colmillos de abajo en gancho |
| 2 · la nave | corte del fondo de la fosa: la esfera excavada y llena de agua, la compuerta de arriba y la de la planta, el Sol y los planetas con sus pisos, el agujero negro con el huevo del cangrejo, el kraken en la cúpula | el kraken |
| 2 · la planta nuclear | la caverna con bóveda de hormigón y bulones, la piscina del TRIGA con su luz de Cherenkov, la viga, el péndulo de Foucault, la esclusa, el trébol | el kraken (**nuestro**: la planta es de la parte de la nave, D163) |
| 2 · el fondo de la fosa | 7 434 m: nieve marina, la compuerta en el fondo, el pez borrón, anfípodos, el cangrejo adulto, Doménica con la luz de sus ojos, el contorno del Ichthyotitan en el plancton | el Ichthyotitan (cuerpo de pez hondo arqueado sobre el dibujo, cola semilunar por el lado, hocico con dientes y ojo con su anillo, plancton azul) |
| 3 · el reino de las nubes | a 40 km, cielo casi negro sobre el mar de nubes, molinos-árbol con rotor y pisos, la esfera de la abeja con la abeja agarrada, la torre del lanzacohetes con la Starship | el dragón de nubes |
| 3 · la isla | Galápagos bajo las nubes: columnas que suben del mar a las nubes con sus frutales, la caída de agua a su torre, la isla volcánica, opuntias, iguana marina, la paloma bravía | el Quetzalcoatlus (posado en el borde del marco, alas de membrana por arriba y por los lados, cuello largo y pico con cresta) |
| 6 · la órbita | la Starship, la ISS y un asteroide sobre la Tierra (sin cambios) | ninguno aún |

Cuándo se ve: al cargar el santuario, la del área donde empieza (el 3: la zona de la partida, `?zona=` o el reino); al
cambiar de zona del 3, la de la zona de destino mientras recarga; al cruzar una compuerta del 2, la de la planta o el
fondo mientras se carga su escena (al menos 1,2 s, `CompuertaHostSetup.cargando`/`cargado`). Colores, licencia.

## Código

`fauna/domain/emblema.ts` (la escala), `aerial-sanctuary/domain/limulo.ts` y `domain/kraken.ts` (puros, con pruebas),
`data/emblema-s2.ts` (sus sitios y el Mapa; perezoso, porque `montana.ts` lo importa mientras carga), `fauna/domain/vientre.ts` y `vientres.test.ts` (la regla de los vientres, D145), `src/s2-emblema.ts`
(el dibujo y la cinemática), `src/s2-kraken.ts` (el kraken nadando su ronda), `data/ronda-kraken.ts` (su ronda), `fauna/domain/guardia.ts` y `fauna/application/guardias.ts` (la guardia de todos los protectores y sus emblemas, K2), `cinematicas/data/cinematicas.ts`
(`limulo-nace`).

Queda: el emblema y el protector de los santuarios 4–6 (a la talla de la anaconda, D134); que la forma humana del emblema nazca con el primero que sale
(hoy ya está).


## O (2026-12-16): con su guardián, bailando y nacidos de esferas

Berón (17:37): «el emblema del fondo marino no viaja con el guardián… ¿tenemos un guard?… los guardianes son las
criaturas hechiceras de más alto nivel… muy amigables y juguetonas… sus guardias deberían ser como bailes… y juegan con
los emblemas cuando se les unen… Todos los emblemas deben nacer de esferas… [sin forma humana ni jornadas] de momento
pasarán en su forma animal jugando con el guardián de su área».

- **En la escena, en su estela** (O1): cada escena coloca a su emblema con `enLaEstela` (`fauna/application/guardias.ts`,
  la estela que vigila `guardias.test.ts`, guardada por talla); `src/emblemas-en-escena.test.ts` exige a cada emblema de
  «Personajes» su escena y que esta use esa estela. Antes el pez borrón y la paloma adultos estaban quietos junto a su
  nido y las abejas cumplían su jornada.
- **Bailes** (O2, nuestro): `BaileRonda` en `aerial-sanctuary/domain/dragon.ts`: olas arriba y abajo (`alto`, `ondas`
  por vuelta), barridas hacia fuera (`fuera`; nunca hacia dentro, donde está lo que guarda) y toneles (`giros` cada
  `giroS` s), suaves al empezar y acabar la ronda. Dragón: `baileDe(largo)` (olas de 8 % de su largo, barridas de 15 %,
  un tonel por minuto); Quetzalcoatlus: olas de 2 % y sin toneles (las alas tocarían las nubes); Ichthyotitan: olas de
  60 m, sin barridas ni toneles (su cuenca y las paredes no dejan más). La guarda de cada protector lo comprueba.
- **Bailes mientras recorren** (O10, Berón 19:18: «el baile es mientras se mueven por el mapa rodeando al santuario, no
  es un baile estático en un lugar»; nuestro, cada uno a su modo realista): todos bailan a lo largo de su ronda, y la
  guardia registrada de cada uno (`guardias.ts`) lleva su baile, así que la prueba común comprueba que bailando no
  atraviesa nada y su emblema sigue en su estela.
  - *Anaconda* (`domain/anaconda.ts` `BAILE_ANACONDA`, `ondulaAnaconda`, `alzaAnaconda`, `anilloBailando`): nada por
    ondulación lateral (real: la serpiente se desliza por la S que traza), su S ancha y lenta, 5 olas por vuelta y hasta
    180 m **hacia fuera** de su anillo (dentro, los árboles y los icebergs a ras); su cuerpo se mide por ese camino
    (`estiraAnaconda`: tan larga como es). Cuatro veces por vuelta alza la cabeza una cabeza de alto, a nivel (D28), el
    cuello subiendo en cuatro cabezas; al dejar el anillo (canal, orilla) la S se apaga en 200 m y la cabeza se
    zambulle en 1 s. Escena: `s1-anaconda.ts` `caminoBailando`.
  - *Kraken* (`domain/kraken.ts`): cada 40 s una voltereta entera alrededor de la línea de su ronda en 8 s
    (`VOLTERETA_KRAKEN`), del manto a los brazos (el giro corre por él a 600 m/s); girando alrededor de su línea nada
    de él se aleja de ella (su ronda ya le deja sitio). Solo nadando (quieto o acechando, no). Su chorro cambia de ritmo
    (`relojPulso`: pulsos de ~4 a ~11 s en un ciclo de 55 s; su velocidad media no cambia).
  - *Deinoterio* (`segunda-area.ts` `rondaGigante`): a pie, sin olas: se abre hacia fuera y vuelve (20 % de su largo,
    4 por vuelta), trota y afloja (± 40 % cada 16 s; sus patas, por lo andado) y cada 45 s alza la cabeza y la trompa
    9 s, balanceándola (`trompaAlzada`, `poseDeinoterio(…, alza)`).
  - *Dragón, Quetzalcoatlus, Ichthyotitan* (`BaileRonda`): todos con trote (`trote`, ± 35 % cada 20 s). Dragón, olas de
    12 % de su largo; Quetzalcoatlus, olas de 6 % solo hacia abajo (`olaSolo`: el ala alabeada casi toca las nubes);
    Ichthyotitan, olas de 12 % solo hacia arriba (debajo, las paredes) y sin barridas (alrededor de su cuenca pequeña su
    cría se quedaría lejos).
- **Juego** (O2, nuestro): el emblema gira en espiral alrededor de su sitio en la estela (`JUEGO`: una vuelta cada 24 s,
  a 0,6 de su largo; a los lados y por encima y debajo; por tierra solo a los lados), un poco más atrás para no tocarlo.
  El cerdo no (va en fila tras la anaconda) y el cangrejo apenas (0,08: la nave está llena).
- **La estela, siempre y al reloj de su escena** (O11, revisión en el navegador): la estela (`domain/guardia.ts` `enEstela`)
  muestreaba un ciclo y volvía a él (`t mod ciclo`); como la ronda del dragón, del Quetzalcoatlus, del Ichthyotitan y del
  deinoterio no se repite en su ciclo, pasado el primero el emblema volvía a la línea de entonces, a kilómetros de su
  guardián. Ahora una línea que no se repite se recorre hacia atrás desde el mismo `t` (`estelaViva`); la que se repite
  (la anaconda) sigue con su ciclo. Y la guardia en ronda va al reloj de su escena (`estadoDragon(R, t)`, antes un ciclo
  por delante: el Ichthyotitan dibujado y el que seguía el pez borrón estaban en lados opuestos de la cuenca); antes de
  t = 0 ya estaba en su ronda. El kraken: su estela deja sitio a sus volteretas enteras y al juego de su cría
  (`ESTELA_KRAKEN.margen` 100 m). La guarda común lo mira también ciclos después (`guardias.test.ts`).
- **El cuerpo, en su punto** (O11): el gesto «volar» de la galería alza el cuerpo 1,2 largos sobre el suelo; en la estela
  la paloma (y el pichón, y el pez borrón) se baja eso (`FiguraMorfologica.altura`): iba ~300 m por encima de su sitio.
  «Ir» a la paloma (Mapa y «Personajes») lleva junto a su cuerpo, fuera de sus alas (1,5 de su largo).
- **Esferas** (O3): `src/adapters/three/esfera-vientre.ts`, común: membrana translúcida que respira y brilla un poco;
  al nacer se abre y se desvanece. Pez borrón (40 m de radio, sobre el sedimento), paloma (70 m, en el hueco de la
  cornisa, con el huevo dentro) y pangolín (sobre el suelo de la sabana; la madre pangolín ya no está: le hace de madre
  el deinoterio, K2).
- **Sin forma humana ni jornada** (O4): `FORMA_HUMANA_EMBLEMAS = false` en `fauna/domain/emblema.ts`.

## O14 (2026-12-16): caras felices y baile juguetón

Berón (21:07): «he ido al fondo marino y no he visto que guardián baile, no parecía divertirse, quizás deberíamos darle
más expresión a las caras de los guardianes y emblemas para poder reconocer lo que sienten… con un tipo de sonrisa». Sus
modelos: el delfín y el perro (corre feliz de un lado a otro, da vueltas, la reverencia de juego y vuelve a ella).

![El Ichthyotitan sonriendo en la fosa: la comisura que sube tras el ojo, la boca abierta y el ojo que sonríe](../screenshots/caras-ichthyotitan-sonrisa.jpg)
![El Ichthyotitan a mitad de una vuelta, de lado, con las aletas recogidas](../screenshots/caras-ichthyotitan-vuelta.jpg)

- **La expresión común** (`fauna/domain/expresion.ts`, pura, `expresion.test.ts`): cada emoción (`calma`, `alegria`,
  `juego`) da su cara (comisura, boca abierta, ojos que sonríen, ceja, ritmo de parpadeo; `caraEn`, `mezclaCara`) y las
  señales del cuerpo que juega (`juegoEn`: la cola, la reverencia, la vuelta). Un guardián en su ronda juega; descansando,
  calma (`emocionDeRonda`). La cara de un gigante se exagera con su talla (`exageraCara`: ×1 hasta 10 m, ×2,3 a 3,6 km,
  nunca más de ×3). Dónde va la cara sale de sus huesos (`anclasCara`: los `ojo-*`; la boca a cada lado de la
  `mandibula`, de la punta a la comisura, o de frente entre las dos mandíbulas de un insecto).

  | Lo que hace | Etiqueta | Fuente |
  | --- | --- | --- |
  | La «sonrisa» del delfín: la línea de su boca sube hacia atrás (anatómica, no una emoción) | real | Wikipedia (delfín mular); Kuczaj y Eskelinen 2014 |
  | La reverencia de juego del perro, que invita a jugar y se repite | real | Bekoff 1977 (*Science* 197); Bekoff 1995 (*Behaviour* 132) |
  | La cara de juego: la boca abierta y relajada | real | van Hooff 1972; Fox 1970 (*Behaviour* 36) |
  | Contento, el perro menea la cola más hacia la derecha | real | Quaranta, Siniscalchi y Vallortigara 2007 (*Curr. Biol.* 17) |
  | La sonrisa que llega a los ojos (mejillas que suben) | real | Ekman, Davidson y Friesen 1990; DogFACS (Waller et al. 2013) |
  | Las carreras locas y las vueltas del perro contento («zoomies») | real | Wikipedia |
  | Los números de cada emoción, la exageración y que un ictiosaurio o un pez sonría | nuestro | — |

- **Una sola cara para todos** (`adapters/three/cara-expresiva.ts`, `caraDeFigura`; prueba
  `cara-expresiva.test.ts`): en sus propios huesos, a cada lado de la mandíbula una línea de boca (labio de arriba y de
  abajo) que con la sonrisa se curva hacia arriba tras la comisura (como el delfín) y al jugar se abre por delante; en
  cada ojo un párpado que parpadea, una mejilla que sube y el «∩» del ojo que sonríe. Las líneas se pegan a su piel (un
  rayo desde fuera, una vez, contra la escultura o sus bloques). Donde está oscuro (la fosa) las líneas brillan como su
  plancton. Los doce: anaconda, cerdo, deinoterio, pangolín, kraken (solo los ojos: no se le ve boca, D164), cangrejo
  herradura (solo los ojos: su boca está debajo), Ichthyotitan, pez borrón, dragón, abejas, Quetzalcoatlus y paloma.
  Los emblemas juegan en la estela de su guardián (`juego`); recién nacidos, alegría; dentro de su esfera, calma.
- **El baile del Ichthyotitan, juguetón** (`BaileRonda.crestas`, `domain/dragon.ts`; nuestro): sus olas, 8 por vuelta (antes
  5); en una cresta sí y otra no da una **vuelta entera** sobre su eje con las aletas de delante recogidas a los lados
  (`pliegue`: su alcance baja a un quinto, así cabe sobre las paredes aun sin la ola), y en las otras, pasada la cresta,
  la **reverencia**: la cabeza baja y la cola sube 0,12 rad (`cabeceo`; lo que deja el techo de la calma). Su cola menea
  sobre el nado (la del perro, a su talla por Froude: un meneo cada ~15 s). La guardia lo comprueba: `puntosDragon`
  lleva el cabeceo y el pliegue, y `ichthyotitan.test.ts` pide vueltas y reverencias en cada ronda y ninguna aleta ni
  vientre contra las paredes en tres días. Los demás guardianes ya tenían su golpe juguetón (los toneles del dragón, las
  volteretas del kraken, la cabeza alzada de la anaconda, la trompa del deinoterio); la reverencia y la carrera del perro
  en todos, fase 2 (O15).
- **Fase 2** (O15): la personalidad de cada especie (el gato ronronea, se acerca despacio y se frota…).

## O16 (2026-12-16): cerca de su guardián, y con él desde el Mapa

Berón (21:41): «los emblemas deben estar CERCA… en el Mapa seleccioné el emblema (la abeja) y me teletransportó al piso
de la Residencia y no vi a la abeja cerca… el jugador se teletransporta cerca del personaje y lo SIGUE hasta que use el
stick… quizás el stick toma un color especial o muestra un icono o palabra en su centro… [en el fondo] el botón con el
mensaje para abrir la escotilla… solo debe mostrarse en un radio de la escotilla».

- **A su costado** (nuestro): ya no en la estela (detrás de la cola de un guardián de ~3,6 km: la abeja iba a ~1 km del
  dragón, el pangolín a ~1,4 km del centro del deinoterio), sino junto a su cabeza (`fauna/domain/guardia.ts`
  `alCostado`): a su izquierda, a nivel, a `MARGEN_APRENDIZ` (30 m) más su juego de la piel; si un brazo o el cuello
  pasa, un poco más fuera por ese lado (lo justo, sin saltos). La cabeza es la bola más adelantada (en tierra, de las que
  pisan: el pie delantero del deinoterio, porque su trompa sube y baja); el guardián en puntos (el dragón, el
  Quetzalcoatlus, el Ichthyotitan) da su `grosor`. Cada pareja guarda su lado (`PAREJAS[…].costado`, hallado una vez con
  `aSuCostado`: izquierda, derecha, encima, debajo o delante, el primero que no atraviesa nada): el pangolín, el pez
  borrón, la abeja y la paloma a la izquierda; el cangrejo **delante del manto** (`porLaPrimera`: los brazos del kraken
  barren todo alrededor), por el kraken tal como lo tiene su escena (`juntoAlKraken`; antes su estela seguía la ronda
  aunque el kraken fuera a la cuna: O12a). El cerdo sigue en fila tras la anaconda (`enFila`: ya a 40–80 m de su piel).
- **La guarda**: `juntoMaximo(largo)` = 2 × 30 m + 1,5 × su talla, de piel a piel (la abeja, 72 m; el pez borrón, 409 m),
  en `guardias.test.ts` (cada talla, y ciclos después) y en `src/emblemas-en-escena.test.ts` (lo que coloca cada escena:
  `enLaEstela`, y el cangrejo con el kraken en 24 puntos de su ronda).
- **Seguir desde el Mapa** (`tasks/application/seguir.ts`): `Seguimiento` guarda el hueco con él al aparecer (`empezar(…,
  yo)`, `fijar`) y cada fotograma da dónde va ella (`en`), así va con él aunque vuele a 300–600 m/s (antes solo volvía a
  aparecer al alejarse 20 m: con el dragón, cada fotograma, y lejos); `lejos` si algo la deja atrás. Lo suelta mover el
  joystick, que mientras tanto se pone ámbar y dice «Siguiendo · mueve para soltar» (`Walker.sigue` → `VirtualStick.sigue`,
  `style.css` `.vs-sigue`). «Personajes» siempre lleva así (ya no solo con teletransporte elegido), en el 1, el 2/3, el
  Sol, el fondo (el pez borrón y el Ichthyotitan, bajo su vientre) y la sabana (el deinoterio y la cría: `SITIO_CRIA`);
  guarda `src/seguir-escenas.test.ts`. En el 2/3, el dragón, el Quetzalcoatlus, el kraken, el cangrejo, la abeja y la
  paloma (sus filas y sus sitios del Mapa) van a ellos donde estén; a las abejas y la paloma se llega por su lado de
  fuera, con su guardián detrás, a la vista. «La abeja» (emblema) va a la primera viva; sin ninguna, a su esfera.
  (Ojo: la fila «La abeja · animal mágico» es la maestra insecto, en su forma humana, y va a su puesto.)
- **El botón de la compuerta del fondo** (`aerial-sanctuary/domain/boton-compuerta.ts`): solo a 22 m de su boca, en 3D
  (antes, en planta y por debajo de 30 m de altura); prueba que no sale en ningún punto de la barrera.

![La abeja junto al dragón, siguiéndola](../screenshots/cerca-abeja-dragon.jpg)
![En la barrera del fondo, sin el botón de la compuerta](../screenshots/cerca-fondo-barrera.jpg)
## O17 (2026-12-16): la tormenta del borde, filtro de cámara y empuje que nunca deja llegar

Berón (21:41), de la ventisca del hielo: «también se ve irreal… mucha nieve a gran velocidad cubriendo toda el área…
quizás un filtro de cámara: aunque no haya una barrera 3D, a medida que se acerca a los límites la pantalla se va
llenando de nieve violenta y el personaje es empujado… mientras más cerca del límite más fuerte el empuje, de modo que
no importa qué tan rápido vaya el personaje nunca pueda llegar a los límites». Su referencia: vetas blancas diagonales,
muy deprisa, que apenas dejan ver los árboles. Una sola implementación para todos (`modules/protecciones`):

- **El empuje nunca deja llegar** (`domain/limite-escalonado.ts`): en la banda, `b²/(1 − b)` (b, lo entrado en ella):
  80 m/s al 90 % (`B_TOPE`) y sin tope después; a cualquier marcha se para antes (`alcanceBorde`), también la más rápida
  del juego (×9 con Impulso ×1,8 y la talla colosal) y 5 000 m/s, con fotogramas de 1/60 o 1/10 s
  (`application/proteccion-viva.test.ts`). Por si acaso, nunca más allá del 98 % de la banda (`radioNunca`) y un
  fotograma largo no la lanza más allá de la calma.
- **Rachas** (`domain/tormenta-borde.ts` `racha`, `conRacha`): el viento se tuerce hasta ±0,85 rad (menos de 90°:
  siempre hacia dentro) y se refuerza o afloja (0,75–1,25).
- **El filtro de cámara** (`adapters/three/tormenta-pantalla.ts`): un cuadro a pantalla completa (una llamada de dibujo,
  sin texturas; invisible en la calma, en su capa 7 para que no salga en los reflejos): vetas en tres capas que corren
  con el viento visto desde la cámara (`filtroTormenta`: de lado cruzan en diagonal; de cara salen del centro) y el velo
  del color de la tormenta, que tapa nada en la calma, 30 % al acabar el aviso y 97 % a donde llega lo más rápido
  (`tapaTormenta`); entra y se va suave (`ProteccionViva.tapa`, ~1 s al salir).
- **Cada uno su tormenta** (`data/protecciones.ts` `tormenta`): el hielo, **nieve** (la ventisca y el «whiteout»: real,
  Wikipedia, Blizzard y Whiteout); la sabana, **arena** pardo-ocre (el haboob, que deja la visibilidad a casi cero: real,
  Wikipedia, Haboob); la isla, **aguacero** gris de las trombas; el reino, **nube** de cristales; el fondo del 2 guarda
  su esfera y le añade su **turbidez** en la pantalla (`fondo-hadal.ts`). Las palabras de la esquina, cortas y por zona
  («Piteraq», «Ventisca», «Ventisca cerrada»; «Polvo», «Tormenta de arena», «Haboob»…). La intensidad y que lo tape todo,
  ficción nuestra.
- **Fuera**: las columnas de remolinos (`TorbellinosVista`), «irreales»; queda la corriente de motas a su alrededor
  (`CorrienteVista`), barata y con profundidad.
- **Guarda**: `src/tormentas-de-borde.test.ts` (cada protección hecha, con su tormenta y su escena que la monta).
- Capturas (iPhone 13): `docs/screenshots/ventisca-medio.jpg`, `ventisca-maximo.jpg`, `arena-medio.jpg`,
  `arena-maximo.jpg`.


## Seis insignias por santuario (Berón 2026-12-27)

> «todos los santuarios deben llegar a tener 6 insignias, y todas son animales que han sido afectados por los humanos,
> los mas afectados en la historia de la humanidad, se deben agregar a los santuarios que tenemos en el modo simulación
> y en el rts».

- **Cuáles** (`modules/insignias/data/insignias.ts`): 48 filas, seis por cada uno de los ocho escenarios de la ley, con
  lo que los humanos les hicieron y su fuente. La principal es la de siempre (el emblema de su área); la selva no tenía.
  La elección es *propuesta nuestra*. Casos flojos: el tiburón duende (UICN: preocupación menor), la
  gamba de las fuentes (la amenaza es a su hábitat) y las cifras de una especie cercana (anfípodo, langosta, delfín).
- **Las del reino, todas voladoras** (Berón 2026-12-27 13:49: «otros voladores que existan o hayan existido y hayan sido
  afectados por los humanos»): abeja, abejorro, mariposa apolo, langosta de las Montañas Rocosas (extinta), **paloma
  migratoria** (extinta en 1914) y **buitre dorsiblanco** (ha muerto cerca del 99 % desde los años noventa, por el
  diclofenaco). Las dos aves (`morfologia/aves-insignia.ts`, con sus conductas) sustituyen a la mariposa de la seda, que no
  vuela, y a la mosca de la fruta. No viven en ningún santuario: son solo insignia, y no son forma del cambio de forma.
- **Las del oasis subterráneo** (2026-12-28): las que viven bajo tierra o en cuevas. El proteo, de su misma región; el
  ajolote, el murciélago moreno, la salangana, el perrito de la pradera y el conejo, de otras. Sus figuras y las de la
  fauna del oasis, en `morfologia/oasis.ts` y `conductas-oasis.ts`. Sin principal; su cortejo llega con su escena.
- **Dónde van**: la principal conserva su sitio (`PAREJAS`, O16); las otras cinco forman su **cortejo** alrededor de la
  cabeza del guardián, con puestos fijos en el marco de esa cabeza (`domain/cortejo.ts`, `application/cortejos.ts`). La
  prueba recorre la ronda entera: cerca, sin tocar al guardián, a la principal, entre ellas ni al terreno. En la nave
  ceden el paso a los brazos del kraken. En la selva van las seis con la anaconda guardiana.
- **Tamaño** (*licencia*): la escala de los emblemas (×776) con un tope por escenario (120 a 700 m), porque a esa escala
  una ballena mediría 11 km.
- **Dibujo** (`adapters/three/cortejo-vista.ts`): una malla y una llamada por animal, 10 posturas en morphs, como mucho
  8 000 triángulos. Cuesta 0,02 ms por fotograma en el ordenador de pruebas (0,7 ms en la nave, por los brazos).
- **En el Mapa**: una fila por insignia, con lo que se le hizo; «Ir» lleva a verla.
- **En la guerra** (Sabana, Polo y reino): [macrocosmos.md](macrocosmos.md) §7.
- **Etapas prenatales** (`data/gestaciones.ts`, `domain/gestacion.ts`): las 12 de la Sabana y el Polo, del cigoto al término, para
  verlas en el lago del colosal con `gestacionEn(insignia.gestacion, u)`. Los largos al nacer y varios días de etapa son
  estimados. Las otras 30, pendientes (LS15).
