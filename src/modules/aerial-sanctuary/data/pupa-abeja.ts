import type { Rect, Solid } from "../domain/walk";
import type { AreaDef } from "./layout";
import { CELL } from "../domain/abeja";
import { GIANT, HOLLOW, NAVE, type HollowBuilder } from "./montana";
import { TARIMA } from "./fixtures";
import { INNER_HALF } from "./bioma-island";

/**
 * THE BEE'S CELL AND HER PERCH (Berón 2026-11-26; 2026-12-07: «que se cree en una celda de miel en la punta de la
 * pirámide y que salga desde allí hacia abajo… que luego sea miembro del santuario»; 13:15: «la abeja ya no va en la
 * punta y pasa a estar en el centro vertical de la pirámide, flotando»; docs/design/pupa-abeja.md). A giant worker cell
 * of wax floats on the hollow pyramid's axis, halfway between the lake and the apex, mouth down, in front of the Sun's
 * mural: inside it a worker of the Asian honeybee (Apis cerana) lives her real development (domain/abeja.ts), chews out
 * through its cap and flies down to the trunk she rests on (T38; `bajadaAbeja` with its end). Her PERCH, a wooden tarima
 * (data/fixtures.ts TARIMA) at the hall's middle, where the maestros teach her, is now on a deck floating on the lake
 * with boards round it (T35: no island, D18; data/montana.ts CENTRE_DECK). One flies there by carpet and looks up to the cell.
 *
 * The cell keeps the size it had under the apex (PUPA_RULES.r, with the proportions of a real worker cell, ~4,5 mm wide,
 * ~11 mm deep: CELL), and its bee is as long as that makes her (ficción, like the octopus's egg of sanctuary 1's globe);
 * the perch takes the room the campus leaves at the hollow's middle (its floors, trunks and decks), as wide as her stance.
 */
export const PUPA_AREA = "entrenamiento:pupa";
export const PUPA_POINT = `${PUPA_AREA}:mirador`;

/** Its rules (ours). */
export const PUPA_RULES = {
  /** The cell's corner radius, m (ficción: the size it had under the apex, 2026-12-07 T8; her length follows from it). */
  r: 21,
  /** Air kept between the colossal trees (wood, leaves, racemes) and the cell or her on her way down, m. */
  treeClear: 40,
  /** Her way down: the turns of its spiral and how far out it swings past the cell, in her lengths. */
  turns: 1.5,
  swing: 2,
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
/** The boards round the perch (the island's grass with the tree ferns before D18, T35). */
export const PUPA_GARDEN_AREA = `${PUPA_AREA}-jardin`;
/** How deep the floating deck's boards are under its walking face (ours), m. */
export const DECK_M = 0.6;

/** The cell floating at the pyramid's middle (its mouth down): where it is and its size. */
export interface CeldaPlan {
  /** Its axis on the plan, world m. */
  readonly x: number;
  readonly z: number;
  /** Its bottom (the base, up, where the egg is laid), world m, and its middle: halfway from the island to the apex. */
  readonly top: number;
  readonly midY: number;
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
  /** The cell floating over it, at the pyramid's middle. */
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

/** The cell on the pyramid's axis, its middle halfway between the island's ground and the apex. */
export function celdaPlan(): CeldaPlan {
  const r = PUPA_RULES.r;
  const L = (Math.sqrt(3) * r) / CELL.width;
  const h = CELL.depth * L;
  const midY = (GIANT.deckY + NAVE.apexY) / 2;
  return { x: HOLLOW.x, z: HOLLOW.z, top: midY + h / 2, midY, r, h, beeLength: L };
}

/**
 * Her way down at `f` (0 just under the cell's mouth … 1 at its end): her middle, world m, and her heading round it. A
 * wide spiral round the hall's axis, swinging out past the cell and in again over the perch (the colossal trees stay
 * farther out: the test measures it); or, given `fin` (T35: with no island she rests clinging to a trunk, T38), drifting
 * towards it as it goes down, to end there.
 */
export function bajadaAbeja(p: Pick<PupaPlan, "x" | "z" | "galleryY" | "cell">, f: number, fin?: { readonly x: number; readonly y: number; readonly z: number }): { x: number; y: number; z: number; ang: number } {
  const C = p.cell;
  const L = C.beeLength;
  const y0 = C.top - (CELL.depth + 0.6) * L;
  const end = fin ?? { x: p.x, y: p.galleryY + 0.2 * L, z: p.z };
  const ang = f * PUPA_RULES.turns * Math.PI * 2;
  const R = Math.sin(Math.PI * f) * (C.r + PUPA_RULES.swing * L);
  const k = f * f;
  return { x: p.x + (end.x - p.x) * k + Math.sin(ang) * R, y: y0 + (end.y - y0) * f, z: p.z + (end.z - p.z) * k + Math.cos(ang) * R, ang };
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
  // The cell, floating (drawn by the scene: adapters/three/s3-bee-pupa.ts).
  b.block("oculto", pupaSolid(p));
  // The perch: one tarima over the deck (T35: no island under it, D18; the deck floats on the lake).
  b.floor(PUPA_AREA, p.galleryY, g);
  b.block("tarima", { ...g, y0: ground - DECK_M, y1: p.galleryY - 0.02 }, false);
  // The boards round it (the island's grass and its tree ferns before D18).
  const I = p.island;
  for (const r of [{ ...I, z1: g.z0 }, { ...I, z0: g.z1 }, { x0: I.x0, x1: g.x0, z0: g.z0, z1: g.z1 }, { x0: g.x1, x1: I.x1, z0: g.z0, z1: g.z1 }]) {
    b.floor(PUPA_GARDEN_AREA, ground, r);
    b.block("tarima", { ...r, y0: ground - DECK_M, y1: ground - 0.26 }, false);
  }
  b.area({ id: PUPA_GARDEN_AREA, island: "entrenamiento", label: "Tarima de la abeja", desc: "La tarima de madera alrededor del posadero de la abeja, flotando en el centro del lago (sin isla desde el 2026-12-09): de ella sale la estación de alfombras del centro y, al norte, el pasillo a la escuela de los maestros", reality: "ficcion", centre: { x: p.x, y: ground + 1, z: p.z }, half: { x: (I.x1 - I.x0) / 2, y: 1, z: (I.z1 - I.z0) / 2 }, point: PUPA_POINT, floorY: ground });
  // The lookout: on the perch's south edge, facing the deck's carpet station (data/montana.ts joins it).
  b.point(PUPA_POINT, p.x, p.galleryY, g.z0 + 1);
  const c = p.cell;
  b.area({
    id: PUPA_AREA,
    island: "entrenamiento",
    label: "La abeja: su posadero y su celda",
    desc: `En el centro del lago, el posadero de la abeja gigante, una tarima de madera donde aprenden con sus maestros. Arriba, flotando en el centro de la pirámide a ${Math.round(c.midY)} m, su celda de cera de ${Math.round(c.h)} m con la boca hacia abajo, donde nace una obrera de abeja asiática (Apis cerana) por sus etapas reales: huevo, larva, prepupa, pupa y adulta; al nacer roe el opérculo, sale por abajo y baja volando a agarrarse al tronco de un árbol colosal. Se llega con la alfombra a la tarima del centro`,
    reality: "ficcion",
    centre: { x: p.x, y: p.galleryY + 2, z: p.z },
    half: { x: g.x1 - p.x, y: 2, z: g.z1 - p.z },
    point: PUPA_POINT,
    floorY: p.galleryY,
  });
  b.walkCheck({ id: "La abeja: de la tarima del centro a su posadero", pts: [{ x: p.x, y: ground, z: I.z0 - 3 }, { x: p.x, y: ground, z: g.z0 - 1.5 }, { x: p.x, y: p.galleryY, z: g.z0 + 1 }] });
  return p;
}

/** The cell as a solid (the hexagon's square on the plan): nothing over it. */
export const pupaSolid = (p: Pick<PupaPlan, "cell">): Solid => {
  const c = p.cell;
  const f = (c.r * Math.sqrt(3)) / 2;
  return { x0: c.x - f, x1: c.x + f, z0: c.z - f, z1: c.z + f, y0: c.top - c.h, y1: c.top };
};
