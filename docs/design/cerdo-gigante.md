# El cerdo gigante (santuario 1)

> **O8 (2026-12-16 17:37): la anaconda lo espera bajo el agua.** Berón: «¿es realista que el lechón sea más grande que el
> ancho de la anaconda?… si ya están a escala entonces se cambia a que la anaconda espere bajo el agua y cuando el lechón
> caiga le ayude a nadar y salir a la superficie jugando». Están a escala: el lechón mide ~28 cm al nacer y la anaconda
> verde, ~21 cm de grosor (4,5 % de sus 4,6 m; `grosorRel`), así que sí es más largo que ella de ancha. Ahora entra por el
> canal y espera con el lomo a 0,3 de su grosor bajo el agua (`viaSumergida`, `SUMERGIDA`, s1-anaconda.ts); el lechón
> cae de la esfera al mar, se hunde un poco y sube jugando en una vuelta hasta flotar (s1-cerdo.ts). Fuera la bajada por
> su lomo (K11). Sin forma humana (O4): va siempre gigante en su estela.

> **K11 (2026-12-16 13:31): la esfera, sobre todos los árboles, y el lechón baja por la anaconda.** Berón: «sube el globo
> de agua, que se vea por encima de cualquier edificio-arbol; la anaconda se colocaría bajo el globo para que el cerdo se
> pose sobre ella y así pueda bajar». El fondo de la esfera, a 160 m (`ESFERA_ALTO`, diez capas; lo más alto de los
> árboles, la estación de alfombras de «servicios», ~133 m). Para recibirlo, la anaconda se alza por el canal como hacía
> en el globo, pero solo hasta dejar el lomo 8 m bajo el fondo (`BAJO_ESFERA`, s1-anaconda.ts). Al nacer, el lechón baja
> por el eje hasta su cabeza (el 30 % de su salida) y luego baja andando por su lomo hasta el mar
> (`bajadaPorElLomo`, `enLaBajada`, domain/anaconda.ts). Pruebas: `data/globo.test.ts`, `domain/bajada-lechon.test.ts`.

> **K9 (2026-12-16 04:17): nace en una esfera de agua flotante, no en el globo.** Berón: «el globo de agua se retira y en
> su lugar se deja una esfera de agua flotante con el tamaño suficiente para que quepa el cerdo hasta nacer». El cálculo
> (`data/globo.ts` `ESFERA`): lo más grande del cerdo antes de nacer es su bolsa, 1,5 × 1 del recién nacido (`SACO`:
> 326 × 217 m; el lechón, 0,28 m × 776 = 217 m; el hilo de los días 12–16 y el feto enroscado caben en ella). Radio =
> media bolsa (163 m) + una celda de 16 m (la piel pixelada puede quedar una celda dentro) + 24 m de agua alrededor
> (`MARGEN_AGUA`, nuestro: la bolsa se ve flotando en agua y la cámara de la cinemática cabe) = **203 m, 406 m de ancho**
> (el globo: 560 m, más su base, que llenaba 6/10 del mar). Flota posada sobre la polinia, con el fondo una capa (16 m)
> bajo el agua: sin boquilla, el lechón baja nadando por el eje directo al mar y **la anaconda lo espera allí, al pie de
> la esfera** (su camino de entrada, cortado donde empezaría a subir; `RECIBE_LECHON`, su guardia y `PAREJAS` no
> cambian). Pruebas: `data/globo.test.ts`, `data/emblema.test.ts`. Donde abajo diga «globo» o «boquilla», ya es la esfera.

> **K6 (2026-12-15 22:47): ya no hay isla de tierra.** Berón: «de sanctuary1 se retiraría la isla y en su lugar lo ideal
> sería recrear glaciares». Donde estaba, la lengua de un glaciar del mar de Ross ([santuario1.md](santuario1.md#el-área-polar-k6)).
> Al cerdo no le cambia nada: desde D85/D93 nace en el globo, nada en el mar y no tenía nido ni robledal en la isla. Un
> robledal no es polar: si Berón quiere recuperarlo, su sitio sería la segunda área, la de tierra (propuesta nuestra).
> Lo que abajo diga de la isla de tierra, su tundra o sus robles ya no vale.

> **K2 (2026-12-15 16:55): la anaconda lo recibe al nacer y lo lleva en su guardia.** Berón: «los protectores les hagan
> de madre apenas nacen, les reciban y sean su primer contacto … la anaconda ya no metería la cabeza en el globo de
> agua». A 7 min del parto (`RECIBE_ANTES_S`, `vaARecibir`, `domain/anaconda.ts`) deja su jornada (`RECIBE_LECHON`),
> entra por el canal hasta el pie de la boquilla del globo y lo espera en el agua; el parto la espera
> (`src/sanctuary-one.ts`). Su jornada ya no tiene el tramo «globo». Los cerdos en forma gigante, en sus tramos de
> guardia y de nado, van en fila en su estela (`enEstela` sobre su guardia común, `fauna/application/guardias.ts`
> `PAREJAS`); los tramos de su forma humana no cambian. Ver
> [emblemas-y-protectores.md](emblemas-y-protectores.md#los-emblemas-con-su-protector-desde-que-nacen-k2-antes-d172-t133-solo-en-su-tiempo-libre).

> **D145 (T111, 2026-12-14): el globo de agua es su vientre.** Cumple la regla común de los vientres
> ([emblemas-y-protectores.md](emblemas-y-protectores.md#los-vientres-d145-t111); `VIENTRE_CERDO`, prueba
> `fauna/domain/vientres.test.ts`): en el globo solo las fases prenatales; al parto se rompe la bolsa y el lechón sale
> enseguida por la boquilla al mar a su talla de recién nacido, y crece fuera, en el mar, como miembro. No hizo falta
> cambiarlo.

> **D127 (T100, 2026-12-13): las fases reales, del cigoto al lechón recién nacido.** Berón: «las etapas de nacimiento
> del cerdo no me convencen, ¿existe documentación real de las fases celulares hasta el nacimiento del cerdo? Incluso su
> forma al nacer no parece la de un bebé ni de un recién nacido». Sí existe, y ahora se ve fase a fase en el repaso de
> la cinemática (D104; 2,5 s por fase, 18 fases), cada una con su **tamaño real ×`ESCALA_EMBLEMA`** (776): la cámara
> baja hasta 0,2 m para ver el cigoto de 12 cm (`ORBITA.minM`). Abajo, [Las fases reales](#las-fases-reales-d127).
>
> ![Las fases reales del cerdo en su bolsa del globo, del cigoto al recién nacido (iPhone 13)](../screenshots/t100-cerdo-fases.png)

> **2026-12-12 (D128):** un solo factor de escala para todos los emblemas (T99 de [plan-2026-12-12.md](../plan-2026-12-12.md)).
> **Hecho (T99, 2026-12-13):** `ESCALA_EMBLEMA` vive en `fauna/domain/emblema.ts` (común a todos los santuarios;
> `sanctuary-one/domain/emblema.ts` lo reexporta) y lo usan el cerdo, la abeja del 3 (~8,3 m) y el cangrejo herradura
> del 2; cambiarlo cambia a todos (`fauna/domain/emblema.test.ts`). [emblemas-y-protectores.md](emblemas-y-protectores.md).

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

**El globo de agua** se queda: ahora es solo de la anaconda (descansaba en él la cabeza hasta K2; ya no espera a ningún pulpo ni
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

## Las fases reales (D127)

Datos de un cerdo real (largo en m: diámetro o largo cabeza-cola); aquí, ×776. Código: `domain/cerdo.ts` (`STAGES`,
`largoReal`, `faseDe`), `domain/cerdo-concepto.ts` (`conceptoAt`, `blastomeros`, `embrionForma`), `domain/cerdo-feto.ts`
(`fetoForma`, `NEONATO`, `formaCria`, `rutaHilo`); dibujo `adapters/three/s1-cerdo.ts`.

| Día | Fase | Real | Aquí (×776) | Cómo se ve | Fuente |
| --- | --- | --- | --- | --- | --- |
| 0 | Cigoto | 0,12 mm (0,15 con su zona) | 12 cm | una célula con sus dos pronúcleos, dentro de la zona pelúcida transparente | supuesto, de diámetros de ovocitos (Griffin et al. 2006) |
| 1 | 2 células | igual (no crece dentro de la zona) | 12 cm | dos células lado a lado | real: el reparto en el oviducto (van der Weijden et al. 2021) |
| 2 | 4 células | igual | 12 cm | cuatro en cruz; baja hacia el útero | real (van der Weijden 2021: 4 células el día 2) |
| 3 | 8 células | igual | 12 cm | ocho, empiezan a compactarse | real (compacta a 8–16 células) |
| 4 | Mórula | igual | 12 cm | bola maciza de 16, luego 32 células | real (mórula el día 4) |
| 5 | Blastocisto | 0,15–0,2 mm | 12–16 cm | bola hueca con la masa celular interna (el futuro cerdo) a un lado | real (blastocisto el día 5) |
| 7 | Eclosión | 0,2 → 10 mm (día 11) | 0,2 → 7,8 m | sale de la zona y crece | real (eclosiona el día 7 y crece hasta el 10; Ross et al. 2003: ~10 mm) |
| 11 | Se alarga | 10 → 30 → 150 mm en 2,6 h | 8 → 116 m | ovoide, tubo y hilo; el disco embrionario en medio | real (Ross et al. 2003: esfera de 10 mm, tubular 15–40 mm, filamento > 150 mm en 2–3 h) |
| 12–16 | Hilo | hasta ~1 m, 1 mm de grueso | 776 m × 0,8 m, plegado en un ovillo dentro de la bolsa | un hilo rosado que se enrolla; reconoce el embarazo (días 11–12) | real el largo (Geisert et al. 1982); el grosor y el ovillo, supuesto; brilla un poco (ficción, para verlo en el agua) |
| 14 | Implantación, disco | ~2 mm | 1,6 m | el disco plano con 1–3 somitas | real: se fija los días 13–14 (UNSW, Penn State 12–15); estadio de Carnegie 9 = día 14 (UNSW) |
| 16 | Embrión | ~3,5 mm | 2,7 m | se curva; ~17 somitas, el corazón late, arcos faríngeos | Carnegie 11 = día 16 (UNSW); somitas por estadio de Carnegie |
| 17–18 | Yemas | ~6 mm | 4,7 m | yemas de los miembros delanteros (17) y traseros (18), ~30 somitas, los ojos | Carnegie 12–13 = días 17–18 (UNSW) |
| 21–22 | Placas de las manos | 10–14 mm | 8–11 m | en C, la cola, las placas de manos y pies | Carnegie 16 = día 21,5 (UNSW); 11,7–14 mm el día 22 (Keibel 1897 en Lowrey 1911, UNSW) |
| 32 | Feto | ~2,5 cm | 19 m | ya tiene hocico, orejas y dedos (el cuerpo de la librería, remodelado: `fetoForma`) | Carnegie 23 = día 32,5, fin del periodo embrionario (UNSW); el largo, supuesto |
| 40 | Huesos | 5 cm | 39 m | los huesos se calcifican (35–45) | Evans y Sack 1973 (5 cm a los 40 días); Penn State |
| 52 | Pezuñas | ~9 cm | 70 m | pezuñas, disco del hocico, orejas; párpados cerrados (supuesto: ~35–100) | supuesto con Patten 1948, Marrable 1971 |
| 80 | Crece deprisa | 21 cm | 163 m | piel rosada, pelo fino desde ~75 | Evans y Sack 1973 (21 cm a los 80 días); Penn State (placenta final, 77) |
| 95 | Formado | ~25 cm | 194 m | formado del todo; guarda energía para nacer | Penn State (formado el 90; reservas 110–115) |
| 114 | **Lechón recién nacido** | ~28 cm, ~1,4 kg | 217 m | ver abajo | UNSW (900–1600 g); Wikipedia, Domestic pig (1,1–1,5 kg) |

**El recién nacido** (`NEONATO`, frente al cerdo adulto de la librería; las cifras, supuesto de fotos de lechones Large
White frente a cerdas): cabeza ×1,3 con hocico corto (×0,72) y disco grande, ojos grandes (×1,4) y **abiertos** (nace con
los ojos abiertos), orejas pequeñas (×0,6), **patas largas y finas** (×1,12 de largo, ×0,78 de grueso: se pone de pie en
minutos y busca la teta), tronco delgado (×0,84 de ancho, ×0,92 de alto), pelo fino y escaso, mamas pequeñas, la cola
recta (sin rizo) y el **cordón umbilical** colgando del vientre (~12 cm de 28; se seca en días). Al crecer en el mar
(`formaCria`), sus proporciones van del lechón al adulto según su largo (el de la librería, a 1,6 m ×776).

**Qué no es real** (ficción, se dice así): sin madre ni útero, todo pasa en la bolsa del globo; el hilo plegado en un
ovillo y su brillo; tras implantarse, el hilo se desvanece (días 16–20) porque su corion es aquí la bolsa.

## El ciclo, desde el embrión (antes de D127)

Lo que sigue de este apartado ya no vale en los estadios (ver arriba); sigue valiendo el ciclo: 114 días, parto, el
lechón baja nadando por la boquilla del globo y el globo queda una hora sin bolsa.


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
