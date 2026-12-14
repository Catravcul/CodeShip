import type { Ground, Rect } from "../domain/walk";
import type { IslandPad } from "../domain/travel";
import type { AreaDef, IslandDef, MachineDef, Prop } from "./layout";
import type { Reality } from "@core/reality";
import { wallWithGaps } from "../domain/walk";
import { altitudeOf, beltOf, heightAt, landRadius, walkableAt, type Belt, type MountainDef } from "../domain/mountain";
import { AIR_BIOME, BELT_ALTITUDES, SPECIES } from "./bioma";
import { NEEDED as S1_DOOR, PASSAGE } from "@modules/sanctuary-one/data/paso";
import { fact } from "./sources";
import { CONOS_TOBA } from "./isla-galapagos";
import { RADIO_NAVE } from "./tallas-nave";

/**
 * THE AIR ISLAND (docs/design/bioma-s3.md): sanctuary 3's biome is the air and the heights (Berón, 2026-11-20), so its
 * island is ONE GIANT MOUNTAIN like a valley side of the Hunza Karakoram (Gilgit-Baltistán), from a river beach at the
 * sea to the snows: artemisia steppe, a blue pine forest, juniper and birch at the tree line, alpine meadows with their
 * marmots, scree with pikas, a ring of cliffs where the ibex stand and the griffons nest, a deep gorge cut to the sea
 * for the markhor and the bearded vulture, the snowcock's ridge and the snowfield. The research hut by the shore keeps
 * the census. The real belts (Eberhardt et al. 2007, Batura valley) are compressed to fit: 1 m of the island stands for
 * `altitudePerM` m of the real slope (licencia). The terrain keeps its true size (it is already giant); only the hut and
 * its helipad widen with the presentation's scale, as every building of the sanctuary.
 */
const BATURA = "Eberhardt, Dickoré y Miehe 2007, Erdkunde 61(1): 93–112 (cinturones del valle de Batura, Hunza)";

export const BIOME_ISLAND = {
  centre: fact({ x: 1450, z: 250 }, "licencia", "nuestro: en el mar del santuario 3, al este de la isla de entrenamiento y al sur del glaciar; sustituye a la isla subantártica (Berón, 2026-11-20)"),
  station: fact({ x: 12, z: 6, y: 3.2 }, "licencia", "una cabaña de campo como las de la Estación Científica Charles Darwin en Santa Cruz (censos de tortugas, iguanas y aves; T81); su planta es nuestra"),
};

/**
 * The belts (their altitude bands, Batura valley, keep the island's frame) with the words on the census and in Áreas:
 * since T81 the Galápagos vegetation zone each band falls in on this island (data/isla-galapagos.ts `zonaGalapagos`).
 */
export const BELTS: readonly Belt[] = [
  { id: "submontano", label: "Costa y zona árida", from: BELT_ALTITUDES.submontano, to: BELT_ALTITUDES.montano },
  { id: "montano", label: "Zona árida alta y transición", from: BELT_ALTITUDES.montano, to: BELT_ALTITUDES.subalpino },
  { id: "subalpino", label: "Bosque de Scalesia", from: BELT_ALTITUDES.subalpino, to: BELT_ALTITUDES.alpino },
  { id: "alpino", label: "Scalesia alta y pastos", from: BELT_ALTITUDES.alpino, to: BELT_ALTITUDES.subnival },
  { id: "subnival", label: "Zona parda", from: BELT_ALTITUDES.subnival, to: BELT_ALTITUDES.nival },
  { id: "nival", label: "Miconia y pampa", from: BELT_ALTITUDES.nival, to: 8000 },
];

/** The trails to the gates of the mountain (Berón 2026-11-28; caves until then): up to the apron of the south gate,
 * then along the foot of the pyramid's face to the south-west and south-east gates. */
const GATE_TRAILS = [
  [{ x: 200, z: -120 }, { x: 160, z: -100 }, { x: 160, z: -68 }],
  [{ x: 160, z: -100 }, { x: 100, z: -84 }, { x: 40, z: -70 }],
  [{ x: 160, z: -68 }, { x: 220, z: -74 }, { x: 280, z: -70 }],
];

/** The trails up the mountain (local m): from the hut by the shore, the gorge and the meadows to the snows. */
const TRAILS = [
  // The main trail: hut → forest edge → tree line → meadow → col → snowfield.
  [{ x: -150, z: -476 }, { x: -250, z: -400 }, { x: -200, z: -300 }, { x: -60, z: -300 }, { x: -20, z: -250 }, { x: 60, z: -190 }, { x: 200, z: -120 }, { x: 290, z: -140 }, { x: 348, z: -24 }, { x: 356, z: 4 }, { x: 312, z: 72 }, { x: 243, z: 113 }],
  // Through the forest down to the river in the gorge.
  [{ x: -200, z: -300 }, { x: -330, z: -200 }, { x: -504, z: -148 }, { x: -716, z: 52 }, { x: -640, z: 72 }],
  // Through the juniper to the gorge's lookout.
  [{ x: 60, z: -190 }, { x: -80, z: -110 }, { x: -200, z: -40 }, { x: -300, z: 40 }, { x: -355, z: 92 }],
  // Over the meadow and the scree to the foot of the cliffs.
  [{ x: 290, z: -140 }, { x: 205, z: -92 }, { x: 160, z: -68 }, { x: 122, z: -64 }, { x: 120, z: -44 }],
  // Along the shore to the steppe.
  [{ x: -150, z: -476 }, { x: 100, z: -520 }],
  ...GATE_TRAILS,
];

/**
 * The mountain's shape (domain/mountain.ts), as data. Ours (licencia), of the order of the Karakoram: a summit 520 m
 * above the sea (5 080 m real), cliffs 90 m high (800 m real: the Batura and Hunza walls are higher), a gorge 160 m deep
 * at the lookout (the Hunza gorge is ~1 km deep).
 */
const NATURAL: MountainDef = {
    half: { x: 800, z: 600 },
    peak: { x: 120, z: 180 },
    cliffs: [{ d: 0, h: 520 }, { d: 120, h: 400 }, { d: 175, h: 338 }, { d: 225, h: 245 }, { d: 380, h: 195 }, { d: 560, h: 95 }, { d: 690, h: 32 }, { d: 800, h: 10 }, { d: 950, h: 8 }],
    ridge: [{ d: 0, h: 520 }, { d: 60, h: 440 }, { d: 100, h: 350 }, { d: 140, h: 330 }, { d: 300, h: 250 }, { d: 460, h: 150 }, { d: 600, h: 62 }, { d: 720, h: 18 }, { d: 900, h: 8 }],
    ridgeAt: -0.5,
    ridgeWidth: 0.3,
    roughShore: 3,
    roughTop: 16,
    flats: [{ x: -150, z: -470, r: 45, h: 6 }],
    gorge: [{ x: -900, z: 40, floor: 0.6 }, { x: -600, z: 80, floor: 5 }, { x: -380, z: 160, floor: 18 }, { x: -200, z: 250, floor: 35 }, { x: -40, z: 340, floor: 60 }],
    gorgeFloorHalf: 8,
    trails: TRAILS,
    baseAltitudeM: 2400,
    altitudePerM: 9,
    walkSlope: 0.66,
    // D75 (T67): the tuff cones of a Galápagos island by the shore (data/isla-galapagos.ts).
    conos: CONOS_TOBA,
};

/**
 * THE PYRAMID UNDER THE MOUNTAIN (docs/design/montana-hueca.md): a square pyramid 520 m a side and 335 m high, its base
 * 100 m above the sea, under a thin layer of earth and stone (ficción, Berón 2026-11-25 and 2026-11-26). Since
 * 2026-11-28 its inside is a scene of its own (Berón: «¿quizás en sanctuary3 el interior de la montaña podría ser un
 * cambio de escena? En lugar de cuevas se colocarían compuertas»): from outside the mountain is solid, with three
 * steel gates in its south face; through them one passes to the hall excavated inside it (data/montana.ts `NAVE`),
 * wider than the pyramid and deeper than the sea, where sanctuary 1's buildings stand at their true height.
 */
export const CORE_DEF = { x: 160, z: 120, half: 260, baseY: 100, height: 335, cover: 3 } as const;
/**
 * THE GATES' PASSAGE (the rule of sanctuary 1's trunk doors, sanctuary-one/data/paso.ts, applied to sanctuary 3; Berón
 * 2026-11-26: «al menos tan grandes como las puertas de los troncos… para que cualquier insecto gigante quepa»): the
 * largest animal of the sanctuary as drawn (its size × the biome's draw scale: the giant insects) with 2 m beside it on
 * each side and over it, and never less than sanctuary 1's trunk door. Dynamic: a larger animal widens the gates.
 */
export const LARGEST_S3_ANIMAL = SPECIES.reduce(
  (a, s) => {
    if (s.kind !== "animal" || !s.size) return a;
    const k = AIR_BIOME.drawScale ?? 1;
    return { id: s.size.x * k > a.x ? s.id : a.id, x: Math.max(a.x, s.size.x * k), y: Math.max(a.y, s.size.y * k), z: Math.max(a.z, s.size.z * k) };
  },
  { id: "", x: 0, y: 0, z: 0 },
);
export const GATE_PASSAGE = { w: Math.max(S1_DOOR.w, LARGEST_S3_ANIMAL.x + 2 * PASSAGE.beside), h: Math.max(S1_DOOR.h, LARGEST_S3_ANIMAL.y + PASSAGE.over) } as const;
/** Half a gate's width, and its height (at least the passage, and a third of its width: ours). */
export const GATE_HALF_M = GATE_PASSAGE.w / 2;
export const GATE_H_M = Math.max(GATE_PASSAGE.h, GATE_PASSAGE.w / 3);
/** The gates on the pyramid's south face (local x) and their sills, at the foot of the face on the south slope. */
const GATES = [
  { id: "sur", label: "Compuerta sur", x: 160, y: 236 },
  { id: "suroeste", label: "Compuerta suroeste", x: 40, y: 232 },
  { id: "sureste", label: "Compuerta sureste", x: 280, y: 236 },
] as const;
/**
 * The radius of the hall inside the mountain (its own scene: data/montana.ts NAVE), a sphere since D36 (2026-12-10), m:
 * the rhombus it replaced (1280 m a side, its points 1025 m over and under the lake) fits in it whole. Since D146 (T110)
 * ×3 (data/tallas-nave.ts `ESCALA_NAVE.factor`, the one parameter): 3 075 m, for the Sun at its scale and its planets.
 */
export const INNER_HALF = RADIO_NAVE;

/** How far in front of the south gate the helipad's apron is, and its radius, m. */
export const APRON_M = 22;

/**
 * THE GATES' PORTALS (Berón 2026-12-07: «las puertas al interior están en el aire, imagino que se las debería crear como
 * túnel que atraviesa la montaña»): each gate's leaf is set in a concrete headwall at the sill, and the ground is heaped
 * behind it over the opening and up to the slope, so the gate is the mouth of a tunnel into the mountain (the tunnel
 * itself is in the hall's scene: data/montana.ts). The headwall's front is `face` m past the gate's line (the leaf just
 * in front of it), `depth` m thick: twice the drawn ground's grid (6 m, adapters/three/s3-biome-models.ts), so the step
 * of the ground from the sill to the bank is inside it; the bank starts half way in, `over` m over the opening and
 * `beside` m past it each side, for `length` m from the face. Ours (ficción), as road tunnels' portals in a bank.
 */
export const PORTAL = { face: 2.2, depth: 12, over: 3, beside: 3, length: 40 } as const;
/** How far round the start's apron, a gate's sill and the ways to the gates the ground is kept clear of plants, m. */
const CLEAR = { apron: APRON_M + 6, sill: 8, way: 4 } as const;

/** Where each gate is: out along −z from the pyramid's middle until the (covered) slope is down to its sill. */
function gatesOf(m: MountainDef): { id: string; label: string; x: number; z: number; y: number }[] {
  const bare = { ...m, core: { ...CORE_DEF, caves: [] } };
  return GATES.map((g) => {
    let z = CORE_DEF.z;
    while (heightAt(bare, g.x, z) > g.y + 0.5 && z > -700) z -= 1;
    return { id: g.id, label: g.label, x: g.x, z, y: g.y };
  });
}

function withCore(m: MountainDef): MountainDef {
  const g = gatesOf(m)[0]!;
  // The south gate's apron (the campus's helipad), levelled in front of it (its sill is at the apron: data/montana.ts).
  const apron = { x: g.x, z: g.z - APRON_M };
  const south = { ...m, flats: [...m.flats, { ...apron, r: APRON_M - 1, h: g.y - 1.6 }] };
  // Each other gate's sill: the ground levelled before it at the height of the way that comes to it.
  // (as wide as the gate, so its whole leaf stands on it: Berón 2026-12-07, «las puertas… están en el aire»)
  const sills = gatesOf(m).slice(1).map((q) => ({ x: q.x, z: q.z - 4, r: GATE_HALF_M + 2, h: heightAt(south, q.x, q.z - 12) }));
  const levelled: MountainDef = { ...south, flats: [...south.flats, ...sills], core: { ...CORE_DEF, caves: [] } };
  // Each gate in its portal (PORTAL): the ground heaped behind its headwall, over the opening.
  const portals = gatesOf(m).map((q) => ({ x: q.x, z: q.z + PORTAL.face, half: GATE_HALF_M + PORTAL.beside, top: heightAt(levelled, q.x, q.z - 4) + GATE_H_M + PORTAL.over, setback: PORTAL.depth / 2, length: PORTAL.length }));
  // Kept clear of plants and stones (Berón 2026-12-07: «sobre la plataforma donde empieza el juego veo muchas piedras y
  // hierba»): the apron where she starts, each gate's sill and headwall, and the trails between them.
  const w = GATE_HALF_M + PORTAL.beside;
  const clear = [
    { a: apron, b: apron, r: CLEAR.apron },
    ...gatesOf(m).flatMap((q) => [
      { a: { x: q.x - w, z: q.z - 6 }, b: { x: q.x + w, z: q.z - 6 }, r: CLEAR.sill },
      { a: { x: q.x - w, z: q.z + PORTAL.face + PORTAL.depth / 2 }, b: { x: q.x + w, z: q.z + PORTAL.face + PORTAL.depth / 2 }, r: PORTAL.depth / 2 },
    ]),
    ...GATE_TRAILS.flatMap((t) => t.slice(1).map((b, i) => ({ a: t[i]!, b, r: CLEAR.way }))),
  ];
  return { ...levelled, clear, core: { ...CORE_DEF, caves: [], portals } };
}

export const MOUNTAIN = fact<MountainDef>(
  withCore(NATURAL),
  "licencia",
  `nuestro, del orden del Karakórum de Hunza: ${BATURA}; cumbre de 5 080 m, garganta y anillo de cantiles comprimidos (1 m de la isla = 9 m de ladera real); dentro, la pirámide con sus compuertas (ficción, Berón 2026-11-25 y 2026-11-28)`,
);
/** The gates as built (their sills found on the slope), local m of the island. */
const GATE_AT = gatesOf(NATURAL);
export const gates = () => GATE_AT;

export interface BiomeZone {
  readonly id: string;
  readonly label: string;
  readonly desc: string;
  readonly reality: Reality;
  /** Its place (local m) and how far it reaches. */
  readonly point: { readonly x: number; readonly z: number };
  readonly r: number;
}

/** The zones of the island, in its own frame (local m from its centre), each on a trail. */
export const BIOME_ZONES: readonly BiomeZone[] = [
  { id: "estacion", label: "Estación de investigación", desc: "Una cabaña de campo junto a la costa (como la Estación Científica Charles Darwin de Puerto Ayora, en Santa Cruz): dentro, el tablón del censo con cada especie, su zona, qué come y lo último que ha pasado; y las fichas del trabajo de campo", reality: "licencia", point: { x: -150, z: -470 }, r: 40 },
  { id: "estepa", label: "Zona árida de las Opuntias", desc: "Las laderas secas de abajo: Opuntias gigantes, abrojo y hierbas de semilla; iguanas terrestres comiendo pencas caídas, pinzones partiendo semillas, saltamontes pintados", reality: "real", point: { x: 100, z: -520 }, r: 90 },
  { id: "rio", label: "Caleta del manglar", desc: "Donde la garganta se abre al mar: manglar rojo, lava negra con iguanas marinas tomando el sol, la colonia de piqueros de patas azules y las fragatas planeando encima", reality: "real", point: { x: -640, z: 72 }, r: 70 },
  { id: "bosque", label: "Bosque de palo santo", desc: "Palo santo gris en la estación seca y verde con las lluvias: lagartijas de lava haciendo flexiones en las rocas y cucuves corriendo por el suelo", reality: "real", point: { x: -330, z: -200 }, r: 110 },
  { id: "enebral", label: "Bosque de Scalesia", desc: "Margaritas árbol de la zona húmeda, siempre en la garúa, cargadas de musgos y líquenes", reality: "real", point: { x: -20, z: -250 }, r: 80 },
  { id: "garganta", label: "Mirador de la garganta", desc: "El borde de una garganta de 160 m de basalto: el gavilán de Galápagos planea a lo largo de ella buscando lagartijas", reality: "real", point: { x: -355, z: 92 }, r: 90 },
  { id: "pradera", label: "Pastos de las tortugas", desc: "Pastos y pozas de barro de las tierras altas, como El Chato en Santa Cruz: tortugas gigantes pastando y bañándose; suben aquí en la estación seca", reality: "real", point: { x: 290, z: -140 }, r: 90 },
  { id: "pedrera", label: "Pedregal de lava", desc: "Un cono de piedras de lava al pie de los cantiles, entre la Scalesia", reality: "real", point: { x: 190, z: -84 }, r: 45 },
  { id: "farallon", label: "Farallón del gavilán", desc: "El anillo de cantiles de basalto: el gavilán otea desde lo alto y las térmicas lo suben. Repisas para trepar (X)", reality: "real", point: { x: 120, z: -44 }, r: 70 },
  { id: "cresta", label: "Matorral de Miconia", desc: "La cresta alta: el cinturón de Miconia de hojas rojizas, empapado por la garúa", reality: "real", point: { x: 312, z: 72 }, r: 70 },
  { id: "nieves", label: "Pampa de helechos", desc: "Lo más alto de la isla, sin árboles: helechos, helechos arborescentes, juncias y gramíneas en la niebla", reality: "licencia", point: { x: 243, z: 113 }, r: 70 },
];

/** Climbing ledges up the farallón (local m: the foot of the cliff and the way up). */
const LEDGES = { foot: { x: 120, z: -44 }, count: 9, rise: 2.3, width: 3.2 };

/** The research hut's middle (local m), on the levelled flat by the shore. */
export const HUT_AT = { x: -165, z: -470 } as const;
/** The flat's height: the hut's floor. */
export const HUT_Y = (): number => MOUNTAIN.value.flats[0]!.h!;
/** A point of the hut's own plan (m from its middle), in the world at presentation scale `k` (the hut widens, §2.4). */
export function hutPoint(k: number, x: number, z: number): { x: number; z: number } {
  const C = BIOME_ISLAND.centre.value;
  return { x: C.x + HUT_AT.x + x * k, z: C.z + HUT_AT.z + z * k };
}

/** The island's ground (world m, true size: the mountain is not widened). */
export function biomeGround(def: MountainDef = MOUNTAIN.value): Ground {
  const C = BIOME_ISLAND.centre.value;
  const R = 1.2;
  return {
    id: "bioma",
    x0: C.x - def.half.x * R,
    x1: C.x + def.half.x * R,
    z0: C.z - def.half.z * R,
    z1: C.z + def.half.z * R,
    heightAt: (x, z) => (landRadius(def, x - C.x, z - C.z) < 1.05 ? heightAt(def, x - C.x, z - C.z) : undefined),
    walkable: (x, z) => walkableAt(def, x - C.x, z - C.z),
    areaAt: (x, z) => zoneAt(x - C.x, z - C.z)?.id ?? "bioma:isla",
  };
}

/** The zone of local (x, z), if any (the nearest within its reach). */
export function zoneAt(x: number, z: number): { id: string; zone: BiomeZone } | undefined {
  let best: BiomeZone | undefined;
  let bd = Infinity;
  for (const zn of BIOME_ZONES) {
    const d = Math.hypot(x - zn.point.x, z - zn.point.z) / zn.r;
    if (d < 1 && d < bd) [best, bd] = [zn, d];
  }
  return best && { id: `bioma:${best.id}`, zone: best };
}

/** Real altitude and belt of local (x, z). */
export function beltAt(x: number, z: number, def: MountainDef = MOUNTAIN.value): { altitude: number; belt: Belt } {
  const altitude = altitudeOf(def, heightAt(def, x, z));
  return { altitude, belt: beltOf(BELTS, altitude) };
}

/** The builder of the layout (data/layout.ts), as much of it as the island needs. */
export interface IslandBuilder {
  floor(area: string, y: number, r: Rect, id?: string): void;
  block(look: string, s: Rect & { y0: number; y1: number }, solid?: boolean): void;
  point(id: string, x: number, y: number, z: number): string;
  link(...ids: string[]): void;
  area(a: AreaDef): void;
  machine(m: Omit<MachineDef, "point">, link: string): string;
  readonly props: Prop[];
  readonly solids: (Rect & { y0: number; y1: number })[];
}

/** Builds the island at presentation scale `k` (only its buildings widened, §2.4); returns its definition and its ground. */
export function buildBiomeIsland(b: IslandBuilder, k: number, helideckM: number): IslandDef & { ground: Ground } {
  const C = BIOME_ISLAND.centre.value;
  const M = MOUNTAIN.value;
  const ground = biomeGround(M);
  const H = (x: number, z: number) => heightAt(M, x, z);
  const W = (x: number, z: number) => ({ x: C.x + x, z: C.z + z });
  // The hut stands on the levelled flat by the shore; its walls widen with k about its own middle.
  const hutY = HUT_Y();
  const P = (x: number, z: number) => hutPoint(k, x, z);
  const R = (r: Rect): Rect => {
    const a = P(r.x0, r.z0);
    const c = P(r.x1, r.z1);
    return { x0: a.x, x1: c.x, z0: a.z, z1: c.z };
  };
  const st = BIOME_ISLAND.station.value;
  const hx = st.x / 2;
  const hz = st.z / 2;
  const door = 1.2;
  const walls = [
    ...wallWithGaps({ axis: "x", at: -hz, from: -hx, to: hx, y0: 0, y1: st.y, thick: 0.2, gaps: [{ from: -door / 2, to: door / 2, y1: 2.1 }] }),
    ...wallWithGaps({ axis: "x", at: hz, from: -hx, to: hx, y0: 0, y1: st.y, thick: 0.2 }),
    ...wallWithGaps({ axis: "z", at: -hx, from: -hz, to: hz, y0: 0, y1: st.y, thick: 0.2 }),
    ...wallWithGaps({ axis: "z", at: hx, from: -hz, to: hz, y0: 0, y1: st.y, thick: 0.2 }),
  ];
  for (const w of walls) {
    const c = P((w.x0 + w.x1) / 2, (w.z0 + w.z1) / 2);
    const sx = (w.x1 - w.x0) * (w.x1 - w.x0 > 1 ? k : 1);
    const sz = (w.z1 - w.z0) * (w.z1 - w.z0 > 1 ? k : 1);
    b.block("cabana", { x0: c.x - sx / 2, x1: c.x + sx / 2, z0: c.z - sz / 2, z1: c.z + sz / 2, y0: hutY + w.y0, y1: hutY + w.y1 });
  }
  b.floor("bioma:estacion", hutY + 0.02, R({ x0: -hx + 0.1, x1: hx - 0.1, z0: -hz + 0.1, z1: hz - 0.1 }));
  b.block("cabana-techo", { ...R({ x0: -hx - 0.4, x1: hx + 0.4, z0: -hz - 0.4, z1: hz + 0.4 }), y0: hutY + st.y, y1: hutY + st.y + 0.25 }, false);
  const board = P(0, hz - 0.4);
  b.block("tablon", { x0: board.x - 1.2, x1: board.x + 1.2, z0: board.z - 0.08, z1: board.z + 0.08, y0: hutY + 0.9, y1: hutY + 2.2 }, false);
  // The helipad, east of the hut on the same flat.
  const hd = helideckM / 2;
  const pad = W(-118, -470);
  b.floor("bioma:helipuerto", hutY + 0.05, { x0: pad.x - hd, x1: pad.x + hd, z0: pad.z - hd, z1: pad.z + hd });
  b.props.push({ kind: "helideck", x: pad.x, y: hutY + 0.05, z: pad.z, size: { x: hd * 2, y: 0.1, z: hd * 2 } });

  // The way: helipad → hut → the trails, a point at each bend; each zone on its trail.
  const padMid = b.point("bioma:helipuerto:centro", pad.x, hutY + 0.05, pad.z);
  const padEdge = b.point("bioma:helipuerto:borde", pad.x - hd + 1.5, hutY + 0.05, pad.z);
  const outside = P(0, -hz - 3);
  const doorOut = b.point("bioma:estacion:puerta", outside.x, hutY, outside.z);
  const inside = P(0, hz - 2);
  const census = b.point("bioma:estacion:censo", inside.x, hutY + 0.02, inside.z);
  const doorIn = P(0, -hz + 0.8);
  const doorInP = b.point("bioma:estacion:dentro", doorIn.x, hutY + 0.02, doorIn.z);
  b.link(padMid, padEdge, doorOut, doorInP, census);
  const ids = new Map<string, string>();
  const at = (p: { x: number; z: number }, name: string) => {
    const key = `${p.x},${p.z}`;
    let id = ids.get(key);
    if (!id) {
      const w = W(p.x, p.z);
      id = b.point(`bioma:${name}`, w.x, H(p.x, p.z), w.z);
      ids.set(key, id);
    }
    return id;
  };
  TRAILS.forEach((t, ti) => {
    const pts = t.map((p, i) => at(p, `sendero-${ti}-${i}`));
    for (let i = 1; i < pts.length; i++) b.link(pts[i - 1]!, pts[i]!);
  });
  b.link(doorOut, at(TRAILS[0]![0]!, "sendero-0-0"));
  for (const z of BIOME_ZONES) {
    const p = z.id === "estacion" ? census : at(z.point, z.id);
    // The scree lies on the meadow's trail to the cliffs.
    if (z.id === "pedrera") b.link(at(TRAILS[3]![0]!, ""), p, at(TRAILS[3]![1]!, ""));
    const w = W(z.point.x, z.point.z);
    const y = H(z.point.x, z.point.z);
    const { belt, altitude } = beltAt(z.point.x, z.point.z, M);
    b.area({ id: `bioma:${z.id}`, island: "bioma", label: z.label, desc: `${z.desc} (${Math.round(altitude / 10) * 10} m reales: ${belt.label.toLowerCase()})`, reality: z.reality, centre: { x: w.x, y: y + 4, z: w.z }, half: { x: z.r, y: 40, z: z.r }, point: p, belt: { id: belt.id, label: belt.label } });
  }
  // The climbing ledges up the farallón (the way up runs north, up the cliff): each a climb (X) above the one below
  // and reaching back over it, so from the back of one she reaches the front of the next.
  const f = LEDGES.foot;
  let y = H(f.x, f.z);
  let s = 0;
  let prev: number | undefined;
  for (let i = 0; i < LEDGES.count; i++) {
    y += LEDGES.rise;
    // Up the cliff until the rock is just below the ledge's height: the ledge juts from the wall there.
    while (H(f.x, f.z + s) < y - 0.6 && s < 80) s += 0.25;
    const z0 = Math.min(s - 1.2, (prev ?? s) + 0.3);
    const r = { x0: C.x + f.x - LEDGES.width / 2, x1: C.x + f.x + LEDGES.width / 2, z0: C.z + f.z + z0, z1: C.z + f.z + s + 0.4 };
    b.floor("bioma:farallon", y, r, `bioma:repisa-${i + 1}`);
    b.block("repisa", { ...r, y0: y - 0.8, y1: y }, false);
    prev = s;
  }
  const rect = { x0: C.x - M.half.x * 1.15, x1: C.x + M.half.x * 1.15, z0: C.z - M.half.z * 1.15, z1: C.z + M.half.z * 1.15 };
  b.area({ id: "bioma:isla", island: "bioma", label: "Isla de las alturas", desc: "Una isla volcánica de Galápagos, de la costa de lava a la pampa: manglar, zona árida de Opuntias y palo santo, bosque de Scalesia, Miconia y pampa, cantiles y una garganta; una cadena alimenticia viva de algas y plantas, insectos y peces, tortugas gigantes, iguanas, pinzones, lagartijas, aves marinas y el gavilán de Galápagos", reality: "licencia", centre: { x: C.x, y: 200, z: C.z }, half: { x: (rect.x1 - rect.x0) / 2, y: 300, z: (rect.z1 - rect.z0) / 2 }, point: doorOut });
  const kiosk = { x: pad.x - hd - 2.5, z: pad.z - 4 };
  b.machine({ id: "nav-bioma", kind: "navegacion", island: "bioma", area: "bioma:helipuerto", label: "Máquina de navegación", what: "El mapa de las islas: helicóptero a la isla de entrenamiento", x: kiosk.x, y: hutY, z: kiosk.z }, padEdge);
  b.block("kiosco", { x0: kiosk.x - 1.7 - 0.5, x1: kiosk.x - 1.7 + 0.5, z0: kiosk.z - 0.5, z1: kiosk.z + 0.5, y0: hutY, y1: hutY + 1.3 });
  b.props.push({ kind: "nav-machine", x: kiosk.x - 1.7, y: hutY, z: kiosk.z, rot: Math.PI / 2 });
  const padAt: IslandPad = { island: "bioma", at: { x: pad.x, y: hutY + 0.05, z: pad.z }, crafts: ["helicoptero"] };
  return {
    id: "bioma", name: "Isla de las alturas",
    desc: "El bioma del aire y las alturas: una isla volcánica de Galápagos de la costa a la pampa, con tortugas gigantes en los pastos, iguanas marinas en la lava, iguanas terrestres entre las Opuntias, piqueros y fragatas en la costa y el gavilán de Galápagos en los cantiles. El censo, en la estación de investigación",
    reality: "licencia", source: MOUNTAIN.source,
    rect, deckY: hutY, pad: padAt, arrival: "bioma:helipuerto:centro", nav: "m:nav-bioma",
    ground,
  };
}

/** Is local (x, z) on the island (above the sea)? */
export function inside(x: number, z: number): boolean {
  return landRadius(MOUNTAIN.value, x, z) < 0.99;
}
