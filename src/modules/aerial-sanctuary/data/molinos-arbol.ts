import { buildTowers, type TowersLayout } from "@modules/sanctuary-one/data/layout";
import { trunkHalfOf } from "@modules/sanctuary-one/data/paso";
import type { TowerSpec } from "@modules/sanctuary-one/data/site";
import { isaDensidad, molinosPara, potenciaRotorKW, vientoDeDensidad, vientoNominal, type RotorSpec } from "../domain/energy";
import type { Solid } from "../domain/walk";
import { TREE } from "./facts";
import { CAPA_ISLA, type ZonaS3 } from "./reino-nubes";
import { MOLINOS_REINO, sitioMolino } from "./pisos-nube";
import { TOWERS } from "@modules/sanctuary-one/data/site";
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
  qbo: "Baldwin et al. (2001), «The quasi-biennial oscillation», Reviews of Geophysics 39 (2): 179–229: sobre el ecuador, entre ~16 y ~50 km, el viento zonal se alterna de este a oeste cada ~28 meses; del este hasta ~30 m/s, del oeste ~15 m/s; https://www.gfdl.noaa.gov/bibliography/related_files/baldwin0101.pdf",
  sao: "Kawatani et al. (2020), «Representation of the equatorial stratopause semiannual oscillation in global atmospheric reanalyses», Atmos. Chem. Phys. 20: 9115–9133: sobre el ecuador, cerca de la estratopausa (~40–50 km), la oscilación semianual del viento zonal, de unos 20–30 m/s y del este más fuerte; https://acp.copernicus.org/articles/20/9115/2020/",
  vortice: "Waugh, Sobel y Polvani (2017), «What is the polar vortex and how does it influence weather?», BAMS 98 (1): 37–44: el vórtice polar de la estratosfera, en invierno, entre ~15 y ~50 km, con su chorro nocturno polar de decenas de m/s (60–80 m/s cerca de 1 hPa)",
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
/** How many the energy asks for: those the demand needs with the median power of one, plus one of spare (N + 1: calm hours, upkeep). Ours. */
export const N_MOLINOS_ENERGIA = molinosPara(DEMANDA_S3_KW.value, POTENCIA_MEDIANA_KW, 1);

/**
 * D139 (T106; Berón 2026-12-14: «todos los pisos deben distribuirse en edificios-árbol que también sean molinos o que sea
 * el lanza cohetes»): how many there are. Not the energy (two would do) but the buildings: every floor of the kingdom
 * is on a molino-árbol or on the launch pad, so each of sanctuary 1's five buildings is one (its floors as they are,
 * `TOWERS`), and the two of T90 keep their upkeep floors: 7 (data/pisos-nube.ts `MOLINOS_REINO`). What the other five
 * give over the demand climbs their trunks as water (data/hidraulica-s3.ts: the store).
 */
export const N_MOLINOS = MOLINOS_REINO.length;

/** The side of the trunk the rotor is on (side 3: −x, the west: the jet stream blows from the west, D115). */
export const CARA_HELICE = 3;

/**
 * THE ROTOR IN THE KINGDOM (D139, T106: «se supone que tendrían las hélices en una de sus caras»). The jet's rotor turns
 * ~30 km under the kingdom, under the sea of clouds: from the floors it was never seen. So each molino has a second
 * rotor up here, on the same face, out of the membrane (the 1 atm round the floors is magic and still: no wind in it),
 * in the real air of 40 km. The wind there is real and the kingdom is over Galápagos, on the equator: the quasi-biennial
 * oscillation (QBO, ~16–50 km) and, near the stratopause, the semiannual one (SAO): zonal winds that turn from east to
 * west and back, 20–30 m/s at their strongest (the polar vortex, faster, is far from the equator). With ρ = 0,004 kg/m³
 * (300 times thinner than the sea's) the Dongfang gives 1,87 MW with 30 m/s and 0,23 MW with 15 m/s; to give its 26 MW
 * it would need 72 m/s. A rotor that gave 26 MW with 30 m/s would be 1,2 km across: none. DECIDED (nuestro): the same
 * machine (310 m), whose 1,87 MW with the SAO's 30 m/s are about twice the 3's demand each; in the QBO's easterly phase
 * the wind hits its back and it works downwind (real: the downwind rotors of Hitachi, HTW5.2). Its tip kept at 90 m/s (in
 * this air, Mach 0,28). Real: the winds, the air and the machine; ficción: the tree that holds it at 40 km.
 */
export const VIENTO_REINO = {
  sao: fact(30, "real", SRC.sao, "lo más fuerte de la oscilación semianual sobre el ecuador, cerca de la estratopausa"),
  qbo: fact(15, "real", SRC.qbo, "una fase típica de la QBO (del oeste ~15 m/s; del este, hasta ~30)"),
  vortice: fact(60, "real", SRC.vortice, "el chorro del vórtice polar en invierno: no pasa por el ecuador; solo para comparar"),
} as const;
/** The kingdom's rotor (the same Dongfang): its cut-out is its tip's, not its loads' (½ρv² at 40 km is 300 times less). Ours. */
export const ROTOR_REINO: RotorSpec = { ...MOLINO.rotor.value, cutOutMs: 100 };
export const RHO_REINO = isaDensidad(40000);
/** Its power with the SAO's 30 m/s and the QBO's 15, and with the polar vortex's 60 (for comparison), kW. */
export const POTENCIA_REINO_KW = potenciaRotorKW(VIENTO_REINO.sao.value, RHO_REINO, ROTOR_REINO);
export const POTENCIA_REINO_QBO_KW = potenciaRotorKW(VIENTO_REINO.qbo.value, RHO_REINO, ROTOR_REINO);
export const POTENCIA_REINO_VORTICE_KW = potenciaRotorKW(VIENTO_REINO.vortice.value, RHO_REINO, ROTOR_REINO);
/** The wind it would need there for its 26 MW, m/s. */
export const VIENTO_NOMINAL_REINO = vientoNominal(RHO_REINO, ROTOR_REINO);
/** The rotor that would give 26 MW with 30 m/s in the kingdom's air, m across (why the kingdom keeps the 310 m one). */
export const ROTOR_26MW_REINO_M = 2 * Math.sqrt((2 * 26000 * 1000) / (RHO_REINO * VIENTO_REINO.sao.value ** 3 * MOLINO.rotor.value.cp) / Math.PI);

/**
 * How the column shows in each scene (nuestro; molinos-arbol.md §Escalas). On the island the heights are 1:9 (the
 * mountain's, CAPA_ISLA): 10 km would be 1 111 m, and the rotor (310 m, at its true size) would end in the clouds; its hub
 * goes at 1 020 m (9,2 km at 1:9, still in the 8–10 km band) so the whole rotor shows under the clouds' base. The column
 * goes on into the clouds. In the kingdom (1:1) its top shows with its floors, coming up from the dark below.
 */
export const ESCALA_MOLINO = {
  hubIsla: CAPA_ISLA.base - MOLINO.rotor.value.rotorM / 2 - 25,
  columnaIsla: CAPA_ISLA.cima + 270,
  /** In the kingdom: its first level (D139: every molino's, 400 m, the floors' band) and, under this, the column is drawn as a shaft fading into the dark (not walked). */
  primerPisoReino: 400,
  corteReino: 280,
  /** In the kingdom (D139): its rotor's hub, between its levels (400, 422, 444), clear of its floors' braces, m. */
  hubReino: 433,
  /**
   * From the trunk's face to the rotor's plane, m: clear of any floor of its other faces (ours). D139: 64 (44 until
   * then): a floor on the south face at the game's scale (60 m) reaches 28 m past the west face (sanctuary 1's pinwheel),
   * and the rotor keeps 20 m from it. Its nacelle at the hub, held by a steel boom from the face.
   */
  voladizo: 64,
  gondola: { largo: 32, ancho: 14, alto: 14 },
} as const;

const SOURCE = `${SRC.dongfang}; Cold Sanctuary, TreeSpec.cs (el edificio-árbol)`;
const PISOS = [
  { name: "Mecánica del molino", desc: "El taller de la góndola (entera no cabe: se bajan sus piezas): la multiplicadora del tren semidirecto bajo el puente grúa, el buje en su soporte, el rodamiento principal, un rodamiento de pala y los motorreductores de orientación y de paso", furnish: "taller-molino" },
  { name: "Obra del molino", desc: "Maquinaria, material y herramientas del tronco y de las palas: la grúa, las placas de acrílico del tronco, la plataforma de acceso a las palas y la fibra y la resina para repararlas", furnish: "obra-molino" },
  { name: "Garaje del submarino", desc: "El submarino de obra sube las piezas del mar por el tronco de agua (ficción de Cold Sanctuary)", furnish: "garaje-submarino" },
];

/**
 * D139 (T106): the kingdom's molinos as sanctuary 1's TowerSpecs, built by the 3's layout (data/montana.ts, with the
 * floors' areas, landings and life): sanctuary 1's five buildings, each with its floors as they are (and the crown of
 * Ciencias), moved to its molino's place with the rotor's face kept free, and the two upkeep molinos with theirs.
 */
export function especsReino(): TowerSpec[] {
  return MOLINOS_REINO.map((m) => {
    const s = sitioMolino(m.id);
    const t = TOWERS.find((q) => q.id === m.id);
    const base = { x: s.x, z: s.z, quarter: 0, firstY: ESCALA_MOLINO.primerPisoReino, freeSide: CARA_HELICE };
    if (t) return { ...t, ...base };
    return { id: m.id, building: m.building, size: { x: 40, z: 40 }, tipGap: 4, tip: "Frutales en maceta", source: SOURCE, floors: PISOS, ...base };
  });
}

/** The island's columns (their floors are 40 km up): one at each molino's place. */
export function molinoSpecs(zona: ZonaS3): TowerSpec[] {
  if (zona === "reino") return especsReino();
  return MOLINOS_REINO.map((m, i) => ({
    id: m.id.startsWith("molino-") ? m.id : `molino-${i + 1}-${m.id}`,
    building: m.id.startsWith("molino-") ? m.building : `Molino-árbol de ${m.building.replace(/^Árbol de /, "")}`,
    ...sitioMolino(m.id),
    size: { x: 40, z: 40 },
    quarter: 0,
    firstY: ESCALA_MOLINO.hubIsla,
    tipGap: 4,
    tip: "Frutales en maceta",
    source: SOURCE,
    floors: [],
    freeSide: CARA_HELICE,
  }));
}

/** Cuts a kingdom's tree-buildings at `corte`: what is under it (their bases on the sea, 40 km down) is not there. */
export function recorteReino(raw: TowersLayout, corte: number): TowersLayout {
  const solids = (q: readonly Solid[]) => q.map((s) => clip(s, corte)).filter((s): s is Solid => !!s);
  return {
    ...raw,
    world: { floors: raw.world.floors.filter((f) => f.y >= corte), waters: raw.world.waters.map((w) => ({ ...w, yBottom: Math.max(w.yBottom, corte) })), solids: solids(raw.world.solids) },
    walls: solids(raw.walls),
    instances: raw.instances.filter((i) => i.y >= corte),
    areas: raw.areas.filter((a) => !a.id.startsWith("base:")),
    towers: raw.towers.map((t) => ({ ...t, frame: solids(t.frame) })),
  };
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
 * The molinos of one zone. On the island, by sanctuary 1's code: the trunk from its base on the sea up into the clouds,
 * with a coarser wooden grid (16 m: seen from afar; nuestro), and the mechanism's section at the hub (the jet's rotor).
 * In the kingdom (D139) the trees themselves are the layout's (data/montana.ts, with their floors and life): here only
 * each one's mechanism and rotor, on its west face at `hubReino`, out of the membrane.
 */
export function buildMolinos(zona: ZonaS3, k: number, otras: readonly { readonly id: string; readonly building: string; readonly x: number; readonly z: number }[] = []): Molinos {
  const specs = molinoSpecs(zona);
  const isla = zona === "isla";
  const E = ESCALA_MOLINO;
  // D144 (T109): on the island, also the other columns of the kingdom (`otras`: data/columnas-reino.ts columnasIsla),
  // each from the sea into the clouds, with no rotor.
  const columnas: TowerSpec[] = otras.map((c) => ({ id: c.id, building: c.building, x: c.x, z: c.z, size: { x: 40, z: 40 }, quarter: 0, firstY: E.hubIsla, tipGap: 4, tip: "", source: SOURCE, floors: [] }));
  const torres = isla ? buildTowers([...specs, ...columnas], k, undefined, { carpets: false, woodGrid: 16, trunkTo: () => E.columnaIsla, placer: { noBranches: true } }) : buildTowers([], k, undefined, { carpets: false });
  const hy = isla ? E.hubIsla : E.hubReino;
  const mecanismos: Mecanismo[] = specs.map((t) => {
    const OH = trunkHalfOf(t) + TREE.wall.value;
    const n = { x: -1, z: 0 };
    const hub = { x: t.x + n.x * (OH + E.voladizo), y: hy, z: t.z + n.z * (OH + E.voladizo) };
    const g = E.gondola;
    const x0 = hub.x + 4;
    return { id: t.id, building: t.building, tronco: { x: t.x, z: t.z, half: OH }, hub, normal: n, rotorR: MOLINO.rotor.value.rotorM / 2, gondola: { x0, x1: x0 + g.largo, z0: t.z - g.ancho / 2, z1: t.z + g.ancho / 2, y0: hy - g.alto / 2, y1: hy + g.alto / 2 } };
  });
  return { zona, torres, mecanismos, corte: isla ? -Infinity : E.corteReino, tope: isla ? E.columnaIsla : E.hubReino + MOLINO.rotor.value.rotorM / 2 };
}
