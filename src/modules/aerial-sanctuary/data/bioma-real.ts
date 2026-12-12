import { allocate, type PopulationTable, type Trophic } from "@modules/fauna/domain/population";
import type { AnimalSpec, BiomeDef, BiomeSpec, ClimateSpec, RemainsSpec } from "./bioma";
import { s3People } from "./bioma";

/**
 * THE ISLAND'S REAL FAUNA AND FLORA, OF GALÁPAGOS (T81, D103; D75 gave the Isla de las alturas the look of a Galápagos
 * island; docs/design/bioma-s3.md §Galápagos): Santa Cruz's, from the shore to the fern-sedge pampa. Producers by
 * vegetation zone (data/isla-galapagos.ts: littoral, arid, Scalesia forest, Miconia, pampa) and the sea's (algae and
 * phytoplankton); grasshoppers, insects and the fish of the surface; the giant tortoise, the land and the marine iguana,
 * the medium ground finch; the lava lizard, the mockingbird, the blue-footed booby and the magnificent frigatebird; the
 * Galápagos hawk on top. Every species carries ONE source for its numbers (real unless its `ours` names the field: then
 * licencia). Until T81 the island was the Karakoram's (data/bioma-karakorum.ts, retired).
 */
const WIKI = (page: string) => `https://en.wikipedia.org/wiki/${page}`;
const CDF = "Charles Darwin Foundation, «Galapagos Species Checklist» (https://datazone.darwinfoundation.org/en/checklist): presente en Santa Cruz";
const JACKSON = "Jackson 1993, «Galápagos: A Natural History» (University of Calgary Press)";
const ZONAS = "Wiggins y Porter 1971, Flora of the Galápagos Islands; zonas de Santa Cruz: litoral 0–11 m, árida 11–122 m, transición 122–183 m, húmeda desde 183 m (Scalesia, parda, Miconia, pampa)";
const OURS_SURV = "supervivencia anual del orden publicado para su grupo; sin serie propia de esta especie";
const OURS_FAST = "días de ayuno del orden de su grupo (los reptiles aguantan semanas o meses; los pájaros, horas)";
const OURS_INTAKE_REPTIL = "ración nuestra: un reptil come una fracción de lo que un mamífero de su masa (~1–3 % al día en fresco)";
const OURS_INTAKE_BIRD = "ración nuestra con la regla de las aves (~10–25 % de la masa al día; más cuanto más pequeña)";
const OURS_CAP = "el presupuesto del móvil (docs/design/bioma-s3.md §Presupuesto), no un censo real: cada uno representa a muchos";
const OURS_AWAY = "cuánto come fuera de la isla (en el mar o en otras islas): nuestro, del tamaño de su área frente a la isla";

export const REAL_SPECIES: readonly BiomeSpec[] = [
  // ── Producers: the sea and the vegetation zones of Santa Cruz ─────────────────────────────────────────────────────
  {
    kind: "planta", id: "fitoplancton", name: "Fitoplancton del afloramiento", latin: "diatomeas y dinoflagelados", habitat: "rio",
    perYear: 40, stockKg: 4_000, minTempC: 14, sea: true, plankton: true,
    source: `${WIKI("Galápagos_Islands")} (la corriente de Cromwell aflora al oeste del archipiélago y trae nutrientes: el mar de Galápagos es muy productivo); ${JACKSON}`,
    ours: { perYear: "renovación del fitoplancton, nuestra del orden de los mares templados", stockKg: "nuestro: lo que sostiene a los peces de la costa de la isla", minTempC: "nuestro", habitat: "el mar frente a la caleta del manglar (licencia)" },
  },
  {
    kind: "planta", id: "algas", name: "Algas rojas y verdes de la orilla", latin: "Ulva, Centroceras, Hypnea, Gelidium", habitat: "rio",
    perYear: 6, stockKg: 6_000, minTempC: 15, sea: true,
    source: `${WIKI("Marine_iguana")} (la iguana marina come casi solo algas rojas y verdes de las rocas entre mareas y del fondo; en los años de El Niño las algas que comen mueren y las iguanas pasan hambre); Wikelski y Trillmich 1994, «Foraging strategies of the Galápagos marine iguana», Behaviour 128: 255–279`,
    ours: { perYear: "productividad de algas de la orilla, nuestra", stockKg: "nuestro", minTempC: "nuestro" },
  },
  {
    kind: "planta", id: "manglar", name: "Manglar rojo", latin: "Rhizophora mangle", habitat: "rio",
    perYear: 0.15, stockKg: 60_000, minTempC: 15, altitudeM: 0,
    source: `${WIKI("Rhizophora_mangle")} (el mangle rojo, con raíces en zancos sobre el agua salada; nativo de Galápagos); ${ZONAS}; las fragatas anidan y duermen en los manglares (${WIKI("Magnificent_frigatebird")})`,
    ours: { perYear: "nuestro", stockKg: "nuestro", minTempC: "nuestro" },
  },
  {
    kind: "planta", id: "opuntia", name: "Opuntia gigante (tuna)", latin: "Opuntia echios var. gigantea", habitat: "estepa",
    perYear: 0.2, stockKg: 80_000, minTempC: 16, altitudeM: 60,
    source: `${WIKI("Opuntia_echios")} (endémica de Galápagos; la variedad gigantea de Santa Cruz es un árbol de hasta 12 m con tronco de corteza roja; sus pencas, flores y frutos los comen las iguanas terrestres y las tortugas, y sus espinas largas los protegen de ellas); ${ZONAS}`,
    ours: { perYear: "nuestro: crece despacio", stockKg: "nuestro", minTempC: "nuestro" },
  },
  {
    kind: "planta", id: "palo-santo", name: "Palo santo", latin: "Bursera graveolens", habitat: "bosque",
    perYear: 0.3, stockKg: 120_000, minTempC: 16, altitudeM: 70,
    source: `${WIKI("Bursera_graveolens")} (árbol de la zona árida que pierde las hojas en la estación seca y se queda gris y blanco; hojas nuevas con las lluvias de enero); ${ZONAS}`,
    ours: { perYear: "renovación de las hojas cada año, nuestra", stockKg: "nuestro", minTempC: "nuestro" },
  },
  {
    kind: "planta", id: "semillas", name: "Abrojo y hierbas de semilla", latin: "Tribulus cistoides, Portulaca, Chamaesyce", habitat: "estepa",
    perYear: 1.2, stockKg: 6_000, minTempC: 17, altitudeM: 30,
    source: `${WIKI("Tribulus_cistoides")} (su fruto duro de espinas, el abrojo, solo lo parten los pinzones de pico grande); Grant y Grant 2002, «Unpredictable evolution in a 30-year study of Darwin's finches», Science 296: 707–711 (Geospiza fortis come semillas de Tribulus, Chamaesyce y Portulaca)`,
    ours: { perYear: "nuestro: una cosecha de semillas tras las lluvias", stockKg: "nuestro", minTempC: "nuestro" },
  },
  {
    kind: "planta", id: "scalesia", name: "Bosque de Scalesia", latin: "Scalesia pedunculata", habitat: "enebral",
    perYear: 0.25, stockKg: 300_000, minTempC: 14, altitudeM: 300,
    source: `${WIKI("Scalesia_pedunculata")} (margarita árbol endémica, de hasta 15–20 m; forma bosques de una sola especie en la zona húmeda de Santa Cruz y crece deprisa); ${ZONAS}`,
    ours: { perYear: "nuestro", stockKg: "nuestro", minTempC: "nuestro" },
  },
  {
    kind: "planta", id: "miconia", name: "Matorral de Miconia", latin: "Miconia robinsoniana", habitat: "cresta",
    perYear: 0.4, stockKg: 40_000, minTempC: 12, altitudeM: 550,
    source: `${WIKI("Miconia_robinsoniana")} (arbusto endémico de 2–5 m, de hojas rojizas; un cinturón en las tierras altas de Santa Cruz y San Cristóbal); ${ZONAS}`,
    ours: { perYear: "nuestro", stockKg: "nuestro", minTempC: "nuestro" },
  },
  {
    kind: "planta", id: "pampa", name: "Pampa y pastos de las tierras altas", latin: "Pteridium arachnoideum, Cyathea weatherbyana, Cyperus, Paspalum", habitat: "nieves",
    perYear: 1.0, stockKg: 90_000, minTempC: 12, altitudeM: 650,
    source: `${ZONAS} (en lo alto, la pampa de helechos, juncias y gramíneas, sin árboles, siempre húmeda por la garúa); ${WIKI("Galápagos_tortoise")} (las tortugas pastan hierbas y juncias en las tierras altas en la estación de la garúa)`,
    ours: { perYear: "productividad de pastizal húmedo, nuestra", stockKg: "nuestro", minTempC: "nuestro" },
  },

  // ── Insects and fish (cohorts) ──────────────────────────────────────────────────────────────────────────────────
  {
    kind: "banco", id: "saltamontes", name: "Saltamontes pintado de Galápagos", latin: "Schistocerca melanocera", habitat: "estepa", trophic: 2,
    adultMassKg: 0.004, maxAgeYears: 1, matureYears: 0, spawnMonth: 2, spawnMonths: 4, perYear: 3, mortality: 1.5, intakePerDay: 0.4,
    diet: [{ food: "palo-santo", pref: 2 }, { food: "scalesia" }, { food: "semillas" }, { food: "opuntia", pref: 0.3 }],
    stockKg: 400, unit: "saltamontes",
    source: `${WIKI("Schistocerca_melanocera")} (el gran saltamontes pintado, endémico de Galápagos; come hojas); ${WIKI("Galápagos_hawk")} (el gavilán come saltamontes grandes)`,
    ours: { adultMassKg: "nuestro", perYear: "nuestro", mortality: "nuestro", intakePerDay: "nuestro", stockKg: "nuestro", spawnMonth: "con las lluvias de febrero: nuestro" },
  },
  {
    kind: "banco", id: "artropodos", name: "Insectos y arañas de la zona árida", latin: "Coleoptera, Diptera, Lepidoptera, Araneae", habitat: "bosque", trophic: 2,
    adultMassKg: 0.0003, maxAgeYears: 1, matureYears: 0, spawnMonth: 1, spawnMonths: 5, perYear: 5, mortality: 2.5, intakePerDay: 0.3,
    diet: [{ food: "palo-santo" }, { food: "scalesia" }, { food: "manglar", pref: 0.5 }, { food: "miconia", pref: 0.5 }, { food: "opuntia", pref: 0.5 }],
    stockKg: 600, variable: true, unit: "insectos",
    source: `${WIKI("Microlophus")} (las lagartijas de lava comen sobre todo insectos y arañas, y algo de plantas); ${WIKI("Galápagos_mockingbird")} (los cucuves comen artrópodos); ${CDF}`,
    ours: { adultMassKg: "nuestro", perYear: "nuestro", mortality: "nuestro", intakePerDay: "nuestro", stockKg: "nuestro", variable: "años de El Niño (lluvia) y de La Niña (sequía): nuestro" },
  },
  {
    kind: "banco", id: "peces", name: "Peces de superficie (sardinas y anchovetas)", latin: "Sardinops sagax, Engraulidae, Exocoetidae", habitat: "rio", trophic: 2,
    adultMassKg: 0.05, maxAgeYears: 4, matureYears: 1, spawnMonth: 8, spawnMonths: 4, perYear: 1.5, mortality: 0.9, intakePerDay: 0.06,
    diet: [{ food: "fitoplancton" }],
    stockKg: 3_000, variable: true, unit: "peces",
    source: `${WIKI("Blue-footed_booby")} (los piqueros de patas azules se lanzan en picado sobre sardinas, anchovetas, caballas y peces voladores); ${WIKI("Magnificent_frigatebird")} (la fragata come peces voladores que toma de la superficie y roba la comida a otras aves)`,
    ours: { adultMassKg: "nuestro", maxAgeYears: "nuestro", perYear: "nuestro", mortality: "nuestro", intakePerDay: "nuestro", stockKg: "nuestro", spawnMonth: "con el mar frío de la garúa: nuestro", variable: "años de El Niño sin peces: nuestro" },
  },

  // ── Reptiles ──────────────────────────────────────────────────────────────────────────────────────────────────────
  {
    kind: "animal", id: "tortuga", name: "Tortuga gigante de Santa Cruz", latin: "Chelonoidis porteri", habitat: "pradera", trophic: 2, shape: "cuadrupedo",
    massKg: 110, size: { x: 0.85, y: 0.75, z: 1.15 }, male: 1.3, color: 0x4a4640, intakeKgDay: 2,
    diet: [{ food: "pampa", pref: 2 }, { food: "opuntia" }, { food: "scalesia", pref: 0.5 }, { food: "miconia", pref: 0.3 }],
    childDays: 1825, teenDays: 6200, adultDays: 36500, birthSize: 0.06, gestationMonths: 7, intervalMonths: 12, birthMonth: 2, young: 4,
    survival: 0.98, fastDays: 365, start: 8, cap: 12, selfFed: true,
    source: `${WIKI("Galápagos_tortoise")} (las mayores tortugas vivas: más de 400 kg y caparazón de hasta 1,87 m; las hembras, mucho menores; viven más de 100 años; maduran a los 20–25; se aparean todo el año con un pico de febrero a junio; ponen de 2 a 16 huevos de junio a diciembre, que eclosionan a los 85–250 días; las crías de 70–80 g se valen solas; aguantan hasta un año sin comer ni beber; el gavilán de Galápagos es el único depredador nativo de las crías); ${WIKI("Chelonoidis_porteri")} (la de Santa Cruz, de caparazón en cúpula); Blake et al. 2013, «Seasonal migration of Galápagos tortoises», Journal of Animal Ecology 82: 310–321 (en Santa Cruz suben a las tierras altas en la estación seca y bajan con las lluvias)`,
    ours: { massKg: "la hembra adulta, nuestra del orden de la fuente", size: "caparazón de la hembra, nuestro del orden de la fuente", intakeKgDay: OURS_INTAKE_REPTIL, childDays: "cinco años de cría: nuestro", young: "de 2–16 huevos, los que salen adelante: nuestro", survival: OURS_SURV, cap: OURS_CAP, gestationMonths: "del apareamiento a la eclosión: nuestro dentro de la fuente" },
  },
  {
    kind: "animal", id: "iguana-terrestre", name: "Iguana terrestre de Galápagos", latin: "Conolophus subcristatus", habitat: "estepa", trophic: 2, shape: "cuadrupedo",
    massKg: 6, size: { x: 0.2, y: 0.24, z: 0.5 }, male: 1.25, color: 0xc89a3a, intakeKgDay: 0.15,
    diet: [{ food: "opuntia", pref: 3 }, { food: "semillas" }, { food: "palo-santo", pref: 0.5 }, { food: "saltamontes", pref: 0.2 }],
    childDays: 365, teenDays: 3000, adultDays: 18000, birthSize: 0.25, gestationMonths: 4.5, intervalMonths: 12, birthMonth: 6, young: 6,
    survival: 0.9, fastDays: 60, start: 10, cap: 16, selfFed: true,
    source: `${WIKI("Galápagos_land_iguana")} (de 1 a 1,5 m con la cola y hasta 13 kg; amarilla y parda; come sobre todo Opuntia, pencas, flores y frutos, de donde saca el agua; las hembras ponen de 2 a 25 huevos en una madriguera y los incuban 3–4 meses; maduran a los 8–15 años; viven 50–60 años; gavilanes, garzas y culebras comen a las crías)`,
    ours: { massKg: "la hembra, nuestra dentro de la fuente", size: "de cabeza y cuerpo, sin la cola: nuestro (la mitad del largo total)", intakeKgDay: OURS_INTAKE_REPTIL, childDays: "nuestro", young: "de 2–25 huevos, los que salen adelante: nuestro", survival: OURS_SURV, fastDays: OURS_FAST, cap: OURS_CAP, birthMonth: "ponen a principios del año y eclosionan 3–4 meses después: nuestro" },
  },
  {
    kind: "animal", id: "iguana-marina", name: "Iguana marina", latin: "Amblyrhynchus cristatus", habitat: "rio", trophic: 2, shape: "cuadrupedo",
    massKg: 1.2, size: { x: 0.13, y: 0.15, z: 0.3 }, male: 1.3, color: 0x2e2c2a, intakeKgDay: 0.05,
    diet: [{ food: "algas" }],
    childDays: 365, teenDays: 1100, adultDays: 4400, birthSize: 0.3, gestationMonths: 4, intervalMonths: 12, birthMonth: 5, young: 2,
    survival: 0.85, fastDays: 90, start: 16, cap: 24, selfFed: true,
    source: `${WIKI("Marine_iguana")} (el único lagarto que se alimenta en el mar: pasta algas en las rocas y bucea; toma el sol apiñada en la lava negra para calentarse; estornuda la sal; en Santa Cruz los machos pesan hasta ~1,5 kg, en Isabela y Fernandina hasta 12; las hembras ponen de 1 a 6 huevos en la arena, que eclosionan a los ~3 meses; viven unos 12 años de media; en los años de El Niño encogen y muchas mueren de hambre; gavilanes, garzas y lechuzas comen a las crías)`,
    ours: { massKg: "la hembra de Santa Cruz, nuestra dentro de la fuente", size: "de cabeza y cuerpo, sin la cola: nuestro", intakeKgDay: OURS_INTAKE_REPTIL, childDays: "nuestro", teenDays: "nuestro", young: "de 1–6 huevos, los que salen adelante: nuestro", survival: OURS_SURV, fastDays: OURS_FAST, cap: OURS_CAP, birthMonth: "nuestro" },
  },
  {
    kind: "animal", id: "lagartija", name: "Lagartija de lava de Santa Cruz", latin: "Microlophus indefatigabilis", habitat: "bosque", trophic: 3, shape: "cuadrupedo",
    massKg: 0.015, size: { x: 0.04, y: 0.04, z: 0.09 }, male: 1.35, color: 0x6a5e4c, intakeKgDay: 0.0015,
    diet: [{ food: "artropodos", pref: 3 }, { food: "saltamontes" }, { food: "semillas", pref: 0.2 }],
    childDays: 90, teenDays: 280, adultDays: 1500, birthSize: 0.35, gestationMonths: 3, intervalMonths: 12, birthMonth: 3, young: 3,
    survival: 0.6, fastDays: 15, start: 8, cap: 14, selfFed: true, huntSuccess: 0.5,
    source: `${WIKI("Microlophus_indefatigabilis")} (la lagartija de lava de Santa Cruz, endémica); ${WIKI("Microlophus")} (insectívoras, también comen algo de plantas; los machos, mayores, hacen flexiones en las rocas para marcar su territorio; las hembras, con la garganta roja; ponen varias puestas de pocos huevos); ${WIKI("Galápagos_hawk")} (el gavilán come lagartijas de lava)`,
    ours: { massKg: "nuestro", size: "de cabeza y cuerpo: nuestro, del orden del género", intakeKgDay: "nuestro", childDays: "nuestro", teenDays: "nuestro", adultDays: "nuestro", gestationMonths: "nuestro", birthMonth: "nuestro", young: "nuestro", survival: OURS_SURV, fastDays: OURS_FAST, cap: OURS_CAP, huntSuccess: "nuestro" },
  },

  // ── Birds ─────────────────────────────────────────────────────────────────────────────────────────────────────────
  {
    kind: "animal", id: "pinzon", name: "Pinzón terrestre mediano", latin: "Geospiza fortis", habitat: "estepa", trophic: 2, shape: "pajaro",
    massKg: 0.02, size: { x: 0.22, y: 0.06, z: 0.13 }, male: 1.05, color: 0x2a2622, intakeKgDay: 0.004,
    diet: [{ food: "semillas", pref: 3 }, { food: "opuntia", pref: 0.5 }, { food: "artropodos", pref: 0.3 }],
    childDays: 25, teenDays: 340, adultDays: 1500, birthSize: 0.3, gestationMonths: 0.5, intervalMonths: 12, birthMonth: 2, young: 3,
    survival: 0.7, fastDays: 1.5, start: 14, cap: 22,
    source: `${WIKI("Medium_ground_finch")} (uno de los pinzones de Darwin; 12–16 cm, ~20 g; el macho negro, la hembra parda listada; parte semillas con su pico robusto; cría en la estación de lluvias, 2–5 huevos); Grant y Grant 2002, Science 296: 707–711 (en la sequía de 1977 en Daphne Major sobrevivieron los de pico más grande, que partían el abrojo)`,
    ours: { intakeKgDay: OURS_INTAKE_BIRD, childDays: "nuestro", teenDays: "nuestro", adultDays: "nuestro", young: "nuestro dentro de 2–5", survival: OURS_SURV, cap: OURS_CAP },
  },
  {
    kind: "animal", id: "cucuve", name: "Cucuve de Galápagos", latin: "Mimus parvulus", habitat: "bosque", trophic: 3, shape: "pajaro",
    massKg: 0.05, size: { x: 0.36, y: 0.08, z: 0.26 }, male: 1.05, color: 0x7a7064, intakeKgDay: 0.01,
    diet: [{ food: "artropodos", pref: 2 }, { food: "saltamontes" }, { food: "opuntia", pref: 0.5 }, { food: "carrona", pref: 0.3 }],
    childDays: 30, teenDays: 335, adultDays: 2200, birthSize: 0.3, gestationMonths: 0.6, intervalMonths: 12, birthMonth: 2, young: 3,
    survival: 0.75, fastDays: 1.5, start: 6, cap: 10,
    source: `${WIKI("Galápagos_mockingbird")} (25–26 cm; corre por el suelo más que vuela; come artrópodos, huevos, carroña y las flores y frutos de Opuntia; cría en grupo: los jóvenes ayudan a criar a los pollos de sus padres; cría en la estación de lluvias, 2–5 huevos); Darwin se fijó en que los cucuves eran distintos en cada isla`,
    ours: { massKg: "nuestro", intakeKgDay: OURS_INTAKE_BIRD, childDays: "nuestro", teenDays: "nuestro", adultDays: "nuestro", young: "nuestro dentro de 2–5", survival: OURS_SURV, cap: OURS_CAP },
  },
  {
    kind: "animal", id: "piquero", name: "Piquero de patas azules", latin: "Sula nebouxii", habitat: "rio", trophic: 3, shape: "ave",
    massKg: 1.8, size: { x: 1.5, y: 0.25, z: 0.81 }, male: 0.85, color: 0x8a6a4a, intakeKgDay: 0.35,
    diet: [{ food: "peces" }],
    childDays: 100, teenDays: 1000, adultDays: 6000, birthSize: 0.25, gestationMonths: 1.5, intervalMonths: 12, birthMonth: 7, young: 2,
    survival: 0.9, fastDays: 5, start: 8, cap: 12, away: 0.8,
    source: `${WIKI("Blue-footed_booby")} (81 cm y 1,5 m de envergadura; las hembras, mayores (~1,8 kg); se lanza al mar en picado desde 10–30 m; el macho enseña sus patas azules levantándolas por turnos y apunta al cielo con el pico; 1–3 huevos en el suelo, 41–45 días de incubación; viven unos 17 años; la mitad de las parejas del mundo crían en Galápagos)`,
    ours: { intakeKgDay: "ración nuestra (~20 % de su masa)", childDays: "pollo en el nido, nuestro", teenDays: "nuestro", young: "nuestro dentro de 1–3", birthMonth: "crían todo el año según la comida: nuestro", survival: OURS_SURV, fastDays: OURS_FAST, cap: OURS_CAP, away: OURS_AWAY },
  },
  {
    kind: "animal", id: "fragata", name: "Fragata magnífica", latin: "Fregata magnificens", habitat: "rio", trophic: 3, shape: "ave",
    massKg: 1.5, size: { x: 2.3, y: 0.3, z: 1.0 }, male: 0.85, color: 0x141414, intakeKgDay: 0.25,
    diet: [{ food: "peces", pref: 3 }, { food: "piquero", stages: ["cria"], pref: 0.3 }, { food: "iguana-marina", stages: ["cria"], pref: 0.2 }],
    childDays: 330, teenDays: 1800, adultDays: 9000, birthSize: 0.2, gestationMonths: 1.8, intervalMonths: 24, birthMonth: 3, young: 1,
    survival: 0.92, fastDays: 7, start: 6, cap: 8, away: 0.8, huntSuccess: 0.2,
    source: `${WIKI("Magnificent_frigatebird")} (89–114 cm y 2,17–2,44 m de envergadura, la mayor relación de ala a peso de todas las aves; 1,1–1,6 kg, la hembra mayor; no se posa en el agua: toma peces de la superficie y persigue a otras aves para que suelten su comida; también come crías de tortuga marina y pollos de otras aves; el macho infla su saco rojo de la garganta para cortejar; un huevo, ~50 días; la madre alimenta al pollo hasta un año y cría cada dos)`,
    ours: { intakeKgDay: "ración nuestra", childDays: "nuestro dentro de la fuente", teenDays: "nuestro", adultDays: "nuestro", survival: OURS_SURV, fastDays: OURS_FAST, cap: OURS_CAP, away: OURS_AWAY, huntSuccess: "nuestro", birthMonth: "nuestro" },
  },
  {
    kind: "animal", id: "gavilan", name: "Gavilán de Galápagos", latin: "Buteo galapagoensis", habitat: "garganta", trophic: 4, shape: "ave",
    massKg: 1.3, size: { x: 1.3, y: 0.25, z: 0.55 }, male: 0.8, color: 0x3a2e24, intakeKgDay: 0.15,
    diet: [{ food: "lagartija", pref: 3 }, { food: "iguana-terrestre", stages: ["cria"] }, { food: "iguana-marina", stages: ["cria"] }, { food: "tortuga", stages: ["cria"], pref: 0.5 }, { food: "pinzon", pref: 0.5 }, { food: "saltamontes", pref: 0.5 }, { food: "carrona" }],
    childDays: 55, teenDays: 1100, adultDays: 5500, birthSize: 0.3, gestationMonths: 1.25, intervalMonths: 12, birthMonth: 6, young: 1,
    survival: 0.9, fastDays: 7, start: 2, cap: 4, away: 0.3, huntSuccess: 0.3,
    source: `${WIKI("Galápagos_hawk")} (endémico; 55 cm y ~1,2 m de envergadura, la hembra mayor; el depredador más alto de las islas: lagartijas de lava, iguanas jóvenes, crías de tortuga, ratas, ciempiés, saltamontes grandes, pollos y carroña; cría en poliandria cooperativa: varios machos con una hembra; 1–3 huevos, ~37 días de incubación, vuela a los 50–60 días; Vulnerable)`,
    ours: { massKg: "la hembra, nuestra del orden de la fuente", intakeKgDay: "ración nuestra", young: "suele salir adelante un pollo: nuestro", birthMonth: "nuestro", teenDays: "nuestro", adultDays: "nuestro", survival: OURS_SURV, fastDays: OURS_FAST, cap: "uno o dos grupos, nuestro", away: OURS_AWAY, huntSuccess: "nuestro" },
  },
];

/** What is left of a body: carrion for the hawk and the mockingbird. */
export const REAL_REMAINS: readonly RemainsSpec[] = [
  {
    id: "carrona", name: "Carroña", share: 0.8, shareKilled: 0.3, rotPerDay: 0.1, inflowKgDay: 1,
    reality: "licencia",
    source: `ritmo de descomposición nuestro; lo que llega de fuera (lobos marinos, peces y aves muertos que deja el mar en la costa) es nuestro, del orden de ${WIKI("Galápagos_hawk")} (el gavilán come carroña) y ${WIKI("Galápagos_mockingbird")}`,
  },
];

/**
 * The climate of the shore: Puerto Ayora (Santa Cruz, 6 m, 0,74°S), the mean air and sea temperature of each month:
 * hot and rainy from January to May, cool with the garúa (drizzle) from June to December; higher up, the standard
 * lapse rate. Rounded by us from the station's series (licencia: the order of the source, not its exact table).
 */
export const GALAPAGOS_CLIMATE: ClimateSpec = {
  latitude: -0.74,
  stationM: 6,
  airC: [25.8, 26.8, 27.0, 26.6, 25.4, 24.0, 22.8, 22.0, 22.0, 22.4, 23.2, 24.6],
  seaC: [24.5, 25.5, 26.0, 25.8, 24.6, 23.0, 22.0, 21.5, 21.5, 22.0, 22.6, 23.6],
  source: `Estación Científica Charles Darwin, Puerto Ayora (Charles Darwin Foundation, «Climatology Database», https://datazone.darwinfoundation.org/en/climate/puerto-ayora): estación cálida y lluviosa de enero a mayo, fresca con garúa de junio a diciembre; ${WIKI("Galápagos_Islands")} (la corriente de Humboldt enfría el mar en la garúa); más arriba, −6,5 °C por km (atmósfera estándar de la OACI)`,
  reality: { airC: "licencia", seaC: "licencia" },
};

/**
 * D87 (Berón 2026-12-11: «el duplicado de tamaño en la flora y fauna también es una regla que se aplica a todos los
 * sanctuarys»): OUTSIDE (the Isla de las alturas: its real fauna and its drawn flora; not the maestros of the hall, nor
 * the floors in the clouds), every animal and every plant twice its real size, as sanctuary 1's `fuera` (T70, D82,
 * sanctuary-one/data/overrides.ts) with its same cap: no animal drawn longer than 20 m. The biology stays real (masses,
 * rations, days); only the drawing, and the distances it brings, grow. docs/design/reglas.md §6.
 */
export const FUERA_S3 = { animales: 2, animalMaxM: 20, flora: 2 } as const;

const ANIMALS_REAL = REAL_SPECIES.filter((s): s is AnimalSpec => s.kind === "animal");
/** The largest real body outside (m: wingspan, length or height, whichever is largest). */
const LARGEST_REAL_M = Math.max(...ANIMALS_REAL.map((s) => Math.max(s.size.x, s.size.y, s.size.z)));
/** The draw scale outside: ×2, unless the largest would pass the cap (then as much as fits under it). */
export const REAL_DRAW_SCALE = Math.min(FUERA_S3.animales, FUERA_S3.animalMaxM / LARGEST_REAL_M);

/**
 * THE RULE OF ANIMALS PER PERSON OUTSIDE (D87: «la regla de animales por persona», for every sanctuary; the same as
 * sanctuary 1's, Cold Sanctuary's PopulationPlan, fauna/domain/population.ts `allocate`): K animals per person of
 * sanctuary 3 (the setting «Animales por persona», 5 by default, shared with sanctuary 1), shared out 70 / 22 / 8 % by
 * trophic level and inside a level by each species' weight; two of each at least. The weights are the herds and flocks
 * the island had (each species' start, a visitor's flock), so the proportions of the food chain stay; each keeps its
 * headroom (cap ÷ start) to grow.
 */
export const ANIMALS_PER_PERSON_S3 = 5;
const levelOf = (t: number): Trophic => (t >= 4 ? "apice" : t === 3 ? "meso" : "presa");
export const REAL_POPULATION: PopulationTable = {
  perHuman: Object.fromEntries(ANIMALS_REAL.map((s) => [s.id, s.visitor ? s.visitor.count : s.start])),
  level: Object.fromEntries(ANIMALS_REAL.map((s) => [s.id, levelOf(s.trophic)])),
};

/** How many of each animal live outside for `k` per person: species → individuals (the visitors: their flock). */
export function realPlan(k: number = ANIMALS_PER_PERSON_S3, people = s3People()): Map<string, number> {
  return allocate(Math.max(0, k * people), ANIMALS_REAL.map((s) => s.id), REAL_POPULATION).counts;
}

/** The island's real biome outside (Galápagos since T81) for `k` animals per person, drawn ×2 (D87). Day 0 is 20 November (Berón's day). */
export function realBiome(k: number = ANIMALS_PER_PERSON_S3): BiomeDef {
  const n = realPlan(k);
  const species = REAL_SPECIES.map((s): BiomeSpec => {
    if (s.kind !== "animal") return s;
    const c = n.get(s.id) ?? 0;
    if (s.visitor) return { ...s, cap: Math.max(c, Math.round((c * s.cap) / s.visitor.count)), visitor: { ...s.visitor, count: c } };
    return { ...s, start: c, cap: Math.max(c, Math.round((c * s.cap) / Math.max(1, s.start))) };
  });
  return {
    id: `montana-real-${k}`,
    name: "Galápagos (Santa Cruz): fauna real",
    species,
    remains: REAL_REMAINS,
    climate: GALAPAGOS_CLIMATE,
    startDayOfYear: 323,
    elsewhere: "a otra isla del archipiélago",
    drawScale: REAL_DRAW_SCALE,
  };
}

/** The real biome at the default 5 per person. */
export const REAL_BIOME: BiomeDef = realBiome();
