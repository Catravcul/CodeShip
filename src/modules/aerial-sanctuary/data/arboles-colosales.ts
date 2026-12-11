import type { Rect, Solid } from "../domain/walk";
import type { CortezaDeReposo } from "../domain/abeja-miembro";
import { fact } from "./sources";
import { hash01 } from "@modules/fauna/domain/roam";

/**
 * THE COLOSSAL TREES OF THE HALL: CEDARS OF LEBANON BORN FROM ITS WALL (T52, D44; Berón 2026-12-10: «retira los árboles
 * colosales verticales; vamos a poner árboles colosales que nazcan de las paredes, de modo que cubran todas las paredes
 * al compartir una distancia igual… ahora que nacerán en las paredes imagino que quedarán más como un marco o borde,
 * dejando el protagonismo sobre el sistema solar, las esferas-piso y el agujero negro»). Before (T37–T46), seven cedars
 * standing out of the lake, 823 m high (D19: «buscaba árboles con ramas muy grandes y horizontales… los insectos gigantes
 * posados sobre las ramas… ¿negros? ¿plateados?… largas raíces»; D24: «el cedro»; D32: bare). Cedrus libani as it is
 * (Wikipedia, «Cedrus libani», after Farjon 2010, A Handbook of the World's Conifers): a massive, columnar trunk;
 * first-order branches that grow large and spread level, the second-order ones dense and in one plane; the old
 * open-grown trees split into several large erect leaders; the bark dark grey to blackish brown. Here each tree is born
 * from the sphere's wall at a point of a Fibonacci lattice (the same share of the wall for each: `fibonacciDirs`) and
 * grows into the hall, its tiers of limbs on shells parallel to the wall (the cedar's level tiers, the wall its «ground»),
 * each tree in its own cell of the wall (nearer its foot than any other's) and never into what the hall keeps free
 * (`WallRoom.free`: its middle, the floors' spheres, the gates' view). Pure: blocks of wood (each a box turned along its
 * stretch and about its own axis, as Cold Sanctuary's CubeTree.cs), bare, the perches and nest sites its limbs give the
 * giant insects (where they face up, over the lake), the solids of its trunk near the lake and, for one of them, the long
 * root that comes down the wall into the lake where the bee rests. FICCIÓN at its size and place; its proportions and
 * habit, from the real one.
 */
export const CEDRO = {
  /** Trunk width at its fork over the tree's height (the real: up to 2,5 m across in a tree of up to 40 m). */
  width: fact(0.0625, "real", "Wikipedia, «Cedrus libani» (Farjon 2010): hasta 40 m de alto y un tronco columnar de hasta 2,5 m de diámetro (2,5/40)"),
  /** Its foot flared where it is born over its width at the fork (ours). */
  flare: fact(1.5, "ficcion", "nuestro: el pie del tronco, acampanado donde nace de la pared"),
  /** Where the trunk opens into its erect leaders: this share of its depth (old open-grown trees, several leaders). */
  fork: fact(0.4, "ficcion", "nuestro; los viejos a cielo abierto se dividen en varias ramas grandes y erguidas (Wikipedia, «Cedrus libani»)"),
  leaders: fact(3, "ficcion", "nuestro: tres guías erguidas (Wikipedia: «several large, erect branches»)"),
  /** The tiers of level limbs and the limbs of each (a whorl, turned from tier to tier). */
  tiers: fact(3, "ficcion", "nuestro: los pisos de ramas del cedro, bien separados (D24), paralelos a la pared de la que nace (D44)"),
  limbs: fact(4, "ficcion", "nuestro: brazos por piso"),
  /** The bark: dark grey to blackish (the real), with silver glints where it faces the light (ours, D19 «¿negros? ¿plateados?»). */
  bark: fact("gris oscuro a pardo negruzco", "real", "Wikipedia, «Cedrus libani»: corteza gris oscura a pardo negruzca, áspera y escamosa"),
  /** Off the wall and its neighbours: the wall over its highest point and between two trees' cells, m (ours; 2026-12-07: «a 8 m del techo»). */
  roofGap: fact(8, "ficcion", "Berón 2026-12-07"),
  /**
   * Bare (D32): no foliage. Its second-order branches, dense and in the limb's plane (the real), as fine twigs off each
   * branch: `per` of them, alternating sides, `angDeg` forward of square, `len` of the branch long, `w` m wide (ours).
   */
  twigs: fact({ per: 1, angDeg: 50, len: 0.5, w: 0.7 }, "ficcion", "nuestro; Wikipedia, «Cedrus libani»: las ramas de segundo orden, densas, en un plano; sin hojas (D32, Berón 2026-12-09: «quítalas… que dejen espacio para ver a través»)"),
  /** A perch: a stretch of limb on which a giant insect stands, and the room it needs over it (ours). */
  perch: fact({ minWidth: 2.4, maxSlopeDeg: 35, everyM: 8, headroomM: 14 }, "ficcion", "nuestro (Berón 2026-12-09, D19: «los insectos gigantes posados sobre las ramas»)"),
} as const;

/**
 * THE CEDARS OF THE WALL (D44): how many, how they share the wall and how deep they grow. `count` points of a Fibonacci
 * lattice on the sphere (each point the same area of the wall, 4πR²/count; their nearest neighbours 657–712 m apart
 * along the wall with R = 1025 m: `wallSpacing`), the lattice turned `turnDeg` about the vertical so that no foot falls
 * on the gates nor on the floors. Each tree reaches at most `reachIn` m into the hall (a frame: the middle is the
 * statues', the black hole's and the floors' spheres': `WallRoom.free`), its limbs up to `limbReach` m along the wall,
 * its blocks `block` times those of a 600 m cedar of T37 (fewer and longer: the frame costs no more than the seven of
 * T46, rendimiento-nave.md §T52), a branch every `branchEvery` m of limb, up to `branchMax` m long; `roots` on the
 * wall round its foot, `rootLen` m long. A tree shallower than `minDepth` m (where the wall's room is too thin) is not
 * grown.
 */
export const CEDRO_PARED = fact(
  { count: 24, turnDeg: 40, tiltDeg: 10, reachIn: 230, minDepth: 24, limbReach: 380, block: 2, branchEvery: [44, 60] as const, branchMax: 90, roots: 4, rootLen: [60, 120] as const },
  "ficcion",
  "nuestro (D44, Berón 2026-12-10: «que nazcan de las paredes, de modo que cubran todas las paredes al compartir una distancia igual»; la red de Fibonacci reparte la esfera en partes de igual área: González 2010, «Measurement of areas on a sphere using Fibonacci and latitude–longitude lattices», Math. Geosci. 42)",
);

export interface V3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}
export type WoodKind = "raiz" | "tallo" | "brazo" | "rama" | "ramilla";
/** A block of wood: a box from `a` to `b` (its axis), `w` × `d` across, turned `turn` rad about its axis. */
export interface WoodBlock {
  readonly kind: WoodKind;
  /** Which chain of blocks it belongs to (the trunk, a leader, a limb `brazo-<tier>-<n>`, a branch, a root). */
  readonly chain: string;
  readonly a: V3;
  readonly b: V3;
  readonly w: number;
  readonly d: number;
  readonly turn: number;
}
/** Where a giant insect perches: the top of a limb, its width and slope. */
export interface BranchPerch {
  readonly tree: string;
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly width: number;
  readonly slopeDeg: number;
}
/** Where a colony hangs its nest: under a limb, where a branch forks off it. */
export interface NestSite {
  readonly tree: string;
  readonly x: number;
  readonly y: number;
  readonly z: number;
}
export interface ColossalTree {
  readonly id: string;
  /** Where it is born: its foot on the wall. */
  readonly foot: V3;
  /** Which way it grows (unit, into the hall). */
  readonly axis: V3;
  /** How far its trunk and leaders reach from the wall into the hall, m. */
  readonly depth: number;
  readonly wood: readonly WoodBlock[];
  readonly perches: readonly BranchPerch[];
  readonly nests: readonly NestSite[];
  /** What stands in the way (swimming, flying, the carpets): its trunk's and leaders' blocks near the lake, as boxes. */
  readonly solids: readonly Solid[];
  /** The bark down the wall where a giant insect clings head up (the bee's rest: its long root into the lake), if it has one. */
  readonly reposo?: CortezaDeReposo;
}

const sub = (p: V3, q: V3): V3 => ({ x: p.x - q.x, y: p.y - q.y, z: p.z - q.z });
const add = (p: V3, q: V3, k = 1): V3 => ({ x: p.x + q.x * k, y: p.y + q.y * k, z: p.z + q.z * k });
const len = (p: V3) => Math.hypot(p.x, p.y, p.z);
const dot = (p: V3, q: V3) => p.x * q.x + p.y * q.y + p.z * q.z;
const norm = (p: V3): V3 => {
  const l = len(p) || 1;
  return { x: p.x / l, y: p.y / l, z: p.z / l };
};
const cross = (p: V3, q: V3): V3 => ({ x: p.y * q.z - p.z * q.y, y: p.z * q.x - p.x * q.z, z: p.x * q.y - p.y * q.x });

/** A block's frame: its centre, its axis (`ay`, unit, length `len`) and its two sides (`ax` for w, `az` for d), turned. */
export function blockFrame(b: WoodBlock): { c: V3; ax: V3; ay: V3; az: V3; len: number } {
  const v = sub(b.b, b.a);
  const ay = norm(v);
  const ref = Math.abs(ay.y) < 0.99 ? { x: 0, y: 1, z: 0 } : { x: 1, y: 0, z: 0 };
  const e1 = norm(cross(ay, ref));
  const e2 = cross(e1, ay);
  const c = Math.cos(b.turn);
  const s = Math.sin(b.turn);
  const ax = add({ x: e1.x * c, y: e1.y * c, z: e1.z * c }, e2, s);
  const az = add({ x: e2.x * c, y: e2.y * c, z: e2.z * c }, e1, -s);
  return { c: add(b.a, v, 0.5), ax, ay, az, len: len(v) };
}
/** Its eight corners. */
export function blockCorners(b: WoodBlock): V3[] {
  const f = blockFrame(b);
  const out: V3[] = [];
  for (const i of [-0.5, 0.5]) for (const j of [-0.5, 0.5]) for (const k of [-0.5, 0.5]) out.push(add(add(add(f.c, f.ay, i * f.len), f.ax, j * b.w), f.az, k * b.d));
  return out;
}
/** Whether a point is inside a block. */
export function inBlock(b: WoodBlock, p: V3): boolean {
  const f = blockFrame(b);
  const d = sub(p, f.c);
  return Math.abs(dot(d, f.ay)) < f.len / 2 && Math.abs(dot(d, f.ax)) < b.w / 2 && Math.abs(dot(d, f.az)) < b.d / 2;
}

/** The golden angle, rad. */
const GOLDEN = Math.PI * (3 - Math.sqrt(5));
/**
 * `n` directions spread evenly over the sphere (a Fibonacci lattice: each the middle of the same area, 4π/n sr), from
 * the upper pole down, the first `turnDeg` from east (+x) towards north (+z). Unit vectors.
 */
export function fibonacciDirs(n: number, turnDeg: number): V3[] {
  const out: V3[] = [];
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * i + 1) / n;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const f = (turnDeg * Math.PI) / 180 + i * GOLDEN;
    out.push({ x: r * Math.cos(f), y, z: r * Math.sin(f) });
  }
  return out;
}
/** How far apart along the wall (radius `r`) each direction is from its nearest neighbour: the least, the mean and the most, m. */
export function wallSpacing(dirs: readonly V3[], r: number): { min: number; mean: number; max: number } {
  const nn = dirs.map((p) => Math.min(...dirs.filter((q) => q !== p).map((q) => Math.acos(Math.max(-1, Math.min(1, dot(p, q)))) * r)));
  return { min: Math.min(...nn), mean: nn.reduce((a, b) => a + b, 0) / nn.length, max: Math.max(...nn) };
}

/** What the hall gives the trees of its wall. */
export interface WallRoom {
  /** The sphere's middle and radius. */
  readonly centre: V3;
  readonly r: number;
  /** Every tree's foot (unit directions from the middle; fibonacciDirs): each tree grows in its own share of the wall. */
  readonly feet: readonly V3[];
  /** Whether wood may be within `m` m of `p` (false in what the hall keeps clear: its middle, the floors, the gates' view). */
  readonly free: (p: V3, m: number) => boolean;
  /** The lake's surface and the carpets' sky way (the perches are over both). */
  readonly waterY: number;
  readonly sky: number;
}
/** The long root of one tree: down the wall to `joinY` at azimuth `az` (rad, from east towards north), then straight down into the lake. */
export interface LakeRoot {
  readonly az: number;
  readonly joinY: number;
}

/** Cuts a fine polyline into stretches of varied length (`next()` m each): their ends and where along (0–1) each ends. */
function stretches(pts: readonly V3[], next: () => number): { a: V3; b: V3; u0: number; u1: number }[] {
  let total = 0;
  for (let i = 1; i < pts.length; i++) total += len(sub(pts[i]!, pts[i - 1]!));
  const out: { a: V3; b: V3; u0: number; u1: number }[] = [];
  let acc = 0;
  let want = next();
  let a = pts[0]!;
  let ua = 0;
  for (let i = 1; i < pts.length; i++) {
    acc += len(sub(pts[i]!, pts[i - 1]!));
    const last = i === pts.length - 1;
    if (acc >= want || last) {
      const u = acc / total;
      if (last && out.length && acc - ua * total < want * 0.4) {
        const prev = out.pop()!;
        out.push({ ...prev, b: pts[i]!, u1: 1 });
      } else out.push({ a, b: pts[i]!, u0: ua, u1: u });
      a = pts[i]!;
      ua = u;
      want = acc + next();
    }
  }
  return out;
}


/**
 * One cedar born from the wall at foot `k` of `room.feet`, growing into the hall (D44). Undefined where its foot is in
 * what the hall keeps clear or the room in front of it is thinner than CEDRO_PARED.minDepth. Deterministic by its id.
 * `lake`: its long root down the wall into the lake (the bee's rest).
 */
export function wallTree(id: string, k: number, room: WallRoom, lake?: LakeRoot): ColossalTree | undefined {
  const C = room.centre;
  const R = room.r;
  const P = CEDRO_PARED.value;
  const gap = CEDRO.roofGap.value;
  const u = room.feet[k]!;
  const F = add(C, u, R);
  if (!room.free(F, 0)) return undefined;
  const hashOf = (s: string, h0: number) => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), h0) | 0;
  const seed = hashOf(id, 2166136261);
  const seq = (key: string) => {
    const kk = hashOf(key, seed);
    let i = 0;
    const r = () => hash01(kk, i++);
    return { r, R: (a: number, b: number) => a + (b - a) * r() };
  };
  const others = room.feet.filter((_, i) => i !== k);
  const fromC = (p: V3) => len(sub(p, C));
  /** In its own share of the wall: nearer (by angle from the middle) its foot than any other's, by CEDRO.roofGap + m. */
  const inCell = (p: V3, m: number) => {
    const d = fromC(p);
    const dir = norm(sub(p, C));
    const own = Math.acos(Math.max(-1, Math.min(1, dot(dir, u))));
    for (const v of others) if (Math.acos(Math.max(-1, Math.min(1, dot(dir, v)))) - own < (gap + m) / d) return false;
    return true;
  };
  const ok = (p: V3, m: number) => fromC(p) <= R - gap - m && room.free(p, m) && inCell(p, m);

  // Its axis: into the hall, square to the wall within CEDRO_PARED.tiltDeg.
  const inward = { x: -u.x, y: -u.y, z: -u.z };
  const frameOf = (n: V3) => {
    const e1 = norm(cross(n, Math.abs(n.y) < 0.9 ? { x: 0, y: 1, z: 0 } : { x: 1, y: 0, z: 0 }));
    return { e1, e2: cross(n, e1) };
  };
  const w0f = frameOf(inward);
  const st = seq("eje");
  const tilt = Math.tan((st.R(0, P.tiltDeg) * Math.PI) / 180);
  const ta = st.R(0, 2 * Math.PI);
  const a = norm(add(add(inward, w0f.e1, Math.cos(ta) * tilt), w0f.e2, Math.sin(ta) * tilt));
  const { e1, e2 } = frameOf(a);
  const at = (s: number) => add(F, a, s);

  // How deep it may grow: along its axis until the hall's room ends (its first 20 m are in the wall's reach).
  let depth = 0;
  for (let s = 2; s <= P.reachIn; s += 2) {
    const p = at(s);
    if (!(room.free(p, 4) && inCell(p, 4) && (s < 20 || fromC(p) <= R - gap))) break;
    depth = s;
  }
  if (depth < P.minDepth) return undefined;
  const D = depth;
  const bs = P.block;
  const Ds = CEDRO.width.value * 2 * Math.max(60, D);
  const fork = CEDRO.fork.value * D;
  const trunkW = (s: number) => Ds * (1 + (CEDRO.flare.value - 1) * Math.max(0, 1 - s / (0.3 * D)) ** 2) * (1 - 0.15 * Math.min(1, Math.max(0, s) / fork));

  const wood: WoodBlock[] = [];
  const perches: BranchPerch[] = [];
  const nests: NestSite[] = [];
  /** A chain of blocks along a polyline, each its width at its middle; each a little longer (they join). */
  const chain = (kind: WoodKind, cid: string, pts: readonly V3[], wOf: (u: number, p: V3) => number, step: readonly [number, number], turn0: number, jitter = 0.45) => {
    const s = seq(`cadena:${cid}`);
    const out: (WoodBlock & { u0: number; u1: number })[] = [];
    for (const q of stretches(pts, () => s.R(step[0], step[1]))) {
      const um = (q.u0 + q.u1) / 2;
      const w = wOf(um, add(q.a, sub(q.b, q.a), 0.5)) * s.R(0.9, 1.08);
      const v = sub(q.b, q.a);
      const grow = Math.min(w * 0.3, len(v) * 0.08);
      const uu = norm(v);
      let turn = turn0 + s.R(-jitter, jitter);
      if (Math.abs(turn) < 0.05) turn += 0.1;
      const b: WoodBlock = { kind, chain: cid, a: add(q.a, uu, -grow), b: add(q.b, uu, grow), w, d: w * s.R(0.78, 0.95), turn };
      wood.push(b);
      out.push({ ...b, u0: q.u0, u1: q.u1 });
    }
    return out;
  };
  /**
   * A way along the shell through `p0` (the sphere round the hall's middle at p0's distance, `sink` m nearer the wall per
   * metre), heading `t0`, bending `bend` rad per metre about the radius: every 6 m, up to `max` m, while `keep` holds.
   */
  const alongShell = (p0: V3, t0: V3, max: number, bend: number, keep: (p: V3, u: number) => boolean, sink = 0): V3[] => {
    const out = [p0];
    let p = p0;
    let rho = fromC(p0);
    let t = t0;
    for (let l = 6; l <= max; l += 6) {
      const w = norm(sub(p, C));
      t = norm(sub(t, { x: w.x * dot(t, w), y: w.y * dot(t, w), z: w.z * dot(t, w) }));
      const c = Math.cos(bend * 6);
      const sn = Math.sin(bend * 6);
      t = add({ x: t.x * c, y: t.y * c, z: t.z * c }, cross(w, t), sn);
      rho += sink * 6;
      const q = add(C, norm(add(w, t, 6 / rho)), rho);
      if (!keep(q, l / max)) break;
      out.push(q);
      p = q;
    }
    return out;
  };
  /** A direction in the plane square to `n`, turned `ang` from `t` (unit, square to n) about n. */
  const turnAbout = (t: V3, n: V3, ang: number) => add({ x: t.x * Math.cos(ang), y: t.y * Math.cos(ang), z: t.z * Math.cos(ang) }, cross(n, t), Math.sin(ang));

  // ── The trunk: columnar and massive, flared where it comes out of the wall, up to its fork ──
  const s0 = seq("tronco");
  const ts: V3[] = [];
  for (let s = -0.1 * Ds - 3; s < fork; s += 8) ts.push(at(s));
  ts.push(at(fork));
  chain("tallo", "tronco", ts, (_u, p) => trunkW(dot(sub(p, F), a)), [16 * bs, 26 * bs], s0.R(0, Math.PI));
  // ── Its leaders: erect (along its axis), a little apart, up to its depth ──
  const nLead = D >= 90 ? CEDRO.leaders.value : 1;
  const wLead = (Ds * 0.85) / Math.sqrt(nLead);
  const leaders: V3[][] = [];
  for (let i = 0; i < nLead; i++) {
    const s = seq(`guia:${i}`);
    const az = (i * 2 * Math.PI) / nLead + s.R(-0.3, 0.3);
    const d = add({ x: e1.x * Math.cos(az), y: e1.y * Math.cos(az), z: e1.z * Math.cos(az) }, e2, Math.sin(az));
    const out = nLead > 1 ? 0.1 * D * s.R(0.8, 1.2) : 0;
    const base = add(at(fork), d, nLead > 1 ? 0.22 * Ds : 0);
    const raw = [base, add(add(at(fork + 0.45 * (D - fork)), d, 0.6 * out), d, nLead > 1 ? 0.22 * Ds : 0), add(at(D - wLead * 0.25), d, out)];
    // Cut where it leaves the hall's room.
    const pts: V3[] = [raw[0]!];
    for (let j = 1; j < raw.length; j++) {
      const p = raw[j - 1]!;
      const q = raw[j]!;
      const n = Math.max(1, Math.ceil(len(sub(q, p)) / 4));
      let stop = false;
      for (let m = 1; m <= n; m++) {
        const r = add(p, sub(q, p), m / n);
        if (!ok(r, 2)) {
          stop = true;
          break;
        }
        pts.push(r);
      }
      if (stop) break;
    }
    if (pts.length < 2) continue;
    leaders.push(pts);
    chain("tallo", `guia-${i}`, pts, (uu) => wLead * (1 - 0.6 * uu), [16 * bs, 26 * bs], az);
  }
  /** Where a leader is at depth s (along its polyline), or the trunk's axis. */
  const srcAt = (i: number, s: number): { p: V3; w: number } => {
    if (s <= fork || !leaders.length) return { p: at(s), w: trunkW(s) };
    const ps = leaders[i % leaders.length]!;
    for (let m = 1; m < ps.length; m++) {
      const p = ps[m - 1]!;
      const q = ps[m]!;
      const dq = dot(sub(q, F), a);
      if (s <= dq || m === ps.length - 1) {
        const dp = dot(sub(p, F), a);
        const f = Math.max(0, Math.min(1, (s - dp) / (dq - dp || 1)));
        return { p: add(p, sub(q, p), f), w: wLead * (1 - 0.6 * Math.min(1, (s - fork) / (D - fork || 1))) };
      }
    }
    return { p: ps.at(-1)!, w: wLead * 0.4 };
  };

  // ── The crown: tiers of level limbs on shells parallel to the wall (the cedar's level tiers, the wall its ground) ──
  const T = CEDRO.tiers.value;
  const limbsOf: { blocks: (WoodBlock & { u0: number; u1: number })[] }[] = [];
  for (let i = 0; i < T; i++) {
    const s = seq(`piso:${i}`);
    const f = i / Math.max(1, T - 1);
    const depthAt = D * (0.38 + 0.56 * f + (i > 0 && i < T - 1 ? s.R(-0.05, 0.05) : 0));
    const rot = s.R(0, 2 * Math.PI) + i * 2.39996;
    for (let j = 0; j < CEDRO.limbs.value; j++) {
      const sj = seq(`brazo:${i}:${j}`);
      const az = rot + (j * 2 * Math.PI) / CEDRO.limbs.value + sj.R(-0.3, 0.3);
      const src = srcAt(j, depthAt);
      const t0 = add({ x: e1.x * Math.cos(az), y: e1.y * Math.cos(az), z: e1.z * Math.cos(az) }, e2, Math.sin(az));
      const w0 = Math.min(src.w * 0.75, Ds * (0.5 - 0.2 * f));
      const w1 = Math.max(1.4, w0 * 0.22);
      const reach = P.limbReach * sj.R(0.8, 1);
      const pts = alongShell(src.p, t0, reach, sj.R(-0.0012, 0.0012), (q, uu) => ok(q, (w0 + (w1 - w0) * uu) / 2 + 2));
      if (pts.length < 4) continue;
      limbsOf.push({ blocks: chain("brazo", `brazo-${i}-${j}`, pts, (uu) => w0 + (w1 - w0) * uu, [18 * bs, 28 * bs], 0, 0.2) });
    }
  }
  // Branches off each limb, alternating sides, in the limb's shell (one block each); a fine twig off each (D32: bare,
  // many branches with room to see through them).
  const TW = CEDRO.twigs.value;
  limbsOf.forEach(({ blocks }, n) => {
    const s = seq(`ramas:${n}`);
    const total = blocks.reduce((acc, b) => acc + blockFrame(b).len, 0);
    let side = s.r() < 0.5 ? 1 : -1;
    for (let at0 = 0.28 * total; at0 < 0.94 * total; at0 += s.R(P.branchEvery[0], P.branchEvery[1])) {
      let acc = 0;
      const b = blocks.find((q) => (acc += blockFrame(q).len) >= at0) ?? blocks.at(-1)!;
      const fb = blockFrame(b);
      const into = Math.max(0, Math.min(1, 1 - (acc - at0) / fb.len));
      const from = add(fb.c, fb.ay, (into - 0.5) * fb.len);
      const rad = norm(sub(from, C));
      const dir = turnAbout(norm(sub(fb.ay, { x: rad.x * dot(fb.ay, rad), y: rad.y * dot(fb.ay, rad), z: rad.z * dot(fb.ay, rad) })), rad, side * s.R(0.9, 1.2));
      side = -side;
      const bl = Math.min(P.branchMax, (total - at0) * 0.45 + 14);
      const bw = Math.max(1.2, (b.w / Math.sqrt(3)) * 0.9);
      const pts = alongShell(from, dir, bl, 0, (q) => ok(q, bw / 2 + 1));
      if (pts.length < 3) continue;
      const end = pts.at(-1)!;
      const got = len(sub(end, from));
      chain("rama", `rama-${n}-${Math.round(at0)}`, [from, end], () => bw * 0.8, [got, got + 0.01], 0, 0.3);
      // Its twigs, forward of square, alternating.
      let sd = s.r() < 0.5 ? 1 : -1;
      const bdir = norm(sub(end, from));
      for (let q = 0; q < TW.per; q++) {
        const uu = (q + 1) / (TW.per + 1);
        const p = add(from, sub(end, from), uu);
        const tdir = turnAbout(bdir, norm(sub(p, C)), sd * ((TW.angDeg * Math.PI) / 180) * s.R(0.85, 1.15));
        sd = -sd;
        const tl = TW.len * got * (1 - 0.35 * uu) * s.R(0.85, 1.1);
        if (tl < 7) continue;
        const tp = alongShell(p, tdir, tl, 0, (r) => ok(r, TW.w));
        if (tp.length < 2) continue;
        const tg = len(sub(tp.at(-1)!, p));
        if (tg < 5) continue;
        chain("ramilla", `ramilla-${n}-${Math.round(at0)}-${q}`, [p, tp.at(-1)!], () => TW.w, [tg, tg + 0.01], 0, 0.3);
      }
      if (b.w > 4 && s.r() < 0.45 && from.y > room.sky + 10 && from.y > room.waterY + 10 && rad.y > -0.2) nests.push({ tree: id, x: from.x, y: from.y - b.w / 2 - 2, z: from.z });
    }
  });

  // ── Its roots on the wall round its foot, gripping the rock (D19: «largas raíces»), half sunk in it ──
  const rootW0 = 0.4 * Ds * CEDRO.flare.value;
  const fu = frameOf(u);
  for (let i = 0; i < P.roots; i++) {
    const s = seq(`raiz:${i}`);
    const ang = (i * 2 * Math.PI) / P.roots + s.R(-0.4, 0.4);
    const t0 = add({ x: fu.e1.x * Math.cos(ang), y: fu.e1.y * Math.cos(ang), z: fu.e1.z * Math.cos(ang) }, fu.e2, Math.sin(ang));
    const start = add(C, u, R - 0.25 * rootW0);
    const pts = alongShell(start, t0, s.R(P.rootLen[0], P.rootLen[1]), s.R(-0.004, 0.004), (q) => room.free(q, 0) && inCell(q, 0), 0.0015);
    if (pts.length < 3) continue;
    chain("raiz", `raiz-pared-${i}`, pts, (uu) => rootW0 * (1 - 0.7 * uu), [14 * bs, 22 * bs], 0, 0.2);
  }
  // ── The long root (one tree's): along the wall to its meridian, then straight down it into the lake ──
  let reposo: CortezaDeReposo | undefined;
  if (lake) {
    const wl = 0.4 * Ds;
    const rho = R - 0.25 * wl;
    const dirAt = (az: number, y: number) => {
      const wy = Math.max(-1, Math.min(1, (y - C.y) / rho));
      const h = Math.sqrt(1 - wy * wy);
      return { x: h * Math.cos(az), y: wy, z: h * Math.sin(az) };
    };
    const join = dirAt(lake.az, lake.joinY);
    const om = Math.acos(Math.max(-1, Math.min(1, dot(u, join))));
    const pts: V3[] = [];
    const n1 = Math.max(1, Math.ceil((om * rho) / 6));
    for (let i = 0; i <= n1; i++) {
      const f = i / n1;
      const sa = Math.sin(om) || 1;
      const d = om < 1e-6 ? u : add({ x: (u.x * Math.sin((1 - f) * om)) / sa, y: (u.y * Math.sin((1 - f) * om)) / sa, z: (u.z * Math.sin((1 - f) * om)) / sa }, join, Math.sin(f * om) / sa);
      pts.push(add(C, d, rho));
    }
    for (let y = lake.joinY - 6; y > room.waterY - 14; y -= 6) pts.push(add(C, dirAt(lake.az, y), rho));
    pts.push(add(C, dirAt(lake.az, room.waterY - 14), rho));
    chain("raiz", "raiz-lago", pts, (uu) => wl * (1 - 0.35 * uu), [14 * bs, 20 * bs], 0, 0);
    // Her bark: from the root's axis on its meridian, inward (towards the hall) to where its wood ends, every 2 m of height.
    const nx = -Math.cos(lake.az);
    const nz = -Math.sin(lake.az);
    const rootBlocks = wood.filter((b) => b.chain === "raiz-lago");
    const y0 = room.waterY + 1;
    const y1 = lake.joinY - 10;
    const table: { x: number; z: number }[] = [];
    for (let y = y0; y <= y1 + 1e-9; y += 2) {
      const ax = add(C, dirAt(lake.az, y), rho);
      let t = 0;
      while (t < wl && rootBlocks.some((b) => inBlock(b, { x: ax.x + nx * t, y, z: ax.z + nz * t }))) t += 0.25;
      table.push({ x: ax.x + nx * (t + 0.3), z: ax.z + nz * (t + 0.3) });
    }
    reposo = {
      y0,
      y1,
      nx,
      nz,
      at: (y: number) => {
        const f = Math.max(0, Math.min(table.length - 1, (y - y0) / 2));
        const i = Math.min(table.length - 2, Math.floor(f));
        const p = table[i]!;
        const q = table[i + 1] ?? p;
        const u = f - i;
        return { x: p.x + (q.x - p.x) * u, z: p.z + (q.z - p.z) * u };
      },
    };
  }

  // ── Perches: the top of every limb wide and level enough, over the lake and the carpets' sky, every
  // CEDRO.perch.everyM m, none where other wood is over it (in its headroom) nor in the rock ──
  const PP = CEDRO.perch.value;
  const overs = wood.filter((b) => b.kind !== "raiz").map((b) => {
    const f = blockFrame(b);
    return { b, f, r: Math.hypot(f.len, b.w, b.d) / 2 };
  });
  /** Wood over her feet within her headroom (other blocks; her own limb's block from 2 m up). */
  const covered = (p: V3, self: WoodBlock) => {
    for (let h = 0.5; h <= PP.headroomM; h += 1.5) {
      const q = { x: p.x, y: p.y + h, z: p.z };
      for (const { b, f, r } of overs) {
        if ((b === self && h < 2) || Math.abs(q.x - f.c.x) > r || Math.abs(q.y - f.c.y) > r || Math.abs(q.z - f.c.z) > r) continue;
        const d = sub(q, f.c);
        if (Math.abs(dot(d, f.ay)) < f.len / 2 && Math.abs(dot(d, f.ax)) < b.w / 2 && Math.abs(dot(d, f.az)) < b.d / 2) return true;
      }
    }
    return false;
  };
  for (const b of wood) {
    if (b.kind !== "brazo") continue;
    const fb = blockFrame(b);
    const slope = (Math.asin(Math.min(1, Math.abs(fb.ay.y))) * 180) / Math.PI;
    const width = Math.min(b.w, b.d);
    if (width < PP.minWidth || slope > PP.maxSlopeDeg) continue;
    const hy = (Math.abs(fb.ax.y) * b.w + Math.abs(fb.az.y) * b.d) / 2;
    const kk = Math.max(1, Math.floor(fb.len / PP.everyM));
    for (let i = 0; i < kk; i++) {
      const p = add(fb.c, fb.ay, ((i + 0.5) / kk - 0.5) * fb.len);
      const top = { x: p.x, y: p.y + hy, z: p.z };
      if (top.y < room.sky + 20 || top.y < room.waterY + 5 || fromC(top) > R - 3) continue;
      if (!covered(top, b)) perches.push({ tree: id, ...top, width, slopeDeg: slope });
    }
  }

  // Solids: its trunk and leaders near the lake (she swims and flies round them; the carpets too).
  const solids: Solid[] = [];
  for (const b of wood) {
    if (b.kind !== "tallo") continue;
    const cs = blockCorners(b);
    const ys = cs.map((p) => p.y);
    if (Math.min(...ys) > room.sky + 20) continue;
    solids.push({ x0: Math.min(...cs.map((p) => p.x)), x1: Math.max(...cs.map((p) => p.x)), z0: Math.min(...cs.map((p) => p.z)), z1: Math.max(...cs.map((p) => p.z)), y0: Math.min(...ys), y1: Math.max(...ys) });
  }
  return { id, foot: F, axis: a, depth: D, wood, perches, nests, solids, ...(reposo ? { reposo } : {}) };
}

/**
 * A ROOT AFLOAT (T52): where a building's tree stood in the lake until D44 its carpet station stays (until D42 takes the
 * carpets out of the hall, T51), on a piece of root at the surface: its landing, no solids, and the root drawn under it.
 * `top`: what the carpets take it for (a column up to the roof: they fly round nothing there).
 */
export function raizFlotante(at: { readonly id: string; readonly x: number; readonly z: number }, toward: number, top: number): { foot: { x: number; z: number; landing: Rect }; solids: Solid[]; top: number; wood: WoodBlock } {
  const HP = 5.6;
  const landing = { x0: at.x - HP, x1: at.x + HP, z0: at.z - HP, z1: at.z + HP };
  const c = Math.cos(toward);
  const s = Math.sin(toward);
  const L = HP + 4;
  return {
    foot: { x: at.x, z: at.z, landing },
    solids: [],
    top,
    wood: { kind: "raiz", chain: `raiz-flotante-${at.id}`, a: { x: at.x - c * L, y: -3.1, z: at.z - s * L }, b: { x: at.x + c * L, y: -3.1, z: at.z + s * L }, w: 2 * HP + 1.5, d: 6, turn: 0 },
  };
}
