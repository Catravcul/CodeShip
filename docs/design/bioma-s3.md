# Santuario 3: el bioma del aire y las alturas (rama `bioma-aire`)

> **2026-12-11 (D87, T73; Berón: «el duplicado de tamaño en la flora y fauna también es una regla que se aplica a todos
> los sanctuarys»)**: fuera, en la Isla de las alturas, la **fauna real y la flora dibujada van al doble** de su tamaño
> real, como el 1 (T70): `FUERA_S3` (`data/bioma-real.ts`: animales ×2, sin tope desde D175, flora ×2) y `REAL_DRAW_SCALE`
> (el `drawScale` del bioma real: el buitre de 2,9 m de envergadura vuela con 5,8 m; el pino azul, de ~14 a ~28 m, y por
> eso se aparta el doble de los senderos). Las crías se dibujan a la escala de sus padres. La biología sigue real; quién
> caza a quién no cambia (lo prueba `reglas-santuario.test.ts`). Las rocas, las piedras y los huesos no son flora. **Los
> maestros insectos no**: ya son ×400 y no son fauna de fuera, sino maestros de la nave (la regla de T70 fue «fauna y
> flora de fuera»). Y la fauna de fuera pasa a la **regla de animales por persona** (`realPlan`: K × (entrenadores +
> Doménica), 5 por defecto con el ajuste «Animales por persona»; los pesos son los rebaños de antes, así que la cadena
> guarda sus proporciones): 85 animales (antes, 128 residentes y 22 de paso). Las tres reglas generales: [reglas.md](reglas.md) §6.
> En vivo (iPhone 13): [íbices al doble](../screenshots/t73-s3-ibices-al-doble.png), [el bosque de pino azul al doble](../screenshots/t73-s3-pinos-al-doble.png).

> **2026-12-08 (D7, T26)**: en la nave **solo viven los 17 maestros** (Berón: «en el santuario 3 solo existen los insectos
> gigantes maestros»): la cadena de insectos gigantes de la isla central y las larvas del lago se quitaron; de ella quedan
> las plantas (`naveVida`, el censo del criadero). Lo que sigue sobre sus insectos, colonias y su cadena es historia, y los
> datos de cada especie siguen (son los de los maestros). Fuera, la fauna real de la montaña no cambia ([maestros-s3.md](maestros-s3.md)).

> **2026-11-28 (v5)**: los insectos gigantes y sus colonias viven en la **isla central** de la nave, no en la orilla de los
> muros (`hallGeo` sobre `ISLE`; [montana-hueca.md](montana-hueca.md)).

> **2026-11-28 (Berón: «todos los insectos gigantes estarían dentro de la montaña y podríamos volver a dejar sobre la
> montaña su flora y fauna real»)**: fuera, sobre la montaña, vuelven su flora y su **fauna real a tamaño real**
> (`data/bioma-real.ts` y `bioma-real-conducta.ts`: la de Khunjerab de antes de los insectos, con sus fuentes), dibujada
> con el monte (`BiomeScene`). Los **insectos gigantes ×400** de lo que sigue viven **dentro**, en la orilla de la nave
> ([montana-hueca.md](montana-hueca.md), `hallGeo`), dibujados como los gigantes del Carbonífero, con sus **colonias** (nidos y obreras) en la
> orilla como antes fuera (`CarbonScene` con `crowd: hallGeo()`; cada mancha de `CROWDS` en su dirección desde el centro).
> **Dos tablones del censo**: el de la cabaña de fuera cuenta la **fauna y la flora reales** (y su cuaderno de campo); el
> del **criadero** (sala `crianza`, `CENSUS_BOARD` en `campus-fixtures.ts`) cuenta los **insectos gigantes** con sus
> colonias, el **Carbonífero** y las **larvas del lago** por etapa (`larvaeCensus`). Los trabajos de campo de la mesa
> siguen contando los insectos.

Berón, 2026-11-19: «crear un bioma donde hay animales y plantas de todo tipo para cumplir una cadena alimenticia y que
sigan sus ciclos de vida naturales». Berón, 2026-11-20: cada santuario recrea el bioma de un elemento (reglas.md §1); el
3 es **el aire y las alturas**: aves, cabras que trepan, acantilados, cañones y roedores. La isla subantártica de la
primera versión se sustituye por una sola isla gigante, la **Isla de las alturas** (las demás islas del santuario 3
siguen: entrenamiento, plataforma de lanzamiento e islas mágicas). Se llega en helicóptero (su máquina de navegación)
o con «Ir» desde Áreas.

**Una región real**: desde T81 (D103, 2026-12-11) la fauna y la flora de la Isla de las alturas son de **Galápagos, isla
Santa Cruz**, de la costa a la pampa (Charles Darwin Foundation, «Galapagos Species Checklist»; Wikipedia de cada
especie; Jackson 1993). Antes fueron los valles de Hunza–Nagar en el Karakórum (Khunjerab, Batura, Rakaposhi): sus
especies siguen en `data/bioma-karakorum.ts` (`KARAKORUM_SPECIES`, solo para las pruebas de su morfología), fuera de la
isla; varias viven en la tierra del reino en las guerras ([macrocosmos.md](macrocosmos.md) §7.6). Los **insectos gigantes de la nave** (abajo) siguen siendo de Gilgit-Baltistán.

## Dónde está el código

| Archivo | Qué |
| --- | --- |
| `aerial-sanctuary/data/bioma.ts` | `airBiome(k)` / `AIR_BIOME` (un `BiomeDef`): 12 plantas, 4 bancos, 15 insectos y dos restos (carroña, estiércol), el clima de Gilgit, el día 0 (20 de noviembre); la escala ×400 y la regla por persona; **una fuente** por especie; lo nuestro en `ours` con el porqué (**licencia**) |
| `aerial-sanctuary/domain/mountain.ts` | La montaña como función de altura: macizo con anillo de cantiles, cresta, garganta, senderos, rellanos; pendiente, cinturón y altitud real |
| `aerial-sanctuary/data/bioma-island.ts` | La isla: `MOUNTAIN` (sus datos), `BELTS`, zonas, cabaña, helipuerto, senderos, repisas del farallón, Áreas con cinturón |
| `aerial-sanctuary/domain/bioma.ts` | La cadena alimenticia **genérica**: vive cualquier `BiomeDef` (determinista, con semilla) |
| `aerial-sanctuary/data/bioma-conducta.ts` | Rasgos de conducta para `fauna`, cortejos, rivalidades (choque de cuernos) y etogramas, con fuente |
| `aerial-sanctuary/application/biome-life.ts` | La cadena + `fauna/Ecosystem` sobre el terreno: cada animal en su zona y su suelo, los que trepan en la roca, los vuelos (térmicas, picados, cernido, bandadas, huesos, vencejos, uve de los ánsares), la ardilla que planea al anochecer, las marmotas que hibernan |
| `aerial-sanctuary/data/bioma-crowd.ts`, `domain/bioma-crowd.ts` | Colonias (genéricas: especies como datos): tamaños reales, obreras dibujadas (licencia), colmenas, nidos y hormigueros |
| `aerial-sanctuary/data/pupa-abeja.ts`, `domain/abeja.ts`, `adapters/three/s3-bee-pupa.ts` | La pupa de la abeja en el centro de la pirámide ([pupa-abeja.md](pupa-abeja.md)) |
| `aerial-sanctuary/data/carbonifero.ts`, `adapters/three/s3-carbon.ts` | El bosque del Carbonífero y sus gigantes a tamaño fósil ([carbonifero.md](carbonifero.md)) |
| `aerial-sanctuary/data/larvas-lago.ts`, `domain/larvas-lago.ts` | Las larvas del lago de la pirámide ([larvas-lago.md](larvas-lago.md)) |
| `adapters/three/s3-biome-models.ts` | La escena: terreno por trozos con colores por cinturón, roca y sendero; río; árboles, matorrales y plantas con nivel de detalle; cabaña y mesa |
| `adapters/three/s3-biome-crowd.ts` | Las colonias dibujadas: obreras volando ante su nido cerca, cajas lejos (una malla instanciada) |
| `aerial-sanctuary/data/bioma-retos.ts`, `application/field-work.ts` | Los métodos de campo del Himalaya como retos (`procedureReto` del santuario 1) |
| `src/s3-biome.ts` | El cableado, la tarjeta del censo y la Y/botón naranja de la mesa de campo |

## La isla

**Aspecto de isla de Galápagos (D75, T67, 2026-12-11; Berón: «¿la isla se podría cambiar para que tenga más aspecto de
isla Galápagos?»)**: decidido aquí, **cambia el aspecto, no la forma**: la montaña y su cumbre se quedan (la corona de
nubes con los pisos la rodea, D73). Como un volcán en escudo basáltico de Santa Cruz (864 m, escalado a nuestros 520 m:
×0,6, licencia; [`data/isla-galapagos.ts`](../../src/modules/aerial-sanctuary/data/isla-galapagos.ts)): el suelo se
colorea por **las zonas de vegetación de Santa Cruz** (litoral 0–11 m, árida con palo santo y Opuntia hasta 122 m,
transición hasta 183 m, bosque de Scalesia, zona parda, Miconia y la pampa de helechos y juncias en lo alto; Wiggins y
Porter 1971; Shimizu 1997), **más bajas a barlovento** (el sureste, los alisios y la garúa) que a sotavento (×1,7); **sin
nieve**; **costa de lava negra** con algunas **playas de arena blanca**; **cuatro coladas jóvenes** de lava negra
(pāhoehoe, ʻaʻā) por los flancos; la roca empinada, basalto oscuro; y **tres conos de toba** de palagonita ocre junto a
la costa (como Bartolomé), con su borde y su cráter (`domain/mountain.ts` `conoAt`, en el suelo: se andan). Barato: solo
cambian los colores por vértice del suelo (las mismas llamadas de dibujo) y tres conos en el campo de alturas.
**La flora y la fauna, de Galápagos (T81, D103, 2026-12-11)**: [`data/bioma-real.ts`](../../src/modules/aerial-sanctuary/data/bioma-real.ts)
(ficha con fuente de cada especie; lo nuestro con su **licencia**), su conducta en `bioma-real-conducta.ts` y
`bioma-rutinas.ts`, su morfología en `fauna/data/morfologia/santuario3-galapagos.ts` y sus conductas con fuente en
`conductas-s3-galapagos.ts` (entran en el Cambio de forma, grupo Alturas, y en el vuelo de T79). Pruebas:
`data/bioma-galapagos.test.ts` (ninguna del Karakórum queda; cada hábitat cae en su zona de vegetación real) y
`reglas-santuario.test.ts` (dos años de cadena con k = 3 y 5, animales por persona, ×2).
- **Productores**: fitoplancton y algas rojas y verdes (el mar de la caleta), manglar rojo (Rhizophora mangle), Opuntia
  echios y abrojo (Tribulus cistoides: las semillas de los pinzones) en la zona árida, palo santo (Bursera graveolens),
  Scalesia pedunculata, Miconia robinsoniana y la pampa de helechos y juncias.
- **Bancos**: saltamontes pintado (Schistocerca melanocera), artrópodos del suelo, peces de superficie.
- **Presas**: tortuga gigante de Santa Cruz (Chelonoidis porteri, ~110 kg, un año sin comer), iguana terrestre
  (Conolophus subcristatus), iguana marina (Amblyrhynchus cristatus: solo algas), pinzón terrestre mediano (Geospiza
  fortis).
- **Meso**: lagartija de lava (Microlophus indefatigabilis), cucuve (Mimus parvulus), piquero de patas azules (Sula
  nebouxii), fragata magnífica (Fregata magnificens: peces y crías de piquero y de iguana marina; roba a los piqueros).
- **Ápice**: gavilán de Galápagos (Buteo galapagoensis: lagartijas, crías de iguana y de tortuga, pinzones,
  saltamontes, carroña).
- **Clima**: Puerto Ayora (Estación Charles Darwin): estación cálida de enero a mayo, garúa de junio a diciembre (el
  censo dice la estación). Valores redondeados (**licencia**).
- **Dibujo** (`s3-biome-models.ts`): Scalesia, palo santo y Opuntia como árboles; manglar y Miconia como matorrales;
  pampa, helechos, abrojo y piedras de lava cerca, cada una en su zona (`zonaGalapagos`).
- **Queda** (relevo): la **mesa de campo** (`bioma-retos.ts`) sigue con los métodos de los insectos de la nave (colmenas
  de abeja asiática, apolos, trampas); los de Galápagos (marcar tortugas, contar iguanas, transectos de pinzones) son
  otra tarea.

Centro (1450, 250), 1600 × 1200 m, sin escalar (ya es gigante; solo la cabaña y el helipuerto crecen con la escala de
presentación). **Licencia**: 1 m de la isla son 9 m de ladera real; la playa son 2 400 m y la cumbre, a 520 m sobre el
mar, 5 080 m. Cada zona cae en su cinturón real (Batura): submontano hasta 2 700 m, montano hasta 3 500, subalpino
hasta 3 900, alpino hasta 4 600, subnival hasta 5 200 y nival encima.

| Zona (Áreas) | Cinturón (Áreas) | Zona de Galápagos | Qué hay |
| --- | --- | --- | --- |
| Estación de investigación | Costa y zona árida | litoral | Cabaña junto a la costa (como la Estación Charles Darwin): tablón del censo y mesa de campo |
| Zona árida de las Opuntias | Costa y zona árida | árida | Opuntias, abrojo; iguanas terrestres, pinzones, saltamontes |
| Caleta del manglar | Costa y zona árida | litoral | Manglar, algas, peces; iguanas marinas, piqueros, fragatas |
| Bosque de palo santo | Zona árida alta y transición | árida | Palo santo; lagartijas de lava, cucuves, artrópodos |
| Bosque de Scalesia | Bosque de Scalesia | Scalesia | El bosque húmedo de la garúa |
| Mirador de la garganta | Scalesia alta y pastos | Scalesia | El gavilán caza desde las rocas altas |
| Pastos de las tortugas | Scalesia alta y pastos | Scalesia | Tortugas gigantes pastando y en sus pozas |
| Pedregal de lava | Scalesia alta y pastos | Scalesia | Piedras de lava entre la hierba |
| Farallón del gavilán | Scalesia alta y pastos | Scalesia | Anillo de cantiles de ~90 m; **9 repisas para trepar con X** |
| Matorral de Miconia | Zona parda | parda | Miconia |
| Pampa de helechos | Miconia y pampa | Miconia | Helechos y juncias en lo alto |

Los ids de las zonas (`estepa`, `rio`, `enebral`, `pradera`, `nieves`…) no cambian: los usan también los insectos de la
nave y Áreas. Las alturas «reales» de los cinturones (Batura) se quedan como escala interna.

Áreas agrupa por **isla → cinturón** (`area-scope.ts`, alcance «cinturon»). Senderos andables del helipuerto a las
nieves, al mirador y al río (`mountain.test.ts`: todos por debajo de la pendiente andable). La roca más empinada que
`walkSlope` no tiene suelo: solo se sube por las repisas (suelos `bioma:repisa-N`, `climbTarget` del santuario 1).

## Especies: insectos gigantes (Berón, 2026-11-25)

Berón, 2026-11-25: la fauna del santuario 3 son **insectos gigantes reales de Gilgit-Baltistán**, cada uno con su
fuente; las plantas siguen, más las **flores** (néctar y polen) y los **pulgones** para la cadena. Los animales son
amigos, nunca comida de las personas. Fuentes completas en `data/bioma.ts`.

**Escala** (`INSECT_SCALE`, ficción): la mosca de la fruta (*Drosophila melanogaster*, 2,5 mm: `FRUIT_FLY_M`, real) se
dibuja de 1 m, así que **todo insecto se dibuja ×400**: la abeja asiática (11 mm) mide 4,4 m; el abejorro, 8 m; la
langosta, 20 m; la mantis, 28 m; la libélula, 19 m de largo y 32 m de envergadura. Los suelos y senderos siguen
andables: los insectos no son sólidos (como los animales del santuario 1), la cadena los pone en su zona y los vuelos
van por encima del terreno (`biome-life.test.ts`: todos en tierra o en el aire, nunca en el mar).

| Nivel | Especies (fuente principal) |
| --- | --- |
| Plantas | las 11 de antes y las **flores** (néctar y polen de la pradera, la estepa y los albaricoqueros de Hunza) |
| Bancos (cohortes) | pulgones (*Cinara* en los pinos), mosquitos y moscas pequeñas (plancton aéreo, Swan 1992), colémbolos de la nieve, arañas saltarinas de altura (*Euophrys omnisuperstes*: un arácnido, el que caza a más altura) |
| Herbívoros y polinizadores (2) | abeja melífera asiática *Apis cerana* (colmena), abejorro de Gilgit *Bombus tunicatus* = *B. gilgitensis* (GBIF 11075556; Williams 1991), Apolo del Himalaya *Parnassius epaphus* (Smith et al. 2007, Holarctic Lepidoptera 11), langosta migratoria *Locusta migratoria* (Mahmood, Abbas y Shah 2004, Pak. J. Zool. 36), mosca de la fruta, escarabajo enterrador *Nicrophorus nepalensis* (carroña), escarabajo del estiércol *Aphodius* |
| Depredadores de pulgones y pequeños (3) | mariquita de siete puntos, crisopa verde, sírfido de bandas, hormiga de los bosques *Formica* (ordeña pulgones), mosca ladrona (Asilidae) |
| Grandes cazadores (4) | libélula migradora *Pantala flavescens* (visitante may–oct; éxito de caza 0,9: Combes et al. 2012), mantis religiosa, avispón asiático *Vespa velutina* (caza abejas ante la colmena) |

**Restos**: la carroña (de los ratones y aves del valle que la isla no muestra) para el escarabajo enterrador, y el
**estiércol** de los yaks y cabras que pastan en verano, para el escarabajo del estiércol.

## La regla de insectos por persona (como el santuario 1)

`fauna/domain/population.ts` (`allocate`, el reparto 70 / 22 / 8 de Cold Sanctuary) recibe su tabla (`PopulationTable`);
sin tabla es la del santuario 1, que no cambia. El santuario 3:

- **Personas** (`s3People()`): los entrenadores de la iniciación (`data/trainers.ts`, 16) + Doménica = **17**.
- **Insectos** = personas × el ajuste propio **«Insectos gigantes por persona»** (`settings.insectsPerPerson`, 1–6, **1 por
  defecto**; Berón 2026-12-07: «vamos a disminuir los insectos gigantes… vamos a reducirlo a 1, pues parece que va lento»).
  Antes usaba el ajuste compartido «Animales por persona» (4: 68 insectos), que ahora es solo del santuario 1.
- Con **1**: 17, **uno de cada especie** (`s3Plan`: si las personas × el ajuste no dan una pareja a cada especie, el mínimo
  baja a uno; nuestro: la nave enseña todas sus especies). Con 2, una pareja de cada una. Con 3 o más, el reparto por
  niveles: tróficos 2 → presas (70 %), 3 → intermedios (22 %), 4 → ápice (8 %), cada especie peso 1 (`S3_PER_HUMAN`).
- Los insectos sociales cuentan **por colonia**: la cadena vive a su reina y la escena dibuja sus obreras. Con 1 por
  persona la cadena de la nave sigue viva: el rescate trae pareja en su mes (`bioma.test.ts`, cinco años sin perder especies).

`naveBiome(k)` construye la cadena con ese número (inicio = tope); se aplica al volver a cargar el juego.

## Cómo funciona la cadena

`domain/bioma.ts` sigue genérico (recibe un `BiomeDef`); para los insectos añade, por especie y como datos:

- **Metamorfosis**: `eggDays`, `pupa` (completa: huevo, larva, pupa, adulto) o `nymph` (incompleta: ninfas sin alas).
  `lifeStageOf` da huevo / larva / ninfa / pupa / adulto; huevos y pupas no comen ni se ven (`quietNow`).
- **Anuales** (`annual`): una generación al año, el adulto vive lo que queda del año (`adultDays` = 405 − larva − joven);
  sin dispersión natal; los rescates y los que vuelven llegan en su mes de apareamiento. **Licencia**: una sola
  generación al año (la mosca y los pulgones tienen muchas; los pulgones van como banco).
- **Sin madre** (`selfFed`): las larvas comen solas (o las crían sus obreras): no hay muertes «sin madre».
- **Letargo**: cada uno pasa el invierno como en la realidad (huevo, ooteca, larva en el suelo, adulto escondido o la
  colmena entera); en noviembre se ven sobre todo abejas, moscas, mariquitas, crisopas y sírfidos.
- **Caza** con `fauna/Ecosystem` y su éxito real; la mantis y la libélula cazan al vuelo o al acecho.
- **Estable**: 10 años con las semillas 4, 11 y 23 sin extinciones (`bioma.test.ts`).

## Movimiento: el día de cada especie (Berón 2026-12-07)

> «Veo a las cabras ir un paso adelante y atrás de modo que no se mueven de su sitio, a las aves las veo en el suelo
> aleteando… [los insectos] se quedan en sus sitios… ¿se han creado con sus ciclos de vida y comportamientos a medida?»

**Por qué pasaba**: la roca empinada mandaba a casa a todo el que pisaba (también a los íbices y markhores del farallón),
y desde casa volvían a salir: ida y vuelta. Las aves no tenían vuelo (se perdió al pasar a insectos), así que andaban por
el suelo batiendo las alas; los insectos giraban alrededor de su casa. Medido con 120 s a 30 fps: el íbice daba **20
vueltas atrás por minuto** y ninguna ave volaba; ahora 1,3 el íbice (0,1 el markhor, 0,8 el bharal), y el buitre vuela el
44 % del tiempo, el quebrantahuesos el 82 %.

**Rutinas** (`data/bioma-rutinas.ts`, con la fuente de cada especie; el motor en `application/biome-routine.ts`, puro y
determinista): cada animal vive **etapa tras etapa**: va a su sitio (volando en arco, andando o trepando, siempre hacia
delante, a la velocidad de sus rasgos) y se queda haciendo lo suyo; luego elige la siguiente por peso. De noche (de día,
los nocturnos) va a dormir donde duerme su especie. **Real**: qué hace y dónde (su fuente); **licencia**: los segundos y
metros (`ROUTINE_TIMES`, comprimidos).

| Quién | Su día |
| --- | --- |
| Abeja, abejorro | De flor en flor libando y vuelta a la colmena o al nido a descargar; de noche dentro (no se ven) |
| Apolo | Toma el sol con las alas abiertas en una piedra; planea despacio a otra flor |
| Sírfido, cernícalo | Se cierne inmóvil y sale disparado a otro sitio |
| Mosca, mosca de la fruta | Vuelos cortos, se posa a comer y se limpia las patas o las alas |
| Mariquita, hormiga | Van a las plantas a por los pulgones (la hormiga por su sendero, y vuelve al hormiguero) |
| Asílido, mantis | Acechan desde su percha; la mantis casi no se mueve |
| Libélula | Patrulla su tramo casi todo el día; se cuelga de una planta a descansar |
| Avispón | Se cierne ante las colmenas; lleva comida a su nido de papel |
| Crisopa, cucaracha, zorro, ardilla voladora | Nocturnos: de día quietos (la ardilla, dormida en su cueva: no se ve) |
| Íbice, markhor, bharal | **En rebaño** (el centro del rebaño recorre su zona despacio): pastan a pasos cortos hacia delante, caminan con él y descansan en las repisas; pueden pisar roca empinada. Las crías siguen a su madre |
| Buitre, águila | Suben en espiral en las térmicas sin batir las alas, planean a la siguiente y se posan en la repisa de la colonia o un risco |
| Quebrantahuesos | Planea a lo largo de la garganta; descansa en una repisa |
| Chova, paloma, ánsar | En bandada: vuelan juntas y bajan a comer andando |
| Treparriscos, marmota, pika, perdiz, leopardo | Trepa la pared; vigila junto a la madriguera; corre entre las piedras; sube la ladera comiendo; recorre las crestas y acecha |

La cadena (`fauna/Ecosystem`) sigue interrumpiendo: caza, huida, cortejo, choque de cuernos. Tras huir, el animal se
para y vigila 12 s (no vuelve hacia el cazador); la marca de una caza o huida se mantiene 1,5 s (no tiembla cuando el
otro gira). **Aves posadas o en el suelo**: se dibujan con las alas plegadas sobre el costado (`animal-bodies.ts`, por el gesto:
T9b, sin malla aparte) y sin batir; solo baten en el aire, y los planeadores (buitre, quebrantahuesos, águila) ni eso. **Insectos posados** en
la copa de una planta (`perchOf` de `plantas-nave.ts`; los que andan, a su pie). Pruebas: `biome-routine.test.ts` y
`biome-life.test.ts` («fuera: las cabras caminan… las aves vuelan y se posan»).

**Fuera, los 18 de la montaña** (T19b, [morfologia.md](morfologia.md) §Los de fuera del santuario 3): cerca de la cámara,
con su esqueleto de la librería (cuernos de cada cabra, cara, plumas una a una, dedos), haciendo el gesto de lo que
hacen: las cabras pastan, trepan y galopan al huir; la marmota se yergue a vigilar; el zorro salta sobre el ratón; el
cernícalo se cierne; las grandes rapaces y la ardilla voladora planean; el treparriscos trepa abriendo las alas. La forma
de ir de cada viaje la da `biome-routine.ts` `paceOf` (`Motion.pace`, a `Pose.doing`).

**Los maestros (T11)**: dentro de la nave, los insectos gigantes se dibujan como **maestros insecto-humanos** con su
jornada y su escuela ([maestros-s3.md](maestros-s3.md)); estas rutinas siguen para la fauna de fuera y para la cadena de
la nave cuando los maestros se apagan (`biome.maestros.on = false`).

**Cerca de la cámara** (T9b, [morfologia.md](morfologia.md) §En las escenas), los insectos adultos de la nave se dibujan
con su esqueleto de la librería de morfología (cara, ojos, antenas, boca, patas por segmentos, alas) y hacen el gesto de
lo que hacen (`Pose.doing`: liban, se posan, vigilan, vuelan); lejos, el cuerpo de cubos de siempre.
Cuerpo de cubos de insecto (`fauna/domain/animal-body.ts` `insect`): cabeza, ojos, antenas, tórax, abdomen con bandas,
**6 patas** en trípode, **alas que baten** (2 en moscas, 4 en el resto, élitros en los escarabajos); larvas (`larva-<id>`)
y ninfas (`<id>-ninfa`). Las larvas y ninfas siguen su etograma por el suelo.

## Colonias

`data/bioma-crowd.ts`, `domain/bioma-crowd.ts`: cada colonia de la cadena se dibuja con `perAdult` obreras (licencia)
alrededor de su nido; en invierno no sale ninguna.

| Colonia | Real (fuente) | Obreras dibujadas | Nido |
| --- | --- | --- | --- |
| Abeja asiática | 6 000–7 000 obreras (Oldroyd y Wongsiri 2006) | ×8 | colmena en una grieta de roca, con sus panales |
| Abejorro de Gilgit | 50–400 obreras | ×4 | nido en una madriguera vieja, bajo el musgo |
| Avispón asiático | miles al final del verano | ×5 | nido de papel colgado de un árbol |
| Hormiga de los bosques | miles | ×10 | hormiguero de agujas de pino |

Cerca de ella las obreras son cuerpos articulados que vuelan en círculo ante su nido (las hormigas andan); lejos, una
caja cada una. Los nidos se dibujan más pequeños que la escala ×400 (licencia: una colmena serían 160 m).

## La pupa, el Carbonífero y el lago (Berón, 2026-11-26)

- El globo de nubes ya no está: en el centro de la pirámide hay una **celda gigante translúcida** con la abeja que se
  desarrolla de huevo a adulta; se llega andando por un muelle ([pupa-abeja.md](pupa-abeja.md)).
- Al pie noreste de la pirámide y en su cima, el **bosque del Carbonífero** con sus insectos gigantes a tamaño fósil,
  que acompañan a los de Gilgit con la misma regla por persona; el censo tiene su sección y su cadena
  ([carbonifero.md](carbonifero.md)).
- En el fondo del lago de la pirámide, **larvas acuáticas** con su ciclo real ([larvas-lago.md](larvas-lago.md)).

## Escena y presupuesto (iPhone 13)

Terreno en 16 trozos de rejilla de 6 m, colores por cinturón, roca, sendero y grava; el río en el fondo de la garganta.
Pinos y abedules en una geometría fundida; enebros, artemisa, espino; cerca de ella (nivel de detalle): pedregal,
hierba, cojines, amapolas, saussureas. Insectos con los cuerpos de cubos de `fauna` ×400 (una malla fundida por
especie y etapa: una llamada cada una), sus colonias en una sola malla de cajas, la pupa en ~7, el bosque del Carbonífero en una por árbol y por cuerpo. Solo
se mueve la fauna del sitio donde está ella (fuera, si la cámara está a menos de 1 600 m; dentro, la de la nave): la
cadena del otro sigue viviendo sin posar a nadie. **≤ 600 llamadas** (en la pradera en junio: ~40).

**Árboles de la nave con nivel de detalle** (`s3-carbon.ts`, 2026-12-07): enteros a menos de `TREE_NEAR_M` (120 m) de la
cámara, y lejos un tronco y la masa de su copa en pocas caras (otra malla por especie). Medido en Playwright (iPhone 13,
SwiftShader; sus fps solo se comparan entre sí), en la isla central:

| | Insectos | Triángulos (vista de la isla) | Llamadas | fps |
| --- | --- | --- | --- | --- |
| Antes (4 por persona, árboles enteros) | 59 a la vista | 1 322 578 (el Carbonífero 511 000) | 133 | 2,0 |
| Después (1 por persona, nivel de detalle) | 14 a la vista | 832 066 (el Carbonífero ~260 000 desde el centro) | 132 | 2,5 |

Lo que más pesa ahora son los **árboles colosales** (~537 000 triángulos: los rehace T7) y los pisos de los muros.

## La estación: el censo y la mesa de campo

En la cabaña, el botón de interacción (la **Y naranja** del mando, o el botón naranja) abre **«Censo de la montaña»**:
cada insecto con sus etapas, qué come y quién se lo come, muertes y nacimientos; las colonias con sus colmenas, nidos
y hormigueros («Pasan el invierno dentro del nido»); los bancos por su peso. En la **mesa de campo**:

| Trabajo | Fuente | Cuándo |
| --- | --- | --- |
| Revisión de colmenas de *Apis cerana* | COLOSS BEEBOOK (Delaplane, van der Steen y Guzmán 2013, J. Apic. Res. 52) | con las colonias activas |
| Transecto de mariposas (el Apolo) | Pollard 1977; Pollard y Yates 1993 | junio–agosto |
| Trampas de caída para escarabajos | Barber 1931; Woodcock 2005 | abril–octubre |

Lo hecho queda en el **cuaderno de campo** del censo.

## Pruebas

`application/biome-routine.test.ts` (las rutinas: cabras, aves, insectos, noche), `domain/bioma.test.ts` (regla por persona, con 1 uno de cada especie, escala, estado inicial, 10 años estables, una cadena genérica con una
langosta), `domain/abeja.test.ts`, `data/pupa-abeja.test.ts`, `data/carbonifero.test.ts`, `domain/larvas-lago.test.ts`,
`application/carbon-life.test.ts`, `domain/mountain.test.ts`, `domain/bioma-crowd.test.ts`,
`data/bioma-island.test.ts`, `application/biome-life.test.ts`, `application/field-work.test.ts`,
`sanctuary-one/data/layout.test.ts` (el santuario 1 no cambia).

## Para después

- Los nombres de las zonas de `data/bioma-island.ts` aún hablan de mamíferos («Pradera de las marmotas», «Farallón de
  los íbices»): ese archivo lo cambia otro hilo (la montaña hueca con cuevas).
- Varias generaciones al año para la mosca y la mariquita; la bola de calor de las abejas contra el avispón.
