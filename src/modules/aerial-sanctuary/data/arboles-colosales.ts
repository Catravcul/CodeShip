import type { Rect, Solid } from "../domain/walk";
import { fact } from "./sources";
import { hash01 } from "@modules/fauna/domain/roam";

/**
 * THE COLOSSAL TREES OF THE HALL: CEDARS OF LEBANON (T37; Berón 2026-12-09, D19: «buscaba árboles con ramas muy grandes y
 * horizontales para que den la impresión de que dibujan las nubes del cielo… imaginaba a los insectos gigantes posados
 * sobre las ramas… ¿a menos que quitemos hojas y flores?… ¿quizás deberían ser negros? ¿plateados? Y con largas raíces
 * que parezcan más bien árboles invertidos»; D24: «el cedro»). Before (2026-12-07 to 2026-12-09), wisterias with pink
 * racemes. Cedrus libani as it is (Wikipedia, «Cedrus libani», after Farjon 2010, A Handbook of the World's Conifers):
 * a massive, columnar trunk; first-order branches that grow large and spread horizontally, the second-order ones dense
 * and in a horizontal plane; the crown conical when young and broad and flat-topped (tabular) when old, the old open-grown
 * trees split into several large erect leaders; the bark dark grey to blackish brown; the needles light green to
 * glaucous green. Pure: each tree as blocks of wood (each a box turned along its stretch and about its own axis, as Cold
 * Sanctuary's CubeTree.cs), bare (no leaves, no flowers: D32, Berón 2026-12-09: «parece que los árboles tienen hojas,
 * quítalas, pues cubren mucho la vista; debemos ser capaces de ver árboles con muchas ramas y a la vez que dejen espacio
 * para ver a través de ellos»; the flat plates of T37 are gone), many fine twigs in its level tiers, the perches and nest
 * sites its limbs give the giant insects, the solids that stand in the way (its trunk, over and under the water) and the root under
 * its carpet station. Under the lake, long roots: the crown mirrored, an inverted tree. FICCIÓN at its size; its
 * proportions, from the real one.
 */
export const CEDRO = {
  /** Trunk width at its fork over the tree's height (the real: up to 2,5 m across in a tree of up to 40 m). */
  width: fact(0.0625, "real", "Wikipedia, «Cedrus libani» (Farjon 2010): hasta 40 m de alto y un tronco columnar de hasta 2,5 m de diámetro (2,5/40)"),
  /** Its foot flared at the water over its width at the fork (ours). */
  flare: fact(1.5, "ficcion", "nuestro: el pie del tronco, acampanado a ras del agua"),
  /** Where the trunk opens into its erect leaders: this share of its height (old open-grown trees, several leaders). */
  fork: fact(0.5, "ficcion", "nuestro; los viejos a cielo abierto se dividen en varias ramas grandes y erguidas (Wikipedia, «Cedrus libani»)"),
  leaders: fact(3, "ficcion", "nuestro: tres guías erguidas (Wikipedia: «several large, erect branches»)"),
  /** The tiers of horizontal limbs and the limbs of each (a whorl, turned from tier to tier). */
  tiers: fact(5, "ficcion", "nuestro: los pisos de ramas horizontales del cedro, bien separados (D24)"),
  limbs: fact(5, "ficcion", "nuestro: brazos por piso"),
  /** The lowest tier, as a share of the height (and never under the carpets' sky + 45 m). */
  crownFrom: fact(0.3, "ficcion", "nuestro: la copa por encima del paso de las alfombras"),
  /** How steep a limb or a branch may be past its first stretch (its first, ascending, as a young tree's). */
  levelDeg: fact(12, "real", "Wikipedia, «Cedrus libani»: las ramas de primer orden crecen y se extienden horizontales; las de segundo orden, densas, en un plano horizontal"),
  /** Under the roof over its highest point (Berón 2026-12-07: «que se acerquen a 8 m del techo en su altura total»), m. */
  roofGap: fact(8, "ficcion", "Berón 2026-12-07"),
  /**
   * Its blocks as long as in a tree of `refH` m or longer, in proportion to its height (D36: in the sphere the cedars are
   * ~880 m, not ~600; the same number of blocks, so the same cost: rendimiento-nave.md).
   */
  blocks: fact({ refH: 604 }, "ficcion", "nuestro (D36): los cedros de la esfera, con los bloques de los de 604 m del rombo"),
  /** The longest a limb may be, m (ours: the hall's room between neighbours). */
  maxReach: fact(200, "ficcion", "nuestro"),
  /** The bark: dark grey to blackish (the real), with silver glints where it faces the light (ours, D19 «¿negros? ¿plateados?»). */
  bark: fact("gris oscuro a pardo negruzco", "real", "Wikipedia, «Cedrus libani»: corteza gris oscura a pardo negruzca, áspera y escamosa"),
  /**
   * Bare (D32): no foliage. Its second-order branches, dense and in a horizontal plane (the real), as fine twigs off each
   * branch: `per` of them, alternating sides, `angDeg` forward of square, `len` of the branch long, `w` m wide (ours).
   */
  twigs: fact({ per: 2, angDeg: 50, len: 0.5, w: 0.7 }, "ficcion", "nuestro; Wikipedia, «Cedrus libani»: las ramas de segundo orden, densas, en un plano horizontal; sin hojas (D32, Berón 2026-12-09: «quítalas… que dejen espacio para ver a través»)"),
  /** The roots under the lake: an inverted tree, its depth a share of the height, its tiers and limbs, its reach the crown's. */
  roots: fact({ depth: 0.75, tiers: 4, limbs: 5, reach: 0.95 }, "ficcion", "Berón 2026-12-09 (D19): «largas raíces que parezcan más bien árboles invertidos»"),
  /** A perch: a stretch of limb on which a giant insect stands, and the room it needs over it (ours). */
  perch: fact({ minWidth: 2.4, maxSlopeDeg: 35, everyM: 8, headroomM: 14 }, "ficcion", "nuestro (Berón 2026-12-09, D19: «los insectos gigantes posados sobre las ramas»)"),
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
  readonly x: number;
  readonly z: number;
  /** Its highest point (its leaders', CEDRO.roofGap under the roof) and where its trunk opens into its leaders. */
  readonly top: number;
  readonly split: number;
  /** The highest point of its trunk and leaders. */
  readonly trunkTop: number;
  readonly wood: readonly WoodBlock[];
  readonly perches: readonly BranchPerch[];
  readonly nests: readonly NestSite[];
  /** What stands in the way (walking, swimming, the carpets): each block of its trunk and taproot as its box. */
  readonly solids: readonly Solid[];
  /** Its carpet station's spot: on a root at the lake's surface, clear of its trunk up to the carpets' sky. */
  readonly foot: { readonly x: number; readonly z: number; readonly landing: Rect };
  /** Its trunk's width at height y (under the water, its taproot's). */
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

/** What the hall gives a tree: its roof and floor, how far it may reach each way, where the hall's middle is and the carpets' sky. */
export interface TreeRoom {
  readonly roof: (x: number, z: number) => number;
  /** The bottom under the water (the rhombus' lower faces): the roots keep CEDRO.roofGap over it. */
  readonly floor: (x: number, z: number) => number;
  /** How far from its axis it may reach towards azimuth `az` (rad), m. */
  readonly room: (az: number) => number;
  /** The azimuth towards the hall's middle (its station faces it). */
  readonly toward: number;
  readonly sky: number;
}

/** Points of a smooth curve through `ps` (Catmull-Rom), every ~2 m. */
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

/** One colossal cedar standing at (x, z) out of the lake. Deterministic by its id. */
export function colossalTree(at: { readonly id: string; readonly x: number; readonly z: number }, hallIn: TreeRoom): ColossalTree {
  // The room each way, kept by hundredths of a radian.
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
  const C = CEDRO;
  const gap = C.roofGap.value;
  const hashOf = (s: string, h0: number) => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), h0) | 0;
  const seed = hashOf(at.id, 2166136261);
  const horiz = (p: V3) => Math.hypot(p.x - at.x, p.z - at.z);
  const azOf = (p: V3) => Math.atan2(p.z - at.z, p.x - at.x);
  const inRoom = (p: V3, m = 0) => horiz(p) <= Math.min(C.maxReach.value, hall.room(azOf(p))) - m;

  /** The tree for the height `H` of its leaders' tips: only its trunk and leaders (to fit it under the roof) or whole. */
  const build = (H: number, whole: boolean) => {
    // Each part draws from its own sequence (keyed by what it is), so a part cut short never changes the others.
    const seq = (key: string) => {
      const k = hashOf(key, seed);
      let i = 0;
      const r = () => hash01(k, i++);
      return { r, R: (a: number, b: number) => a + (b - a) * r() };
    };
    const split = C.fork.value * H;
    const blockScale = Math.max(1, H / C.blocks.value.refH);
    const Ds = C.width.value * H;
    const depth = C.roots.value.depth * H;
    const collar = 0.05 * H;
    const flareOf = (y: number) => 1 + (C.flare.value - 1) * Math.max(0, 1 - Math.abs(y) / (0.12 * H)) ** 2;
    const trunkWidth = (y: number) => (y >= 0 ? Ds * flareOf(y) * (1 - 0.15 * Math.min(1, y / split)) : Ds * flareOf(y) * (1 - 0.45 * Math.min(1, -y / depth)));
    const lean = seq("inclinacion").R(0, Math.PI * 2);
    /** The trunk's axis: a gentle sway, as an old cedar's (never quite straight). */
    const axis = (y: number): V3 => {
      const f = Math.max(-1, Math.min(1, y / split));
      const k = 0.25 * Ds * Math.sin(Math.PI * f);
      return { x: at.x + Math.cos(lean) * k, y, z: at.z + Math.sin(lean) * k };
    };
    const wood: WoodBlock[] = [];
    const perches: BranchPerch[] = [];
    const nests: NestSite[] = [];
    /** A chain of blocks along a polyline, each its width at its middle; each a little longer (they join). */
    const chain = (kind: WoodKind, id: string, pts: readonly V3[], wOf: (u: number, p: V3) => number, step: [number, number], turn0: number) => {
      const s = seq(`cadena:${id}`);
      const out: (WoodBlock & { u0: number; u1: number })[] = [];
      for (const st of stretches(pts, () => s.R(step[0], step[1]) * blockScale)) {
        const um = (st.u0 + st.u1) / 2;
        const w = wOf(um, add(st.a, sub(st.b, st.a), 0.5)) * s.R(0.9, 1.08);
        const v = sub(st.b, st.a);
        const grow = Math.min(w * 0.3, len(v) * 0.08);
        const u = norm(v);
        let turn = turn0 + s.R(-0.45, 0.45);
        if (Math.abs(turn) < 0.05) turn += 0.1;
        const b: WoodBlock = { kind, chain: id, a: add(st.a, u, -grow), b: add(st.b, u, grow), w, d: w * s.R(0.78, 0.95), turn };
        wood.push(b);
        out.push({ ...b, u0: st.u0, u1: st.u1 });
      }
      return out;
    };
    /** A fine curve through `ps`, cut where it leaves its room or comes too near the roof (or the floor, under the water). */
    const clipped = (ps: readonly V3[], w: (u: number) => number, under = false): V3[] => {
      const fine = curve(ps);
      let total = 0;
      for (let i = 1; i < fine.length; i++) total += len(sub(fine[i]!, fine[i - 1]!));
      const out: V3[] = [fine[0]!];
      let acc = 0;
      for (let i = 1; i < fine.length; i++) {
        const q = fine[i]!;
        acc += len(sub(q, fine[i - 1]!));
        const wq = w(acc / total);
        const near = under ? q.y - hall.floor(q.x, q.z) < gap + wq + 2 : hall.roof(q.x, q.z) - q.y < gap + wq + 2;
        if (!inRoom(q, 4) || near) break;
        out.push(q);
      }
      return out;
    };

    // ── The trunk: columnar and massive, flared at the water, from its root collar up to its fork ──
    const s0 = seq("tronco");
    const ys: number[] = [];
    for (let y = -collar; y < split; y += 10) ys.push(y);
    ys.push(split);
    chain("tallo", "tronco", ys.map(axis), (_u, p) => trunkWidth(p.y), [16, 26], s0.R(0, Math.PI));
    // ── Its leaders: erect, a little apart, up to the top (the old tree's flat crown is theirs and their tiers') ──
    const leaders: V3[][] = [];
    const wLead = (Ds * 0.85) / Math.sqrt(C.leaders.value);
    for (let i = 0; i < C.leaders.value; i++) {
      const s = seq(`guia:${i}`);
      const az = lean + (i * 2 * Math.PI) / C.leaders.value + s.R(-0.3, 0.3);
      const d = { x: Math.cos(az), y: 0, z: Math.sin(az) };
      const out = 0.1 * H * s.R(0.8, 1.2);
      const base = add(axis(split), d, 0.22 * Ds);
      const pts = [base, add({ ...axis(split + 0.45 * (H - split)), x: base.x, z: base.z }, d, 0.6 * out), add({ ...axis(H - wLead * 0.25), x: base.x, z: base.z }, d, out)];
      leaders.push(pts);
      chain("tallo", `guia-${i}`, pts, (u) => wLead * (1 - 0.6 * u), [16, 26], az);
    }
    /** Where a leader is at height y (along its polyline). */
    const leaderAt = (i: number, y: number): V3 => {
      const ps = leaders[i % leaders.length]!;
      for (let k = 1; k < ps.length; k++) {
        const p = ps[k - 1]!;
        const q = ps[k]!;
        if (y <= q.y || k === ps.length - 1) {
          const f = Math.max(0, Math.min(1, (y - p.y) / (q.y - p.y || 1)));
          return add(p, sub(q, p), f);
        }
      }
      return ps.at(-1)!;
    };
    const trunkTop = Math.max(...wood.flatMap((b) => blockCorners(b).map((p) => p.y)));
    if (!whole) return { wood, perches, nests, trunkTop, split, trunkWidth, axis };

    // ── The crown: tiers of horizontal limbs, each a whorl, turned from tier to tier; branches flat beside them ──
    const T = C.tiers.value;
    const yLow = Math.max(hall.sky + 45, C.crownFrom.value * H);
    const yHigh = H - 0.03 * H;
    const P = C.perch.value;
    const TW = C.twigs.value;
    const limbsOf: { blocks: (WoodBlock & { u0: number; u1: number })[]; az: number }[] = [];
    for (let i = 0; i < T; i++) {
      const s = seq(`piso:${i}`);
      const f = i / (T - 1);
      const sp = (yHigh - yLow) / (T - 1);
      const y = yLow + f * (yHigh - yLow) + (i > 0 && i < T - 1 ? s.R(-0.2, 0.2) * sp : 0);
      const rot = hall.toward + i * 2.39996 + s.R(-0.2, 0.2);
      for (let j = 0; j < C.limbs.value; j++) {
        const sj = seq(`brazo:${i}:${j}`);
        const az = rot + (j * 2 * Math.PI) / C.limbs.value + sj.R(-0.3, 0.3);
        const d = { x: Math.cos(az), y: 0, z: Math.sin(az) };
        const side = { x: -d.z, y: 0, z: d.x };
        const fromLeader = y > split;
        const src = fromLeader ? leaderAt(j, y) : axis(y);
        const srcW = fromLeader ? wLead * (1 - 0.6 * Math.min(1, (y - split) / (H - split))) : trunkWidth(y);
        const L = Math.min(C.maxReach.value, hall.room(az)) * sj.R(0.86, 0.96) * (1 - 0.12 * f);
        const w0 = Math.min(srcW * 0.75, Ds * (0.5 - 0.2 * f));
        const w1 = Math.max(1.4, w0 * 0.22);
        const rise = i === T - 1 ? 0 : 0.04 * L;
        const wander = sj.R(-0.06, 0.06) * L;
        const Pt = (u: number, up: number, sd: number) => add(add({ ...src, y: y + up }, d, u * L), side, sd * wander);
        const pts = clipped([Pt(0, 0, 0), Pt(0.2, rise, 0.3), Pt(0.55, rise + 0.012 * L, 1), Pt(1, rise + 0.03 * L, 0.4)], (u) => w0 + (w1 - w0) * u);
        if (pts.length < 6) continue;
        limbsOf.push({ blocks: chain("brazo", `brazo-${i}-${j}`, pts, (u) => w0 + (w1 - w0) * u, [18, 28], az), az });
      }
    }
    // Branches off each limb, alternating sides, level, in the limb's plane (one block each); fine twigs off each (D32:
    // bare, many branches with room to see through them).
    const twigsOff = (from: V3, az: number, bl: number, key: string, s: { r: () => number; R: (a: number, b: number) => number }) => {
      let sd = s.r() < 0.5 ? 1 : -1;
      for (let k = 0; k < TW.per; k++) {
        const u = (k + 1) / (TW.per + 1);
        const p = add(from, { x: Math.cos(az), y: 0, z: Math.sin(az) }, u * bl);
        const a2 = az + sd * ((TW.angDeg * Math.PI) / 180) * s.R(0.85, 1.15);
        sd = -sd;
        const tl = TW.len * bl * (1 - 0.35 * u) * s.R(0.85, 1.1);
        if (tl < 7) continue;
        const q = clipped([p, add(add(p, { x: Math.cos(a2), y: 0, z: Math.sin(a2) }, tl), { x: 0, y: 1, z: 0 }, 0.015 * tl)], () => TW.w);
        if (q.length < 3) continue;
        const got = len(sub(q.at(-1)!, p));
        chain("ramilla", `${key}-${k}`, [p, q.at(-1)!], () => TW.w, [got, got + 0.01], a2);
      }
    };
    limbsOf.forEach(({ blocks, az: azL }, n) => {
      const s = seq(`ramas:${n}`);
      const total = blocks.reduce((a, b) => a + blockFrame(b).len, 0);
      let side = s.r() < 0.5 ? 1 : -1;
      for (let at0 = 0.3 * total; at0 < 0.94 * total; at0 += s.R(11, 16) * blockScale) {
        // The fork on the limb, `at0` m along it.
        let acc = 0;
        const b = blocks.find((q) => (acc += blockFrame(q).len) >= at0) ?? blocks.at(-1)!;
        const fb = blockFrame(b);
        const into = Math.max(0, Math.min(1, 1 - (acc - at0) / fb.len));
        const from = add(add(fb.c, fb.ay, (into - 0.5) * fb.len), { x: 0, y: 1, z: 0 }, b.d * 0.2);
        const az = azL + side * s.R(0.9, 1.2);
        side = -side;
        const bl = Math.min(55, (total - at0) * 0.45 + 10);
        const bw = Math.max(1.2, (b.w / Math.sqrt(3)) * 0.9);
        const pts = clipped([from, add(add(from, { x: Math.cos(az), y: 0, z: Math.sin(az) }, bl), { x: 0, y: 1, z: 0 }, 0.02 * bl)], () => bw);
        if (pts.length < 3) continue;
        const end = pts.at(-1)!;
        const got = Math.hypot(end.x - from.x, end.z - from.z);
        const id = `rama-${n}-${Math.round(at0)}`;
        chain("rama", id, [from, end], () => bw * 0.8, [got, got + 0.01], az);
        twigsOff(from, az, got, `ramilla-${n}-${Math.round(at0)}`, s);
        if (b.w > 4 && s.r() < 0.45) nests.push({ tree: at.id, x: from.x, y: from.y - b.w / 2 - b.d * 0.2 - 2, z: from.z });
      }
    });

    // ── Under the water: the taproot and tiers of long level roots, the crown mirrored (D19, «árboles invertidos») ──
    const bottom = Math.max(-depth, hall.floor(at.x, at.z) + gap + 20);
    const ry: number[] = [];
    for (let y = -collar; y > bottom; y -= 10) ry.push(y);
    ry.push(bottom);
    chain("raiz", "raiz-alma", ry.map(axis), (_u, p) => trunkWidth(Math.min(-1, p.y)), [16, 26], s0.R(0, Math.PI));
    const RT = C.roots.value.tiers;
    for (let i = 0; i < RT; i++) {
      const s = seq(`raiz-piso:${i}`);
      const f = (i + 0.5) / RT;
      const y = -collar - 0.03 * H + f * (bottom + collar + 0.03 * H) * 0.92;
      const rot = hall.toward + 0.6 + i * 2.39996;
      for (let j = 0; j < C.roots.value.limbs; j++) {
        const sj = seq(`raiz:${i}:${j}`);
        const az = rot + (j * 2 * Math.PI) / C.roots.value.limbs + sj.R(-0.3, 0.3);
        const d = { x: Math.cos(az), y: 0, z: Math.sin(az) };
        const L = Math.min(C.maxReach.value, hall.room(az)) * C.roots.value.reach * sj.R(0.9, 1) * (1 - 0.3 * (i / Math.max(1, RT - 1)));
        const w0 = Math.min(trunkWidth(y) * 0.6, Ds * 0.45 * (1 - 0.3 * f));
        const w1 = Math.max(1.2, w0 * 0.2);
        const src = axis(y);
        const Pt = (u: number, down: number) => add({ ...src, y: y - down }, d, u * L);
        const pts = clipped([Pt(0, 0), Pt(0.2, 0.04 * L), Pt(0.6, 0.06 * L), Pt(1, 0.1 * L)], (u) => w0 + (w1 - w0) * u, true);
        if (pts.length < 6) continue;
        const blocks = chain("raiz", `raiz-brazo-${i}-${j}`, pts, (u) => w0 + (w1 - w0) * u, [14, 22], az);
        // A few side roots, level, one block each.
        let sd = 1;
        for (const b of blocks.slice(1)) {
          if (sj.r() < 0.2) continue;
          const az2 = az + sd * sj.R(0.8, 1.2);
          sd = -sd;
          const fb = blockFrame(b);
          const bl = Math.min(40, L * (1 - b.u1) * 0.45 + 6);
          const q = clipped([fb.c, add(add(fb.c, { x: Math.cos(az2), y: 0, z: Math.sin(az2) }, bl), { x: 0, y: -1, z: 0 }, 0.08 * bl)], () => b.w * 0.5, true);
          if (q.length < 3) continue;
          const got = len(sub(q.at(-1)!, fb.c));
          chain("raiz", `raiz-rama-${i}-${j}-${wood.length}`, [fb.c, q.at(-1)!], () => Math.max(1, b.w * 0.5), [got, got + 0.01], az2);
        }
      }
    }

    // ── Perches: the top of every limb wide and level enough, every CEDRO.perch.everyM m, none where a branch or twig
    // crosses over it (in its headroom) ──
    const over = wood.filter((b) => b.kind === "rama" || b.kind === "ramilla");
    const covered = (p: V3) =>
      over.some((b) => {
        const f = blockFrame(b);
        if (f.c.y - p.y < 0.5 || f.c.y - p.y > P.headroomM) return false;
        const dx = p.x - f.c.x;
        const dz = p.z - f.c.z;
        const h = Math.hypot(f.ay.x, f.ay.z) || 1;
        const along = (dx * f.ay.x + dz * f.ay.z) / h;
        const across = (-dx * f.ay.z + dz * f.ay.x) / h;
        return Math.abs(along) < (f.len * h) / 2 + 1 && Math.abs(across) < b.w / 2 + 1;
      });
    for (const b of wood) {
      if (b.kind !== "brazo") continue;
      const fb = blockFrame(b);
      const slope = (Math.asin(Math.min(1, Math.abs(fb.ay.y))) * 180) / Math.PI;
      const width = Math.min(b.w, b.d);
      if (width < P.minWidth || slope > P.maxSlopeDeg) continue;
      const k = Math.max(1, Math.floor(fb.len / P.everyM));
      for (let i = 0; i < k; i++) {
        const p = add(fb.c, fb.ay, ((i + 0.5) / k - 0.5) * fb.len);
        const top = { x: p.x, y: p.y + b.d / 2, z: p.z };
        if (!covered(top)) perches.push({ tree: at.id, ...top, width, slopeDeg: slope });
      }
    }
    return { wood, perches, nests, trunkTop, split, trunkWidth, axis };
  };

  // Its height: the leaders' tips CEDRO.roofGap under the roof (a few steps: the gap falls as the tree grows).
  let H = hall.roof(at.x, at.z) - gap;
  for (let i = 0; i < 6; i++) {
    const t = build(H, false);
    let g = Infinity;
    for (const b of t.wood) for (const p of blockCorners(b)) if (p.y > 0) g = Math.min(g, hall.roof(p.x, p.z) - p.y);
    const miss = g - (gap + 0.4);
    if (Math.abs(miss) < 0.2) break;
    H += miss * 0.9;
  }
  const t = build(H, true);
  let top = -Infinity;
  for (const b of t.wood) for (const p of blockCorners(b)) top = Math.max(top, p.y);

  // Solids: its trunk and taproot (the carpets and she go round them, she swims round them); the crown is over the carpets.
  const solids: Solid[] = [];
  for (const b of t.wood) {
    if (b.chain !== "tronco" && b.chain !== "raiz-alma") continue;
    const cs = blockCorners(b);
    if (Math.min(...cs.map((p) => p.y)) > hall.sky + 20) continue;
    solids.push({ x0: Math.min(...cs.map((p) => p.x)), x1: Math.max(...cs.map((p) => p.x)), z0: Math.min(...cs.map((p) => p.z)), z1: Math.max(...cs.map((p) => p.z)), y0: Math.min(...cs.map((p) => p.y)), y1: Math.max(...cs.map((p) => p.y)) });
  }
  // Its foot: on a root at the surface, towards the hall's middle (or round it), its landing and its lane clear.
  const HP = 5.6;
  const LANE = 2.5;
  let foot: ColossalTree["foot"] | undefined;
  for (let k = 0; k < 24 && !foot; k++) {
    const az = hall.toward + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.27;
    for (let d = t.trunkWidth(0) / 2; d < t.trunkWidth(0) / 2 + 60 && !foot; d += 1) {
      const x = at.x + Math.cos(az) * d;
      const z = at.z + Math.sin(az) * d;
      const landing = { x0: x - HP, x1: x + HP, z0: z - HP, z1: z + HP };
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
  const rootEnd = { x: foot.x + Math.cos(fa) * (HP - 0.5), y: -3.1, z: foot.z + Math.sin(fa) * (HP - 0.5) };
  const footRoot: WoodBlock = { kind: "raiz", chain: "raiz-pie", a: { x: at.x + Math.cos(fa) * t.trunkWidth(0) * 0.25, y: -3.1, z: at.z + Math.sin(fa) * t.trunkWidth(0) * 0.25 }, b: rootEnd, w: 2 * HP + 1.5, d: 6, turn: 0 };
  return {
    id: at.id,
    x: at.x,
    z: at.z,
    top,
    split: t.split,
    trunkTop: t.trunkTop,
    wood: [...t.wood, footRoot],
    perches: t.perches,
    nests: t.nests,
    solids,
    foot,
    trunkWidth: t.trunkWidth,
  };
}
