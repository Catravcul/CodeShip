# Fauna compartida (`src/modules/fauna`)

Lo que hace vivir a los animales de cualquier santuario. Viene de Cold Sanctuary (Berón 2026-11-19: «quizás se puede
importar lógica de cold-sanctuary para recrear animales inteligentes»). El santuario 1 lo usa y el 3 lo reutiliza para
su bioma con cadena alimenticia. No lleva datos de ningún santuario: cada uno pasa sus especies con fuente.

| Pieza | Qué hace | De Cold Sanctuary |
|---|---|---|
| `domain/life-cycle.ts` | Etapas (cría, joven, adulto, anciano), crecimiento desde el tamaño al nacer, edad en una familia. `lifeAt`: muere de viejo y su sitio espera a la próxima época de partos | `StageProfile.cs`, `Reproduction.cs` (Calendar) |
| `domain/ethogram.ts` | Lo que hace en calma, según su especie: quieto, pacer, pasear, patrullar, apiñarse, seguir a la madre | `Ethogram.cs` |
| `domain/desires.ts` | Hambre y cansancio. Gana el deseo más fuerte (comer = el hambre, descansar = el cansancio, seguir 0,35, hábitos 0,2, volver 0,12 × lejanía); el miedo es un reflejo que gana a todo | `DesireCatalog.cs`, `ThreatResponder.cs` |
| `domain/predation.ts` | Quién caza a quién por stats: poder = masa, fuerza, coraza, agilidad + arma; defensa = masa, fuerza, coraza; la manada suma (`packFactor`). Solo caza en su medio (tierra, agua, ambos, aire) y lo que come (`eats`) | `Predation.cs` |
| `domain/mating.ts` | Celo: solo adultos y solo en su época real (partos − gestación, con implantación diferida: el oso se aparea en abril para parir en diciembre). Sexo fijo por animal. Deseo «aparearse» (peso 0,6): busca al del otro sexo en celo, cortejan `COURT_S` con la conducta real de su especie y la hembra queda preñada. Rivalidad: dos machos libres junto a la misma hembra se enfrentan `RIVAL_S` como su especie (choques de cabezas, colmillos, boxeo); gana el más fuerte por stats con algo de suerte y el otro se aleja y queda fuera del celo `BEATEN_S` | `EstrusState.cs`, deseo `mate` |
| `domain/forage.ts` | Plantas como comida contable: horas de luz por latitud y día (modelo CBM de Forsythe 1995), crecimiento del fitoplancton por la temperatura (Eppley 1972), factor de estación (luz × calor), crecimiento logístico, lo que se puede comer sin pasar del margen (`takeable`) y el pastoreo (`graze`). Lo usa el bioma del santuario 3 | `FoodChain.cs` (fuentes) |
| `domain/roam.ts` | Deambular por su territorio, función pura del tiempo | — |
| `domain/animal-body.ts` | Cuerpos de cubos articulados. Siluetas por especie, como datos opcionales y sin cambiar las de antes: altura de patas, cola y partes altas de los cuadrúpedos (`LEG_H`, `TAIL`, `HIGH_PARTS`: íbice, markhor, bharal, marmota, pika, ardilla, leopardo, zorro) y aves por especie (`bodyPlan("ave", id)`: envergadura, cuello, pico y cola de quebrantahuesos, buitre, águila, chova, paloma, ánsar, treparriscos, cernícalo); **insectos** (`bodyPlan("insecto", id)`, santuario 3: cabeza, ojos, antenas, tórax, abdomen con bandas, 6 patas en trípode, 2 o 4 alas que baten con su propio `rate`, élitros; `larva-<id>` y `<id>-ninfa`); sin id, el cuerpo de siempre. El miriápodo (`miriapodo`: placas con lóbulos y dos pares de patas cada una, Arthropleura) y los insectos del Carbonífero (`meganeura`, `meganeuropsis`, `mazothairos` con alitas y pico, `cucaracha` con pronoto y cercos), la ninfa de efímera (branquias, tres colas) y las larvas acuáticas (`larva-tricoptero` en su estuche, `larva-quironomido`) ([carbonifero.md](carbonifero.md), [larvas-lago.md](larvas-lago.md)) | `Physiognomy` |
| `domain/population.ts` | La regla de animales por persona (`ANIMALS_PER_HUMAN`, `allocate`, reparto 70 / 22 / 8 de Cold Sanctuary) con su `PopulationTable`: sin tabla, la del santuario 1; el santuario 3 pasa la suya (`S3_POPULATION`) y el 2 también (`S2_POPULATION`, T72). T22: la orca guarda un grupo mínimo de 5 (una manada real, Pitman & Durban 2012) y el santuario 1 vive con 5 por persona ([duelo-amistoso.md](duelo-amistoso.md) §Santuario 1) | `PopulationPlan.cs` |
| `domain/globe-embryo.ts` | El embrión de los globos: etapas, rampas suaves y el reloj por minutos de un ajuste; lo usan el pulpo (santuario 1) y la abeja de la pupa (santuario 3, [pupa-abeja.md](pupa-abeja.md)) | — |
| `application/ecosystem.ts` | Una ronda de decisiones para todos: huye de lo que teme y puede cazarlo; con hambre busca presas a su alcance (`rangeM`), las caza a toda velocidad hasta atraparlas o cansarse (`CHASE_S`), acierta como la especie real (`huntSuccess`) y devora; si falla, descansa. Las crías van con su madre. Un observador (la jugadora) asusta a los tímidos y nadie lo caza. Devuelve intenciones, presas cazadas y apareamientos; con `forage` (opcional) quien cuenta la comida dice cuánto comió cada uno y el hambre baja en proporción (`tickNeeds(…, fed)`); quien lo usa mueve y dibuja | `Animal.cs`, `Forager.cs` |

**La librería de morfología** (`data/morfologia/`, [morfologia.md](morfologia.md), 2026-12-07): cada especie como
esqueleto de bloques articulados con su cara, medidas con fuente y gestos (andar, volar, nadar, comer, alerta, calma);
la dibuja `adapters/three/morfologia.ts` y se ve en la galería `?morfologia`. En las escenas (T9b), cerca de la cámara
las especies que la tienen se dibujan con su esqueleto haciendo el gesto de lo que hacen (`domain/gesto-conducta.ts`,
`adapters/three/morfologia-instancias.ts`); lejos, y las demás especies, con `animal-body.ts`.

**Cómo lo usa un santuario:** sus datos de especies (`Traits` con fuente, `LifeCycle`, `SpeciesEthogram`, nombres para
los verbos) y un adaptador que llama a `Ecosystem.step` unas 4 veces por segundo y mueve los cuerpos hacia `to` a
`speed`. Ejemplo: `sanctuary-one/application/wildlife.ts` (cuando una presa muere, su sitio espera a la siguiente
época de partos de su especie).

En el santuario 1 un sitio vacío (muerto de viejo o cazado) solo se llena en la época de partos si una hembra de su
especie se apareó y lleva la cría; si no, espera otra temporada.

## El grupo de cada especie (N2, 2026-12-16)

Solitario, familia, manada, rebaño, banco o colonia, de cuántos: el real de cada especie de base, con fuente, y cómo lo
pone su escena, especie por especie, en [fauna-grupos.md](fauna-grupos.md) (guarda `fauna/application/grupos-escena.test.ts`).

## Las madres defienden a sus crías (T28, 2026-12-08)

Berón (D10): «que las madres defiendan a sus crías». `domain/defensa.ts` y, opcional, el último argumento de
`Ecosystem` (`Defensas` por especie; sin él nada cambia: el santuario 3 aún no las pasa). Antes de decidir, cada cría
con su madre cerca mira qué la amenaza: un cazador que podría llevársela, la jugadora para las especies que plantan cara
a la gente (`contraObservador`, a la mitad del alcance) o un macho adulto de su especie (`contraMachos`: el oso polar).
La madre se pone entre la cría y la amenaza mirándola (`defender`), su manada con ella si su especie lo hace (`enGrupo`:
el círculo de los bueyes almizcleros alrededor de los terneros) y la cría se queda detrás de ella (`refugiarse`). Un
cazador deja en paz a la cría si la guardia le devuelve al menos el 70 % de su poder, manada incluida (`DISUADE`,
supuesto: los lobos casi nunca insisten contra un círculo formado, Mech 1970; Tener 1965); una cría sola, sin su madre
cerca, no tiene quien la defienda. Cómo lo hace cada especie del santuario 1 (real, con fuente y su conducta de la
galería) está en `sanctuary-one/data/viajes.ts` (`DEFENSAS_S1`, `DEFENSAS_FUENTES`): la osa bufa con la cabeza baja, los
bueyes forman el círculo, la morsa planta cara con los colmillos, la ballena da coletazos entre su cría y las orcas
(conducta nueva en la galería, Pitman et al. 2017), el pingüino de Adelia pica y da aletazos, el emperador guarda al
pollo sobre las patas, la zorra y la loba gruñen delante de los cachorros (dos conductas nuevas: «Defiende a sus
cachorros», «Defienden la guarida»), el petrel escupe aceite. No defienden (real): la liebre ártica (los lebratos se
esconden solos), el reno (huye en piña con la cría), la foca y la orca (nada amenaza aquí a sus crías).

![La osa se planta delante de su osezno y bufa a Doménica](../screenshots/s1-t28-osa-defiende.jpg)

## En escena, las conductas de la galería (T28)

`domain/gesto-conducta.ts` `accionDeConducta`: además del gesto, la figura puede hacer una acción de las conductas de la
galería (`conductas-poses.ts`: amenazar, embestir, saltar fuera del agua, dar coletazos, escupir, dormir…). Cada
santuario dice cuál hace cada especie para cada cosa (`sanctuary-one/data/conductas-escena.ts`: la osa que defiende hace
la «amenaza» de su conducta «Defiende a las crías»; la liebre que rivaliza, el «luchar» de «Boxean en primavera»); su
prueba comprueba que la conducta existe y que alguien de su especie hace esa acción en ella. El pool de cerca
(`morfologia-instancias.ts` `ponerAccion`) guarda esas poses por especie, acción e instante; lejos, la figura simple
hace el gesto del que parte la acción (`gestoDeAccion`).

## Los marinos, por las orillas y a la cima bajo el agua (T41, 2026-12-09)

Berón (D29): «quitases a los animales marinos del globo de agua y en su lugar se paseen por las orillas de los casquetes
e islas y que suban por el edificio-casa para llegar a la cima bajo el agua, donde se colocaría su mejor comida». Es del
santuario 1 (`sanctuary-one/data/viajes.ts`, `application/wildlife.ts`); la fauna compartida no cambia. Detalle, medidas
y capturas: [santuario1.md](santuario1.md) §Lista del 2026-12-09 (noche). La mejor comida de cada marino (`COMIDA_MARINA`,
real): la jorobada, kril antártico (Nowacek et al. 2011); la orca, austromerluza antártica (orcas del tipo C, Pitman &
Ensor 2003); el delfín mular, peces y calamares (ADW); la foca de Weddell, peces de plata (Plötz 1986); la morsa,
almejas (Fay 1982). Desde K8 (el polo del 1 es ártico) esas son `COMIDA_MARINA_ANTARTICA`, guardadas: la jorobada
come kril ártico y capelanes (Laidre et al. 2010), la orca grasa de foca (Higdon et al. 2012), la foca anillada y la
beluga bacalao polar ([santuario1.md](santuario1.md#el-área-polar-k6)).

## Dónde reposa cada especie (T38, 2026-12-09)

`domain/posadero.ts`: las especies que no reposan en el suelo (`REPOSO`: la abeja y la mosca, en superficies
verticales, con fuente) y cómo se posa una figura en una superficie vertical (`PosaderoVertical`, `posaderoEnTronco`,
`posaderoEnPrisma`, `poseEnPosadero`: de cara a ella, cabeza arriba, el dorso fuera). Lo usa la abeja gigante del
santuario 3 (D20: «era muy raro verla en tierra firme»; [pupa-abeja.md](pupa-abeja.md)). Y la regla del catálogo propio
obligatorio (D22, reglas.md §1.8): [morfologia.md](morfologia.md) §T38.

## El santuario 2: la cadena abisal (T72, 2026-12-11)

Berón (D86, D87): cada santuario con su cadena alimenticia, la regla de animales por persona y todo al doble. El 2 usa
el mismo `Ecosystem` (deseos, caza, huida) y `allocate` con su tabla (`S2_POPULATION`, `aerial-sanctuary/data/
fauna-s2.ts`): diez especies abisales sobre dos productores sin luz (el tapete de bacterias de las fuentes hidrotermales
y la nieve marina) que comen los que no cazan por el `Forage`. Detalle: [santuario2.md](santuario2.md) §La fauna
abisal y su cadena alimenticia. T75: al doble de su tamaño real (antes ×200; sin tope desde D175), con el ajuste
«Animales por persona» de todos (5: 60 animales) y en los oasis de las fuentes; sus tres reglas, en
`aerial-sanctuary/data/reglas-s2.test.ts`.

## La fauna de base, al menos ×2 y sin tope, en todas las áreas (T134, 2026-12-15)

Berón (D173, D175): la fauna y la flora de base, al menos el doble de su tamaño real en todas las áreas de todos los
santuarios, **sin tope de 20 m**. Una prueba común, como la de las guardias: `fauna/application/tallas-base.ts`
(`AREAS_FAUNA`, un registro por `LevelId`: el 1 fuera, el 2 abisal y el fondo de la fosa, la isla del 3; `null` en los
niveles sin fauna de base, y un nivel nuevo no compila sin su entrada) y `tallas-base.test.ts`: cada especie, del factor
con el que la dibuja su escena (`escalaFuera` del 1, `escalaS2`, `escalaHadal`, el `drawScale` de la isla), ≥ ×2. Las
especies salen de las listas de cada escena (`MODELS` del 1, `ESPECIES_S2`, `ESPECIES_HADAL`, `REAL_BIOME`): las que se
añadan entran solas. Protectores, emblemas y maestros tienen sus tallas propias y no están. Sin tope, la ballena del 1
(15 m reales) mide 30 m: no cabe por el tronco de agua (30 m de ancho), así que va por las orillas hasta su árbol y espera
junto a la base (`viajes.ts` `cabeEnTronco`); sus familias viven algo más lejos del hielo (26 y 46 m de la orilla). En la
isla del 3 la fauna se ve de cerca ([la tortuga al doble](../screenshots/t134-s3-tortuga-al-doble.png)), pero es escasa
para su tamaño (H58).

## Ataques a personas y el vínculo (K4, 2026-12-15)

Berón (16:55): «Los animales también pueden atacar a los humanos, se supone que se deben crear realistas y además me
parece que está documentado sobre el bond que permitiría que no ataquen o que incluso jueguen o expresen cariño». Cold
Sanctuary (world-topology-and-planes.md §4.1): sin vínculo rige la ley natural y el carnívoro puede cazar a la persona;
el vínculo (jugar + cuidar, [bond-activity-system.md](../cold-sanctuary/sistemas/bond-activity-system.md)) lo cambia.

- **Dominio** (`domain/ataque-humano.ts`, puro, con pruebas): cada especie trae su `TratoHumano` (dato de su santuario,
  con fuente): si no tiene motivo, **huye** o **tolera**; sus **motivos** reales: `crias` (madre con cría viva a < 60 m),
  `presa` (depredador de presas de talla humana con hambre ≥ 0,6: Wilder et al. 2017, los osos polares flacos),
  `invadido` (se le acerca más de lo que aguanta) y `acorralado` (la escena lo dice). Solo en su medio (tierra, agua).
  Fases: **aviso** dentro de `avisoM` (la amenaza: bufa, resopla, escarba; el depredador **acecha**), `avisoS` s para
  alejarse más allá de ×1,2 (se calma) antes de **cargar** (más cerca que `ataqueM` carga en seguida; quien solo está
  invadido no carga si no se entra en `ataqueM`); quien defiende hace antes sus **faroles** (se para a unos metros), el
  depredador nunca; el **golpe** (`contusion` o `herida`, menos de 0,6: sin gore) y la **retirada** (30 s). Las
  distancias y la carga, × la escala del dibujo (§6.3).
- **El vínculo** (0–1): `agresion = 1 − v / 0,6`: avisa más cerca, aguanta más (`avisoS × (1 + v/0,6)`) y golpea más
  suave; desde **0,6** (`VINCULO_PAZ`, el mismo umbral que el duelo de los poderosos) no ataca ni con hambre ni con
  crías y, si su especie juega, **juega** a su lado (la madre con crías solo la deja estar); desde **0,9**
  (`VINCULO_CARINO`) le da **cariño** (se tumba a su lado). Si el vínculo sube en plena amenaza, «se calma: te conoce».
- **Aplicación común** (`application/tratos-humano.ts` `TratosHumano`): el estado de cada animal cerca de ella, qué
  hace (plantarse encarándola, acecharla, cargar hasta su lado sin atravesarla —`radio`—, retirarse, apartarse, venir a
  jugar o a tumbarse), el aviso de la esquina (el más cercano) y los mensajes y golpes. Cualquier santuario lo usa con
  sus tratos y sus nombres.
- **Santuario 1** (`sanctuary-one/data/tratos-humano.ts`, `src/s1-tratos.ts`): los 13 de la fauna con fuente. Atacan:
  oso polar (crías y presa), buey almizclero (crías e invadido: «te mira, resopla, se frota la cara en la pata y
  escarba», NPS), morsa (crías, invadido), lobo ártico (la guarida; los de Ellesmere no temen a la gente, Mech 1988),
  ballena (su cría; 91 m de NOAA), pingüino de Adelia y petrel (el nido; 5 m de IAATO; el petrel escupe aceite, sin
  daño). Se apartan o siguen a lo suyo: zorro, reno, liebre, foca de Weddell, emperador y orca (sin ataques de orcas
  libres, NOAA). El vínculo de cada especie es el de su poderoso (`vinculos` de s1-poderosos.ts; superado, 1). El
  golpe va a `domenica.health`: la esquina enseña «Salud» mientras tiene una herida (`needs-readout.ts`) y el reto
  «Curar una herida» del hospital (recompensa `salud`) se la cura. Nadie ataca durante un reto, un duelo o volando. Las
  figuras hacen las acciones de la galería (`conductas-escena.ts`: `amenazar-humano`, `jugar-humano`, `carino-humano`).

![El oso polar carga contra Doménica; con vínculo 1 se acerca y se tumba a su lado](../screenshots/k4-oso-carga-y-carino.jpg)

### El ataque sigue al alcanzarla, y los depredadores cazan a los otros (2026-12-16)

> Berón: «me atacaron dos leones y un búfalo, me atacaron y se fueron, imagino que en la vida real sería diferente no?»;
> «¿por qué los osos no me han atacado? Entiendo que lo suelen hacer en la realidad»; los animales «pueden cazarse entre
> ellos»; y «la revisión de comportamiento se debe aplicar sobre todos los animales».

- **El acoso** (`Acoso` en `domain/ataque-humano.ts`, dato de cada especie con su fuente): el primer golpe ya no acaba
  en «se va». Fase **`ataca`**: la escena lo pega a ella y da `golpes` golpes cada `cadenciaS` s (cada uno al 40 % del
  primero, `SIGUE_K`; sin gore). Acaba si **ella planta cara** a un depredador (un elemental lanzado en los últimos 3 s:
  `GrimorioJugadora.defendiendo`; real: el león y el oso polar sueltan a la presa que se defiende, Packer 2005, PBI),
  si **se queda quieta** ante una defensora (no la ve ya como amenaza: el consejo real ante una madre), si **se zafa**
  (el depredador con hambre vuelve a cargar) o con sus golpes dados. Después, **`vigila`** (se queda cerca encarándola;
  si vuelve a acercarse sin estar quieta, carga sin farol; al rato o lejos, se va) o se marcha. La esquina dice qué
  hacer (`textoAtaque`: «¡Defiéndete!» o «quédate quieta y protégete la nuca»).
- **Por especie** (`sanctuary-one/data/tratos-humano.ts`, `sabana-serengeti.ts`): la leona sujeta el cuello y se queda
  junto a su presa (Schaller 1972); el búfalo vuelve, cornea y pisotea a quien está en el suelo (Sinclair 1977); el
  elefante pisotea y se queda con su cría; el cocodrilo sujeta, arrastra y gira (Pooley y Gans 1976); el hipopótamo
  muerde varias veces; la jirafa cocea sobre su cría; hiena, cebra, buey almizclero, morsa, lobo, ballena, pingüino,
  petrel y gaviota, cada uno a su manera.
- **El oso polar** (`hambrePresa` 0,35 e `invadido`): caza personas sin estar famélico (en el verano sin hielo
  adelgazan, Pagano et al. 2018) y ataca si se le sorprende de cerca (Wilder 2017); la sujeta y la muerde en la cabeza
  y el cuello, y se queda con su presa.
- **La caza entre animales** (`domain/caza.ts` `pasoCaza`, puro y con pruebas; dato `Caza` de cada depredador): con
  hambre busca su presa a la vista, la **acecha** (león, guepardo, hiena al trote) o la **espera** (el cocodrilo en el
  vado), arranca a su distancia, la persigue un tiempo limitado y la derriba con su éxito real (león ~26 %, Scheel
  1993; guepardo ~50 %, Caro 1994; hiena ~35 %, Holekamp 1997) o falla y descansa; tras cazar, come junto a la presa
  (que queda tumbada y luego se va; su manada la recupera a los 400 s: licencia). En la sabana
  (`s1-segunda-area.ts` `cazas`; `BiomaS1.caza`). En el hielo del 1 ya cazaba el ecosistema común (`application/ecosystem.ts`).
- **La guarda** (`fauna/data/tratos-realistas.test.ts`): en todas las áreas con tratos, cada especie tiene fuente y
  etiqueta; si puede atacar, su aviso, su golpe y **cómo sigue el ataque** (≥ 2 golpes), y el depredador acecha y se
  queda con su presa; cada especie que amenaza en el 1 tiene su gesto de atacar (`atacar-humano` en `conductas-escena.ts`).
  Un catálogo nuevo de tratos (la isla del 3, el 2) entra en su lista `AREAS`.

**Pendiente (K4):** pasarlo a la isla del 3 (los lobos marinos machos defienden su playa, Galápagos) y al 2; las madres
con vínculo aún «bufan» delante de sus crías (la defensa del ecosistema contra el observador, T28, no mira el vínculo);
el buey almizclero, con sus manadas por toda la tundra, avisa a menudo (distancias de licencia: 30 y 12 m reales).

**Pendiente:** cuidar a otros (`tend`), percepción por sentidos y legibilidad, plantas como
comida contable (el 3 con su bioma); pasar defensas al santuario 3.
