import type { BiomeSpec, ClimateSpec } from "./bioma";
import { fact } from "./sources";
import type { BiomeZone } from "./bioma-island";

/**
 * THE CARBONIFEROUS FOREST AT THE PYRAMID'S FOOT (Berón 2026-11-26; docs/design/carbonifero.md): the giant insects that
 * really lived ~300 million years ago, when the air held ~35 % oxygen, with the plants of their coal swamps. They live
 * outside the hollow pyramid, on the gentle ground at its north-east foot and on its summit, a forest of the Late
 * Carboniferous of Euramerica (the basins of Commentry and Montceau-les-Mines in France, Mazon Creek in Illinois, the
 * Coal Measures of England; Meganeuropsis is of the Early Permian of Kansas). They keep the shared food chain
 * (domain/bioma.ts, its own `BiomeDef`) and the rule of animals per person (data/bioma.ts `s3Plan`: one rule for the
 * whole sanctuary, these and Gilgit-Baltistán's insects together).
 *
 * THEIR SIZE IS REAL (fósil): they are drawn at their fossil size (×1, `drawScale` 1), not ×400 like the insects of
 * today: a Meganeura spans 70 cm and an Arthropleura is 2,6 m long, beside lycopsid trees 35 m tall; they were giants
 * because of the oxygen, so their scale needs no fiction. Every number has its source; what no fossil tells (how long
 * they lived, how many young, their rations) is ours (`ours`, licencia), and what is invented outright is ficción.
 */
const WIKI = (page: string) => `https://en.wikipedia.org/wiki/${page}`;

/** The zone they live in (local metres of the Isla de las alturas, like data/bioma-island.ts BIOME_ZONES). */
export const CARBON_ZONE = fact<BiomeZone>(
  {
    id: "bosque-carbonifero",
    label: "Bosque del Carbonífero",
    desc: "Al pie noreste de la pirámide, un bosque de los pantanos del carbón de hace ~300 millones de años: lepidodendros, sigilarias, calamites, helechos arborescentes y cordaites, con sus insectos gigantes a tamaño real",
    reality: "ficcion",
    point: { x: 400, z: 300 },
    r: 90,
  },
  "ficcion",
  "nuestro: el suelo suave al pie noreste de la pirámide (pendiente < 0,6), fuera de las zonas de Gilgit-Baltistán",
);
/** The summit's grove (local metres): a few of the same trees on the pyramid's top. */
export const CARBON_SUMMIT = fact({ point: { x: 175, z: 190 }, r: 45 }, "ficcion", "nuestro: la cima de la pirámide (~510 m sobre el mar)");

/** The oxygen of the air then (the reason of their size). */
export const CARBON_O2 = fact(
  0.35,
  "real",
  "Berner 2006, «GEOCARBSULF: A combined model for Phanerozoic atmospheric O2 and CO2», Geochimica et Cosmochimica Acta 70: 5653–5664 (máximo de ~30–35 % al final del Carbonífero y comienzo del Pérmico); Harrison, Kaiser y VandenBrooks 2010, «Atmospheric oxygen level and the evolution of insect body size», Proceedings of the Royal Society B 277: 2863–2869 (más oxígeno, insectos más grandes)",
);

/** How the giants are drawn: their real fossil size (a scale of one: no fiction). */
export const CARBON_SCALE = fact(1, "real", "tamaño fósil real: los insectos del Carbonífero ya eran gigantes por el oxígeno (CARBON_O2)");

const DIMICHELE = "DiMichele y Phillips 1994, «Paleobotanical and paleoecological constraints on models of peat formation in the Late Carboniferous of Euramerica», Palaeogeography, Palaeoclimatology, Palaeoecology 106: 39–90 (los bosques de los pantanos del carbón: licópsidos arborescentes, helechos arborescentes, calamites y cordaites)";

export const CARBON_SPECIES: readonly BiomeSpec[] = [
  // ── The trees of the coal swamps (real size, drawn by adapters/three/s3-carbon.ts) ──
  {
    kind: "planta", id: "lepidodendron", name: "Lepidodendron (árbol escamoso)", latin: "Lepidodendron aculeatum", habitat: "bosque-carbonifero",
    perYear: 0.08, stockKg: 400_000, minTempC: 10,
    source: `${WIKI("Lepidodendron")} (licópsido arborescente de hasta 40–50 m y 1 m de tronco, con la corteza en rombos de cojinetes foliares; copa de ramas que se bifurcan con hojas como agujas y conos en las puntas); ${DIMICHELE}`,
    ours: { perYear: "nuestro", stockKg: "nuestro", minTempC: "nuestro" },
  },
  {
    kind: "planta", id: "sigillaria", name: "Sigillaria (árbol sello)", latin: "Sigillaria", habitat: "bosque-carbonifero",
    perYear: 0.08, stockKg: 200_000, minTempC: 10,
    source: `${WIKI("Sigillaria")} (licópsido de hasta 20–30 m, tronco casi sin ramas o con una o dos bifurcaciones, cicatrices de hojas en filas verticales como sellos y un penacho de hojas largas en lo alto); ${DIMICHELE}`,
    ours: { perYear: "nuestro", stockKg: "nuestro", minTempC: "nuestro" },
  },
  {
    kind: "planta", id: "calamites", name: "Calamites (cola de caballo gigante)", latin: "Calamites", habitat: "bosque-carbonifero",
    perYear: 0.3, stockKg: 80_000, minTempC: 10,
    source: `${WIKI("Calamites")} (pariente arborescente de las colas de caballo, de 5 a más de 20 m; tallo hueco con nudos y entrenudos y verticilos de ramas en cada nudo, con hojas en estrella, Annularia; crecía en las orillas)`,
    ours: { perYear: "nuestro", stockKg: "nuestro", minTempC: "nuestro" },
  },
  {
    kind: "planta", id: "psaronius", name: "Psaronius (helecho arborescente)", latin: "Psaronius (frondes Pecopteris)", habitat: "bosque-carbonifero",
    perYear: 0.2, stockKg: 120_000, minTempC: 10,
    source: `${WIKI("Psaronius")} (helecho arborescente de hasta 10 m, con el tronco envuelto por un manto de raíces que lo ensancha abajo y una copa de grandes frondes, Pecopteris); ${DIMICHELE} (dominan al final del Carbonífero)`,
    ours: { perYear: "nuestro", stockKg: "nuestro", minTempC: "nuestro" },
  },
  {
    kind: "planta", id: "cordaites", name: "Cordaites", latin: "Cordaites", habitat: "bosque-carbonifero",
    perYear: 0.06, stockKg: 300_000, minTempC: 10,
    source: `${WIKI("Cordaites")} (gimnosperma, pariente lejano de las coníferas, árbol de hasta 30 m con hojas en cinta de hasta 1 m en espiral al final de las ramas); ${DIMICHELE}`,
    ours: { perYear: "nuestro", stockKg: "nuestro", minTempC: "nuestro" },
  },
  {
    kind: "planta", id: "hojarasca", name: "Hojarasca y madera caída", latin: "restos de licópsidos, helechos y cordaites", habitat: "bosque-carbonifero",
    perYear: 2, stockKg: 50_000, minTempC: 10,
    source: `${DIMICHELE} (la turba del pantano se hacía de lo que caía); Davies et al. 2021 (Arthropleura comía restos de plantas del suelo del bosque)`,
    ours: { perYear: "nuestro: lo que cae del bosque cada año", stockKg: "nuestro", minTempC: "nuestro" },
  },
];


/** The tropics of Euramerica then: warm and wet all year, a little latitude (licencia: one mean, no series). */
export const CARBON_CLIMATE: ClimateSpec = {
  latitude: 5,
  stationM: 0,
  airC: [25, 25, 26, 26, 27, 27, 27, 27, 26, 26, 25, 25],
  source: "Montañez y Poulsen 2013, «The Late Paleozoic Ice Age: An Evolving Paradigm», Annual Review of Earth and Planetary Sciences 41: 629–656 (los pantanos del carbón de Euramérica, cerca del ecuador, cálidos y húmedos); la serie mensual es nuestra",
  reality: { airC: "licencia" },
};

/** The forest, said in words (the census and the doc): its flora only since 2026-11-28 (its giants retired). */
export const CARBON_CHAIN = [
  "Los árboles del pantano (Lepidodendron, Sigillaria, Calamites, Psaronius y Cordaites) dejan hojarasca y madera caída",
  "Sus gigantes (Arthropleura, Meganeura, Meganeuropsis…) se retiraron el 2026-11-28 (Berón: «no es necesario traer los del carbonífero»); sus árboles quedan para que se posen los insectos de Gilgit-Baltistán",
] as const;
