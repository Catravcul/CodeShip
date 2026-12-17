import { Quat } from "@core/math/quat";
import { Vec3 } from "@core/math/vec3";

/**
 * POSTURAS QUE SE ENCAJAN EN UNA SILUETA (Berón 2026-12-17: «se colocaría sobre domenica una silueta de como debería
 * tener cada extremidad, entonces el jugador vería sobre puntos de movimiento del esqueleto de domenica una luz… para que
 * sepa que puede realizar movimientos de 3 ejes sobre dicho punto lo cual movería al hueso y huesos que dependan de él…
 * si se selecciona la mano y se la sube imagino que el codo se tendría que doblar o incluso estirar»).
 *
 * Pure: the figure's joint angles (the same ones the cube figure draws, adapters/three/interior/figure.ts `PoseAngles`,
 * with the hips' opening), where each point of control is with them (forward kinematics), moving one point along an axis
 * with the joints behind it following (inverse kinematics on that chain, within real joint ranges) and how well a pose
 * fits the silhouette's.
 */

type Par = readonly [number, number];

/** Joint angles, rad (index 0 the left side, +X; the figure faces +Z). The same as the cube figure's `PoseAngles`. */
export interface Postura {
  readonly rootY: number;
  readonly rootX: number;
  readonly torso: number;
  readonly headX: number;
  readonly headY: number;
  readonly headZ: number;
  readonly shoulderX: Par;
  readonly shoulderZ: Par;
  readonly elbow: Par;
  readonly hip: Par;
  readonly knee: Par;
  /** The leg opened out (+ left, − right). */
  readonly hipZ: Par;
}

export const DE_PIE: Postura = { rootY: 0.95, rootX: 0, torso: 0, headX: 0, headY: 0, headZ: 0, shoulderX: [0, 0], shoulderZ: [0.08, -0.08], elbow: [0, 0], hip: [0, 0], knee: [0, 0], hipZ: [0, 0] };

/** A posture: standing, with some joints changed. */
export const P = (o: Partial<Postura>): Postura => ({ ...DE_PIE, ...o });

/** The points she is moved by (each with a light on it). */
export const PUNTOS = ["manoI", "manoD", "pieI", "pieD", "cabeza", "pelvis"] as const;
export type Punto = (typeof PUNTOS)[number];
export type Eje = "x" | "y" | "z";

export const NOMBRE_PUNTO: Readonly<Record<Punto, string>> = { manoI: "Mano izquierda", manoD: "Mano derecha", pieI: "Pie izquierdo", pieD: "Pie derecho", cabeza: "Cabeza", pelvis: "Cadera" };

/** The axes each point moves along: hands and feet all three; the head leans (the trunk bends); the hips go up and down (the knees bend, the feet stay). */
export const EJES: Readonly<Record<Punto, readonly Eje[]>> = { manoI: ["x", "y", "z"], manoD: ["x", "y", "z"], pieI: ["x", "y", "z"], pieD: ["x", "y", "z"], cabeza: ["z"], pelvis: ["y"] };

// --- The figure's bones (figure.ts: the same lengths) ---------------------------------------------------------------
const CHEST_Y = 0.29;
const NECK_Y = 0.26 + 0.03;
const HEAD_C = 0.13;
const SCAP = new Vec3(0.08, 0.23, 0);
const SHOULDER_X = 0.17;
const UPPER = 0.3;
const FORE = 0.28;
const HIP = new Vec3(0.1, -0.06, 0);
const THIGH = 0.44;
const SHIN = 0.42;

const rx = (a: number) => Quat.fromAxisAngle(Vec3.X, a);
const ry = (a: number) => Quat.fromAxisAngle(Vec3.Y, a);
const rz = (a: number) => Quat.fromAxisAngle(Vec3.Z, a);
const down = (l: number) => new Vec3(0, -l, 0);

export interface Cuerpo {
  readonly manoI: Vec3;
  readonly manoD: Vec3;
  readonly pieI: Vec3;
  readonly pieD: Vec3;
  readonly cabeza: Vec3;
  readonly pelvis: Vec3;
  readonly codoI: Vec3;
  readonly codoD: Vec3;
  readonly rodillaI: Vec3;
  readonly rodillaD: Vec3;
  readonly hombroI: Vec3;
  readonly hombroD: Vec3;
  readonly caderaI: Vec3;
  readonly caderaD: Vec3;
}

/** Where every point is, in the figure's frame (Three.js Euler XYZ, as the figure turns its groups). */
export function cuerpo(p: Postura): Cuerpo {
  const root = new Vec3(0, p.rootY, 0);
  const r0 = rx(p.rootX);
  const t = r0.multiply(rx(p.torso));
  const chest = root.add(t.rotate(new Vec3(0, CHEST_Y, 0)));
  const head = chest.add(t.rotate(new Vec3(0, NECK_Y, 0))).add(t.multiply(rx(p.headX)).multiply(ry(p.headY)).multiply(rz(p.headZ)).rotate(new Vec3(0, HEAD_C, 0)));
  const brazo = (i: 0 | 1) => {
    const s = i === 0 ? 1 : -1;
    const sh = chest.add(t.rotate(new Vec3(SCAP.x * s, SCAP.y, 0))).add(t.rotate(new Vec3(SHOULDER_X * s, 0, 0)));
    const q = t.multiply(rx(p.shoulderX[i])).multiply(rz(p.shoulderZ[i]));
    const el = sh.add(q.rotate(down(UPPER)));
    const hand = el.add(q.multiply(rx(p.elbow[i])).rotate(down(FORE)));
    return { sh, el, hand };
  };
  const pierna = (i: 0 | 1) => {
    const s = i === 0 ? 1 : -1;
    const hip = root.add(r0.rotate(new Vec3(HIP.x * s, HIP.y, 0)));
    const q = r0.multiply(rx(p.hip[i])).multiply(rz(p.hipZ[i]));
    const kn = hip.add(q.rotate(down(THIGH)));
    const foot = kn.add(q.multiply(rx(p.knee[i])).rotate(down(SHIN)));
    return { hip, kn, foot };
  };
  const [bi, bd, pi, pd] = [brazo(0), brazo(1), pierna(0), pierna(1)];
  return { manoI: bi.hand, manoD: bd.hand, pieI: pi.foot, pieD: pd.foot, cabeza: head, pelvis: root, codoI: bi.el, codoD: bd.el, rodillaI: pi.kn, rodillaD: pd.kn, hombroI: bi.sh, hombroD: bd.sh, caderaI: pi.hip, caderaD: pd.hip };
}

// --- Joint ranges (rad), from the usual adult ranges of motion (AAOS; Norkin & White, «Measurement of Joint Motion») ---
/** Shoulder: flexion to ~180°, extension ~60°; abduction ~180°, adduction across the body ~40°. Elbow: 0–145° of flexion. */
const LIM = {
  shoulderX: [-3.1, 1.0],
  abre: [-0.7, 3.0],
  elbow: [-2.5, 0],
  /** Hip: flexion ~120° (more with the knee bent: a high knee), extension ~30°; abduction ~45°, adduction ~30°. Knee 0–140°. */
  hip: [-2.1, 0.5],
  hipAbre: [-0.5, 0.8],
  knee: [0, 2.45],
  torso: [-0.5, 1.3],
  rootY: [0.45, 1.0],
} as const;

const clamp = (x: number, [a, b]: readonly [number, number]) => Math.max(a, Math.min(b, x));

type Cadena = { readonly get: (p: Postura) => number[]; readonly set: (p: Postura, v: number[]) => Postura; readonly lim: readonly (readonly [number, number])[]; readonly fin: (c: Cuerpo) => Vec3 };

const par = (x: Par, i: 0 | 1, v: number): Par => (i === 0 ? [v, x[1]] : [x[0], v]);
/** Abduction is + on the left, − on the right: the chain works in «opens» and turns it back. */
const brazo = (i: 0 | 1): Cadena => {
  const s = i === 0 ? 1 : -1;
  return {
    get: (p) => [p.shoulderX[i], p.shoulderZ[i] * s, p.elbow[i]],
    set: (p, [a, b, c]) => ({ ...p, shoulderX: par(p.shoulderX, i, a!), shoulderZ: par(p.shoulderZ, i, b! * s), elbow: par(p.elbow, i, c!) }),
    lim: [LIM.shoulderX, LIM.abre, LIM.elbow],
    fin: (c) => (i === 0 ? c.manoI : c.manoD),
  };
};
const pierna = (i: 0 | 1): Cadena => {
  const s = i === 0 ? 1 : -1;
  return {
    get: (p) => [p.hip[i], p.hipZ[i] * s, p.knee[i]],
    set: (p, [a, b, c]) => ({ ...p, hip: par(p.hip, i, a!), hipZ: par(p.hipZ, i, b! * s), knee: par(p.knee, i, c!) }),
    lim: [LIM.hip, LIM.hipAbre, LIM.knee],
    fin: (c) => (i === 0 ? c.pieI : c.pieD),
  };
};
const tronco: Cadena = { get: (p) => [p.torso], set: (p, [a]) => ({ ...p, torso: a! }), lim: [LIM.torso], fin: (c) => c.cabeza };

const CADENA: Readonly<Record<Exclude<Punto, "pelvis">, Cadena>> = { manoI: brazo(0), manoD: brazo(1), pieI: pierna(0), pieD: pierna(1), cabeza: tronco };

/**
 * The chain's joints that bring its end nearest the target (damped least squares on a numeric Jacobian, each joint kept
 * in its range): moving a hand bends or straightens the elbow and turns the shoulder; out of reach, the limb stretches
 * toward it as far as it goes.
 */
function alcanzar(p: Postura, c: Cadena, meta: Vec3, vueltas = 24): Postura {
  let v = c.get(p);
  let cur = c.set(p, v);
  const h = 1e-4;
  for (let k = 0; k < vueltas; k++) {
    const e = meta.sub(c.fin(cuerpo(cur)));
    if (e.length() < 1e-4) break;
    // J (3 × n) by finite differences.
    const cols = v.map((_, j) => {
      const w = [...v];
      w[j] = w[j]! + h;
      return c.fin(cuerpo(c.set(p, w))).sub(c.fin(cuerpo(cur))).scale(1 / h);
    });
    // Δθ = Jᵀ (J Jᵀ + λ²I)⁻¹ e
    const lambda = 0.08;
    const m = [0, 1, 2].map((r) => [0, 1, 2].map((q) => cols.reduce((s, col) => s + comp(col, r) * comp(col, q), 0) + (r === q ? lambda * lambda : 0)));
    const y = resolver3(m, [e.x, e.y, e.z]);
    v = v.map((x, j) => clamp(x + (cols[j]!.x * y[0]! + cols[j]!.y * y[1]! + cols[j]!.z * y[2]!), c.lim[j]!));
    cur = c.set(p, v);
  }
  return cur;
}

const comp = (v: Vec3, i: number) => (i === 0 ? v.x : i === 1 ? v.y : v.z);

/** Solves a 3 × 3 system (Cramer). */
function resolver3(m: number[][], b: number[]): number[] {
  const det = (a: number[][]) => a[0]![0]! * (a[1]![1]! * a[2]![2]! - a[1]![2]! * a[2]![1]!) - a[0]![1]! * (a[1]![0]! * a[2]![2]! - a[1]![2]! * a[2]![0]!) + a[0]![2]! * (a[1]![0]! * a[2]![1]! - a[1]![1]! * a[2]![0]!);
  const d = det(m);
  if (Math.abs(d) < 1e-12) return [0, 0, 0];
  return [0, 1, 2].map((c) => det(m.map((row, r) => row.map((x, q) => (q === c ? b[r]! : x)))) / d);
}

const AXIS: Readonly<Record<Eje, Vec3>> = { x: Vec3.X, y: Vec3.Y, z: Vec3.Z };

/**
 * Moves one point `metros` along an axis (in the figure's frame) and the joints behind it follow: a hand or a foot by its
 * limb, the head by bending the trunk, the hips up or down with the knees bending and the feet staying where they were.
 */
export function moverPunto(p: Postura, punto: Punto, eje: Eje, metros: number): Postura {
  if (!EJES[punto].includes(eje)) return p;
  const c0 = cuerpo(p);
  if (punto === "pelvis") {
    const rootY = clamp(p.rootY + metros, LIM.rootY);
    const bajo = { ...p, rootY };
    return alcanzar(alcanzar(bajo, CADENA.pieI, c0.pieI), CADENA.pieD, c0.pieD);
  }
  const meta = c0[punto].add(AXIS[eje].scale(metros));
  return alcanzar(p, CADENA[punto], meta);
}

/** How far each point is from the silhouette's, m. */
export function distancias(p: Postura, silueta: Postura): Record<Punto, number> {
  const a = cuerpo(p);
  const b = cuerpo(silueta);
  return Object.fromEntries(PUNTOS.map((k) => [k, a[k].sub(b[k]).length()])) as Record<Punto, number>;
}

/** Each point within this of the silhouette's counts as fitted (a fist's width), m. Game value. */
export const TOLERANCIA_M = 0.12;

export interface Encaje {
  readonly ok: boolean;
  /** The points still out (to light them red). */
  readonly fuera: readonly Punto[];
  /** 0..1, for a bar. */
  readonly nota: number;
}

/** Does the pose fit the silhouette? Every point within the tolerance. */
export function encaje(p: Postura, silueta: Postura, tol = TOLERANCIA_M): Encaje {
  const d = distancias(p, silueta);
  const fuera = PUNTOS.filter((k) => d[k] > tol);
  const nota = PUNTOS.reduce((s, k) => s + Math.max(0, 1 - Math.max(0, d[k] - tol) / 0.6), 0) / PUNTOS.length;
  return { ok: fuera.length === 0, fuera, nota };
}

/** Between two postures (for the figure's ease and the rival's strikes). */
export function mezcla(a: Postura, b: Postura, k: number): Postura {
  const l = (x: number, y: number) => x + (y - x) * k;
  const lp = (x: Par, y: Par): Par => [l(x[0], y[0]), l(x[1], y[1])];
  return { rootY: l(a.rootY, b.rootY), rootX: l(a.rootX, b.rootX), torso: l(a.torso, b.torso), headX: l(a.headX, b.headX), headY: l(a.headY, b.headY), headZ: l(a.headZ, b.headZ), shoulderX: lp(a.shoulderX, b.shoulderX), shoulderZ: lp(a.shoulderZ, b.shoulderZ), elbow: lp(a.elbow, b.elbow), hip: lp(a.hip, b.hip), knee: lp(a.knee, b.knee), hipZ: lp(a.hipZ, b.hipZ) };
}
