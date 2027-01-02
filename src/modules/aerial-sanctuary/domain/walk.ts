/**
 * How she moves on Earth (Berón, 2026-11-18: «en la Tierra hay gravedad: el santuario 3 se anda, y se nada donde haya
 * agua»; core/realism.ts `moveJoystick`). The world is boxes on the plan: floors she stands on, water she swims in
 * (the sea, the pool, the trees' water trunks) and solids that stop her (walls, railings). A doorway is only a gap in
 * a wall (reglas.md §2.2). She steps up or down at most `STEP_M`: a ledge higher than that is a wall; off the edge
 * of a high floor she can jump down (`dropTo`, where the scene allows it). Pure, so the scene and the journeys share it.
 */
export interface Rect {
  readonly x0: number;
  readonly x1: number;
  readonly z0: number;
  readonly z1: number;
}

export interface Floor extends Rect {
  readonly id: string;
  /** Its walking face, m above the sea's datum. */
  readonly y: number;
  /** The area it belongs to (the Áreas window's node). */
  readonly area: string;
  /** A ladder up to it (a bunk's): climbed («Trepar») from below, higher than a ledge, only where it stands. */
  readonly ladder?: Rect;
  /**
   * Walked on, but flying she goes through it (D108, T83: the glass floors of the solar system's terraces, which would
   * stop every flight up or down through the spheres): it stops her only when she lands (domain/vuelo-libre.ts).
   */
  readonly pasable?: boolean;
}

export interface Water extends Rect {
  readonly id: string;
  readonly yBottom: number;
  /** The surface. */
  readonly yTop: number;
  readonly area: string;
  /**
   * An open column (sanctuary 1's water trunks, open to the sea): nothing inside it is a floor, so a floor that crosses
   * it (the ice it rises through) neither holds her nor pulls her out of the water.
   */
  readonly open?: boolean;
  /**
   * A round water (the sphere's lake inside the mountain, D36): its water is only inside this ball, the rest of its box
   * is not water (swimming she never leaves the ball). Its surface is still `yTop`.
   */
  readonly ball?: Ball;
  /**
   * Bubbles of air in it (D59, D60, T60: the ship full of water, each sphere of the solar system and each floor's sphere
   * a bubble to breathe in): no water inside them; under one, its skin is the surface. Read each time (a moving bubble,
   * the solar system's, is the same object moved: the scene keeps the array up to date).
   */
  readonly air?: readonly Ball[];
}

/** A ball: its middle and radius, m. */
export interface Ball {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly r: number;
}

export interface Solid extends Rect {
  readonly y0: number;
  readonly y1: number;
}

/**
 * A ground that is not a box: a height field (the mountain of the air island, docs/design/bioma-s3.md). Where it is
 * gentle enough to stand on (`walkable`), it carries her like a floor at its height there; a cliff is not walkable:
 * she climbs it by its ledges (floors) or falls off its edge. Optional: worlds of boxes alone have none.
 */
export interface Ground extends Rect {
  readonly id: string;
  /** The ground's height at (x, z), or undefined where it is not (the sea). */
  heightAt(x: number, z: number): number | undefined;
  /** Gentle enough to stand and walk on. */
  walkable(x: number, z: number): boolean;
  /** The area (Áreas node) of the point. */
  areaAt(x: number, z: number): string;
}

export interface WalkWorld {
  readonly floors: readonly Floor[];
  readonly waters: readonly Water[];
  readonly solids: readonly Solid[];
  readonly grounds?: readonly Ground[];
}

export type Motion = "gravedad" | "agua";

/** Her feet (walking) or her feet while swimming, and how she moves now. */
export interface Body {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly motion: Motion;
  readonly area: string;
}

/** Highest step up or down she takes, m. */
export const STEP_M = 0.6;
/**
 * How fast her body goes up or down a step, m/s: a step (the 0,18 m tarima between areas, edificios-y-pisos.md E18) is
 * not a teleport. 18 cm in ~0,12 s, as fast as a brisk climb; a stair (0,18 m every 0,28 m at 1,4 m/s) rises at 0,9 m/s.
 */
export const STEP_RISE_MS = 1.5;
/** A step taken walking: her height follows the floor's at `STEP_RISE_MS` (the floor under her is still found: ±`STEP_M`). */
export function easeStep(prev: Body, next: Body, dt: number): Body {
  if (prev.motion !== "gravedad" || next.motion !== "gravedad") return next;
  const dy = next.y - prev.y;
  const max = STEP_RISE_MS * dt;
  if (Math.abs(dy) <= max || Math.abs(dy) > STEP_M + 1e-6) return next;
  return { ...next, y: prev.y + Math.sign(dy) * max };
}
/** Her body for the walls: radius and height, m (Doménica is 1,60 m; the eye is lower). */
export const BODY_RADIUS_M = 0.3;
export const BODY_HEIGHT_M = 1.7;
/** Her body's height swimming (lying in the water, from her feet's height): what has to fit through a doorway. */
export const SWIM_BODY_M = 0.6;
/** Swimming at the surface, her feet are this far under it (her eyes just above). */
export const SWIM_DEPTH_M = 1.45;

const inside = (r: Rect, x: number, z: number) => x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1;
const inBall = (b: Ball, x: number, y: number, z: number) => Math.hypot(x - b.x, y - b.y, z - b.z) < b.r;
/** The bubble of air of a water that holds (x, y, z), if any. */
const bubbleOf = (v: Water, x: number, y: number, z: number) => v.air?.find((b) => inBall(b, x, y, z));
/**
 * Whether (x, z) at height `y` (held at its surface) is in a water: in its box and, for a round one, in its ball; never
 * in one of its bubbles of air.
 */
const inWater = (v: Water, x: number, y: number, z: number) => {
  if (!inside(v, x, z)) return false;
  const h = Math.min(y, v.yTop);
  return (!v.ball || Math.hypot(x - v.ball.x, h - v.ball.y, z - v.ball.z) <= v.ball.r) && !bubbleOf(v, x, h, z);
};

/** The bubble of air (of a water's, D60) that (x, y, z) is in, if any: there she breathes, walks and flies. */
export function airAt(w: WalkWorld, x: number, y: number, z: number): Ball | undefined {
  for (const v of w.waters) {
    if (!v.air?.length || !inside(v, x, z) || y < v.yBottom || y > v.yTop) continue;
    const b = bubbleOf(v, x, y, z);
    if (b) return b;
  }
  return undefined;
}

/** The skin of the bubbles of a water over (x, z) from under their middles at `y`: the surface there (Infinity: none). */
function skinOver(v: Water, x: number, y: number, z: number): number {
  let top = Infinity;
  for (const b of v.air ?? []) {
    const h = Math.hypot(x - b.x, z - b.z);
    if (h >= b.r || y >= b.y) continue;
    top = Math.min(top, b.y - Math.sqrt(b.r * b.r - h * h));
  }
  return top;
}

/** The grounds under (x, z) as floors there (a small square at the ground's height), where they can be stood on. */
export function groundFloors(w: WalkWorld, x: number, z: number): Floor[] {
  const out: Floor[] = [];
  for (const g of w.grounds ?? []) {
    if (!inside(g, x, z)) continue;
    const y = g.heightAt(x, z);
    if (y === undefined || !g.walkable(x, z)) continue;
    out.push({ id: `suelo:${g.id}`, x0: x - 0.35, x1: x + 0.35, z0: z - 0.35, z1: z + 0.35, y, area: g.areaAt(x, z) });
  }
  return out;
}
function allFloors(w: WalkWorld, x: number, z: number, extra: readonly Floor[]): readonly Floor[] {
  const g = w.grounds?.length ? groundFloors(w, x, z) : [];
  return g.length || extra.length ? [...w.floors, ...extra, ...g] : w.floors;
}

/** Whether her body at (x, y, z) runs into a solid (`height`: standing; lying in the water she is less, SWIM_BODY_M). */
export function blocked(w: WalkWorld, x: number, y: number, z: number, height = BODY_HEIGHT_M): boolean {
  const r = BODY_RADIUS_M;
  return w.solids.some((s) => x + r > s.x0 && x - r < s.x1 && z + r > s.z0 && z - r < s.z1 && y + height > s.y0 && y + 0.15 < s.y1);
}

/** Whether a floor at height `fy` lies inside an open water column at (x, z): it is not there. */
const inOpen = (w: WalkWorld, x: number, fy: number, z: number) => w.waters.some((v) => v.open && inside(v, x, z) && v.yBottom < fy - 0.05 && v.yTop > fy + 0.5);

/** The floor that carries her at (x, z) from a height `y`: the highest one within a step of her feet. */
export function floorAt(w: WalkWorld, x: number, y: number, z: number, extra: readonly Floor[] = []): Floor | undefined {
  let best: Floor | undefined;
  for (const f of allFloors(w, x, z, extra)) if (inside(f, x, z) && Math.abs(f.y - y) <= STEP_M + 1e-6 && (!best || f.y > best.y) && !inOpen(w, x, f.y, z)) best = f;
  return best;
}

/** How high over a floor she can still be, swimming, and come out onto it through a doorway (its top, ~2,4 m). */
const OUT_FROM_ABOVE_M = 2.4;

/**
 * Off an edge (Berón 2026-11-19: «los pisos no deben tener barrera, de modo que es fácil tirarse abajo»): where she
 * lands from (x, y, z): the highest floor under her, or the water under her (she swims there). Undefined if nothing.
 */
export function dropTo(w: WalkWorld, x: number, y: number, z: number, extra: readonly Floor[] = []): Body | undefined {
  const f = allFloors(w, x, z, extra).filter((q) => inside(q, x, z) && q.y < y - STEP_M && !inOpen(w, x, q.y, z)).sort((a, c) => c.y - a.y)[0];
  // In a bubble of air (D60): onto its floor, or onto the water of its bottom (its skin), where she swims breathing.
  for (const q of w.waters) {
    const b = inside(q, x, z) && y >= q.yBottom && y <= q.yTop ? bubbleOf(q, x, y, z) : undefined;
    if (!b) continue;
    const bottom = b.y - Math.sqrt(Math.max(0, b.r * b.r - (x - b.x) ** 2 - (z - b.z) ** 2));
    if (f && f.y >= bottom) return { x, y: f.y, z, motion: "gravedad", area: f.area };
    return { x, y: Math.max(q.yBottom, bottom - SWIM_DEPTH_M), z, motion: "agua", area: q.area };
  }
  const v = w.waters.filter((q) => inWater(q, x, Math.min(y, q.yTop), z) && q.yBottom < y && (!f || q.yTop > f.y)).sort((a, c) => c.yTop - a.yTop)[0];
  if (v && (!f || v.yTop >= f.y)) return { x, y: swimY(v, Math.min(y, v.yTop)), z, motion: "agua", area: v.area };
  return f ? { x, y: f.y, z, motion: "gravedad", area: f.area } : undefined;
}

/** The water at (x, z) whose depth range holds `y` (± a step). */
export function waterAt(w: WalkWorld, x: number, y: number, z: number): Water | undefined {
  return w.waters.find((v) => inWater(v, x, Math.max(y, v.yBottom), z) && y >= v.yBottom - STEP_M && y <= v.yTop + STEP_M);
}

const swimY = (v: Water, y: number, top = v.yTop) => Math.max(v.yBottom, Math.min(top - SWIM_DEPTH_M, y));

/** The surface over her at (x, y, z) in a water: its top (or its layers'), or the skin of a bubble of air over her (D60). */
export function surfaceAt(w: WalkWorld, v: Water, x: number, y: number, z: number): number {
  return Math.min(surfaceAbove(w, v, x, z), skinOver(v, x, y, z));
}
/** How far up a bubble's skin holds her at its surface (more: she is going into the bubble, not up to it), m. */
const SKIN_HOLD_M = 1;

/**
 * The surface over (x, z) from a water up: its top, or the top of the waters stacked on it (a tall water in layers,
 * as sanctuary 1's globe: Berón 2026-11-22 «en el globo de agua no puedo nadar»: each layer's top stopped her).
 */
export function surfaceAbove(w: WalkWorld, v: Water, x: number, z: number): number {
  let top = v.yTop;
  for (let more = true; more; ) {
    more = false;
    for (const q of w.waters)
      if (q.yBottom <= top + 0.01 && q.yTop > top && inside(q, x, z)) {
        top = q.yTop;
        more = true;
      }
  }
  return top;
}

/** Where she would be after trying to go to (x, y, z), or undefined if nothing holds her there. */
function settle(w: WalkWorld, b: Body, x: number, y: number, z: number, extra: readonly Floor[]): Body | undefined {
  if (b.motion === "gravedad") {
    const f = floorAt(w, x, b.y, z, extra);
    if (f) return blocked(w, x, f.y, z) ? undefined : { x, y: f.y, z, motion: "gravedad", area: f.area };
    // No floor within a step: into the water if there is some here (off a quay, through a trunk's door).
    const v = waterAt(w, x, b.y, z);
    if (!v) return undefined;
    const sy = swimY(v, b.y, surfaceAt(w, v, x, b.y, z));
    return blocked(w, x, sy, z) ? undefined : { x, y: sy, z, motion: "agua", area: v.area };
  }
  // Swimming: out onto a floor near her (a quay at the surface, a doorway at her height), or on in the water.
  const out = allFloors(w, x, z, extra).filter((f) => inside(f, x, z) && f.y <= y + SWIM_DEPTH_M + 0.7 && f.y >= y - OUT_FROM_ABOVE_M && !inOpen(w, x, f.y, z)).sort((a, c) => c.y - a.y)[0];
  if (out && !blocked(w, x, out.y, z)) return { x, y: out.y, z, motion: "gravedad", area: out.area };
  // The water that holds her depth first (in a water of stacked layers, the one under the boundary she is going down
  // past: the rhombus' lake, D17), else the highest within a step.
  // Up against a bubble's skin (D60) she stays at it, her head in its air; far past it she is going into the bubble.
  const held = (q: Water) => {
    const skin = skinOver(q, x, b.y, z) - SWIM_DEPTH_M;
    return y <= skin ? y : y - skin <= SKIN_HOLD_M ? skin : undefined;
  };
  const v = w.waters
    .filter((q) => {
      const yy = held(q);
      return yy !== undefined && inWater(q, x, Math.max(yy, q.yBottom), z) && y >= q.yBottom - STEP_M && y <= q.yTop + STEP_M;
    })
    .sort((a, c) => Number(c.yBottom <= y) - Number(a.yBottom <= y) || c.yTop - a.yTop)[0];
  if (!v) return undefined;
  const sy = swimY(v, held(v)!, Math.min(surfaceAbove(w, v, x, z), skinOver(v, x, b.y, z)));
  // Lying in the water she fits where standing she would not (the top of a doorway).
  return blocked(w, x, sy, z, SWIM_BODY_M) ? undefined : { x, y: sy, z, motion: "agua", area: v.area };
}

/**
 * One move: walking she goes (dx, dz) on the plan; swimming she also goes dy (up or down, where she looks).
 * Blocked whole, she slides along the wall on one axis.
 */
export function step(w: WalkWorld, b: Body, d: { dx: number; dy?: number; dz: number }, extra: readonly Floor[] = []): Body {
  const dy = b.motion === "agua" ? (d.dy ?? 0) : 0;
  return (
    settle(w, b, b.x + d.dx, b.y + dy, b.z + d.dz, extra) ??
    settle(w, b, b.x + d.dx, b.y + dy, b.z, extra) ??
    settle(w, b, b.x, b.y + dy, b.z + d.dz, extra) ??
    (dy ? settle(w, b, b.x, b.y + dy, b.z, extra) : undefined) ??
    b
  );
}

/** Put her at a point: on the floor there, or in the water there. */
export function placeAt(w: WalkWorld, x: number, y: number, z: number): Body | undefined {
  const f = floorAt(w, x, y, z);
  if (f) return { x, y: f.y, z, motion: "gravedad", area: f.area };
  const v = waterAt(w, x, y, z);
  return v ? { x, y: swimY(v, y, surfaceAt(w, v, x, y, z)), z, motion: "agua", area: v.area } : undefined;
}

/** A wall along one side of a rectangle, with doorways (gaps along it, from its start), as solids. */
export function wallWithGaps(o: { axis: "x" | "z"; at: number; from: number; to: number; y0: number; y1: number; thick: number; gaps?: readonly { from: number; to: number; y1?: number }[] }): Solid[] {
  const out: Solid[] = [];
  const gaps = [...(o.gaps ?? [])].sort((a, b) => a.from - b.from);
  const piece = (a: number, b: number, y0: number, y1: number) => {
    if (b - a < 1e-6 || y1 - y0 < 1e-6) return;
    const h = o.thick / 2;
    out.push(o.axis === "x" ? { x0: a, x1: b, z0: o.at - h, z1: o.at + h, y0, y1 } : { x0: o.at - h, x1: o.at + h, z0: a, z1: b, y0, y1 });
  };
  let cur = o.from;
  for (const g of gaps) {
    piece(cur, g.from, o.y0, o.y1);
    if (g.y1 !== undefined) piece(g.from, g.to, g.y1, o.y1);
    cur = g.to;
  }
  piece(cur, o.to, o.y0, o.y1);
  return out;
}
