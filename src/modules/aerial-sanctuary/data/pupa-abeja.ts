import type { Rect, Solid } from "../domain/walk";
import type { AreaDef } from "./layout";
import { CELL } from "../domain/abeja";
import { GIANT, HOLLOW, ceilingAt, type HollowBuilder } from "./montana";
import { TARIMA } from "./fixtures";
import { INNER_HALF } from "./bioma-island";

/**
 * THE BEE'S PUPA (Berón 2026-11-26; docs/design/pupa-abeja.md): it takes the cloud globe's place. In the middle of the
 * hollow pyramid, among the giant trees, a giant worker cell of wax stands on the lake, translucent, and inside it a
 * worker of the Asian honeybee (Apis cerana) lives its real development: egg, larva, prepupa, pupa and adult
 * (domain/abeja.ts). It is mounted on the island at the middle (data/montana.ts ISLE; Berón 2026-11-28: «ahora
 * deberíamos tener la isla y en la isla montar el contenedor de la abeja, puede tener tarima de ser necesario»): a
 * wooden gallery round its foot, a low step (a tarima, data/fixtures.ts TARIMA) over the island's grass, and round it
 * the garden of tree ferns on that grass. No pier nor platform of its own (retired): one walks to it across the island.
 *
 * Nothing here is a fixed number of the world: it stands at the hollow's middle (HOLLOW) and takes the room the
 * campus leaves there (the floors, trunks, decks and the Starship already built), under the pyramid's ceiling, so it
 * fits when the mountain's geometry changes. A real worker cell is ~4,5 mm wide and ~11 mm deep (CELL); here the
 * cell keeps those proportions and its bee is as long as the room allows (ficción, like the octopus's egg of
 * sanctuary 1's globe).
 */
export const PUPA_AREA = "entrenamiento:pupa";
export const PUPA_POINT = `${PUPA_AREA}:mirador`;

/** Its rules (ours): the cell's widest radius, the air kept round the gallery, the gallery's width, the pier's half. */
export const PUPA_RULES = {
  /** The cell's corner radius at most, and at least (else the middle has no room: the test says so), m. */
  maxR: 22,
  minR: 10,
  /** Air kept between the gallery's edge and anything else (the carpets' 2 m and more), m. */
  clear: 8,
  /** The gallery round the cell's foot, m. */
  gallery: 6,
  /** Air kept under the ceiling over the cell, m. */
  headroom: 12,
  /**
   * The garden round the gallery, m wide (Berón 2026-11-28: «alrededor de la abeja se puede poner la tierra junto a los
   * helechos gigantes»; then «el terreno… debería ser de hierba»): the island's grass, its tree ferns in
   * data/plantas-nave.ts.
   */
  island: 16,
} as const;
/** The garden round the pupa (the island's grass, with the tree ferns). */
export const PUPA_GARDEN_AREA = `${PUPA_AREA}-jardin`;

export interface PupaPlan {
  /** The cell's axis on the plan and its bottom (on the gallery), world m. */
  readonly x: number;
  readonly z: number;
  readonly y0: number;
  /** The cell's corner radius (a hexagon) and its depth: its height, standing. */
  readonly r: number;
  readonly h: number;
  /** The bee's adult length here (the cell's proportions: CELL). */
  readonly beeLength: number;
  /** The gallery's square round the cell, its walking face. */
  readonly gallery: Rect;
  readonly galleryY: number;
  /** The garden round the gallery (its outer square), on the island's grass. */
  readonly island: Rect;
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

/** The cell at the hollow's middle in the room `obstacles` leave it. */
export function pupaPlan(obstacles: readonly Box[]): PupaPlan {
  const R = PUPA_RULES;
  const x = HOLLOW.x;
  const z = HOLLOW.z;
  const free = Math.min(INNER_HALF, ...obstacles.map((o) => dist(o, x, z)));
  // The gallery: a tarima over the island's ground (at the lake's level, as the trees' decks).
  const galleryY = GIANT.deckY + TARIMA.rise;
  const y0 = galleryY + 0.02;
  // Its width by the room on the plan; its height by its real proportions, under the ceiling.
  let r = Math.min(R.maxR, free - R.clear - R.gallery);
  let L = (Math.sqrt(3) * r) / CELL.width;
  const room = ceilingAt(x, z) - R.headroom - y0;
  if (CELL.depth * L > room) {
    L = room / CELL.depth;
    r = (L * CELL.width) / Math.sqrt(3);
  }
  const g = r + R.gallery;
  const gallery = { x0: x - g, x1: x + g, z0: z - g, z1: z + g };
  return { x, z, y0, r, h: CELL.depth * L, beeLength: L, gallery, galleryY, island: grow(gallery, R.island) };
}

/** The pupa as its area tells it (the scene reads it from the layout: data/layout.ts areas). */
export function pupaOfArea(a: Pick<AreaDef, "centre" | "half">): PupaPlan {
  const h = 2 * a.half.y;
  const y0 = a.centre.y - a.half.y;
  const g = a.half.x;
  const r = g - PUPA_RULES.gallery;
  const gallery = { x0: a.centre.x - g, x1: a.centre.x + g, z0: a.centre.z - g, z1: a.centre.z + g };
  return { x: a.centre.x, z: a.centre.z, y0, r, h, beeLength: h / CELL.depth, gallery, galleryY: y0 - 0.02, island: grow(gallery, PUPA_RULES.island) };
}

/**
 * Builds the pupa into the hollow (data/montana.ts calls it once the campus stands, before the island and the carpets'
 * flights, so they fly round or over it): the cell as a solid, its gallery as a tarima, its garden as the island's
 * grass, the lookout (the island's way leads to it: data/montana.ts), its area and a walk check. Returns its plan.
 */
export function buildPupa(b: HollowBuilder): PupaPlan {
  const obstacles = hollowObstacles(b);
  const p = pupaPlan(obstacles);
  const g = p.gallery;
  const flat = (p.r * Math.sqrt(3)) / 2;
  const ground = GIANT.deckY;
  // The cell and its wax foot (drawn by the scene: adapters/three/s3-bee-pupa.ts): she stops at it, walking or swimming.
  b.block("oculto", { x0: p.x - flat, x1: p.x + flat, z0: p.z - flat, z1: p.z + flat, y0: HOLLOW.floorY - 1, y1: p.y0 + p.h });
  // The gallery round its foot: a ring of four boards, a tarima over the grass (the cell stands in its hole).
  const inner = { x0: p.x - flat, x1: p.x + flat, z0: p.z - flat, z1: p.z + flat };
  for (const r of [{ ...g, z1: inner.z0 }, { ...g, z0: inner.z1 }, { x0: g.x0, x1: inner.x0, z0: inner.z0, z1: inner.z1 }, { x0: inner.x1, x1: g.x1, z0: inner.z0, z1: inner.z1 }]) {
    b.floor(PUPA_AREA, p.galleryY, r);
    b.block("tarima", { ...r, y0: ground, y1: p.galleryY - 0.02 }, false);
    b.block("hierba", { ...r, y0: HOLLOW.floorY, y1: ground - 0.02 }, false);
  }
  // The garden round it: the island's grass from the gallery's edge out (the tree ferns stand on it: data/plantas-nave.ts).
  const I = p.island;
  for (const r of [{ ...I, z1: g.z0 }, { ...I, z0: g.z1 }, { x0: I.x0, x1: g.x0, z0: g.z0, z1: g.z1 }, { x0: g.x1, x1: I.x1, z0: g.z0, z1: g.z1 }]) {
    b.floor(PUPA_GARDEN_AREA, ground, r);
    b.block("hierba", { ...r, y0: HOLLOW.floorY, y1: ground - 0.02 }, false);
  }
  b.area({ id: PUPA_GARDEN_AREA, island: "entrenamiento", label: "Jardín de helechos de la pupa", desc: "La hierba de la isla alrededor de la galería de la pupa, con helechos arborescentes (Psaronius) y calamites del Carbonífero a su tamaño real: donde se posan los insectos gigantes", reality: "ficcion", centre: { x: p.x, y: ground + 1, z: p.z }, half: { x: (I.x1 - I.x0) / 2, y: 1, z: (I.z1 - I.z0) / 2 }, point: PUPA_POINT, floorY: ground });
  // The lookout: on the gallery's south edge, facing the island's carpet station (data/montana.ts joins it).
  b.point(PUPA_POINT, p.x, p.galleryY, g.z0 + 1);
  b.area({
    id: PUPA_AREA,
    island: "entrenamiento",
    label: "La pupa de la abeja",
    desc: `En el centro de la isla de la pirámide: una celda de cera de ${Math.round(p.h)} m, translúcida, sobre una tarima de madera, donde una obrera de abeja asiática (Apis cerana) vive su metamorfosis real: huevo, larva, prepupa, pupa y adulta. Se llega andando por la isla desde su estación de alfombras`,
    reality: "ficcion",
    centre: { x: p.x, y: p.y0 + p.h / 2, z: p.z },
    half: { x: g.x1 - p.x, y: p.h / 2, z: g.z1 - p.z },
    point: PUPA_POINT,
    floorY: p.galleryY,
  });
  b.walkCheck({ id: "La pupa de la abeja: de la hierba de la isla a la galería", pts: [{ x: p.x, y: ground, z: I.z0 - 6 }, { x: p.x, y: ground, z: g.z0 - 1.5 }, { x: p.x, y: p.galleryY, z: g.z0 + 1 }] });
  return p;
}

/** The cell as a solid (the tests). */
export const pupaSolid = (p: PupaPlan): Solid => {
  const f = (p.r * Math.sqrt(3)) / 2;
  return { x0: p.x - f, x1: p.x + f, z0: p.z - f, z1: p.z + f, y0: HOLLOW.floorY - 1, y1: p.y0 + p.h };
};
