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
import { buildPupa, type PupaPlan } from "./pupa-abeja";
import { CAMPUS_IN_S1 } from "./campus";
import { CRIADERO } from "./criadero";
import { CENSUS_BOARD } from "./campus-fixtures";
import { wallBack, wallPlacer } from "./pisos-pared";
import { CEDRO_PARED, fibonacciDirs, raizFlotante, wallTree, type ColossalTree, type V3 } from "./arboles-colosales";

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

/**
 * THE RHOMBUS the sphere replaced (D17, T35, 2026-12-09 to 2026-12-10): 1280 m a side, walls 200 m over and under the
 * lake, faces at ~52° (the pyramid's outside, CORE_DEF: 335 m over 260 m) up to its apex and down to its nadir, m.
 */
export const RHOMBUS = { half: 640, wall: 200, point: 200 + Math.round((640 * CORE_DEF.height) / CORE_DEF.half) } as const;

/** The hall inside the mountain, in a part of the plan of its own (no island is near: it is another scene). */
export const NAVE = {
  x: 9000,
  z: 9000,
  /**
   * THE SPHERE (D36, Berón 2026-12-10: «¿puedes cambiar el rombo a una esfera?»): its radius, m. As high over the lake and
   * as deep under it as the rhombus' points (RHOMBUS.point, 1025 m), so the rhombus fits in it whole (its base's corners
   * are 927 m from the middle): the cedars keep their height, the lake its depth, the floors their walls.
   */
  r: INNER_HALF,
  /** Half the square that holds the sphere (for whoever asks for the hall's square: Áreas, the scene's reach), m. */
  half: INNER_HALF,
  /**
   * THE EQUATOR (D17, D23, D36): the lake's surface, the sphere's middle. Over it, air (the upper half, its pole
   * Sagittarius A*'s); under it, the clear water of the lower half (its pole the Sun's), m.
   */
  waistY: 0,
  /** The upper pole (Sagittarius A*'s, data/cielo-nave.ts SGR_A), m. */
  apexY: INNER_HALF,
  /** The lower pole (the Sun's mural, data/muros-nave.ts), m. */
  nadirY: -INNER_HALF,
  /** Its lowest point: the lower pole (before D17, a rock floor 40 m under the sea; the colossal trees stood on it until T37), m. */
  bottomY: -INNER_HALF,
  /** The carpets' sky way, over every floor and the comb, under the cedars' crowns (montana.test.ts checks both), m. */
  skyY: 170,
  /** How far from its middle the hall's scene reaches (aerial-sanctuary.ts `inHall`: 60 m past the sphere): the gates' tunnels are in it, m. */
  sceneHalf: INNER_HALF + 60,
} as const;

/** The sphere's horizontal radius at height `y` (0 past its poles), m. */
export const sphereAt = (y: number): number => Math.sqrt(Math.max(0, NAVE.r * NAVE.r - (y - NAVE.waistY) ** 2));
/**
 * The sphere's wall is held by solids from the lake up to this height (sphereRing: there it is nearly upright, and the
 * gates' tunnels come through it); over it, by its roof (ceilingAt, never under it, so the tunnels are under a roof), m.
 */
export const RING_TOP_M = 40;
const RING_R = sphereAt(RING_TOP_M);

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
/**
 * The roof's height over world (x, z): the upper half of the sphere; never under RING_TOP_M (near its wall, where the
 * ring of solids holds it, and in the gates' tunnels).
 */
export const ceilingAt = (x: number, z: number): number => NAVE.waistY + Math.sqrt(NAVE.r * NAVE.r - Math.min(Math.hypot(x - HOLLOW.x, z - HOLLOW.z), RING_R) ** 2);
/** The lower half's surface under world (x, z): the sphere's (D36), down to the lower pole at the middle; the lake's surface past it. */
export const floorAt = (x: number, z: number): number => NAVE.waistY - Math.sqrt(Math.max(0, NAVE.r * NAVE.r - (x - HOLLOW.x) ** 2 - (z - HOLLOW.z) ** 2));

/**
 * THE LAKE, the whole lower half (D23, Berón 2026-12-09: «agua transparente, es importante porque una regla de los
 * sanctuarys es que sean autosustentables»; D36: the sphere's): its surface where it was (sanctuary 1's sea level), its
 * water the sphere's lower half, half a metre inside its wall (a round water: walk.ts Water.ball), down to its pole.
 * Clear, drawn once as the lake (aerial-sanctuary.ts), flown over by the carpets.
 */
export function lakeWaters(): Water[] {
  const R = NAVE.r;
  return [{ id: "lago-montana", x0: HOLLOW.x - R, x1: HOLLOW.x + R, z0: HOLLOW.z - R, z1: HOLLOW.z + R, yBottom: NAVE.nadirY, yTop: HOLLOW.lakeTop, area: "entrenamiento:lago", ball: { x: HOLLOW.x, y: NAVE.waistY, z: HOLLOW.z, r: R - 0.5 } }];
}
/** Is this water the hall's lake (any of its layers: the rhombus' had them)? */
export const isHallLake = (id: string): boolean => id === "lago-montana" || id.startsWith("lago-montana:");

/**
 * THE BAND ALONG THE WALLS: the lake's water at the foot of the walls, under the floors born from them. It was a quay of
 * rock (retired 2026-11-28, Berón: «he visto que quedó en anillos de tierra en el borde la pirámide, quitarlo»), and the
 * gates' docks stood on it (retired with D14, 2026-12-09: «se deben quitar los puentes»). No fauna and no plants (Berón
 * 2026-11-28: «he visto que haz puesto fauna en el anillo del borde de la piramide y es incorrecto»).
 */
export const SHORE = { inner: NAVE.r - 40, y: 0 } as const;
/** Is world (x, z) in the band along the hall's wall? */
export const onShore = (x: number, z: number): boolean => {
  const d = Math.hypot(x - HOLLOW.x, z - HOLLOW.z);
  return d >= SHORE.inner && d < NAVE.r - 1;
};
/*
 * THE ISLAND AT THE MIDDLE was retired with D18 (Berón 2026-12-09: «quita la isla de modo que es más fácil ver las
 * paredes y punta de abajo»): its grass, its plants and its carpet station. The wooden deck T35 floated there instead
 * (the bee's perch and the maestros' school, with its station) went with D34 (T43; Berón 2026-12-09: «no recuerdo haber
 * pedido que den clases en una tarima de la isla; se supone que ya tenemos un piso de clase»): the middle is the lake,
 * and over it the bee's comb; the maestros' classes are in the class floor (application/sitio-aula.ts).
 */

/** The middle of the hall kept free of the buildings and their stations, from the lake to the roof (the pupa's), m. */
export const CENTRE_FREE_M = 45;
/** The inside of the hall, for whoever furnishes it (the pupa, the maestros, the larvae). */
export const HOLLOW_INSIDE = {
  x: HOLLOW.x,
  z: HOLLOW.z,
  floorY: HOLLOW.floorY,
  lakeTop: HOLLOW.lakeTop,
  half: NAVE.half,
  r: NAVE.r,
  apexY: NAVE.apexY,
  ceilingAt,
  floorAt,
  centreFree: CENTRE_FREE_M,
} as const;
/** Is world (x, y, z) inside the hall (inside its sphere)? */
export const inHollow = (x: number, y: number, z: number): boolean => Math.hypot(x - HOLLOW.x, y - NAVE.waistY, z - HOLLOW.z) < NAVE.r + 0.5;
/**
 * Is the hall the scene drawn at (x, z)? Its square and 60 m round it (the gates' tunnels): from a tunnel's mouth she sees
 * the hall, and the hall's life (its maestros) is drawn with it (aerial-sanctuary.ts `showPlace`, s3-biome.ts).
 */
export const inHallScene = (x: number, z: number): boolean => Math.max(Math.abs(x - HOLLOW.x), Math.abs(z - HOLLOW.z)) < NAVE.half + 60;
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
 * WHERE THE CEDARS STOOD (T37–T46): one for each building, at half the equator's radius (`TREE_RADIUS_M`, 512,5 m), at
 * its azimuth (degrees from east towards north, +z), with a gap to the south. Since D44 (T52) the cedars are born from
 * the wall (`colossalTrees`); here stays each building's root afloat with its carpet station (arboles-colosales.ts
 * raizFlotante), until D42 takes the carpets out of the hall (T51).
 */
export const TREE_RADIUS_M = NAVE.half / 2;
export const TREE_SPOTS: Readonly<Record<string, number>> = { campos: -13, entrenamiento: 39, servicios: 90, astronautas: 141, "astronautas-salas": 193, produccion: 244, ciencias: 296 };
/** Where a building's root afloat is in the hall (world x, z). */
export function treeSpot(id: string): { x: number; z: number } {
  const az = TREE_SPOTS[id];
  if (az === undefined) throw new Error(`árbol colosal sin sitio: ${id}`);
  const a = (az * Math.PI) / 180;
  return { x: NAVE.x + TREE_RADIUS_M * Math.cos(a), z: NAVE.z + TREE_RADIUS_M * Math.sin(a) };
}

/** A sector of the wall's shell kept clear of the cedars' crowns: azimuths `az` ± `half` (degrees from east towards north), heights `y0`–`y1`. */
export interface Reserva {
  readonly id: string;
  readonly az: number;
  readonly half: number;
  readonly y0: number;
  readonly y1: number;
  readonly why: string;
}
/**
 * THE FRAME (D44, Berón 2026-12-10: «se debe tener cuidado de que el sistema solar se vea bien… ahora que nacerán en las
 * paredes imagino que quedarán más como un marco o borde, dejando el protagonismo sobre el sistema solar, las
 * esferas-piso y el agujero negro»): what the cedars of the wall keep clear, m (ours). `core`: nothing of them nearer
 * the sphere's middle (it is the statues', the black hole's and the floors' spheres'). `pisos`: the band of the floors'
 * spheres (T51: 540–930 m from the axis, 35–430 m over the lake), so between those heights a cedar keeps farther from the
 * axis than `rMin`: there they grow flat against the wall, a border behind the spheres. `negro`: the black hole and the
 * solar system (T50: within ~500 m of the axis, in the lower half). `reservas`: the gates' view of the comb (the south,
 * also free of floors' spheres) and, until T51 takes them off, the floors born from the wall on the north, east and west.
 */
export const MARCO = {
  core: 790,
  pisos: { y0: 35 - 10, y1: 430 + 10, rMin: 945 },
  negro: { y1: 35, rMax: 520 },
  reservas: [
    { id: "compuertas", az: -90, half: 18, y0: -40, y1: 230, why: "la vista desde las compuertas al panal (T25) y sus túneles" },
    { id: "pisos-norte", az: 90, half: 20, y0: -10, y1: 210, why: "los pisos nacidos del muro norte, hasta que T51 los pase a sus esferas" },
    { id: "pisos-este", az: 0, half: 20, y0: -10, y1: 210, why: "los pisos nacidos del muro este, hasta T51" },
    { id: "pisos-oeste", az: 180, half: 20, y0: -10, y1: 210, why: "los pisos nacidos del muro oeste, hasta T51" },
  ] as readonly Reserva[],
  /**
   * The bee's rest (D20, D44): the long root of the cedar nearest one of these azimuths comes down the wall to the lake
   * at it, in the south (free of floors' spheres) beside the gates' view; round it, under `y1`, no crown (her way from
   * the comb to the root).
   */
  abeja: { azs: [-122, -58], half: 8, y1: 260, joinY: 250 },
  source: "nuestro (T52, D44); las bandas de T50 y T51, de la sesión principal (2026-12-11)",
} as const;

const azDeg = (p: V3) => (Math.atan2(p.z - HOLLOW.z, p.x - HOLLOW.x) * 180) / Math.PI;
const azOff = (a: number, b: number) => Math.abs(((((a - b) % 360) + 540) % 360) - 180);
/** Whether wood may be within `m` m of `p` (the frame's rules, MARCO; `extra`: more sectors kept clear). */
export function marcoLibre(p: V3, m: number, extra: readonly Reserva[] = []): boolean {
  const dx = p.x - HOLLOW.x;
  const dz = p.z - HOLLOW.z;
  const dy = p.y - NAVE.waistY;
  if (Math.hypot(dx, dy, dz) < MARCO.core + m) return false;
  const h = Math.hypot(dx, dz);
  if (p.y > MARCO.pisos.y0 - m && p.y < MARCO.pisos.y1 + m && h < MARCO.pisos.rMin + m) return false;
  if (p.y < MARCO.negro.y1 + m && h < MARCO.negro.rMax + m) return false;
  const az = azDeg(p);
  for (const r of [...MARCO.reservas, ...extra]) if (p.y > r.y0 - m && p.y < r.y1 + m && azOff(az, r.az) < r.half + (m / Math.max(h, 1)) * (180 / Math.PI)) return false;
  return true;
}

let hallTrees: readonly ColossalTree[] | undefined;
/**
 * THE COLOSSAL TREES (D44, T52): cedars of Lebanon born from the sphere's wall (data/arboles-colosales.ts wallTree) at
 * the points of a Fibonacci lattice (CEDRO_PARED: the same share of the wall each), growing into the hall as a frame
 * (MARCO); one of them, the nearest to the bee's azimuths, with its long root down the wall into the lake. A foot in what
 * the frame keeps clear grows no tree (its share stays bare). The same every time (computed once).
 */
export function colossalTrees(): readonly ColossalTree[] {
  if (hallTrees) return hallTrees;
  const P = CEDRO_PARED.value;
  const C = { x: HOLLOW.x, y: NAVE.waistY, z: HOLLOW.z };
  const feet = fibonacciDirs(P.count, P.turnDeg);
  const foot = (u: V3) => ({ x: C.x + u.x * NAVE.r, y: C.y + u.y * NAVE.r, z: C.z + u.z * NAVE.r });
  // The bee's tree: of the trees that grow with their feet over her root's join, the nearest (along the wall) to one of
  // her azimuths.
  const B = MARCO.abeja;
  const base = { centre: C, r: NAVE.r, feet, free: (p: V3, m: number) => marcoLibre(p, m), waterY: HOLLOW.lakeTop, sky: NAVE.skyY };
  let bee: { k: number; az: number; d: number } | undefined;
  feet.forEach((u, k) => {
    const f = foot(u);
    if (f.y < B.joinY + 40 || f.y > 700 || !wallTree(`pared-${k}`, k, base)) return;
    for (const az of B.azs) {
      const a = (az * Math.PI) / 180;
      const wy = (B.joinY - C.y) / NAVE.r;
      const h = Math.sqrt(1 - wy * wy);
      const d = Math.acos(Math.max(-1, Math.min(1, u.x * h * Math.cos(a) + u.y * wy + u.z * h * Math.sin(a))));
      if (!bee || d < bee.d) bee = { k, az, d };
    }
  });
  const beeSector: Reserva[] = bee ? [{ id: "abeja", az: bee.az, half: B.half, y0: -Infinity, y1: B.y1, why: "el camino de la abeja del panal a su raíz" }] : [];
  const room = { ...base, free: (p: V3, m: number) => marcoLibre(p, m, beeSector) };
  hallTrees = feet.flatMap((_, k) => {
    const t = wallTree(`pared-${k}`, k, room, bee && bee.k === k ? { az: (bee.az * Math.PI) / 180, joinY: B.joinY } : undefined);
    return t ? [t] : [];
  });
  return hallTrees;
}
/** Each building's root afloat at its old tree's spot (T52; arboles-colosales.ts raizFlotante): its carpet station's landing. */
export function towerRafts(): Map<string, ReturnType<typeof raizFlotante>> {
  return new Map(naveTowers().map((t) => [t.id, raizFlotante({ id: t.id, x: t.x, z: t.z }, Math.atan2(HOLLOW.z - t.z, HOLLOW.x - t.x), NAVE.apexY + 10)]));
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
  return { floors: L.world.floors, waters: L.world.waters.filter(flownOver), solids: [...L.world.solids, ...sphereRingHigh()], towers: L.hollow.towers };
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

/**
 * The special floor laid out on the north wall (hall-relative world plan), centred on its middle (D36: where the round
 * wall is nearly square to it): its columns of rooms, each with its back as near the wall as its outer corner lets it
 * (wallBack), its platform's pieces (one a column, with half the walkway to the next) and their bounding square.
 */
export function specialFloorPlan(def: SpecialFloorDef, size: (id: string) => RoomSize): { rect: Rect; pieces: Rect[]; rooms: { id: string; x: number; z: number; rect: Rect }[]; roomArea: number } {
  const S = SPECIAL;
  const cols = def.cols.map((col) => {
    const rows = col.map((ids) => ids.map(size));
    const rowW = rows.map((r) => r.reduce((a, q) => a + 2 * q.hx, 0) + S.gap * (r.length - 1));
    return { col, rows, rowW, w: Math.max(...rowW) };
  });
  const W = cols.reduce((a, c) => a + c.w, 0) + S.gap * (cols.length - 1) + 2 * S.end;
  const rooms: { id: string; x: number; z: number; rect: Rect }[] = [];
  const pieces: Rect[] = [];
  let x = -W / 2 + S.end;
  cols.forEach((c, ci) => {
    const x0 = ci === 0 ? -W / 2 : x - S.gap / 2;
    const x1 = ci === cols.length - 1 ? x + c.w + S.end : x + c.w + S.gap / 2;
    const face = wallBack((x0 + x1) / 2, (x1 - x0) / 2, def.y);
    let z = face - S.back;
    c.col.forEach((ids, i) => {
      const r = c.rows[i]!;
      const d = Math.max(...r.map((q) => 2 * q.hz));
      let rx = x + (c.w - c.rowW[i]!) / 2;
      ids.forEach((id, j) => {
        const q = r[j]!;
        const at = { x: rx + q.hx, z: z - d / 2 };
        rooms.push({ id, ...at, rect: around(at.x, at.z, q.hx, q.hz) });
        rx += 2 * q.hx + S.gap;
      });
      z -= d + S.gap;
    });
    pieces.push({ x0, x1, z0: z + S.gap - S.front, z1: face });
    x += c.w + S.gap;
  });
  const rect = { x0: -W / 2, x1: W / 2, z0: Math.min(...pieces.map((q) => q.z0)), z1: Math.max(...pieces.map((q) => q.z1)) };
  const roomArea = rooms.reduce((a, r) => a + (r.rect.x1 - r.rect.x0) * (r.rect.z1 - r.rect.z0), 0);
  return { rect, pieces, rooms, roomArea };
}

/**
 * Where a gate (local x on the mountain's face) opens in the hall's south wall: in the same order as on the face, close
 * together round the wall's middle (D36: there the round wall is nearly square to the tunnels, which keep their straight
 * box: 60 m between them, 16 m of rock between their concrete).
 */
export const GATE_SPREAD_M = 130;
export const gateAlongWall = (gx: number): number => HOLLOW.x + ((gx - CORE_DEF.x) / CORE_DEF.half) * GATE_SPREAD_M;
/**
 * Where a gate's tunnel (centred at world x `ix`) comes out of the sphere, at the lake: its far side's meeting with the
 * wall, so its whole mouth is in the hall (its near side goes a little past the wall: at most ~2,5 m). World z.
 */
export const gateWallZ = (ix: number): number => HOLLOW.z - Math.sqrt(NAVE.r * NAVE.r - (Math.abs(ix - HOLLOW.x) + GATE_HALF_M) ** 2);

/**
 * The rings of solids round the sphere (ours): near the lake, `n` square boxes `half` m each from `y0` to RING_TOP_M + 2
 * (she walks, swims and flies there); over it, up to over the carpets' sky way, `bands` of coarser boxes (`nHigh`,
 * `halfHigh`), each as far out as the sphere is at its lower edge (none goes into the hall), so no carpet's way goes
 * round anything through the wall.
 */
export const RING = { n: 1080, half: 8, y0: -3, nHigh: 360, halfHigh: 14, bands: [80, 120, 150, NAVE.skyY + 8] } as const;
/**
 * THE SPHERE'S WALL AS SOLIDS (D36): from just under the lake's surface to over RING_TOP_M, where the wall is nearly
 * upright, a ring of square boxes just outside the sphere (each touches it at most: none goes into the hall),
 * overlapping so nothing passes between them; cut where each gate's tunnel comes through (its concrete walls, solid,
 * close it beside). Over RING_TOP_M the roof holds her (ceilingAt; for the carpets, sphereRingHigh); under the lake,
 * its water's ball.
 */
export function sphereRing(): Solid[] {
  const T = GATE_TUNNEL.value;
  const top = GATE_H_M + T.clear + T.roof;
  const mouths: Rect[] = gates().map((g) => {
    const ix = gateAlongWall(g.x);
    return { x0: ix - GATE_HALF_M, x1: ix + GATE_HALF_M, z0: -Infinity, z1: HOLLOW.z };
  });
  const out: Solid[] = [];
  const ring = (n: number, h: number, r: number, each: (box: Rect) => void) => {
    for (let i = 0; i < n; i++) {
      const a = (i * 2 * Math.PI) / n;
      const c = Math.cos(a);
      const s = Math.sin(a);
      const k = r + h * (Math.abs(c) + Math.abs(s));
      each({ x0: HOLLOW.x + k * c - h, x1: HOLLOW.x + k * c + h, z0: HOLLOW.z + k * s - h, z1: HOLLOW.z + k * s + h });
    }
  };
  ring(RING.n, RING.half, NAVE.r, (box) => {
    const cut = subtractAll(box, mouths);
    if (cut.length === 1 && cut[0] === box) out.push({ ...box, y0: RING.y0, y1: RING_TOP_M + 2 });
    else {
      for (const q of cut) out.push({ ...q, y0: RING.y0, y1: RING_TOP_M + 2 });
      out.push({ ...box, y0: top, y1: RING_TOP_M + 2 });
    }
  });
  return out;
}
let highRing: readonly Solid[] | undefined;
/**
 * Over the ring by the lake, up to over the carpets' sky way: bands of coarser boxes, each as far out as the sphere is at
 * its lower edge (none goes into the hall), so no carpet's way goes round anything through the wall (flightWorld). Not in
 * the walk world: there, over RING_TOP_M, the roof holds her (ceilingAt). The same every time (computed once).
 */
export function sphereRingHigh(): readonly Solid[] {
  if (highRing) return highRing;
  const out: Solid[] = [];
  let y0 = RING_TOP_M + 2;
  for (const y1 of RING.bands) {
    const lo = y0;
    const h = RING.halfHigh;
    for (let i = 0; i < RING.nHigh; i++) {
      const a = (i * 2 * Math.PI) / RING.nHigh;
      const c = Math.cos(a);
      const s = Math.sin(a);
      const k = sphereAt(lo) + h * (Math.abs(c) + Math.abs(s));
      out.push({ x0: HOLLOW.x + k * c - h, x1: HOLLOW.x + k * c + h, z0: HOLLOW.z + k * s - h, z1: HOLLOW.z + k * s + h, y0: lo, y1 });
    }
    y0 = y1;
  }
  return (highRing = out);
}

/**
 * THE LEDGES (D36): a floor born from the sphere's wall touches it with the back corner farther from the wall's middle
 * (pisos-pared.ts wallBack); between the rest of its back and the round wall, a ledge of stone 4 m a strip, a floor of the
 * same area at its height, out to half a metre into the wall. `wall`: the side it is born from (n, s, e, w).
 */
export function wallLedges(r: Rect, y: number, wall: "n" | "s" | "e" | "w"): Rect[] {
  const R = Math.sqrt(Math.max(0, NAVE.r * NAVE.r - (y - NAVE.waistY) ** 2));
  const ns = wall === "n" || wall === "s";
  const a0 = ns ? r.x0 - HOLLOW.x : r.z0 - HOLLOW.z;
  const a1 = ns ? r.x1 - HOLLOW.x : r.z1 - HOLLOW.z;
  const back = wall === "n" ? r.z1 - HOLLOW.z : wall === "s" ? HOLLOW.z - r.z0 : wall === "e" ? r.x1 - HOLLOW.x : HOLLOW.x - r.x0;
  const out: Rect[] = [];
  const n = Math.max(1, Math.ceil((a1 - a0) / 4));
  for (let i = 0; i < n; i++) {
    const u0 = a0 + ((a1 - a0) * i) / n;
    const u1 = a0 + ((a1 - a0) * (i + 1)) / n;
    const near = u0 <= 0 && u1 >= 0 ? 0 : Math.min(Math.abs(u0), Math.abs(u1));
    const reach = Math.sqrt(Math.max(0, R * R - near * near)) + 0.5;
    if (reach - back < 0.6) continue;
    const [p0, p1] = [back, reach];
    if (wall === "n") out.push({ x0: HOLLOW.x + u0, x1: HOLLOW.x + u1, z0: HOLLOW.z + p0, z1: HOLLOW.z + p1 });
    else if (wall === "s") out.push({ x0: HOLLOW.x + u0, x1: HOLLOW.x + u1, z0: HOLLOW.z - p1, z1: HOLLOW.z - p0 });
    else if (wall === "e") out.push({ x0: HOLLOW.x + p0, x1: HOLLOW.x + p1, z0: HOLLOW.z + u0, z1: HOLLOW.z + u1 });
    else out.push({ x0: HOLLOW.x - p1, x1: HOLLOW.x - p0, z0: HOLLOW.z + u0, z1: HOLLOW.z + u1 });
  }
  return out;
}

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
  // The sphere's wall near the lake, held by a ring of solids (sphereRing), open where the gates' tunnels come through it;
  // over it, the roof (ceilingAt).
  const T = GATE_TUNNEL.value;
  const tunnelTop = GATE_H_M + T.clear;
  for (const q of sphereRing()) b.solid(q);

  // ── The tree-buildings: sanctuary 1's as they are, with their floors born from the walls (data/pisos-pared.ts), and
  // the training ones. Every tree is a colossal column up to the roof (Berón 2026-11-28: «los edificios vuelven a
  // reemplazarse por árboles colosales que sirven de columnas»): its trunk to the roof's lowest point over it.
  const specs = naveTowers();
  // Each is no building but its root afloat with its carpet station (T52: the cedars are on the wall; FloorPlacer.bare).
  const rafts = towerRafts();
  const TL = buildTowers(specs, k, undefined, { sky: N.skyY, roof: ceilingAt, placer: { ...wallPlacer(H.x, H.z, k), bare: (t) => rafts.get(t.id) } });
  // The cedars of the wall stand in the way near the lake (their trunks: swimming, flying, the carpets).
  for (const t of colossalTrees()) for (const q of t.solids) b.solid(q);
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
  // The ledges between the floors born from the wall and the round wall (D36: wallLedges).
  const ledges = (area: string, y: number, r: Rect) => {
    const cx = (r.x0 + r.x1) / 2 - H.x;
    const cz = (r.z0 + r.z1) / 2 - H.z;
    const wall = Math.abs(cz) >= Math.abs(cx) ? (cz > 0 ? "n" : "s") : cx > 0 ? "e" : "w";
    const far = wall === "n" ? r.z1 - H.z : wall === "s" ? H.z - r.z0 : wall === "e" ? r.x1 - H.x : H.x - r.x0;
    if (sphereAt(y) - far > 12) return;
    wallLedges(r, y, wall).forEach((q, i) => {
      b.floor(area, y, q, `${area}:repisa-${Math.round(y)}-${Math.round(q.x0)}-${Math.round(q.z0)}-${i}`);
      b.block("repisa-roca", { ...q, y0: y - 1.6, y1: y - 0.26 }, false);
    });
  };
  for (const f of TL.world.floors) if (!f.area.endsWith(":tronco") && !f.area.startsWith("base:") && !f.area.startsWith("raiz:")) ledges(f.area, f.y, f);
  const towerLabel = new Map(TL.towers.map((t) => [t.id, t.building]));

  // ── The special floor of the training on the north wall: its platform of steel made of its rooms (SPECIAL_FLOOR) ──
  const SF = SPECIAL_FLOOR;
  const sfPlan = specialFloorPlan(SF, size);
  const shift = (r: Rect): Rect => ({ x0: H.x + r.x0, x1: H.x + r.x1, z0: H.z + r.z0, z1: H.z + r.z1 });
  const sfRect = shift(sfPlan.rect);
  const sfPieces = sfPlan.pieces.map(shift);
  const sfRooms = sfPlan.rooms.map((r) => ({ ...r, x: H.x + r.x, z: H.z + r.z, rect: shift(r.rect) }));
  for (const r of sfRooms) buildRoom(r.id, { x: r.x, y: SF.y, z: r.z });
  for (const piece of sfPieces) {
    for (const q of subtractAll(piece, sfRooms.map((r) => r.rect))) {
      b.floor(SF.id, SF.y, q);
      b.block("plataforma-especial", { ...q, y0: SF.y - 0.5, y1: SF.y - 0.02 }, false);
    }
    // Its brackets from the wall under the platform (a steel cantilever every 24 m, ours), drawn only.
    for (let x = piece.x0 + 6; x < piece.x1 - 2; x += 24) b.block("mensula", { x0: x - 0.4, x1: x + 0.4, z0: piece.z0 + 4, z1: piece.z1, y0: SF.y - 3.2, y1: SF.y - 0.5 }, false);
  }
  for (const piece of sfPieces) ledges(SF.id, SF.y, piece);
  // Its carpet station: an appendix out of its front edge, in front of its first column.
  const sfFront = sfPieces[0]!.z0;
  const sfLand = { x0: sfRooms[0]!.x - STATION_PAD.x / 2 - 0.4, x1: sfRooms[0]!.x + STATION_PAD.x / 2 + 0.4, z0: sfFront - STATION_PAD.z - 0.6, z1: sfFront };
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
    const wall = gateWallZ(ix);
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

  // ── The bee's comb at the hall's middle, in the room the buildings leave (data/pupa-abeja.ts); no deck under it (D34,
  // Berón 2026-12-09: «no recuerdo haber pedido que den clases en una tarima de la isla; se supone que ya tenemos un piso
  // de clase»): its lookout is the south tunnel's edge ──
  const south = gateList.find((g) => g.id === "sur") ?? gateList[0]!;
  const pupa = buildPupa(b, { x: south.in.x, y: 0, z: gateWallZ(south.in.x) + LIP_M / 2, from: `entrenamiento:compuerta-${south.id}:tunel:estacion` });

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
  b.area({ id: "entrenamiento:lago", island: "entrenamiento", label: "Lago de la nave", desc: `La mitad de abajo de la esfera, toda de agua transparente (el santuario se sostiene solo): bajo la superficie se ve su pared de espacio hasta su fondo, ${Math.round(-N.nadirY)} m más hondo, con el Sol y los planetas; la luz viene de todas partes, sin sombras`, reality: "ficcion", centre: { x: H.x, y: N.nadirY / 2, z: H.z }, half: { x: ih, y: -N.nadirY / 2, z: ih }, point: firstDock });
  b.area({ id: "entrenamiento:montana", island: "entrenamiento", label: "Nave de la montaña", desc: `La nave dentro de la montaña, una esfera de ${Math.round(2 * N.r)} m de diámetro con el lago en su ecuador: arriba, Sagitario A* con la Vía Láctea; abajo, bajo el agua clara, el Sol y los planetas; los pisos del santuario 1 tal cual y el piso especial del entrenamiento, nacidos de su pared; los árboles colosales; y en el centro, sobre el lago, el panal de la abeja`, reality: "ficcion", centre: { x: H.x, y: (N.apexY + N.nadirY) / 2, z: H.z }, half: { x: ih, y: (N.apexY - N.nadirY) / 2, z: ih }, point: firstDock });

  // ── The campus's helipad: outside, on the apron of the south gate ──
  const sur = gates()[0]!;
  const heli = { x: C.x + sur.x, y: heightAt(MOUNTAIN.value, sur.x, sur.z - APRON_M) + 0.05, z: C.z + sur.z - APRON_M, half: heliHalf };
  return { trees, stations, towers, sky: N.skyY, heli, pupa, gates: gateList, s1: TL, s1Floors };
}
