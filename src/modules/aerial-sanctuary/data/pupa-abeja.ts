import type { Rect, Solid } from "../domain/walk";
import type { AreaDef } from "./layout";
import { CELL } from "../domain/abeja";
import { GIANT, HOLLOW, NAVE, ceilingAt, type HollowBuilder } from "./montana";
import { TARIMA } from "./fixtures";
import { INNER_HALF } from "./bioma-island";

/**
 * THE BEE'S CELL AND HER PERCH (Berón 2026-11-26; 2026-12-07: «que se cree en una celda de miel en la punta de la
 * pirámide y que salga desde allí hacia abajo… que luego sea miembro del santuario»; docs/design/pupa-abeja.md). A
 * giant worker cell of wax hangs under the hollow pyramid's apex, mouth down, under Sagittarius A* drawn at the apex
 * (data/cielo-nave.ts): inside it a worker of the Asian honeybee (Apis cerana) lives her real development (domain/
 * abeja.ts), chews out through its cap and flies down to her PERCH, a wooden tarima (data/fixtures.ts TARIMA) at the
 * middle of the island (data/montana.ts ISLE), where she learns and rests as a member of the sanctuary (domain/
 * abeja-miembro.ts). Round the perch, the garden of tree ferns on the island's grass. One walks to the perch across the
 * island and looks up to the cell.
 *
 * Nothing here is a fixed number of the world: the cell takes the room the roof leaves under the apex (the 30 m the
 * sky keeps free: data/cielo-nave.ts SKY.apexFreeM) with the proportions of a real worker cell (~4,5 mm wide, ~11 mm
 * deep: CELL), and its bee is as long as that allows (ficción, like the octopus's egg of sanctuary 1's globe); the
 * perch takes the room the campus leaves at the hollow's middle (its floors, trunks and decks), as wide as her stance.
 */
export const PUPA_AREA = "entrenamiento:pupa";
export const PUPA_POINT = `${PUPA_AREA}:mirador`;

/** Its rules (ours). */
export const PUPA_RULES = {
  /** The cell's corner radius at most, and at least (else the apex has no room: the test says so), m. */
  maxR: 22,
  minR: 10,
  /** The room kept free under the apex for the cell (as data/cielo-nave.ts SKY.apexFreeM, which the test compares), m. */
  apexFree: 30,
  /** Air kept between the cell's top corners and the roof's faces, m. */
  roofClear: 3,
  /** Air kept between the perch's edge and anything else (the carpets' 2 m and more), m. */
  clear: 8,
  /** The perch's half width, a share of her length: her legs stand ~0,6 of her length apart (ours, from photos). */
  stance: 0.3,
  /**
   * The garden round the perch, m wide (Berón 2026-11-28: «alrededor de la abeja se puede poner la tierra junto a los
   * helechos gigantes»; then «el terreno… debería ser de hierba»): the island's grass, its tree ferns in
   * data/plantas-nave.ts.
   */
  island: 16,
} as const;
/** The garden round the pupa (the island's grass, with the tree ferns). */
export const PUPA_GARDEN_AREA = `${PUPA_AREA}-jardin`;

/** The cell under the apex (its mouth down): where it hangs and its size. */
export interface CeldaPlan {
  /** Its axis on the plan, world m. */
  readonly x: number;
  readonly z: number;
  /** Its bottom (the base, up, where the egg is laid) and the roof at the apex, where its wax stalk hangs from, world m. */
  readonly top: number;
  readonly apexY: number;
  /** Its corner radius (a hexagon) and its depth: its length down to its mouth. */
  readonly r: number;
  readonly h: number;
  /** The bee's adult length here (the cell's proportions: CELL). */
  readonly beeLength: number;
}

export interface PupaPlan {
  /** The perch's middle on the plan, world m (under the cell). */
  readonly x: number;
  readonly z: number;
  /** The perch's square (a tarima on the island), its walking face. */
  readonly gallery: Rect;
  readonly galleryY: number;
  /** The garden round the perch (its outer square), on the island's grass. */
  readonly island: Rect;
  /** The cell up under the apex. */
  readonly cell: CeldaPlan;
}
const grow = (r: Rect, m: number): Rect => ({ x0: r.x0 - m, x1: r.x1 + m, z0: r.z0 - m, z1: r.z1 + m });

type Box = Rect & { readonly y0: number; readonly y1: number };
const dist = (r: Rect, x: number, z: number) => Math.hypot(Math.max(r.x0 - x, 0, x - r.x1), Math.max(r.z0 - z, 0, z - r.z1));
const overlaps = (a: Box, b: Box, m = 0) => a.x0 < b.x1 + m && a.x1 > b.x0 - m && a.z0 < b.z1 + m && a.z1 > b.z0 - m && a.y0 < b.y1 && a.y1 > b.y0;

/** What is already built inside the hollow (its floors as slabs with the room to stand on them, its solids). */
export function hollowObstacles(b: Pick<HollowBuilder, "floors" | "solids">): Box[] {
  const inHollow = (r: Rect) => r.x1 > HOLLOW.x - INNER_HALF && r.x0 < HOLLOW.x + INNER_HALF && r.z1 > HOLLOW.z - INNER_HALF && r.z0 < HOLLOW.z + INNER_HALF;
  return [
    ...b.floors.filter((f) => inHollow(f) && f.y > HOLLOW.floorY - 2).map((f) => ({ x0: f.x0, x1: f.x1, z0: f.z0, z1: f.z1, y0: f.y - 1, y1: f.y + 2.5 })),
    ...b.solids.filter((s) => inHollow(s) && s.y1 > HOLLOW.floorY - 2),
  ];
}

/** The cell under the apex: its top corners keep `roofClear` off the roof's faces, `apexFree` m under the apex. */
export function celdaPlan(): CeldaPlan {
  const R = PUPA_RULES;
  const x = HOLLOW.x;
  const z = HOLLOW.z;
  const apexY = ceilingAt(x, z);
  const top = apexY - R.apexFree;
  // How fast the roof comes down from the apex, m per m (a pyramid: the same on every face).
  const slope = (apexY - ceilingAt(x + NAVE.half / 2, z)) / (NAVE.half / 2);
  const r = Math.min(R.maxR, (R.apexFree - R.roofClear) / slope);
  const L = (Math.sqrt(3) * r) / CELL.width;
  return { x, z, top, apexY, r, h: CELL.depth * L, beeLength: L };
}

/** The perch at the hollow's middle in the room `obstacles` leave it, and the cell over it. */
export function pupaPlan(obstacles: readonly Box[]): PupaPlan {
  const R = PUPA_RULES;
  const x = HOLLOW.x;
  const z = HOLLOW.z;
  const cell = celdaPlan();
  const free = Math.min(INNER_HALF, ...obstacles.map((o) => dist(o, x, z)));
  // The perch: a tarima over the island's ground (at the lake's level, as the trees' decks), as wide as her stance.
  const galleryY = GIANT.deckY + TARIMA.rise;
  const g = Math.min(free - R.clear, R.stance * cell.beeLength);
  const gallery = { x0: x - g, x1: x + g, z0: z - g, z1: z + g };
  return { x, z, gallery, galleryY, island: grow(gallery, R.island), cell };
}

/** The perch as its area tells it (the scene reads it from the layout: data/layout.ts areas), and the cell. */
export function pupaOfArea(a: Pick<AreaDef, "centre" | "half" | "floorY">): PupaPlan {
  const g = a.half.x;
  const gallery = { x0: a.centre.x - g, x1: a.centre.x + g, z0: a.centre.z - g, z1: a.centre.z + g };
  return { x: a.centre.x, z: a.centre.z, gallery, galleryY: a.floorY ?? GIANT.deckY + TARIMA.rise, island: grow(gallery, PUPA_RULES.island), cell: celdaPlan() };
}

/**
 * Builds the cell and the perch into the hollow (data/montana.ts calls it once the campus stands, before the island and
 * the carpets' flights): the cell as a solid up under the apex (one flying up stops at it), the perch as a tarima, its
 * garden as the island's grass, the lookout (the island's way leads to it: data/montana.ts), its area and a walk check.
 */
export function buildPupa(b: HollowBuilder): PupaPlan {
  const p = pupaPlan(hollowObstacles(b));
  const g = p.gallery;
  const ground = GIANT.deckY;
  // The cell and its wax stalk up to the apex (drawn by the scene: adapters/three/s3-bee-pupa.ts).
  b.block("oculto", pupaSolid(p));
  // The perch: one tarima over the grass.
  b.floor(PUPA_AREA, p.galleryY, g);
  b.block("tarima", { ...g, y0: ground, y1: p.galleryY - 0.02 }, false);
  b.block("hierba", { ...g, y0: HOLLOW.floorY, y1: ground - 0.02 }, false);
  // The garden round it: the island's grass from the perch's edge out (the tree ferns stand on it: data/plantas-nave.ts).
  const I = p.island;
  for (const r of [{ ...I, z1: g.z0 }, { ...I, z0: g.z1 }, { x0: I.x0, x1: g.x0, z0: g.z0, z1: g.z1 }, { x0: g.x1, x1: I.x1, z0: g.z0, z1: g.z1 }]) {
    b.floor(PUPA_GARDEN_AREA, ground, r);
    b.block("hierba", { ...r, y0: HOLLOW.floorY, y1: ground - 0.02 }, false);
  }
  b.area({ id: PUPA_GARDEN_AREA, island: "entrenamiento", label: "Jardín de helechos de la abeja", desc: "La hierba de la isla alrededor del posadero de la abeja, con helechos arborescentes (Psaronius) y calamites del Carbonífero a su tamaño real: donde se posan los insectos gigantes", reality: "ficcion", centre: { x: p.x, y: ground + 1, z: p.z }, half: { x: (I.x1 - I.x0) / 2, y: 1, z: (I.z1 - I.z0) / 2 }, point: PUPA_POINT, floorY: ground });
  // The lookout: on the perch's south edge, facing the island's carpet station (data/montana.ts joins it).
  b.point(PUPA_POINT, p.x, p.galleryY, g.z0 + 1);
  const c = p.cell;
  b.area({
    id: PUPA_AREA,
    island: "entrenamiento",
    label: "La abeja: su posadero y su celda",
    desc: `En el centro de la isla, el posadero de la abeja gigante, una tarima de madera donde aprende y descansa. Arriba, colgada bajo la punta de la pirámide a ${Math.round(c.top)} m, su celda de cera de ${Math.round(c.h)} m con la boca hacia abajo, donde nace una obrera de abeja asiática (Apis cerana) por sus etapas reales: huevo, larva, prepupa, pupa y adulta; al nacer roe el opérculo, sale por abajo y baja volando. Se llega andando por la isla desde su estación de alfombras`,
    reality: "ficcion",
    centre: { x: p.x, y: p.galleryY + 2, z: p.z },
    half: { x: g.x1 - p.x, y: 2, z: g.z1 - p.z },
    point: PUPA_POINT,
    floorY: p.galleryY,
  });
  b.walkCheck({ id: "La abeja: de la hierba de la isla a su posadero", pts: [{ x: p.x, y: ground, z: I.z0 - 6 }, { x: p.x, y: ground, z: g.z0 - 1.5 }, { x: p.x, y: p.galleryY, z: g.z0 + 1 }] });
  return p;
}

/** The cell and its stalk up to the apex as a solid (the hexagon's square on the plan). */
export const pupaSolid = (p: Pick<PupaPlan, "cell">): Solid => {
  const c = p.cell;
  const f = (c.r * Math.sqrt(3)) / 2;
  return { x0: c.x - f, x1: c.x + f, z0: c.z - f, z1: c.z + f, y0: c.top - c.h, y1: c.apexY };
};
