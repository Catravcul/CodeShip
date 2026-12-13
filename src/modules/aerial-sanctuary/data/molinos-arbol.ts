import { buildTowers, type TowersLayout } from "@modules/sanctuary-one/data/layout";
import { TRUNK_HALF } from "@modules/sanctuary-one/data/paso";
import type { TowerSpec } from "@modules/sanctuary-one/data/site";
import { isaDensidad, molinosPara, potenciaRotorKW, vientoDeDensidad, vientoNominal, type RotorSpec } from "../domain/energy";
import type { Solid } from "../domain/walk";
import { TREE } from "./facts";
import { CAPA_ISLA, type ZonaS3 } from "./reino-nubes";
import { fact } from "./sources";

/**
 * LOS MOLINOS-ÁRBOL DEL 3 (T90, D115; docs/design/molinos-arbol.md). Berón 2026-12-12: «los molinos pasan a ser
 * edificios-árbol colosales… la hélice ocupa una cara y las otras caras quedan para los pisos… rotor de 310 m como mínimo».
 * Each is sanctuary 1's tree-building (the same code: `buildTowers`, its trunk of water, its wooden frame, its floors
 * pinwheeling on the three faces the rotor leaves free, `TowerSpec.freeSide`) with one more section, the mechanism: the
 * nacelle with its semi-direct drive and the rotor of the Dongfang 26 MW, the biggest real one, in the jet stream.
 * Its base is on the sea by the island; its column goes up through the clouds to the kingdom, where its top shows with
 * its floors. They replace the 3's E-33 (on the park's cloud).
 */

const SRC = {
  dongfang: "offshoreWIND.biz, 2025-09-03, «Dongfang installs world's largest single-capacity offshore wind turbine for testing»: 26 MW, rotor de 310 m, palas de 153 m, 77 000 m², tren de potencia semi-directo (eje, multiplicadora y generador en una unidad), ~100 GWh/año con 10 m/s: https://www.offshorewind.biz/2025/09/03/dongfang-installs-worlds-largest-single-capacity-offshore-wind-turbine-for-testing",
  archer: "Archer y Caldeira (2009), «Global Assessment of High-Altitude Wind Power», Energies 2, 307–319: la mayor densidad de potencia, entre 8 y 10 km; mediana global a 10 km de 2 282 W/m²; más de 10 kW/m² de mediana sobre Japón, el este de China y la costa este de EE. UU.; sobre Japón, a 10 km, bajo 0,5 kW/m² solo el 5 % del tiempo: https://www.mdpi.com/1996-1073/2/2/307",
  omm: "OMM, definición de corriente en chorro (1957): una corriente estrecha y fuerte cerca de la tropopausa, con viento de al menos 30 m/s",
  isa: "Atmósfera estándar internacional (ISO 2533; US Standard Atmosphere 1976)",
  cs: "Cold Sanctuary, docs/areas/energia.md: el reparto con ~800 kW de demanda media; +175 kW (LED de las fachadas de fotobiorreactores y huerto vertical)",
};

/** The machine (real) and what is ours about it. */
export const MOLINO = {
  rotor: fact<RotorSpec>({ ratedKW: 26000, rotorM: 310, cp: 0.45, cutInMs: 3, cutOutMs: 50 }, "real", SRC.dongfang, "26 MW y 310 m, reales; Cp 0,45 (bajo el límite de Betz, 0,593) y el corte a 50 m/s para el chorro, nuestros"),
  palaM: fact(153, "real", SRC.dongfang),
  barridoM2: fact(77000, "real", SRC.dongfang),
  tren: fact("semi-directo: eje principal, multiplicadora de una etapa y generador de imanes permanentes en una unidad", "real", SRC.dongfang, "el orden de las piezas en la góndola, nuestro"),
  /** The blade tip's speed at full power, m/s (ours: the usual ~90 m/s of the big offshore rotors). */
  puntaMs: fact(90, "licencia", "nuestro: las grandes marinas giran con ~90 m/s en la punta"),
  /** A bigger rotor gives nothing more in the jet stream: it reaches its generator at 15,5 m/s already (nuestro). */
  porQue310: "En el chorro el Dongfang llega a sus 26 MW con 15,5 m/s y el chorro sopla a 30 m/s o más: un rotor mayor no daría más energía, solo la daría con menos viento; lo que limita es el generador. Por eso, 310 m (nuestro).",
} as const;

/** The jet stream where the rotor turns (D115). */
export const CHORRO = {
  alturaM: fact(10000, "real", SRC.archer, "la hélice a ~10 km: la franja de 8–10 km de mayor potencia"),
  vientoMs: fact(30, "real", SRC.omm, "el viento de diseño: el mínimo de un chorro"),
  medianaWm2: fact(2282, "real", SRC.archer, "mediana global a 10 km"),
  bajoWm2: fact(500, "real", SRC.archer, "sobre Japón, a 10 km, solo el 5 % del tiempo hay menos"),
} as const;

/** The air there (ISA), kg/m³: 0,41 at 10 km (a third of the sea's). */
export const RHO_CHORRO = isaDensidad(CHORRO.alturaM.value);
/** One molino's power with the design wind, kW (its generator's: 26 MW). */
export const POTENCIA_MOLINO_KW = potenciaRotorKW(CHORRO.vientoMs.value, RHO_CHORRO, MOLINO.rotor.value);
/** The wind at which it reaches 26 MW up there, m/s. */
export const VIENTO_NOMINAL_CHORRO = vientoNominal(RHO_CHORRO, MOLINO.rotor.value);
/** With the global median of 10 km (Archer y Caldeira) and with the low 5 % (over Japan), kW. */
export const POTENCIA_MEDIANA_KW = potenciaRotorKW(vientoDeDensidad(CHORRO.medianaWm2.value, RHO_CHORRO), RHO_CHORRO, MOLINO.rotor.value);
export const POTENCIA_BAJA_KW = potenciaRotorKW(vientoDeDensidad(CHORRO.bajoWm2.value, RHO_CHORRO), RHO_CHORRO, MOLINO.rotor.value);
/** The same machine in the kingdom's air (40 km, 300 times thinner) with the same wind: why the rotor is not up there. */
export const POTENCIA_A_40KM_KW = potenciaRotorKW(CHORRO.vientoMs.value, isaDensidad(40000), MOLINO.rotor.value);

/** What the 3 uses, kW (mean): the 20 floors of sanctuary 1 in the kingdom, with Cold Sanctuary's own count. */
export const DEMANDA_S3_KW = fact(975, "licencia", SRC.cs, "los pisos del 1 son los de Cold Sanctuary: ~800 kW + 175 kW; la membrana de 1 atm es magia y no cuenta");
/** How many: those the demand asks for with the median power of one, plus one of spare (N + 1: calm hours, upkeep). Ours. */
export const N_MOLINOS = molinosPara(DEMANDA_S3_KW.value, POTENCIA_MEDIANA_KW, 1);

/**
 * Where they stand on the sea (nuestro): one west of the island, beside the park's cloud of the kingdom, one south of it;
 * 2,4 km apart, more than 7 rotors (the usual spacing of offshore parks, so one's wake does not reach the other).
 */
export const SITIOS_MOLINO: readonly { readonly x: number; readonly z: number }[] = [
  { x: -150, z: 330 },
  { x: 1450, z: -1450 },
];

/** The side of the trunk the rotor is on (side 3: −x, the west: the jet stream blows from the west, D115). */
export const CARA_HELICE = 3;

/**
 * How the column shows in each scene (nuestro; molinos-arbol.md §Escalas). On the island the heights are 1:9 (the
 * mountain's, CAPA_ISLA): 10 km would be 1 111 m, and the rotor (310 m, at its true size) would end in the clouds; its hub
 * goes at 1 020 m (9,2 km at 1:9, still in the 8–10 km band) so the whole rotor shows under the clouds' base. The column
 * goes on into the clouds. In the kingdom (1:1) its top shows with its floors, coming up from the dark below.
 */
export const ESCALA_MOLINO = {
  hubIsla: CAPA_ISLA.base - MOLINO.rotor.value.rotorM / 2 - 25,
  columnaIsla: CAPA_ISLA.cima + 270,
  /** In the kingdom: its first level and, under this, the column is drawn as a shaft fading into the dark (not walked). */
  primerPisoReino: 340,
  corteReino: 280,
  /** From the trunk's face to the rotor's plane, m: clear of any floor of its other faces (ours). */
  voladizo: 44,
  gondola: { largo: 32, ancho: 14, alto: 14 },
} as const;

const SOURCE = `${SRC.dongfang}; Cold Sanctuary, TreeSpec.cs (el edificio-árbol)`;
const PISOS = [
  { name: "Mecánica del molino", desc: "El taller de las máquinas: aquí se revisan las piezas de la góndola y los rodamientos de las palas", furnish: "mecanica" },
  { name: "Obra del molino", desc: "Maquinaria, material y herramientas para la torre, el tronco y las palas", furnish: "construccion" },
  { name: "Garaje del submarino", desc: "El submarino de obra sube las piezas del mar por el tronco de agua (ficción de Cold Sanctuary)", furnish: "garaje-submarino" },
];

/** Its specs as sanctuary 1's TowerSpec: in the kingdom with its floors, on the island its trunk alone (its floors are 40 km up). */
export function molinoSpecs(zona: ZonaS3): TowerSpec[] {
  return SITIOS_MOLINO.slice(0, N_MOLINOS).map((s, i) => ({
    id: `molino-${i + 1}`,
    building: `Molino-árbol ${i + 1}`,
    x: s.x,
    z: s.z,
    size: { x: 40, z: 40 },
    quarter: 0,
    firstY: zona === "reino" ? ESCALA_MOLINO.primerPisoReino : ESCALA_MOLINO.hubIsla,
    tipGap: 4,
    tip: "Frutales en maceta",
    source: SOURCE,
    floors: zona === "reino" ? PISOS : [],
    freeSide: CARA_HELICE,
  }));
}

/** The mechanism's section of one molino (drawn on the island, where the rotor is). */
export interface Mecanismo {
  readonly id: string;
  readonly building: string;
  readonly tronco: { readonly x: number; readonly z: number; readonly half: number };
  /** The rotor's hub, scene m. */
  readonly hub: { readonly x: number; readonly y: number; readonly z: number };
  /** Out of the rotor's face (the wind comes from there). */
  readonly normal: { readonly x: number; readonly z: number };
  readonly rotorR: number;
  /** The nacelle, from the trunk's face to the hub (solid). */
  readonly gondola: Solid;
}

export interface Molinos {
  readonly zona: ZonaS3;
  readonly torres: TowersLayout;
  readonly mecanismos: readonly Mecanismo[];
  /** Under this the kingdom's columns are only drawn (scene m); on the island, the columns' top. */
  readonly corte: number;
  readonly tope: number;
}

const clip = (s: Solid, y: number): Solid | undefined => (s.y1 <= y ? undefined : { ...s, y0: Math.max(s.y0, y) });

/**
 * The molinos of one zone, by sanctuary 1's code. In the kingdom, the part over `corteReino`: the floors, the trunk's
 * water and acrylic, the frame (what is under it, its base on the sea 40 km down, is not there). On the island, the trunk
 * from its base on the sea up into the clouds, with a coarser wooden grid (16 m: seen from afar; nuestro), and the
 * mechanism's section at the hub.
 */
export function buildMolinos(zona: ZonaS3, k: number): Molinos {
  const specs = molinoSpecs(zona);
  const isla = zona === "isla";
  const raw = buildTowers(specs, k, undefined, { carpets: false, ...(isla ? { woodGrid: 16, trunkTo: () => ESCALA_MOLINO.columnaIsla, placer: { noBranches: true } } : {}) });
  const corte = isla ? -Infinity : ESCALA_MOLINO.corteReino;
  const solids = (q: readonly Solid[]) => q.map((s) => clip(s, corte)).filter((s): s is Solid => !!s);
  const torres: TowersLayout = isla
    ? raw
    : {
        ...raw,
        world: { floors: raw.world.floors.filter((f) => f.y >= corte), waters: raw.world.waters.map((w) => ({ ...w, yBottom: Math.max(w.yBottom, corte) })), solids: solids(raw.world.solids) },
        walls: solids(raw.walls),
        instances: raw.instances.filter((i) => i.y >= corte),
        areas: raw.areas.filter((a) => !a.id.startsWith("base:")),
        towers: raw.towers.map((t) => ({ ...t, frame: solids(t.frame) })),
      };
  const OH = TRUNK_HALF + TREE.wall.value;
  const E = ESCALA_MOLINO;
  const mecanismos: Mecanismo[] = specs.map((t) => {
    const n = { x: -1, z: 0 };
    const hub = { x: t.x + n.x * (OH + E.voladizo), y: E.hubIsla, z: t.z + n.z * (OH + E.voladizo) };
    const g = E.gondola;
    const x0 = t.x - OH - g.largo;
    return { id: t.id, building: t.building, tronco: { x: t.x, z: t.z, half: OH }, hub, normal: n, rotorR: MOLINO.rotor.value.rotorM / 2, gondola: { x0, x1: t.x - OH, z0: t.z - g.ancho / 2, z1: t.z + g.ancho / 2, y0: E.hubIsla - g.alto / 2, y1: E.hubIsla + g.alto / 2 } };
  });
  return { zona, torres, mecanismos, corte, tope: isla ? E.columnaIsla : Math.max(...raw.towers.map((t) => t.rootHeight)) };
}
