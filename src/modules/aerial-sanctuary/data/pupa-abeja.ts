import type { Rect, Solid } from "../domain/walk";
import type { AreaDef } from "./layout";
import { CELL } from "../domain/abeja";
import { GIANT, HOLLOW, type HollowBuilder } from "./montana";
import { TARIMA } from "./fixtures";
import { INNER_HALF } from "./bioma-island";
import { paredDePanal } from "../domain/abeja-miembro";
import type { PosaderoVertical } from "@modules/fauna/domain/posadero";

/**
 * THE BEE'S COMB AND HER PERCH (Berón 2026-11-26; 2026-12-07: «que se cree en una celda de miel… y que salga desde allí
 * hacia abajo… que luego sea miembro del santuario»; T25, D3 2026-12-08: «la celda de la abeja pasa a ser un panal real,
 * semitransparente para ver el desarrollo dentro»; D13 2026-12-09: «el panal puede ir a 90m supongo, lo que quiero es que
 * sea visible desde la entrada»; docs/design/pupa-abeja.md). A giant comb of wax floats on the hall's axis, its brood
 * cell 90 m over the lake: a real comb, a vertical sheet of horizontal hexagonal cells on both sides of a midrib, each
 * cell with two vertical walls and tilted up ~13° (Hepburn 1986, Honeybees and Wax; Winston 1987), its face to the
 * south (the gates: one sees it on coming out of any tunnel). In the middle of its south face, the brood cell: a worker
 * of the Asian honeybee (Apis cerana) lives her real development in it (domain/abeja.ts), chews out through its cap and
 * flies round the comb to the trunk she rests on (T38; `bajadaAbeja` with its end). The rest of its cells keep what a
 * real brood comb keeps round its brood: cleaned cells, a ring of pollen and capped honey above and out (Camazine 1991).
 * Her PERCH, a wooden tarima (data/fixtures.ts TARIMA) at the hall's middle, where the maestros teach her, is on a deck
 * floating on the lake (T35: no island, D18; data/montana.ts CENTRE_DECK), under the comb.
 *
 * The cells keep the size the cell had under the apex (PUPA_RULES.r, with the proportions of a real worker cell, ~4,5 mm
 * wide, ~11 mm deep: CELL), and the bee is as long as that makes her (ficción, like the octopus's egg of sanctuary 1's
 * globe); that it floats is ficción too.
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
/**
 * The comb (T25): how high, its rows and its midrib. Its cells are a worker's (CELL) at the bee's size (PUPA_RULES.r).
 */
export const PANAL = {
  /** Height of the brood cell's middle over the lake, m (D13, Berón 2026-12-09: «el panal puede ir a 90m»). */
  alto: 90,
  /**
   * Cells per row on each face, top to bottom: a small comb, a few cells round the brood cell (a real one has thousands;
   * ours: its cells are 36 m wide). The brood cell in the middle of the middle row.
   */
  filas: [6, 7, 6] as readonly number[],
  /** The midrib's thickness, m (supuesto: the wax septum between the two faces' bases, ~0,1 mm scaled up). */
  septo: 1,
  /**
   * Pollen loads' colours (real: Kirk 2006, A Colour Guide to Pollen Loads of the Honey Bee, IBRA: yellows, oranges,
   * reds and browns of the plants visited), cell by cell.
   */
  polen: [0xe8b828, 0xe07a20, 0xb8481e, 0xc8a040, 0x8a5a2a] as readonly number[],
} as const;

export type ContenidoCelda = "cria" | "vacia" | "polen" | "miel";
/** One cell of the comb: its face (−1 south, its mouth to −z; 1 north), the middle of its axis (world x and y), what it keeps. */
export interface CeldaPanal {
  readonly cara: -1 | 1;
  readonly x: number;
  readonly y: number;
  readonly contenido: ContenidoCelda;
  /** Sealed with a wax cap (honey; the brood cell is capped by its bee's own clock: domain/abeja.ts). */
  readonly operculada: boolean;
  /** For pollen: its colour (PANAL.polen). */
  readonly polen?: number;
}
export interface PanalPlan {
  /** The middle of its midrib, world m (y: the brood cell's middle, D13). */
  readonly x: number;
  readonly y: number;
  readonly z: number;
  /** Its cells' corner radius, width (flat to flat), depth and upward tilt (rad). */
  readonly r: number;
  readonly ancho: number;
  readonly h: number;
  readonly tilt: number;
  readonly celdas: readonly CeldaPanal[];
  /** The box round it all (its solid). */
  readonly caja: Box;
}

/** The boards round the perch (the island's grass with the tree ferns before D18, T35). */
export const PUPA_GARDEN_AREA = `${PUPA_AREA}-jardin`;
/** How deep the floating deck's boards are under its walking face (ours), m. */
export const DECK_M = 0.6;

/** The brood cell, in the middle of the comb's south face: where it is and its size. */
export interface CeldaPlan {
  /** The middle of its base (on the midrib's south side), world m; its mouth is `h` along −z (nz) and up by the tilt. */
  readonly x: number;
  readonly y: number;
  readonly z: number;
  /** Which way its mouth looks along z: −1, south (the gates). */
  readonly nz: -1 | 1;
  /** The height of its middle (D13: 90 m over the lake). */
  readonly midY: number;
  /** Its corner radius (a hexagon with two vertical walls), its depth and its tilt up. */
  readonly r: number;
  readonly h: number;
  readonly tilt: number;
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
  /** The brood cell, and the comb it is in, floating over it. */
  readonly cell: CeldaPlan;
  readonly panal: PanalPlan;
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

/** The comb on the hall's axis, its brood cell 90 m over the lake (D13), its face to the south (the gates). */
export function panalPlan(): PanalPlan {
  const r = PUPA_RULES.r;
  const ancho = Math.sqrt(3) * r;
  const beeLength = ancho / CELL.width;
  const h = CELL.depth * beeLength;
  const tilt = CELL.tiltRad;
  const x = HOLLOW.x;
  const z = HOLLOW.z;
  const y = GIANT.deckY + PANAL.alto;
  const F = PANAL.filas;
  const mid = (F.length - 1) / 2;
  const celdas: CeldaPanal[] = [];
  let half = 0;
  for (const cara of [-1, 1] as const)
    F.forEach((n, i) => {
      // Rows from the top; in each, cells one width apart, centred (rows of n and n ± 1 interlock half a cell).
      const row = mid - i;
      const cy = y + row * 1.5 * r;
      for (let j = 0; j < n; j++) {
        const cx = x + (j - (n - 1) / 2) * ancho;
        half = Math.max(half, Math.abs(cx - x) + ancho / 2);
        // Hex distance from the face's middle (Camazine 1991: brood at the middle, a ring of pollen round it, honey
        // above and outside; the cells next to the brood cleaned for the queen to lay in: Winston 1987).
        const q = Math.round((cx - x) / ancho + row / 2);
        const d = (Math.abs(q) + Math.abs(row) + Math.abs(q - row)) / 2;
        const contenido: ContenidoCelda = row > 0 && i === 0 ? "miel" : d === 0 ? (cara === -1 ? "cria" : "vacia") : d === 1 ? "vacia" : d === 2 ? "polen" : "miel";
        celdas.push({ cara, x: cx, y: cy, contenido, operculada: contenido === "miel", ...(contenido === "polen" ? { polen: (j * 7 + i * 3 + (cara + 1)) % PANAL.polen.length } : {}) });
      }
    });
  const lift = h * Math.tan(tilt);
  const ext = mid * 1.5 * r + r + lift / 2;
  const t = PANAL.septo / 2 + h;
  return { x, y, z, r, ancho, h, tilt, celdas, caja: { x0: x - half, x1: x + half, z0: z - t, z1: z + t, y0: y - ext, y1: y + ext } };
}

/** The brood cell of a comb (its south face's middle). */
export function celdaDePanal(P: PanalPlan): CeldaPlan {
  const beeLength = P.ancho / CELL.width;
  return { x: P.x, y: P.y - (P.h * Math.tan(P.tilt)) / 2, z: P.z - PANAL.septo / 2, nz: -1, midY: P.y, r: P.r, h: P.h, tilt: P.tilt, beeLength };
}
/** The brood cell, in the middle of the comb's south face. */
export const celdaPlan = (): CeldaPlan => celdaDePanal(panalPlan());

/**
 * Where bee `n` sleeps: clinging head up to her comb's face (domain/abeja-miembro.ts paredDePanal), her middle at the
 * height of the cells' mouths (they rise with the tilt).
 */
export const suenoEnPanal = (P: PanalPlan, n: number): PosaderoVertical =>
  paredDePanal({ x: P.x, y: P.y + (P.h * Math.tan(P.tilt)) / 2, z: P.z, grosor: PANAL.septo / 2 + P.h, paso: P.ancho }, n);

type P3 = { readonly x: number; readonly y: number; readonly z: number };
/**
 * Where a member bee flying from `at` to `to` heads now so as not to go through the comb: straight there if the way is
 * clear of its box grown by `m` (her half size); round one of that box's corners if not; off the comb first if she is on
 * it (asleep on its face); and, to land on its face, from straight out in front of that spot.
 */
export function rodeoPanal(P: PanalPlan, at: P3, to: P3, m: number): P3 {
  const B = P.caja;
  const G = { x0: B.x0 - m, x1: B.x1 + m, y0: B.y0 - m, y1: B.y1 + m, z0: B.z0 - m, z1: B.z1 + m };
  const inside = (q: P3) => q.x > G.x0 + 1e-3 && q.x < G.x1 - 1e-3 && q.z > G.z0 + 1e-3 && q.z < G.z1 - 1e-3 && q.y > G.y0 && q.y < G.y1;
  /** Straight out of the grown box from a point in it (by its nearest side, on the plan). */
  const outOf = (q: P3): P3 => {
    const sides = [
      { d: q.x - G.x0, p: { x: G.x0 - 0.01, y: q.y, z: q.z } },
      { d: G.x1 - q.x, p: { x: G.x1 + 0.01, y: q.y, z: q.z } },
      { d: q.z - G.z0, p: { x: q.x, y: q.y, z: G.z0 - 0.01 } },
      { d: G.z1 - q.z, p: { x: q.x, y: q.y, z: G.z1 + 0.01 } },
    ];
    return sides.reduce((a, b) => (b.d < a.d ? b : a)).p;
  };
  /** Does the segment a→b go through the grown box (slabs; touching it is clear)? */
  const through = (a: P3, b: P3): boolean => {
    let t0 = 0;
    let t1 = 1;
    for (const [lo, hi, pa, pb] of [[G.x0 + 1e-3, G.x1 - 1e-3, a.x, b.x], [G.y0, G.y1, a.y, b.y], [G.z0 + 1e-3, G.z1 - 1e-3, a.z, b.z]] as const) {
      const d = pb - pa;
      if (Math.abs(d) < 1e-9) {
        if (pa <= lo || pa >= hi) return false;
        continue;
      }
      let u0 = (lo - pa) / d;
      let u1 = (hi - pa) / d;
      if (u0 > u1) [u0, u1] = [u1, u0];
      t0 = Math.max(t0, u0);
      t1 = Math.min(t1, u1);
      if (t0 >= t1) return false;
    }
    return true;
  };
  let goal = to;
  if (inside(to)) {
    // Landing on the comb: from straight out in front of the spot.
    const front = outOf(to);
    if (Math.hypot(at.x - front.x, at.y - front.y, at.z - front.z) < 1 || (inside(at) && Math.hypot(at.x - to.x, at.z - to.z) <= m + 1)) return to;
    goal = front;
  }
  // On the comb (asleep on its face): off it first.
  if (inside(at)) return outOf(at);
  if (!through(at, goal)) return goal;
  const e = 0.01;
  const corners = [
    { x: G.x0 - e, z: G.z0 - e },
    { x: G.x1 + e, z: G.z0 - e },
    { x: G.x0 - e, z: G.z1 + e },
    { x: G.x1 + e, z: G.z1 + e },
  ].map((c) => ({ x: c.x, y: goal.y, z: c.z }));
  let best = goal;
  let cost = Infinity;
  for (const c of corners) {
    const near = Math.hypot(c.x - at.x, c.z - at.z);
    if (near < 1 || through(at, c)) continue;
    const k = near + Math.hypot(goal.x - c.x, goal.z - c.z) + (through(c, goal) ? 1e6 : 0);
    if (k < cost) {
      cost = k;
      best = c;
    }
  }
  return best;
}

const smooth = (f: number) => f * f * (3 - 2 * f);

/**
 * Her way out at `f` (0 just out of her cell's mouth … 1 at its end): her middle, world m, and her heading (rad, as a
 * yaw: atan2 of her motion's x and z). Out of the brood cell along its axis (south, tilted up), on away from the comb,
 * then round it, never nearer than half her length to its box (on the plan), getting lower all the way, to `fin`: the trunk she rests on (T38) or,
 * with none, her comb's south face beside the brood cell (where she sleeps).
 */
export function bajadaAbeja(p: Pick<PupaPlan, "panal" | "cell">, f: number, fin?: { readonly x: number; readonly y: number; readonly z: number }): { x: number; y: number; z: number; ang: number } {
  const at = (g: number) => wayAt(p, Math.max(0, Math.min(1, g)), fin);
  const a = at(f);
  const e = 1e-3;
  const b = f < 1 - e ? at(f + e) : at(f - e);
  const s = f < 1 - e ? 1 : -1;
  return { ...a, ang: Math.atan2(s * (b.x - a.x), s * (b.z - a.z)) };
}
function wayAt(p: Pick<PupaPlan, "panal" | "cell">, f: number, fin?: { readonly x: number; readonly y: number; readonly z: number }): { x: number; y: number; z: number } {
  const C = p.cell;
  const P = p.panal;
  const L = C.beeLength;
  const out = C.h + 0.6 * L;
  const s = { x: C.x, y: C.y + out * Math.tan(C.tilt), z: C.z + C.nz * out };
  const end = fin ?? suenoEnPanal(P, 1);
  // Round the comb: on the plan, angle and distance from its middle, kept out of its box grown by her half length (a
  // rectangle: its south side is where she starts, 0,6 of her length out of the mouths).
  const m = 0.6 * L;
  const ax = (P.caja.x1 - P.caja.x0) / 2 + m;
  const az = (P.caja.z1 - P.caja.z0) / 2 + m;
  const th0 = Math.atan2(s.z - P.z, s.x - P.x);
  let d = Math.atan2(end.z - P.z, end.x - P.x) - th0;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  const r0 = Math.hypot(s.x - P.x, s.z - P.z);
  const r1 = Math.hypot(end.x - P.x, end.z - P.z);
  const k = smooth(f);
  // Round first (her bearing settles by 0,85), then straight out to her trunk's face, towards the middle.
  const th = th0 + d * smooth(Math.min(1, f / 0.85));
  const c = Math.cos(th);
  const n = Math.sin(th);
  const rect = Math.min(Math.abs(c) > 1e-9 ? ax / Math.abs(c) : Infinity, Math.abs(n) > 1e-9 ? az / Math.abs(n) : Infinity);
  // Out of the cell she first flies on straight away from the comb (south), then turns round it.
  const away = 0.4 * L * Math.sin(Math.PI * Math.min(1, f / 0.3));
  const rr = Math.max(r0 + (r1 - r0) * k * k, rect) + away;
  let x = P.x + c * rr;
  let z = P.z + n * rr;
  // Its end may be on the comb itself (her face, with no trunk): the last stretch straight in to it.
  const land = smooth(Math.max(0, (f - 0.8) / 0.2));
  const atEnd = { x: P.x + Math.cos(th0 + d) * Math.max(r1, rect), z: P.z + Math.sin(th0 + d) * Math.max(r1, rect) };
  x += (end.x - atEnd.x) * land;
  z += (end.z - atEnd.z) * land;
  return { x, y: s.y + (end.y - s.y) * f, z };
}

/** The perch at the hollow's middle in the room `obstacles` leave it, and the cell over it. */
export function pupaPlan(obstacles: readonly Box[]): PupaPlan {
  const R = PUPA_RULES;
  const x = HOLLOW.x;
  const z = HOLLOW.z;
  const panal = panalPlan();
  const cell = celdaDePanal(panal);
  const free = Math.min(INNER_HALF, ...obstacles.map((o) => dist(o, x, z)));
  // The perch: a tarima over the island's ground (at the lake's level, as the trees' decks), as wide as her stance.
  const galleryY = GIANT.deckY + TARIMA.rise;
  const g = Math.min(free - R.clear, R.stance * cell.beeLength);
  const gallery = { x0: x - g, x1: x + g, z0: z - g, z1: z + g };
  return { x, z, gallery, galleryY, island: grow(gallery, R.island), cell, panal };
}

/** The perch as its area tells it (the scene reads it from the layout: data/layout.ts areas), and the cell. */
export function pupaOfArea(a: Pick<AreaDef, "centre" | "half" | "floorY">): PupaPlan {
  const g = a.half.x;
  const gallery = { x0: a.centre.x - g, x1: a.centre.x + g, z0: a.centre.z - g, z1: a.centre.z + g };
  return { x: a.centre.x, z: a.centre.z, gallery, galleryY: a.floorY ?? GIANT.deckY + TARIMA.rise, island: grow(gallery, PUPA_RULES.island), cell: celdaPlan(), panal: panalPlan() };
}

/**
 * Builds the comb and the perch into the hollow (data/montana.ts calls it once the campus stands, before the deck and the
 * carpets' flights): the comb as a solid (one flying stops at it; the carpets go round it), the perch as a tarima, the
 * boards round it, the lookout (the deck's way leads to it: data/montana.ts), its area and a walk check.
 */
export function buildPupa(b: HollowBuilder): PupaPlan {
  const p = pupaPlan(hollowObstacles(b));
  const g = p.gallery;
  const ground = GIANT.deckY;
  // The comb, floating (drawn by the scene: adapters/three/s3-bee-pupa.ts).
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
  const P = p.panal;
  b.area({
    id: PUPA_AREA,
    island: "entrenamiento",
    label: "La abeja: su posadero y su panal",
    desc: `En el centro del lago, el posadero de la abeja gigante, una tarima de madera donde aprenden con sus maestros. Encima, flotando a ${Math.round(c.midY - GIANT.deckY)} m, su panal de cera semitransparente (${P.celdas.length} celdas hexagonales de ${Math.round(P.ancho)} m en sus dos caras, con polen y miel operculada), con la cara hacia las compuertas: en el centro de esa cara, su celda de cría, donde nace una obrera de abeja asiática (Apis cerana) por sus etapas reales: huevo, larva, prepupa, pupa y adulta; al nacer roe el opérculo, sale volando, rodea el panal y va a agarrarse al tronco de un árbol colosal. Se llega con la alfombra a la tarima del centro`,
    reality: "ficcion",
    centre: { x: p.x, y: p.galleryY + 2, z: p.z },
    half: { x: g.x1 - p.x, y: 2, z: g.z1 - p.z },
    point: PUPA_POINT,
    floorY: p.galleryY,
  });
  b.walkCheck({ id: "La abeja: de la tarima del centro a su posadero", pts: [{ x: p.x, y: ground, z: I.z0 - 3 }, { x: p.x, y: ground, z: g.z0 - 1.5 }, { x: p.x, y: p.galleryY, z: g.z0 + 1 }] });
  return p;
}

/** The comb as a solid: its box (nothing over it). */
export const pupaSolid = (p: Pick<PupaPlan, "panal">): Solid => p.panal.caja;
