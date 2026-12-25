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
| `…/santuario1-mas.ts` | (T19a) morsa, lobo y zorro árticos, liebre ártica, reno, buey almizclero, pingüinos de Adelia y emperador |
| `…/santuario1-artico.ts` | (K8) foca anillada, beluga, gaviota marfil, arao de Brünnich: los pares árticos de los guardados (`guardadas-polo.ts`: foca de Weddell, pingüinos, petrel níveo y delfín mular, fuera de la escena con sus datos) |
| `…/santuario3-mamiferos.ts`, `…/santuario3-aves.ts` | (T19b) los 18 del Karakórum que vivieron fuera del santuario 3 (y las hembras de las tres cabras); retirados en T81 (`RETIRADAS_S3`), su código se queda; sus piezas en `…/santuario3-comun.ts` |
| `…/santuario3-galapagos.ts` | (T81) los 9 de Galápagos de fuera del santuario 3: la tortuga con su caparazón en capas, las tres de cuerpo de lagarto (`lagarto()`: cola en tramos, cresta, garras) y cinco aves con `aveS3`; sus conductas en `…/conductas-s3-galapagos.ts` |
| `…/gestos-mas.ts` | (T19b) correr, planear, cernirse, trepar; las plumas que se abren, el patagio, la marmota erguida, el salto del zorro |
| `…/insecto-fases.ts` | (T19a) las 13 larvas, 13 pupas y 4 ninfas de los insectos de la nave; `faseDe`, `cicloDe`, `gestoFase` |
| `…/gestos.ts` | `pose(m, gesto, t)`: andar, volar, nadar, comer, alerta, calma; `gestoDe` (el más cercano que tenga) |
| `…/index.ts` | `MORFOLOGIAS`, `morfologia(id)`, `PENDIENTES` |
| `…/anaconda.ts`, `…/serpiente.ts` | (T27, T38) la anaconda verde (plan «serpiente»: la cabeza y 40 tramos) y sus gestos |
| `…/santuario2.ts`, `…/gestos-s2.ts`, `…/conductas-s2.ts` | (T64) los maestros acuáticos del santuario 2 (hydra, tardígrado, hallucigenia; plan «segmentado») y la fauna abisal (calamar vampiro, rape, isópodo gigante), con sus gestos y conductas — ver [maestros-s2](maestros-s2.md) |
| `…/criatura-humana.ts` | (T64) la forma humana (1,85 m) del pulpo, la hydra, el tardígrado y la hallucigenia, con `insectoHumano` |
| `…/morfologia.test.ts` | la prueba de la librería (abajo) |
| `src/adapters/three/morfologia.ts` | `FiguraMorfologica`: dibuja y anima cualquier especie (un nodo por hueso con su bloque) |
| `src/adapters/three/morfologia-instancias.ts` | en las escenas (T9b): `PoolMorfologico` (los bloques cercanos de una escena, instanciados) y `RebanoMorfologico` (cerca el esqueleto, lejos la figura simple) |
| `src/modules/fauna/domain/gesto-conducta.ts` | `gestoDeConducta`: el gesto de lo que hace el animal |
| `src/morfologia-galeria.ts` | la galería; se abre con **`?morfologia`** (`src/boot.ts`, una línea); con las conductas y los filtros (T18, §Conductas) |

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
| Comer | por su **modo de alimentación** (H8, §Cómo come cada uno): mandíbulas que muerden, glosa que se despliega, labelo que lame, espiritrompa que se desenrolla; patas delanteras que sujetan | mandíbula; la ballena abre casi en ángulo recto y **se le hincha la garganta**; el ave picotea |
| Alerta | antenas arriba, cabeza que mira, cuerpo alzado, gáster arriba, aguijón fuera; **la mantis abre las patas raptoras** | cuello alto, orejas al frente, ojos muy abiertos, cola alta; el cetáceo se asoma vertical |
| Calma | antenas caídas, el abdomen respira | párpados medio cerrados, orejas atrás, cola caída, respira |
| Correr (T19b) | — (cae en andar) | **galope** (las patas de cada par a destiempo, la columna se flexiona, vuela entre apoyos) o **brincos** (las traseras juntas: pika, marmota, ardilla); ave: zancadas rápidas con el cuello adelante (perdiz) |
| Planear (T19b) | — (cae en volar) | ave: alas extendidas y quietas con su **diedro** (águila en V) o su **barrido** (vencejo en hoz), las primarias abiertas como dedos, la cola en abanico y de timón; la ardilla abre las patas y tensa el **patagio** |
| Cernirse (T19b) | — (cae en volar) | el cernícalo: cuerpo inclinado, **cabeza quieta** mirando al suelo, cola abierta y baja, aleteo rápido |
| Trepar (T19b) | — (cae en andar) | el treparriscos erguido contra la roca a saltitos, **abriendo las alas carmín**; las cabras ladera arriba, la pata alta |

## Cómo come cada uno (H8, Berón 2026-12-15)

«En la galería de animales parece que muchos no saben comer, como la anaconda.» El gesto **Comer** de cada especie sale
ahora de su **modo de alimentación**: tipos reutilizables, puros, en `fauna/domain/alimentacion.ts` (cada uno con su
nombre, qué hace el cuerpo, sus **fases** en un ciclo que se repite, la comida que se ve y su fuente), y la **tabla especie
→ modo** con la dieta y la fuente de cada especie en `fauna/data/morfologia/alimentacion.ts`. `alimentacion.test.ts` falla
si una especie de la librería no tiene modo, si sobra alguna, si el gesto no se mueve o no se ve la comida, y comprueba la
anaconda (golpe, una vuelta y media alrededor de la presa, boca desencajada > 70°, bulto que baja), los rumiantes (cabeza
a la hierba y masticación de lado), las aves (picotean) y las piezas bucales de los insectos. Para cambiar cómo come un
grupo entero: su modo en la tabla, o el gesto del modo (`comer.ts` vertebrados, `comer-serpiente.ts`,
`comer-invertebrados.ts`); `gestos.ts` solo los llama al pedir «comer» (`poseComer`, con el gesto de antes del plan como
`base`). La pose trae `comida` (`Comida`: tipo, hueso o suelo, sitio, tamaño en L) y `adapters/three/comida.ts` la dibuja
(capibara, pez, carne, hueso, hierba, hoja, semilla, flor, fruta, insecto, pulgón, kril, alga, almeja, cangrejo, nieve
marina, sedimento, bacterias, jalea, raíz; «bulto», del color del hueso: el bolo que sube por el cuello del rumiante).

| Modo | Especies | Qué se ve |
| --- | --- | --- |
| constrictor | anaconda | acecha con la lengua; golpe y mordisco; vuelta y media alrededor de la capibara, apretando a latidos; la traga cabeza primero con la boca desencajada (hasta ~125°, la cabeza estirada ×3, las mandíbulas «caminan» por turnos); el bulto baja hasta el estómago (~45 % del cuerpo) y bosteza |
| pastar-rumiar | vaca, oveja, cabra, reno, buey almizclero, íbice, markhor, bharal (y hembras) | baja la cabeza a la mata, arranca a tirones; alza la cabeza, el bolo sube por el cuello y mastica de lado a lado |
| mordisquear | liebre ártica, conejo, pika, cobaya | cabeza baja, mordisquitos muy rápidos, la nariz que se mueve |
| roer-con-manos | marmota, ardilla, ratón, rata | sentado sobre las traseras, la semilla en las manos, incisivos rapidísimos |
| comer-con-manos | macaco, babuino | sentado, coge la fruta del suelo, la lleva a la boca, mastica; se le hinchan los abazones. El de piernas largas que dobla del todo la cadera (el babuino) se sienta en cuclillas (`cuclillas.ts`: la grupa casi en el suelo, los muslos arriba, una mano apoyada y la cola tendida); así duerme también (la acción «dormir» de las conductas) |
| desgarrar-presa | lobo, zorros, leopardo, oso polar, malamute, beagle, visón | pisa la carne con una mano, tira sacudiendo la cabeza, corta de lado |
| hozar | cerdo | el hocico empuja la tierra y saca raíces |
| pacer-de-rodillas | facóquero | dobla las manos hacia atrás, se apoya en las muñecas (el cuerpo se inclina sobre los pies de atrás, que no se levantan) y hoza así; al acabar se alza |
| picotear-erguida | avestruz (macho y hembra) | inclina el cuerpo sobre las patas y baja el cuello en gancho hasta que el pico toca el suelo (los giros salen de su esqueleto); picotea, alza la cabeza y el bolo baja por el cuello |
| embestida-filtrar | ballena jorobada | abre casi en ángulo recto, la garganta se hincha de kril y se vacía despacio |
| morder-sacudir / atrapar-tragar | orca / delfín, foca de Weddell | agarra y sacude / atrapa, voltea y traga entero |
| succion-bentica | morsa | hocico en el fondo barriendo, chupa la almeja, escupe la concha |
| picotear, escarbar-picotear, sondear-grietas, pastar-ave | pinzón, paloma, chova, cucuve; gallina, pavo, perdiz; treparriscos; ánsar | mira con un ojo, picotea y traga con el pico arriba; las gallináceas rascan antes; el treparriscos sondea de lado; el ánsar arranca a tirones |
| filtrar-pato | pato | chasquea el pico en el agua y se vuelca con la cola al cielo |
| desgarrar-garras / tragar-huesos | águila, gavilán, cernícalo, buitre / quebrantahuesos | pisa la presa y arranca tiras hacia arriba / traga el hueso entero con el cuello al cielo |
| zambullida / arrebatar-al-vuelo / cazar-al-vuelo / perseguir-tragar | piquero / fragata, petrel níveo / vencejo / pingüinos | picado con las alas plegadas / baja el pico al agua sin posarse / boca abierta en vuelo y la bola de insectos en la garganta / nada y traga entero |
| ramonear-reptil, raspar-algas, lanzar-mordisco | tortuga, iguana terrestre; iguana marina; lagartija | estira el cuello, arranca y traga con la cabeza alta; raspa de lado; acecha, se lanza, sacude y traga a tirones |
| picar-tragar-entero | dragón (azdárquido; ficción) | pica una presa del suelo y la traga entera |
| masticar-mandibulas, lamer-chupar, sifonear, esponjear, perforar-succionar | langosta, cucaracha, escarabajos, hormiga, avispón, mariquita, crisopa, isópodo, anfípodos; abeja, abejorro; mariposa; moscas y sírfido; mosca ladrona, tardígrado, larvas de crisopa, sírfido y asílido | las piezas de siempre con su comida (hoja, flor, fruta, pulgón que se vacía) y sus fases |
| raptorial / mascara | mantis (y ninfa), libélula / náyade | acecha y dispara las patas raptoras (la libélula, al vuelo) / la máscara sale y vuelve con la presa |
| oruga-hoja, alimentada, ganchos-bucales | oruga; larvas de abeja, abejorro, avispón, hormiga y escarabajo enterrador; larvas de mosca | come la hoja en arco; pide y recibe la papilla; raspa con los ganchos |
| ayuno | las 13 pupas | no comen (no tienen el gesto) |
| tentaculos-a-boca, brazos-pico, filamentos-moco | hydra, medusas, nautilo; pulpos, kraken; calamar vampiro | los tentáculos llevan la presa a la boca; los brazos abrazan el cangrejo bajo el cuerpo; la nieve marina llega a los brazos |
| succion, senuelo, colmillos, mandibula-proyectable, succion-cortar | celacanto, pez linterna, pez caracol, hallucigenia (hipótesis); rape; pez víbora; tiburón duende; tiburón de Groenlandia | la boca se abre de golpe y la presa entra; la esca se mueve; la cabeza se alza; las mandíbulas salen; muerde y gira para cortar |
| filtrador-sesil, corona-ciliada, quimiosintesis, pastar-bacterias, depositivoro, estomago-evertido, masticar-patas | esponja, almeja; rotífero; gusano de tubo (sin boca: solo abre el penacho); gusano de Pompeya, gamba; holoturias; estrella de mar; cangrejo herradura | partículas que entran; cilios que baten; penacho; raspan la película; tentáculos con sedimento; abraza la almeja y saca el estómago; las bases de las patas trituran |

Nuestro (supuesto, a afinar al verlo): la duración de cada ciclo (ralentizada para verse), el tamaño de la comida y que
la presa de la anaconda sea una capibara joven (~0,6 m); el malamute y el beagle comen como el lobo; el dragón como un
azdárquido; el kraken como el pulpo. Cambios mínimos fuera: la mandíbula de los vertebrados gira de lado (±0,25 rad, para
masticar) y la de la anaconda abre hasta 2,2 rad.

T19b, en los gestos de siempre: las **primarias y rectrices** se abren al volar y se pliegan al posarse; en alerta la
**marmota se yergue** sobre las patas traseras (con los pies a ras, por la cinemática); al acecho el **zorro salta** en
arco sobre el ratón cada 4,5 s. La cola en alerta y en calma la mueve solo su base (antes enroscaba las colas largas, y
el signo de «cola alta» estaba al revés).

## Especies

**Completas (23):** los **17 insectos de la nave** (abeja, abejorro, avispón, Apolo, langosta, mosca de la fruta, mosca
común, cucaracha, escarabajo enterrador, pelotero, mariquita, crisopa, sírfido, hormiga reina, mosca ladrona, libélula,
mantis), con el largo de `INSECT_LENGTH`; y del santuario 1 **ballena jorobada, orca, delfín mular, foca de Weddell,
oso polar y petrel níveo**, con el largo de su modelo.

**El pulpo** (T12, `pulpo.ts`, plan `cefalopodo`): sin huesos; cabeza (raíz) con ojos de pupila horizontal, pico,
sifón, manto y ocho brazos de ocho segmentos blandos (elipsoides, `blando`), cada uno con su ventosa, y la membrana en la
base. Su unidad L es el largo del manto. Sus proporciones cambian con la edad (`proporciones(dias)`, del embrión al
adulto: brazos de 0,3 a 3 mantos, 3 a 8 ventosas visibles, ojos y cabeza relativamente menores) y la figura se
**remodela** (`FiguraMorfologica.remodelar`) sin cambiar de piezas; `posePulpo` da sus posturas (plegado en el huevo,
enroscado para darse la vuelta, a chorro, flotando, dormido, trepando, gateando) y `mezclar` pasa de una a otra. Es el
mismo modelo en el huevo, en la boquilla y en el mar ([pulpo-gigante.md](pulpo-gigante.md)).

**El santuario 1 entero (T19a, `santuario1-mas.ts`)**: Berón, 14:09: «me parece que quedan animales por pasar a la galería y
reconstruir a detalle». Los ocho que faltaban, con su cara (ojos con brillo y párpado, boca, orejas, nariz o pico) y sus
fuentes:

![T19a: los ocho del santuario 1 y algunas fases de los insectos](../screenshots/morfologia-t19a.jpg)

| Especie | Plan y lo propio | Gestos propios |
| --- | --- | --- |
| Morsa | pinnípedo con `giraTraseras`; colmillos (piezas, 0,14 L ≈ 42 cm), bigotera de 30 vibrisas, pliegues del cuello; sin orejas | andar a cuatro aletas (gira las traseras bajo el cuerpo); alerta alzando los colmillos |
| Lobo ártico | cuadrúpedo digitígrado; orejas de punta, gorguera, labio negro, garras; cola caída (`colaReposo`) | — |
| Zorro ártico | digitígrado compacto, orejas cortas, cola gruesa de un tercio del cuerpo | — |
| Liebre ártica | `saltadora`: traseras largas plegadas con el pie entero en el suelo; orejas de punta negra, incisivos, bigotes | salto (las traseras juntas); alerta erguida sobre las traseras (ADW) |
| Reno | `pezunas`: ungulado sobre dos dedos con espolones; cornamenta de 16 piezas (vara, luchadera, candil medio, palma); melena y grupa blancas | — |
| Buey almizclero | `pezunas`; bosa y cuernos que bajan junto a la cara y suben en la punta; faldón casi hasta el suelo, joroba, silla clara | alerta bajando los cuernos (el anillo de defensa) |
| Pingüinos | `pinguino()`: erguidos, tronco vertical, aletas (húmero, radio y cúbito, mano planos) que cuelgan, pies planos; Adelia con el anillo blanco del ojo y pies rosas; emperador con parches amarillos y placa naranja | andar con bamboleo; nadar tendidos remando con las aletas |

Lo nuevo de `vertebrado.ts` no cambia a los que ya había: `Pieza` y `tramo` (huesos propios con su giro: cuernos,
cornamenta, colmillos; sin rango, no se mueven), `pezunas`, `saltadora`, `colaReposo` (cuadrúpedos), `giraTraseras`
(pinnípedos: rango mayor de las traseras; el cuerpo sube si las aletas delanteras no caben debajo) y `pinguino()` (plan
«ave», con su largo = su alto). `Movimiento.estilo` dice el gesto propio (`salto`, `bamboleo`, `cuatro-aletas`; en
alerta, `erguirse`, `cornear`, `colmillos`). En las escenas, el largo del pool es el mayor del modelo
(`morfologia-instancias.ts`): el pingüino, erguido, se dibuja con su alto.

**Las fases de los insectos (T19a, `insecto-fases.ts`)**, para la metamorfosis (T18, T20): ids `larva-<id>`, `pupa-<id>`,
`<id>-ninfa` (los de `animal-body.ts`), plan «insecto-fase» y su `fase` (de quién, etapa, desarrollo, tipo).

| Desarrollo | Fase | Cómo se hace | Especies |
| --- | --- | --- | --- |
| Completo | larva **ápoda** | `cuerpo()`: cabeza, tres segmentos del tórax y diez del abdomen con su perfil; las de abeja y abejorro, tumbadas en C | abeja, abejorro, avispón, hormiga (con su «cuello» y pelos), mosca ladrona |
| | larva **acéfala** (cresa) | sin cabeza: ganchos bucales, espiráculos delante y detrás | mosca, Drosophila, sírfido |
| | **oruga** (eruciforme) | seis patas de cinco segmentos, falsas patas con ganchitos en el 3.º–6.º y el anal, seis estemas, **osmeterio** que sale en alerta | Apolo |
| | **escarabeiforme** / **campodeiforme** | seis patas de cinco segmentos; en C de lado / patas largas, cabeza prognata (la crisopa, mandíbulas en hoz) | pelotero / mariquita, crisopa, enterrador |
| | pupa **exarata** | el adulto (`SPECS`) blanco, con las patas plegadas bajo el tórax, las antenas atrás y las vainas de las alas; ojos de su edad (Jay 1962); capullo translúcido si lo hila | abejas, avispón, hormiga y crisopa (con capullo), escarabajos |
| | pupa **obtecta** | una cubierta con las vainas de alas, patas y antenas; cremáster | Apolo (en capullo flojo), mariquita (sobre la piel de la larva), mosca ladrona (espinas) |
| | pupa **coartada** | el pupario rígido (sin rango) | mosca, Drosophila (cuernos espiraculares), sírfido (gota) |
| Incompleto | **ninfa** | la ficha del adulto sin alas, con cuatro esbozos y sus proporciones | langosta (saltona gregaria naranja y negra), cucaracha, mantis (abdomen arriba), libélula (náyade: **máscara** que se dispara al comer, nada a chorro) |

Gestos (`gestoFase`): las larvas reptan por **ondas** de la cola a la cabeza (cada segmento se alarga y adelgaza; las
falsas patas se levantan; las patas, alternas), comen moviendo la cabeza y la boca, se alertan alzando la parte de delante;
las pupas, quietas, retuercen el abdomen en alerta (los puparios, nada); las ninfas, los del insecto. La galería las enseña
como una especie más («fase de insecto»).

**Los de fuera del santuario 3 (T19b, `santuario3-mamiferos.ts`, `santuario3-aves.ts`)**: Berón, 14:09: «me parece que
quedan animales por pasar a la galería y reconstruir a detalle». Sobre el cuadrúpedo y el ave de `vertebrado.ts`, con
piezas que se añaden sin tocarlos (`santuario3-comun.ts`: `ampliar`, `cuernos`, `pezunas`, `garras`, `primarias`,
`rectrices`, `dedosAve`). L es el largo de su figura en la montaña (`size.z` de bioma-real.ts; los machos de las cabras,
por su `male`).

![T19b: íbice, markhor y bharal machos, marmota erguida, ardilla planeando, leopardo corriendo, zorro saltando, pika; quebrantahuesos y águila planeando, buitre, cernícalo cerniéndose, treparriscos trepando, perdiz corriendo, ánsar volando, paloma](../screenshots/morfologia-s3-galeria.jpg)

| Especie | Lo suyo (real, con su cita en la ficha; supuesto, dicho) |
| --- | --- |
| Íbice del Himalaya | cuernos del macho de 115 cm en **cimitarra** hacia atrás con **crestas** delante (0,71 L, nueve tramos), barba, raya dorsal, silla clara; la hembra, 27 cm |
| Markhor | cuernos del macho de hasta 160 cm en **sacacorchos** que se abren (el del Astor: más de media vuelta, planos), barba, melena en garganta y pecho, flecos en las cañas, patas negras y blancas |
| Bharal | cuernos del macho hacia **los lados** y luego atrás (80 cm), pecho y frente de las patas negros, franja oscura entre lomo gris y vientre blanco |
| Marmota de cola larga | cola del 37–55 % del cuerpo, orejas pequeñas, incisivos, garras; **se yergue** a vigilar |
| Pika orejuda | las cuatro patas casi iguales, orejas grandes y redondas, sin cola, mejillas rojizas |
| Ardilla voladora lanuda | cola de 43–54,5 cm (0,95 L), pelo lanoso, **patagio** que cuelga plegado y se tensa al planear |
| Zorro rojo | cola de más de medio cuerpo con la **punta blanca**, orejas de dorso negro, patas negras, **pupila vertical**, salta sobre el ratón |
| Leopardo de las nieves | **cola de 80–105 cm** (0,82 L) gruesa, cruz a 56 cm, rosetas en lomo, flancos y cola, orejas pequeñas, patas anchas |
| Quebrantahuesos | alas largas y estrechas, **cola en cuña** de 43–52 cm, **barba** negra, antifaz, pecho óxido |
| Buitre del Himalaya | alas anchas con «dedos», cola corta, **gorguera** clara, cuello con plumón, cara azul pálido |
| Águila real | pico ganchudo con cera, **nuca dorada**, tarso **emplumado**, garra del hallux de 4,5–6,3 cm, diedro al planear |
| Cernícalo vulgar | macho de capirote y cola grises, la cola con punta negra y borde blanco, dorso castaño con manchas, cera y anillo amarillos; **se cierne** |
| Chova piquigualda | negra brillante, **pico amarillo**, **patas rojas**, cola larga para su ala |
| Treparriscos | pico largo y curvo, alas redondas **carmín** con manchas blancas, garganta negra; **trepa** |
| Perdiz nival del Himalaya | garganta blanca con **bigotera castaña**, piel del ojo y patas amarillas, infracola blanca, rectrices de fuera rojizas; **corre** ladera arriba y **planea** abajo |
| Paloma nival | cabeza negruzca, collar blanco, alas grises con tres bandas, **cola negra con banda blanca** |
| Vencejo real | alas **en hoz** (0,57 m de envergadura en 22 cm), cola horquillada, cuatro dedos delante, garganta y vientre blancos; no anda |
| Ánsar indio | cuello largo, cabeza blanca con **barras negras**, pico y patas anaranjados, **dedos palmeados** |

**Las aves**: las **diez primarias** de cada mano y las **doce rectrices**, una a una (`rol: "pluma"`; su rango es lo que se
abren), con su forma: punta (halcones, vencejo, ánsar), «dedos» (buitre, águila, quebrantahuesos, chova) o redonda
(perdiz, treparriscos); cola en cuña, cuadrada, redonda u horquillada. Los **dedos por huesos**: tres delante y el hallux
detrás con sus uñas o garras (los cuatro delante en el vencejo; membrana en el ánsar). La envergadura al planear sale de
la real (±20 %, la prueba). **Los cuernos** (`rol: "cuerno"`): tramos girados sobre el anterior (curva, torsión y apertura),
rígidos. Las cabras tienen **hembra** (`ibice-hembra`, `markhor-hembra`, `bharal-hembra`), de cuernos cortos.

**Pendientes**: ninguno de los santuarios (`PENDIENTES` vacío tras T19a y T19b). Las larvas del lago (`larvas-lago.ts`)
siguen con su figura simple.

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

T19a, `santuario1-mas.test.ts`: los ocho hechos y no pendientes, a ras del suelo, simétricos, con cara completa; pezuñas que
pisan, cornamenta sobre la cabeza, cuernos que bajan y suben, colmillos hacia abajo y sin rango; la morsa con el pie trasero
bajo el cuerpo al andar; la liebre con traseras de 1,8 veces las delanteras, que salta y se yergue sin hundirse; el buey que
baja la cabeza y su faldón casi al suelo; los pingüinos erguidos, con aletas que cuelgan y reman tendidos y el bamboleo.
`insecto-fases.test.ts`: cada insecto con su ciclo como en `bioma.ts` (larva y pupa, o ninfa); ids y tipos; largos y
fuentes; a ras y simétricas; larvas con cabeza, segmentos y boca, patas según su tipo, osmeterio solo en alerta, ondas al
reptar; exaratas con seis patas plegadas y sin alas, coartadas rígidas, el capullo que envuelve la pupa; ninfas con seis
patas y cuatro esbozos, la máscara que se dispara y la ninfa que nada.

T19b, `santuario3.test.ts`: los 18 de bioma-real.ts, del santuario 3, con el largo de su figura (los machos por su
`male`) y no pendientes; tres medidas reales al menos y lo supuesto dicho; cara completa; de pie a ras del suelo; cuernos
del macho por tramos y más de 2,4 veces los de la hembra; el íbice con la punta muy atrás, el markhor con más de media vuelta
de torsión y subiendo, el bharal hacia fuera; las colas reales (leopardo, ardilla, marmota, zorro, pika); la marmota erguida
en alerta con los pies en el suelo; el patagio horizontal al planear y plegado en tierra; galope a destiempo y brincos con
las traseras juntas; diez primarias, doce rectrices y cuatro dedos por pata; la envergadura real al planear; primarias que
se abren y se pliegan, cola en abanico; los gestos de cada ave.

## La galería

También se abre desde la portada («Galería de animales e insectos», con «⌂» para volver); se gira con un dedo y se acerca con el pellizco con `map-gestures.ts` (la excepción de reglas.md §5.7, como los mapas 3D). `?morfologia` abre la galería sin pasar por la pantalla de inicio; `?morfologia=<id>&gesto=<gesto>&huesos&t=<s>` abre una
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

**Fuera del santuario 3 (T19b)**: `s3-biome-models.ts` dibuja con su pool («bioma») los 18 de la montaña: los adultos y
las crías de los mamíferos (las crías de las cabras con la hembra, de cuernos cortos); los pollos de las aves siguen como
polluelos de plumón. Los machos de las cabras (su tamaño pasa de la mitad de su `male`) llevan los cuernos grandes:
`RebanoMorfologico` con `variante(scale)`. El gesto, de lo que hace: en el viaje, su forma de ir (`biome-routine.ts`
`paceOf`: «vuelve corriendo» → correr, «trepa por la pared» → trepar, «planea» → planear); quieto, su estancia
(`cernerse` → cernirse, `termica` y `patrulla` → planear, `trepar` → trepar, `vigilar` → alerta erguida de la marmota,
`acecho` → el salto del zorro); al huir o cazar, correr; las grandes planeadoras planean todo su vuelo.

![T19b: un bharal hembra pastando y andando por la pradera, con su esqueleto](../screenshots/morfologia-s3-fuera.jpg)

| Sitio (fuera, 11:00) | Con esqueleto (media) | Llamadas antes → después | Triángulos antes → después | fps antes → después | `update` (ms) |
| --- | --- | --- | --- | --- | --- |
| Pedrera, junto a los íbices | 16,4 | 42 → 43 | 316 160 → 326 672 | 8,67 → 8,33 | 0,41 → 1,26 |
| Farallón, chovas y cabras | 12,9 | 42 → 43 | 315 856 → 324 862 | 7,29 → 7,12 | 0,56 → 1,41 |

Una llamada más (la malla de los bloques; la de las alas translúcidas no se usa fuera) y un 3 % más de triángulos; los
fps, dentro del ruido de SwiftShader con otros agentes en la máquina; posar ~0,85 ms más por fotograma en la CPU.

## Insecto-humanos (T10)

Berón, 2026-12-07: «los insectos pueden convertirse en insecto-humanos, pero en lugar de usar centauros como en Cold
Sanctuary, usaremos dos piernas grandes, que serán sus patas traseras (el último par mutado, de modo que sigan pareciendo
sus patas), y el resto de patas serán como brazos con manos; tienen que tener animaciones por tarea, especialmente de
clases de yoga».

![Insecto-humanos: abeja en Tadasana, mantis en Vrksasana, abeja en Virabhadrasana I y en Balasana, hormiga cogiendo del suelo, abeja enseñando](../screenshots/insecto-humanos.jpg)

| Archivo | Qué |
| --- | --- |
| `…/morfologia/insecto-humano.ts` | `insectoHumano(m)`: la transformación de cualquier insecto; la cinemática directa (`marcos`, `bloquesMundo`, `centroDeMasa`, `apoyo`), igual que la dibuja three.js |
| `…/morfologia/insecto-humano-tareas.ts` | `TAREAS` con su fuente y `poseTarea(m, tarea, t)`: el yoga y las tareas; `pose()` de `gestos.ts` las usa para los gestos (andar, comer, alerta, calma) |
| `…/morfologia/insecto-humano.test.ts` | la prueba (abajo) |

**El cuerpo.** El tórax y el abdomen, verticales (el mesotórax gira −90°: el dorso queda atrás y el vientre delante); la
cabeza, sobre el protórax mirando al frente, con sus ojos, ocelos, antenas y piezas bucales; las alas, plegadas a la
espalda (las abiertas de la libélula también). **Piernas**: el 3.er par, con sus segmentos de pata (coxa y trocánter =
cadera, fémur = muslo, tibia = pierna, tarso = pie con sus uñas), ×2,2 de grueso y alargadas hasta que la cadera quede a
0,53 de la estatura (Winter 2009, de Drillis y Contini 1966) o más si las de la especie son más largas (la langosta) o si
el abdomen cuelga más (hasta ×1,5 de las humanas); las caderas, a los lados del abdomen. **Brazos**: los pares 1 y 2, ×1,35
de grueso, colgando a los lados (los de arriba algo más abiertos); la tibia es el antebrazo y el tarso la palma, con tres
dedos y un pulgar de dos falanges y su uña de insecto; la mantis conserva las espinas de sus brazos raptores.

**Solo los pies tocan el suelo y el cuerpo se equilibra**: un ajuste curva hacia atrás el abdomen largo (la libélula lo
lleva como una cola), echa atrás las alas largas, alarga las piernas si los élitros llegan al suelo, y adelanta o atrasa
las caderas hasta que la plomada del centro de masa (bloques de igual densidad; las alas no pesan) caiga a un tercio del
pie, por delante del tobillo, como en las personas.

**Las tareas** (`poseTarea`): funciones puras del tiempo con los mismos huesos y rangos humanos (cadera, rodilla,
tobillo, hombro, codo, muñeca, dedos). Tras componer la postura: la pierna de atrás se abre lo justo para que los dos pies
pisen (Virabhadrasana), las caderas llevan los pies de apoyo bajo el centro de masa y los tobillos dejan la planta
horizontal, el abdomen y las alas se apartan del suelo, las manos llegan al suelo (Balasana) y lo más bajo queda a ras.

| Tarea | Qué hace | Fuente |
| --- | --- | --- |
| Cuello: barbilla, giro, oreja, círculos; hombros | el upa-yoga del juego (`animaciones.ts`): 45° abajo y 35° atrás, 70° a cada lado, 40° de lado; los cuatro hombros ruedan | `UpaYoga.cs` y `yoga-asanas-spec.md` de Cold Sanctuary (supuesto) |
| Tadasana | de pie, los pies juntos, los cuatro brazos a los lados; respira | Iyengar 1966 (real) |
| Vrksasana | sobre el pie izquierdo, la planta derecha junto al muslo izquierdo y la rodilla afuera; brazos de arriba sobre la cabeza con las palmas juntas, los de abajo en oración | Iyengar 1966 (real) |
| Virabhadrasana I | la pierna derecha delante doblada, la izquierda estirada atrás; brazos de arriba arriba, los de abajo abiertos; mira arriba | Iyengar 1966 (real) |
| Balasana | de rodillas sobre los talones, el tronco sobre los muslos, la frente abajo, los brazos de arriba delante en el suelo | Yoga Journal; Yoga Namaskar de Cold Sanctuary (real) |
| Andar erguido | las piernas alternas (0,9 zancadas/s), los cuatro brazos a contratiempo | nuestro |
| Coger | se agacha, las manos de abajo cierran los dedos sobre el objeto y lo suben | nuestro |
| Señalar (enseñar) | el índice derecho de arriba señala la pizarra; las manos de abajo explican; las mandíbulas hablan | nuestro |

El yoga va por respiraciones Ujjayi (8 s de inhalar y 8 de exhalar, como en Cold Sanctuary): cada asana se toma en 3 s,
se sostiene 16 s y se deshace en 3 (`enAsana`); al respirar, el abdomen se hincha (los insectos ventilan con él).

**La prueba** (`insecto-humano.test.ts`): los 17 insectos se convierten; cada esqueleto es un árbol; conservan cabeza,
ojos, antenas, boca, alas y abdomen; dos piernas de pata engrosadas, cuatro manos de tres dedos y pulgar; tórax vertical,
cabeza arriba mirando al frente, cadera a la altura humana; de pie solo los pies tocan el suelo y el centro de masa cae
sobre ellos; en cada tarea y a lo largo del tiempo, ningún giro fuera de su rango y todo a ras del suelo; en cada asana de
pie el centro de masa sobre lo que apoya; Vrksasana sobre un pie con el otro en alto; Virabhadrasana con los dos pies
pisando; Balasana de rodillas con las manos en el suelo; el cuello del upa-yoga con sus ángulos; andar alterno; coger
cierra la mano; señalar estira el índice.

**La galería**: en cada insecto, el botón **Insecto-humano** (y **Insecto** para volver); sus tareas en una fila que se
desliza (las de yoga en azul). `?morfologia=<id>&humano&tarea=<tarea>&t=<s>`; gancho
`window.codeshipMorfologia.humano(si, id, tarea, t)`. Revisada en vivo el 2026-12-07 (Playwright, iPhone 13).

**T11 (los maestros, [maestros-s3.md](maestros-s3.md))**: tareas nuevas de su jornada: **comer sentado** (muslos
horizontales sobre el taburete, los brazos de abajo llevan la comida a la boca), **descansar** sentado en una rama con las
piernas colgando, **dormir** acurrucado y **volar** erguido con las alas abiertas batiendo; `asiento(m, tarea)` da la
altura del asiento y dónde quedan los muslos, y `velocidadAndar(m)` la velocidad a la que el cuerpo avanza para que el
pie que pisa no resbale (0,6–0,9 estaturas por segundo). Arreglado de T10 (Berón: «la libélula con la cola enroscada, el
pie de la Vrksasana que no llega al muslo y la pierna de apoyo inclinada»): el abdomen largo se echa atrás **recto desde
su base** como una cola (antes se curvaba segmento a segmento) y la **Vrksasana** se resuelve por la cinemática una vez
por especie (`vrksasanaFinal`, guardada en `vrksasana-resuelta.ts`): la planta derecha contra la cara interna del muslo
izquierdo con los dedos abajo y la rodilla afuera, y el equilibrio con la pierna de apoyo casi vertical (de lado, de
21–33° a 5–16° en la mayoría), el cuerpo, el pecho y el abdomen algo inclinados sobre ella; si no llega (el carroñero),
a la pantorrilla, la variante de principiante. Los de caderas muy anchas (escarabajos, abejorro) siguen más inclinados.

## Formas con rasgos de quien las toma (T54)

Berón, 2026-12-10 (D49): «los insectos al adquirir la forma humana siguen teniendo detalles que los hacen ver como
insectos… si los humanos usan el de adquirir forma de insecto, deben conservar detalles que les hagan ver como humanos».
El hechizo «Cambio de forma» ([grimorio.md](grimorio.md) §Hechizos de estado) dibuja la forma tomada con esta librería,
sin modelos nuevos: `…/morfologia/rasgos-forma.ts` (con su prueba `rasgos-forma.test.ts`).

| Función | Qué |
| --- | --- |
| `humanoEnForma(especie, persona)` (T85, abajo) | una persona en la forma de **cualquier** especie: ella con la postura y las extremidades de la especie (sustituye a `insectoConRasgosHumanos`, que solo ponía pelo, cara y camiseta sobre el insecto) |
| `insectoEnFormaHumana(especie)` | su insecto-humano (T10), con la paleta de su especie |
| `insectoConColoresDe(destino, origen)` | el cuerpo del otro con los colores de su cutícula |
| `RASGOS_ESPECIE` | lo que mejor se lee en el móvil de cada especie en su forma humana (abajo) |

Se calcula una vez por especie y persona (caché). Los rasgos de una persona salen de su `Look`
(`sanctuary-one/data/looks.ts`, `rasgosDeLook` en `adapters/three/forma-figura.ts`): Doménica, pelo lavanda largo, piel
clara, camiseta verde.

**Lo que se lee de cada especie en su forma humana** (los maestros a 1,85 m; revisado en vivo en el móvil con el avispón):

| Especie | Lo que conserva y se lee |
| --- | --- |
| Abeja | tórax pardo dorado y abdomen ámbar con bandas oscuras; antenas acodadas; alas a la espalda |
| Abejorro | negro y peludo con la cola anaranjada; antenas acodadas; alas a la espalda |
| Avispón | cara y banda del abdomen amarillo anaranjado sobre pardo oscuro, patas amarillas; alas a la espalda |
| Apolo | las grandes alas blancas con manchas negras y ocelos rojos, plegadas a la espalda; antenas en maza |
| Langosta | pardo verdosa; piernas saltadoras largas; tegminas a la espalda; antenas filiformes |
| Mosca de la fruta | ojos rojos; abdomen claro con bandas oscuras; antenas aristadas |
| Mosca común | gris con cuatro franjas negras en el tórax; ojos rojizos grandes |
| Cucaracha | pardo rojiza, el escudo del pronoto con su borde amarillento; antenas largas |
| Escarabajo enterrador | negro con dos bandas anaranjadas en los élitros; antenas en maza |
| Pelotero | negro con élitros pardo rojizos; antenas en abanico |
| Mariquita | élitros rojos con siete puntos negros a la espalda; cuerpo negro |
| Crisopa | verde pálido con ojos dorados; alas en tejado a la espalda |
| Sírfido | abdomen anaranjado con bandas negras; ojos rojizos |
| Hormiga | cabeza y tórax pardo rojizos y gáster negro; antenas acodadas |
| Mosca ladrona | la barba (mystax) y los ojos grandes; abdomen largo |
| Libélula | cuerpo dorado y abdomen largo como una cola; cuatro alas a la espalda |
| Mantis | verde, con los brazos raptores de espinas y la cabeza triangular |

## Un humano transformado sigue siendo humano (T85, D109)

Berón, 2026-12-11: «Doménica no es la única hechicera humana, los demás humanos también deben tener sus formas
transformadas; que los humanos conserven caras y cabello en formas insecto sería ideal; de hecho me parece que los
animales e insectos lo único que cambian es su postura y quizás composición ósea, entonces los humanos serían igual…
podrían ganar extremidades, cambiar proporciones y postura/estructura, pero seguirían viéndose como humanos, con ropa,
piel, dedos, etc.». Una sola función, de los datos de la especie, para cualquier especie y cualquier persona:
`…/morfologia/humano-en-forma.ts` `humanoEnForma(m, persona)` (prueba `humano-en-forma.test.ts`). FICCIÓN.

| De la especie | De la persona |
| --- | --- |
| el esqueleto entero: articulaciones, ids, reposos y rangos (la postura: cuadrúpedo, a seis patas, alada, reptante, de aletas), así que **anda, vuela (D101), nada y come con los gestos de su especie** | **la cabeza**: humana, erguida y mirando al frente (su giro de reposo deshace el del cuello), del 13 % de la medida mayor del cuerpo; ojos (blanco, iris de su color, pupila), cejas, nariz, labios, orejas |
| lo que gana: alas (sus membranas y manchas), cola (de piel), antenas (del color de su pelo), plumas (del color de su ropa), tentáculos y brazos blandos (de piel), aletas (la caudal, del pantalón: sirena) | **el pelo**: casquete (o gorro), sienes, nuca; melena si es largo; flequillo, barba y gafas si los lleva |
| — | **la ropa**: tronco con la camiseta (o chaqueta, chaleco), cadera y patas de atrás con el pantalón o la falda, mangas y antebrazos (piel o manga larga), pies calzados (zapatos o botas) |
| — | **las manos**: cada extremidad delantera (patas 1 y 2 de un insecto, manos de los vertebrados, punta del ala, aleta pectoral) acaba en una mano de piel con **cuatro dedos y un pulgar**; si la mano llega al suelo, los dedos se apoyan planos en él (el cuadrúpedo anda sobre las manos) |

Fuera: lo de la cara del animal (ojos compuestos, ocelos, mandíbulas, palpos, probóscide, pico, hocico, orejas,
cuernos, colmillos) y las garras, uñas y pezuñas. Las extremidades y el tronco se engruesan a lo menos de una persona
(en cabezas: brazo 0,4, muslo 0,46, tronco 1,3 × 1,05); la forma se asienta en el suelo. Unos 20 bloques más que la
especie (≤ 250 bloques, 12 triángulos cada uno: por debajo de los 5 000–7 500 de una persona). Se calcula una vez por
especie y persona. Los rasgos salen de su `Look` (`rasgosDeLook`, `rasgosDe(nombre)` en
`adapters/three/forma-figura.ts`). Galería: `?morfologia=<id>&persona=Doménica` (o cualquier nombre), botón «Persona».

![Doménica en forma de abeja (arriba) y de lobo ártico (abajo), en vivo en el 3: su cara, su pelo lavanda, su camiseta
verde, su pantalón y sus zapatos; manos de cinco dedos (las del lobo, apoyadas en el suelo)](../screenshots/t85-domenica-abeja-lobo.jpg)
![Galería: Kushal en forma de fragata (gorro, gafas, barba, chaleco; plumas del color de su ropa), Doménica en forma de
libélula volando y Karen en forma de pulpo](../screenshots/t85-galeria-fragata-libelula-pulpo.jpg)
![Ivelyna, entrenadora del 3, volando su viaje en su forma propia (pato), detrás de Doménica](../screenshots/t85-ivelyna-forma-pato.jpg)

**Quién se transforma**: Doménica con el «Cambio de forma» (todas las especies, `forma-figura.ts`) y las entrenadoras
del 3 (hechiceras, D1), que vuelan sus viajes en su **forma propia** (`magia/domain/formas.ts` `formaPropia`: una de
`FORMAS_ALADAS`, siempre la misma para cada una), cerca de la cámara (70 m) y cinco a la vez como mucho
(`adapters/three/s3-trainers.ts`); lejos o prestadas a un reto o a la clase, su figura de siempre.

## Planes de forma humana: el animal sigue siendo su animal (H9, H10)

Berón (2026-12-15): «las formas humanas de los maestros parecen los maestros insectos reutilizados, por ejemplo el
tiburón tiene 4 brazos, las extremidades super anchas… ¿Sabrías evaluar a los demás animales para crearles formas
humanas que mantengan en lo posible la forma animal?». Lo inverso de D109: el **animal** en forma humana conserva su
forma. Cada maestro tiene su **plan de antropomorfización** (`fauna/data/morfologia/plan-humano.ts`, `PlanForma`): el
tronco erguido, la cabeza, el cuello (nuevo o suyo), de qué parte salen los brazos (y cuántos pares) y las piernas,
qué miembros suyos se conservan en otro sitio y qué rasgos debe tener la forma. `criatura-humana.ts` lo sigue: arma
la forma con la misma transformación de los insecto-humanos (para que hagan el yoga y las tareas), quita el segundo
par de brazos si el plan dice uno, pone el cuello y añade sus rasgos antes (tronco y cabeza, cuentan para el
equilibrio) y después de ponerse de pie (en brazos, piernas y cuello). Con un solo par, ese par hace lo de las manos
de abajo al coger y al comer (`insecto-humano-tareas.ts`).

Pruebas (`plan-humano.test.ts`; y en `aerial-sanctuary/application/maestros.test.ts` y `sanctuary-one/data/maestros.test.ts`):
todo maestro (los 15 del 2 y el emblema, los 14 del 1, los 17 del 3) tiene plan; brazos + piernas + resto ≤ los
miembros del animal + los nuevos del plan; la forma tiene las manos, los pies y los miembros «extra-» que dice; el
brazo ≤ 0,32 y el muslo ≤ 0,45 del ancho del tronco (nada de «súper anchas»); conserva sus rasgos; el cuello si el
plan lo da; el tiburón con los brazos por encima de las pectorales.

| Maestro | Tronco | Brazos (pares) | Piernas | Cuello | Lo demás que conserva | Nota |
| --- | --- | --- | --- | --- | --- | --- |
| Tiburón de Groenlandia | el cuerpo robusto, vertical; dos dorsales en la espalda | 1, **nuevos**, sobre las pectorales | la cola y la caudal partidas (un lóbulo por pantorrilla) | **nuevo**, con las 5 branquias | gran cabeza de hocico corto, boca por debajo con dientes finos arriba y anchos abajo, ojos con copépodo, pélvicas | esculpido (H10) |
| Pulpo | la masa visceral bajo el manto | 1, el primer par de brazos | el par de atrás (el pulpo anda sobre dos: Huffard et al. 2005) | no | manto, sifón, ojos de pupila horizontal; los otros 4 brazos como falda | |
| Hydra | la columna (ya vertical) | 1, dos tentáculos | **nuevas**: la columna partida, medio disco basal por pie | no | hipostoma con la boca, 4 tentáculos de corona, cnidocitos | |
| Tardígrado | el barril | 1, el primer par | el cuarto par (el de atrás) | no | 2.º y 3.er par cortos en la tripa, garras, estiletes | |
| Hallucigenia | el tronco fino con 7 parejas de espinas | 1, el primer par con garra | el último par | **suyo**, largo, con los 3 pares de tentáculos | 5 pares cortos en la tripa | |
| Medusa inmortal | el manubrio con el estómago rojo | 1, haz de tentáculos | haces de tentáculos | no | campana como casco, bulbos, 12 tentáculos de velo | |
| Estrella de mar | el disco de pie | 1, dos brazos | dos brazos | no | la cabeza es el brazo de arriba con su mancha ocular; 2 brazos que rebrotan a la espalda | simplificado: la cabeza, un bloque |
| Rotífero | el cuerpo telescópico | 1, **nuevos** | el pie partido en sus dos dedos con espolón | suyo, telescópico | corona de dos ruedas, manchas rojas, trofos, anillos | |
| Esponja de vidrio | el manguito poroso | 1, **nuevos** | **nuevas** | no | la espícula atravesándola, el ósculo, los poros | simplificado: sin miembros propios |
| Almeja de Islandia | el cuerpo entre las valvas | 1, **nuevos** del manto | el pie partido (1 nueva) | no | valvas con anillos, charnela, sifones | simplificado: cabeza nueva (es acéfala) |
| Gusano de tubo (frías) | vestimento y tronco en su tubo | 1, **nuevos** de los pliegues del vestimento | **nuevas**, de las raíces | no | penacho rojo, tubo anillado, raíces | |
| Gusano de Pompeya | el cuerpo de anillos | 1, el primer par de parápodos | el último par | no | branquias rojas, vellón, 3 pares de parápodos, tubo | el n.º de parápodos, supuesto |
| Nautilo | el cuerpo; la concha a la espalda | 1, haz de tentáculos | haces de tentáculos | no | capucha, ojos de agujero, 8 tentáculos de barba | |
| Cangrejo herradura | prosoma y opistosoma con branquias en libro | 1, el primer par de patas | las patas empujadoras con sus hojas | no | caparazón, ojos compuestos, quelíceros, 3 pares cortos, telson | |
| Celacanto | el cuerpo de pez | 1, las pectorales lobuladas | las pélvicas lobuladas | **nuevo** | dos dorsales, cola de tres lóbulos, flecos de radios, manchas | |

Los del **1** (figura de los integrantes con la cabeza y la cola de su especie, `s1-maestros.ts`): brazos de las patas
delanteras (o de las alas), piernas de las traseras; ya cuadran. Los del **3** siguen el plan de Berón del 2026-12-07
(4 brazos de los pares 1 y 2, piernas del 3.º): son sus seis patas.

**H10, el tiburón esculpido** (`esculturas-tiburones.ts`, B8): el de Groenlandia, animal y en forma humana, con el
cuerpo fusiforme y grueso de una pieza, la cabeza ancha de hocico corto y redondo, la boca por debajo con las filas de
dientes (tubos finos arriba, cuchillas cuadradas con la cúspide torcida abajo), las 5 branquias pequeñas, los ojos
pálidos con su copépodo, dos dorsales sin espinas, sin anal, pectorales, pélvicas y la caudal con el lóbulo de arriba
largo. La galería (`?morfologia=somniosus`, y con `&humano`) dibuja las esculturas que haya (`ESCULTURAS_GALERIA`;
con «Huesos», los bloques). Pendiente: esculpir al tiburón duende y a los demás peces genéricos; la forma humana
esculpida en la escena de la nave del 2 (hoy, bloques).

![El tiburón de Groenlandia esculpido, animal y en forma humana (H9, H10)](../screenshots/h9-tiburon-forma-humana.jpg)

## El gesto de una forma tomada: vuelo propio y paso con las marchas (T79)

Berón, 2026-12-11 (D101): «me he convertido en libélula y parece que no vuela correctamente, parece que está caminando…
debería realizar su propia animación de volar… usar las alas y quizás recoger las patas? En animales que no vuelan sí
que la animación es como nadar pero en los que ya son voladores deberían tener su propia animación de vuelo… con el
cuerpo de libélula en un piso humano las marchas… dejaba la animación de correr y parecía dar saltos de lugar».
Puro, en `…/morfologia/gesto-forma.ts` (prueba `gesto-forma.test.ts`); lo usa `adapters/three/forma-figura.ts`.

| Qué hace su cuerpo | Gesto | De dónde sale |
| --- | --- | --- |
| Con «Volar», en el aire **o bajo el agua**, o cayendo de un borde, con alas | `volar` de su especie: su aleteo, los dos pares desfasados de la libélula (`desfaseAlas`), los halterios a contratiempo, las patas recogidas (echadas atrás y alzadas al vientre) y el cuerpo tendido a la altura de su pecho (`ALTURA_VUELO_L`, no 0,7 L sobre la peana como en la galería) | `vueloDe(m)`: alas en el esqueleto (alas, élitros, plumas, patagio) y el gesto «volar»/«cernirse» (aleteo) o «planear» (planeo) de su especie |
| Con «Volar» y sin alas (la hormiga) | `nadar` en el aire, remando con las patas, como la figura humana | `morfologiaDeForma`: a los insectos se les añade «nadar» (FICCIÓN: antes caían en «andar») |
| Bajo el agua sin «Volar» | `nadar` | |
| En el suelo | `andar` con el paso al ritmo de lo que avanza (una zancada de `ZANCADA_L` = 0,6 largos por ciclo, entre su paso de siempre y `PASO_MAX_HZ` = 6 Hz), o `calma` con histéresis (`seMueve`: arranca a 0,5 m/s, para a 0,2) | antes, el paso iba a su ritmo de siempre (2 Hz la libélula) aunque corriera a x9, y al chocar o en un fotograma lento saltaba de andar a quieta |

**El batido que se ve** (`ritmoVisible`, gestos.ts): hasta 10 aleteos/s, a 0,6 de su ritmo; más rápido, en escala
logarítmica (1,5 + 4,5·log10 Hz) hasta ~12 Hz: la abeja (250/s) bate a 12,3, la mosca (190/s) a 11,8, la libélula
(38/s) a 8,6 y la mariposa (10/s) a 6 (antes todo lo de más de 20/s iba igual, a 12).

**Las marchas sin saltos** (`free-walk.ts`): la zancada que mueve las piernas de la figura humana y el vaivén de la
cámara al correr se queda en `STRIDE_MAX_HZ` = 3,5 ciclos/s (x1, su esprint real, va a 2,3; a x3–x9 iba a 7–20 y, a
30–60 fotogramas por segundo, las piernas y la cámara saltaban al azar); y ese vaivén se escala con la altura de sus ojos
(`feel(sprinting, ojos)`: en forma de insecto, la mitad), para que la figura no bote en la vista de 3.ª persona.

En vivo (iPhone 13, 3.ª persona): la libélula vuela con sus cuatro alas desfasadas en el campus del 3 y bajo el agua de
la nave del 2; la abeja, con las patas atrás; la hormiga rema en el aire; la libélula corre con las marchas en un piso
humano sin cortar el paso. Ganchos: `codeshipS3.grimorio.gestoForma`, `GrimorioJugadora.gestoForma`.

![T79: la libélula volando (de lado), bajo el agua del 2, la abeja, la hormiga y la libélula corriendo con las marchas](../screenshots/t79-vuelo-alas.jpg)

Las formas de vertebrados que añada el catálogo (T78, D99) toman su vuelo de los mismos datos: las aves que vuelan,
«volar» con sus alas y las patas recogidas; la ardilla voladora, «planear»; las demás, nadar si su especie nada.

## Conductas (T18)

Berón, 2026-12-07 (14:09): «parece que el oso polar no tiene cara; sería ideal que la galería muestre más comportamientos
del animal, como es de madre, cómo se defiende, cómo ataca, cómo interactúa con otros de la misma especie, cómo pone huevos
o da a luz, cómo duerme, cómo caza, cómo construye el nido, cómo nace, fases de metamorfosis; se pueden poner filtros…
serían animaciones que incorporarían a más individuos, ¿no?».

![Una conducta por categoría: osa amamantando en la guarida, bola de calor contra el avispón, orcas con la ola, danza de la abeja, parto de la osa, delfines durmiendo con medio cerebro, foca abriendo su agujero, eclosión del petrel, oruga del Apolo, red de burbujas, la libélula que sale del agua, el pulpo madre](../screenshots/morfologia-conductas.jpg)

**La cara del oso.** El ojo quedaba dentro del cráneo (`ojoEn` x 0,9 y el ojo más estrecho que el hueco): ahora
`cabeza()` lo saca siempre al menos 0,15 de su lado y el del oso es mayor y más adelante. La prueba
(«los ojos asoman del cráneo») lo pide en todos los vertebrados, con el ojo oscuro en las cabezas claras.

| Archivo | Qué |
| --- | --- |
| `…/morfologia/conductas.ts` | el modelo: `Categoria` (crianza, defensa, caza, social, puesta y parto, sueño, nido y refugio, nacimiento, metamorfosis, alimentación), `Conducta` (descripción, fuente con etiqueta, medio, duración, momentos que se narran), `Actor` (papel, especie de la librería o `Forma` simple, tamaño), `Paso` (acción, sitio, rumbo, cabeceo, escala, visible) y `estadoActor` (interpola) |
| `…/conductas-s1.ts`, `…/conductas-insectos.ts` | los datos: 43 conductas del santuario 1 y el pulpo, 92 de los 17 insectos |
| `…/conductas-s1-mas.ts`, `…/conductas-s3-mamiferos.ts`, `…/conductas-s3-aves.ts` | T20: 48 de los ocho de T19a, 41 de los mamíferos y 52 de las aves de T19b |
| `…/conductas-s1-artico.ts` | K8: las de la foca anillada, la beluga, la gaviota marfil y el arao |
| `…/conductas-anaconda.ts`, `…/conductas-malamute.ts`, `…/serpiente.ts` | T38: las seis de la anaconda y las seis del malamute; los gestos y las acciones de la serpiente |
| `…/especies-en-escena.test.ts` | T38 (D22): toda especie de una escena, con su catálogo propio |
| `…/conductas-catalogo.ts` | `CONDUCTAS`, `conductasDe`, `conductaDe`, `enCategoria` (T20 añade aquí una línea por archivo nuevo) |
| `…/conductas-poses.ts` | `poseAccion`: los gestos y las acciones nuevas (dormir, tumbado, mamar, excavar, morder, erguido, luchar, saltar, coletazo, danzar, vibrar, poner, acicalar, incubar, escupir, amenaza, quieto; y de T20, embestir y abalanzarse), dentro de los rangos |
| `src/adapters/three/morfologia-escena.ts` | `EscenaConducta`: todo el reparto, su medio y la secuencia |
| `…/conductas.test.ts` | la prueba (abajo) |

**El reparto.** Cada actor es un individuo de la especie (adulto, madre, padre, cría, pareja, grupo, rival), otra especie
de la librería (la presa o el depredador: la foca para el oso y la orca, la abeja para el avispón, la mosca para la mantis
y la mosca ladrona) o una forma simple: huevo, huevos, racimo de huevos, huevo con tallo, ooteca, cápsula de huevos,
nido de piedras, nido de papel, celda y panal, vasija de miel, guarida de nieve (en corte), cueva, agujero en el hielo,
témpano, ola, flor, planta, hierba, fruta, pulgones, pez, banco de peces, kril, burbujas, barro, cangrejo, carroña,
estiércol, tinta, aceite, págalo (silueta) y la exuvia. Las larvas, pupas y ninfas son las de la librería
(`insecto-fases.ts`, T19a: `faseDe`), a su tamaño real: la oruga y la crisálida del Apolo, la ninfa de la libélula en el
fondo del agua, la larva en C de la abeja en su celda translúcida, las larvas del enterrador junto al ratón. Quedan formas
mínimas (larva, oruga, ninfa, pupa, crisálida) solo para una especie sin sus fases; la conducta lo dice en `pendiente`. Las medidas van en largos del protagonista y
el tamaño de otra especie sale de su largo real: las escalas relativas son las reales (la cría de oso de 30–35 cm junto
a su madre; la paralarva del pulpo, ×5 para verse, lo dice su nombre).

**La escena.** El protagonista mide 2 m (como en los gestos); el medio pone el suelo (tierra, nieve, hielo, roca,
flores, panal, hojarasca), el agua (superficie translúcida y el volumen azulado: lo sumergido se ve teñido) o el techo de
hielo (`bajo-hielo`). Lo que está en el suelo se asienta (lo más bajo toca el suelo: la osa tumbada, el oso erguido). La
cámara encuadra la escena entera y en el agua mira más de lado.

**Qué hay** (al menos cinco conductas por especie y cuatro categorías; cada una con su fuente, casi todas reales):
la osa que cava la guarida, pare gemelos, amamanta, sale con las crías, acecha en el agujero de la foca con las crías
mirando, los machos que luchan jugando, la madre que defiende a las crías, el oso que duerme en un hoyo; la foca de
Weddell que raspa el hielo con los dientes, pare sobre el hielo, enseña a nadar, sopla aire en las grietas para sacar
peces, defiende su territorio y descansa; las orcas que cazan con una ola, el parto con otra hembra, comparten el salmón
con la abuela, descansan en grupo y se asoman; la ballena con la red de burbujas, la cría, el parto, el salto, el canto y
los grupos competitivos; el delfín que nace de cola, nada en la estela, duerme con medio cerebro, el anillo de barro y el
juego; el petrel con su nido en la grieta, el huevo por turnos, la eclosión, la ceba, el aceite contra el págalo y la
pesca; el pulpo madre con sus huevos, las paralarvas, la caza del cangrejo, la tinta, la guarida, el sueño activo y el
hectocótilo. Cada insecto tiene su **metamorfosis** (completa o incompleta) y lo suyo: la danza, las celdas, las
nodrizas, la bola de calor contra el avispón y la reina de la abeja; la reina del abejorro que funda e incuba y la
polinización por zumbido; el avispón que caza abejas en vuelo y ceba a las larvas; el cortejo con esfragis del Apolo; la
langosta gregaria; el canto de ala de la mosca de la fruta; la ooteca de la cucaracha; la pareja de enterradores que
entierra el ratón y ceba a las larvas; el pelotero que vive dentro de la boñiga (no hace bolas); el sangrado reflejo de
la mariquita; los huevos con tallo de la crisopa; el sírfido que se cierne y se disfraza de avispa; el vuelo nupcial, la
trofalaxia y el ácido fórmico de la hormiga; la mosca ladrona desde su percha; el tándem y la migración de la libélula;
el acecho, la amenaza, el canibalismo y la ooteca de la mantis.

**La galería.** «Gestos» y «Conductas (n)» bajo el título; «Conductas» enseña la fila de las de la especie (con su
categoría), el rótulo del momento y la **Ficha** con la descripción, la fuente, el reparto (papel, qué es, tamaño real y
su fuente) y los momentos. **Filtros**: santuario, plan corporal y categoría de conducta, y la lista de las especies que
pasan (◀ ▶ recorre solo esas). Todo con objetivos de 44 px y usable en vertical (iPhone 13, revisado en vivo).
`?morfologia=oso-polar&conducta=parto` abre una conducta; `&cat=crianza&s=1&plan=cuadrupedo` los filtros; `&t=` congela
el tiempo. Gancho: `codeshipMorfologia.conducta(id, conductaId, t)`, `conductas(id)`, `filtrar(s, plan, cat)`.

**La prueba** (`conductas.test.ts`): cada especie de T18 con cinco conductas o más de cuatro categorías o más; todas las
categorías en varias especies (la metamorfosis, en los 17 insectos); cada conducta con su especie, descripción y fuente
(las reales con URL o año); cada reparto válido (ids únicos, especie de la librería o forma con tamaño, pasos en orden,
acciones que existen); el reparto de su categoría (crías en la crianza, presa en la caza, nido en el nido, dos de la
especie en lo social, huevo, fase y adulto en la metamorfosis); las crías menores que sus padres; las especializadas
que pidió Berón; cada metamorfosis con las fases de la librería. Y las poses: ninguna acción fuera de rango, dormir cierra los ojos (un
solo ojo los cetáceos), la madre tumbada de lado, el oso erguido, el contoneo de la abeja.

**Pendiente:** las crías de insecto en la colonia de la nave siguen sin usar estas escenas; las hembras de las cabras
(`ibice-hembra`…) salen en las conductas del macho pero no tienen las suyas en la galería.

### Las especies de T19a y T19b (T20)

![Una conducta por especie de T20: la morsa que se iza con los colmillos, los lobos tras los bueyes, el zorro ártico de cabeza en la nieve, las liebres que boxean, la migración del reno, el círculo del buey almizclero, el Adelia que roba una piedra, el emperador que pasa el huevo, los íbices que chocan, el markhor que ramonea de pie, el bharal inmóvil en el risco, la marmota centinela, el almiar de la pika, la ardilla que planea, los cachorros del zorro, el leopardo ladera abajo, el quebrantahuesos con el hueso, los buitres en la carroña, el nido del águila, el cernícalo que se cierne, las acrobacias de las chovas, el treparriscos en la pared, el cortejo de la perdiz, la colonia de palomas y la de vencejos, y los ánsares en uve](../screenshots/morfologia-conductas-t20.jpg)

141 conductas más (276 en total), de las 26 especies que pasaron T19a y T19b, cada una con al menos cinco de cuatro
categorías o más y su fuente (real con su URL o su año; supuesto cuando el dato es de una especie pariente o nuestro, y
lo dice): `conductas-s1-mas.ts` (48: morsa, lobo y zorro árticos, liebre ártica, reno, buey almizclero, pingüinos de
Adelia y emperador), `conductas-s3-mamiferos.ts` (41: íbice, markhor, bharal, marmota, pika, ardilla voladora, zorro rojo,
leopardo) y `conductas-s3-aves.ts` (52: quebrantahuesos, buitre, águila, cernícalo, chova, treparriscos, perdiz, paloma,
vencejo, ánsar). Lo especializado: el **círculo** del buey almizclero con los terneros dentro y uno que sale a embestir
(NPS); la manada de lobos que pone a prueba a los bueyes (Mech 2007) y la ceba regurgitada (Mech 1999); el zorro ártico
que **salta de cabeza** a la nieve (acción `abalanzarse`), sigue al oso y tiene la camada más grande de los carnívoros;
la liebre que **boxea** y huye sobre las patas traseras; la migración del reno, el parto sincronizado y el liquen bajo la
nieve; la morsa que se iza con los colmillos («Odobenus»), duerme a flote con las bolsas de la garganta y sorbe almejas;
el emperador que **pasa el huevo** a los pies del macho, lo incuba 65 días sin comer, la **tortuga** que se turna y la
«leche» del esófago; el Adelia que **roba piedras** (Levick 1914), la exhibición extática y el borde del hielo con la
foca leopardo; los machos de íbice, markhor y bharal que **chocan los cuernos** (acción `embestir`; el markhor los traba y
retuerce); las cabras en **riscos** (forma `risco` con tres repisas, `repisa(M, k)`), el bharal inmóvil camuflado, el
markhor que ramonea de pie; la marmota **centinela** que silba y la familia que hiberna junta; el **almiar** de la pika;
la ardilla que planea hasta su cueva y come agujas de pino (Zahler y Khan 2003); el zorro rojo que salta orientado al
nordeste (Červený 2011) y entierra la comida; el leopardo que caza **ladera abajo**, marca las rocas y se tapa con la
cola; el quebrantahuesos que **suelta los huesos** sobre su losa y se tiñe en barro rojo (Negro 1999); los buitres en la
carroña; la danza en el cielo del águila; el cernícalo que **se cierne** y ve la orina del topillo en ultravioleta
(Viitala 1995); el treparriscos que trepa a saltitos; la perdiz que sube comiendo y baja planeando; la leche de buche de
la paloma; el vencejo que **duerme volando** 200 días (Liechti 2013) y pega el nido con saliva; los ánsares que cruzan
el Himalaya **en uve**, de noche y en montaña rusa (Hawkes 2011, Bishop 2015).

**Accesorios nuevos** (`morfologia-escena.ts`): risco con repisas, madriguera, almiar, hueso (gira al caer), carcasa de
ungulado, nido de palos y nido de hierba, piedra, almejas, pino, enjambre de insectos, liquen; el **págalo** con forma
propia (alas de dos tramos con la mancha blanca, pico ganchudo) y la **morena** (anguila con aleta dorsal y boca abierta,
que ondula), que antes eran siluetas. Donde la presa no está en la librería se usa la figura de otra a su tamaño real y
lo dice su nombre (el lemming y el topillo con la de la pika, la foca leopardo con la de Weddell).

**Arreglos de paso.** El pulpo dormido recoge del todo los brazos (salen casi en horizontal y se enroscan bajo el cuerpo:
`enroscado` en `conductas-poses.ts`) y cabe de sobra en su cueva. La galería centra la cámara en la figura (`centroY`): la
cabeza de los pingüinos ya no se corta; y en las conductas encuadra con algo más de margen. Las **alas plegadas** de las
aves (`vertebrado.ts`) quedan pegadas al costado: la plegadura es más cerrada (húmero 1,5, antebrazo −2,95, mano 2,85,
`ALA_PLEGADA`; los rangos se abren lo mismo al volar), el antebrazo es más estrecho y las **secundarias** son una pluma con
bisagra que plegada gira hacia atrás y se estrecha (`plegado`), y al volar se abre (`plumas` en `gestos-mas.ts`). Lo más
ancho de un ala plegada pasó de 4,8 a 1,9 veces el medio ancho del torso en el águila (de 5,2 a 2,1 en el buitre).

**La prueba** añade las 26 especies a la de cinco conductas y cuatro categorías, y «las especializadas de T20»: el círculo
con terneros y lobos, la manada, el salto del zorro, el boxeo, la migración y el parto del reno, la morsa en el témpano,
el huevo sobre los pies y la tortuga, la piedra robada, los choques de cuernos, el risco, la marmota erguida, el almiar,
el planeo, el leopardo y el bharal, el hueso, la carroña, el cernido, el vencejo que duerme y la uve de los ánsares.

### Más conductas y arreglos (T28, 2026-12-08)

Para que las escenas del santuario 1 usen la galería ([fauna.md](fauna.md) §En escena; `sanctuary-one/data/conductas-escena.ts`):
tres conductas de defensa nuevas, reales y con fuente: la jorobada que **defiende a su cría de las orcas** a coletazos
(Pitman et al. 2017, Mar Mamm Sci 33:7), la zorra ártica que **defiende a sus cachorros** con su ladrido de alarma
(Audet et al. 2002) y la loba que **defiende la guarida** de un oso con la manada (Ballard, Carbyn & Smith 2003). La
**liebre que boxea** ya no está tiesa como un palo: se sienta sobre los cuartos traseros (muslos hacia delante, pies
largos en el suelo, espalda algo encorvada) y golpea con las manos (`conductas-poses.ts`, `erguido`/`luchar`). Las
**hembras de las cabras** (íbice, markhor, bharal) tienen como suyas las conductas en las que son la madre (el parto,
el cabrito en el risco, las madres junto a los riscos): `conductasDe("ibice-hembra")`.

### Conductas fieles y catálogo obligatorio (T38, 2026-12-09)

Berón, D21: «se pidió investigar comportamientos para completar nuestro catálogo animal; si no se ha hecho o queda por
pulir, ponte con ello»; D22: «la anaconda y cada animal que se vaya a agregar debe cumplir con su catálogo propio
obligatorio»; D20: «la abeja colosal se debería parar sobre el tronco de estos árboles, era muy raro verla en tierra
firme, parece un fallo de comportamiento».

![La anaconda: la bola de apareamiento, la constricción y el parto de crías vivas](../screenshots/t38-anaconda.jpg)
![Corregido: la danza y el sueño de la abeja, ahora en el panal vertical, cabeza arriba](../screenshots/t38-abeja-panal-vertical.jpg)
![La abeja en reposo: el enjambre colgado de un tronco (galería), y en la nave agarrada al tronco de un árbol colosal y dormida en la pared de su celda](../screenshots/t38-abeja-reposo.jpg)

**La auditoría.** Cada especie que sale en una escena, contra su etograma real (la fuente de cada conducta está en su
ficha de la galería). «Fiel» quiere decir que lo que hace, el orden y la postura coinciden con la literatura que cita.

| Especie (dónde sale) | Qué faltaba o estaba mal | Qué se hizo | Pendiente |
| --- | --- | --- | --- |
| Abeja (nave del 3; la gigante) | **Todo lo de la colmena pasaba en un suelo horizontal**: el panal es vertical, la danza se orienta con la vertical (von Frisch 1967) y las obreras duermen en él colgadas a lo largo de la vertical (Klein et al. 2014). Faltaba su reposo fuera del nido. En el juego, la gigante **aprendía, comía y bailaba en la tarima del suelo** y dormía flotando bajo su celda | Escenas en **pared** (`Conducta.pared`): danza, celdas, nodrizas, bola de calor, puesta, metamorfosis y sueño, cabeza arriba (la joven, de cabeza dentro de una celda); conducta nueva **«El enjambre en el tronco»** (Seeley 2010; *A. cerana* enjambra y se muda: Oldroyd y Wongsiri 2006). En el juego, abajo | Colocarla en el tronco de los árboles nuevos y en el panal (T37, T25); la bajada del nacimiento aún acaba en la tarima |
| Mosca común (nave del 3, criadero) | «Se limpia» contaba como su sueño; no tenía su reposo real | **«Reposa de noche en lo vertical»** (Keiding 1986, OMS): techos, paredes, postes | Acicalarse sigue en la categoría «sueño» (no hay categoría de aseo) |
| Anaconda (santuario 1, globo y mar) | **Fuera de la librería y de la galería** (sin gestos de serpiente) | En `MORFOLOGIAS`; gestos de serpiente (`serpiente.ts`: ondulación lateral, reptar, comer, alerta con la lengua, enroscada en espiral); **seis conductas** reales (ADW; Rivas y Burghardt 2005): bola de apareamiento, parto de crías vivas en agua somera (vivípara, sin cuidado), caza al acecho con constricción, defensa en bola con almizcle, letargo en el barro, la hembra que se come a un macho. Sin párpados (duerme con los ojos abiertos) | — (su tamaño del juego, D26, es de T39) |
| Malamute (santuario 1, su cachorro en el piso de cría) | **Ninguna entrada**: salía en escena sin morfología ni conductas | Morfología (`santuario1-mas.ts`, AKC: alzada, orejas, cola en penacho, capa) y **seis conductas**: la reverencia del juego (Bekoff 1977), el aullido sin ladrido (AKC), el parto (Scott y Fuller 1965), el destete regurgitando (Malm y Jensen 1993), dormir enroscado (supuesto), cavar (AKC) | Su largo es supuesto (el estándar da la alzada) |
| Langosta, avispón | Sin su reposo (la langosta duerme subida a las plantas; el avispón, en su nido de papel, casi siempre en lo alto de un árbol: Monceau et al. 2014); «a veces en lo alto de un árbol» se queda corto | — | Pendiente: reposo nocturno de la langosta y el nido alto del avispón |
| Las otras 15 de la nave (abejorro, Apolo, Drosophila, cucaracha, enterrador, pelotero, mariquita, crisopa, sírfido, hormiga, mosca ladrona, libélula, mantis) | Revisadas: fieles a su fuente (la libélula *Pantala* se cuelga casi vertical para descansar; el abejorro macho duerme agarrado a una flor; la mantis come al macho solo a veces) | — | — |
| Oso polar, foca de Weddell, orca, ballena, delfín, petrel, pulpo | Revisadas: fieles (la caza al acecho en el agujero, la ola de las orcas, la red de burbujas, el sueño con medio cerebro, el aceite del petrel, el pulpo madre) | — | El delfín mular no es antártico (lo es su escena de Cold Sanctuary) |
| Los de los icebergs (Adelia, emperador, petrel, foca) | Revisadas: fieles (el robo de piedras, la guardería, el borde del hielo con la foca leopardo, el huevo sobre los pies) | — | — |
| Morsa, lobo y zorro árticos, liebre, reno, buey almizclero | Revisadas: fieles (la liebre que boxea es la hembra que rechaza al macho; el círculo de los bueyes) | — | Reno: la defensa contra los lobos y el abrigo y el rumiar del buey siguen como supuesto |
| Los 18 de fuera del 3 (y las hembras de las cabras) | Revisadas: fieles a sus fuentes | — | Los supuestos que ya decía T20 (alarma y sueño de la pika, la ardilla, el vuelo en pareja del quebrantahuesos, el dormidero del buitre…) |

**La abeja no se posa en el suelo (D20).** La causa: en su jornada (`aerial-sanctuary/domain/abeja-miembro.ts`),
aprender, comer y bailar la llevaban a `reposo()` de `adapters/three/s3-abeja.ts`, un punto **en la tarima del suelo de
la isla**, junto al mirador, con el cuerpo horizontal (la postura de estar de pie); y dormir la dejaba flotando bajo la
boca de su celda. Ahora:

- `fauna/domain/posadero.ts` (compartido, con su prueba): `REPOSO` (dónde reposa cada especie que no lo hace en el suelo:
  la abeja y la mosca, en vertical, con fuente), `PosaderoVertical` (un punto de una superficie vertical y su normal
  hacia fuera: tronco, panal o roca), `posaderoEnTronco` (la corteza de un tronco a una altura, del lado que mira a un
  punto), `posaderoEnPrisma` (la cara de una celda de cera) y `poseEnPosadero` (la raíz de la figura y su Euler «YXZ»:
  de cara a la superficie, cabeza arriba, el dorso fuera).
- `abeja-miembro.ts`: `SITIO_ABEJA` (dónde pasa cada tarea, con fuente: panal, tronco o aire; nunca el suelo, lo
  prueba), `troncoDeReposo` (provisional: el árbol colosal más cercano al centro, en su lado hacia el centro, el abdomen
  sobre el suelo y la cabeza bajo la horquilla) y `paredDeCelda` (dormida en la pared de su celda, cada abeja en su cara).
- `s3-abeja.ts` recibe el tronco (`src/s3-abeja.ts` le pasa el de `troncoDeReposo(colossalTrees(), …)`) y se gira al
  llegar (cabeceo −90°); la danza contonea sobre el eje del dorso, como en el panal.
- **Para T37 y T25**: den a `AbejasVivas` otro `PosaderoVertical` (el tronco de los árboles nuevos, la pared del panal)
  como cuarto argumento; la celda y la tarima no se tocaron.

**La pared en la galería.** `Conducta.pared` pone de pie el suelo de la escena (`morfologia-escena.ts`: el reparto y el
medio en un plano girado; se asienta en su marco y luego se gira) y la cámara la mira de frente; medio nuevo `tronco`
(corteza con surcos).

**El catálogo obligatorio (D22, reglas.md §1.8).** `especies-en-escena.test.ts` reúne cada especie que sale en una
escena (los animales del catálogo del 1 y sus crías, `CRIA_DE`; los colosales del globo, `COLOSALES_S1`; los poderosos;
los de los icebergs; los insectos de la nave, la fauna de fuera y la del Carbonífero del 3; sus maestros y encargados;
las larvas del lago si se dibujan) y falla si alguna no tiene su morfología y cinco conductas o más de cuatro
categorías o más; y lo mismo para toda especie de la librería (salvo las fases y las hembras, que tienen las suyas por
la madre). Un animal nuevo no pasa sin su catálogo; una cría nueva del catálogo, sin decir de qué especie es.

## Para T10

- **T10, insecto-humanos** (hecho: arriba, «Insecto-humanos»): partir del `Morfologia` de la especie; el
  **último par de patas, mutado, son dos piernas grandes** (coxa como cadera, fémur y tibia como muslo y pierna, el tarso
  como pie, con sus segmentos y colores de pata) que cargan el cuerpo erguido; **el resto de patas, brazos con manos**
  (el tarso se abre en dedos); la cabeza, los ojos compuestos, las antenas y la boca se quedan. Sus gestos, empezando por
  las **posturas de yoga**, sobre `pose` con los mismos rangos.
