import { hash01 } from "@modules/fauna/domain/roam";
import type { Bout, Routine, Spot, Stay } from "../data/bioma-rutinas";

/**
 * THE ROUTINE ENGINE (data/bioma-rutinas.ts, docs/design/bioma-s3.md §Movimiento): an animal lives bout after bout. Each
 * bout is a trip and a stay: it goes to its spot (flying in an arc, walking or climbing at its own speed, always forward)
 * and stays doing its thing there (perched, sipping, grazing in slow steps, hovering, circling up a thermal, patrolling a
 * beat, wheeling in a flock); then the next, drawn by weight from its seed. Deterministic for a seed and the same steps.
 * Pure: the world comes in `ctx`, the animal in `me`; the state goes back to the caller.
 */
export interface P3 {
  x: number;
  y: number;
  z: number;
}

/** What the engine needs of the world. */
export interface RoutineCtx {
  ground(x: number, z: number): number;
  /** Land it can stand on: walkable, or any land if it `climb`s (the goats on the cliff, a bird landing). */
  ok(x: number, z: number, climb: boolean): boolean;
  /** How steep the ground is (the cliff birds and goats rest on the steepest ledge near). */
  steep(x: number, z: number): number;
  /** The crown of a plant near (x, z) (the hall's perches), if any. */
  perch?(x: number, z: number, seed: number): P3 | undefined;
  /** The honeybees' hives (the hornet hovers before them). */
  hives: readonly { x: number; z: number }[];
  /** The middle of its species' herd or flock now (they graze near it). */
  herd?(t: number): { x: number; z: number };
}

export interface Me {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly yaw: number;
  readonly home: { readonly x: number; readonly z: number; readonly r: number };
  readonly seed: number;
  /** Its drawn length, m, and its travelling speed, m/s. */
  readonly len: number;
  readonly speed: number;
}

export interface RoutineState {
  readonly bout: Bout;
  /** Bouts done (the draw of the next). */
  readonly n: number;
  readonly from: P3;
  readonly to: P3;
  readonly goS: number;
  readonly stayS: number;
  /** Seconds into this bout. */
  readonly e: number;
  readonly asleep: boolean;
  /** Grazing and climbing: where it stands and where it heads (its small steps forward). */
  readonly at?: P3;
  readonly walkYaw?: number;
  readonly step?: number;
}

export interface Motion {
  x: number;
  y: number;
  z: number;
  yaw: number;
  flying: boolean;
  moving: boolean;
  /** At rest on something (a plant, a ledge, a flower, its nest): a bird's wings folded. */
  perched: boolean;
  verb: string;
  /** What it does while it stays (none on the way): its figure's gesture follows it (T9b, fauna/domain/gesto-conducta.ts). */
  stay?: Stay;
  /** On the way: how it goes, if its trip says so (runs, climbs the wall, glides): its figure's gesture (T19b). */
  pace?: Pace;
}

export type Pace = "correr" | "trepar" | "planear";

/** How a trip goes, from its words (data/bioma-rutinas.ts `go`): running, climbing a wall (a climber), gliding (T19b). */
export function paceOf(go: string | undefined, how: Routine["how"]): Pace | undefined {
  if (!go) return undefined;
  if (/planea/.test(go)) return "planear";
  if (/corr|disparad/.test(go)) return "correr";
  if (how === "trepa" && /trepa|pared|repisa/.test(go)) return "trepar";
  return undefined;
}

const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const AERIAL = new Set(["cernerse", "termica", "patrulla", "bandada"]);

/** The next bout: its night one while it sleeps, else one of its day's by weight. */
function pickBout(r: Routine, seed: number, n: number, asleep: boolean): Bout {
  if (asleep) return r.night;
  const total = r.day.reduce((a, x) => a + x.w, 0);
  let k = hash01(Math.imul(seed, 7919) + n * 104729, 3) * total;
  for (const x of r.day) if ((k -= x.w) < 0) return x;
  return r.day[r.day.length - 1]!;
}

/** A point one trip away from `base` (kept within its range of home), that it can stand on; undefined if none. */
function candidate(r: Routine, me: Me, base: { x: number; z: number }, ctx: RoutineCtx, seed: number, climb: boolean, near = false): { x: number; z: number } | undefined {
  for (let i = 0; i < 6; i++) {
    const a = hash01(seed, 40 + i) * Math.PI * 2;
    const d = near ? 15 * Math.sqrt(hash01(seed, 50 + i)) : lerp(r.hop[0], r.hop[1], hash01(seed, 50 + i));
    let x = base.x + Math.cos(a) * d;
    let z = base.z + Math.sin(a) * d;
    const h = Math.hypot(x - me.home.x, z - me.home.z);
    if (h > r.range) {
      const k = (r.range * (0.3 + 0.5 * hash01(seed, 60 + i))) / h;
      x = me.home.x + (x - me.home.x) * k;
      z = me.home.z + (z - me.home.z) * k;
    }
    if (ctx.ok(x, z, climb)) return { x, z };
  }
  return undefined;
}

/** Where the bout happens (its start, for a pattern in the air). */
function spotOf(b: Bout, r: Routine, me: Me, ctx: RoutineCtx, seed: number, t: number): P3 {
  const flier = r.how === "vuela";
  const climb = flier || r.how === "trepa";
  const herd = r.herd && ctx.herd && b.at !== "nido" ? ctx.herd(t) : undefined;
  const base = herd ?? me;
  const ground = (q: { x: number; z: number }, up = 0): P3 => ({ x: q.x, y: ctx.ground(q.x, q.z) + up, z: q.z });
  const here = (): P3 => ({ x: me.x, y: ctx.ground(me.x, me.z), z: me.z });
  switch (b.at as Spot) {
    case "nido":
      return ground(me.home);
    case "colmena": {
      const hv = ctx.hives.length ? ctx.hives[Math.floor(hash01(seed, 7) * ctx.hives.length)]! : me.home;
      const a = hash01(seed, 8) * Math.PI * 2;
      return ground({ x: hv.x + 10 * Math.cos(a), z: hv.z + 10 * Math.sin(a) }, b.alt ?? me.len * 2);
    }
    case "aire": {
      const c = candidate(r, me, base, ctx, seed, true, !!herd) ?? me;
      return ground(c, b.alt ?? me.len * 2);
    }
    case "planta": {
      const c = candidate(r, me, base, ctx, seed, true, !!herd);
      const p = c && ctx.perch?.(c.x, c.z, seed);
      // A flier lands on its crown; a walker (the ant, the mantis, the cockroach) stays at its foot or climbs its stem.
      if (p) return flier ? { ...p } : ground({ x: p.x + 1.5, z: p.z });
      if (ctx.perch && c) return ground(c);
      // Outside, no plants of its own: a rock.
      return spotOf({ ...b, at: "roca" }, r, me, ctx, seed, t);
    }
    case "roca": {
      // The steepest of a few spots near (a ledge of the cliff, a crag), where it can stand.
      let best: { x: number; z: number; s: number } | undefined;
      for (let i = 0; i < 4; i++) {
        const c = candidate(r, me, base, ctx, seed + i * 101, climb, !!herd);
        if (!c) continue;
        const s = ctx.steep(c.x, c.z);
        if (!best || s > best.s) best = { ...c, s };
      }
      return best ? ground(best) : here();
    }
    case "flor":
    case "suelo": {
      const c = candidate(r, me, base, ctx, seed, climb && flier, !!herd);
      return c ? ground(c, b.at === "flor" ? me.len * 0.3 : 0) : here();
    }
  }
}

/** Where it is `e` s into an aerial stay that starts at `s` (hovering, a thermal, a beat, a flock). */
function aerialAt(b: Bout, r: Routine, me: Me, s: P3, e: number, t: number, seed: number): P3 {
  const ph = hash01(seed, 11) * Math.PI * 2;
  switch (b.stay) {
    case "cernerse":
      return { x: s.x + 0.25 * Math.sin(t * 2.3 + ph), y: s.y + 0.15 * Math.sin(t * 9), z: s.z + 0.2 * Math.cos(t * 1.9 + ph) };
    case "termica": {
      // Circling up: radius 25–45 m, ~1 m/s up (ours, of a griffon's climb).
      const R = 25 + 20 * hash01(seed, 12);
      const w = Math.max(0.2, me.speed) / R;
      return { x: s.x + R * (Math.cos(w * e + ph) - Math.cos(ph)), y: s.y + e * 1, z: s.z + R * (Math.sin(w * e + ph) - Math.sin(ph)) };
    }
    case "patrulla": {
      // Up and down its beat, turning at the ends.
      const L = r.hop[1];
      const w = Math.max(0.2, me.speed) / L;
      const u = Math.sin(w * e);
      return { x: s.x + Math.cos(ph) * L * 0.5 * u, y: s.y + 0.5 * Math.sin(t * 0.7), z: s.z + Math.sin(ph) * L * 0.5 * u };
    }
    default: {
      // In the flock: round its middle in wide loops.
      const R = 10 + 12 * hash01(seed, 16);
      const w = Math.max(0.3, me.speed) / R;
      return { x: s.x + R * (Math.cos(w * e + ph) - Math.cos(ph)), y: s.y + 3 * Math.sin(e * 0.6), z: s.z + R * (Math.sin(w * e + ph) - Math.sin(ph)) };
    }
  }
}

/** A new bout from where it stands. */
function begin(r: Routine, me: Me, ctx: RoutineCtx, n: number, t: number, asleep: boolean): RoutineState {
  const seed = me.seed * 131 + n;
  const bout = pickBout(r, me.seed, n, asleep);
  const to = spotOf(bout, r, me, ctx, seed, t);
  const d = Math.hypot(to.x - me.x, to.z - me.z);
  const goS = d < 0.3 && Math.abs(to.y - me.y) < 0.3 ? 0 : Math.max(0.6, d / Math.max(0.2, me.speed));
  const stayS = lerp(bout.sec[0], bout.sec[1], hash01(seed, 9));
  return { bout, n, from: { x: me.x, y: me.y, z: me.z }, to, goS, stayS, e: 0, asleep, at: to, walkYaw: me.yaw, step: -1 };
}

/**
 * One step of `dt` s of an animal's routine at time `t`: the state to keep and where it is. `asleep`: its sleeping hours
 * (night, or day for the nocturnal ones). A change of those hours starts its next bout at once.
 */
export function stepRoutine(st: RoutineState | undefined, r: Routine, me: Me, ctx: RoutineCtx, dt: number, t: number, sleepTime: boolean): { state: RoutineState; motion: Motion } {
  const asleep = r.nocturnal ? !sleepTime : sleepTime;
  let s = st && st.asleep === asleep ? st : begin(r, me, ctx, (st?.n ?? -1) + 1, t, asleep);
  s = { ...s, e: s.e + dt };
  if (s.e > s.goS + s.stayS) s = { ...begin(r, me, ctx, s.n + 1, t, asleep), e: dt };
  const b = s.bout;
  const flier = r.how === "vuela";
  const seed = me.seed * 131 + s.n;
  const aerial = AERIAL.has(b.stay);
  const stayAt = aerial ? aerialAt(b, r, me, s.to, 0, t, seed) : s.to;
  if (s.e < s.goS) {
    // The trip: forward to its spot, in an arc if it flies (or hops, or glides).
    const u = s.e / s.goS;
    const x = lerp(s.from.x, stayAt.x, u);
    const z = lerp(s.from.z, stayAt.z, u);
    const D = Math.hypot(stayAt.x - s.from.x, stayAt.z - s.from.z);
    const hops = !flier && !!b.go && /salta|planea/.test(b.go);
    const arc = flier ? Math.min(D * 0.25, 40) : hops ? Math.min(D * 0.15, me.len * 3) : 0;
    const y = flier || hops ? lerp(s.from.y, stayAt.y, u) + arc * Math.sin(Math.PI * u) : ctx.ground(x, z);
    const verb = b.go ?? (flier ? "vuela" : "camina");
    const pace = paceOf(b.go, r.how);
    return { state: s, motion: { x, y: Math.max(y, ctx.ground(x, z)), z, yaw: D > 0.05 ? Math.atan2(stayAt.x - s.from.x, stayAt.z - s.from.z) : me.yaw, flying: flier || hops, moving: true, perched: false, verb, ...(pace ? { pace } : {}) } };
  }
  const e = s.e - s.goS;
  if (aerial) {
    const p = aerialAt(b, r, me, s.to, e, t, seed);
    const yaw = Math.hypot(p.x - me.x, p.z - me.z) > 0.01 ? Math.atan2(p.x - me.x, p.z - me.z) : me.yaw;
    return { state: s, motion: { ...p, yaw, flying: true, moving: true, perched: false, verb: b.verb, stay: b.stay } };
  }
  if (b.stay === "pastar" || b.stay === "trepar") {
    // Grazing (or climbing the wall): a few steps forward, a pause to eat, a few more; turning where it cannot go.
    const k = Math.floor(e / 5);
    let at = s.at ?? s.to;
    let walkYaw = s.walkYaw ?? me.yaw;
    if (k !== s.step) {
      walkYaw += (hash01(seed, 200 + k) - 0.5) * 1.6;
      const ahead = { x: at.x + Math.sin(walkYaw) * me.speed * 0.5, z: at.z + Math.cos(walkYaw) * me.speed * 0.5 };
      if (!ctx.ok(ahead.x, ahead.z, r.how === "trepa") || Math.hypot(ahead.x - me.home.x, ahead.z - me.home.z) > r.range) walkYaw = Math.atan2(me.home.x - at.x, me.home.z - at.z) + (hash01(seed, 300 + k) - 0.5);
    }
    const walking = e % 5 < 2;
    if (walking) {
      const v = me.speed * 0.25 * dt;
      const nx = at.x + Math.sin(walkYaw) * v;
      const nz = at.z + Math.cos(walkYaw) * v;
      if (ctx.ok(nx, nz, r.how === "trepa")) at = { x: nx, y: ctx.ground(nx, nz), z: nz };
    }
    s = { ...s, at, walkYaw, step: k };
    return { state: s, motion: { x: at.x, y: at.y, z: at.z, yaw: walkYaw, flying: false, moving: walking, perched: false, verb: b.verb, stay: b.stay } };
  }
  // Still: perched, resting, watching, waiting in ambush, grooming, sipping, eating.
  return { state: s, motion: { x: s.to.x, y: s.to.y, z: s.to.z, yaw: me.yaw, flying: false, moving: false, perched: flier, verb: b.verb, stay: b.stay } };
}
