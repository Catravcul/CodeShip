import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { ICEBERGS_GLACIARES, ICE_FACTS, MONTES, RUMBO_GLACIAR, calado, pedazosDe, type BergShape, type GlacierBerg } from "@modules/sanctuary-one/data/hielo-glaciar";
import { BERG_FACTS, BERGS, tabularBerg, type BergSpec } from "@modules/sanctuary-one/data/iceberg";
import { RADIO_TEMPANO } from "@modules/sanctuary-one/data/banquisa";
import { WATER_Y } from "@modules/sanctuary-one/data/site";
import { model } from "@modules/sanctuary-one/data/catalog";

/**
 * The ice of sanctuary 1 as the photos show it (Berón 2026-12-17; data/hielo-glaciar.ts, docs/design/santuario1.md
 * «El hielo como se ve»): sculpted icebergs (fluted walls, stepped facets, a wave-cut notch at the waterline, arches and
 * overhangs, white snow on what faces up, deeper blue in the grooves and turquoise under the water), the brash and
 * growlers round them, a turquoise halo on the water over the ice under it, the fjord's navy water, and the mountains
 * round the horizon. All merged or instanced (iPhone 13): a handful of draw calls, no shadows, no render targets.
 */

// --- Noise (deterministic, cheap) -------------------------------------------------------------------------------

export function hash(i: number, j: number, k: number, s: number): number {
  let h = (i * 374761393 + j * 668265263 + k * 2147483647 + s * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const fade = (t: number) => t * t * (3 - 2 * t);
/** Value noise in 3D, 0…1. */
export function noise3(x: number, y: number, z: number, s: number): number {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = fade(x - xi), yf = fade(y - yi), zf = fade(z - zi);
  const L = (a: number, b: number, t: number) => a + (b - a) * t;
  const c = (dx: number, dy: number, dz: number) => hash(xi + dx, yi + dy, zi + dz, s);
  return L(L(L(c(0, 0, 0), c(1, 0, 0), xf), L(c(0, 1, 0), c(1, 1, 0), xf), yf), L(L(c(0, 0, 1), c(1, 0, 1), xf), L(c(0, 1, 1), c(1, 1, 1), xf), yf), zf);
}
const fbm = (x: number, y: number, z: number, s: number) => noise3(x, y, z, s) * 0.6 + noise3(x * 2.1, y * 2.1, z * 2.1, s + 7) * 0.28 + noise3(x * 4.3, y * 4.3, z * 4.3, s + 13) * 0.12;

// --- The ice's colours, face by face ------------------------------------------------------------------------------

const K = ICE_FACTS.colors;
const col = (h: number) => new THREE.Color(h);
const SNOW = col(K.nieve), WALL = col(K.pared), GROOVE = col(K.surco), WAVE = col(K.ola), SUB = col(K.sumergido), DEEP = col(0x1c6788);
const tmp = new THREE.Color();

/**
 * Paints a non-indexed geometry face by face (faceted ice): under the water turquoise to deep blue; at the waterline
 * the wet notch; what faces up, snow; the walls pale glacier blue, bluer in the grooves (`groove` per vertex, 0…1)
 * and lower down; the undersides of overhangs and arches, deep blue.
 */
export function paintIce(g: THREE.BufferGeometry, height: number, groove: Float32Array | undefined, seed: number, snowFrom = 0.8): void {
  const p = g.getAttribute("position") as THREE.BufferAttribute;
  const n = p.count;
  const colors = new Float32Array(n * 3);
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), nn = new THREE.Vector3();
  for (let f = 0; f < n; f += 3) {
    a.fromBufferAttribute(p, f);
    b.fromBufferAttribute(p, f + 1);
    c.fromBufferAttribute(p, f + 2);
    nn.subVectors(c, b).cross(b.clone().sub(a)).normalize().negate();
    const y = (a.y + b.y + c.y) / 3;
    const gr = groove ? (groove[f]! + groove[f + 1]! + groove[f + 2]!) / 3 : 0;
    const jit = hash(Math.round(a.x * 3), Math.round(a.y * 3), Math.round(a.z * 3), seed) * 0.05 - 0.025;
    if (y < -0.35) tmp.copy(SUB).lerp(DEEP, Math.min(1, -y / 9));
    else if (nn.y > 0.55 && y > snowFrom) tmp.copy(SNOW).lerp(WALL, Math.max(0, 0.25 - nn.y * 0.25) + gr * 0.3);
    else if (nn.y < -0.35) tmp.copy(GROOVE).lerp(SUB, 0.35);
    else if (y < Math.min(1.4, height * 0.25)) tmp.copy(WAVE).lerp(WALL, 0.2 + gr * -0.2 + jit);
    else {
      const low = 1 - Math.min(1, y / Math.max(2, height));
      tmp.copy(WALL).lerp(GROOVE, Math.min(0.9, gr * 0.75 + low * 0.22));
      // A white crust where the wall leans back towards the sky (snow sticks), as in the photos' facets.
      if (nn.y > 0.3) tmp.lerp(SNOW, (nn.y - 0.3) * 1.4);
    }
    tmp.offsetHSL(0, 0, jit);
    for (let k = 0; k < 3; k++) colors.set([tmp.r, tmp.g, tmp.b], (f + k) * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
}

/** The ice's material: matte, vertex coloured, with a faint blue glow of the light inside it (no shadows). */
export function iceMaterial(): THREE.MeshLambertMaterial {
  return new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x062a38, emissiveIntensity: 0.35 });
}

// --- The sculpted loft -----------------------------------------------------------------------------------------------

interface LoftOpts {
  /** The plan, a closed polygon (x, z) round its centre, any winding. */
  readonly foot: readonly (readonly [number, number])[];
  /** Height out of the water (the top of each column), m; per column by its angle and its point. */
  readonly top: (ang: number, x: number, z: number) => number;
  /** The plan's scale at a height fraction t (0 the water, 1 the column's top). */
  readonly taper: (t: number) => number;
  /** Depth under the water, m. */
  readonly draft: number;
  /** Flutes' spacing and depth, m; the wave notch's depth; the facets' step height and depth. */
  readonly flute: number;
  readonly fluteDepth: number;
  readonly notch: number;
  readonly step: number;
  readonly stepDepth: number;
  readonly seed: number;
  /** Columns round the plan. */
  readonly cols?: number;
  /** Levels above the water. */
  readonly rows?: number;
  /** Where the top cap's middle stands (default: the columns' mean, a touch higher). */
  readonly peak?: number;
}

/** A lofted, sculpted piece of ice (y = 0 at the waterline): non-indexed, flat-shaded, with its grooves per vertex. */
function loft(o: LoftOpts): { geo: THREE.BufferGeometry; groove: Float32Array; height: number } {
  const N = o.cols ?? 64;
  // (cols: enough that each flute has three or more columns)
  const M = o.rows ?? 14;
  // Resample the plan evenly by length.
  const per: number[] = [0];
  for (let i = 1; i <= o.foot.length; i++) {
    const a = o.foot[i - 1]!, b = o.foot[i % o.foot.length]!;
    per.push(per[i - 1]! + Math.hypot(b[0] - a[0], b[1] - a[1]));
  }
  const total = per[per.length - 1]!;
  const cx = o.foot.reduce((s, p) => s + p[0], 0) / o.foot.length, cz = o.foot.reduce((s, p) => s + p[1], 0) / o.foot.length;
  const pts: { x: number; z: number; s: number }[] = [];
  for (let i = 0; i < N; i++) {
    const s = (i / N) * total;
    let k = 0;
    while (per[k + 1]! < s) k++;
    const a = o.foot[k]!, b = o.foot[(k + 1) % o.foot.length]!;
    const t = (s - per[k]!) / Math.max(1e-6, per[k + 1]! - per[k]!);
    pts.push({ x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, s });
  }
  // Outward normals (whatever the winding: away from the centre).
  const nrm = pts.map((p, i) => {
    const q = pts[(i + 1) % N]!, r = pts[(i + N - 1) % N]!;
    let nx = q.z - r.z, nz = -(q.x - r.x);
    const l = Math.hypot(nx, nz) || 1;
    nx /= l;
    nz /= l;
    if (nx * (p.x - cx) + nz * (p.z - cz) < 0) {
      nx = -nx;
      nz = -nz;
    }
    return { x: nx, z: nz };
  });
  const tops = pts.map((p) => Math.max(0.08, o.top(Math.atan2(p.z - cz, p.x - cx), p.x, p.z)));
  const H = Math.max(...tops);
  // Levels: under water (fractions of the draft), the waterline, then up the column.
  const under = [-1, -0.6, -0.3, -0.12].map((f) => f * o.draft).concat([-0.7, -0.2]);
  const grid: THREE.Vector3[][] = [];
  const gro: number[][] = [];
  const levels = under.length + 1 + M;
  for (let j = 0; j < levels; j++) {
    const row: THREE.Vector3[] = [];
    const grow: number[] = [];
    for (let i = 0; i < N; i++) {
      const p = pts[i]!, n = nrm[i]!;
      let y: number;
      let t: number;
      if (j < under.length) {
        y = under[j]!;
        t = 0;
      } else {
        const u = (j - under.length) / M;
        const y0 = Math.min(0.15, tops[i]! * 0.5);
        y = y0 + (tops[i]! - y0) * u;
        t = y / tops[i]!;
      }
      // Under the water the ice spreads in a shelf (what shows turquoise), then narrows to its keel.
      const w = y < 0 ? (y > -0.15 * o.draft ? 1.12 : 1.12 - 0.6 * Math.min(1, -y / o.draft)) : o.taper(t);
      // Flutes: vertical grooves, wavering a little with height; deeper higher up (meltwater runs down them).
      const ph = (2 * Math.PI * p.s) / o.flute + 1.3 * fbm(p.s * 0.05, y * 0.08, 0, o.seed);
      const fl = Math.pow(0.5 - 0.5 * Math.cos(ph), 2.2);
      const fd = y > 0.6 ? o.fluteDepth * (0.4 + 0.6 * Math.min(1, t * 1.4)) : 0;
      // Stepped facets: the wall set back by terraces.
      const st = y > 1 ? Math.floor(y / o.step) : 0;
      const step = o.stepDepth * hash(st, Math.floor(p.s / (o.flute * 3)), 0, o.seed);
      // The wave notch: just over the waterline, the wall undercut.
      const notch = o.notch * Math.exp(-Math.pow((y - 0.45) / 0.8, 2));
      const rough = 1.4 * (fbm(p.x * 0.09, y * 0.12, p.z * 0.09, o.seed + 3) - 0.5) * Math.min(1, Math.max(0.3, H / 12));
      const inset = (y >= -0.3 ? fl * fd + step + notch : 0) + rough;
      const x = cx + (p.x - cx) * w - n.x * inset;
      const z = cz + (p.z - cz) * w - n.z * inset;
      row.push(new THREE.Vector3(x, y, z));
      grow.push(y > 0.6 ? fl * Math.min(1, fd / Math.max(0.01, o.fluteDepth)) : 0);
    }
    grid.push(row);
    gro.push(grow);
  }
  const pos: number[] = [];
  const g: number[] = [];
  const tri = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, ga: number, gb: number, gc: number) => {
    pos.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
    g.push(ga, gb, gc);
  };
  // Winding: outward faces whichever way the plan runs (checked on the first quad).
  const s0 = grid[0]!, s1 = grid[1]!;
  const out = new THREE.Vector3().subVectors(s0[1]!, s0[0]!).cross(new THREE.Vector3().subVectors(s1[0]!, s0[0]!));
  const flip = out.x * nrm[0]!.x + out.z * nrm[0]!.z < 0;
  for (let j = 0; j < levels - 1; j++)
    for (let i = 0; i < N; i++) {
      const i2 = (i + 1) % N;
      const a = grid[j]![i]!, b = grid[j]![i2]!, c = grid[j + 1]![i]!, d = grid[j + 1]![i2]!;
      const ga = gro[j]![i]!, gb = gro[j]![i2]!, gc = gro[j + 1]![i]!, gd = gro[j + 1]![i2]!;
      if (flip) {
        tri(a, c, b, ga, gc, gb);
        tri(b, c, d, gb, gc, gd);
      } else {
        tri(a, b, c, ga, gb, gc);
        tri(b, d, c, gb, gd, gc);
      }
    }
  // The top cap: a fan to its middle (a little noise: the snow's crust), and the keel's under it.
  const topRow = grid[levels - 1]!;
  const mx = topRow.reduce((s, v) => s + v.x, 0) / N, mz = topRow.reduce((s, v) => s + v.z, 0) / N;
  const my = o.peak ?? topRow.reduce((s, v) => s + v.y, 0) / N + 0.3;
  const mid = new THREE.Vector3(mx, my, mz);
  // A ring halfway to the middle, so a flat top keeps its facets.
  const half = topRow.map((v, i) => new THREE.Vector3((v.x + mx) / 2, (v.y + my) / 2 + 0.4 * (fbm(v.x * 0.2, 0, v.z * 0.2, o.seed + 9) - 0.5), (v.z + mz) / 2 + 0 * i));
  for (let i = 0; i < N; i++) {
    const i2 = (i + 1) % N;
    if (flip) {
      tri(topRow[i]!, half[i]!, topRow[i2]!, 0, 0, 0);
      tri(topRow[i2]!, half[i]!, half[i2]!, 0, 0, 0);
      tri(half[i]!, mid, half[i2]!, 0, 0, 0);
    } else {
      tri(topRow[i]!, topRow[i2]!, half[i]!, 0, 0, 0);
      tri(topRow[i2]!, half[i2]!, half[i]!, 0, 0, 0);
      tri(half[i]!, half[i2]!, mid, 0, 0, 0);
    }
  }
  const bot = grid[0]!;
  const keel = new THREE.Vector3(cx, -o.draft * 1.05, cz);
  for (let i = 0; i < N; i++) {
    const i2 = (i + 1) % N;
    if (flip) tri(bot[i]!, bot[i2]!, keel, 0, 0, 0);
    else tri(bot[i]!, keel, bot[i2]!, 0, 0, 0);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  return { geo, groove: new Float32Array(g), height: H };
}

/** An irregular plan: an ellipse of `l` × `w` with its edge bitten by calving (noise). */
function plan(l: number, w: number, seed: number, n = 28, bite = 0.22): [number, number][] {
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const r = 1 - bite + bite * 2 * fbm(Math.cos(a) * 1.6 + 5, Math.sin(a) * 1.6 + 5, 0, seed);
    // Squarer than an ellipse: calved faces are straight-ish.
    const sx = Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), 0.7);
    const sz = Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), 0.7);
    return [(sx * l * r) / 2, (sz * w * r) / 2];
  });
}

const angDist = (a: number, b: number) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

/** One glacier iceberg in its own frame (y = 0 at the waterline), by its shape (ECCC's classes). */
export function bergGeometry(b: Pick<GlacierBerg, "shape" | "height" | "length" | "width" | "seed">, draft = calado(b as GlacierBerg)): THREE.BufferGeometry {
  const { height: H, length: L, width: W, seed } = b;
  const base = { draft, flute: 4 + (seed % 5) * 0.7, fluteDepth: Math.min(1.6, 0.25 + H * 0.05), notch: Math.min(2.5, 0.5 + H * 0.06), step: 1.8 + (seed % 3), stepDepth: Math.min(1, H * 0.035), seed };
  const pieces: { geo: THREE.BufferGeometry; groove: Float32Array; height: number }[] = [];
  const shape: BergShape = b.shape;
  if (shape === "dique") {
    // Dry-dock: the waves have cut a U-shaped slot down to near the water between two horns (ECCC), and on the odd
    // ones the slot is still bridged high up: an arch (photo 2's).
    const gap = W * 0.42;
    for (const side of [-1, 1]) {
      const foot = plan(L * 0.92, (W - gap) / 2, seed + side * 11, 24).map(([x, z]) => [x, z + side * (gap / 2 + (W - gap) / 4)] as [number, number]);
      const pk = seed + (side > 0 ? 3 : 5);
      pieces.push(loft({ ...base, foot, seed: pk, top: (a, x) => H * (0.55 + 0.45 * Math.exp(-Math.pow((x / L - (side * 0.18 + 0.05)) / 0.3, 2))) * (0.92 + 0.08 * hash(Math.round(a * 4), 0, 0, pk)), taper: (t) => 1 - 0.55 * t, cols: Math.min(160, Math.round((L + W / 2) * 1.6 / 1.3)) }));
    }
    // The floor of the dock is under the water: the halo's turquoise (photo 2).
    if (seed % 2) {
      // The arch: a sculpted beam over the slot, its foot at 55–65 % of the height.
      const beam = loft({ ...base, draft: 0.01, foot: plan(L * 0.22, W * 0.95, seed + 31, 20, 0.12), top: () => H * 0.24, taper: (t) => 1 - 0.15 * t, notch: 0, cols: 40, rows: 6 });
      beam.geo.translate(L * 0.05, H * 0.58, 0);
      // Its underside (what was the keel) is the arch's vault.
      pieces.push(beam);
    }
  } else {
    const foot = plan(L, W, seed, 30, shape === "tabular" ? 0.1 : 0.24);
    const p1 = hash(seed, 1, 0, 0) * Math.PI * 2, p2 = p1 + 2 + hash(seed, 2, 0, 0) * 2;
    let top: LoftOpts["top"];
    let taper: LoftOpts["taper"];
    let peak: number | undefined;
    switch (shape) {
      case "pinaculo":
        // One or two spires over a lower mass.
        top = (a) => H * (0.38 + 0.62 * Math.max(Math.exp(-Math.pow(angDist(a, p1) / 0.55, 2)), 0.8 * Math.exp(-Math.pow(angDist(a, p2) / 0.45, 2))));
        taper = (t) => 1 - 0.72 * Math.pow(t, 1.3);
        peak = H * 0.82;
        break;
      case "cuna":
        // A wedge: a steep face at one end, the top sloping down to the water at the other.
        top = (_a, x) => Math.max(1.2, H * Math.pow(Math.min(1, Math.max(0, (x + L / 2) / L)), 0.8));
        taper = (t) => 1 - 0.12 * t;
        peak = H * 0.55;
        break;
      case "cupula":
        top = () => H * 0.55;
        taper = () => 1;
        peak = H;
        break;
      case "tabular":
        top = (a) => H * (0.97 + 0.03 * hash(Math.round(a * 6), 0, 0, seed));
        taper = () => 1;
        break;
      default:
        // Blocky, weathered (photo 1): steep fluted walls, a stepped top with snow on its ledges.
        top = (a) => H * (0.72 + 0.28 * Math.round(3 * noise3(Math.cos(a) * 1.3 + 9, Math.sin(a) * 1.3 + 9, 0, seed)) / 3);
        taper = (t) => 1 - 0.1 * t;
        break;
    }
    pieces.push(loft({ ...base, cols: Math.min(200, Math.round((L + W) * 1.6 / 1.3)), foot, top, taper, ...(peak !== undefined ? { peak } : {}), ...(shape === "cupula" ? { rows: 8, fluteDepth: base.fluteDepth * 0.5 } : {}) }));
  }
  for (const p of pieces) paintIce(p.geo, H, p.groove, seed);
  const g = mergeGeometries(pieces.map((p) => p.geo));
  for (const p of pieces) p.geo.dispose();
  g.computeVertexNormals();
  return g;
}

// --- The ice islands (data/iceberg.ts): their walls sculpted, their decks kept ---------------------------------

/**
 * A Petermann ice island drawn with its walls fluted and notched, the same plan, decks and ramp (she walks the decks:
 * the walls only go in, never out past their solids). In its model's frame (as tabularBerg's parts).
 */
export function islandGeometry(s: BergSpec): THREE.BufferGeometry {
  const g = tabularBerg(s);
  const F = s.freeboard;
  const geos: THREE.BufferGeometry[] = [];
  g.blocks.forEach((b, i) => {
    const foot: [number, number][] = [[b.x0, b.z0], [b.x1, b.z0], [b.x1, b.z1], [b.x0, b.z1]];
    const p = loft({ foot, top: () => F, taper: () => 1, draft: 12, flute: 5, fluteDepth: 0.8, notch: 0.9, step: 1.6, stepDepth: 0.2, seed: s.seed * 13 + i, cols: Math.round((2 * (b.x1 - b.x0 + b.z1 - b.z0)) / 1.6), rows: 5, peak: F });
    // Under the water the loft spreads 12 % (the shelf); keep the islands' blocks inside their plan, so trim it.
    paintIce(p.geo, F, p.groove, s.seed + i, F - 0.5);
    geos.push(p.geo);
  });
  // The ramp, the foot and the marks on top, as the model draws them (their own colours).
  const C = BERG_FACTS.colors;
  for (const [cx, cy, cz, sx, sy, sz, c] of g.parts) {
    const y0 = cy - sy / 2, y1 = cy + sy / 2;
    const keep = c === C.rampa || c === C.pie || (y0 >= F - 0.01) || (c === C.ola && y1 <= 0.11);
    if (!keep) continue;
    const bx = new THREE.BoxGeometry(sx, Math.min(sy, y1 + 12), sz).toNonIndexed();
    bx.translate(cx, y1 - Math.min(sy, y1 + 12) / 2, cz);
    const n = bx.getAttribute("position").count;
    const cc = new THREE.Color(c ?? C.nieve);
    const arr = new Float32Array(n * 3);
    for (let k = 0; k < n; k++) arr.set([cc.r, cc.g, cc.b], k * 3);
    bx.setAttribute("color", new THREE.BufferAttribute(arr, 3));
    bx.deleteAttribute("uv");
    bx.deleteAttribute("normal");
    geos.push(bx);
  }
  const out = mergeGeometries(geos);
  for (const q of geos) q.dispose();
  out.computeVertexNormals();
  return out;
}

// --- The pack's floes (models/artico.ts): their slabs with broken edges ---------------------------------------

/** A rectangle's outline (centred, w × d) bitten in by up to `bite` m where it broke (never out: she stands inside). */
function jaggedRect(w: number, d: number, seed: number, bite: number, step = 1.6): [number, number][] {
  const out: [number, number][] = [];
  const side = (x0: number, z0: number, x1: number, z1: number, nx: number, nz: number) => {
    const n = Math.max(2, Math.round(Math.hypot(x1 - x0, z1 - z0) / step));
    for (let i = 0; i < n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t;
      const k = bite * Math.pow(fbm(x * 0.35 + 50, z * 0.35 + 50, 0, seed), 1.6) * 1.8;
      out.push([x - nx * k, z - nz * k]);
    }
  };
  side(-w / 2, -d / 2, w / 2, -d / 2, 0, -1);
  side(w / 2, -d / 2, w / 2, d / 2, 1, 0);
  side(w / 2, d / 2, -w / 2, d / 2, 0, 1);
  side(-w / 2, d / 2, -w / 2, -d / 2, -1, 0);
  return out;
}

/**
 * A floe of the catalogue with its slabs' edges broken (photo 3's) and its snow, its pale rim and its ice under the
 * water lofted; its ridges and ponds as the model has them. The same model frame (y = 0 the sea).
 */
export function floeGeometry(id: string): THREE.BufferGeometry | undefined {
  const d = model(id);
  if (!d.parts || !d.decks?.length) return undefined;
  const geos: THREE.BufferGeometry[] = [];
  const slab = (cx: number, cz: number, sx: number) => d.decks!.some((q) => Math.abs(q.x - cx) < 0.01 && Math.abs(q.z - cz) < 0.01 && sx >= q.w - 0.01);
  d.decks.forEach((q, i) => {
    const thick = Math.max(...d.parts!.filter(([cx, , cz, sx]) => slab(cx, cz, sx)).map(([, , , , sy]) => sy));
    const foot = jaggedRect(q.w, q.d, 300 + i * 7 + id.length, Math.min(2.2, q.w * 0.08)).map(([x, z]) => [x + q.x, z + q.z] as [number, number]);
    const p = loft({ foot, top: () => q.y, taper: () => 1, draft: Math.max(0.5, thick), flute: 3, fluteDepth: 0.05, notch: 0.05, step: 9, stepDepth: 0, seed: 700 + i, cols: foot.length, rows: 1, peak: q.y + 0.02 });
    paintIce(p.geo, q.y, p.groove, 700 + i, q.y * 0.5);
    geos.push(p.geo);
  });
  for (const [cx, cy, cz, sx, sy, sz, c] of d.parts) {
    if (slab(cx, cz, sx)) continue;
    const bx = new THREE.BoxGeometry(sx, sy, sz).toNonIndexed();
    bx.translate(cx, cy, cz);
    const cc = new THREE.Color(c ?? d.color);
    const n = bx.getAttribute("position").count;
    const arr = new Float32Array(n * 3);
    for (let k = 0; k < n; k++) arr.set([cc.r, cc.g, cc.b], k * 3);
    bx.setAttribute("color", new THREE.BufferAttribute(arr, 3));
    bx.deleteAttribute("uv");
    bx.deleteAttribute("normal");
    geos.push(bx);
  }
  const out = mergeGeometries(geos);
  for (const g of geos) g.dispose();
  out.computeVertexNormals();
  return out;
}

// --- Small ice: brash, growlers and bergy bits ------------------------------------------------------------------

/** A lump of ice 1 × 1 × 1 (y −0,5…0,5), rough and faceted, white on top and blue on its sides. */
export function lump(seed: number): THREE.BufferGeometry {
  const g = new THREE.IcosahedronGeometry(0.5, 0).toNonIndexed();
  const p = g.getAttribute("position") as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const k = 0.75 + 0.5 * noise3(v.x * 3 + 4, v.y * 3 + 4, v.z * 3 + 4, seed);
    v.multiplyScalar(k);
    if (v.y > 0.25) v.y = 0.25 + (v.y - 0.25) * 0.3;
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.deleteAttribute("uv");
  g.deleteAttribute("normal");
  // Coloured as if its waterline were at 40 % of its height.
  g.translate(0, 0.1, 0);
  g.scale(1, 1, 1);
  const tmpG = g.clone();
  tmpG.scale(6, 6, 6);
  paintIce(tmpG, 3, undefined, seed, 0.5);
  g.setAttribute("color", tmpG.getAttribute("color"));
  tmpG.dispose();
  g.translate(0, -0.1, 0);
  g.computeVertexNormals();
  return g;
}

// --- The sea's halo over the ice under it ------------------------------------------------------------------------

/** A soft disc: turquoise in the middle, gone at its edge (the submerged ice seen through calm water). */
function haloTexture(): THREE.Texture | undefined {
  if (typeof document === "undefined") return undefined;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const x = c.getContext("2d");
  if (!x) return undefined;
  const g = x.createRadialGradient(64, 64, 4, 64, 64, 64);
  g.addColorStop(0, "rgba(90,210,212,0.65)");
  g.addColorStop(0.45, "rgba(60,185,198,0.4)");
  g.addColorStop(0.75, "rgba(40,140,170,0.2)");
  g.addColorStop(1, "rgba(30,100,140,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// --- The mountains round the fjord -------------------------------------------------------------------------------

/**
 * One ring of far mountains (data/hielo-glaciar.ts MONTES): plateau mountains of dark layered rock with snow on each
 * ledge and sharp snowy peaks between them; towards the glacier, the white ice field that feeds it. Faceted, lit, no fog
 * (beyond it), tinted a little towards the sky's haze.
 */
export function mountainsGeometry(): THREE.BufferGeometry {
  const N = 540;
  const R0 = MONTES.r0, R1 = MONTES.r1;
  const rows = 16;
  const rock = col(K.roca), rockSnow = col(K.rocaNieve), haze = col(0x9fb4c4), iceField = col(0xe4eef5);
  const hAt = (a: number, f: number): { y: number; plateau: boolean; ice: number } => {
    const u = Math.cos(a) * 3, v = Math.sin(a) * 3;
    // Which kind here: plateau or peaks, in stretches.
    const kind = noise3(u * 1.4 + 20, v * 1.4 + 20, 0, 41);
    const plateau = kind > 0.47;
    const ice = Math.max(0, 1 - angDist(a, RUMBO_GLACIAR) / MONTES.campoHielo);
    // The profile across the ring: from the shore (f = 0) up to the ridge (f ~ 0.7) and down a little behind.
    const prof = Math.sin(Math.min(1, f / 0.7) * Math.PI / 2) * (f > 0.7 ? 1 - (f - 0.7) * 0.8 : 1);
    let y: number;
    if (plateau) {
      const top = MONTES.meseta[0] + (MONTES.meseta[1] - MONTES.meseta[0]) * noise3(u * 3, v * 3, 0, 43);
      // Flat-lying layers: the slope in terraces (ledges every ~45 m).
      const raw = top * Math.min(1, prof * 1.25);
      y = Math.floor(raw / 45) * 45 + Math.min(45, (raw % 45) * 2.2);
      y = Math.min(top, y);
    } else {
      const ridged = 1 - Math.abs(2 * fbm(u * 6, v * 6, 0, 47) - 1);
      const top = MONTES.pico[0] + (MONTES.pico[1] - MONTES.pico[0]) * Math.pow(ridged, 2.2);
      y = top * prof * (0.75 + 0.25 * noise3(u * 14, v * 14, f * 3, 49));
    }
    // The ice field: low and smooth where the glacier comes from.
    y = y * (1 - ice * 0.75) + ice * 70 * prof;
    return { y, plateau, ice };
  };
  const pos: number[] = [];
  const cols: number[] = [];
  const pts: { p: THREE.Vector3; plateau: boolean; ice: number }[][] = [];
  for (let j = 0; j <= rows; j++) {
    const f = j / rows;
    const r = R0 + (R1 - R0) * f;
    const row: { p: THREE.Vector3; plateau: boolean; ice: number }[] = [];
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2 + (j % 2 ? 0.5 / N : 0) * Math.PI * 2;
      const h = hAt(a, f);
      row.push({ p: new THREE.Vector3(Math.cos(a) * r, j === 0 ? -2 : h.y, Math.sin(a) * r), plateau: h.plateau, ice: h.ice });
    }
    pts.push(row);
  }
  const nn = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3();
  const face = (a: (typeof pts)[0][0], b: (typeof pts)[0][0], c: (typeof pts)[0][0]) => {
    e1.subVectors(b.p, a.p);
    e2.subVectors(c.p, a.p);
    nn.crossVectors(e1, e2).normalize();
    if (nn.y < 0) {
      // Facing inwards and up: keep the winding so it faces the centre.
      [b, c] = [c, b];
      nn.negate();
    }
    const y = (a.p.y + b.p.y + c.p.y) / 3;
    const ice = (a.ice + b.ice + c.ice) / 3;
    const top = Math.max(a.p.y, b.p.y, c.p.y);
    // Snow where the ground is gentle (the ledges, the plateaus' tops) and high on the peaks.
    const snowy = nn.y > 0.72 || (!a.plateau && top > MONTES.pico[0] * 0.8 && nn.y > 0.35) || y > MONTES.pico[1] * 0.78;
    tmp.copy(snowy ? rockSnow : rock).lerp(iceField, ice);
    if (!snowy) tmp.offsetHSL(0, 0, (hash(Math.round(a.p.x), Math.round(y), 0, 5) - 0.5) * 0.06);
    tmp.lerp(haze, 0.2);
    for (const q of [a, b, c]) {
      pos.push(q.p.x, q.p.y, q.p.z);
      cols.push(tmp.r, tmp.g, tmp.b);
    }
  };
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < N; i++) {
      const i2 = (i + 1) % N;
      face(pts[j]![i]!, pts[j + 1]![i]!, pts[j]![i2]!);
      face(pts[j]![i2]!, pts[j + 1]![i]!, pts[j + 1]![i2]!);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
  g.computeVertexNormals();
  return g;
}

// --- The scene -----------------------------------------------------------------------------------------------------

export interface HieloS1 {
  readonly root: THREE.Group;
}

/** What of sanctuary 1's scene this restyles (buildS1Scene's): its sea and its models' meshes. */
interface S1SceneLike {
  readonly root: THREE.Object3D;
  readonly meshes: ReadonlyMap<string, THREE.InstancedMesh>;
}

/** Positions of the instances of a model, from its mesh (to put halos and brash round them). */
function placesOf(mesh: THREE.InstancedMesh | undefined): { x: number; z: number; rot: number }[] {
  if (!mesh) return [];
  const m = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(), e = new THREE.Euler();
  return Array.from({ length: mesh.count }, (_, i) => {
    mesh.getMatrixAt(i, m);
    m.decompose(p, q, s);
    e.setFromQuaternion(q, "YXZ");
    return { x: p.x, z: p.z, rot: e.y };
  });
}

/**
 * Sanctuary 1's ice as the photos (one call, after buildS1Scene): the fjord's water, the glacier icebergs, the ice
 * islands, bergy bits, growlers and seracs sculpted, brash round them, the halos and the mountains.
 */
export function hieloS1(world: S1SceneLike): HieloS1 {
  const root = new THREE.Group();
  root.name = "hielo-como-se-ve";
  const iceMat = iceMaterial();
  // The fjord's water: navy far out (the photos' open water), the halos lighten it over the ice.
  const sea = world.root.getObjectByName("mar") as THREE.Mesh | undefined;
  if (sea && sea.material instanceof THREE.MeshLambertMaterial) {
    sea.material.color.setHex(K.mar);
    // Calm water mirrors the sky more the flatter it is seen (Fresnel, Schlick's fit): far out it turns the sky's
    // colour (the fog's, so it follows the day and the night), near and from above it stays the deep water's.
    sea.material.onBeforeCompile = (sh) => {
      sh.fragmentShader = sh.fragmentShader.replace(
        "#include <fog_fragment>",
        `#ifdef USE_FOG
        { float c = clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0);
          gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor * 0.92, 0.03 + 0.72 * pow(1.0 - c, 5.0)); }
        #endif
        #include <fog_fragment>`,
      );
    };
    sea.material.needsUpdate = true;
  }

  // The glacier icebergs, merged: one draw call.
  const geos = ICEBERGS_GLACIARES.map((b) => {
    const g = bergGeometry(b);
    g.rotateY(b.rot);
    g.translate(b.x, WATER_Y, b.z);
    return g;
  });
  const bergs = new THREE.Mesh(mergeGeometries(geos), iceMat);
  for (const g of geos) g.dispose();
  bergs.name = "icebergs-glaciares";
  root.add(bergs);

  // The ice islands and the small glacier ice of the catalogue, sculpted (their InstancedMesh keeps its matrices).
  for (const s of BERGS) {
    const mesh = world.meshes.get(`${s.id}|`);
    if (!mesh) continue;
    mesh.geometry.dispose();
    mesh.geometry = islandGeometry(s);
    mesh.material = iceMat;
  }
  const swap = (id: string, geo: THREE.BufferGeometry) => {
    const mesh = world.meshes.get(`${id}|`);
    if (!mesh) return geo.dispose();
    mesh.geometry.dispose();
    mesh.geometry = geo;
    mesh.material = iceMat;
  };
  // The catalogue's bergy bit (7 × 5,5 m, 2,5 m out) and growler (3 × 2,4, 0,8 out): their models stand on y = 0, the ice's
  // level; the water is at WATER_Y.
  const small = (shape: BergShape, h: number, l: number, w: number, seed: number) => {
    const g = bergGeometry({ shape, height: h, length: l, width: w, seed }, h * 3);
    g.translate(0, WATER_Y, 0);
    return g;
  };
  swap("bergy-bit", small("bloque", 2.5, 7, 5.5, 3));
  swap("growler", small("cupula", 0.8, 3, 2.4, 4));
  // The pack's floes, their edges broken.
  for (const id of ["banquisa-anual", "banquisa-anual-grande", "banquisa-plurianual", "banquisa-placa"]) {
    const g = floeGeometry(id);
    if (g) swap(id, g);
  }
  // The seracs on the tongue's front: three sculpted spires of 4–5,6 m on the ice (no water under them).
  {
    const parts = [[0, 0, 4, 4, 3.4, 5], [2.6, 0.6, 2.8, 2, 2.4, 6], [-2.4, -0.4, 5.6, 2.2, 2.6, 7]].map(([x, z, h, l, w, sd]) => {
      // Its foot (and the wave notch a berg would have) sunk 1,4 m into the tongue's ice: on land there is no waterline.
      const g = bergGeometry({ shape: "bloque", height: h! + 1.4, length: l! * 1.15, width: w! * 1.15, seed: sd! }, 1.5);
      g.translate(x!, -1.4, z!);
      return g;
    });
    swap("serac", mergeGeometries(parts));
    for (const p of parts) p.dispose();
  }

  // Brash, growlers and bergy bits round the glacier icebergs and the glacier's front: one InstancedMesh.
  const pieces = ICEBERGS_GLACIARES.flatMap((b) => pedazosDe(b));
  for (const p of placesOf(world.meshes.get("bergy-bit|"))) pedazosDe({ id: "", shape: "bloque", x: p.x, z: p.z, rot: 0, height: 2.5, length: 7, width: 5.5, seed: Math.round(p.x * 7 + p.z) }).slice(0, 12).forEach((q) => pieces.push({ ...q, l: Math.min(q.l, 2.5), h: Math.min(q.h, 0.6) }));
  const lumpMesh = new THREE.InstancedMesh(lump(17), iceMat, pieces.length);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
  pieces.forEach((p, i) => {
    q.setFromAxisAngle(up, p.rot);
    // Its waterline at 40 % of its height: the top `h` out of the water.
    const sy = p.h / 0.6;
    m4.compose(new THREE.Vector3(p.x, WATER_Y + p.h - sy * 0.3, p.z), q, new THREE.Vector3(p.l, sy, p.l * 0.8));
    lumpMesh.setMatrixAt(i, m4);
  });
  lumpMesh.name = "brash-growlers";
  root.add(lumpMesh);

  // The halos: over the ice under the water round each berg, ice island, floe and bergy bit (one InstancedMesh).
  const halos: { x: number; z: number; sx: number; sz: number; rot: number }[] = [];
  for (const b of ICEBERGS_GLACIARES) halos.push({ x: b.x, z: b.z, sx: b.length * 2, sz: b.width * 2.2, rot: b.rot });
  for (const s of BERGS.filter((q) => q.walkable)) for (const p of placesOf(world.meshes.get(`${s.id}|`))) halos.push({ x: p.x, z: p.z, sx: s.length * 1.35, sz: s.width * 1.45, rot: p.rot });
  for (const [id, r] of Object.entries(RADIO_TEMPANO)) for (const p of placesOf(world.meshes.get(`${id}|`))) halos.push({ x: p.x, z: p.z, sx: r * 2.8, sz: r * 2.8, rot: p.rot });
  for (const id of ["bergy-bit", "growler"]) for (const p of placesOf(world.meshes.get(`${id}|`))) halos.push({ x: p.x, z: p.z, sx: id === "growler" ? 9 : 20, sz: id === "growler" ? 8 : 16, rot: p.rot });
  const tex = haloTexture();
  if (tex) {
    const plane = new THREE.PlaneGeometry(1, 1);
    plane.rotateX(-Math.PI / 2);
    const hm = new THREE.InstancedMesh(plane, new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), halos.length);
    halos.forEach((h, i) => {
      q.setFromAxisAngle(up, h.rot);
      m4.compose(new THREE.Vector3(h.x, WATER_Y + 0.02, h.z), q, new THREE.Vector3(h.sx, 1, h.sz));
      hm.setMatrixAt(i, m4);
    });
    hm.name = "halos-hielo-sumergido";
    hm.renderOrder = 1;
    root.add(hm);
  }

  // The mountains round the fjord.
  const mts = new THREE.Mesh(mountainsGeometry(), new THREE.MeshLambertMaterial({ vertexColors: true, fog: false }));
  mts.name = "montes-del-fiordo";
  mts.position.y = WATER_Y;
  root.add(mts);
  return { root };
}
