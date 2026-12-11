/**
 * CLOUDS (D8, Berón 2026-12-08: «nubes en los santuarios 1 y 3»): pure shapes, cheap to draw. A cloud is a cluster of
 * puffs; each puff is an ellipsoid (centre relative to its cloud, half sizes, and a shade 0…1 for its grey), so the
 * whole sky of a sanctuary is one instanced mesh: one draw call. Which clouds each climate has, their heights and
 * sources: data/nubes.ts; drawing: adapters/three/nubes.ts; docs/design/nubes.md.
 */
export interface Puff {
  /** Centre, m from the cloud's centre. */
  readonly dx: number;
  readonly dy: number;
  readonly dz: number;
  /** Half sizes (radii), m. */
  readonly sx: number;
  readonly sy: number;
  readonly sz: number;
  /** Its grey: 1 white, lower greyer (the base of a cloud). */
  readonly shade: number;
}

export interface Cloud {
  /** Its kind's id (data/nubes.ts `CLOUD_KINDS`). */
  readonly kind: string;
  /** Centre, world m (y up from the sea). */
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly puffs: readonly Puff[];
  /** Turn of the puffs' axes about y (rad), for clouds laid along the wind; their offsets are already turned. */
  readonly yaw?: number;
}

/** A layer of separate cells in a square tile that repeats (stratocumulus, altostratus). */
export interface CellLayer {
  readonly kind: string;
  readonly count: number;
  /** Half the tile's side, m: the layer repeats every 2·half. */
  readonly half: number;
  /** The layer's base and its thickness, m. */
  readonly base: number;
  readonly thick: number;
  /** A cell's width, m (min, max). */
  readonly width: readonly [number, number];
  /** Puffs per cell (min, max). */
  readonly puffs: readonly [number, number];
  /** The grey at the base and at the top (0…1). */
  readonly shade: readonly [number, number];
}

/** A direction on the plan (where the wind blows to; need not be unit). */
export interface Wind {
  readonly x: number;
  readonly z: number;
}

/** A seeded random 0…1 (mulberry32): the same sky every time. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

/** The puffs of one cell: a broad flat middle and smaller lumps round it, all inside [−thick/2, thick/2] in y. */
function cellPuffs(r: () => number, w: number, L: CellLayer): Puff[] {
  const n = L.puffs[0] + Math.floor(r() * (L.puffs[1] - L.puffs[0] + 1));
  const h = L.thick / 2;
  const out: Puff[] = [];
  for (let i = 0; i < n; i++) {
    const main = i === 0;
    const a = r() * Math.PI * 2;
    const d = main ? 0 : (0.22 + 0.2 * r()) * w;
    const k = main ? 1 : 0.45 + 0.3 * r();
    const sx = (w / 2) * k * (main ? 0.75 : 0.8);
    const sz = sx * (0.7 + 0.3 * r());
    const sy = Math.min(sx * 0.45, Math.min(h, Math.max(h * 0.35, sx * 0.3)) * (main ? 0.85 : 0.6 + 0.3 * r()));
    // Lumps rise above the middle (cells are flat at the base, lumpy on top).
    const dy = Math.min(h - sy, -h + sy + (main ? 0 : r() * (2 * h - 2 * sy)));
    const top = clamp01((dy + h) / (2 * h));
    out.push({ dx: Math.cos(a) * d, dy, dz: Math.sin(a) * d * 0.8, sx, sy, sz, shade: lerp(L.shade[0], L.shade[1], top) });
  }
  return out;
}

/** A layer of cells, spread over its tile with sky between them (no two closer than ~a width, across the wrap too). */
export function cellLayer(seed: number, L: CellLayer): Cloud[] {
  const r = rng(seed);
  const side = 2 * L.half;
  const gap = L.width[0] * 0.9;
  const out: Cloud[] = [];
  for (let tries = 0; out.length < L.count && tries < L.count * 200; tries++) {
    const x = (r() * 2 - 1) * L.half;
    const z = (r() * 2 - 1) * L.half;
    const w = lerp(L.width[0], L.width[1], r());
    const far = out.every((c) => {
      let dx = Math.abs(c.x - x);
      let dz = Math.abs(c.z - z);
      dx = Math.min(dx, side - dx);
      dz = Math.min(dz, side - dz);
      return Math.hypot(dx, dz) > Math.max(gap, w * 0.9);
    });
    if (!far) continue;
    out.push({ kind: L.kind, x, y: L.base + L.thick / 2, z, puffs: cellPuffs(r, w, L) });
  }
  return out;
}

/** `v` moved by whole tiles (2·half) to within half a tile of `cam`: the layer never ends round her. */
export function wrapAround(v: number, cam: number, half: number): number {
  const side = 2 * half;
  return v - side * Math.round((v - cam) / side);
}

const unit = (w: Wind) => {
  const n = Math.hypot(w.x, w.z) || 1;
  return { x: w.x / n, z: w.z / n };
};

/**
 * LENTICULAR CLOUDS (altocumulus lenticularis, WMO): lenses in the crests of the mountain's lee waves, stacked one over
 * another above the summit and a little downwind, still while the wind lasts. Each a smooth lens long along the wind.
 */
export function lenticulares(
  peak: { x: number; y: number; z: number },
  wind: Wind,
  o: { count: number; above: number; gap: number; length: number; width: number; thick: number; downwind: number },
): Cloud[] {
  const u = unit(wind);
  const out: Cloud[] = [];
  for (let i = 0; i < o.count; i++) {
    // Upper lenses a little smaller and further downwind (the wave tilts with height).
    const k = 1 - 0.12 * i;
    const along = o.downwind + i * o.gap * 0.8;
    const y = peak.y + o.above + o.thick / 2 + i * o.gap;
    // A lens: one long flat ellipsoid; its ends a second, thinner one so the edge tapers.
    const L = (o.length / 2) * k;
    const W = (o.width / 2) * k;
    const H = (o.thick / 2) * k;
    out.push({
      kind: "lenticular",
      x: peak.x + u.x * along,
      y,
      z: peak.z + u.z * along,
      puffs: [
        { dx: 0, dy: 0, dz: 0, sx: L, sy: H, sz: W, shade: 0.97 },
        { dx: 0, dy: H * 0.35, dz: 0, sx: L * 0.6, sy: H * 0.85, sz: W * 0.6, shade: 1 },
      ].map((p) => rotate(p, u)),
      yaw: windYaw(wind),
    });
  }
  return out;
}

/** A puff laid along the wind: its x axis turned to `u` (only the offset turns; the ellipsoid keeps its axes). */
function rotate(p: Puff, u: { x: number; z: number }): Puff {
  if (Math.abs(u.x - 1) < 1e-9) return p;
  // The ellipsoid's long axis is turned in the drawing (adapters/three/nubes.ts reads `yaw`); here the offset.
  return { ...p, dx: p.dx * u.x - p.dz * u.z, dz: p.dx * u.z + p.dz * u.x };
}

/** The angle (rad about y) to turn a puff's x axis to the wind, for the drawing. */
export const windYaw = (w: Wind): number => -Math.atan2(w.z, w.x);

/**
 * THE BANNER CLOUD (Schween et al. 2007): on the lee side of a steep summit, attached to it and streaming downwind like
 * a flag, deeper and wider the further from the summit; it hangs about the summit's height.
 */
export function estandarte(seed: number, peak: { x: number; y: number; z: number }, wind: Wind, o: { length: number; thick: readonly [number, number]; puffs: number }): Cloud {
  const r = rng(seed);
  const u = unit(wind);
  const step = o.length / o.puffs;
  const puffs: Puff[] = [];
  for (let i = 0; i < o.puffs; i++) {
    const t = o.puffs > 1 ? i / (o.puffs - 1) : 0;
    const sy = lerp(o.thick[0], o.thick[1], Math.sqrt(t)) / 2;
    const sx = (step * 0.9 + sy * 0.6) * (0.85 + 0.3 * r());
    const along = 6 + sx * 0.4 + i * step;
    // It sags a little below the summit's height as it grows (the lee eddy), ragged at its edges.
    const dy = -sy * 0.5 - t * o.thick[1] * 0.2 + (r() - 0.5) * sy * 0.5;
    const dz = (r() - 0.5) * sy * (0.4 + t);
    puffs.push(rotate({ dx: along, dy, dz, sx, sy, sz: sy * (1.1 + 0.4 * r()), shade: lerp(1, 0.88, t) * (0.96 + 0.04 * r()) }, u));
  }
  return { kind: "estandarte", x: peak.x, y: peak.y, z: peak.z, puffs, yaw: windYaw(wind) };
}

/**
 * OROGRAPHIC CLOUDS (WMO, orographic influence on the windward side): cumulus where the wind is forced up the slope,
 * hugging the windward side below the summit, each clear of the ground under it by `clear` m.
 */
export function orograficas(
  seed: number,
  peak: { x: number; y: number; z: number },
  wind: Wind,
  groundAt: (x: number, z: number) => number,
  o: { count: number; from: number; to: number; spread: number; clear: number; width: readonly [number, number]; thick: number; puffs: readonly [number, number] },
): Cloud[] {
  const r = rng(seed);
  const u = unit(wind);
  const out: Cloud[] = [];
  for (let i = 0; i < o.count; i++) {
    // Upwind of the summit, fanned across the slope.
    const a = Math.atan2(-u.z, -u.x) + (o.count > 1 ? (i / (o.count - 1) - 0.5) * 2 * o.spread : 0) + (r() - 0.5) * 0.2;
    const d = lerp(o.from, o.to, r());
    const x = peak.x + Math.cos(a) * d;
    const z = peak.z + Math.sin(a) * d;
    const w = lerp(o.width[0], o.width[1], r());
    const L: CellLayer = { kind: "orografica", count: 1, half: 0, base: 0, thick: o.thick, width: [w, w], puffs: o.puffs, shade: [0.86, 1] };
    const puffs = cellPuffs(r, w, L);
    // Lift it so no puff's base (over its footprint) is nearer the ground than `clear`.
    let y = 0;
    for (const p of puffs)
      for (const [fx, fz] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
        const g = groundAt(x + p.dx + fx * p.sx, z + p.dz + fz * p.sz);
        y = Math.max(y, g + o.clear - (p.dy - p.sy));
      }
    out.push({ kind: "orografica", x, y, z, puffs });
  }
  return out;
}

/**
 * A CUMULUS UNDER A FLOOR (D62, T62: «pasamos los pisos a sus propias nubes»): a cumulus whose flat top is at the
 * floor's height (its puffs all under it, so nothing of it comes through the floor), round enough to hold it (its
 * middle puffs bulge past `r`), `thick` m deep, with the flat grey base of a cumulus (WMO). Real kind; a cloud that holds
 * a floor, ficción.
 */
export function cumuloBajoPiso(seed: number, top: { readonly x: number; readonly y: number; readonly z: number }, r: number, thick: number): Cloud {
  const R = rng(seed);
  const cy = top.y - thick / 2;
  const puffs: Puff[] = [];
  const put = (a: number, d: number, sx: number, sz: number, sy: number, yTop: number, shade: number) =>
    puffs.push({ dx: Math.cos(a) * d, dy: yTop - sy - cy, dz: Math.sin(a) * d, sx, sy, sz, shade });
  // Its top: one broad flat puff, just under the floor.
  put(0, 0, 0.88 * r, 0.88 * r, 0.12 * thick, top.y - 0.3, 1);
  // D105 (T84, Berón 2026-12-11 18:19: «los anillos de pisos del 3 pasan a ser nubes»): its rim, a ring of round lumps
  // whose tops reach just under the floor and bulge out past its top's lumpy edge (contornoNubeRedonda), so from the side
  // it is a cloud's edge, not a plate's.
  const nb = BORDE_BULTOS;
  for (let i = 0; i < nb; i++) {
    const s = r * (0.26 + 0.1 * R());
    const sy = Math.min(s * 0.8, thick * 0.3);
    put((i * 2 * Math.PI) / nb + (R() - 0.5) * 0.15, r * (0.9 + 0.06 * R()), s, s * (0.85 + 0.2 * R()), sy, top.y - 0.3 - R() * 1.5, 0.99);
  }
  // Its body: lumps of every size round it at every depth (a cauliflower's sides), each within the cloud's depth; the
  // higher, the whiter.
  for (let i = 0; i < 11; i++) {
    const s = r * (0.3 + 0.22 * R());
    const sy = Math.min(s * 0.85, thick * (0.22 + 0.12 * R()));
    const drop = R() * (thick - 2 * sy - 0.3);
    const yTop = top.y - 0.3 - drop;
    put((i * 2 * Math.PI) / 11 + R() * 0.5, r * (0.5 + 0.28 * R()), s, s * (0.8 + 0.3 * R()), sy, yTop, 0.98 - 0.14 * (drop / thick));
  }
  // Its base: flat and greyer (the condensation level), joined to the body.
  for (let i = 0; i < 3; i++) {
    const sy = 0.16 * thick;
    put((i * 2 * Math.PI) / 3 + R(), 0.32 * r, 0.62 * r, 0.58 * r, sy, top.y - thick + 2 * sy, 0.72 + 0.04 * R());
  }
  return { kind: "cumulo", x: top.x, y: cy, z: top.z, puffs };
}

/** D105 (T84): how many round lumps make the rim of a floor's cumulus. */
export const BORDE_BULTOS = 16;

/**
 * D105 (T84): THE TOP OF A FLOOR'S CLOUD, ROUND BUT A CLOUD (not a disc: «los anillos de pisos pasan a ser nubes»): the
 * outline of the flat top round a floor's deck of radius `r` centred at `c`: all of the deck inside, and round it a row of
 * round lumps about `lobulo` m across bulging out up to `lobulo` past it, each a little different. Counter-clockwise (x, z).
 */
export function contornoNubeRedonda(c: { readonly x: number; readonly z: number }, r: number, lobulo: number, seed = 1): { x: number; z: number }[] {
  const R = rng(seed);
  const n = Math.max(8, Math.round((2 * Math.PI * r) / lobulo));
  const alto = Array.from({ length: n }, () => lobulo * (0.4 + 0.55 * R()));
  const res = 6;
  const pts: { x: number; z: number }[] = [];
  for (let i = 0; i < n * res; i++) {
    const k = Math.floor(i / res);
    const f = (i % res) / res;
    const d = r + alto[k]! * Math.sin(Math.PI * f) ** 0.7;
    const a = (i / (n * res)) * 2 * Math.PI;
    pts.push({ x: c.x + Math.cos(a) * d, z: c.z + Math.sin(a) * d });
  }
  return pts;
}

/** A rectangle on the plan, world m. */
export interface RectPlano {
  readonly x0: number;
  readonly x1: number;
  readonly z0: number;
  readonly z1: number;
}

/**
 * A ROLL CLOUD under a long strip (D74, T67: the glacier's runway on its cloud): a long horizontal tube (WMO 2017, the
 * species volutus; the Morning Glory), its top flat just under the strip (`top`), `thick` m deep, as wide as the strip's
 * short side and running its whole length along its long side: a row of round lumps every ~100 m along it, a flat top
 * over them and a greyer belly.
 */
export function nubeRodillo(seed: number, r: RectPlano, top: number, thick: number): Cloud {
  const R = rng(seed);
  const alongX = r.x1 - r.x0 >= r.z1 - r.z0;
  const len = alongX ? r.x1 - r.x0 : r.z1 - r.z0;
  const wid = alongX ? r.z1 - r.z0 : r.x1 - r.x0;
  const c = { x: (r.x0 + r.x1) / 2, z: (r.z0 + r.z1) / 2 };
  const cy = top - thick / 2;
  const puffs: Puff[] = [];
  const put = (u: number, v: number, su: number, sv: number, sy: number, yTop: number, shade: number) =>
    puffs.push({ dx: alongX ? u : v, dy: yTop - sy - cy, dz: alongX ? v : u, sx: alongX ? su : sv, sy, sz: alongX ? sv : su, shade });
  const n = Math.max(2, Math.ceil(len / 100));
  for (let i = 0; i < n; i++) {
    const u = -len / 2 + (len * (i + 0.5)) / n;
    // Its flat top (under the strip), its round body and its belly.
    put(u, 0, (len / n) * 0.75, wid * 0.5, 0.1 * thick, top - 0.3, 1);
    const s = thick * (0.4 + 0.05 * R());
    put(u + (R() - 0.5) * 20, (R() - 0.5) * wid * 0.3, Math.max(s, (len / n) * 0.7), Math.max(s, wid * 0.55), s, top - 0.3 - R() * 4, 0.92 + 0.06 * R());
    put(u, 0, (len / n) * 0.6, wid * 0.4, 0.16 * thick, top - thick + 0.32 * thick, 0.74 + 0.04 * R());
  }
  return { kind: "rodillo", x: c.x, y: cy, z: c.z, puffs };
}

/** How many puffs (instances) a sky has. */
export const puffCount = (clouds: readonly Cloud[]): number => clouds.reduce((n, c) => n + c.puffs.length, 0);

/**
 * THE ROLL CLOUD'S TOP AS A CLOUD, NOT A SLAB (D103, T80; relevo de T67: «la cima de la nube en rodillo es un rectángulo
 * plano»): the outline of its flat top round the strip `r`: the strip itself (where she walks) all inside, and round it
 * a row of round lumps `lobulo` m across, as the roll's puffs seen from above, bulging out up to `lobulo` past the strip
 * (its ends round, each lump of a slightly different size). Counter-clockwise points on the plan (x, z).
 */
export function contornoNube(r: RectPlano, lobulo: number, seed = 1): { x: number; z: number }[] {
  const R = rng(seed);
  const cx = (r.x0 + r.x1) / 2;
  const cz = (r.z0 + r.z1) / 2;
  const hx = (r.x1 - r.x0) / 2;
  const hz = (r.z1 - r.z0) / 2;
  // A stadium round the rectangle (its ends half-circles of the short side), then lumps on its edge.
  const alongX = hx >= hz;
  const a = alongX ? hx : hz;
  const b = alongX ? hz : hx;
  const rr = b + lobulo * 0.35;
  const recto = a;
  const per = 4 * recto + 2 * Math.PI * rr;
  const n = Math.max(8, Math.round(per / lobulo));
  const pts: { x: number; z: number }[] = [];
  const res = 6;
  // The bulge of each lump: a half-sine over its length, its height a little random.
  const alto = Array.from({ length: n }, () => lobulo * (0.35 + 0.3 * R()));
  const total = n * res;
  for (let i = 0; i < total; i++) {
    const s = (i / total) * per;
    const k = Math.floor(i / res);
    const f = (i % res) / res;
    const bump = alto[k]! * Math.sin(Math.PI * f) ** 0.7;
    // Where s falls on the stadium: bottom straight, right end, top straight, left end.
    let u: number;
    let v: number;
    let nu: number;
    let nv: number;
    if (s < 2 * recto) {
      u = -recto + s;
      v = -rr;
      nu = 0;
      nv = -1;
    } else if (s < 2 * recto + Math.PI * rr) {
      const t = (s - 2 * recto) / rr - Math.PI / 2;
      u = recto + Math.cos(t) * rr;
      v = Math.sin(t) * rr;
      nu = Math.cos(t);
      nv = Math.sin(t);
    } else if (s < 4 * recto + Math.PI * rr) {
      u = recto - (s - 2 * recto - Math.PI * rr);
      v = rr;
      nu = 0;
      nv = 1;
    } else {
      const t = (s - 4 * recto - Math.PI * rr) / rr + Math.PI / 2;
      u = -recto + Math.cos(t) * rr;
      v = Math.sin(t) * rr;
      nu = Math.cos(t);
      nv = Math.sin(t);
    }
    u += nu * bump;
    v += nv * bump;
    pts.push(alongX ? { x: cx + u, z: cz + v } : { x: cx + v, z: cz - u });
  }
  return alongX ? pts : pts.reverse();
}
