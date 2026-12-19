import { surfaceAt, waterAt, SWIM_DEPTH_M, type Body, type Floor, type WalkWorld } from "./walk";
import { GEARS, gearShift, type Gear } from "./gears";
import { ACCELERATE_X } from "@modules/sanctuary-one/domain/effort";

/** Acelerar in the air (B, Berón 2026-12-07): the gear's speeds × the fast crawl's ratio (domain/effort.ts). */
export { ACCELERATE_X };

/**
 * FLYING, PLAIN AND EASY (T48; Berón 2026-12-10, D40: «vamos a quitar el cambio de gravedad, nos quedamos con un volar
 * más normal y fácil de usar»). The spell «Volar» (magia/domain/vuelo.ts) takes her off the floor or out of the water
 * and up `despegueM` by itself; in the air the «Moverse» stick carries her across towards where the camera looks, A
 * (held) takes her up and X (held) down, B «Acelerar» and the gears x1…x9 on L and R; she lands as soon as she touches
 * a floor, the ground, the top of something or the water (or when the spell is cast again: down until she touches).
 * The world's up is always hers: no walls or ceilings to walk on (that was the gravity control of 2026-11-28, gone).
 * Against a wall or under a roof she stops and slides along it; nothing is ever crossed but the glass floors of the
 * solar system's terraces (D108, T83: `Floor.pasable`), which stop her only when she lands on them. FICCIÓN.
 * The world is the walk world (walk.ts, the same WalkIndex as walking): its solids are boxes, its floors thin slabs,
 * its grounds (the mountain) and the hall's roof height fields.
 */
export interface Vec3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

const ZERO: Vec3 = { x: 0, y: 0, z: 0 };
const add = (a: Vec3, b: Vec3, k = 1): Vec3 => ({ x: a.x + b.x * k, y: a.y + b.y * k, z: a.z + b.z * k });
const dot = (a: Vec3, b: Vec3) => a.x * b.x + a.y * b.y + a.z * b.z;
const len = (a: Vec3) => Math.hypot(a.x, a.y, a.z);
const scale = (a: Vec3, k: number): Vec3 => ({ x: a.x * k, y: a.y * k, z: a.z * k });
const comp = (v: Vec3, a: 0 | 1 | 2) => (a === 0 ? v.x : a === 1 ? v.y : v.z);

/** A box of the world (a solid, or a floor as a thin slab under its top). */
export interface Caja {
  readonly x0: number;
  readonly x1: number;
  readonly y0: number;
  readonly y1: number;
  readonly z0: number;
  readonly z1: number;
  /** The walk floor it is (its top is that floor). */
  readonly floor?: Floor;
  /** Flying she goes through it; it stops her only when she lands on it, going down (D108: Floor.pasable). */
  readonly pasable?: boolean;
}
/** A height field: a ground she lands on (sign 1, the mountain) or a roof she stays under (sign −1, the hall's). */
export interface Field {
  readonly id: string;
  readonly sign: 1 | -1;
  heightAt(x: number, z: number): number | undefined;
}
type Contacto = { readonly kind: "cara"; readonly box: Caja; readonly axis: 0 | 1 | 2; readonly side: 1 | -1 } | { readonly kind: "campo"; readonly field: Field };

export interface MundoVuelo {
  readonly walk: WalkWorld;
  readonly boxes: readonly Caja[];
  readonly fields: readonly Field[];
}

/** A floor's slab, m: thin, so she can fly under it too. */
export const SLAB_M = 0.3;
const cache = new WeakMap<WalkWorld, Map<Field | undefined, MundoVuelo>>();
/** The walk world as flying sees it, with the roof over it if there is one (the hall's: data/montana.ts). */
export function mundoVuelo(w: WalkWorld, roof?: Field): MundoVuelo {
  let m = cache.get(w);
  if (!m) cache.set(w, (m = new Map()));
  const hit = m.get(roof);
  if (hit) return hit;
  const boxes: Caja[] = [...w.solids.map((s) => ({ x0: s.x0, x1: s.x1, y0: s.y0, y1: s.y1, z0: s.z0, z1: s.z1 })), ...w.floors.map((f) => ({ x0: f.x0, x1: f.x1, z0: f.z0, z1: f.z1, y0: f.y - SLAB_M, y1: f.y, floor: f, ...(f.pasable ? { pasable: true } : {}) }))];
  const fields: Field[] = [...(w.grounds ?? []).map((g) => ({ id: g.id, sign: 1 as const, heightAt: (x: number, z: number) => g.heightAt(x, z) })), ...(roof ? [roof] : [])];
  const out = { walk: w, boxes, fields };
  m.set(roof, out);
  return out;
}

const lo = (b: Caja, a: 0 | 1 | 2) => (a === 0 ? b.x0 : a === 1 ? b.y0 : b.z0);
const hi = (b: Caja, a: 0 | 1 | 2) => (a === 0 ? b.x1 : a === 1 ? b.y1 : b.z1);
const axisVec = (a: 0 | 1 | 2, s: number): Vec3 => ({ x: a === 0 ? s : 0, y: a === 1 ? s : 0, z: a === 2 ? s : 0 });

/** The surface's normal at p (out of the box, or off the field towards where she can be). */
function normalOf(c: Contacto, p: Vec3): Vec3 {
  if (c.kind === "cara") return axisVec(c.axis, c.side);
  const e = 0.5;
  const h = (x: number, z: number) => c.field.heightAt(x, z) ?? c.field.heightAt(p.x, p.z) ?? p.y;
  const hx = (h(p.x + e, p.z) - h(p.x - e, p.z)) / (2 * e);
  const hz = (h(p.x, p.z + e) - h(p.x, p.z - e)) / (2 * e);
  const n = { x: -hx, y: 1, z: -hz };
  return scale(n, c.field.sign / len(n));
}

const inBox = (b: Caja, p: Vec3, r = 0) => p.x > b.x0 - r && p.x < b.x1 + r && p.y > b.y0 - r && p.y < b.y1 + r && p.z > b.z0 - r && p.z < b.z1 + r;

/**
 * The first surface the segment from `a` along `d` (unit) meets within `max` m, its boxes swelled by `r` (her body):
 * where and which face. A box the segment starts inside does not count (the one she took off from).
 */
function cast(w: MundoVuelo, a: Vec3, d: Vec3, max: number, r = 0, posando = false): { t: number; contact: Contacto } | undefined {
  let best: { t: number; contact: Contacto } | undefined;
  for (const b of w.boxes) {
    // A floor she goes through flying (D108): only landing, going down onto it.
    if (b.pasable && !(posando && d.y < 0)) continue;
    if (inBox(b, a, r)) continue;
    let t0 = 0;
    let t1 = max;
    let axis: 0 | 1 | 2 = 0;
    let side: 1 | -1 = 1;
    let ok = true;
    for (const k of [0, 1, 2] as const) {
      const o = comp(a, k);
      const v = comp(d, k);
      const l = lo(b, k) - r;
      const h = hi(b, k) + r;
      if (Math.abs(v) < 1e-12) {
        if (o <= l || o >= h) ok = false;
        continue;
      }
      let ta = (l - o) / v;
      let tb = (h - o) / v;
      let s: 1 | -1 = -1;
      if (ta > tb) {
        [ta, tb] = [tb, ta];
        s = 1;
      }
      if (ta > t0) {
        t0 = ta;
        axis = k;
        side = s;
      }
      t1 = Math.min(t1, tb);
      if (t0 > t1) ok = false;
    }
    if (!ok || t0 > max || (best && t0 >= best.t)) continue;
    best = { t: t0, contact: { kind: "cara", box: b, axis, side } };
  }
  // The height fields, walked in short steps (a roof over her head, a ground under her feet).
  for (const f of w.fields) {
    const stepM = 0.25;
    const out = (p: Vec3) => {
      const h = f.heightAt(p.x, p.z);
      return h !== undefined && f.sign * (p.y - h) < r;
    };
    if (out(a)) continue;
    for (let t = stepM; t <= max + stepM - 1e-9 && (!best || t < best.t); t += stepM) {
      const tt = Math.min(t, max);
      if (!out(add(a, d, tt))) continue;
      best = { t: Math.max(0, tt - stepM), contact: { kind: "campo", field: f } };
      break;
    }
  }
  return best;
}

/**
 * The gears of flying (Berón 2026-11-28: «al volar existen velocidades… x1, x3, x6, x9»): each one multiplies the
 * speeds across and up or down, and her acceleration with them (so each gear takes the same ~2,7 s to its top speed).
 */
export const FLY_GEARS = GEARS;
export type FlyGear = Gear;

/** How she flies (ficción, docs/design/grimorio.md §Volar). */
export const VUELO = {
  /** Taking off under water, out of it if its surface is this near, m (deeper she flies in it: D60, nuestro). */
  salirDelAguaM: 12,
  /** In gear x1: across, m/s (a brisk cyclist's), and up or down, m/s (a fast lift's). */
  flyMs: 8,
  climbMs: 5,
  /** How fast she gathers speed in gear x1, m/s² (≈ 0,3 g: a lift starts at 1–1,5); × the gear. */
  accelMs2: 3,
  /** How fast she loses it: at least this × the gear, m/s², or her speed in `brakeS` s. */
  brakeMs2: 8,
  brakeS: 0.4,
  /** A frame is cut into moves of at most this, m (the walk index sees only the cells round her). */
  subStepM: 2,
  /** Her body: its middle over her feet and its radius, m. */
  midM: 0.9,
  radiusM: 0.35,
  /** Taking off, she rises by herself this high over where she stood (or just out of the water), m. */
  despegueM: 2,
  /** T54 (D49): flying under water, the water slows her to this much of her speed (ficción). */
  aguaX: 0.5,
} as const;

/**
 * T120 (D158): THE FLIGHTS AT THE SHIP'S SCALE. With the ship ×3 (D146) every flight was three times longer. One
 * parameter, the ship's (data/tallas-nave.ts `ESCALA_VUELO.factor` = `ESCALA_NAVE.factor`), passed in as `escala`:
 * - the free flight's gears: x1 stays at a human pace (to land on a 40 m floor) and the others grow with it,
 *   1 + (gear − 1) × escala (×3: x3 → 7, x6 → 16, x9 → 25, so crossing the ship at x9 takes what it took);
 * - the «Ir» (her ride on a way): cruise, acceleration, start and turns, all × escala, so a flight from end to end of
 *   the ship ×escala lasts what it did in the ship of ×1 (vuelo-libre.test.ts). Nuestro.
 */
export const marchaVuelo = (gear: number, escala = 1): number => 1 + (gear - 1) * escala;
/** Her ride on a way («Ir»), the trainers' x6 of the spell's flight, at the ship's scale. */
export const rutaVuelo = (escala = 1): { readonly cruise: number; readonly accel: number; readonly start: number; readonly turn: number } => ({
  cruise: VUELO.flyMs * 6 * escala,
  accel: 8 * escala,
  start: 2 * escala,
  turn: 6 * escala,
});

/** On her feet (walking or swimming) or in the air. */
export type EstadoVuelo = "suelo" | "vuelo";

export interface VueloInput {
  /** The «Moverse» stick, each −1..1, and the camera's yaw (forward is (−sin yaw, −cos yaw)). */
  readonly forward: number;
  readonly right: number;
  readonly yaw: number;
  /** Up (A held) and down (X held, or landing). */
  readonly up: boolean;
  readonly down: boolean;
  /** Acelerar (B on), × ACCELERATE_X on the gear. */
  readonly fast?: boolean;
  /**
   * T54 (D49): landing (the spell cancelled; T56, D51: no ZR): only then does touching a floor, the ground, the top of
   * something or the water put her back on her feet (walking or swimming). Without it she keeps flying: along the floor
   * (skimming it) and under the water.
   */
  readonly posar?: boolean;
}

/** A frame of flight: her feet, and back on her feet (walking or swimming) if she touched down. */
export interface VueloPaso {
  readonly at: Vec3;
  /** She touched down: her body now, and the top of a solid she stands on as a floor to walk (as a climbed one). */
  readonly walk?: { readonly body: Body; readonly floor?: Floor };
}

/** Flying with the spell «Volar» (T48, D40): take off, move, up and down, land on what she touches. */
export class VueloLibre {
  state: EstadoVuelo = "suelo";
  /** Her feet. */
  at: Vec3 = ZERO;
  /** Her speed, m/s. */
  v: Vec3 = ZERO;
  /** Where her body faces (the way she last went), for the third-person view. */
  facing = 0;
  /** Her flying gear (kept for the next flight: the last one she used). */
  gear: FlyGear = 1;
  /** Taking off, the height her feet rise to by themselves (undefined once there). */
  private riseTo: number | undefined;
  /** Out of the water: until her feet are over it, the water does not take her back. */
  private outOfWater = false;
  /** T54 (D49): flying under the water now (she keeps flying there; the scene poses her swimming). */
  enAgua = false;
  /** This frame she lands on what she touches (`VueloInput.posar`). */
  private posar = false;

  constructor(
    /** The world round a point (the walk world near it, with the roof over it). */
    private readonly world: (p: Vec3) => MundoVuelo,
    /** T120: the ship's scale where she flies (1 outside it), for her gears (`marchaVuelo`). */
    private readonly escala: (p: Vec3) => number = () => 1,
  ) {}

  get flying(): boolean {
    return this.state === "vuelo";
  }

  /** One gear up (+1) or down (−1), stopping at x1 and x9 (L and R while flying). */
  shiftGear(dir: 1 | -1): FlyGear {
    this.gear = gearShift(this.gear, dir);
    return this.gear;
  }

  /** Take off from where she stands or swims: up `despegueM` (out of the water first). False if already flying. */
  takeOff(b: Body, yaw = 0): boolean {
    if (this.state === "vuelo") return false;
    let from = b.y;
    this.outOfWater = false;
    if (b.motion === "agua") {
      const ww = this.world(b).walk;
      const w = waterAt(ww, b.x, b.y, b.z);
      // Near the surface (a pool's dive, or under a bubble's skin, D60) out of the water; deep in it (the ship full of
      // water, its surface hundreds of metres up), she flies in the water from where she is.
      const top = w && surfaceAt(ww, w, b.x, b.y, b.z);
      if (top !== undefined && top - b.y <= VUELO.salirDelAguaM) {
        from = top;
        this.outOfWater = true;
      }
    }
    this.at = { x: b.x, y: b.y + 0.05, z: b.z };
    this.riseTo = from + VUELO.despegueM;
    this.v = { x: 0, y: VUELO.climbMs * 0.6, z: 0 };
    this.facing = yaw;
    this.state = "vuelo";
    return true;
  }

  /** Back on her feet where she is (a route, a carpet, a gate moved her): no flight any more. */
  stop(): void {
    this.state = "suelo";
    this.enAgua = false;
    this.v = ZERO;
    this.riseTo = undefined;
    this.outOfWater = false;
  }

  /** One frame in the air (nothing on her feet). */
  step(dt: number, i: VueloInput): VueloPaso {
    if (this.state !== "vuelo") return { at: this.at };
    this.posar = !!i.posar;
    const G = VUELO;
    const mag = Math.min(1, Math.hypot(i.forward, i.right));
    const s = Math.sin(i.yaw);
    const c = Math.cos(i.yaw);
    const h = { x: -s * i.forward + c * i.right, y: 0, z: -c * i.forward - s * i.right };
    const hl = Math.hypot(h.x, h.z);
    if (mag > 1e-3) this.facing = Math.atan2(-h.x, -h.z);
    const g = marchaVuelo(this.gear, this.escala(this.at)) * (i.fast ? ACCELERATE_X : 1) * (this.enAgua ? G.aguaX : 1);
    if (this.riseTo !== undefined && this.at.y >= this.riseTo - 0.05) this.riseTo = undefined;
    // Taking off she rises by herself until `riseTo`, slowing down as she gets there (A still takes her higher).
    let climb = ((i.up ? 1 : 0) - (i.down ? 1 : 0)) * G.climbMs * g;
    if (this.riseTo !== undefined) climb = Math.max(climb, Math.min(G.climbMs * g, (this.riseTo - this.at.y) * 3));
    const want = add(hl > 1e-6 ? scale(h, (G.flyMs * g * mag) / hl) : ZERO, { x: 0, y: 1, z: 0 }, climb);
    const dv = add(want, this.v, -1);
    const l = len(dv);
    // Gathering speed: the gear's acceleration; losing it (or turning): the brake, quicker the faster she goes.
    const rate = dot(dv, this.v) < 0 ? Math.max(G.brakeMs2 * g, len(this.v) / G.brakeS) : G.accelMs2 * g;
    const k = l > 0 ? Math.min(1, (rate * dt) / l) : 0;
    this.v = add(this.v, dv, k);
    // In short moves (fast gears, a long frame): each one sees the world round where she is then.
    // (Counted in time: sliding along a wall slows her, and the rest of the frame goes at the slower speed.)
    let left = dt;
    for (let n = 0; left > 1e-9 && n < 200; n++) {
      const sp = len(this.v);
      if (sp < 1e-9) break;
      const m = Math.min(sp * left, G.subStepM);
      left -= m / sp;
      const r = this.move(m);
      if (r) return r;
      if (!this.posar) this.sobre();
    }
    return { at: this.at };
  }

  /** `m` metres along her speed: she lands on what faces up, slides along the rest (walls, a roof), swims in water. */
  private move(m: number): VueloPaso | undefined {
    const G = VUELO;
    let rest = m;
    for (let k = 0; k < 3 && rest > 1e-9; k++) {
      const sp = len(this.v);
      if (sp < 1e-9) return undefined;
      const d = scale(this.v, 1 / sp);
      const mid = add(this.at, { x: 0, y: 1, z: 0 }, G.midM);
      const hit = cast(this.world(mid), mid, d, rest, G.radiusM, this.posar);
      if (!hit) {
        this.at = add(this.at, d, rest);
        return this.water();
      }
      const t = Math.max(0, hit.t - 0.01);
      this.at = add(this.at, d, t);
      rest -= t;
      const n = normalOf(hit.contact, add(mid, d, hit.t));
      // Something under her that faces up (a floor, the ground, the top of a box): landing, she lands on it; else
      // (T54, D49) she keeps flying, her feet on it, and slides along it like along a wall.
      if (n.y > 0.7 && d.y < 0.3) {
        if (this.posar) return this.land(hit.contact);
        this.at = { ...this.at, y: Math.max(this.at.y, this.top(hit.contact)) };
      }
      // A wall or a roof: she stops against it and slides along it.
      // (What is left of the move shrinks with her speed: the same time, at the slower speed along it.)
      const into = dot(this.v, n);
      if (into < 0) {
        this.v = add(this.v, n, -into);
        rest *= len(this.v) / sp;
      }
      if (this.riseTo !== undefined && n.y < -0.7) this.riseTo = undefined;
    }
    return this.water();
  }

  /**
   * T54 (D49), flying on (not landing): her body is a ball round her middle, so her feet could sink a little into what
   * is under her before the ball touches it. What faces up between her feet and the bottom of the ball lifts her feet
   * onto it and stops her going down: she skims the floor, the ground or the top of a box.
   */
  private sobre(): void {
    const G = VUELO;
    const p = this.at;
    const hasta = p.y + G.midM - G.radiusM;
    let y = p.y;
    const w = this.world(p);
    for (const b of w.boxes) if (!b.pasable && p.x > b.x0 && p.x < b.x1 && p.z > b.z0 && p.z < b.z1 && b.y1 > y && b.y1 <= hasta) y = b.y1;
    for (const f of w.fields) {
      if (f.sign < 0) continue;
      const h = f.heightAt(p.x, p.z);
      if (h !== undefined && h > y && h <= hasta) y = h;
    }
    if (y > p.y) {
      this.at = { ...p, y };
      if (this.v.y < 0) this.v = { ...this.v, y: 0 };
    }
  }

  /** The height of what faces up under her (a box's top, the ground under her feet). */
  private top(c: Contacto): number {
    return c.kind === "campo" ? (c.field.heightAt(this.at.x, this.at.z) ?? this.at.y) : c.box.y1;
  }

  private land(c: Contacto): VueloPaso {
    const inside = (v: number, a: number, b: number) => Math.max(a + 0.05, Math.min(b - 0.05, v));
    const feet = c.kind === "campo" ? { ...this.at, y: c.field.heightAt(this.at.x, this.at.z) ?? this.at.y } : { x: inside(this.at.x, c.box.x0, c.box.x1), y: c.box.y1, z: inside(this.at.z, c.box.z0, c.box.z1) };
    this.stop();
    this.at = feet;
    if (c.kind === "campo") return { at: feet, walk: { body: { x: feet.x, y: feet.y, z: feet.z, motion: "gravedad", area: "" } } };
    const b = c.box;
    const floor: Floor | undefined = b.floor ? undefined : { id: `trepar:${b.x0.toFixed(2)},${b.z0.toFixed(2)},${b.y1.toFixed(2)}`, x0: b.x0, x1: b.x1, z0: b.z0, z1: b.z1, y: b.y1, area: "" };
    return { at: feet, walk: { body: { x: feet.x, y: feet.y, z: feet.z, motion: "gravedad", area: b.floor?.area ?? "" }, ...(floor ? { floor } : {}) } };
  }

  /**
   * Into water (her middle under its surface): landing, she swims; else (T54, D49) she keeps flying in it, slower, and
   * not through its bottom. Just out of it after taking off, not yet.
   */
  private water(): VueloPaso | undefined {
    const p = this.at;
    const w = this.world(p).walk;
    const v = waterAt(w, p.x, p.y + VUELO.midM, p.z) ?? waterAt(w, p.x, p.y, p.z);
    if (this.outOfWater) {
      if (!v || p.y > v.yTop) this.outOfWater = false;
      this.enAgua = false;
      return undefined;
    }
    const dentro = !!v && p.y + VUELO.midM < v.yTop - 0.2 && p.y + VUELO.midM > v.yBottom;
    if (!this.posar) {
      this.enAgua = dentro;
      if (v && p.y < v.yBottom) {
        this.at = { ...p, y: v.yBottom };
        if (this.v.y < 0) this.v = { ...this.v, y: 0 };
      }
      return undefined;
    }
    if (!v || !dentro) return undefined;
    const y = Math.max(v.yBottom, Math.min(v.yTop - SWIM_DEPTH_M, p.y));
    this.stop();
    return { at: p, walk: { body: { x: p.x, y, z: p.z, motion: "agua", area: v.area } } };
  }
}
