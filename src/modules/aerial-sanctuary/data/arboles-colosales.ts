import type { Rect, Solid } from "../domain/walk";
import { fact } from "./sources";
import { hash01 } from "@modules/fauna/domain/roam";

/**
 * THE COLOSSAL TREES OF THE HALL, REBUILT FROM SCRATCH AS WISTERIAS (Berón 2026-12-07: «parecen ciempiés… columnas sin
 * variación en el ancho del tronco y todas las ramas parecen secundarias y son súper pequeñas, todo lo contrario del
 * árbol de referencia»; «en Unity para recrear árboles se formaba su tronco y ramas mediante bloques de diferentes
 * tamaños que se juntaban y a cada bloque se lo giraba»; «el árbol de referencia tiene ramas que llegan a la altura
 * máxima y no el tronco»; «quizás sale mejor rehacerlos de cero»). The reference: the Great Wisteria of Ashikaga and the
 * pink Wisteria floribunda 'Rosea' ('Honbeni'), docs/research/glicinia.md. Pure: each tree as blocks of wood (each a
 * box turned along its stretch and about its own axis, as Cold Sanctuary's CubeTree.cs), masses of leaves, hanging
 * racemes, the perches and nest sites its branches give the giant insects, the solids that stand in the way (its trunk
 * and arms) and the root under its carpet station. FICCIÓN at its size; its proportions, from the real one.
 */
export const GLICINIA = {
  /** Trunk width on the lake's bed over its width where it opens (a wisteria's trunk flares and is fluted, UConn). */
  flare: fact(1.8, "ficcion", "nuestro, del tronco acanalado y acampanado de la glicinia (UConn Plant Database)"),
  /** Stems twisted into the trunk, clockwise (W. floribunda twines clockwise), and their turns up to the fork. */
  stems: fact(3, "ficcion", "nuestro; W. floribunda se enrosca en sentido horario (Wikipedia, UConn)"),
  twist: fact(0.9, "ficcion", "nuestro: vueltas de los tallos hasta la horquilla"),
  /** Where the trunk opens into its arms: this share of the whole height (a short trunk, long arms: the reference). */
  fork: fact(0.22, "ficcion", "nuestro, de la Gran Glicinia de Ashikaga (tronco corto, ramas largas)"),
  /** The trunk's width at its fork over the tree's height at its axis (ours: Ashikaga's racemes over its trunk, 0,46). */
  width: fact(0.065, "ficcion", "nuestro: con 0,46 racimo/tronco de 'Rosea' (46 cm / Ø 1 m), racimos de 9 a 16 m"),
  /** Its main arms, two from each stem. */
  arms: fact(6, "ficcion", "nuestro: pocas ramas principales y muy gruesas (la referencia)"),
  /** Leonardo's rule: a fork keeps the area, Σ dᵢ² = d² (Eloy 2011, Phys. Rev. Lett. 107, 258101). */
  leonardo: fact(2, "real", "Eloy, C. (2011), Leonardo's rule, self-similarity and wind-induced stresses in trees, Phys. Rev. Lett. 107, 258101: exponente ~2 (1,8–2,3)"),
  /** Under the roof over its highest twig (Berón 2026-12-07: «que se acerquen a 8 m del techo en su altura total»), m. */
  roofGap: fact(8, "ficcion", "Berón 2026-12-07"),
  /** The racemes, m (ours: 'Rosea' 46 cm racemes on a trunk of Ø 1 m, at the trees' scale). */
  raceme: fact({ min: 9, max: 16 }, "ficcion", "Trees and Shrubs Online: 'Rosea', racimos de hasta 46 cm (18 in); escalados con el tronco"),
  /** The racemes' tones: all pink ('Honbeni': pale rose tipped purple; Berón 2026-12-07 «creo que todas eran rosa»). */
  pinks: fact([0, 1, 2, 3] as readonly number[], "ficcion", "Wikipedia, W. floribunda 'Hon-beni' ('Rosea'): rosa pálido con la punta púrpura; Berón 2026-12-07"),
  /** A perch: a stretch of branch on which a giant insect stands (ours: wide enough for its feet, not steeper than 35°). */
  perch: fact({ minWidth: 2.4, maxSlopeDeg: 35, everyM: 6 }, "ficcion", "nuestro (Berón 2026-12-07: «suficiente área en sus ramas para todos los insectos (posarse, hacer nidos)»)"),
} as const;

export interface V3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}
export type WoodKind = "raiz" | "tallo" | "brazo" | "rama" | "ramilla";
/** A block of wood: a box from `a` to `b` (its axis), `w` × `d` across, turned `turn` rad about its axis. */
export interface WoodBlock {
  readonly kind: WoodKind;
  /** Which chain of blocks it belongs to (a stem, an arm, a branch). */
  readonly chain: string;
  readonly a: V3;
  readonly b: V3;
  readonly w: number;
  readonly d: number;
  readonly turn: number;
}
/** A mass of leaves: a flat block, `yaw` and `tilt` turned; `tone` 0–4, light to dark green. */
export interface LeafBlock {
  readonly c: V3;
  readonly size: { readonly w: number; readonly h: number; readonly d: number };
  readonly yaw: number;
  readonly tilt: number;
  readonly tone: number;
}
/** A hanging raceme: where it hangs from, its length and width, its pink `tone` (GLICINIA.pinks). */
export interface Raceme {
  readonly p: V3;
  readonly len: number;
  readonly w: number;
  readonly tone: number;
  readonly yaw: number;
}
/** Where a giant insect perches: the top of a branch, its width and slope. */
export interface BranchPerch {
  readonly tree: string;
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly width: number;
  readonly slopeDeg: number;
}
/** Where a colony hangs its nest: under a fork of a thick arm (as the wild bees' combs of Cold Sanctuary's CubeTree). */
export interface NestSite {
  readonly tree: string;
  readonly x: number;
  readonly y: number;
  readonly z: number;
}
export interface ColossalTree {
  readonly id: string;
  readonly x: number;
  readonly z: number;
  /** Its highest point (its highest arm's, GLICINIA.roofGap under the roof) and where its trunk opens. */
  readonly top: number;
  readonly split: number;
  /** The highest point of its trunk's stems. */
  readonly trunkTop: number;
  readonly wood: readonly WoodBlock[];
  readonly leaves: readonly LeafBlock[];
  readonly racemes: readonly Raceme[];
  readonly perches: readonly BranchPerch[];
  readonly nests: readonly NestSite[];
  /** What stands in the way (walking, swimming, the carpets): each block of its trunk and arms as its box. */
  readonly solids: readonly Solid[];
  /** Its carpet station's spot: on a root at the lake's surface, clear of its trunk and arms up to the carpets' sky. */
  readonly foot: { readonly x: number; readonly z: number; readonly landing: Rect };
  /** Its trunk's width at height y. */
  trunkWidth(y: number): number;
}

const sub = (p: V3, q: V3): V3 => ({ x: p.x - q.x, y: p.y - q.y, z: p.z - q.z });
const add = (p: V3, q: V3, k = 1): V3 => ({ x: p.x + q.x * k, y: p.y + q.y * k, z: p.z + q.z * k });
const len = (p: V3) => Math.hypot(p.x, p.y, p.z);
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

/** What the hall gives a tree: its roof, how far it may reach each way, where the hall's middle is and the carpets' sky. */
export interface TreeRoom {
  readonly roof: (x: number, z: number) => number;
  /** How far from its axis it may reach towards azimuth `az` (rad), m. */
  readonly room: (az: number) => number;
  /** The azimuth towards the hall's middle (its station faces it; its arms reach farthest there). */
  readonly toward: number;
  readonly sky: number;
}

const BED = -40;

/** Points of a smooth curve through `ps` (Catmull-Rom), every ~1 m. */
function curve(ps: readonly V3[]): V3[] {
  const out: V3[] = [];
  for (let i = 0; i + 1 < ps.length; i++) {
    const p0 = ps[Math.max(0, i - 1)]!;
    const p1 = ps[i]!;
    const p2 = ps[i + 1]!;
    const p3 = ps[Math.min(ps.length - 1, i + 2)]!;
    const n = Math.max(2, Math.ceil(len(sub(p2, p1)) / 2));
    for (let k = 0; k < n; k++) {
      const t = k / n;
      const t2 = t * t;
      const t3 = t2 * t;
      const f = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push({ x: f(p0.x, p1.x, p2.x, p3.x), y: f(p0.y, p1.y, p2.y, p3.y), z: f(p0.z, p1.z, p2.z, p3.z) });
    }
  }
  out.push(ps.at(-1)!);
  return out;
}

/** Cuts a fine polyline into stretches of varied length (`next()` m each): their ends and where along (0–1) each ends. */
function stretches(pts: readonly V3[], next: () => number, count?: number): { a: V3; b: V3; u0: number; u1: number }[] {
  let total = 0;
  for (let i = 1; i < pts.length; i++) total += len(sub(pts[i]!, pts[i - 1]!));
  if (count) {
    // A fixed number of blocks, each its share of the length (so they shift smoothly as the curve stretches).
    const ws = Array.from({ length: count }, () => next());
    const sum = ws.reduce((a, b) => a + b, 0);
    const at = (u: number): V3 => {
      let acc = 0;
      for (let i = 1; i < pts.length; i++) {
        const l = len(sub(pts[i]!, pts[i - 1]!));
        if (acc + l >= u * total) return add(pts[i - 1]!, sub(pts[i]!, pts[i - 1]!), l ? (u * total - acc) / l : 0);
        acc += l;
      }
      return pts.at(-1)!;
    };
    const out: { a: V3; b: V3; u0: number; u1: number }[] = [];
    let u0 = 0;
    for (const w of ws) {
      const u1 = Math.min(1, u0 + w / sum);
      out.push({ a: at(u0), b: at(u1), u0, u1 });
      u0 = u1;
    }
    return out;
  }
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

/** One colossal wisteria standing at (x, z) on the lake's bed. Deterministic by its id. */
export function colossalTree(at: { readonly id: string; readonly x: number; readonly z: number }, hallIn: TreeRoom): ColossalTree {
  // The room each way, kept by hundredths of a radian (it is asked for every leaf and raceme).
  const rooms = new Map<number, number>();
  const hall: TreeRoom = {
    ...hallIn,
    room: (az: number) => {
      const k = Math.round((((az % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) * 100);
      let r = rooms.get(k);
      if (r === undefined) rooms.set(k, (r = hallIn.room(k / 100)));
      return r;
    },
  };
  const seed = [...at.id].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) | 0;
  const T0 = hall.roof(at.x, at.z) - GLICINIA.roofGap.value;
  const split = GLICINIA.fork.value * T0;
  const Ds = GLICINIA.width.value * T0;
  const trunkWidth = (y: number) => {
    const f = Math.min(1, Math.max(0, (y - BED) / (split - BED)));
    return Ds * (1 + (GLICINIA.flare.value - 1 + 0.15) * (1 - f) ** 1.6);
  };
  // The tree for a height scale `hs` of its arms: bisected below so its highest point is GLICINIA.roofGap under the roof.
  // `mode`: one arm alone (`onlyArm`, to find its height), the skeleton (stems, roots and arms: what the hall's layout
  // needs) or the whole tree (with its branches, leaves, racemes, perches and nests: for drawing and the fauna).
  const build = (hs: readonly number[], mode: "brazo" | "esqueleto" | "entero", onlyArm = -1) => {
    const armsOnly = mode === "brazo";
    // Each part draws from its own sequence (keyed by what it is), so a part cut short never changes the others.
    let cur = { k: 0, i: 0 };
    const use = (key: string) => {
      const prev = cur;
      cur = { k: [...key].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), seed) | 0, i: 0 };
      return prev;
    };
    const r = () => hash01(cur.k, cur.i++);
    const R = (a: number, b: number) => a + (b - a) * r();
    const wood: WoodBlock[] = [];
    const leaves: LeafBlock[] = [];
    const racemes: Raceme[] = [];
    const perches: BranchPerch[] = [];
    const nests: NestSite[] = [];
    const axis = (y: number): V3 => {
      // A gentle lean of the trunk, away from the hall's middle and back (a wisteria's trunk is never straight).
      const f = Math.min(1, Math.max(0, (y - BED) / (split - BED)));
      const k = 0.4 * Ds * Math.sin(Math.PI * f) + 0.15 * Ds * Math.sin(3 * Math.PI * f);
      return { x: at.x - Math.cos(hall.toward) * k, y, z: at.z - Math.sin(hall.toward) * k };
    };
    const horiz = (p: V3) => Math.hypot(p.x - at.x, p.z - at.z);
    const azOf = (p: V3) => Math.atan2(p.z - at.z, p.x - at.x);
    const inRoom = (p: V3, m = 0) => horiz(p) <= hall.room(azOf(p)) - m;
    /** A chain of blocks along a polyline, its width from `w0` to `w1`; each block a little longer (they join). */
    const chain = (kind: WoodKind, id: string, pts: readonly V3[], w0: number, w1: number, step: [number, number], turn0: number, count?: number) => {
      const out: (WoodBlock & { u0: number; u1: number })[] = [];
      const back = use(`cadena:${id}`);
      for (const s of stretches(curve(pts), () => R(step[0], step[1]), count)) {
        const um = (s.u0 + s.u1) / 2;
        const w = (w0 + (w1 - w0) * um) * R(0.88, 1.1);
        const v = sub(s.b, s.a);
        const grow = Math.min(w * 0.35, len(v) * 0.08);
        const u = norm(v);
        let turn = turn0 + R(-0.45, 0.45);
        if (Math.abs(turn) < 0.05) turn += 0.1;
        const b: WoodBlock = { kind, chain: id, a: add(s.a, u, -grow), b: add(s.b, u, grow), w, d: w * R(0.72, 0.95), turn };
        wood.push(b);
        out.push({ ...b, u0: s.u0, u1: s.u1 });
      }
      cur = back;
      return out;
    };

    // ── The trunk: three stems twisted clockwise round a core, flared on the bed, fluted (GLICINIA.flare, stems, twist) ──
    use("tronco");
    const ys: number[] = [];
    for (let y = BED; y < split; y += 6) ys.push(y);
    ys.push(split);
    const th0 = R(0, Math.PI * 2);
    const turns = GLICINIA.twist.value * Math.PI * 2;
    const stemAt = (i: number, y: number): V3 => {
      const f = (y - BED) / (split - BED);
      const th = th0 + (i * Math.PI * 2) / GLICINIA.stems.value + turns * f;
      const c = axis(y);
      const rr = (0.27 + 0.05 * Math.sin(5 * Math.PI * f + i)) * trunkWidth(y);
      return { x: c.x + Math.cos(th) * rr, y, z: c.z + Math.sin(th) * rr };
    };
    const wTop = Ds / Math.sqrt(GLICINIA.stems.value);
    if (!armsOnly) for (let i = 0; i < GLICINIA.stems.value; i++)
      chain("tallo", `tallo-${i}`, ys.map((y) => stemAt(i, y)), (trunkWidth(BED) / Math.sqrt(GLICINIA.stems.value)) * 0.98, wTop * 0.98, [9, 22], th0 + i);
    if (!armsOnly) chain("tallo", "alma", ys.filter((y) => y < split - 4).map(axis), trunkWidth(BED) * 0.55, Ds * 0.5, [10, 20], th0);
    const trunkTop = armsOnly ? split : Math.max(...wood.map((b) => Math.max(b.a.y, b.b.y)));

    // ── Roots on the bed (all under water): buttresses out from the flared foot ──
    for (let i = 0; i < (armsOnly ? 0 : 9); i++) {
      use(`raiz:${i}`);
      const az = (i / 9) * Math.PI * 2 + R(-0.2, 0.2);
      const d = { x: Math.cos(az), y: 0, z: Math.sin(az) };
      const w = trunkWidth(BED) * R(0.18, 0.26);
      const p0 = add(axis(-w * 0.8 - 3), d, trunkWidth(-10) * 0.35);
      const p1 = add({ ...p0, y: BED + w * 0.6 + 4 }, d, R(16, 26));
      const p2 = add({ ...p0, y: BED + w * 0.3 }, d, R(36, 52));
      chain("raiz", `raiz-${i}`, [p0, p1, p2], w, w * 0.35, [12, 20], az);
    }

    // ── The arms: six thick limbs out of the fork, rising past the trunk to the top and arching down ──
    const wArm = Ds / Math.sqrt(GLICINIA.arms.value);
    const armBlocks: (WoodBlock & { u0: number; u1: number })[][] = [];
    for (let k = 0; k < GLICINIA.arms.value; k++) {
      if (onlyArm >= 0 && k !== onlyArm) continue;
      use(`brazo:${k}`);
      const az = hall.toward + (k * Math.PI * 2) / GLICINIA.arms.value + R(-0.25, 0.25);
      const d = { x: Math.cos(az), y: 0, z: Math.sin(az) };
      const side = { x: -d.z, y: 0, z: d.x };
      const reach = Math.min(200, hall.room(az)) * R(0.7, 0.8);
      const rank = k === 0 ? 0 : 1 + Math.floor(R(0, 5));
      // Its apex under the roof over it (the pyramid's roof is higher towards the middle), the first the highest.
      const apex = add(axis(split), d, 0.55 * reach);
      const top = split + hs[k]! * (hall.roof(apex.x, apex.z) - GLICINIA.roofGap.value - split) * (1 - 0.06 * rank);
      const rise = top - split;
      const wander = R(-0.12, 0.12) * reach;
      const P = (h: number, y: number, s: number) => add(add({ ...axis(split), y }, d, h), side, s * wander);
      const start = add(stemAt(k % GLICINIA.stems.value, split), d, 0.15 * Ds);
      const pts = [start, P(0.3 * reach, split + 0.5 * rise, 0.4), P(0.55 * reach, top, 1), P(0.8 * reach, top - 0.18 * rise, 0.6), P(reach, top - 0.45 * rise, 0.2)];
      armBlocks.push(chain("brazo", `brazo-${k}`, pts, wArm, wArm * 0.28, [14, 26], az, Math.round(reach / 6 + (0.8 * (T0 - split)) / 20)));
    }

    if (mode !== "entero") return { wood, leaves, racemes, perches, nests, trunkTop };
    // ── Branches off the arms (Leonardo: thinner by √3), rising a little and falling; twigs off them, hanging ──
    const dropLeaves = (b: WoodBlock, every: number) => {
      const back = use(`hojas:${b.chain}:${b.a.x.toFixed(1)}:${every}`);
      const f = blockFrame(b);
      const k = Math.max(1, Math.round(f.len / every));
      for (let i = 0; i < k; i++) {
        const p = add(f.c, f.ay, ((i + 0.5) / k - 0.5) * f.len);
        const a = R(0, Math.PI * 2);
        const off = b.w / 2 + R(1, 4);
        const c = { x: p.x + Math.cos(a) * off * 0.8, y: p.y + R(0.5, 1) * off, z: p.z + Math.sin(a) * off * 0.8 };
        const size = { w: R(6, 10), h: R(1.8, 3), d: R(4, 7) };
        const yaw = R(0, Math.PI);
        const tilt = R(-0.35, 0.35);
        const tone = Math.floor(R(0, 5));
        // Never closer to the roof than its branches may come (GLICINIA.roofGap).
        if (!inRoom(c, 2) || hall.roof(c.x, c.z) - (c.y + size.h / 2 + size.w / 2) < GLICINIA.roofGap.value + 0.2) continue;
        leaves.push({ c, size, yaw, tilt, tone });
      }
      cur = back;
    };
    const hangRacemes = (b: WoodBlock, every: number) => {
      const back = use(`racimos:${b.chain}:${b.a.x.toFixed(1)}`);
      const f = blockFrame(b);
      const k = Math.max(1, Math.round(f.len / every));
      for (let i = 0; i < k; i++) {
        const p = add(f.c, f.ay, ((i + 0.5) / k - 0.5) * f.len);
        const a = R(0, Math.PI * 2);
        const q = { x: p.x + Math.cos(a) * R(0, b.w / 2 + 3), y: p.y - b.w / 2 - R(0, 1.5), z: p.z + Math.sin(a) * R(0, b.w / 2 + 3) };
        const L = R(GLICINIA.raceme.value.min, GLICINIA.raceme.value.max);
        if (q.y - L < hall.sky + 12 || !inRoom(q, 2)) continue;
        racemes.push({ p: q, len: L, w: L * R(0.17, 0.23), tone: GLICINIA.pinks.value[Math.floor(R(0, GLICINIA.pinks.value.length))]!, yaw: R(0, Math.PI) });
      }
      cur = back;
    };
    const twig = (id: string, from: V3, az: number, pitch: number, L: number, w: number, steps: number, droop: number, kind: WoodKind) => {
      const pts = [from];
      let p = from;
      let pt = pitch;
      for (let s = 0; s < steps; s++) {
        const dir = { x: Math.cos(az) * Math.cos(pt), y: Math.sin(pt), z: Math.sin(az) * Math.cos(pt) };
        const q = add(p, dir, L / steps);
        if (!inRoom(q, 4) || q.y < hall.sky + 30 || hall.roof(q.x, q.z) - q.y < GLICINIA.roofGap.value + w + 2) break;
        pts.push(q);
        p = q;
        pt -= droop;
      }
      if (pts.length < 2) return [];
      return chain(kind, id, pts, w, Math.max(0.8, w * 0.45), [L / steps / 1.6, L / steps], az);
    };
    armBlocks.forEach((arm, k) => {
      use(`ramas:${k}`);
      const az0 = azOf(arm.at(-1)!.b);
      for (const b of arm) if (b.u0 > 0.3) dropLeaves(b, 5);
      for (const b of arm) if (b.u0 > 0.45) hangRacemes(b, 5);
      const forks = [0.32, 0.46, 0.58, 0.7, 0.8, 0.9].filter(() => r() < 0.85);
      forks.forEach((u, j) => {
        use(`rama:${k}:${j}`);
        const b = arm.find((q) => q.u1 >= u) ?? arm.at(-1)!;
        const f = blockFrame(b);
        const from = add(f.c, f.ay, (((u - b.u0) / Math.max(1e-6, b.u1 - b.u0)) - 0.5) * f.len);
        if (b.w > 4) nests.push({ tree: at.id, x: from.x, y: from.y - b.w / 2 - 2, z: from.z });
        const side = j % 2 ? 1 : -1;
        const az = az0 + side * R(0.5, 1.2);
        const scale = Math.min(200, hall.room(az0)) / 170;
        const branch = twig(`rama-${k}-${j}`, from, az, R(0.05, 0.3), R(45, 80) * scale, (b.w / Math.sqrt(3)) * 1.1, 4, R(0.35, 0.5), "rama");
        branch.forEach((rb, i) => {
          dropLeaves(rb, 3);
          hangRacemes(rb, 3.2);
          if (i === 0) return;
          for (const s2 of [-1, 1]) {
            use(`ramilla:${k}:${j}:${i}:${s2}`);
            const tw = twig(`ramilla-${k}-${j}-${i}-${s2}`, rb.b, azOf(rb.b) + s2 * R(0.6, 1.2), R(-0.7, -0.3), R(14, 26) * scale, Math.max(1, rb.w / Math.sqrt(2)), 2, R(0.5, 0.8), "ramilla");
            for (const t of tw) {
              dropLeaves(t, 2.6);
              hangRacemes(t, 2.6);
            }
          }
        });
      });
    });
    // Leaves along the arms' tops too, on their highest stretch (where the reference's arms reach the top).
    for (const arm of armBlocks) for (const b of arm) if (b.u0 > 0.3 && b.u1 < 0.7) dropLeaves(b, 7);

    // ── Perches: the top of every arm and branch wide and flat enough, every GLICINIA.perch.everyM m ──
    const P = GLICINIA.perch.value;
    for (const b of wood) {
      if (b.kind !== "brazo" && b.kind !== "rama") continue;
      const f = blockFrame(b);
      const slope = (Math.asin(Math.min(1, Math.abs(f.ay.y))) * 180) / Math.PI;
      const width = Math.min(b.w, b.d);
      if (width < P.minWidth || slope > P.maxSlopeDeg) continue;
      const k = Math.max(1, Math.floor(f.len / P.everyM));
      for (let i = 0; i < k; i++) {
        const p = add(f.c, f.ay, ((i + 0.5) / k - 0.5) * f.len);
        perches.push({ tree: at.id, x: p.x, y: p.y + b.d / 2, z: p.z, width, slopeDeg: slope });
      }
    }
    return { wood, leaves, racemes, perches, nests, trunkTop };
  };
  // Each arm's apex: halved until its highest corner is GLICINIA.roofGap under the roof (the first arm, the highest), or
  // more for the others, lower by rank (`gapOf`); the branches never come nearer the roof than their arms.
  const gapOf = (wood: readonly WoodBlock[], chainId: string) => {
    let g = Infinity;
    for (const b of wood) if (b.chain === chainId) for (const p of blockCorners(b)) g = Math.min(g, hall.roof(p.x, p.z) - p.y);
    return g;
  };
  const hs = Array.from({ length: GLICINIA.arms.value }, () => 0.4);
  for (let k = 0; k < hs.length; k++) {
    // The first arm reaches the top; the others arch lower, in tiers (the crown in layers, like the reference's).
    const extra = k === 0 ? 0 : k % 2 ? 10 + 30 * hash01(seed, 900 + k) : 90 + 120 * hash01(seed, 900 + k);
    // The gap falls almost linearly as the arm rises: a few secant steps, kept on the safe side (never nearer the roof).
    const want = GLICINIA.roofGap.value + 0.3 + extra;
    const f = (h: number) => {
      hs[k] = h;
      return gapOf(build(hs, "brazo", k).wood, `brazo-${k}`) - want;
    };
    let h0 = 0.8;
    let f0 = f(h0);
    let h1 = 1;
    let f1 = f(h1);
    for (let i = 0; i < 5 && Math.abs(f1) > 0.3 && f1 !== f0; i++) {
      const h2 = Math.min(3, Math.max(0.3, h1 - (f1 * (h1 - h0)) / (f1 - f0)));
      [h0, f0] = [h1, f1];
      h1 = h2;
      f1 = f(h1);
    }
    // Then bracket it (safe below, too near above) and halve.
    let lo = h1;
    for (let i = 0; i < 40 && f(lo) < 0; i++) lo -= 0.004;
    let hi = lo + 0.004;
    for (let i = 0; i < 40 && f(hi) >= 0; i++) hi += 0.004;
    for (let i = 0; i < 4; i++) {
      const m = (lo + hi) / 2;
      if (f(m) >= 0) lo = m;
      else hi = m;
    }
    hs[k] = lo;
  }
  const t = build(hs, "esqueleto");
  let top = -Infinity;
  for (const b of t.wood) for (const p of blockCorners(b)) top = Math.max(top, p.y);

  // Solids: its stems and arms (the carpets and she go round them); the roots stay under the water, the thin wood aside.
  const solids: Solid[] = [];
  for (const b of t.wood) {
    if (b.kind === "raiz" || b.kind === "ramilla" || b.kind === "rama") continue;
    const cs = blockCorners(b);
    // Only up to a little over the carpets' sky: above it nothing flies but her with the gravity control.
    if (Math.min(...cs.map((p) => p.y)) > hall.sky + 20) continue;
    solids.push({ x0: Math.min(...cs.map((p) => p.x)), x1: Math.max(...cs.map((p) => p.x)), z0: Math.min(...cs.map((p) => p.z)), z1: Math.max(...cs.map((p) => p.z)), y0: Math.min(...cs.map((p) => p.y)), y1: Math.max(...cs.map((p) => p.y)) });
  }
  // Its foot: on a root at the surface, towards the hall's middle (or round it), its landing and its lane clear.
  const H = 5.6;
  const LANE = 2.5;
  let foot: ColossalTree["foot"] | undefined;
  for (let k = 0; k < 24 && !foot; k++) {
    const az = hall.toward + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.27;
    for (let d = trunkWidth(0) / 2; d < trunkWidth(0) / 2 + 60 && !foot; d += 1) {
      const x = at.x + Math.cos(az) * d;
      const z = at.z + Math.sin(az) * d;
      const landing = { x0: x - H, x1: x + H, z0: z - H, z1: z + H };
      const clear = solids.every((s) => {
        const m = s.y0 < 4 ? 1.5 : 0;
        const onPad = s.x0 < landing.x1 + m && s.x1 > landing.x0 - m && s.z0 < landing.z1 + m && s.z1 > landing.z0 - m && s.y0 < 4 && s.y1 > -1;
        const onLane = s.x0 < x + LANE + 3 && s.x1 > x - LANE - 3 && s.z0 < z + LANE + 3 && s.z1 > z - LANE - 3 && s.y0 < hall.sky + 6 && s.y1 > 0;
        return !onPad && !onLane;
      });
      if (clear) foot = { x, z, landing };
    }
  }
  if (!foot) throw new Error(`árbol colosal ${at.id}: ningún sitio para su estación del pie`);
  // The root under the landing, its top just under the water (drawn; she stands on the landing).
  const fa = Math.atan2(foot.z - at.z, foot.x - at.x);
  const rootEnd = { x: foot.x + Math.cos(fa) * (H - 0.5), y: -3.1, z: foot.z + Math.sin(fa) * (H - 0.5) };
  const footRoot: WoodBlock = { kind: "raiz", chain: "raiz-pie", a: { x: at.x + Math.cos(fa) * trunkWidth(0) * 0.25, y: -3.1, z: at.z + Math.sin(fa) * trunkWidth(0) * 0.25 }, b: rootEnd, w: 2 * H + 1.5, d: 6, turn: 0 };
  // The whole tree only when it is drawn or its perches are asked for (the layout needs only its skeleton).
  let whole: (ReturnType<typeof build> & { wood: WoodBlock[] }) | undefined;
  const full = () => {
    if (!whole) {
      const w = build(hs, "entero");
      whole = { ...w, wood: [...w.wood, footRoot] };
    }
    return whole;
  };
  return {
    id: at.id,
    x: at.x,
    z: at.z,
    top,
    split,
    trunkTop: t.trunkTop,
    get wood() {
      return full().wood;
    },
    get leaves() {
      return full().leaves;
    },
    get racemes() {
      return full().racemes;
    },
    get perches() {
      return full().perches;
    },
    get nests() {
      return full().nests;
    },
    solids,
    foot,
    trunkWidth,
  };
}
