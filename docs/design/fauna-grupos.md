# El grupo de cada especie: la revisión (N2)

Berón (2026-12-16 09:33): «no se ha realizado la revisión de cada animal y packs/rebaños que pedí». Esta es la revisión:
el grupo real de cada especie de base de cada área, con fuente (`fauna/data/grupos-reales.ts`, `GRUPOS_REALES`), y cómo
lo pone su escena (`fauna/application/grupos-escena.ts`). La guarda `fauna/application/grupos-escena.test.ts` exige una
fila a cada especie de base, también a las de un área futura, porque las saca del registro de tallas `AREAS_FAUNA`. Y
compara la escena con la fila: el tamaño de cada grupo dentro del real; en la sabana, que el grupo ande junto; en el 3,
que los que viven en grupo anden con los suyos.

Leyenda: ✓ ya estaba bien · ✗→✓ estaba mal y se ha arreglado · — no tiene grupos que comparar.

## El 1, fuera (el Ártico)

Cada nido es un grupo: en él vive su parte del plan y cada animal ronda el centro del nido. Las crías van con su madre.

| Especie | Real | En escena | |
| --- | --- | --- | --- |
| Oso polar | Solitario; la osa con 1–3 oseznos | Antes, 6 en una sola osera; ahora tres oseras en la lengua del glaciar, cada una con una osa y su osezno | ✗→✓ |
| Lobo ártico | Manada de 2 a 20 | Una manada de 6 y el lobo solitario aparte (T22, el joven que deja su manada) | ✓ |
| Zorro ártico | La pareja con su camada | 5 en su madriguera | ✓ |
| Liebre ártica | Sola o en grupos de decenas a miles | 2 grupos (8 y 7) | ✓ |
| Reno | Rebaños de decenas a miles | 2 rebaños de 9 | ✓ |
| Buey almizclero | Rebaños de 8 a 24 | Uno de 9 | ✓ |
| Foca anillada | Solitaria, suelta junto a sus agujeros en la muda | 3 grupos sueltos (6, 6, 5) | ✓ |
| Morsa | Manadas de pocas a miles | 2 de 4 | ✓ (pequeñas) |
| Orca | Grupo familiar de 2 a 15 (las de la banquisa, de 5 a 7) | Una de 5 | ✓ |
| Ballena jorobada | Sola o en grupos pasajeros | 3 y 2 | ✓ |
| Beluga | Grupos de 2 a 25 | 8 y 6 | ✓ |
| Gaviota marfil | Colonia en un nunatak | Una de 16 | ✓ |
| Arao de Brünnich | Colonias de miles | 2 de 30 | ✓ |
| Crías (osezno, cría de foca) | Con su madre | Cada una sigue a una adulta de su grupo (`lifeOf`) | ✓ |
| Insectos de los pisos (drosophila, mosca, mariquita, abeja) | Se juntan donde hay comida; la abeja, en colonia | Los gigantes del criadero de insectos (uno en cada recinto, para trabajar con ellos): no son fauna suelta | — |
| Guardadas (pingüinos, petrel níveo, foca de Weddell, delfín) | Con su grupo real, para cuando vuelvan | No están en escena (K8) | — |

## El 1, la sabana del Serengeti

| Especie | Real | En escena | |
| --- | --- | --- | --- |
| Ñu y cebra | Rebaños que se juntan en la migración | 70 y 30 en la marcha de 90 m de ancho | ✓ |
| Gacela de Thomson | Rebaños de 5 a 60 | 22 | ✗→✓ (antes, repartidas por 600 m de llanura) |
| Guepardo | La hembra con cachorros o una coalición de 2–3 | 2 | ✓ |
| León | Manada de 3 a 30 | 5 en los kopjes | ✓ |
| Hiena manchada | Clan que busca comida en grupos pequeños | 5 en su madriguera | ✓ |
| Elefante | Familia de 6 a 20 con su matriarca | 6 | ✗→✓ (antes, por 500 m de acacias) |
| Jirafa | Grupos sueltos de 2 a 20 | 6 | ✗→✓ (antes, por 500 m de acacias) |
| Búfalo | Rebaños de cientos; los machos viejos, de 3 a 12 junto al agua | 12 junto a la charca | ✓ |
| Hipopótamo | 10 a 30 en su poza | 8 | ✓ |
| Cocodrilo del Nilo | Solitario; se junta en los vados | 5 en el vado | ✓ |

El arreglo de la sabana: cada especie vive alrededor del centro de su grupo, a pocos cuerpos unos de otros
(`radioGrupoArea`: 4 largos dibujados × √n, como mucho medio sitio). Antes, cada animal ocupaba un punto cualquiera de
su sitio. Visto en vivo: la familia de elefantes y las jirafas, juntas entre las acacias.

## El 2 (la fauna abisal y el fondo de la fosa)

Todos viven en los oasis de las fuentes o junto a la carroña. Así es en el abismo: la vida se apiña donde hay comida
(Van Dover 2000; Jamieson 2015). En enjambre: la gamba hidrotermal, los anfípodos de la carroña y el pez linterna. En
agregación: el cerdito de mar, la holoturia Elpidia, la ofiura, el isópodo y el pez caracol. Solitarios, cada uno por su
lado: el calamar vampiro, la medusa Atolla, el pulpo dumbo, el pez víbora, el rape, el tiburón duende, Enypniastes, el
poliqueto y Bassozetus. Fijos al fondo, en campos y jardines: las esponjas, los lirios, las plumas de mar y los corales.
Todo ✓; el plan del 2 no tiene grupos con número que comparar.

## El 3 (Galápagos)

| Especie | Real | En escena | |
| --- | --- | --- | --- |
| Iguana marina | Colonias en la lava | Con las suyas (`herd`) | ✓ |
| Pinzón | Bandadas | Con los suyos | ✓ |
| Piquero patiazul | Colonias en la costa | Con los suyos | ✓ |
| Fragata | Colonias y dormideros | Antes, cada una por su lado; ahora con las suyas | ✗→✓ |
| Cucuve | Grupos familiares que crían juntos | Antes, cada uno por su lado; ahora con los suyos | ✗→✓ |
| Gavilán de Galápagos | Grupos poliándricos de 2 a 8 | Antes, cada uno por su lado; ahora con los suyos | ✗→✓ |
| Tortuga gigante | Solitaria; se junta en las pozas | Sola, va a las pozas de barro | ✓ |
| Iguana terrestre, lagartija | Territoriales | Cada una en su trozo | ✓ |
