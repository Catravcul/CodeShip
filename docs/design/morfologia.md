# Morfología por especie: huesos y segmentos de bloques (T9)

Berón, 2026-12-07: «¿podrías dar más detalles a los insectos y animales de sanctuary3 y sanctuary1? Ahora mismo se ven
demasiado básicos, algunos creo que no tienen ni cara… los animales de sanctuary1 son creados con bloques para realizar
movimientos naturales y expresar emociones; deberíamos tener una librería realista de la morfología de cada especie
para recrear sus huesos; igual que con los humanos, su fase 2 sería recrearlos con Blender».

**Ola 1 (T9):** la librería y su dibujo, en archivos nuevos, con una galería. **T9b (hecho):** usarla en las escenas
(abajo, §En las escenas). **T10:** los insecto-humanos sobre ella.
**Fase 2:** las mismas especies en Blender, con los mismos huesos (los ids sirven de nombres del rig).

![Galería: abeja volando, mantis en alerta, libélula, langosta comiendo, ballena comiendo, oso polar en alerta](../screenshots/morfologia-galeria.jpg)

## Dónde está

| Archivo | Qué |
| --- | --- |
| `src/modules/fauna/data/morfologia/tipos.ts` | `Hueso` (articulación en el marco del padre, reposo, bloque, rango, color), `Morfologia`, `Movimiento`, fuentes `real` / `supuesto` |
| `…/insecto.ts` | `insecto(spec)`: el cuerpo de un insecto desde sus medidas |
| `…/vertebrado.ts` | `cetaceo`, `pinnipedo`, `cuadrupedo`, `ave`: los vertebrados por huesos, con su cara |
| `…/insectos-nave.ts` | los 17 insectos gigantes de la nave (santuario 3) |
| `…/santuario1.ts` | ballena jorobada, orca, delfín mular, foca de Weddell, oso polar, petrel níveo |
| `…/gestos.ts` | `pose(m, gesto, t)`: andar, volar, nadar, comer, alerta, calma; `gestoDe` (el más cercano que tenga) |
| `…/index.ts` | `MORFOLOGIAS`, `morfologia(id)`, `PENDIENTES` |
| `…/morfologia.test.ts` | la prueba de la librería (abajo) |
| `src/adapters/three/morfologia.ts` | `FiguraMorfologica`: dibuja y anima cualquier especie (un nodo por hueso con su bloque) |
| `src/adapters/three/morfologia-instancias.ts` | en las escenas (T9b): `PoolMorfologico` (los bloques cercanos de una escena, instanciados) y `RebanoMorfologico` (cerca el esqueleto, lejos la figura simple) |
| `src/modules/fauna/domain/gesto-conducta.ts` | `gestoDeConducta`: el gesto de lo que hace el animal |
| `src/morfologia-galeria.ts` | la galería; se abre con **`?morfologia`** (`src/boot.ts`, una línea) |

## Cómo es un esqueleto

Como en Cold Sanctuary (`CubeCreature.cs`, `CubeFace.cs`, `InsectMorphology.cs` y su ficha
`docs/sistemas/insect-morphology.md`): cada hueso cuelga de su **articulación**, en el marco de su padre, girado en su
**reposo**, con su **bloque** alrededor; un gesto gira las articulaciones desde el reposo y nunca fuera de su **rango**
(lo que no tiene rango no se mueve). Las medidas van en fracciones del largo del cuerpo L; el dibujo multiplica por el
largo real. Ejes: x a la derecha del animal, y arriba, z delante; Euler XYZ como three.js. El lado izquierdo es el
derecho reflejado (y y z cambian de signo), en los huesos y en los gestos.

**Insectos** (`insecto.ts`, Snodgrass 1935): cabeza con **dos ojos compuestos** (holópticos en la libélula), **ocelos**,
**antenas por artejos** de su tipo (acodada, filiforme, setácea, en maza, aristada, laminada) y **piezas bucales** de
su tipo (masticadora: labro, mandíbulas y palpos; lamedora: mandíbulas y glosa plegada; esponja: probóscide y labelo;
picadora; espiritrompa enrollada); **tórax en tres segmentos** con un par de patas en cada uno, de **cinco segmentos**
(coxa, trocánter, fémur, tibia, tarso, y las uñas); **alas** de su orden (4 membranosas, 2 y **halterios**, **élitros**
con las traseras plegadas debajo, tegminas, escamosas); **abdomen por segmentos** articulados (respira, se curva, pica),
con su cintura (pecíolo); cercos, aguijón, pronoto, barba. Rasgos: patas **raptoras** de la mantis (con espinas, la tibia
como navaja), **saltadoras** de la langosta (fémur de 0,50 L), **corbícula** de las abejas.

**Vertebrados** (`vertebrado.ts`): **cráneo** y **mandíbula**, **cuello**, la **columna en bloques** (torácica y
lumbar; cada bloque junta varias vértebras), **cintura escapular** (escápula) con **húmero, radio y cúbito y mano**,
**cintura pélvica** con **fémur, tibia y pie**, la **cola** en tramos. Cetáceos: la aleta pectoral con los huesos del
brazo, la **pelvis vestigial** suelta, la aleta caudal y la dorsal, uno o dos espiráculos. Aves: el ala con húmero,
antebrazo y mano y sus plumas (cobertoras, secundarias, primarias), plegada en Z en reposo. **La cara**: ojos con su
brillo, **párpados** que se cierran por escala (alerta, calma, parpadeo cada 3,7 s), orejas, nariz u hocico, mandíbula
que se abre con la boca y la lengua dentro.

## Gestos (movimiento y emoción)

| Gesto | Insectos | Vertebrados |
| --- | --- | --- |
| Andar | **trípode alterno** (P1 y P3 de un lado con P2 del otro), la pata sube al avanzar | cuadrúpedo: **paso lateral**; foca: ondula y empuja con las delanteras; ave: alterna |
| Volar | alas extendidas que baten (amplitud real, ritmo ralentizado a ≤ 12 Hz); **halterios a contratiempo**; élitros abiertos y las alas traseras desplegadas; patas recogidas | ave: extiende húmero, antebrazo y mano y bate; aleteo y planeo |
| Nadar | — | cetáceo: la cola sube y baja, **la onda crece hacia la aleta caudal**; foca: aletas traseras de lado a lado; oso: braza con las delanteras |
| Comer | mandíbulas que muerden, glosa que se despliega, labelo que lame, espiritrompa que se desenrolla; patas delanteras que sujetan | mandíbula; la ballena abre casi en ángulo recto y **se le hincha la garganta**; el ave picotea |
| Alerta | antenas arriba, cabeza que mira, cuerpo alzado, gáster arriba, aguijón fuera; **la mantis abre las patas raptoras** | cuello alto, orejas al frente, ojos muy abiertos, cola alta; el cetáceo se asoma vertical |
| Calma | antenas caídas, el abdomen respira | párpados medio cerrados, orejas atrás, cola caída, respira |

## Especies

**Completas (23):** los **17 insectos de la nave** (abeja, abejorro, avispón, Apolo, langosta, mosca de la fruta, mosca
común, cucaracha, escarabajo enterrador, pelotero, mariquita, crisopa, sírfido, hormiga reina, mosca ladrona, libélula,
mantis), con el largo de `INSECT_LENGTH`; y del santuario 1 **ballena jorobada, orca, delfín mular, foca de Weddell,
oso polar y petrel níveo**, con el largo de su modelo.

**Pendientes** (`PENDIENTES`; siguen con `fauna/domain/animal-body.ts`): del santuario 1, morsa, lobo y zorro árticos,
liebre ártica, reno, buey almizclero y los dos pingüinos; de fuera del santuario 3, íbice, markhor, bharal, marmota,
pika, ardilla voladora, zorro rojo, leopardo de las nieves, quebrantahuesos, buitre, águila real, cernícalo, chova,
treparriscos, perdiz nival, paloma nival, vencejo real y ánsar indio. También las larvas del lago y las ninfas
(`larva-<id>`, `<id>-ninfa`). Los constructores ya sirven (cuadrúpedo, pinnípedo, ave): falta cada ficha con sus
medidas y fuentes, y los planes que no hay (ungulado de puntillas, pingüino erguido con alas-aleta, ave rapaz).

## Fuentes y etiquetas

Cada medida lleva su fuente con etiqueta **real** (medida y citada: páginas de la especie, NOAA, la tabla de aleteos de
Wikipedia «Insect flight», Snodgrass 1935, Altshuler et al. 2005, Weis-Fogh 1956, Bennet-Clark 1975, Corrette 1990,
Saito et al. 2017) o **supuesto** (anatomía de manual, la ficha [A] de Cold Sanctuary o nuestro). Lo supuesto se afina
con la morfometría de cada especie: es lo primero de la fase 2.

## La prueba (`morfologia.test.ts`)

Todos los insectos de `bioma.ts` tienen su morfología con su largo real; al menos cuatro del santuario 1 con el largo de
su modelo; toda especie de los santuarios está hecha o pendiente. Cada esqueleto es un árbol (una raíz, padres antes que
hijos, colores de su paleta). Insectos: dos ojos compuestos, dos antenas, piezas bucales, tres segmentos del tórax, seis
patas de cinco segmentos (cada par en su segmento), alas de su orden, ejes que suman L, rasgos de cada uno. Vertebrados:
cráneo, mandíbula, cuello, columna, cola, ojos y párpados, húmero, radio y cúbito y mano en las cuatro; la aleta de la
ballena de un tercio del largo; la dorsal de la orca. Gestos: ningún giro fuera de su rango, trípode alterno, alas que
baten y halterios a contratiempo, alerta con antenas y ojos más abiertos que calma, comer mueve la boca, la onda de la
cola de los cetáceos crece hacia la aleta.

## La galería

`?morfologia` abre la galería sin pasar por la pantalla de inicio; `?morfologia=<id>&gesto=<gesto>&huesos&t=<s>` abre una
especie, un gesto, con las articulaciones y el tiempo congelado. ◀ ▶ cambian de especie; los botones, de gesto;
**Huesos** enseña cada articulación (punto rojo) a través del cuerpo; **Ficha** lista sus medidas con su etiqueta. Se
gira con el dedo y se acerca con el pellizco. Gancho de prueba: `window.codeshipMorfologia` (`ver(id, gesto, t)`,
`camara(th, ph, r)`, `huesos(si)`). Revisada en vivo el 2026-12-07 (Playwright, iPhone 13).

## En las escenas (T9b)

![Antes y después: la abeja, el avispón y la hormiga de la nave; el oso polar, el delfín y el petrel del santuario 1](../screenshots/morfologia-escenas.jpg)

**Qué especies:** las de `MORFOLOGIAS` donde se dibujan: los 17 insectos de la nave (`s3-carbon.ts`, la escena
`insectos-gigantes` con sus colonias) y del criadero del santuario 1, y la ballena, la orca, el delfín, la foca de Weddell,
el oso polar y el petrel níveo (`s1-models.ts`). Las crías de insecto son su larva o su ninfa (la figura simple de
`animal-body.ts`), no el esqueleto del adulto. Las de `PENDIENTES` siguen con su figura de siempre.

**Cerca, el esqueleto; lejos, la figura simple** (`src/adapters/three/morfologia-instancias.ts`):
`RebanoMorfologico` es un `AnimalHerd` que, si la copia está a menos de `cercaM(L)` = 30 m + 8 largos de la cámara, la
esconde y pone sus bloques en el `PoolMorfologico` de la escena; si no, la posa como antes. El pool son **dos mallas
instanciadas por escena** (bloques opacos y alas translúcidas, color por instancia): dos llamadas de dibujo en total,
haya las especies que haya. Las matrices se componen en la CPU (articulación → reposo + giro del gesto → bloque); la
pose de cada especie y gesto se calcula una vez por fotograma y por fase (4 fases), y cada animal solo multiplica por su
sitio. Como mucho `MAX_CERCA` = 24 animales con esqueleto por escena: si piden más, la distancia se acorta en los
fotogramas siguientes (se quedan los más cercanos). `pool.apagado` los deja todos con su figura simple (para comparar).
El ritmo de los gestos va a 0,35 en los gigantes ×400 (`tempoDe`).

**El gesto sale de lo que hace** (`fauna/domain/gesto-conducta.ts`, con su prueba): en el aire, **volar**; moviéndose,
**andar** (o **nadar** en el agua); quieto, **comer** si liba, come, pasta, devora o pace; **alerta** si vigila, acecha,
caza, rivaliza o corteja; si no, **calma**. En el santuario 3 lo dice la pose (`biome-life.ts` `Pose.doing`: la estancia
de su rutina, `biome-routine.ts` `Motion.stay`, o el momento de la cadena); en el 1, la intención o el hábito de
`wildlife.ts`; las obreras de las colonias vuelan (o andan, las hormigas) su ronda y descansan en calma.

**Aves con las alas plegadas** sin malla aparte: `AnimalHerd.pose` con un gesto que no es volar barre las alas hacia atrás
sobre el costado (la envergadura recortada a ~0,8 del largo). Quita el apaño de T2 (una segunda malla por especie de
ave, con la envergadura cortada): una llamada menos por especie de ave fuera.

**Medido** (Playwright, iPhone 13, SwiftShader con otros agentes en la máquina: los fps solo valen alternando antes y
después en la misma página, `pool.apagado` cada 2 s durante 24 s):

| Sitio | Con esqueleto (media) | Llamadas antes → después | Triángulos antes → después | fps antes → después |
| --- | --- | --- | --- | --- |
| Nave, junto a la colmena | 4,7 | 189 → 197 | 821 742 → 824 351 | 2,46 → 2,70 |
| Santuario 1, oso polar | 2,9 | 259 → 258 | 273 774 → 273 924 | 5,83 → 5,71 |
| Santuario 1, ballenas | 4,4 | 282 → 283 | 239 058 → 241 189 | 5,48 → 5,97 |

Posar las cercanas cuesta ~0,8 ms más por fotograma en la nave (`update` de 0,72 a 1,48 ms).

## Para T10

- **T10, insecto-humanos** (`fauna/data/morfologia/insecto-humano.ts`): partir del `Morfologia` de la especie; el
  **último par de patas, mutado, son dos piernas grandes** (coxa como cadera, fémur y tibia como muslo y pierna, el tarso
  como pie, con sus segmentos y colores de pata) que cargan el cuerpo erguido; **el resto de patas, brazos con manos**
  (el tarso se abre en dedos); la cabeza, los ojos compuestos, las antenas y la boca se quedan. Sus gestos, empezando por
  las **posturas de yoga**, sobre `pose` con los mismos rangos.
