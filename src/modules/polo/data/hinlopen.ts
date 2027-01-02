import { fact } from "@modules/aerial-sanctuary/data/sources";

/**
 * EL POLO DEL SANTUARIO 1 (Berón 2026-12-17: «crea un nuevo escenario solo del polo en base a las imágenes que te pase,
 * sin reutilizar el glacial actual, que sea al detalle y realista»). Sus fotos: témpanos planos en agua azul, icebergs
 * esculpidos de hielo glaciar azul (uno en pirámide, uno en arco, uno con dos alas, dos torres), un oso polar en un
 * témpano junto a charcas de deshielo turquesa, montañas de cima plana con nieve, una cola de ballena y el frente de un
 * casquete de hielo; cielos de atardecer y de noche polar.
 *
 * El sitio: el estrecho de Hinlopen (Hinlopenstretet), entre Spitsbergen y Nordaustlandet, en Svalbard (79,5–80° N): ahí
 * está todo lo de sus fotos a la vez. Al oeste, el acantilado de aves de Alkefjellet (dolerita en columnas, ~100 m, con
 * decenas de miles de parejas de arao de Brünnich); al este, el frente de Bråsvellbreen, la lengua de Austfonna, el
 * mayor casquete de Svalbard (un acantilado de hielo de 20–30 m, con cascadas de deshielo en verano), que suelta los
 * icebergs; al sureste, la playa de Torellneset, donde sestean las morsas; en medio, el estrecho con el hielo a la
 * deriva y las ballenas. Nuestro: juntarlos en 1,4 × 1,4 km (de verdad están a decenas de km) y la forma de cada pieza.
 */
const W = (p: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${p}`;
const NP = "Instituto Polar Noruego, «Cruise handbook for Svalbard», https://cruisehandboka.npolar.no/en";

export const FUENTES_POLO = {
  hinlopen: `${W("Hinlopen_Strait")} (el estrecho entre Spitsbergen y Nordaustlandet, ~150 km, 10–60 km de ancho); ${NP}`,
  alkefjellet: `${W("Alkefjellet")} (acantilado de dolerita en el lado oeste del estrecho de Hinlopen, de unos 100 m, con más de 60 000 parejas de arao de Brünnich, Uria lomvia); Oceanwide Expeditions, «The bird cliffs of Alkefjellet», https://oceanwide-expeditions.com/to-do/experiences/bird-cliffs-of-alkefjellet`,
  brasvell: `${W("Br%C3%A5svellbreen")} (la lengua sur de Austfonna: frente de ~150 km que entra en el mar, acantilado de 20–30 m, cascadas de agua de deshielo en verano); ${W("Austfonna")} (8 100 km², el mayor casquete de Svalbard); spitsbergen-svalbard.com, «Bråsvellbreen and Austfonna», https://spitsbergen-svalbard.com/spitsbergen-information/islands-svalbard-co/nordaustland/brasvellbreen-austfonna.html`,
  torellneset: `Polar Tours, «Torellneset» (la punta baja de grava al sur de Nordaustlandet, en el estrecho de Hinlopen, donde las morsas salen a sestear), https://www.polartours.com/highlights/torrelneset; ${NP}`,
  hieloMarino: `NSIDC, «All about sea ice» (la banquisa de primer año, 0,3–2 m; las crestas de presión; las grietas o canales abiertos; las charcas de deshielo, turquesas, de unos cm a 1 m de hondo, que cubren hasta la mitad del hielo en verano y se hielan en otoño): https://nsidc.org/learn/parts-cryosphere/sea-ice; Polashenski et al. 2012, JGR 117: C01001 (charcas de deshielo)`,
  icebergs: `${W("Iceberg")} (formas: tabular, de cúpula, de pináculo, de cuña, de dique seco o arco, en bloque; el hielo glaciar es azul porque absorbe el rojo; solo ~1/10 asoma); Canadian Ice Service, «MANICE», cap. 2 (las formas de los icebergs); el pie que se ve turquesa bajo el agua (el espolón): ${W("Iceberg")}`,
  aurora: "NOAA SWPC, «Aurora» (el óvalo auroral pasa sobre Svalbard; verde a 557,7 nm abajo, rojo a 630 nm arriba): https://www.swpc.noaa.gov/phenomena/aurora",
  sol: "La altura del Sol a 79,8° N: elevación = asin(sen φ sen δ + cos φ cos δ cos H) (Meeus 1998, Astronomical Algorithms, cap. 13); sol de medianoche del 20 de abril al 23 de agosto en Longyearbyen y noche polar del 26 de octubre al 15 de febrero (Visit Svalbard, «Midnight sun and polar night»: https://www.visitsvalbard.com/visitor-information/midnight-sun-and-polar-night)",
  guaridaOso: "Instituto Polar Noruego, «Where do polar bears den?» (en Svalbard las osas preñadas cavan su guarida en ventisqueros de laderas en tierra, en Kong Karls Land, Nordaustlandet, Edgeøya y Hopen; entran en octubre-noviembre, paren en diciembre-enero y salen con los oseznos en marzo-abril): https://www.npolar.no/en/newsarticle/where-do-polar-bears-den; Harington 1968, «Denning habits of the polar bear», Canadian Wildlife Service Report 5 (un túnel de 1–3 m y una cámara ovalada de ~1,5–2 m de ancho y ~1 m de alto); Polar Bears International, «Polar bear denning basics», https://polarbearsinternational.org/news-media/articles/polar-bear-denning-basics",
  guaridaFoca: "Smith y Stirling 1975, «The breeding habitat of the ringed seal (Phoca hispida)», Canadian Journal of Zoology 53: 1297 (guaridas bajo la nieve sobre un respiradero, en ventisqueros junto a las crestas de presión del hielo fijo; la cría nace en ellas en marzo-abril); Smith 1980, Arctic 33: 1 (el oso las busca por el olfato y hunde el techo); ADW, «Pusa hispida» (mantiene abiertos con las garras de las aletas sus respiraderos en forma de cono): https://animaldiversity.org/accounts/Pusa_hispida/",
  zorroMadriguera: "MOSJ (Instituto Polar Noruego), «Arctic fox» (en Svalbard sus madrigueras, muchas usadas durante siglos, están sobre todo en pedreras bajo los acantilados de aves, de las que vive en verano): https://mosj.no/en/indikator/fauna/terrestrial-fauna/arctic-fox/; Prestrud 1992, «Denning and home-range characteristics of breeding arctic foxes in Svalbard», Canadian Journal of Zoology 70: 1276 (varias bocas por madriguera, más verdor encima por los restos y los excrementos)",
  gaviotaNidos: "Instituto Polar Noruego, «Nordaustlandet's wildlife» (la gaviota marfil anida en Nordaustlandet en nunataks, picos de roca que asoman del casquete, y en acantilados; nidos de musgo y algas): https://cruise-handbook.npolar.no/en/northeast_reserve/nordaustlandet-wildlife.html",
  morsaFamilia: "Kovacs et al. 2014, «Walrus in Svalbard», Polar Research 33: 26034 (en las playas de Svalbard descansan sobre todo machos; las hembras con cría viven en el hielo a la deriva del noreste, en aguas someras de menos de 80 m donde comen almejas): https://doi.org/10.3402/polar.v33.26034; Lydersen et al. 2008, Arctic 61: 119 (la cría sigue a su madre 2–3 años)",
  belugaFrente: "Vacquié-Garcia et al. 2018, «Late summer distribution and abundance of ice-associated whales in the Norwegian High Arctic», y Lydersen et al. 2001, Polar Research 20: 113 (las belugas de Svalbard pasan el verano pegadas a los frentes de los glaciares, en la pluma de agua de deshielo turbia de sedimento, donde comen bacalao polar aturdido); Hamilton et al. 2019, Movement Ecology (https://doi.org/10.1186/s40462-018-0139-z): las madres con cría",
  jorobadaKrill: "Instituto Polar Noruego, «Humpback whale» (madres con cría que suben a Svalbard en verano y otoño a comer krill y capelán en las manchas cerca de la superficie): https://www.npolar.no/en/species/humpback-whale",
  orcaGrupo: "Instituto Polar Noruego, «Killer whale» (grupos familiares matrilineales: la matriarca, sus hijos e hijas adultos y sus crías; en Svalbard cazan focas en el borde del hielo): https://www.npolar.no/en/species/killer-whale",
  renoFamilia: "Instituto Polar Noruego, «Svalbard reindeer» (grupos pequeños de 1–3, la hembra con su cría; pasta en la tundra de musgo y bajo los acantilados de aves; sus cuernas mudadas quedan años en la tundra): https://npolar.no/?p=5085",
  araoHuevo: "Gaston y Jones 1998, «The Auks» (el arao pone un solo huevo piriforme en la cornisa desnuda, sin nido; el pollo salta al mar a 1/4–1/3 del peso adulto y el padre lo cría allí)",
  flora: "Svalbardflora.no (la flora de Svalbard): Saxifraga oppositifolia (la saxífraga púrpura, la primera flor tras la nieve), Papaver dahlianum (la amapola de Svalbard), Salix polaris (el sauce polar, de 2–3 cm), Dryas octopetala, Cochlearia groenlandica y Oxyria digyna bajo los acantilados de aves, alfombras de musgo verde que el guano abona: https://www.svalbardflora.no; Eurola y Hakala 1977, «The bird cliff vegetation of Svalbard», Aquilo Ser. Bot. 15: 1",
  agua: "La temperatura del agua del estrecho, de −1,8 °C (punto de congelación del agua de mar) a ~2 °C en verano: Ingvaldsen y Loeng 2009, «Physical oceanography», en Ecosystem Barents Sea (Tapir)",
} as const;

export const HINLOPEN = {
  lat: 79.8,
  lon: 18.9,
  /** Half the side of the piece we draw, m. */
  medio: 700,
  /** The sea floor of the strait in our piece (real: 100–400 m; shallow here so the water's colour reads), m. */
  fondoM: -40,
  alkefjelletAltoM: fact(105, "real", FUENTES_POLO.alkefjellet, "unos 100 m de acantilado"),
  frenteAltoM: fact(26, "real", FUENTES_POLO.brasvell, "20–30 m"),
  aguaC: fact(-1.2, "real", FUENTES_POLO.agua, "de −1,8 a 2 °C"),
  /** The ice floes' freeboard (what shows over the water) and thickness of first-year ice, m. */
  bordoTempanoM: fact(0.3, "real", FUENTES_POLO.hieloMarino, "≈ 1/7–1/10 de su grosor de 1–2 m"),
} as const;

/**
 * Las dos estaciones que se pueden ver (en el Mapa: «Estación»). La altura del Sol sale de la latitud y la declinación
 * (`domain/sol.ts`); lo demás cambia con ella: en verano el sol de medianoche, las charcas de deshielo líquidas, las
 * cascadas del frente y los araos en sus cornisas; en otoño las noches oscuras con aurora, las charcas heladas, y los
 * araos ya en el mar (dejan Alkefjellet a mediados de agosto).
 */
export interface Estacion {
  readonly id: "verano" | "otono" | "primavera";
  readonly nombre: string;
  /** The sun's declination that day, degrees. */
  readonly declinacion: number;
  readonly charcasLiquidas: boolean;
  readonly cascadas: boolean;
  readonly araosEnCornisa: boolean;
  /** The bear's maternity den with the mother and her cubs just out, and the ringed seals' birth lairs (March–April). */
  readonly guaridas: boolean;
  /** The ivory gulls on their nests on the nunatak (June–August). */
  readonly nidosGaviota: boolean;
  /** How the tundra plants look: early flowers (the purple saxifrage first), full bloom, or autumn colours. */
  readonly flora: "temprana" | "flor" | "otono";
  readonly fuente: string;
}

export const ESTACIONES: readonly Estacion[] = [
  {
    id: "otono",
    nombre: "Otoño (finales de septiembre): noches con aurora",
    declinacion: -3,
    charcasLiquidas: false,
    cascadas: false,
    araosEnCornisa: false,
    guaridas: false,
    nidosGaviota: false,
    flora: "otono",
    fuente: `${FUENTES_POLO.sol}; ${FUENTES_POLO.aurora}; los araos dejan la colonia con sus pollos a mediados de agosto (Gaston y Hipfner 2000, The Birds of North America 497)`,
  },
  {
    id: "verano",
    nombre: "Verano (finales de julio): sol de medianoche",
    declinacion: 19.5,
    charcasLiquidas: true,
    cascadas: true,
    araosEnCornisa: true,
    guaridas: false,
    nidosGaviota: true,
    flora: "flor",
    fuente: `${FUENTES_POLO.sol}; ${FUENTES_POLO.hieloMarino}; ${FUENTES_POLO.brasvell}`,
  },
  {
    id: "primavera",
    nombre: "Primavera (mediados de abril): guaridas y crías",
    declinacion: 9.5,
    charcasLiquidas: false,
    cascadas: false,
    araosEnCornisa: false,
    guaridas: true,
    nidosGaviota: false,
    flora: "temprana",
    fuente: `${FUENTES_POLO.sol}; ${FUENTES_POLO.guaridaOso}; ${FUENTES_POLO.guaridaFoca}; los araos vuelven a las cornisas en mayo (Gaston y Hipfner 2000)`,
  },
];

export type MedioPolo = "agua" | "hielo" | "anfibio" | "tierra" | "acantilado" | "aire";

export interface FaunaPolo {
  /** Its id in the morphology library. */
  readonly id: string;
  readonly nombre: string;
  readonly medio: MedioPolo;
  readonly fuente: string;
}

/** La fauna real del estrecho (todas viven en Svalbard; NPI «Svalbard's animals», https://www.npolar.no/en/species/). */
export const FAUNA_POLO: readonly FaunaPolo[] = [
  { id: "oso-polar", nombre: "Oso polar", medio: "anfibio", fuente: `${W("Polar_bear")}; caza focas en el hielo a la deriva y en los frentes de los glaciares; nada horas entre témpanos` },
  { id: "foca-anillada", nombre: "Foca anillada", medio: "anfibio", fuente: `${W("Ringed_seal")}; la foca más común de Svalbard, en el hielo y junto a los frentes de los glaciares` },
  { id: "morsa", nombre: "Morsa", medio: "anfibio", fuente: `${W("Walrus")}; ${FUENTES_POLO.torellneset}` },
  { id: "beluga", nombre: "Beluga", medio: "agua", fuente: `${W("Beluga_whale")}; Lydersen et al. 2001, Polar Research 20: 113 (las belugas de Svalbard pasan el verano junto a los frentes de los glaciares)` },
  { id: "ballena", nombre: "Ballena jorobada", medio: "agua", fuente: `${W("Humpback_whale")}; visitan Svalbard en verano y otoño a comer krill y capelán (NPI)` },
  { id: "orca", nombre: "Orca", medio: "agua", fuente: `${W("Killer_whale")}; cada vez más vistas en Svalbard (NPI, «Killer whale»)` },
  { id: "arao", nombre: "Arao de Brünnich", medio: "acantilado", fuente: FUENTES_POLO.alkefjellet },
  { id: "gaviota-marfil", nombre: "Gaviota marfil", medio: "aire", fuente: `${W("Ivory_gull")}; sigue a los osos y vive en el borde del hielo` },
  { id: "zorro-artico", nombre: "Zorro ártico", medio: "hielo", fuente: `${W("Arctic_fox")}; ronda los acantilados de aves y sigue a los osos por el hielo` },
  { id: "reno", nombre: "Reno de Svalbard", medio: "tierra", fuente: `${W("Svalbard_reindeer")}; pasta el verdor que el guano deja bajo los acantilados de aves` },
];

/** Los icebergs de las fotos de Berón, cada uno con su forma real (FUENTES_POLO.icebergs). */
export type FormaIceberg = "piramide" | "arco" | "alas" | "torres" | "esculpido" | "tabular" | "domo";

export interface Iceberg {
  readonly id: string;
  readonly forma: FormaIceberg;
  readonly x: number;
  readonly z: number;
  /** Across (its long side), m. */
  readonly ancho: number;
  /** Above the water, m. */
  readonly alto: number;
  /** Its heading, rad. */
  readonly giro: number;
  /** Which photo it is (for the record). */
  readonly foto?: string;
}

export const ICEBERGS: readonly Iceberg[] = [
  { id: "piramide", forma: "piramide", x: 250, z: -330, ancho: 90, alto: 42, giro: 0.3, foto: "la pirámide que se refleja en el agua quieta" },
  { id: "arco", forma: "arco", x: 120, z: -200, ancho: 70, alto: 26, giro: -0.4, foto: "el arco, con el velero rojo detrás" },
  { id: "alas", forma: "alas", x: 360, z: -170, ancho: 46, alto: 24, giro: 1.1, foto: "las dos alas con el oso nadando entre ellas" },
  { id: "torres", forma: "torres", x: 380, z: -420, ancho: 64, alto: 36, giro: -0.9, foto: "las dos torres de hielo azul" },
  { id: "esculpido", forma: "esculpido", x: 140, z: -420, ancho: 110, alto: 22, giro: 0.1, foto: "el iceberg largo esculpido en vetas azules" },
  { id: "tabular", forma: "tabular", x: 470, z: -280, ancho: 80, alto: 16, giro: 0.5 },
  { id: "domo-1", forma: "domo", x: 30, z: -320, ancho: 34, alto: 12, giro: 0 },
  { id: "domo-2", forma: "domo", x: 300, z: -60, ancho: 26, alto: 9, giro: 0.7 },
  { id: "esculpido-2", forma: "esculpido", x: 470, z: 120, ancho: 60, alto: 15, giro: 1.4 },
  { id: "piramide-2", forma: "piramide", x: -120, z: -120, ancho: 40, alto: 19, giro: -0.6 },
  { id: "domo-3", forma: "domo", x: 520, z: -120, ancho: 30, alto: 11, giro: 0.2 },
  { id: "tabular-2", forma: "tabular", x: 200, z: 160, ancho: 44, alto: 10, giro: -0.3 },
];

/** Fuera, toda la fauna y la flora del polo al doble de su tamaño real (reglas.md §6.3). */
export const FUERA_POLO = 2;

/** Las plantas de la tundra del estrecho (FUENTES_POLO.flora): dónde crecen y cómo se ven (al ×2 de fuera, §6.3). */
export interface PlantaPolo {
  readonly id: string;
  readonly nombre: string;
  readonly latin: string;
  /** Where it grows: the green under the bird cliff, the dry gravel ridges, the moss carpets. */
  readonly donde: "bajo-aves" | "grava" | "musgo";
  /** Its real height, m, and the flower's colour (none: no showy flower). */
  readonly altoM: number;
  readonly flor?: number;
  /** When it flowers: early (the snow just gone) or in full summer. */
  readonly florece: "temprana" | "flor";
  readonly hoja: number;
}

export const FLORA_POLO: readonly PlantaPolo[] = [
  { id: "saxifraga-purpura", nombre: "Saxífraga púrpura", latin: "Saxifraga oppositifolia", donde: "grava", altoM: 0.04, flor: 0xb03a8e, florece: "temprana", hoja: 0x3f5a2c },
  { id: "amapola-svalbard", nombre: "Amapola de Svalbard", latin: "Papaver dahlianum", donde: "grava", altoM: 0.12, flor: 0xf4e9a8, florece: "flor", hoja: 0x6b7f4a },
  { id: "sauce-polar", nombre: "Sauce polar", latin: "Salix polaris", donde: "musgo", altoM: 0.03, florece: "flor", hoja: 0x5f7d34 },
  { id: "dryas", nombre: "Dríade", latin: "Dryas octopetala", donde: "grava", altoM: 0.08, flor: 0xf6f3e8, florece: "flor", hoja: 0x3d5130 },
  { id: "coclearia", nombre: "Coclearia (hierba de la cuchara)", latin: "Cochlearia groenlandica", donde: "bajo-aves", altoM: 0.1, flor: 0xffffff, florece: "flor", hoja: 0x4e7a32 },
  { id: "acedera-alpina", nombre: "Acedera de montaña", latin: "Oxyria digyna", donde: "bajo-aves", altoM: 0.15, flor: 0xa8473a, florece: "flor", hoja: 0x55803a },
  { id: "musgo", nombre: "Alfombra de musgo", latin: "Sanionia uncinata y otros", donde: "musgo", altoM: 0.05, florece: "flor", hoja: 0x6e9a3a },
];
