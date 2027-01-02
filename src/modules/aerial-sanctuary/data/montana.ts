import type { Ball, Body, Floor, Rect, Solid, Water } from "../domain/walk";
import type { WayPoint } from "../domain/route";
import type { AreaDef, MachineDef, Prop, RoomDef } from "./layout";
import { buildTowers, type Instance, type TowersLayout } from "@modules/sanctuary-one/data/layout";
import { BASE, TOWERS, WATER_Y, type TowerSpec } from "@modules/sanctuary-one/data/site";
import { TRUNK_HALF } from "@modules/sanctuary-one/data/paso";
import { TREE } from "./facts";
import { heightAt } from "../domain/mountain";
import { floorWay } from "../domain/floor-way";
import { APRON_M, BIOME_ISLAND, CORE_DEF, GATE_H_M, GATE_HALF_M, INNER_HALF, MOUNTAIN, PORTAL, gates } from "./bioma-island";
import { fact } from "./sources";
import { buildPupa, centroNube, esferaAbeja, pupaSolid, type PupaPlan } from "./pupa-abeja";
import { buildEmblemaS2 } from "./emblema-s2";
import { AGUJERO_NEGRO_POLO, AGUJERO_NEGRO_TALLA } from "./agujero-negro";
import { CAMPUS_IN_S1 } from "./campus";
import { buildPlantaS2, plantaEnAreas } from "./planta-s2";
import { PLANTA_S2 } from "./fondo-marino";
import { CUARTEL_S2, cuartelAguaEnAreas } from "./cuartel-s2";
import { CRIADERO } from "./criadero";
import { CENSUS_BOARD } from "./campus-fixtures";
import { ESFERAS_CON_PISOS, ESFERAS_PISO, burbujaPiso, centroEsfera, cubierta, esquinaMasLejos, haciaDonde, placerEsferas, radioPara, rellano, sinBurbujaPropia, sueloEsfera, type EsferaPisoDef } from "./pisos-esfera";
import type { Burbuja, Recinto } from "../domain/vuelo-esferas";
import { CENTRO_NUBES, CIELO_NUBES, NUBE_PISO, RING_MOLINOS_M, enLasNubes } from "./pisos-nube";
import { ESCALA_MOLINO, especsReino, recorteReino } from "./molinos-arbol";
import type { BareTree } from "@modules/sanctuary-one/data/layout";
import { ARBOLES_COLOSALES, CEDRO_PARED, fibonacciDirs, wallTree, type ColossalTree, type V3 } from "./arboles-colosales";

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
 * do them (data/campus.ts CAMPUS_IN_S1). Since D43 (T51) each floor floats in a glass sphere round the middle
 * (data/pisos-esfera.ts); since D42 there are no carpets: everyone flies, in and out of each sphere by its door
 * (domain/vuelo-esferas.ts). Everything here is ficción (the hall, the trees) holding real rooms.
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
  /** Where the cedars' crowns begin over (the carpets' sky way until D42: data/arboles-colosales.ts), m. */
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
 * THE WATER OF THE SHIP, the whole sphere (D60, T60, Berón 2026-12-11: «vas a llenar la nave de agua, de modo que las
 * esferas de sistema solar y pisos serían burbujas de agua donde se puede entrar para respirar»; before, D23 and D36: the
 * lower half, a clear lake): clear water half a metre inside its wall (a round water: walk.ts Water.ball), from pole to
 * pole, less its bubbles of air (`aire`: each floor's sphere, filled in by buildHollow, and the solar system's, moved
 * by the scene: data/agua-nave.ts). Out of them one swims (or flies in the water with «Volar»); in them one breathes,
 * walks and flies.
 */
export function lakeWaters(aire: readonly Ball[] = []): Water[] {
  const R = NAVE.r;
  return [{ id: "lago-montana", x0: HOLLOW.x - R, x1: HOLLOW.x + R, z0: HOLLOW.z - R, z1: HOLLOW.z + R, yBottom: NAVE.nadirY, yTop: NAVE.apexY, area: "entrenamiento:lago", ball: { x: HOLLOW.x, y: NAVE.waistY, z: HOLLOW.z, r: R - 0.5 }, air: aire }];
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
  /** Its height over the lake (its sphere's floor: the NBL's pool, 12 m deep, hangs in the glass bowl under it), m. */
  readonly y: number;
  /** Its columns, west to east: each its rows of rooms (first against the wall), each row its rooms side by side. */
  readonly cols: readonly (readonly (readonly string[])[])[];
}
export const SPECIAL_FLOOR: SpecialFloorDef = {
  id: "astronautas:piso-especial",
  tower: "astronautas",
  label: "Centro de entrenamiento",
  desc: "El piso especial del entrenamiento de astronautas, bajo el centro de Saturno, en su cristal: todas sus salas reales en una plataforma de acero, sin margen vacío",
  // On Saturn's middle terrace (data/pisos-esfera.ts ESFERAS_PISO; D108, T83: before, in a sphere of its own up to the north).
  y: sueloEsfera(ESFERAS_PISO.find((d) => d.especial)!),
  cols: [
    [["nbl"], ["simulador-dragon", "simulador-lm", "robotica"]],
    [["centrifuga"], ["medico"]],
    [["svmf"], ["supervivencia"]],
    [["control"], ["gimnasio"], ["trajes"]],
  ],
};
/**
 * D119 (T95), T91: the 3 keeps, of the special floor, only the suit-up room (post 13, the launch day's first step) and the
 * gym (the crew's daily training, no post): the rooms of the cuartel's ten posts are sanctuary 2's (its «nave» keeps
 * them all). Nuestro.
 */
export const SALAS_ESPECIAL_S3: readonly string[] = ["gimnasio", "trajes"];
/** Its name in the 3 (T91): what is left of it. */
const SF_LABEL_S3 = "Gimnasio y sala de trajes";
/** The special floor as the 3 builds it: its columns with only `SALAS_ESPECIAL_S3`. */
export const especialDelS3 = (def: SpecialFloorDef): SpecialFloorDef => ({
  ...def,
  cols: def.cols.map((col) => col.map((row) => row.filter((id) => SALAS_ESPECIAL_S3.includes(id))).filter((row) => row.length)).filter((col) => col.length),
});
/** The walkways of the special floor: between rooms, along the wall, at its ends and in front (its station's), m (ours). */
export const SPECIAL = { gap: 3, back: 4, end: 3, front: 6 } as const;
/**
 * WHERE THE CEDARS STOOD (T37–T46): one for each building, at half the equator's radius (`TREE_RADIUS_M`, 512,5 m), at
 * its azimuth (degrees from east towards north, +z), with a gap to the south. Since D44 (T52) the cedars are born from
 * the wall (`colossalTrees`); their roots afloat with their carpet stations went with D42 (T51): the spots stay only as
 * the buildings' places on the plan.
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
 * axis than `rMin` (since D79, T68: the special floor's sphere up to the north; the rest are inside the Sun, and the solar
 * system reaches 985 m from the middle: with the cedars back, `core` would have to grow). `negro`: the black hole and the
 * solar system (T50: within ~500 m of the axis, in the lower half). `reservas`: the gates' view of the comb (the south,
 * also free of floors' spheres; the floors born from the wall went to their spheres with T51).
 */
export const MARCO = {
  core: 790,
  pisos: { y0: 280, y1: 680, rMin: 715 },
  negro: { y1: 35, rMax: 520 },
  reservas: [
    { id: "compuertas", az: -90, half: 18, y0: -40, y1: 230, why: "la vista desde las compuertas al panal (T25) y sus túneles" },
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
  // D56 (T57): none for now (ARBOLES_COLOSALES.activos puts them back).
  if (!ARBOLES_COLOSALES.activos) return (hallTrees = []);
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
/**
 * A building of the hall is no tree (T52: the cedars are on the wall; T51: its floors in their spheres, no root afloat
 * with a carpet station since D42): sanctuary 1's buildTowers gets nothing to build for it (its foot's landing, empty).
 */
const noTree = (t: { readonly x: number; readonly z: number }): BareTree => ({ solids: [], top: NAVE.apexY + 10, foot: { x: t.x, z: t.z, landing: { x0: t.x, x1: t.x, z0: t.z, z1: t.z } } });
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

/** The plan of a layout's hall. */
export const hollowPlan = (L: { readonly hollow: HollowPlan }): HollowPlan => L.hollow;

/** What the mountain's builder offers (data/layout.ts Builder). */
export interface HollowBuilder {
  /** `pasable`: walked on, but flying she goes through it (D108: the glass of the solar system's terraces). */
  floor(area: string, y: number, r: Rect, id?: string, pasable?: boolean): void;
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

/**
 * A place of the hall one flies from and lands on (D42, T51: no carpet stations; everyone flies): a floor's landing inside
 * its sphere's door (or its ring's front), a tunnel's edge. Its way point is a `fly` point (domain/route.ts).
 */
export interface EntradaVuelo {
  readonly id: string;
  readonly area: string;
  readonly tower: string;
  readonly building: string;
  readonly label: string;
  readonly kind: "piso" | "anillo" | "cima" | "especial" | "tunel" | "despegue" | "nube";
  readonly x: number;
  readonly y: number;
  readonly z: number;
  /** Out of its sphere's door (or the tunnel, into the hall), on the plan. */
  readonly out: { readonly x: number; readonly z: number };
  readonly point: string;
  /** The sphere it is in (its floor's id), if any. */
  readonly esfera?: string;
}
/** A floor's sphere as built: its data, its glass and door (domain/vuelo-esferas.ts) and its floor's height. */
export interface EsferaPiso {
  readonly def: EsferaPisoDef;
  readonly burbuja: Burbuja;
  readonly suelo: number;
  readonly label: string;
}

/** A gate of the mountain: its two sides (outside on the face, inside on its dock in the hall) and their way points. */
export interface MountainGate {
  readonly id: string;
  readonly label: string;
  readonly out: { readonly x: number; readonly y: number; readonly z: number; readonly point: string };
  readonly in: { readonly x: number; readonly y: number; readonly z: number; readonly point: string };
}

/**
 * WHERE SANCTUARY 3'S FLOORS ARE (D61, D62, 2026-12-11): «nave», each in its glass sphere in the hall inside the mountain
 * (data/pisos-esfera.ts: the hall goes to sanctuary 2, D61); «nubes», each on its own cloud in the 3's sky, with no hall,
 * no gates and no tunnels (data/pisos-nube.ts, D62).
 */
export type EscenaPisos = "nave" | "nubes";

export interface HollowPlan {
  /** Where the floors are (D62): in the hall's spheres or on the clouds. */
  readonly escena: EscenaPisos;
  /** The middle the floors are round (the hall's, or the ring of clouds'), on the plan. */
  readonly centro: { readonly x: number; readonly z: number };
  /** Where flights among the floors may go (domain/vuelo-esferas.ts Recinto): the hall's sphere, or the clouds' sky. */
  readonly recinto: Recinto;
  /** The way point the campus's helipad is joined to: the south gate's mouth (nave) or the take-off to the clouds (nubes). */
  readonly acceso: string;
  readonly trees: readonly PlacedTree[];
  /** Where one flies from and lands (D42: no carpets). */
  readonly entradas: readonly EntradaVuelo[];
  /** The floors' glass spheres round the middle (D43). */
  readonly esferas: readonly EsferaPiso[];
  /** What a flight goes round (domain/vuelo-esferas.ts): the spheres and, at the middle, the comb (a ball round its box). */
  readonly obstaculos: readonly Burbuja[];
  /**
   * The bubbles of air of the ship's water (D60; walk.ts Water.air, the same array): the floors' spheres, then whatever
   * the scene adds and moves (the solar system's spheres: data/agua-nave.ts).
   */
  readonly aire: Ball[];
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
 * The special floor laid out in its own frame (its back along z = 0, its front, where its rooms open, towards −z; D43,
 * T51: in its sphere, its front to the hall's middle): its columns of rooms, its platform's pieces (one a column, with
 * half the walkway to the next) and their bounding square.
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
    const face = 0;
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
 * (she walks, swims and flies there).
 */
export const RING = { n: Math.ceil((1080 * INNER_HALF) / 1025), half: 8, y0: -3 } as const;
/**
 * THE SPHERE'S WALL AS SOLIDS (D36): from just under the lake's surface to over RING_TOP_M, where the wall is nearly
 * upright, a ring of square boxes just outside the sphere (each touches it at most: none goes into the hall),
 * overlapping so nothing passes between them; cut where each gate's tunnel comes through (its concrete walls, solid,
 * close it beside). Over RING_TOP_M the roof holds her (ceilingAt); under the lake,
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

/** How far rectangles reach from `c` along the unit `out`, m (their farthest corner's projection). */
export function extentAlong(rs: readonly Rect[], c: { readonly x: number; readonly z: number }, out: { readonly x: number; readonly z: number }): number {
  return Math.max(0, ...rs.flatMap((r) => [r.x0, r.x1].flatMap((x) => [r.z0, r.z1].map((z) => (x - c.x) * out.x + (z - c.z) * out.z))));
}
/** A floor's landing on a molino (D139): on the floor itself, 4 m in from its outer edge along `out` (or further in, onto one of its rectangles). */
export function rellanoEnPiso(rs: readonly Rect[], c: { readonly x: number; readonly z: number }, out: { readonly x: number; readonly z: number }, ext: number, y: number): { x: number; y: number; z: number } {
  for (let k = ext - 4; k > 0; k -= 2) {
    const p = { x: c.x + out.x * k, z: c.z + out.z * k };
    if (rs.some((r) => p.x > r.x0 + 0.5 && p.x < r.x1 - 0.5 && p.z > r.z0 + 0.5 && p.z < r.z1 - 0.5)) return { ...p, y };
  }
  return { x: c.x, y, z: c.z };
}
/** The unit along the plan's axes nearest to (x, z). */
const ejeDe = (x: number, z: number): { x: number; z: number } => (Math.abs(x) >= Math.abs(z) ? { x: Math.sign(x) || 1, z: 0 } : { x: 0, z: Math.sign(z) || 1 });

/**
 * D139 (T106): every floor of the kingdom as its «sphere» (EsferaPisoDef: where it is, where its landing looks) taken from
 * where its molino built it (sanctuary 1's floors on their trunk's faces, the crown on the trunk's top): its middle, its
 * floor's height and its outward side (away from its trunk; the crown's, away from the ring's middle). The special
 * floor (its plan's rectangle `sfRect`) goes on the Entrenamiento molino's free slot: its third level, its south face
 * (side 2), from the trunk's west face eastwards as sanctuary 1's floors. FICCIÓN (nuestro).
 */
export function defsDelReino(TL: TowersLayout, H: { readonly x: number; readonly z: number }, sfRect: Rect): EsferaPisoDef[] {
  const hondo = NUBE_PISO.hondo;
  const at = (id: string, tower: string, c: { x: number; z: number }, y: number, out: { x: number; z: number }, extra: Partial<EsferaPisoDef>): EsferaPisoDef => ({
    id,
    tower,
    az: (Math.atan2(c.z - H.z, c.x - H.x) * 180) / Math.PI,
    rH: Math.hypot(c.x - H.x, c.z - H.z),
    y: y + hondo,
    hondo,
    mira: (Math.atan2(out.z, out.x) * 180) / Math.PI,
    ...extra,
  });
  const defs: EsferaPisoDef[] = [];
  for (const t of TL.towers) {
    TL.areas
      .filter((a) => a.id.startsWith(`${t.id}:piso-`) && /:piso-\d+$/.test(a.id))
      .forEach((a) => {
        const f = TL.world.floors.find((q) => q.id === a.id)!;
        const c = { x: (f.x0 + f.x1) / 2, z: (f.z0 + f.z1) / 2 };
        defs.push(at(a.id, t.id, c, f.y, ejeDe(c.x - t.x, c.z - t.z), { piso: Number(a.id.split(":piso-")[1]) - 1 }));
      });
    if (t.cima) defs.push(at(`${t.id}:cima`, t.id, { x: t.x, z: t.z }, t.cima.y, ejeDe(t.x - H.x, t.z - H.z), { cima: true }));
  }
  const e = TL.towers.find((t) => t.id === "entrenamiento")!;
  const OH = TRUNK_HALF + TREE.wall.value;
  const w = sfRect.x1 - sfRect.x0;
  const d = sfRect.z1 - sfRect.z0;
  const y = ESCALA_MOLINO.primerPisoReino + 2 * TREE.levelGap.value;
  defs.push(at(SPECIAL_FLOOR.id, SPECIAL_FLOOR.tower, { x: e.x - OH + w / 2, z: e.z - OH - d / 2 }, y, { x: 0, z: -1 }, { especial: true }));
  return defs;
}

/** The pieces of sanctuary 1's scene that were its carpets (D42, T51: none in sanctuary 3). */
const CARPET_MODELS = new Set(["estacion-alfombras", "res-alfombras"]);

/**
 * Builds the inside of the mountain: the hall and its lake, the gates (outside on the face, inside on their tunnels'
 * edges), sanctuary 1's buildings with each floor in its glass sphere round the middle (data/pisos-esfera.ts, D43) and the
 * training's special floor in its own (each room through `buildRoom`, which builds it and carries it to its place), the
 * campus's services on sanctuary 1's floors, the pupa, and the places one flies from and lands on (no carpets: D42; no
 * Starship: Berón 2026-11-28, «retira la nodriza»).
 */
export function buildHollow(b: HollowBuilder, k: number, size: (id: string) => RoomSize, room: (id: string) => RoomDef, buildRoom: (id: string, at: { x: number; y: number; z: number }) => void, heliHalf: number, escena: EscenaPisos = "nave"): HollowPlan {
  const N = NAVE;
  // D62: on the clouds the floors are round the ring of clouds' middle, in the 3's sky; in the hall, round its middle.
  const nubes = escena === "nubes";
  const H = nubes ? { ...HOLLOW, x: CENTRO_NUBES.x, z: CENTRO_NUBES.z } : HOLLOW;
  // D65 (T65): in the ship, one more bubble, the plant that keeps sanctuary 2 alive (data/fondo-marino.ts).
  let DEFS: readonly EsferaPisoDef[] = nubes ? [] : [...ESFERAS_PISO, PLANTA_S2.def];
  const C = BIOME_ISLAND.centre.value;
  const pt = (id: string) => b.points.find((p) => p.id === id)!;
  const setPoint = (id: string, extra: Partial<WayPoint>) => {
    const i = b.points.findIndex((p) => p.id === id);
    (b.points as WayPoint[])[i] = { ...b.points[i]!, ...extra };
  };
  // ── The hall: its lake over the whole floor, its walls (solid) ──
  const ih = N.half - 0.5;
  // The bubbles of air of the ship's water (D60): the floors' spheres below; the solar system's, the scene's (agua-nave.ts).
  const aire: Ball[] = [];
  if (!nubes) for (const w of lakeWaters(aire)) b.water(w);
  // The sphere's wall near the lake, held by a ring of solids (sphereRing), open where the gates' tunnels come through it;
  // over it, the roof (ceilingAt).
  const T = GATE_TUNNEL.value;
  const tunnelTop = GATE_H_M + T.clear;
  if (!nubes) for (const q of sphereRing()) b.solid(q);

  // ── The tree-buildings: sanctuary 1's as they are, each floor in its sphere round the middle (data/pisos-esfera.ts),
  // and the training ones; every tree a colossal cedar (data/arboles-colosales.ts): a tree, not a building. No carpet
  // stations (D42), no braces (nothing holds a floor in its sphere but its glass floor). ──
  // D139 (T106): in the 3 (the kingdom) every building is a molino-árbol with its trunk, its floors on its faces as in
  // sanctuary 1 (their braces too), the west face kept for its rotor (data/molinos-arbol.ts especsReino); cut where the
  // kingdom ends (their bases are on the sea, 40 km down).
  const specs = nubes ? especsReino() : naveTowers();
  // Each building is no tree here: its floors are in their spheres, the cedars on the wall (T52), and since D42 no root
  // afloat with a carpet station where its tree stood (FloorPlacer.bare: nothing).
  // (In the kingdom no branches nor orchard tips, as since D62: their tips would reach the rotor's disc.)
  const TL0 = buildTowers(specs, k, undefined, { carpets: false, placer: nubes ? { noBranches: true } : placerEsferas(H.x, H.z, noTree, DEFS) });
  const TL: TowersLayout = nubes
    ? recorteReino({ ...TL0, instances: TL0.instances.filter((i) => !CARPET_MODELS.has(i.model)) }, ESCALA_MOLINO.corteReino)
    : {
        ...TL0,
        world: { ...TL0.world, floors: TL0.world.floors.filter((f) => !f.area.startsWith("raiz:")) },
        areas: TL0.areas.filter((a) => !a.id.startsWith("raiz:")),
        towers: TL0.towers.map((t) => ({ ...t, braces: [] })),
        instances: TL0.instances.filter((i) => !CARPET_MODELS.has(i.model)),
      };
  // The cedars of the wall stand in the way near the lake (their trunks: swimming, flying).
  if (!nubes) for (const t of colossalTrees()) for (const q of t.solids) b.solid(q);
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
    // The ice at a trunk's foot (sanctuary 1's `<tower>:tronco`), its black deck (`base:<tower>`) and a cedar's root are
    // the tree's foot on the lake: its area (PX-49: the sign says it).
    const area = f.area.endsWith(":tronco") ? `entrenamiento:${f.area.slice(0, -":tronco".length)}:pie` : f.area.startsWith("base:") ? `entrenamiento:${f.area.slice("base:".length)}:pie` : f.area.startsWith("raiz:") ? `entrenamiento:${f.area.slice("raiz:".length)}:pie` : f.area;
    b.floor(area, f.y, { x0: f.x0, x1: f.x1, z0: f.z0, z1: f.z1 }, f.id);
    s1Floors.add(f.id);
  }
  for (const w of TL.world.waters) b.water(w);
  for (const s of TL.world.solids) b.solid(s);
  const towerLabel = new Map(TL.towers.map((t) => [t.id, t.building]));

  // ── The special floor of the training, in its sphere to the north: its platform of steel made of its rooms ──
  const SF = SPECIAL_FLOOR;
  // In the 3 (D119, T91) only the suit-up room and the gym: the cuartel's rooms are the 2's.
  const sfPlan = specialFloorPlan(nubes ? especialDelS3(SF) : SF, size);
  // D139 (T106): in the kingdom each floor's place comes from its molino (its landing on its outer edge), and the
  // special floor hangs from the Entrenamiento molino's free slot (its third level, south face).
  if (nubes) DEFS = defsDelReino(TL, H, sfPlan.rect);
  const sfDef = DEFS.find((d) => d.especial)!;
  // Its floor's height: its sphere's (SPECIAL_FLOOR.y, in the hall) or its cloud's top.
  const sfY = sueloEsfera(sfDef);
  const sfC = centroEsfera(sfDef, H.x, H.z);
  const off = { x: sfC.x - (sfPlan.rect.x0 + sfPlan.rect.x1) / 2, z: sfC.z - (sfPlan.rect.z0 + sfPlan.rect.z1) / 2 };
  const shift = (r: Rect): Rect => ({ x0: off.x + r.x0, x1: off.x + r.x1, z0: off.z + r.z0, z1: off.z + r.z1 });
  const sfRect = shift(sfPlan.rect);
  const sfPieces = sfPlan.pieces.map(shift);
  const sfRooms = sfPlan.rooms.map((r) => ({ ...r, x: off.x + r.x, z: off.z + r.z, rect: shift(r.rect) }));
  for (const r of sfRooms) buildRoom(r.id, { x: r.x, y: sfY, z: r.z });
  for (const piece of sfPieces) {
    for (const q of subtractAll(piece, sfRooms.map((r) => r.rect))) {
      b.floor(SF.id, sfY, q);
      b.block("plataforma-especial", { ...q, y0: sfY - 0.5, y1: sfY - 0.02 }, false);
    }
  }
  const sfBuilding = towerLabel.get(SF.tower) ?? SF.tower;

  // ── D65 (T65): the plant of sanctuary 2's self-sufficiency, a floor of 40 × 40 m in a bubble of its own (data/fondo-marino.ts):
  // sanctuary 1's crops, spirulina and compost (drawn by its scene, as its floors' things) and the ISS racks (the scene's) ──
  const planta = nubes ? undefined : buildPlantaS2(b, TL.instances as Instance[], H, { x: H.x, y: N.waistY, z: H.z, r: N.r });

  // ── The spheres (D43): each sized to hold its floor (and its ring, or the crown's castles), with its glass floor round
  // it, its rim of glass and its door to the middle; inside the door, the landing one flies to ──
  const esferas: EsferaPiso[] = [];
  const entradas: EntradaVuelo[] = [];
  for (const d of DEFS) {
    const c = centroEsfera(d, H.x, H.z);
    const y = sueloEsfera(d);
    const own = d.especial ? sfPieces : b.floors.filter((f) => f.area === d.id || f.area.startsWith(`${d.id}:`));
    if (!own.length) continue;
    // On a molino (D139): no glass nor deck; the ball reaches just past the floor's outer edge (its door, the side one
    // lands on, and its porch outside it).
    const holes = own.filter((f) => !("y" in f) || Math.abs((f as Floor).y - y) < 0.05);
    const ext = nubes ? extentAlong(holes, c, haciaDonde(d)) : 0;
    const bub = burbujaPiso(d, nubes ? Math.hypot(ext + 2, d.hondo) : radioPara(esquinaMasLejos(own, c.x, c.z), d.hondo), H.x, H.z);
    // Its glass floor, less the floor it holds at its height (none on a molino).
    const deck = nubes ? [] : cubierta(bub, y, holes);
    // D108 (T83), D126 (T98): in a sphere of the solar system its deck is its own glass (no terraces): flying, she goes through it.
    const enEsfera = !nubes && sinBurbujaPropia(d);
    deck.forEach((q, i) => b.floor(d.id, y, q, `${d.id}:cubierta-${i}`, enEsfera));
    // A bubble of air (D59, D60): no glass that stops (its rim of glass, retired), in and out anywhere; round a cloud's
    // top, nothing: its edge stops her as an island's (dropLimit). D95, D108: in a sphere of the solar system, none of its
    // own: it breathes the sphere's air.
    if (!enEsfera && !nubes) aire.push({ ...bub.c, r: bub.r });
    const building = towerLabel.get(d.tower) ?? (d.id === PLANTA_S2.def.id ? PLANTA_S2.label : d.tower);
    const label = d.especial ? `${sfBuilding} · ${nubes ? SF_LABEL_S3 : CUARTEL_S2.label}` : TL.areas.find((a) => a.id === d.id)?.label ?? (d.id === PLANTA_S2.def.id ? PLANTA_S2.label : d.id);
    esferas.push({ def: d, burbuja: bub, suelo: y, label });
    const r = nubes ? rellanoEnPiso(holes, c, haciaDonde(d), ext, y) : rellano(bub, y);
    const point = b.point(`${d.id}:rellano`, r.x, y, r.z);
    setPoint(point, { fly: d.id });
    entradas.push({ id: d.id, area: d.id, tower: d.tower, building, label, kind: d.especial ? "especial" : d.cima ? "cima" : "piso", x: r.x, y, z: r.z, out: bub.puerta.out, point, esfera: d.id });
    // Its ring (8 m over the floor, sanctuary 1's U): reached flying inside the sphere, landing on its front.
    const ringArea = `${d.id}:anillo`;
    const front = b.floors.find((f) => f.id === `${ringArea}-frente`);
    if (front) {
      const p = b.point(`${ringArea}:rellano`, (front.x0 + front.x1) / 2, front.y, (front.z0 + front.z1) / 2);
      setPoint(p, { fly: ringArea });
      entradas.push({ id: ringArea, area: ringArea, tower: d.tower, building, label: TL.areas.find((a) => a.id === ringArea)?.label ?? ringArea, kind: "anillo", x: (front.x0 + front.x1) / 2, y: front.y, z: (front.z0 + front.z1) / 2, out: bub.puerta.out, point: p, esfera: d.id });
    }
  }
  const entradaDe = (area: string) => entradas.find((e) => e.area === area);

  // The ways across a floor (domain/floor-way.ts): round the furniture standing on it, never through it.
  let wn = 0;
  const level = (y: number, box: Rect) => ({
    floors: b.floors.filter((f) => Math.abs(f.y - y) < 0.05 && overlaps(f, box, 3)),
    // K3: a step up (a castle's stairs on the crown) is gone round as well: walking on would climb it.
    things: [...b.solids.filter((s) => s.y0 < y + 1.6 && s.y1 > y + 0.3 && overlaps(s, box, 3)), ...b.floors.filter((f) => f.y > y + 0.3 && f.y < y + 1.6 && overlaps(f, box, 3)).map((f) => ({ x0: f.x0, x1: f.x1, z0: f.z0, z1: f.z1, y0: y, y1: f.y }))],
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
  // (Its floor alone: not the sphere's floor of glass round it.)
  const areaBox = (area: string): Rect | undefined => {
    const fs = b.floors.filter((f) => f.area === area && !f.id.includes(":cubierta-"));
    if (!fs.length) return undefined;
    return { x0: Math.min(...fs.map((f) => f.x0)), x1: Math.max(...fs.map((f) => f.x1)), z0: Math.min(...fs.map((f) => f.z0)), z1: Math.max(...fs.map((f) => f.z1)) };
  };

  // The buildings' places (their trees are on the wall since T52; their roots afloat and their carpet stations went
  // with D42, T51).
  const trees: PlacedTree[] = TL.towers.map((t) => ({ def: { id: t.id, label: t.building }, x: t.x, z: t.z, top: t.column ?? t.cima?.y ?? t.rootHeight }));

  // Sanctuary 1's floors, rings and crown in Áreas (each by its landing in its sphere).
  for (const a of TL.areas) {
    if (!a.entry) continue;
    const e = entradaDe(a.id);
    const box = areaBox(a.id);
    if (!e || !box) continue;
    const building = towerLabel.get(a.link?.tower ?? a.id.split(":")[0]!) ?? a.building ?? "";
    b.area({
      id: a.id,
      island: "entrenamiento",
      label: a.label,
      desc: nubes ? `${a.desc} (${building}, del santuario 1 tal cual, en su molino-árbol con la hélice en la cara oeste; a ${Math.round(a.y)} m de la escena, ~40 km)` : `${a.desc} (${building}, del santuario 1 tal cual, en su esfera de cristal; a ${Math.round(a.y - H.lakeTop)} m sobre el lago)`,
      reality: "ficcion",
      centre: { x: (box.x0 + box.x1) / 2, y: a.y + 1, z: (box.z0 + box.z1) / 2 },
      half: { x: (box.x1 - box.x0) / 2, y: 1, z: (box.z1 - box.z0) / 2 },
      point: e.point,
      floorY: a.y,
      tower: { id: a.link?.tower ?? a.id.split(":")[0]!, label: building },
    });
  }
  // The special floor in Áreas, and the way from its landing to each room's door.
  const sfE = entradaDe(SF.id)!;
  const sfP = sfE.point;
  b.area({ id: SF.id, island: "entrenamiento", label: `${sfBuilding} · ${nubes ? SF_LABEL_S3 : CUARTEL_S2.label}`, desc: `${nubes ? SF.desc.replace("en su esfera de cristal al norte", "colgado de la cara sur del molino-árbol de Entrenamiento") : SF.desc}, a ${Math.round(sfY - H.lakeTop)} m sobre ${nubes ? "el mar" : "el lago"}: ${sfRooms.map((r) => room(r.id).label).join(", ")}`, reality: "ficcion", centre: { x: (sfRect.x0 + sfRect.x1) / 2, y: sfY + 1, z: (sfRect.z0 + sfRect.z1) / 2 }, half: { x: (sfRect.x1 - sfRect.x0) / 2, y: 1, z: (sfRect.z1 - sfRect.z0) / 2 }, point: sfP, floorY: sfY, tower: { id: SF.tower, label: sfBuilding } });
  const sfBox = { x0: Math.min(sfRect.x0, sfE.x), x1: Math.max(sfRect.x1, sfE.x), z0: Math.min(sfRect.z0, sfE.z), z1: Math.max(sfRect.z1, sfE.z) };
  for (const r of sfRooms) {
    if (!walkWay(SF.id, sfP, `entrenamiento:${r.id}:fuera`, sfBox)) b.link(sfP, `entrenamiento:${r.id}:fuera`);
    const i = b.areas.findIndex((q) => q.id === `entrenamiento:${r.id}`);
    if (i >= 0) (b.areas as AreaDef[])[i] = { ...b.areas[i]!, floorY: sfY, tower: { id: SF.tower, label: sfBuilding } };
    for (const q of b.areas) if (q.id.startsWith(`entrenamiento:${r.id}-`) && !q.tower) (b.areas as AreaDef[])[b.areas.indexOf(q)] = { ...q, tower: { id: SF.tower, label: sfBuilding } };
  }

  // ── The campus's services on sanctuary 1's floors, at its furniture (data/campus.ts CAMPUS_IN_S1) ──
  const used = new Set<number>();
  for (const [rid, cfg] of Object.entries(CAMPUS_IN_S1)) {
    const r = room(rid);
    const st = entradaDe(cfg.area);
    const fbox = areaBox(cfg.area);
    const s1Area = TL.areas.find((a) => a.id === cfg.area);
    if (!st || !fbox || !s1Area) continue;
    const box = { x0: Math.min(fbox.x0, st.x), x1: Math.max(fbox.x1, st.x), z0: Math.min(fbox.z0, st.z), z1: Math.max(fbox.z1, st.z) };
    const roomArea = `entrenamiento:${rid}`;
    let first: { x: number; z: number; point: string } | undefined;
    for (const m of r.machines) {
      const model = cfg.at[m.id];
      if (!model) continue;
      // The piece on the floor's own level, nearest its landing (a free bunk for her bed).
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
    b.area({ id: roomArea, island: "entrenamiento", label: r.label, desc: `En ${s1Area.label.toLowerCase()} de ${st.building}, el piso del santuario 1 que lo hace, tal cual: ${r.machines.map((m) => m.what.split(":")[0]!.toLowerCase()).join("; ")}`, reality: "real", centre: { x: first.x, y: st.y + 1.5, z: first.z }, half: { x: 4, y: 1.5, z: 4 }, point: first.point, floorY: st.y, tower: { id: st.tower, label: st.building } });
  }

  // ── The gates: steel doors on the mountain's south face; each opens on its tunnel's edge inside the hall ──
  const gateList: MountainGate[] = [];
  // D62: on the clouds, no gates nor tunnels (nothing inside the mountain any more).
  for (const g of nubes ? [] : gates()) {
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
    // along the wall as on the face), and its edge over the lake.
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
    b.area({ id: tArea, island: "entrenamiento", label: `Túnel de la ${g.label.toLowerCase()}`, desc: `Un túnel de ${T.length} m por dentro de la montaña, de ${Math.round(2 * half)} × ${Math.round(tunnelTop)} m como su compuerta, con luces en el techo: de la compuerta a su borde sobre el lago de la nave, de donde se sale volando`, reality: "ficcion", centre: { x: ix, y: tunnelTop / 2, z: (t0 + wall) / 2 }, half: { x: half, y: tunnelTop / 2, z: T.length / 2 }, point: inP, floorY: 0 });
    // Its sill: the tunnel's floor 1,2 m past the wall, over the lake's edge (off it she drops into the water, and climbs
    // back onto it from the water).
    b.floor(tArea, 0, { x0: ix - half, x1: ix + half, z0: wall, z1: wall + LIP_M }, `${tArea}:umbral`);
    b.block("suelo-tunel", { x0: ix - half, x1: ix + half, z0: wall, z1: wall + LIP_M, y0: -1.2, y1: -0.02 }, false);
    // Its edge, where it opens on the hall (D14: no dock; D42: no carpet station): where one takes off into the hall and
    // lands coming back; past it, the lake.
    const edge = { x: ix, z: wall - 3 };
    const edgeP = b.point(`${tArea}:borde`, edge.x, 0, edge.z);
    if (!walkWay(tArea, inP, edgeP, { x0: ix - half, x1: ix + half, z0: t0, z1: wall })) b.link(inP, edgeP);
    setPoint(edgeP, { fly: tArea });
    entradas.push({ id: tArea, area: tArea, tower: `compuerta-${g.id}`, building: g.label, label: g.label, kind: "tunel", x: edge.x, y: 0, z: edge.z, out: { x: 0, z: 1 }, point: edgeP });
    gateList.push({ id: g.id, label: g.label, out: { x, y: gy, z: z - 1.5, point: outP }, in: { x: ix, y: 0, z: t0 + 2.5, point: inP } });
  }

  // The plant's machines (each with its challenge) and its areas, and the entrance's (D65).
  if (planta) plantaEnAreas(b, planta, { x: H.x, y: N.waistY, z: H.z, r: N.r }, entradas, entradaDe, walkNear, areaBox);
  // D119 (T95): in the ship the special floor is the 2's Cuartel de entrenamiento; its post 6 in the water beside it.
  if (!nubes) cuartelAguaEnAreas(b, walkNear, { x: (sfRect.x0 + sfRect.x1) / 2, z: (sfRect.z0 + sfRect.z1) / 2 }, [...aire, ...Object.values(ESFERAS_CON_PISOS).map((e) => ({ x: H.x + e.c.x, y: e.c.y, z: H.z + e.c.z, r: e.radio }))], { x: H.x, y: N.waistY, z: H.z, r: N.r });

  // ── The bee's comb at the hall's middle (data/pupa-abeja.ts); no deck under it (D34): its lookout is the south tunnel's edge ──
  // (On the clouds, D62, the comb stays in the hall, which goes with the bee to sanctuary 2 (D61): its lookout is a
  // point of its own there, joined to nothing of the 3.)
  const south = gateList.find((g) => g.id === "sur") ?? gateList[0];
  const lookFrom = south ? `entrenamiento:compuerta-${south.id}:tunel:borde` : b.point("entrenamiento:pupa:nave", HOLLOW.x, 0, gateWallZ(HOLLOW.x) - 3);
  const lookX = south?.in.x ?? HOLLOW.x;
  // D64 (T65): on the clouds the bee is born in her sphere (D120; her cloud until then) (data/pisos-nube.ts NUBE_ABEJA: in the crown round the summit since D73), seen from
  // the crown's landing (its lookout); in the ship (sanctuary 2) she is no more.
  const cimaNube = nubes ? entradas.find((e) => e.id === "ciencias:cima") : undefined;
  // T101 (D129, D130): in the ship (sanctuary 2), the emblem's (the horseshoe crab, born in the black hole) and the
  // protector's (the kraken) entries in the Mapa (data/emblema-s2.ts).
  if (!nubes) buildEmblemaS2(b, lookFrom, (id, area) => setPoint(id, { fly: area }));
  const pupa = cimaNube ? buildPupa(b, { x: cimaNube.x, y: cimaNube.y, z: cimaNube.z, from: cimaNube.point }, escena) : buildPupa(b, { x: lookX, y: 0, z: gateWallZ(lookX) + LIP_M / 2, from: lookFrom }, escena);

  // ── D62: on the clouds, the take-off from the islands: the mountain's apron, where the south gate's mouth was (its
  // helipad is joined to it, data/layout.ts); from it one flies to every floor's landing and lands back ──
  const sur = gates()[0]!;
  if (nubes) {
    const gy = heightAt(MOUNTAIN.value, sur.x, sur.z - 6) + 0.02;
    const x = C.x + sur.x;
    const z = C.z + sur.z - 6;
    const p = b.point("entrenamiento:despegue", x, gy, z);
    setPoint(p, { fly: "entrenamiento:despegue" });
    b.area({ id: "entrenamiento:despegue", island: "entrenamiento", label: "Despegue a las nubes", desc: "La explanada de la cara sur de la montaña, junto al helipuerto del campus: de aquí se sale volando a los pisos sobre las nubes (y se vuelve)", reality: "ficcion", centre: { x, y: gy + 1, z }, half: { x: 8, y: 1, z: 8 }, point: p, floorY: gy });
    const c = { x: CENTRO_NUBES.x - x, z: CENTRO_NUBES.z - z };
    const h = Math.hypot(c.x, c.z) || 1;
    entradas.push({ id: "entrenamiento:despegue", area: "entrenamiento:despegue", tower: "despegue", building: "Isla de las alturas", label: "Despegue a las nubes", kind: "despegue", x, y: gy, z, out: { x: c.x / h, z: c.z / h }, point: p });
  }

  // ── Flying (D42: everyone flies, no carpets): from each place one takes off to every other, by the way round the
  // spheres and through their doors (domain/vuelo-esferas.ts, planned when flown) ──
  for (let i = 0; i < entradas.length; i++) for (let j = i + 1; j < entradas.length; j++) b.link(entradas[i]!.point, entradas[j]!.point);

  const firstDock = gateList[0]?.in.point ?? entradas[0]!.point;
  if (nubes) {
    const top = Math.max(...esferas.map((e) => e.suelo));
    const R = Math.max(...esferas.map((e) => Math.hypot(e.burbuja.c.x - H.x, e.burbuja.c.z - H.z) + e.burbuja.r));
    b.area({ id: "entrenamiento:nubes", island: "entrenamiento", label: "Los pisos en los molinos-árbol", desc: `${esferas.length} pisos del reino en sus molinos-árbol (D139), cada uno con su hélice en la cara oeste, en un anillo de ${RING_MOLINOS_M} m alrededor de la cumbre (${Math.round(Math.min(...esferas.map((e) => e.suelo)))}–${Math.round(top)} m de la escena): los del santuario 1 tal cual, la cima de Ciencias con sus castillos y el gimnasio con la sala de trajes; se llega volando`, reality: "ficcion", centre: { x: H.x, y: top / 2, z: H.z }, half: { x: R, y: top / 2, z: R }, point: entradaDe("ciencias:cima")?.point ?? firstDock });
  }
  if (!nubes) b.area({ id: "entrenamiento:lago", island: "entrenamiento", label: "Agua de la nave", desc: `La esfera entera, llena de agua transparente de polo a polo (el santuario se sostiene solo; D60): se nada, o se vuela bajo el agua con «Volar»; se respira en las burbujas de aire, la de cada cuerpo del sistema solar (los pisos, en las del Sol y de los cuatro gigantes); la luz viene de todas partes, sin sombras`, reality: "ficcion", centre: { x: H.x, y: (N.apexY + N.nadirY) / 2, z: H.z }, half: { x: ih, y: (N.apexY - N.nadirY) / 2, z: ih }, point: firstDock });
  if (!nubes) b.area({ id: "entrenamiento:montana", island: "entrenamiento", label: "La nave de agua", desc: `La nave excavada bajo el fondo marino (D65), una esfera de ${Math.round(2 * N.r)} m de diámetro llena de agua clara: arriba, la Vía Láctea; en el centro, el Sol, una burbuja de aire de ${Math.round(2 * ESFERAS_CON_PISOS.sol.radio)} m, y a su alrededor los ocho planetas, cada uno en su órbita y en su burbuja de aire, todos quietos; el Sol y los cuatro gigantes guardan los ${esferas.length} pisos del santuario, uno sobre otro en su cristal (sin burbuja propia); abajo, en el polo, Sagitario A*, un velo oscuro que deja ver dentro (se entra y se sale nadando o volando por cualquier punto)${colossalTrees().length ? "; los árboles colosales" : ""}`, reality: "ficcion", centre: { x: H.x, y: (N.apexY + N.nadirY) / 2, z: H.z }, half: { x: ih, y: (N.apexY - N.nadirY) / 2, z: ih }, point: firstDock });

  // ── The campus's helipad: outside, on the apron of the south gate ──
  const heli = { x: C.x + sur.x, y: heightAt(MOUNTAIN.value, sur.x, sur.z - APRON_M) + 0.05, z: C.z + sur.z - APRON_M, half: heliHalf };
  // What a flight goes round: the spheres and, at the middle, the comb (its box as a ball, no door: never flown into) or,
  // without it (D55), the black hole with its disc (data/agujero-negro.ts; D78, T68: at the lower pole).
  const caja = pupaSolid(pupa);
  const sinPuerta = { c: { x: 0, y: -1e6, z: 0 }, r: 0, out: { x: 0, z: 1 } };
  const centro: Burbuja = caja
    ? { id: "panal", c: { x: (caja.x0 + caja.x1) / 2, y: (caja.y0 + caja.y1) / 2, z: (caja.z0 + caja.z1) / 2 }, r: Math.hypot(caja.x1 - caja.x0, caja.y1 - caja.y0, caja.z1 - caja.z0) / 2, puerta: sinPuerta }
    : { id: "agujero-negro", c: { x: H.x, y: N.waistY - AGUJERO_NEGRO_POLO.bajoCentro, z: H.z }, r: AGUJERO_NEGRO_TALLA.alcance, puerta: sinPuerta };
  // (On the clouds, D62, the hall's middle is not in the 3's sky: the floors' clouds alone.)
  // D64, D120 (T94): on the clouds, also the bee's sphere beside the crown of Ciencias (no door: one flies round it).
  const esf = esferaAbeja();
  const nubeAbeja: Burbuja = { id: "esfera-abeja", c: { x: esf.x, y: esf.y, z: esf.z }, r: esf.r + 4, puerta: sinPuerta };
  // D103 (T80): on the clouds, also each floor's cloud body under its bubble (data/pisos-nube.ts cuerposDeNube).
  // D139 (T106): no clouds under the floors any more (they are on their molinos): only the bee's sphere is gone round.
  const obstaculos = nubes ? [...esferas.map((e) => e.burbuja), nubeAbeja] : [...esferas.map((e) => e.burbuja), centro];
  // D73 (T67): round the summit, what would meet the mountain (its ground) or the bee's cloud flies over the summit.
  const recinto: Recinto = nubes ? { c: { x: H.x, y: 0, z: H.z }, r: CIELO_NUBES.r, minY: CIELO_NUBES.minY, crucero: CIELO_NUBES.crucero, suelo: (x, z) => Math.max(0, heightAt(MOUNTAIN.value, x - C.x, z - C.z)) } : RECINTO_VUELO;
  const acceso = nubes ? "entrenamiento:despegue" : `entrenamiento:compuerta-${sur.id}:boca`;
  return { escena, centro: { x: H.x, z: H.z }, recinto, acceso, trees, entradas, esferas, obstaculos, aire, heli, pupa, gates: gateList, s1: TL, s1Floors };
}

/** The floors' spheres, bubbles of air since D60 (domain/vuelo-esferas.ts); on the clouds, none (D62). */
export const burbujas = (L: { readonly hollow: HollowPlan }): readonly Burbuja[] => (L.hollow.escena === "nubes" ? [] : L.hollow.esferas.map((e) => e.burbuja));
/** What a planned flight goes round (domain/vuelo-esferas.ts caminoDeVuelo): the spheres and the comb. */
export const obstaculosVuelo = (L: { readonly hollow: HollowPlan }): readonly Burbuja[] => L.hollow.obstaculos;
/** Where flights inside the hall may go: inside the sphere, all of it water since D60 (domain/vuelo-esferas.ts Recinto). */
export const RECINTO_VUELO = { c: { x: HOLLOW.x, y: NAVE.waistY, z: HOLLOW.z }, r: NAVE.r, minY: NAVE.nadirY + 15 } as const;
/**
 * D62: where the maestros perch and sleep on the clouds (no cedars there): on each floor's cloud, beside its landing
 * (40° round its top from it, 4 m in from its edge: off the floor, never flown over it), one a floor, the crown's first.
 */
export function perchasEnNubes(L: { readonly hollow: HollowPlan }): { x: number; y: number; z: number }[] {
  if (L.hollow.escena !== "nubes") return [];
  const es = [...L.hollow.esferas].sort((a, b) => Number(!!b.def.cima) - Number(!!a.def.cima));
  return es.map((e, i) => {
    const b = e.burbuja;
    const a = Math.atan2(b.puerta.out.z, b.puerta.out.x) + ((i % 2 ? -1 : 1) * 40 * Math.PI) / 180;
    const k = Math.sqrt(Math.max(0, b.r * b.r - (e.suelo - b.c.y) ** 2)) - 4.3;
    return { x: b.c.x + Math.cos(a) * k, y: e.suelo, z: b.c.z + Math.sin(a) * k };
  });
}
/** Where flights among the floors may go in this layout: the hall's sphere, or the clouds' sky (D62). */
export const recintoVuelo = (L: { readonly hollow: HollowPlan }): Recinto => L.hollow.recinto;
/**
 * Is (x, z) where the floors' life is (the maestros at human size, the posts): the hall's scene, or among the clouds
 * (D62, data/pisos-nube.ts)?
 */
export const enLosPisos = (L: { readonly hollow: HollowPlan }, x: number, z: number, y?: number): boolean => (L.hollow.escena === "nubes" ? enLasNubes(x, z, y) : inHallScene(x, z));
