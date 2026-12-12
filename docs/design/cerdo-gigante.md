# El cerdo gigante (santuario 1)

> **2026-12-12 (D127, D128):** las etapas de la gestación se rehacen con los datos reales (Penn State, Evans y Sack 1973, UNSW Pig Development) y al nacer debe parecer un lechón recién nacido; un solo factor de escala para todos los emblemas. Tareas T99 y T100 de [plan-2026-12-12.md](../plan-2026-12-12.md).

> **D104 (T84, 2026-12-11 18:19): se ve el feto y sus etapas.** Berón: «la animación debe mostrar el feto y las demás
> etapas (no se ven)». Por qué no se veían: la cinemática `cerdo-nace` empezaba en el parto (k = 1), con el lechón ya
> hecho; las etapas pasaban antes, en los minutos del ajuste, sin nadie mirando; y la cámara de la cinemática se ponía a
> 400 m (el tamaño de la bolsa), donde un embrión de 8 m es un punto. Además el «feto» era el cerdo adulto encogido (sin
> la cabeza grande, sin esbozos, con las patas estiradas, tumbado de lado). Ahora (`domain/cerdo-feto.ts`):
> - **Repaso de la gestación** al empezar la cinemática (`kRepaso`, `REPASO_S` = 27 s, 3 s por estadio prenatal): el
>   reloj del dibujo va del cigoto al día 114 parándose en cada estadio, y la narradora dice «Día N: …» de cada uno
>   (`lineasRepaso`); el parto espera a que acabe. La cámara mira a la bolsa y se acerca a lo que hay
>   (`radioVista`: el cigoto de cerca, el lechón entero). «Saltar» lo salta todo.
> - **Las proporciones del feto** de cada día (`fetoForma`, `esqueletoFeto`; supuesto con Patten 1948, Marrable 1971 y
>   Evans y Sack 1973): la cabeza ~1,9 veces la del lechón el día 21 y bajando, esbozos de patas desde el 18, hocico y
>   orejas del 25–50, pezuñas del 40–52, mamas del 35–60, cerdas del 75–100. Enroscado en C (`poseFeto`: la cabeza sobre
>   el pecho, la grupa recogida, codos y rodillas doblados), menos al crecer; derecho en la bolsa (no de lado), así la C se
>   ve de perfil. El blastocisto, una bola translúcida que se estira en hilo. Pruebas: `cerdo-feto.test.ts`.
>
> ![La cinemática del nacimiento: del cigoto al parto (iPhone 13)](../screenshots/t84-cerdo-gestacion-cine.png)

> **D97 (T77, 2026-12-11): fuera las gallinas.** Berón: «las gallinas nunca se pidieron, se deben retirar solo nos
> quedamos con la gallina maestra». Se retiraron las 8 gallinas ×40 de la tundra (`data/bosque-cerdo.ts` y su prueba,
> y su dibujo en `s1-cerdo.ts`); la lección «Cuidar de las gallinas» pasa a «La alarma de la gallina maestra»
> (`cer-alarma`, Evans et al. 1993). La gallina sigue solo como maestra del 1 ([maestros-s1.md](maestros-s1.md)). Lo que
> abajo diga de las gallinas ya no vale. El cerdo duerme en su forma humana en una cama de un aposento libre de la
> Residencia (`data/jornada.ts` `camaLibre`, desde la plaza 15).

> **D85 y D93 (2026-12-11 09:02–09:34, lo que manda ahora):** el cerdo va **a la escala de la anaconda (×776,
> `domain/emblema.ts`)**: su bolsa (326 m) cuelga en el globo (560 m); al nacer mide 217 m y de adulto 1,2 km, así que
> **no vive en tierra**: en su forma de cerdo **nada en el mar** alrededor del santuario (sale de la orilla de fuera del
> casquete Centro y da la vuelta por fuera del camino de la anaconda: `nadoGigante`). **Como los maestros, toma forma
> humana** (figura de los integrantes con cabeza y cola de cerdo) para **dormir en un aposento libre de la Residencia,
> comer en el restaurante y aprender** en la cima (`data/jornada.ts` `cerdoPlaces`). Nace con intelecto humano y con
> los hechizos **Respirar bajo el agua, Cambio de forma y Talla** (`HECHIZOS_DE_NACIMIENTO`), pero sigue siendo un bebé
> instintivo: sus lecciones siguen igual. Su jornada ya sabida: guardia desde el mar y nado libre. **Se retiran el
> nido, el anillo de robles y el revolcadero** (Berón: «nunca fue parte de lo planeado»); las **gallinas** (×40) se
> quedan en la tundra de la isla y duermen juntas en el suelo junto a los abedules (`data/bosque-cerdo.ts`). Lo que
> abajo diga del robledal, el nido, ×40 o sus tareas de tierra ya no vale.

> **D80 (2026-12-11 08:10): el cerdo nace en el globo de agua**, en la bolsa colgada en su centro, y baja nadando al mar y a su robledal: [maestros-s1.md](maestros-s1.md). Donde abajo dice que la bolsa está en el nido, ya no.

Pedido de Berón (2026-12-11, D66–D67 de [plan-2026-12-11.md](../plan-2026-12-11.md)): «el pulpo se moverá a
sanctuary2 porque parece más representativo del agua… en sanctuary1 quizás podemos poner en su lugar un cisne… ¿o un
pingüino? ¿o un oso polar?… Me parece haber escuchado que los cerdos son muy inteligentes y también las gallinas, y
encajan aún más con la tierra además de ser animales que son torturados diariamente y merecen justicia y visibilidad».

Elegido (nuestro, cambiable): el **cerdo** como criatura emblema del santuario 1, con **gallinas** que lo acompañan.
Todo lo que el pulpo tenía en el 1 pasa al cerdo, con un hábitat de tierra y bosque. El código del pulpo **no se
borra**: queda desenganchado del 1 y reutilizable para el santuario 2 (`domain/pulpo.ts`, `domain/pulpo-miembro.ts`,
`data/pulpo-lecciones.ts`, `adapters/three/s1-pulpo.ts`, `s1-pulpo-huevo.ts`, la morfología `pulpo.ts`; T64
`maestros-s2`). Ver [pulpo-gigante.md](pulpo-gigante.md).

![El robledal del cerdo a las 15:00 (iPhone 13): el nido con el embrión en su bolsa, el cerdo adulto (40 m) y el lechón, las gallinas escarbando entre los robles y los abedules](../screenshots/cerdo-robledal.png)

![Junto al nido (iPhone 13): el embrión del día 68 enroscado en su bolsa, el lechón n.º 2 con su línea en el HUD y el botón naranja «Enseñar», las gallinas alrededor](../screenshots/cerdo-gallinas.png)

## Qué pasa del pulpo al cerdo

| El pulpo en el 1 | El cerdo en el 1 | Código |
| --- | --- | --- |
| El globo de agua sobre el mar (su hábitat, donde nace y duerme) | **El robledal del cerdo**: un anillo de 6 robles gigantes (y la arboleda de abedules de la isla, que queda dentro) en la isla de tierra (la tundra) con un **nido** de hierba y ramas en medio y un revolcadero de barro al lado | `data/bosque-cerdo.ts`, `adapters/three/s1-cerdo.ts` |
| El huevo colgado en el centro del globo, con sus estadios (Naef) | El **embrión en su bolsa amniótica** en el nido, con los estadios reales de la gestación del cerdo (114 días) | `domain/cerdo.ts` |
| Nace por abajo y sale nadando al mar | Se rompe la bolsa, el lechón se pone en pie en minutos y sale andando del nido | `domain/cerdo.ts` (`LIFE`) |
| El globo vacío una hora y otro huevo | El nido vacío una hora y otra gestación | `advance`, `nextIn` |
| Miembro: aprende como un bebé (12 lecciones) y luego su jornada | Igual, con sus 12 lecciones y su jornada de tierra | `domain/cerdo-miembro.ts`, `data/cerdo-lecciones.ts` |
| Botón «Enseñar al pulpo n.º …» | «Enseñar al cerdo n.º …» (cuando no duerme y estás a su lado) | `sanctuary-one.ts` `cerdoAqui` |
| HUD del globo («Huevo de pulpo: …») y del pulpo | HUD del robledal («Embrión de cerdo: …», «Nido vacío…») y «Cerdo n.º … (m): etapa, lecciones · tramo» | `sanctuary-one.ts` |
| La cinemática de su nacimiento (`pulpo-nace`, T66) | `cerdo-nace`: la cámara sigue al lechón cuando se rompe la bolsa y sale del nido; «Saltar» | `sanctuary-one.ts` `cineCerdo`, [cinematicas.md](cinematicas.md) |
| Ajuste «Huevo de pulpo» | Ajuste «Gestación del cerdo» (1, 3, 10 min o 2 h); el del pulpo se queda para el 2 | `settings.ts` `cerdoMinutes` |
| Partida: `pulpoK`, `pulpos` | `cerdoK`, `cerdos` (los del pulpo se leen y se ignoran) | `terrestre-state.ts` |
| Mapa / Áreas: «El globo de agua» | Nueva área «El robledal del cerdo» (`tierra:bosque-cerdo`); el globo sigue, solo de la anaconda | `data/layout.ts` |
| Duelo de poderoso, forma humana | El pulpo no los tenía en el 1: el cerdo tampoco (no es un poderoso de `poderosos.ts`) | — |
| Misiones | El pulpo no tenía misiones propias (sus lecciones son retos): igual el cerdo | — |

**El globo de agua** se queda: ahora es solo de la anaconda (descansa en él la cabeza; ya no espera a ningún pulpo ni
huevo: `tramoAnaconda(hour)` sin pulpos). Su descripción en Áreas lo dice.

## El hábitat: el robledal del cerdo (decisión nuestra)

- **Por qué un bosque de robles con un nido**: el equivalente en tierra del globo tenía que ser el sitio donde nace,
  duerme y vuelve. Las cerdas hacen un **nido** de hierba, ramas y hojas antes de parir, y los cerdos duermen en nidos,
  juntos y en contacto (Jensen 1986, Applied Animal Behaviour Science 16: 131); su tierra es el bosque: la **montanera**
  bajo encinas y robles, donde engordan con bellotas (la dehesa). Las gallinas descienden del gallo bankiva, que duerme
  en los árboles: los robles son su dormidero.
- **Dónde**: en el centro del lóbulo «Tundra» de la isla de tierra (`Isla:Tundra`), lejos del globo, de los troncos de
  los edificios-árbol y del mar (`bosque-cerdo.test.ts`). El globo flota en alto: ni el nido ni la copa de un roble lo
  tocan.
- **Qué tiene**: suelo de hojarasca, el nido (una cama de paja en un anillo de ramas, 40 m de radio: cabe el cerdo
  adulto tumbado), con la bolsa del embrión al norte y las camas de los cerdos al sur; el revolcadero de barro entre dos
  robles y 6 robles de 64–76 m con su rama baja (a ~28 m) donde duermen las gallinas. Al sur queda la **arboleda de
  abedules** de la isla (Cold Sanctuary, `BuildIceFlora`): ningún roble se pone en ella (`ARBOLEDA`). En el robledal la
  tundra es solo musgo (sus sauces, dríadas y charcas pasan a musgo, sin mover los índices de la escena).
- **Ficción, y así se marca**: un bosque sobre la tundra ártica; el tamaño: el cerdo ×40 (≈11 m al nacer, 64 m adulto,
  36 m a la cruz), las gallinas ×40 (18 m) y los robles de 70 m (un roble real tiene 25–35 m; ×40 no cabría en la isla).
  Sin madre: el embrión crece solo en su bolsa, como el huevo del pulpo colgaba solo en su globo.

## El ciclo, desde el embrión (`domain/cerdo.ts`)

Estadios reales (Wikipedia, Domestic pig; Geisert et al. 1982, Biol. Reprod. 27: 925; Evans y Sack 1973, Anat. Histol.
Embryol. 2: 11): cigoto y mórula (día 0); blastocisto que sale de la zona pelúcida (6); **se estira en un hilo de hasta
un metro** (11–12); se fija y empieza la placenta epiteliocorial (14); organogénesis, late el corazón, esbozos de las
patas (18); feto con forma de cerdo y huesos que osifican (35); pezuñas, orejas y disco del hocico (50); cerdas y piel,
crece deprisa (75); a punto de nacer (110); **parto** (114). El largo del feto sigue la curva de Evans y Sack
(supuesto: ~1 cm el día 21, ~8 cm el 50, ~28 cm al nacer). Un solo modelo de principio a fin: el cerdo de la librería
de morfología, pálido y translúcido de embrión, rosado al crecer, enroscado de lado en la bolsa; al nacer se pone en pie
y sale andando del nido. Cada cambio es continuo (`cerdo.test.ts`).

## Miembro del santuario (`domain/cerdo-miembro.ts`)

- **Su vida de cerdo** (real): lechón que mamaría hasta las 9–17 semanas (en las granjas lo destetan a las 3–4),
  joven (maduro a los 5–8 meses), adulto, mayor desde los 10 años; vive unos 15 años (15–20). **En una granja lo habrían
  matado a los ~6 meses** con ~110 kg: aquí vive su vida entera; la etiqueta de su etapa adulta lo dice (D67: «merecen
  justicia y visibilidad»). Crece de 11 a 64 m en dos años (supuesto).
- **Aprende como un bebé** (`data/cerdo-lecciones.ts`, 12 retos con su fuente): hablar (balbuceo con gruñidos —Briefer
  et al. 2022, Sci. Rep. 12: 3409—, primeras palabras, dos palabras, conversar; CDC); dibujar (garabatos con el hocico
  en barro —Pigcasso—, **dibujar con una palanca** —Croney y Boysen 2021, Front. Psychol. 12: 631755—, formas; Gesell,
  Lowenfeld); su entrenamiento (**usar un espejo** —Broom et al. 2009, Anim. Behav. 78: 1037—, buscar con el olfato
  —los cerdos truferos—, guiar a otros a la comida —Held et al. 2000, Anim. Behav. 59: 569—, conocer a cada persona
  —Tanida y Nagano 1998, Appl. Anim. Behav. Sci. 56: 249—, cuidar de las gallinas —ficción—). Mientras aprende responde:
  alerta con la voz, hozando con el hocico, andando.
- **Su día de bebé**: duerme en el nido (0–7 h y desde las 20 h), aprende y juega junto a él, se revuelca en el barro a
  mediodía. **Su jornada** cuando sabe todo (horas: supuesto): guardia por las orillas de la isla; **hoza y deja arada
  la tierra de los huertos** de la isla Sur (Milpa); barro y descanso; busca setas y raíces en el bosque; acompaña a las
  gallinas cuando suben a dormir a los robles; duerme en el nido, varios juntos.
- **Cómo se mueve** (`s1-cerdo.ts`): anda a la velocidad de su tamaño (≈ 1,2·√largo m/s) y trota en los trayectos
  largos; entre la isla y la isla Sur cruza nadando con el lomo fuera (los cerdos nadan bien); duerme tumbado, hoza al
  arar, buscar o aprender a dibujar, se tumba en el barro.

## Las gallinas

8 gallinas (una bandada pequeña, como las asilvestradas de 4–30; Nicol 2015, The Behavioural Biology of Chickens) a la
escala del cerdo. De día escarban y picotean en un lazo lento por la hojarasca alrededor de su roble, fuera del nido; al atardecer (19:00–19:30)
**suben volando a la rama baja de su roble** y duermen allí, y bajan al amanecer (6:00–6:30), como el gallo bankiva.

## Librería de morfología y catálogo propio (reglas.md §1.8)

- `fauna/data/morfologia/cerdo.ts`: **Cerdo** (*Sus scrofa domesticus*, L 1,6 m; ungulado sobre dos pezuñas con
  espolones, disco del hocico con narinas, orejas grandes, cola en tirabuzón, cerdas del lomo, dos filas de mamas; piel
  rosada de las razas blancas) y **Gallina** (*Gallus gallus domesticus*, L 0,45 m; cresta serrada, barbillas, oreja
  clara, plumaje rojizo de puesta; el `aveS3` de las aves del 3, ahora exportado).
- `conductas-cerdo.ts`: del cerdo, 8 conductas (nido antes del parto, parto, amamantar con gruñidos y orden de tetas,
  hozar bellotas, el buscador informado, el espejo, el revolcadero, la cerda que defiende a sus lechones); de la gallina,
  7 (escarbar, orden de picoteo —Schjelderup-Ebbe 1922—, dormir en la rama, poner, la clueca y la llamada de comida,
  dos alarmas distintas —Evans et al. 1993—, baño de tierra —Olsson y Keeling 2005—). Se ven en la galería
  (`?morfologia=cerdo`, `?morfologia=gallina`).
- `especies-en-escena.test.ts`: los colosales del 1 son ahora el cerdo, la gallina y la anaconda.

## Pruebas

`domain/cerdo.test.ts` (gestación, nada encoge, cabe en la bolsa, continuidad, el nido vacío una hora),
`domain/cerdo-miembro.test.ts` (etapas, crecimiento, lecciones en orden con su animación, jornada siempre en tierra),
`data/bosque-cerdo.test.ts` (el hábitat en tierra, lejos del globo y de los troncos, los robles sin cruzarse).

## Pendiente

- Varios cerdos duermen juntos en el nido, pero no se apartan entre sí al andar (pueden cruzarse en el bosque).
- Desde T80 (D103) el cerdo gigante que nada en el mar es sólido (`fueraDelCerdo`: una cápsula de su largo y 0,4 de
  ancho): ella lo rodea nadando y los animales del mar no lo atraviesan (`Wildlife.solidos`). En forma humana no hace
  falta (anda como el personal); la bolsa del embrión sigue sin serlo. Las gallinas las retira T77.
- Los animales de la tundra (renos, bueyes, lobos…) merodean también por el robledal.
