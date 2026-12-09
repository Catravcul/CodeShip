import type { Body, Floor, Rect, Solid, Water } from "../domain/walk";
import type { WayPoint } from "../domain/route";
import type { AreaDef, MachineDef, Prop, RoomDef } from "./layout";
import type { CarpetStation, CarpetTower } from "@modules/sanctuary-one/data/alfombras";
import { Grid, obstaclesOf, touches, STATION_PAD, OUT_HIGH_M } from "@modules/sanctuary-one/data/alfombras";
import { buildTowers, type Instance, type TowersLayout } from "@modules/sanctuary-one/data/layout";
import { BASE, TOWERS, WATER_Y, type TowerSpec } from "@modules/sanctuary-one/data/site";
import { TRUNK_HALF } from "@modules/sanctuary-one/data/paso";
import { TREE } from "./facts";
import { heightAt } from "../domain/mountain";
import { floorWay } from "../domain/floor-way";
import { APRON_M, BIOME_ISLAND, CORE_DEF, GATE_H_M, GATE_HALF_M, INNER_HALF, MOUNTAIN, PORTAL, gates } from "./bioma-island";
import { fact } from "./sources";
import { PUPA_POINT, buildPupa, type PupaPlan } from "./pupa-abeja";
import { buildEscuela } from "./maestros";
import { CAMPUS_IN_S1 } from "./campus";
import { CRIADERO } from "./criadero";
import { CENSUS_BOARD } from "./campus-fixtures";
import { wallPlacer } from "./pisos-pared";
import { colossalTree, type ColossalTree } from "./arboles-colosales";

/**
 * INSIDE THE MOUNTAIN (docs/design/montana-hueca.md; Berón 2026-11-25, rebuilt 2026-11-28): a scene of its own, entered
 * through the steel gates of the mountain's south face (Berón: «el interior de la montaña podría ser un cambio de
 * escena… en lugar de cuevas se colocarían compuertas»). It is a HALL excavated in the rock, wider than the pyramid and
 * dug 40 m under the sea (Berón: «el interior baja más del nivel del mar, como si se hubiera excavado dentro de la
 * montaña, para poder obtener la altura necesaria para los edificios de sanctuary1»), its floor a lake as deep as
 * sanctuary 1's sea. In it stand SANCTUARY 1'S BUILDINGS, AS THEY ARE (Berón: «tomar los de sanctuary1 y migrarlos tal
 * cual dentro de la montaña»: the same code and data, `buildTowers`), each at its own place round the hall's middle,
 * where the bee's pupa stands; and two more tree-buildings by the same rules carry the floors that only sanctuary 3
 * has: the astronauts' training rooms (Berón: «agregar los pisos especiales de sanctuary3… los de entrenamiento para
 * ser astronauta») and the giant insects' breeding room. The campus's services are done on sanctuary 1's floors that
 * do them (data/campus.ts CAMPUS_IN_S1). The carpets: a floor's fly inside its building; the gates', the feet's and the
 * crowns' go straight to any station (Berón: «las alfombras de las entradas… llevan a cualquier
 * edificio directamente»). Everything here is ficción (the hall, the trees) holding real rooms.
 */

/** The hall inside the mountain, in a part of the plan of its own (no island is near: it is another scene). */
export const NAVE = {
  x: 9000,
  z: 9000,
  /** Half its floor: room for sanctuary 1's ring of buildings (≈ 400 m from the middle) and their floors, m. */
  half: INNER_HALF,
  /**
   * THE RHOMBUS' WAIST (D17, Berón 2026-12-09: «reemplaza la pirámide por un rombo, la pirámide tiene una sola punta
   * vertical, ¿no? Ahora pasará a tener también una igual hacia abajo»): the lake's surface, where the upper half (walls
   * and pyramid up to the apex) is mirrored into the lower half (walls and pyramid down to the nadir), m.
   */
  waistY: 0,
  /**
   * The walls' top and the roof's apex: a pyramid ending in a point (Berón 2026-11-28: «se supone que es una pirámide
   * pero no veo que su cima sea una punta»), its faces as steep as the mountain's pyramid outside (CORE_DEF: 335 m over
   * 260 m, ~52°, the Great Pyramid's slope), m.
   */
  wallTopY: 200,
  apexY: 200 + Math.round((INNER_HALF * CORE_DEF.height) / CORE_DEF.half),
  /** The lower half, the upper one mirrored in the waist: its walls' foot and its point (Sagittarius A*'s, data/rombo.ts), m. */
  wallFootY: -200,
  nadirY: -(200 + Math.round((INNER_HALF * CORE_DEF.height) / CORE_DEF.half)),
  /**
   * Its lowest point: the nadir (before D17, a rock floor 40 m under the sea: «el interior baja más del nivel del mar,
   * como si se hubiera excavado»; the colossal trees stood on that old bed, −40 m, until T37), m.
   */
  bottomY: -(200 + Math.round((INNER_HALF * CORE_DEF.height) / CORE_DEF.half)),
  /** The carpets' sky way, over every building and the pupa, under the roof (montana.test.ts checks both), m. */
  skyY: 170,
  /** How far from its middle the hall's scene reaches (aerial-sanctuary.ts `inHall`: 60 m past the walls): the gates'
   * tunnels are in it, m. */
  sceneHalf: INNER_HALF + 60,
} as const;

/**
 * THE GATES' TUNNELS (Berón 2026-12-07: «las puertas al interior están en el aire, imagino que se las debería crear como
 * túnel que atraviesa la montaña»): behind each gate, a straight tunnel through the mountain to its dock in the hall,
 * as wide and high as the gate (E14), with concrete walls and roof, lamps along its roof and a frame every `ribEvery` m.
 * It is in the hall's scene (the hall is another scene: the loading screen comes at the gate): from the leaf, at its
 * south end, she walks north out through the hall's south wall onto the dock. Ficción (nuestro), like the hall.
 */
/** How far the tunnels' floor goes past the hall's wall, over the lake (its sill), m (ours). */
export const LIP_M = 1.2;
export const GATE_TUNNEL = fact({ length: 48, wall: 2, roof: 1.5, clear: 0.5, lampEvery: 8, ribEvery: 8 }, "ficcion", "nuestro (Berón 2026-12-07): túnel de cajón de hormigón como los de carretera, del ancho y alto de la compuerta");

/** The hall's middle on the plan, its floor and the lake's surface (sanctuary 1's sea level). */
export const HOLLOW = {
  x: NAVE.x,
  z: NAVE.z,
  floorY: NAVE.bottomY,
  lakeTop: WATER_Y,
} as const;
/** The roof's height over world (x, z). */
export const ceilingAt = (x: number, z: number): number => {
  const d = Math.max(Math.abs(x - HOLLOW.x), Math.abs(z - HOLLOW.z));
  return NAVE.wallTopY + (NAVE.apexY - NAVE.wallTopY) * Math.max(0, 1 - d / NAVE.half);
};
/** The lower half's surface under world (x, z): the roof mirrored in the waist (D17), down to the nadir at the middle. */
export const floorAt = (x: number, z: number): number => 2 * NAVE.waistY - ceilingAt(x, z);

/** How deep each layer of the lake's water is under the lower walls (ours: the faces step in ~15 m a layer). */
export const LAKE_LAYER_M = 20;
/**
 * THE LAKE, the whole lower half (D23, Berón 2026-12-09: «agua transparente, es importante porque una regla de los
 * sanctuarys es que sean autosustentables»): its surface where it was (sanctuary 1's sea level); under it, the water
 * fills the rhombus' lower half: one box between the lower walls down to their foot, then layers `LAKE_LAYER_M` deep,
 * each as wide as the faces at its bottom (so no water is outside them: one swimming down meets the stepped faces), to
 * near the nadir. Each is `lago-montana…`: clear, drawn once as the lake (aerial-sanctuary.ts), flown over by the carpets.
 */
export function lakeWaters(): Water[] {
  const ih = NAVE.half - 0.5;
  const out: Water[] = [{ id: "lago-montana", x0: HOLLOW.x - ih, x1: HOLLOW.x + ih, z0: HOLLOW.z - ih, z1: HOLLOW.z + ih, yBottom: NAVE.wallFootY, yTop: HOLLOW.lakeTop, area: "entrenamiento:lago" }];
  for (let top = NAVE.wallFootY, i = 1; top > NAVE.nadirY + 1; top -= LAKE_LAYER_M, i++) {
    const bottom = Math.max(NAVE.nadirY, top - LAKE_LAYER_M);
    const h = (NAVE.half * (bottom - NAVE.nadirY)) / (NAVE.wallFootY - NAVE.nadirY) - 0.5;
    if (h < 2) break;
    out.push({ id: `lago-montana:${i}`, x0: HOLLOW.x - h, x1: HOLLOW.x + h, z0: HOLLOW.z - h, z1: HOLLOW.z + h, yBottom: bottom, yTop: top, area: "entrenamiento:lago" });
  }
  return out;
}
/** Is this water the hall's lake (any of its layers)? */
export const isHallLake = (id: string): boolean => id === "lago-montana" || id.startsWith("lago-montana:");

/**
 * THE BAND ALONG THE WALLS: the lake's water at the foot of the walls, under the floors born from them. It was a quay of
 * rock (retired 2026-11-28, Berón: «he visto que quedó en anillos de tierra en el borde la pirámide, quitarlo»), and the
 * gates' docks stood on it (retired with D14, 2026-12-09: «se deben quitar los puentes»). No fauna and no plants (Berón
 * 2026-11-28: «he visto que haz puesto fauna en el anillo del borde de la piramide y es incorrecto»).
 */
export const SHORE = { inner: 600, y: 0 } as const;
/** Is world (x, z) in the band along the hall's walls? */
export const onShore = (x: number, z: number): boolean => {
  const d = Math.max(Math.abs(x - HOLLOW.x), Math.abs(z - HOLLOW.z));
  return d >= SHORE.inner && d < NAVE.half - 1;
};
/*
 * THE ISLAND AT THE MIDDLE was retired with D18 (Berón 2026-12-09: «quita la isla de modo que es más fácil ver las
 * paredes y punta de abajo»): its grass, its plants and its carpet station. What only lived on it and was needed (the
 * bee's perch and the maestros' school) is a wooden deck floating at the middle (CENTRE_DECK); the rest is in
 * docs/relevo.md (T35).
 */
/** The deck at the middle: the bee's perch, the boards round it and the maestros' school, floating on the lake (T35). */
export const CENTRE_DECK = { area: "entrenamiento:centro", label: "Tarima del centro" } as const;

/** The middle of the hall kept free of the buildings and their stations, from the lake to the roof (the pupa's), m. */
export const CENTRE_FREE_M = 45;
/** The inside of the hall, for whoever furnishes it (the pupa, the maestros, the larvae). */
export const HOLLOW_INSIDE = {
  x: HOLLOW.x,
  z: HOLLOW.z,
  floorY: HOLLOW.floorY,
  lakeTop: HOLLOW.lakeTop,
  half: NAVE.half,
  apexY: NAVE.apexY,
  ceilingAt,
  floorAt,
  centreFree: CENTRE_FREE_M,
} as const;
/** Is world (x, y, z) inside the hall (over its floor, under its roof)? */
export const inHollow = (x: number, y: number, z: number): boolean =>
  Math.max(Math.abs(x - HOLLOW.x), Math.abs(z - HOLLOW.z)) < NAVE.half && y >= floorAt(x, z) - 1 && y < ceilingAt(x, z);
/** Off an island's edge she does not jump more than the highest Olympic diving platform (World Aquatics), m. */
export const ISLAND_DROP_M = 10;
/**
 * How far she lets herself fall off an edge (application/free-walk.ts `maxDrop`; edificios-y-pisos.md E13): inside the
 * hall, all the way down to the floor under her or the lake (as off sanctuary 1's floors); elsewhere, 10 m.
 */
export const dropLimit = (from: Body, _to: Body): number => (inHollow(from.x, from.y, from.z) ? Infinity : ISLAND_DROP_M);

/** A tree-building's base on the lake (sanctuary 1's BASE: 10 m of deck round the trunk), with its carpet station. */
export const GIANT = {
  deckHalf: TRUNK_HALF + TREE.wall.value + BASE.walk,
  deckY: 0,
  /** Air kept under the roof over anything that stands, m. */
  headroom: 6,
} as const;

/**
 * The two colossal trees only sanctuary 3 has (sanctuary 1's rules: their trunk, branches and orchard tips, up to the
 * roof as columns): the buildings of the astronauts' training. Their rooms are on the special floor of the north wall
 * (SPECIAL_FLOOR), and the breeding room on the island.
 */
export interface TrainingTowerDef {
  readonly id: string;
  readonly building: string;
  readonly desc: string;
    readonly quarter: number;
}
export const TRAINING_TOWERS: readonly TrainingTowerDef[] = [
  { id: "astronautas", building: "Entrenamiento de astronautas", desc: "El árbol del entrenamiento de astronautas: sus salas, en el piso especial del muro norte", quarter: 0 },
  { id: "astronautas-salas", building: "Simuladores y control", desc: "El árbol de los simuladores y el control: sus salas, en el piso especial del muro norte", quarter: 1 },
];
/**
 * THE SPECIAL FLOOR OF THE TRAINING (Berón 2026-11-28: «la idea era que los pisos especiales se creasen como pisos
 * especiales de modo que pueden tener su plataforma especial en lugar del mix que estoy viendo además quedaba centrado
 * con mucho margen dejando el piso bastante vacío… lo ideal es agregar maquinaria o juntar mas pisos para llenar el
 * piso, con esto lo que se busca es reducir la necesidad de los humanos de tener que moverse entre pisos»). One floor
 * born from the north wall, west of the residence, whose platform is its own (steel grating on brackets, not a tree's
 * wooden floor) and is made of its rooms: the real training rooms side by side in columns (each column its rows of
 * rooms, the first against the wall), with walkways between them (`SPECIAL.gap`), along the wall (`back`) and in front
 * (`front`, where its carpet station is). So the training is done on one floor: no more than a walk between rooms.
 */
export interface SpecialFloorDef {
  readonly id: string;
  readonly tower: string;
  readonly label: string;
  readonly desc: string;
  /** Its height over the lake (the NBL's pool, 12 m deep, stays over the quay), m. */
  readonly y: number;
  /** Its columns, west to east: each its rows of rooms (first against the wall), each row its rooms side by side. */
  readonly cols: readonly (readonly (readonly string[])[])[];
}
export const SPECIAL_FLOOR: SpecialFloorDef = {
  id: "astronautas:piso-especial",
  tower: "astronautas",
  label: "Centro de entrenamiento",
  desc: "El piso especial del entrenamiento de astronautas, nacido del muro norte: todas sus salas reales en una plataforma de acero, sin margen vacío",
  y: 14,
  cols: [
    [["nbl"], ["simulador-dragon", "simulador-lm", "robotica"]],
    [["centrifuga"], ["medico"]],
    [["svmf"], ["supervivencia"]],
    [["control"], ["gimnasio"], ["trajes"]],
  ],
};
/** The walkways of the special floor: between rooms, along the wall, at its ends and in front (its station's), m (ours). */
export const SPECIAL = { gap: 3, back: 4, end: 3, front: 6 } as const;
/**
 * How far from the hall's middle the trees' crowns may reach (m, on the plan's square): short of the floors born from
 * the walls (their deepest, with its ring and landings, is under 80 m) by a margin (ours).
 */
export const CROWN_REACH = { wallsM: NAVE.half - 95, neighbourGapM: 12, maxM: 200 } as const;
/**
 * WHERE THE CEDARS STAND (T37, D19: «sin isla los árboles colosales pueden acercarse más al centro… la idea imagino que
 * sería que estén en la mitad del radio de la base»): each tree of a building at half the base's radius from the middle
 * (`TREE_RADIUS_M`), at its azimuth (degrees from east towards north, +z), round the middle in the order they stood
 * before, with a gap to the south: the lines from the three gates to the comb at the middle stay clear of every trunk
 * (T35: from the south-east gate, Ciencias' trunk stood in the way). Before (until 2026-12-09), at sanctuary 1's
 * distances, 370–445 m.
 */
export const TREE_RADIUS_M = NAVE.half / 2;
export const TREE_SPOTS: Readonly<Record<string, number>> = { campos: -13, entrenamiento: 39, servicios: 90, astronautas: 141, "astronautas-salas": 193, produccion: 244, ciencias: 296 };
/** Where a tree of a building stands in the hall (world x, z). */
export function treeSpot(id: string): { x: number; z: number } {
  const az = TREE_SPOTS[id];
  if (az === undefined) throw new Error(`árbol colosal sin sitio: ${id}`);
  const a = (az * Math.PI) / 180;
  return { x: NAVE.x + TREE_RADIUS_M * Math.cos(a), z: NAVE.z + TREE_RADIUS_M * Math.sin(a) };
}
let hallTrees: readonly ColossalTree[] | undefined;
/**
 * THE COLOSSAL TREES: cedars of Lebanon (T37, D19, D24: data/arboles-colosales.ts; before, wisterias): one for each of
 * sanctuary 1's and the training's buildings (`TREE_SPOTS`), its leaders up to 8 m under the roof, its crown kept off the
 * walls' floors and off its neighbours', its roots down into the clear lower half. The same every time (computed once).
 */
export function colossalTrees(): readonly ColossalTree[] {
  if (hallTrees) return hallTrees;
  const specs = naveTowers();
  hallTrees = specs.map((t) => {
    const room = (az: number) => {
      const c = Math.cos(az);
      const s = Math.sin(az);
      const ex = c > 1e-6 ? (CROWN_REACH.wallsM - (t.x - HOLLOW.x)) / c : c < -1e-6 ? (-CROWN_REACH.wallsM - (t.x - HOLLOW.x)) / c : Infinity;
      const ez = s > 1e-6 ? (CROWN_REACH.wallsM - (t.z - HOLLOW.z)) / s : s < -1e-6 ? (-CROWN_REACH.wallsM - (t.z - HOLLOW.z)) / s : Infinity;
      let m = Math.min(CROWN_REACH.maxM, ex, ez);
      for (const o of specs) {
        if (o === t) continue;
        const d = Math.hypot(o.x - t.x, o.z - t.z);
        const off = Math.abs(Math.atan2(Math.sin(Math.atan2(o.z - t.z, o.x - t.x) - az), Math.cos(Math.atan2(o.z - t.z, o.x - t.x) - az)));
        if (off < 1.1) m = Math.min(m, d / 2 - CROWN_REACH.neighbourGapM);
      }
      return m;
    };
    return colossalTree({ id: t.id, x: t.x, z: t.z }, { roof: ceilingAt, floor: floorAt, room, toward: Math.atan2(HOLLOW.z - t.z, HOLLOW.x - t.x), sky: NAVE.skyY });
  });
  return hallTrees;
}
export interface RoomSize {
  readonly hx: number;
  readonly hz: number;
  readonly h: number;
  readonly pool: number;
}

/** A tree-building of the hall as the rest needs it (the fauna's keep-outs, the larvae's lake). */
export interface PlacedTree {
  readonly def: { readonly id: string; readonly label: string };
  readonly x: number;
  readonly z: number;
  /** Its roof (or crown) height; a column, where it meets the hall's roof. */
  readonly top: number;
}

/** What a carpet flies over without keeping clear of it: the sea and the lake (it skims them, 2 m up). */
export const flownOver = (w: Water): boolean => w.id !== "mar" && !isHallLake(w.id);
/** The world as the carpets inside the mountain plan their flights (sanctuary 1's carpetRoute). */
export function flightWorld(L: { readonly world: { readonly floors: readonly Floor[]; readonly waters: readonly Water[]; readonly solids: readonly Solid[] }; readonly hollow: HollowPlan }) {
  return { floors: L.world.floors, waters: L.world.waters.filter(flownOver), solids: L.world.solids, towers: L.hollow.towers };
}

/**
 * What a flight touches, if anything (every 1,5 m, off its two pads: the take-off and the landing are over their own
 * floor), or the roof within 2 m: a description, or undefined when it is clear.
 */
export function flightTouches(g: Grid, pts: readonly { x: number; y: number; z: number }[], s: { x: number; y: number; z: number }, t: { x: number; y: number; z: number }): string | undefined {
  const near = (x: number, y: number, z: number, p: { x: number; y: number; z: number }) => Math.hypot(x - p.x, z - p.z) < 9 && y < p.y + 6;
  for (let i = 1; i < pts.length; i++) {
    const p = pts[i - 1]!;
    const q = pts[i]!;
    const n = Math.max(1, Math.ceil(Math.hypot(q.x - p.x, q.y - p.y, q.z - p.z) / 1.5));
    for (let j = 0; j <= n; j++) {
      const x = p.x + ((q.x - p.x) * j) / n;
      const y = p.y + ((q.y - p.y) * j) / n;
      const z = p.z + ((q.z - p.z) * j) / n;
      if (near(x, y, z, s) || near(x, y, z, t)) continue;
      const hit = touches(g, x, y, z);
      if (hit || y > ceilingAt(x, z) - 2) return `(${x.toFixed(0)}, ${y.toFixed(0)}, ${z.toFixed(0)}): ${hit?.area ?? "techo"}`;
    }
  }
  return undefined;
}

/** The plan of a layout's hall. */
export const hollowPlan = (L: { readonly hollow: HollowPlan }): HollowPlan => L.hollow;

/** What the mountain's builder offers (data/layout.ts Builder). */
export interface HollowBuilder {
  floor(area: string, y: number, r: Rect, id?: string): void;
  water(w: Water): void;
  solid(s: Solid): void;
  block(look: string, s: Solid, solid?: boolean): void;
  point(id: string, x: number, y: number, z: number, lift?: WayPoint["lift"], carpet?: string): string;
  link(...ids: string[]): void;
  area(a: AreaDef): void;
  machine(m: Omit<MachineDef, "point">, link: string): string;
  walkCheck(c: { id: string; pts: readonly { x: number; y: number; z: number }[] }): void;
  readonly props: Prop[];
  readonly points: readonly WayPoint[];
  readonly floors: readonly Floor[];
  readonly waters: readonly Water[];
  readonly solids: readonly Solid[];
  readonly areas: readonly AreaDef[];
}

/** A carpet station of the hall and the way point of its pad. */
export interface HollowStation extends CarpetStation {
  readonly point: string;
}

/** A gate of the mountain: its two sides (outside on the face, inside on its dock in the hall) and their way points. */
export interface MountainGate {
  readonly id: string;
  readonly label: string;
  readonly out: { readonly x: number; readonly y: number; readonly z: number; readonly point: string };
  readonly in: { readonly x: number; readonly y: number; readonly z: number; readonly point: string };
}

export interface HollowPlan {
  readonly trees: readonly PlacedTree[];
  readonly stations: readonly HollowStation[];
  readonly towers: readonly CarpetTower[];
  /** The carpets' way over everything inside (under the roof). */
  readonly sky: number;
  /** Where the helipad of the campus is (outside, on the apron of the south gate). */
  readonly heli: { readonly x: number; readonly y: number; readonly z: number; readonly half: number };
  /** The bee's pupa at the middle (data/pupa-abeja.ts). */
  readonly pupa: PupaPlan;
  readonly gates: readonly MountainGate[];
  /** Sanctuary 1's buildings as built here (drawn by sanctuary 1's own scene code, adapters/three/s1-models.ts). */
  readonly s1: TowersLayout;
  /** The floors sanctuary 1's scene draws (the rest of the hall's floors are sanctuary 3's to draw). */
  readonly s1Floors: ReadonlySet<string>;
}

const around = (x: number, z: number, hx: number, hz = hx): Rect => ({ x0: x - hx, x1: x + hx, z0: z - hz, z1: z + hz });
/** A rectangle less a hole: up to four pieces round it. */
function subtract(r: Rect, h: Rect): Rect[] {
  if (h.x0 >= r.x1 || h.x1 <= r.x0 || h.z0 >= r.z1 || h.z1 <= r.z0) return [r];
  const out: Rect[] = [];
  if (h.z0 > r.z0) out.push({ ...r, z1: h.z0 });
  if (h.z1 < r.z1) out.push({ ...r, z0: h.z1 });
  const z0 = Math.max(r.z0, h.z0);
  const z1 = Math.min(r.z1, h.z1);
  if (h.x0 > r.x0) out.push({ x0: r.x0, x1: h.x0, z0, z1 });
  if (h.x1 < r.x1) out.push({ x0: h.x1, x1: r.x1, z0, z1 });
  return out;
}
const subtractAll = (r: Rect, holes: readonly Rect[]): Rect[] => holes.reduce<Rect[]>((acc, h) => acc.flatMap((q) => subtract(q, h)), [r]);
const overlaps = (a: Rect, b: Rect, m = 0) => a.x0 - m < b.x1 && a.x1 + m > b.x0 && a.z0 - m < b.z1 && a.z1 + m > b.z0;

/**
 * A station's lane: out along its way from `from` m off its pad, the first column of clear air from just over the lake
 * up to `top`, so a flight to any station climbs or drops in it.
 */
function laneOut(g: Grid, s: { x: number; y: number; z: number; out: { x: number; z: number } }, from: number, top: number, minLo: number): { x: number; z: number; lo: number; hi: number } {
  const o = s.out;
  const n = Math.hypot(o.x, o.z) || 1;
  for (let d = from; d < from + 160; d += 1.5) {
    const x = s.x + (o.x / n) * d;
    const z = s.z + (o.z / n) * d;
    const l = lane(g, x, z, s.y);
    if (l.lo <= Math.max(s.y + OUT_HIGH_M, HOLLOW.lakeTop + 3) && l.hi >= top - 0.5) return { ...l, lo: Math.max(l.lo, minLo) };
  }
  const l = lane(g, s.x + (o.x / n) * from, s.z + (o.z / n) * from, s.y);
  return { ...l, lo: Math.max(l.lo, minLo) };
}
/** The column of clear air at (x, z): how far down and up from a pad at y it is clear (under the roof). */
function lane(g: Grid, x: number, z: number, y: number): { x: number; z: number; lo: number; hi: number } {
  const top = ceilingAt(x, z) - 4;
  let lo = y + OUT_HIGH_M;
  while (touches(g, x, lo, z) && lo < top) lo += 1;
  while (lo - 1 >= HOLLOW.lakeTop + 3 && !touches(g, x, lo - 1, z)) lo -= 1;
  let hi = y + OUT_HIGH_M;
  while (hi + 1 <= top && !touches(g, x, hi + 1, z)) hi += 1;
  return { x, z, lo, hi };
}

/** The special floor laid out on the north wall (hall-relative world plan): its platform's square and its rooms. */
export function specialFloorPlan(def: SpecialFloorDef, size: (id: string) => RoomSize): { rect: Rect; rooms: { id: string; x: number; z: number; rect: Rect }[]; roomArea: number } {
  const S = SPECIAL;
  const face = NAVE.half;
  const rooms: { id: string; x: number; z: number; rect: Rect }[] = [];
  let x = -NAVE.half + S.end;
  let depth = 0;
  for (const col of def.cols) {
    const rows = col.map((ids) => ids.map(size));
    const rowW = rows.map((r) => r.reduce((a, q) => a + 2 * q.hx, 0) + S.gap * (r.length - 1));
    const colW = Math.max(...rowW);
    let z = face - S.back;
    col.forEach((ids, i) => {
      const r = rows[i]!;
      const d = Math.max(...r.map((q) => 2 * q.hz));
      let rx = x + (colW - rowW[i]!) / 2;
      ids.forEach((id, j) => {
        const q = r[j]!;
        const c = { x: rx + q.hx, z: z - d / 2 };
        rooms.push({ id, ...c, rect: around(c.x, c.z, q.hx, q.hz) });
        rx += 2 * q.hx + S.gap;
      });
      z -= d + S.gap;
    });
    depth = Math.max(depth, face - S.back - (z + S.gap));
    x += colW + S.gap;
  }
  const rect = { x0: -NAVE.half, x1: x - S.gap + S.end, z0: face - S.back - depth - S.front, z1: face };
  const roomArea = rooms.reduce((a, r) => a + (r.rect.x1 - r.rect.x0) * (r.rect.z1 - r.rect.z0), 0);
  return { rect, rooms, roomArea };
}

/** Where a gate (local x on the mountain's face) opens in the hall's south wall: its place along the wall as on the face. */
export const gateAlongWall = (gx: number): number => HOLLOW.x + ((gx - CORE_DEF.x) / CORE_DEF.half) * (NAVE.half * 0.46);

/** The tree-buildings of the hall: sanctuary 1's as they are (at their places round the middle) and the training ones. */
export function naveTowers(): TowerSpec[] {
  const template = TOWERS[0]!;
  return [
    ...TOWERS.map((t) => ({ ...t, ...treeSpot(t.id) })),
    ...TRAINING_TOWERS.map((t): TowerSpec => ({
      id: t.id,
      building: t.building,
      ...treeSpot(t.id),
      size: { x: 40, z: 40 },
      quarter: t.quarter,
      firstY: template.firstY,
      tipGap: template.tipGap,
      floors: [],
      tip: template.tip,
      source: "nuestro (Berón 2026-11-28): un árbol colosal del santuario 1 con sus reglas (tronco, ramas y puntas), columna hasta el techo; sus salas, en el piso especial del muro norte",
    })),
  ];
}

/**
 * Builds the inside of the mountain: the hall and its lake, the gates (outside on the face, inside on their docks),
 * sanctuary 1's buildings and the training ones with their rooms (each room through `buildRoom`, which builds it and
 * carries it to its place), the campus's services on sanctuary 1's floors, the pupa and the stations (no Starship: Berón 2026-11-28, «retira la
 * nodriza»).
 */
export function buildHollow(b: HollowBuilder, k: number, size: (id: string) => RoomSize, room: (id: string) => RoomDef, buildRoom: (id: string, at: { x: number; y: number; z: number }) => void, heliHalf: number): HollowPlan {
  const H = HOLLOW;
  const N = NAVE;
  const C = BIOME_ISLAND.centre.value;
  const pt = (id: string) => b.points.find((p) => p.id === id)!;
  const setPoint = (id: string, extra: Partial<WayPoint>) => {
    const i = b.points.findIndex((p) => p.id === id);
    (b.points as WayPoint[])[i] = { ...b.points[i]!, ...extra };
  };
  // ── The hall: its lake over the whole floor, its walls (solid) ──
  const ih = N.half - 0.5;
  // The lake: the rhombus' whole lower half, clear (D17, D23: lakeWaters).
  for (const w of lakeWaters()) b.water(w);
  // The south wall is open where the gates' tunnels come through it (from the lake up to their roof).
  const T = GATE_TUNNEL.value;
  const tunnelTop = GATE_H_M + T.clear;
  const openings = gates().map((g) => gateAlongWall(g.x)).sort((a, c) => a - c);
  let from = -N.half - 4;
  for (const ix of openings) {
    b.solid({ x0: H.x + from, x1: ix - GATE_HALF_M, z0: H.z - N.half - 4, z1: H.z - N.half, y0: H.floorY - 1, y1: N.apexY });
    b.solid({ x0: ix - GATE_HALF_M, x1: ix + GATE_HALF_M, z0: H.z - N.half - 4, z1: H.z - N.half, y0: H.floorY - 1, y1: -0.02 });
    b.solid({ x0: ix - GATE_HALF_M, x1: ix + GATE_HALF_M, z0: H.z - N.half - 4, z1: H.z - N.half, y0: tunnelTop, y1: N.apexY });
    from = ix + GATE_HALF_M - H.x;
  }
  b.solid({ x0: H.x + from, x1: H.x + N.half + 4, z0: H.z - N.half - 4, z1: H.z - N.half, y0: H.floorY - 1, y1: N.apexY });
  for (const [x0, x1, z0, z1] of [[-N.half - 4, N.half + 4, N.half, N.half + 4], [-N.half - 4, -N.half, -N.half, N.half], [N.half, N.half + 4, -N.half, N.half]] as const)
    b.solid({ x0: H.x + x0, x1: H.x + x1, z0: H.z + z0, z1: H.z + z1, y0: H.floorY - 1, y1: N.apexY });

  // ── The tree-buildings: sanctuary 1's as they are, with their floors born from the walls (data/pisos-pared.ts), and
  // the training ones. Every tree is a colossal column up to the roof (Berón 2026-11-28: «los edificios vuelven a
  // reemplazarse por árboles colosales que sirven de columnas»): its trunk to the roof's lowest point over it.
  const specs = naveTowers();
  // Each is a colossal cedar (data/arboles-colosales.ts): a tree, not a building (FloorPlacer.bare).
  const grown = new Map(colossalTrees().map((c) => [c.id, c]));
  const TL = buildTowers(specs, k, undefined, { sky: N.skyY, placer: { ...wallPlacer(H.x, H.z, k), bare: (t) => grown.get(t.id) } });
  // The cría floor becomes the giant insects' breeding floor (data/criadero.ts): the same plan, its pieces swapped.
  const crInst = TL.instances as Instance[];
  crInst.forEach((it, i) => {
    if (it.area !== CRIADERO.area) return;
    const to = CRIADERO.swaps[it.model];
    const name = it.model === "cria-pizarra" ? CENSUS_BOARD : it.name ? CRIADERO.names[it.name] ?? it.name : undefined;
    if (to || name !== it.name) crInst[i] = { ...it, model: to ?? it.model, ...(name ? { name } : {}) };
  });
  const s1Floors = new Set<string>();
  for (const f of TL.world.floors) {
    // The ice at a trunk's foot (sanctuary 1's `<tower>:tronco`) and its black deck (`base:<tower>`) are the base on
    // the lake: its area, the sign says it (PX-49: on the deck the sign said only «Campus de la montaña»).
    const area = f.area.endsWith(":tronco") ? `entrenamiento:${f.area.slice(0, -":tronco".length)}:pie` : f.area.startsWith("base:") ? `entrenamiento:${f.area.slice("base:".length)}:pie` : f.area.startsWith("raiz:") ? `entrenamiento:${f.area.slice("raiz:".length)}:pie` : f.area;
    b.floor(area, f.y, { x0: f.x0, x1: f.x1, z0: f.z0, z1: f.z1 }, f.id);
    s1Floors.add(f.id);
  }
  for (const w of TL.world.waters) b.water(w);
  for (const s of TL.world.solids) b.solid(s);
  const towerLabel = new Map(TL.towers.map((t) => [t.id, t.building]));

  // ── The special floor of the training on the north wall: its platform of steel made of its rooms (SPECIAL_FLOOR) ──
  const SF = SPECIAL_FLOOR;
  const sfPlan = specialFloorPlan(SF, size);
  const sfRect = { x0: H.x + sfPlan.rect.x0, x1: H.x + sfPlan.rect.x1, z0: H.z + sfPlan.rect.z0, z1: H.z + sfPlan.rect.z1 };
  const sfRooms = sfPlan.rooms.map((r) => ({ ...r, x: H.x + r.x, z: H.z + r.z, rect: { x0: H.x + r.rect.x0, x1: H.x + r.rect.x1, z0: H.z + r.rect.z0, z1: H.z + r.rect.z1 } }));
  for (const r of sfRooms) buildRoom(r.id, { x: r.x, y: SF.y, z: r.z });
  for (const q of subtractAll(sfRect, sfRooms.map((r) => r.rect))) {
    b.floor(SF.id, SF.y, q);
    b.block("plataforma-especial", { ...q, y0: SF.y - 0.5, y1: SF.y - 0.02 }, false);
  }
  // Its brackets from the wall under the platform (a steel cantilever every 24 m, ours), drawn only.
  for (let x = sfRect.x0 + 6; x < sfRect.x1 - 2; x += 24) b.block("mensula", { x0: x - 0.4, x1: x + 0.4, z0: sfRect.z0 + 4, z1: sfRect.z1, y0: SF.y - 3.2, y1: SF.y - 0.5 }, false);
  // Its carpet station: an appendix out of its front edge, in front of its first column.
  const sfLand = { x0: sfRooms[0]!.x - STATION_PAD.x / 2 - 0.4, x1: sfRooms[0]!.x + STATION_PAD.x / 2 + 0.4, z0: sfRect.z0 - STATION_PAD.z - 0.6, z1: sfRect.z0 };
  b.floor(SF.id, SF.y, sfLand, `${SF.id}-rellano-alfombras`);
  const sfPad = { x: (sfLand.x0 + sfLand.x1) / 2, z: (sfLand.z0 + sfLand.z1) / 2 };
  const sfBuilding = towerLabel.get(SF.tower) ?? SF.tower;

  // The ways across a floor (domain/floor-way.ts): round the furniture standing on it, never through it.
  let wn = 0;
  const level = (y: number, box: Rect) => ({
    floors: b.floors.filter((f) => Math.abs(f.y - y) < 0.05 && overlaps(f, box, 3)),
    things: b.solids.filter((s) => s.y0 < y + 1.6 && s.y1 > y + 0.3 && overlaps(s, box, 3)),
  });
  /** Joins two points of a floor by the way round its things (the intermediate corners as points). */
  const walkWay = (prefix: string, from: string, to: string, box: Rect): boolean => {
    const a = pt(from);
    const c = pt(to);
    const lv = level(a.y, box);
    const w = floorWay(lv.floors, lv.things, a, c);
    if (!w) return false;
    let prev = from;
    for (const q of w.slice(1, -1)) {
      const id = b.point(`${prefix}:paso-${wn++}`, q.x, a.y, q.z);
      b.link(prev, id);
      prev = id;
    }
    b.link(prev, to);
    return true;
  };
  /** From a point of a floor to the free spot nearest to a thing: the way's points, and the spot's id. */
  const walkNear = (prefix: string, from: string, to: { x: number; z: number }, endId: string, box: Rect): string | undefined => {
    const a = pt(from);
    const lv = level(a.y, box);
    const w = floorWay(lv.floors, lv.things, a, to, { near: 3 });
    if (!w) return undefined;
    let prev = from;
    for (const q of w.slice(1, -1)) {
      const id = b.point(`${prefix}:paso-${wn++}`, q.x, a.y, q.z);
      b.link(prev, id);
      prev = id;
    }
    const e = w.at(-1)!;
    b.point(endId, e.x, a.y, e.z);
    b.link(prev, endId);
    return endId;
  };
  const areaBox = (area: string): Rect | undefined => {
    const fs = b.floors.filter((f) => f.area === area);
    if (!fs.length) return undefined;
    return { x0: Math.min(...fs.map((f) => f.x0)), x1: Math.max(...fs.map((f) => f.x1)), z0: Math.min(...fs.map((f) => f.z0)), z1: Math.max(...fs.map((f) => f.z1)) };
  };

  // Each station's pad is a way point of the graph.
  const stationsDraft: (CarpetStation & { point: string })[] = TL.carpets.map((st) => {
    const point = b.point(`${st.area}:estacion`, st.x, st.y, st.z, undefined, st.id);
    return { ...st, point };
  });
  const stationOf = (area: string) => stationsDraft.find((s) => s.area === area && s.kind !== "pie");

  // The trees' feet: each its root at the water with its carpet station (no base nor ring of deck round the trunk:
  // Berón 2026-12-07, «residuos de los árboles-edificio como una plataforma base»).
  const trees: PlacedTree[] = TL.towers.map((t) => ({ def: { id: t.id, label: t.building }, x: t.x, z: t.z, top: t.column ?? t.cima?.y ?? t.rootHeight }));
  for (const t of TL.towers) {
    const foot = stationsDraft.find((s) => s.tower === t.id && s.kind === "pie");
    const R = t.base;
    b.area({ id: `entrenamiento:${t.id}:pie`, island: "entrenamiento", label: `Raíz de ${t.building}`, desc: `La raíz del árbol colosal de ${t.building} a ras del lago, con su estación de alfombras: vuela a cualquier estación de la montaña`, reality: "ficcion", centre: { x: (R.x0 + R.x1) / 2, y: 1, z: (R.z0 + R.z1) / 2 }, half: { x: (R.x1 - R.x0) / 2, y: 1, z: (R.z1 - R.z0) / 2 }, point: foot?.point ?? b.point(`entrenamiento:${t.id}:pie:raiz`, (R.x0 + R.x1) / 2, 0, (R.z0 + R.z1) / 2), floorY: 0, tower: { id: t.id, label: t.building } });
  }

  // Sanctuary 1's floors, rings and crowns in Áreas (each by its own station).
  for (const a of TL.areas) {
    if (!a.entry) continue;
    const st = stationOf(a.id);
    const box = areaBox(a.id);
    if (!st || !box) continue;
    const building = towerLabel.get(a.link?.tower ?? a.id.split(":")[0]!) ?? a.building ?? "";
    b.area({
      id: a.id,
      island: "entrenamiento",
      label: a.label,
      desc: `${a.desc} (${building}, del santuario 1 tal cual, nacido del muro; a ${Math.round(a.y - H.lakeTop)} m sobre el lago)`,
      reality: "ficcion",
      centre: { x: (box.x0 + box.x1) / 2, y: a.y + 1, z: (box.z0 + box.z1) / 2 },
      half: { x: (box.x1 - box.x0) / 2, y: 1, z: (box.z1 - box.z0) / 2 },
      point: st.point,
      floorY: a.y,
      tower: { id: a.link?.tower ?? a.id.split(":")[0]!, label: building },
    });
  }
  // The special floor in Áreas, and the way from its station to each room's door.
  const sfP = b.point(`${SF.id}:estacion`, sfPad.x, SF.y, sfPad.z);
  b.area({ id: SF.id, island: "entrenamiento", label: `${sfBuilding} · ${SF.label}`, desc: `${SF.desc}, a ${Math.round(SF.y - H.lakeTop)} m sobre el lago: ${sfRooms.map((r) => room(r.id).label).join(", ")}`, reality: "ficcion", centre: { x: (sfRect.x0 + sfRect.x1) / 2, y: SF.y + 1, z: (sfRect.z0 + sfRect.z1) / 2 }, half: { x: (sfRect.x1 - sfRect.x0) / 2, y: 1, z: (sfRect.z1 - sfRect.z0) / 2 }, point: sfP, floorY: SF.y, tower: { id: SF.tower, label: sfBuilding } });
  const sfBox = { x0: sfRect.x0, x1: sfRect.x1, z0: sfLand.z0, z1: sfRect.z1 };
  for (const r of sfRooms) {
    if (!walkWay(SF.id, sfP, `entrenamiento:${r.id}:fuera`, sfBox)) b.link(sfP, `entrenamiento:${r.id}:fuera`);
    const i = b.areas.findIndex((q) => q.id === `entrenamiento:${r.id}`);
    if (i >= 0) (b.areas as AreaDef[])[i] = { ...b.areas[i]!, floorY: SF.y, tower: { id: SF.tower, label: sfBuilding } };
    for (const q of b.areas) if (q.id.startsWith(`entrenamiento:${r.id}-`) && !q.tower) (b.areas as AreaDef[])[b.areas.indexOf(q)] = { ...q, tower: { id: SF.tower, label: sfBuilding } };
  }

  // ── The campus's services on sanctuary 1's floors, at its furniture (data/campus.ts CAMPUS_IN_S1) ──
  const used = new Set<number>();
  for (const [rid, cfg] of Object.entries(CAMPUS_IN_S1)) {
    const r = room(rid);
    const st = stationOf(cfg.area);
    const box = areaBox(cfg.area);
    const s1Area = TL.areas.find((a) => a.id === cfg.area);
    if (!st || !box || !s1Area) continue;
    const roomArea = `entrenamiento:${rid}`;
    let first: { x: number; z: number; point: string } | undefined;
    for (const m of r.machines) {
      const model = cfg.at[m.id];
      if (!model) continue;
      // The piece on the floor's own level, nearest its station (a free bunk for her bed).
      const cands = TL.instances
        .map((it, i) => ({ it, i }))
        .filter(({ it, i }) => it.area === cfg.area && it.model === model && !used.has(i) && Math.abs(it.y - st.y) < 0.1)
        .sort((p, q) => Number(q.it.name?.startsWith("Aposento libre") ?? false) - Number(p.it.name?.startsWith("Aposento libre") ?? false) || Math.hypot(p.it.x - st.x, p.it.z - st.z) - Math.hypot(q.it.x - st.x, q.it.z - st.z));
      for (const { it, i } of cands) {
        const endId = first ? `${roomArea}:${m.id}` : `${roomArea}:dentro`;
        const end = walkNear(roomArea, st.point, it, endId, box);
        if (!end) continue;
        used.add(i);
        const e = pt(end);
        const c = Math.cos(it.rot);
        const s = Math.sin(it.rot);
        const turn = (dx: number, dz: number) => ({ x: it.x + dx * c + dz * s, z: it.z - dx * s + dz * c });
        // A bunk of the crown's aposentos (as sanctuary 1's staff lie: data/jornada.ts), a chair at a table.
        const seat = m.kind === "cama" ? { ...turn(-3.95, 2.3), y: it.y + 0.85, yaw: it.rot + Math.PI } : m.kind === "comedor" ? { ...turn(0, 0.9), y: it.y, yaw: it.rot + Math.PI } : undefined;
        b.machine({ id: m.id, kind: m.kind, island: "entrenamiento", area: roomArea, label: m.label, what: m.what, x: e.x, y: e.y, z: e.z, ...(m.reto ? { reto: m.reto } : {}), ...(m.post ? { post: m.post } : {}), ...(seat ? { seat } : {}) }, end);
        first ??= { x: e.x, z: e.z, point: end };
        break;
      }
    }
    if (!first) continue;
    b.area({ id: roomArea, island: "entrenamiento", label: r.label, desc: `En ${s1Area.label.toLowerCase()} de ${towerLabel.get(st.tower) ?? st.building}, el piso del santuario 1 que lo hace, tal cual: ${r.machines.map((m) => m.what.split(":")[0]!.toLowerCase()).join("; ")}`, reality: "real", centre: { x: first.x, y: st.y + 1.5, z: first.z }, half: { x: 4, y: 1.5, z: 4 }, point: first.point, floorY: st.y, tower: { id: st.tower, label: towerLabel.get(st.tower) ?? st.building } });
  }

  // ── The gates: steel doors on the mountain's south face; each opens on its dock inside the hall ──
  const gateList: MountainGate[] = [];
  const own: { id: string; area: string; tower: string; building: string; label: string; x: number; y: number; z: number; out: { x: number; z: number }; point: string; off: number; floor?: boolean }[] = [];
  // The special floor's station: a floor's, flying inside its building (its tree's foot).
  own.push({ id: `${SF.id}:alfombras`, area: SF.id, tower: SF.tower, building: sfBuilding, label: `${sfBuilding} · ${SF.label}`, x: sfPad.x, y: SF.y, z: sfPad.z, out: { x: 0, z: -1 }, point: sfP, off: 4, floor: true });
  for (const g of gates()) {
    const area = `entrenamiento:compuerta-${g.id}`;
    const x = C.x + g.x;
    const z = C.z + g.z;
    const half = GATE_HALF_M;
    // Outside: its sill at the ground before it, and the steel leaf in its portal (bioma-island.ts PORTAL: a concrete
    // headwall with the mountain heaped behind it, so the gate is the mouth of a tunnel, not a door in the air). The
    // leaf stops her: she goes through it with the orange button «Entrar».
    const gy = heightAt(MOUNTAIN.value, g.x, g.z - 4) + 0.02;
    const face = z + PORTAL.face;
    b.floor(area, gy, { x0: x - half, x1: x + half, z0: z - 8, z1: z + 1 });
    b.block("suelo-cueva", { x0: x - half, x1: x + half, z0: z - 8, z1: z + 1, y0: gy - 3, y1: gy - 0.02 }, false);
    b.block("compuerta", { x0: x - half, x1: x + half, z0: face - 1.2, z1: face, y0: gy - 0.02, y1: gy + GATE_H_M });
    const pw = half + PORTAL.beside;
    b.block("portal-compuerta", { x0: x - pw, x1: x + pw, z0: face, z1: face + PORTAL.depth, y0: gy - 1, y1: gy + GATE_H_M + PORTAL.over + 0.3 });
    for (const s of [-1, 1]) b.block("marco-compuerta", { x0: x + s * half - 1.2, x1: x + s * half + 1.2, z0: face - 1.6, z1: face, y0: gy - 1, y1: gy + GATE_H_M + 1.5 }, false);
    b.block("marco-compuerta", { x0: x - half - 1.2, x1: x + half + 1.2, z0: face - 1.6, z1: face, y0: gy + GATE_H_M, y1: gy + GATE_H_M + 1.5 }, false);
    const outP = b.point(`${area}:fuera`, x, gy, z - 1.5);
    setPoint(outP, { gate: g.id });
    const boca = b.point(`${area}:boca`, x, gy, z - 6);
    b.link(boca, outP);
    b.area({ id: area, island: "entrenamiento", label: g.label, desc: `Una compuerta de acero de ${Math.round(2 * half)} × ${Math.round(GATE_H_M)} m al pie de la cara sur de la montaña, en su portal de hormigón, a la medida del mayor insecto gigante: tras ella, un túnel de ${T.length} m lleva a la nave excavada dentro (otra escena)`, reality: "ficcion", centre: { x, y: gy + GATE_H_M / 2, z: z - 3 }, half: { x: half, y: GATE_H_M / 2, z: 5 }, point: boca });
    // Inside: the tunnel through the mountain, from the leaf (its south end) north to the hall's south wall (its place
    // along the wall as on the face), and the dock on the lake with its carpet station.
    const ix = gateAlongWall(g.x);
    const wall = H.z - N.half;
    const t0 = wall - T.length;
    const tArea = `${area}:tunel`;
    b.floor(tArea, 0, { x0: ix - half, x1: ix + half, z0: t0, z1: wall });
    b.block("suelo-tunel", { x0: ix - half, x1: ix + half, z0: t0, z1: wall, y0: -3, y1: -0.02 }, false);
    b.block("compuerta", { x0: ix - half, x1: ix + half, z0: t0 - 1.2, z1: t0, y0: 0, y1: tunnelTop });
    for (const s of [-1, 1]) b.block("hormigon-tunel", { x0: Math.min(ix + s * half, ix + s * (half + T.wall)), x1: Math.max(ix + s * half, ix + s * (half + T.wall)), z0: t0 - 1.2, z1: wall, y0: -3, y1: tunnelTop + T.roof });
    b.block("hormigon-tunel", { x0: ix - half - T.wall, x1: ix + half + T.wall, z0: t0 - 1.2, z1: wall, y0: tunnelTop, y1: tunnelTop + T.roof });
    // Its frames (a band of the box every few metres, 6 cm proud: E14 keeps the passage) and its lamps: three rows of
    // light strips along the roof.
    for (let d = T.ribEvery; d < T.length; d += T.ribEvery) {
      for (const s of [-1, 1]) b.block("marco-tunel", { x0: s < 0 ? ix - half : ix + half - 0.06, x1: s < 0 ? ix - half + 0.06 : ix + half, z0: t0 + d - 0.4, z1: t0 + d + 0.4, y0: 0, y1: tunnelTop }, false);
      b.block("marco-tunel", { x0: ix - half, x1: ix + half, z0: t0 + d - 0.4, z1: t0 + d + 0.4, y0: tunnelTop - 0.06, y1: tunnelTop }, false);
    }
    for (let d = T.lampEvery / 2; d < T.length; d += T.lampEvery)
      for (const lx of [-half / 2, 0, half / 2]) b.block("luz-tunel", { x0: ix + lx - 0.4, x1: ix + lx + 0.4, z0: t0 + d - 2, z1: t0 + d + 2, y0: tunnelTop - 0.12, y1: tunnelTop }, false);
    // The hall's side of the opening: its frame on the wall.
    for (const s of [-1, 1]) b.block("marco-compuerta", { x0: ix + s * half + (s < 0 ? -1.2 : 0), x1: ix + s * half + (s < 0 ? 0 : 1.2), z0: wall, z1: wall + 0.6, y0: -0.5, y1: tunnelTop + 1.2 }, false);
    b.block("marco-compuerta", { x0: ix - half - 1.2, x1: ix + half + 1.2, z0: wall, z1: wall + 0.6, y0: tunnelTop, y1: tunnelTop + 1.2 }, false);
    const inP = b.point(`${tArea}:dentro`, ix, 0, t0 + 2.5);
    setPoint(inP, { gate: g.id });
    b.link(outP, inP);
    b.area({ id: tArea, island: "entrenamiento", label: `Túnel de la ${g.label.toLowerCase()}`, desc: `Un túnel de ${T.length} m por dentro de la montaña, de ${Math.round(2 * half)} × ${Math.round(tunnelTop)} m como su compuerta, con luces en el techo: de la compuerta a su borde sobre el lago de la nave, con su estación de alfombras`, reality: "ficcion", centre: { x: ix, y: tunnelTop / 2, z: (t0 + wall) / 2 }, half: { x: half, y: tunnelTop / 2, z: T.length / 2 }, point: inP, floorY: 0 });
    // Its sill: the tunnel's floor 1,2 m past the wall, over the lake's edge (off it she drops into the water, and climbs
    // back onto it from the water).
    b.floor(tArea, 0, { x0: ix - half, x1: ix + half, z0: wall, z1: wall + LIP_M }, `${tArea}:umbral`);
    b.block("suelo-tunel", { x0: ix - half, x1: ix + half, z0: wall, z1: wall + LIP_M, y0: -1.2, y1: -0.02 }, false);
    // Its carpet station at the tunnel's edge, where it opens on the hall (D14, Berón 2026-12-09: «se deben quitar los
    // puentes, las alfombras voladoras pueden ir al borde del túnel»): no dock; past the edge, the lake.
    const pad = { x: ix, z: wall - STATION_PAD.z / 2 - 1.5 };
    const padP = b.point(`${tArea}:estacion`, pad.x, 0, pad.z);
    if (!walkWay(tArea, inP, padP, { x0: ix - half, x1: ix + half, z0: t0, z1: wall })) b.link(inP, padP);
    gateList.push({ id: g.id, label: g.label, out: { x, y: gy, z: z - 1.5, point: outP }, in: { x: ix, y: 0, z: t0 + 2.5, point: inP } });
    own.push({ id: `${tArea}:alfombras`, area: tArea, tower: `compuerta-${g.id}`, building: g.label, label: g.label, x: pad.x, y: 0, z: pad.z, out: { x: 0, z: 1 }, point: padP, off: 4 });
  }

  // ── The bee's pupa at the hall's middle, in the room the buildings leave (data/pupa-abeja.ts) ──
  const pupa = buildPupa(b);

  // ── No island (D18): the bee's perch, the boards round it and the maestros' school float on the lake as one wooden deck
  // (CENTRE_DECK; data/pupa-abeja.ts, data/maestros.ts), with its carpet station out of its south edge ──
  const I = pupa.island;
  // The maestros' school north of the bee's perch, with its corridor to it (T11: data/maestros.ts).
  const school = buildEscuela(b, pupa.gallery, pupa.island, pupa.galleryY, PUPA_POINT);
  // Its pad clear of the middle kept free (CENTRE_FREE_M), on a landing out of the boards' south edge.
  const deckPad = { x: H.x, z: I.z0 - STATION_PAD.z / 2 - 2.6 };
  const deckLand = { x0: deckPad.x - STATION_PAD.x / 2 - 0.4, x1: deckPad.x + STATION_PAD.x / 2 + 0.4, z0: deckPad.z - STATION_PAD.z / 2 - 0.6, z1: I.z0 };
  b.floor(CENTRE_DECK.area, 0, deckLand, `${CENTRE_DECK.area}:alfombras-rellano`);
  b.block("tarima", { ...deckLand, y0: -0.6, y1: -0.26 }, false);
  const deckP = b.point(`${CENTRE_DECK.area}:estacion`, deckPad.x, 0, deckPad.z);
  const deckBox = { x0: Math.min(I.x0, school.tarima.x0), x1: Math.max(I.x1, school.tarima.x1), z0: deckPad.z - 4, z1: Math.max(I.z1, school.tarima.z1) };
  if (!walkWay(CENTRE_DECK.area, deckP, PUPA_POINT, deckBox)) b.link(deckP, PUPA_POINT);
  b.area({ id: CENTRE_DECK.area, island: "entrenamiento", label: CENTRE_DECK.label, desc: "Una tarima de madera que flota en el centro del lago de la nave, sin isla (D18): el posadero de la abeja con su tarima alrededor y la escuela de los maestros; su estación de alfombras vuela a cualquier estación de la montaña. Bajo ella, el agua clara y la mitad de abajo del rombo", reality: "ficcion", centre: { x: (deckBox.x0 + deckBox.x1) / 2, y: 1, z: (deckBox.z0 + deckBox.z1) / 2 }, half: { x: (deckBox.x1 - deckBox.x0) / 2, y: 1, z: (deckBox.z1 - deckBox.z0) / 2 }, point: deckP, floorY: 0 });
  own.push({ id: `${CENTRE_DECK.area}:alfombras`, area: CENTRE_DECK.area, tower: "centro", building: CENTRE_DECK.label, label: CENTRE_DECK.label, x: deckPad.x, y: 0, z: deckPad.z, out: { x: 0, z: -1 }, point: deckP, off: 6 });

  // ── The stations of the gates: their lanes, found from what was built ──
  const g = new Grid(obstaclesOf({ floors: b.floors, waters: b.waters.filter(flownOver), solids: b.solids }));
  for (const s of own) {
    const ln = laneOut(g, s, s.off + 2, N.skyY, s.y + 5.5);
    setPoint(s.point, { carpet: s.id });
    stationsDraft.push({ id: s.id, area: s.area, tower: s.tower, building: s.building, kind: s.floor ? "piso" : "pie", label: s.label, x: s.x, y: s.y, z: s.z, out: s.out, reach: s.floor ? "edificio" : "santuario", lane: ln, point: s.point });
  }
  const stations: HollowStation[] = stationsDraft;
  // The carpet links: a floor's station to the other stations of its building; the gates', feet's and crowns' to
  // every station, straight (each flight is planned when it is flown: one route a trip).
  for (let i = 0; i < stations.length; i++)
    for (let j = i + 1; j < stations.length; j++) {
      const a = stations[i]!;
      const c = stations[j]!;
      if (a.tower === c.tower || a.reach === "santuario" || c.reach === "santuario") b.link(a.point, c.point);
    }
  const towers: CarpetTower[] = [...TL.towers.map((t) => ({ id: t.id, x: t.x, z: t.z, rootHeight: t.rootHeight, ...(t.column !== undefined ? { column: t.column } : {}) })), ...own.filter((s) => !s.floor).map((s) => ({ id: s.tower, x: s.x, z: s.z, rootHeight: s.y }))];

  const firstDock = gateList[0]!.in.point;
  b.area({ id: "entrenamiento:lago", island: "entrenamiento", label: "Lago de la nave", desc: `La mitad de abajo del rombo, toda de agua transparente (el santuario se sostiene solo): bajo la superficie se ven sus muros y sus caras de espacio hasta la punta de abajo, ${Math.round(-N.nadirY)} m más honda, con Sagitario A*; la luz viene de todas partes, sin sombras`, reality: "ficcion", centre: { x: H.x, y: N.nadirY / 2, z: H.z }, half: { x: ih, y: -N.nadirY / 2, z: ih }, point: firstDock });
  b.area({ id: "entrenamiento:montana", island: "entrenamiento", label: "Nave de la montaña", desc: `La nave dentro de la montaña, un rombo (${Math.round(2 * N.half)} m de lado y ${Math.round(N.apexY - N.nadirY)} m de punta a punta): arriba, el Sol en su punta; abajo, bajo el agua clara, Sagitario A* en la otra; los pisos del santuario 1 tal cual y el piso especial del entrenamiento, nacidos de sus muros; los árboles colosales; y en el centro, la tarima de la abeja y la escuela de los maestros`, reality: "ficcion", centre: { x: H.x, y: (N.apexY + N.nadirY) / 2, z: H.z }, half: { x: ih, y: (N.apexY - N.nadirY) / 2, z: ih }, point: firstDock });

  // ── The campus's helipad: outside, on the apron of the south gate ──
  const sur = gates()[0]!;
  const heli = { x: C.x + sur.x, y: heightAt(MOUNTAIN.value, sur.x, sur.z - APRON_M) + 0.05, z: C.z + sur.z - APRON_M, half: heliHalf };
  return { trees, stations, towers, sky: N.skyY, heli, pupa, gates: gateList, s1: TL, s1Floors };
}
