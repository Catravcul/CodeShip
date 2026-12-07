import { waterAt, SWIM_DEPTH_M, type Body, type Floor, type Solid, type WalkWorld } from "./walk";
import { GEARS, gearShift, type Gear } from "./gears";
import { ACCELERATE_X } from "@modules/sanctuary-one/domain/effort";

/** Acelerar in the air (B, Berón 2026-12-07): the gear's speeds × the fast crawl's ratio (domain/effort.ts). */
export { ACCELERATE_X };

/**
 * THE GRAVITY CONTROL of sanctuary 3's humans (docs/design/gravedad-s3.md; Berón 2026-11-28: «además de volar los humanos
 * tienen una habilidad que da la impresión de que juegan con la gravedad por eso pueden caminar sobre las paredes… quizás
 * la misma habilidad de volar podría ser un subproducto de su control gravitatorio»). FICCIÓN. With the control on:
 *  (a) touching a wall or a ceiling, her «down» becomes that surface's normal (body, camera and stick turn with it, the
 *      scene eases the turn) and she walks on it as on a floor;
 *  (b) flying is a by-product: she lets go of the surface and floats, pushed in 3D by the stick and up / down by the pad,
 *      and lands on whatever surface she meets;
 *  (c) with the control off, gravity is the real one again: off a wall or in the air, she falls.
 * The world is the walk world (walk.ts, the same WalkIndex as walking): its solids are boxes whose six faces she can
 * stand on, its floors are thin boxes, its grounds (the mountain) and the hall's roof are height fields. On a floor
 * that faces up she walks as always (application/free-walk.ts); this module carries her only on the other faces and in
 * the air. The idea is Cold Sanctuary's SurfaceWalker (Assets/Scripts/Avatar/SurfaceWalker.cs: «gravity is relative to
 * the surface normal: floor, wall and ceiling are the same code»), ported as pure rules with their tests.
 */
export interface Vec3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}
/** A rotation (unit quaternion): her frame, local → world. Local +y is her «up», local −z her forward at yaw 0. */
export interface Quat {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly w: number;
}

export const UP: Vec3 = { x: 0, y: 1, z: 0 };
export const IDENTITY: Quat = { x: 0, y: 0, z: 0, w: 1 };

const add = (a: Vec3, b: Vec3, k = 1): Vec3 => ({ x: a.x + b.x * k, y: a.y + b.y * k, z: a.z + b.z * k });
const dot = (a: Vec3, b: Vec3) => a.x * b.x + a.y * b.y + a.z * b.z;
const cross = (a: Vec3, b: Vec3): Vec3 => ({ x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x });
const len = (a: Vec3) => Math.hypot(a.x, a.y, a.z);
const scale = (a: Vec3, k: number): Vec3 => ({ x: a.x * k, y: a.y * k, z: a.z * k });
const unit = (a: Vec3): Vec3 => {
  const l = len(a);
  return l > 1e-9 ? scale(a, 1 / l) : UP;
};
const comp = (v: Vec3, a: 0 | 1 | 2) => (a === 0 ? v.x : a === 1 ? v.y : v.z);
const withComp = (v: Vec3, a: 0 | 1 | 2, c: number): Vec3 => (a === 0 ? { ...v, x: c } : a === 1 ? { ...v, y: c } : { ...v, z: c });

/** Quaternion product a·b (b first, then a). */
export function qMul(a: Quat, b: Quat): Quat {
  return {
    w: a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z,
    x: a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y,
    y: a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x,
    z: a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w,
  };
}
/** Rotate v by q. */
export function qApply(q: Quat, v: Vec3): Vec3 {
  const u = { x: q.x, y: q.y, z: q.z };
  const t = scale(cross(u, v), 2);
  return add(add(v, t, q.w), cross(u, t));
}
/** The shortest turn from unit vector a to unit vector b (half a turn about a perpendicular axis if they are opposite). */
export function qFromTo(a: Vec3, b: Vec3): Quat {
  const d = dot(a, b);
  if (d > 1 - 1e-9) return IDENTITY;
  if (d < -1 + 1e-9) {
    const axis = unit(Math.abs(a.x) < 0.9 ? cross(a, { x: 1, y: 0, z: 0 }) : cross(a, { x: 0, y: 0, z: 1 }));
    return { x: axis.x, y: axis.y, z: axis.z, w: 0 };
  }
  const c = cross(a, b);
  const w = 1 + d;
  const n = Math.hypot(c.x, c.y, c.z, w);
  return { x: c.x / n, y: c.y / n, z: c.z / n, w: w / n };
}

/** Forward (yaw, on the frame's plane) and right of the camera, in her local frame. */
const localDir = (yaw: number, forward: number, right: number): Vec3 => ({ x: -Math.sin(yaw) * forward + Math.cos(yaw) * right, y: 0, z: -Math.cos(yaw) * forward - Math.sin(yaw) * right });

/**
 * A yaw in the world for a yaw in her frame (when she gives the control back on a floor, or lets go of a wall): the
 * world direction her forward points to, laid flat; looking straight along the world's up, her frame's back.
 */
export function worldYaw(q: Quat, yaw: number): number {
  let f = qApply(q, localDir(yaw, 1, 0));
  if (Math.hypot(f.x, f.z) < 0.2) f = qApply(q, { x: 0, y: -1, z: 0 });
  return Math.atan2(-f.x, -f.z);
}

/** A box she can stand on, each of its six faces (a solid of the walk world, or a floor as a thin slab). */
export interface GBox {
  readonly x0: number;
  readonly x1: number;
  readonly y0: number;
  readonly y1: number;
  readonly z0: number;
  readonly z1: number;
  /** The walk floor it is (its top is that floor). */
  readonly floor?: Floor;
}
/** A height field: a ground she stands on top of (sign 1, the mountain) or a roof she stands under (sign −1). */
export interface Field {
  readonly id: string;
  readonly sign: 1 | -1;
  heightAt(x: number, z: number): number | undefined;
}
/** What she stands on: a face of a box (its axis and side: the face's normal is side × that axis) or a height field. */
export type Contact = { readonly kind: "cara"; readonly box: GBox; readonly axis: 0 | 1 | 2; readonly side: 1 | -1 } | { readonly kind: "campo"; readonly field: Field };

export interface GravWorld {
  readonly walk: WalkWorld;
  readonly boxes: readonly GBox[];
  readonly fields: readonly Field[];
}

/** A floor's slab for the control: thin, so she can stand under it too. */
export const SLAB_M = 0.3;
const cache = new WeakMap<WalkWorld, Map<Field | undefined, GravWorld>>();
/** The walk world as the control sees it, with the roof over it if there is one (the hall's: data/montana.ts). */
export function gravWorld(w: WalkWorld, roof?: Field): GravWorld {
  let m = cache.get(w);
  if (!m) cache.set(w, (m = new Map()));
  const hit = m.get(roof);
  if (hit) return hit;
  const boxes: GBox[] = [...w.solids.map((s: Solid) => ({ x0: s.x0, x1: s.x1, y0: s.y0, y1: s.y1, z0: s.z0, z1: s.z1 })), ...w.floors.map((f) => ({ x0: f.x0, x1: f.x1, z0: f.z0, z1: f.z1, y0: f.y - SLAB_M, y1: f.y, floor: f }))];
  const fields: Field[] = [...(w.grounds ?? []).map((g) => ({ id: g.id, sign: 1 as const, heightAt: (x: number, z: number) => g.heightAt(x, z) })), ...(roof ? [roof] : [])];
  const out = { walk: w, boxes, fields };
  m.set(roof, out);
  return out;
}

const lo = (b: GBox, a: 0 | 1 | 2) => (a === 0 ? b.x0 : a === 1 ? b.y0 : b.z0);
const hi = (b: GBox, a: 0 | 1 | 2) => (a === 0 ? b.x1 : a === 1 ? b.y1 : b.z1);
const axisVec = (a: 0 | 1 | 2, s: number): Vec3 => ({ x: a === 0 ? s : 0, y: a === 1 ? s : 0, z: a === 2 ? s : 0 });

/** The surface's normal at p (out of the box, or off the field towards where she can be). */
export function normalOf(c: Contact, p: Vec3): Vec3 {
  if (c.kind === "cara") return axisVec(c.axis, c.side);
  const e = 0.5;
  const h = (x: number, z: number) => c.field.heightAt(x, z) ?? c.field.heightAt(p.x, p.z) ?? p.y;
  const hx = (h(p.x + e, p.z) - h(p.x - e, p.z)) / (2 * e);
  const hz = (h(p.x, p.z + e) - h(p.x, p.z - e)) / (2 * e);
  return scale(unit({ x: -hx, y: 1, z: -hz }), c.field.sign);
}

/** Her feet put on the surface at p (on the face's plane, on the field), or undefined where it is not (`tol` m past an edge). */
export function snap(c: Contact, p: Vec3, tol = 0.02): Vec3 | undefined {
  if (c.kind === "campo") {
    const h = c.field.heightAt(p.x, p.z);
    return h === undefined ? undefined : { x: p.x, y: h, z: p.z };
  }
  const { box, axis } = c;
  for (const a of [0, 1, 2] as const) if (a !== axis && (comp(p, a) < lo(box, a) - tol || comp(p, a) > hi(box, a) + tol)) return undefined;
  return withComp(p, axis, c.side > 0 ? hi(box, axis) : lo(box, axis));
}

/** How far over the surface p is, along its normal (negative: under it). */
function heightOver(c: Contact, p: Vec3): number {
  if (c.kind === "campo") {
    const h = c.field.heightAt(p.x, p.z);
    return h === undefined ? Infinity : c.field.sign * (p.y - h);
  }
  return c.side * (comp(p, c.axis) - (c.side > 0 ? hi(c.box, c.axis) : lo(c.box, c.axis)));
}

const inBox = (b: GBox, p: Vec3, r = 0) => p.x > b.x0 - r && p.x < b.x1 + r && p.y > b.y0 - r && p.y < b.y1 + r && p.z > b.z0 - r && p.z < b.z1 + r;

/**
 * The first surface the segment from `a` along `d` (unit) meets within `max` m, its boxes swelled by `r` (her body):
 * where it meets it and which face. A box the segment starts inside does not count (the one she stands on).
 */
export function cast(w: GravWorld, a: Vec3, d: Vec3, max: number, r = 0): { t: number; at: Vec3; contact: Contact } | undefined {
  let best: { t: number; at: Vec3; contact: Contact } | undefined;
  for (const b of w.boxes) {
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
    best = { t: t0, at: add(a, d, t0), contact: { kind: "cara", box: b, axis, side } };
  }
  // The height fields: walked in short steps (a roof under her head, a ground under her feet).
  for (const f of w.fields) {
    const stepM = 0.25;
    const out = (p: Vec3) => {
      const h = f.heightAt(p.x, p.z);
      return h !== undefined && f.sign * (p.y - h) < r;
    };
    if (out(a)) continue;
    for (let t = stepM; t <= max + 1e-9 && (!best || t < best.t); t += stepM) {
      const p = add(a, d, Math.min(t, max));
      if (!out(p)) continue;
      best = { t, at: p, contact: { kind: "campo", field: f } };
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

/** How she goes (the same pace as walking on a floor; flying: ficción, docs/design/gravedad-s3.md). */
export const GRAVITY_CONTROL = {
  /** Flying on, in gear x1: across, m/s (a brisk cyclist's), and up or down, m/s (a fast lift's). */
  flyMs: 8,
  climbMs: 5,
  /** How fast she gathers speed in the air in gear x1, m/s² (≈ 0,3 g: a lift starts at 1–1,5); × the gear. */
  accelMs2: 3,
  /**
   * How fast she loses it (stick let go, turning, a lower gear): at least this × the gear, m/s², or her speed in
   * `brakeS` s (from x9's 72 m/s, ~0,8 s and ~25 m to a stop; from x9 down to x1, ~0,9 s: controllable in the hall).
   */
  brakeMs2: 8,
  brakeS: 0.4,
  /** A flying frame is cut into moves of at most this, m (the walk index sees only the cells round her: santuario1.md). */
  subStepM: 2,
  /** Her body for the control: from the feet to the waist (the probe ahead), its middle and its radius, m. */
  waistM: 0.7,
  midM: 0.9,
  radiusM: 0.35,
  /** Up or down a step on a wall, as on a floor (walk.ts STEP_M). */
  stepM: 0.6,
  /** Letting go of a wall: the push off it, m/s. */
  pushMs: 1.5,
} as const;

export type GravState = "suelo" | "pared" | "vuelo";

export interface GravInput {
  /** The «Moverse» stick, each −1..1, and the camera's yaw in her frame. */
  readonly forward: number;
  readonly right: number;
  readonly yaw: number;
  /** Flying: up (A held) and down (X held). */
  readonly up: boolean;
  readonly down: boolean;
  /** Flying: Acelerar (B on), × ACCELERATE_X on the gear. */
  readonly fast?: boolean;
}

/** What a frame of the control gave: her feet, her up, and back on a floor (to walk) or in the water (to swim). */
export interface GravStep {
  readonly at: Vec3;
  /** Back to walking: the floor she stands on now, or the water. */
  readonly walk?: { readonly body: Body };
}

const upish = (n: Vec3) => n.y > 0.9;

/**
 * Her gravity control: on or off, and where it holds her. On a floor it does nothing (she walks: free-walk.ts); it
 * takes her when she steps onto a wall (`attachAhead`) or takes off (`takeOff`), and gives her back to walking when she
 * lands on a floor or reaches water (`step`'s `walk`). Her frame `q` turns with the surface: the scene draws her and the
 * camera in it (yaw and pitch are hers, in it) and eases its turn.
 */
export class GravityControl {
  on = false;
  state: GravState = "suelo";
  /** Her feet. */
  at: Vec3 = { x: 0, y: 0, z: 0 };
  /** Her frame, local → world. */
  q: Quat = IDENTITY;
  /** Her speed in the air, m/s. */
  v: Vec3 = { x: 0, y: 0, z: 0 };
  contact: Contact | undefined;
  /** Where her body faces in her frame (the way she last went), for the third-person view. */
  facing = 0;
  /** Her flying gear (kept when she lands or the control goes off: the last one she used). */
  gear: FlyGear = 1;
  /**
   * Taking off from the water (Berón 2026-12-07: «no se puede pasar a volar desde el nado»): the height her feet rise to,
   * just over its surface, before the water can take her back (undefined once out, or when she took off from a floor).
   */
  private emergeTo: number | undefined;

  constructor(
    /** The world round a point (the walk world near it, with the roof over it). */
    private readonly world: (p: Vec3) => GravWorld,
    /** Her walking pace, m/s (each level's own). */
    private readonly walkMs: number,
  ) {}

  /** Her up now. */
  get up(): Vec3 {
    return qApply(this.q, UP);
  }

  /** One gear up (+1) or down (−1), stopping at x1 and x9 (the pad's ◀ ▶ while flying). */
  shiftGear(dir: 1 | -1): FlyGear {
    this.gear = gearShift(this.gear, dir);
    return this.gear;
  }

  /** Switch the control on or off; off while on a wall or flying, she falls (the scene hands her to gravity). */
  toggle(on = !this.on): boolean {
    this.on = on;
    return on;
  }

  /**
   * Give her back to walking (landed on a floor, in the water, a route, a carpet, the control off): the world yaws of
   * the camera's yaw `camYaw` and of her body, and her frame is the world's again.
   */
  handBack(camYaw: number): { yaw: number; facing: number } {
    const out = { yaw: worldYaw(this.q, camYaw), facing: worldYaw(this.q, this.facing) };
    this.state = "suelo";
    this.q = IDENTITY;
    this.v = { x: 0, y: 0, z: 0 };
    this.contact = undefined;
    this.emergeTo = undefined;
    return out;
  }

  /**
   * Walking on a floor into something too high to step on, with the control on: onto its face (Berón: «pueden caminar
   * sobre las paredes»). The face must stand across her way (not one she slides along); she stands on it at her waist's
   * height, her up its normal. True if she is on it now.
   */
  attachAhead(b: Body, worldYawNow: number): boolean {
    if (!this.on || b.motion !== "gravedad" || this.state !== "suelo") return false;
    const d = { x: -Math.sin(worldYawNow), y: 0, z: -Math.cos(worldYawNow) };
    const from = { x: b.x, y: b.y + GRAVITY_CONTROL.waistM, z: b.z };
    const hit = cast(this.world(from), from, d, 0.75);
    if (!hit) return false;
    const n = normalOf(hit.contact, hit.at);
    if (dot(n, d) > -0.7 || upish(n)) return false;
    const feet = snap(hit.contact, hit.at, 0.3);
    if (!feet) return false;
    // Her frame turns the shortest way from the floor's up to the wall's: the camera's yaw (the world's until now)
    // stays hers, so looking into the wall she looks up it.
    this.q = qFromTo(UP, n);
    this.at = feet;
    this.contact = hit.contact;
    this.state = "pared";
    this.facing = worldYawNow;
    return true;
  }

  /**
   * Take off (A with the control on): from a floor straight up; from the water (swimming or diving) straight up and out
   * of it, the water letting her go until her feet are over its surface; from a wall, pushed off it. In the air her up
   * is the world's again (her frame turns back the shortest way, keeping where she looks).
   */
  takeOff(b?: Body, worldYawNow = 0): boolean {
    if (!this.on) return false;
    if (this.state === "suelo") {
      if (!b) return false;
      if (b.motion === "agua") {
        const v = waterAt(this.world(b).walk, b.x, b.y, b.z);
        if (!v) return false;
        this.emergeTo = v.yTop + 0.05;
      } else this.emergeTo = undefined;
      this.at = { x: b.x, y: b.y + 0.05, z: b.z };
      this.q = IDENTITY;
      this.facing = worldYawNow;
      this.v = { x: 0, y: GRAVITY_CONTROL.climbMs * 0.6, z: 0 };
    } else if (this.state === "pared") {
      const n = this.up;
      this.at = add(this.at, n, GRAVITY_CONTROL.radiusM + 0.1);
      this.v = scale(n, GRAVITY_CONTROL.pushMs);
      this.q = qMul(qFromTo(n, UP), this.q);
    } else return false;
    this.contact = undefined;
    this.state = "vuelo";
    return true;
  }

  /**
   * The top of a solid she stands on with the control (it is no walk floor): as a floor to walk on when the control
   * goes off there (as climb.ts makes one of what she climbs), so she does not fall through it.
   */
  standingFloor(area: string): Floor | undefined {
    const c = this.contact;
    if (this.state !== "pared" || !c || c.kind !== "cara" || c.box.floor || !upish(normalOf(c, this.at))) return undefined;
    const b = c.box;
    return { id: `trepar:${b.x0.toFixed(2)},${b.z0.toFixed(2)},${b.y1.toFixed(2)}`, x0: b.x0, x1: b.x1, z0: b.z0, z1: b.z1, y: b.y1, area };
  }

  /** One frame on a wall or in the air. */
  step(dt: number, i: GravInput): GravStep {
    return this.state === "pared" ? this.walkOn(dt, i) : this.state === "vuelo" ? this.fly(dt, i) : { at: this.at };
  }

  private land(c: Contact, at: Vec3): GravStep {
    this.emergeTo = undefined;
    const n = normalOf(c, at);
    const feet = snap(c, at, 0.3) ?? at;
    // On a walk floor or a ground: walking again (the scene takes her yaw back with `handBack`). On a solid's top (a
    // bed's, the narrow edge of a room on the wall) the control keeps holding her: she walks on to the next face.
    if (upish(n) && (c.kind === "campo" || c.box.floor)) {
      const area = c.kind === "cara" ? (c.box.floor?.area ?? "") : "";
      this.state = "suelo";
      this.contact = undefined;
      this.v = { x: 0, y: 0, z: 0 };
      this.at = feet;
      return { at: feet, walk: { body: { x: feet.x, y: feet.y, z: feet.z, motion: "gravedad", area } } };
    }
    this.q = qMul(qFromTo(this.up, n), this.q);
    this.at = feet;
    this.contact = c;
    this.state = "pared";
    this.v = { x: 0, y: 0, z: 0 };
    return { at: feet };
  }

  /** Into water: she swims (walk.ts), her feet where they are. */
  private swim(p: Vec3, area: string, top: number, bottom: number): GravStep {
    const y = Math.max(bottom, Math.min(top - SWIM_DEPTH_M, p.y));
    this.state = "suelo";
    this.contact = undefined;
    this.v = { x: 0, y: 0, z: 0 };
    return { at: p, walk: { body: { x: p.x, y, z: p.z, motion: "agua", area } } };
  }

  private waterHere(p: Vec3): GravStep | undefined {
    const w = this.world(p).walk;
    const v = waterAt(w, p.x, p.y, p.z);
    return v && p.y < v.yTop - 0.2 && p.y > v.yBottom ? this.swim(p, v.area, v.yTop, v.yBottom) : undefined;
  }

  /** Walking on a wall or a ceiling: across its face, up or down a step, onto what stands in her way. */
  private walkOn(dt: number, i: GravInput): GravStep {
    const c = this.contact;
    if (!c) return this.loose();
    const G = GRAVITY_CONTROL;
    const mag = Math.min(1, Math.hypot(i.forward, i.right));
    // On a height field (the roof's slopes, a cliff) her up follows it under her feet.
    if (c.kind === "campo") {
      const n = normalOf(c, this.at);
      this.q = qMul(qFromTo(this.up, n), this.q);
    }
    if (mag < 1e-3) return { at: this.at };
    const n = this.up;
    let d = qApply(this.q, localDir(i.yaw, i.forward, i.right));
    d = unit(add(d, n, -dot(d, n)));
    this.facing = Math.atan2(-(i.right * Math.cos(i.yaw) - i.forward * Math.sin(i.yaw)), -(-i.forward * Math.cos(i.yaw) - i.right * Math.sin(i.yaw)));
    const dist = this.walkMs * mag * dt;
    const w = this.world(this.at);
    // What stands across her way at her waist: she walks onto it (SurfaceWalker's probe ahead).
    const waist = add(this.at, n, G.waistM);
    const hit = cast(w, waist, d, dist + G.radiusM);
    if (hit) {
      const hn = normalOf(hit.contact, hit.at);
      if (dot(hn, d) < -0.5) return this.land(hit.contact, hit.at);
    }
    const p = add(this.at, d, dist);
    // Its support: the highest surface of her up within a step over or under her feet (as walk.ts floorAt): the one
    // her feet are most under.
    let best: { c: Contact; h: number } | undefined;
    const consider = (k: Contact) => {
      if (dot(normalOf(k, p), n) < 0.95 || !snap(k, p)) return;
      const h = heightOver(k, p);
      if (h > G.stepM || h < -G.stepM) return;
      if (!best || h < best.h) best = { c: k, h };
    };
    consider(c);
    for (const b of w.boxes) for (const a of [0, 1, 2] as const) if (Math.abs(comp(n, a)) > 0.95) consider({ kind: "cara", box: b, axis: a, side: comp(n, a) > 0 ? 1 : -1 });
    for (const f of w.fields) consider({ kind: "campo", field: f });
    if (best) {
      const feet = snap(best.c, p)!;
      const water = this.waterHere(add(feet, n, 0.5));
      if (water) return water;
      this.at = feet;
      this.contact = best.c;
      if (upish(normalOf(best.c, feet))) return this.land(best.c, feet);
      return { at: feet };
    }
    // Over a box's edge: round it onto its next face (a spider's way), else she lets go and floats.
    if (c.kind === "cara") {
      const a = ([0, 1, 2] as const).reduce((m, k) => (Math.abs(comp(d, k)) > Math.abs(comp(d, m)) ? k : m), 0 as 0 | 1 | 2);
      if (a !== c.axis) {
        const round: Contact = { kind: "cara", box: c.box, axis: a, side: comp(d, a) > 0 ? 1 : -1 };
        const q = add(withComp(p, a, comp(d, a) > 0 ? hi(c.box, a) : lo(c.box, a)), n, -0.3);
        const feet = snap(round, q);
        if (feet) return this.land(round, feet);
      }
    }
    this.at = p;
    return this.loose(scale(d, this.walkMs * mag));
  }

  /** Off a surface's edge with the control on: she floats on, flying. */
  private loose(v: Vec3 = { x: 0, y: 0, z: 0 }): GravStep {
    const n = this.up;
    this.q = qMul(qFromTo(n, UP), this.q);
    this.v = v;
    this.state = "vuelo";
    this.contact = undefined;
    return { at: this.at };
  }

  /** Flying: the stick across (in her frame laid flat), up and down on the pad; speed gathered and lost smoothly. */
  private fly(dt: number, i: GravInput): GravStep {
    const G = GRAVITY_CONTROL;
    const mag = Math.min(1, Math.hypot(i.forward, i.right));
    let h = qApply(this.q, localDir(i.yaw, i.forward, i.right));
    h = { x: h.x, y: 0, z: h.z };
    const hl = Math.hypot(h.x, h.z);
    if (mag > 1e-3) this.facing = Math.atan2(-(i.right * Math.cos(i.yaw) - i.forward * Math.sin(i.yaw)), -(-i.forward * Math.cos(i.yaw) - i.right * Math.sin(i.yaw)));
    const g = this.gear * (i.fast ? ACCELERATE_X : 1);
    // Out of the water she rises at least at her climb until her feet are over it (A or X still add to it).
    if (this.emergeTo !== undefined && this.at.y >= this.emergeTo) this.emergeTo = undefined;
    const emerging = this.emergeTo !== undefined;
    const climb = emerging ? Math.max(1, (i.up ? 1 : 0) - (i.down ? 1 : 0)) : (i.up ? 1 : 0) - (i.down ? 1 : 0);
    const want = add(hl > 1e-6 ? scale(h, (G.flyMs * g * mag) / hl) : { x: 0, y: 0, z: 0 }, UP, climb * G.climbMs * g);
    const dv = add(want, this.v, -1);
    const l = len(dv);
    // Gathering speed: the gear's acceleration; losing it (or turning): the brake, quicker the faster she goes.
    const rate = dot(dv, this.v) < 0 ? Math.max(G.brakeMs2 * g, len(this.v) / G.brakeS) : G.accelMs2 * g;
    const k = l > 0 ? Math.min(1, (rate * dt) / l) : 0;
    this.v = add(this.v, dv, k);
    const sp = len(this.v);
    if (sp < 1e-6) return { at: this.at };
    const d = scale(this.v, 1 / sp);
    // In short moves (fast gears, a long frame): each one sees the world round where she is then, so no wall is missed.
    let left = sp * dt;
    while (left > 1e-9) {
      const m = Math.min(left, G.subStepM);
      left -= m;
      const mid = add(this.at, UP, G.midM);
      const hit = cast(this.world(mid), mid, d, m, G.radiusM);
      if (hit) {
        // Her middle reached a surface (swelled by her body): she lands on it, her feet on it under her middle.
        const n = normalOf(hit.contact, hit.at);
        return this.land(hit.contact, add(hit.at, n, -G.radiusM));
      }
      this.at = add(this.at, d, m);
      if (this.emergeTo !== undefined) {
        if (this.at.y >= this.emergeTo) this.emergeTo = undefined;
        continue;
      }
      const water = this.waterHere(add(this.at, UP, G.midM));
      if (water) return water;
    }
    return { at: this.at };
  }
}
