import type { Ground } from "@modules/aerial-sanctuary/domain/walk";
import { ANILLO_ANACONDA, BELUGAS, LOBES, NESTS, SEA, junto, lobeRadius, onLand } from "./site";
import { landscape } from "./paisaje";
import { GLOBE, GLOBE_FOOT_Y, ESFERA } from "./globo";
import { POLINIA, aCanal } from "./canales";

/**
 * THE MOUNTAINS OF THE MIDDLE (Berón 2026-12-17 11:25: «se puede proceder a poner en el centro las estructuras de las
 * imágenes como las montañas… primero se recrea el polo»; R12–R13): the photos' mountains in the middle sea, round the
 * floating sphere, as Spitsbergen's coast: a group of peaks and ridges of different heights (alpine relief cut by
 * glaciers: Spitsbergen means «pointed mountains», Barentsz 1596), dark rock in flat-lying layers that make ledges where
 * the snow lies, snow-filled couloirs down their faces, a low strandflat at their foot (the wave-cut coastal plain of
 * Svalbard and Norway: Larsen and Holtedahl 1985), and a glacier coming down from a cirque between the peaks in an
 * icefall to a calving front of blue ice at the polynya (Cuffey and Paterson 2010).
 *
 * Where: the middle sea's free water west of the sphere (`espacio`): off the polynya, the channels' open leads (the
 * anaconda's way in and the marine ones' out, canales.ts) and the caps' inner shores (where the marine ones swim and
 * the flaw lead opens), so it is three mountain islands with sounds between them; the east stays pack ice and open
 * water. Its heights are ours (real ones stand 500–1 100 m): under the sphere, 20 m below it (`techo`).
 * Walkable: its strandflat, its ledges and gentler slopes (≤ 30°); its faces, the icefall and the front are not (one
 * flies, with the grimorio). Its height is worked out once on a grid and read off it (the walk and the drawing agree).
 */
export const MACIZO = {
  /** Its highest peak (its Map marker is on the strandflat: `entradaMacizo`). */
  x: 22,
  z: -124,
  /** The free water it keeps between itself and the polynya, the leads and the caps, m. */
  margen: { polinia: 8, canal: 30, orilla: 28, radial: 46, flota: 6 },
  /**
   * The channel whose way in to the sphere it shuts (degrees, canales.ts): the west one (169°), now the sound between its
   * mountains; its ray out to the ring stays open (the marine ones' way, viajes.ts). The anaconda comes in by the widest
   * (122,5°, s1-anaconda.ts CANAL), which stays open.
   */
  cierra: [169],
  /** Only on the sphere's west and south-west (bearing from its axis, rad, either side of `oeste`): the north and east stay pack ice and open water. */
  oeste: Math.PI * 1.16,
  abre: Math.PI * 0.6,
  /** The peaks: centre, height (m), reach (m), long axis (rad) and stretch along it. */
  picos: [
    { x: 22, z: -124, h: 150, r: 50, ang: 0.5, el: 1.5 },
    { x: 62, z: -150, h: 92, r: 28, ang: -0.4, el: 1.4 },
    { x: -62, z: -32, h: 72, r: 26, ang: 1.3, el: 1.6 },
    { x: -152, z: 108, h: 104, r: 38, ang: -0.4, el: 1.4 },
    { x: -104, z: 86, h: 74, r: 28, ang: 0.6, el: 1.3 },
    { x: -14, z: 168, h: 70, r: 24, ang: 0.3, el: 1.8 },
  ],
  /** The glacier: from its cirque (high, between the two big southern peaks) down to its front on the polynya. */
  glaciar: { a: { x: 2, z: -112 }, b: { x: -16, z: -36 }, altoA: 58, alto: 15, ancho: 22 },
  /** The strandflat at its foot: m over the sea, and how far in (m) the mountains start to rise from it. */
  llano: { alto: 2, ancho: 26 },
  /** The most height (m) a peak takes per metre of room round its centre (`picosQueCaben`): steep, alpine, not a needle. */
  pendiente: 2.0,
  /** Sedimentary layers: the thickness (m) of a ledge's step, and how much it shows. */
  capa: { alto: 11, peso: 0.32 },
  /** How deep its foot goes under the sea (m): to the bottom, 40 m. */
  hondo: 40,
  /** Its grid (m). */
  paso: 3,
  source:
    "Spitsbergen, «montañas puntiagudas» (Barentsz 1596); Norwegian Polar Institute, «Geology of Svalbard» (capas sedimentarias horizontales: repisas): https://www.npolar.no/en/themes/geology-svalbard/; Larsen y Holtedahl 1985, «The Norwegian strandflat», Palaeogeogr. Palaeoclimatol. Palaeoecol. 51:257 (llano costero); Cuffey y Paterson 2010, «The Physics of Glaciers», 4.ª ed. (seracs y frente de desprendimiento). Su sitio, sus picos y sus alturas: nuestro",
} as const;

// --- Noise (deterministic) -----------------------------------------------------------------------------------------

function hash2(i: number, j: number, s: number): number {
  const v = Math.sin(i * 127.1 + j * 311.7 + s * 74.7) * 43758.5453;
  return v - Math.floor(v);
}
/** Smooth value noise, 0..1. */
function ruido(x: number, z: number, s: number): number {
  const i = Math.floor(x), j = Math.floor(z);
  const fx = x - i, fz = z - j;
  const u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
  const a = hash2(i, j, s), b = hash2(i + 1, j, s), c = hash2(i, j + 1, s), d = hash2(i + 1, j + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
/** Ridged multifractal, 0..1 (1 on the crests): sharp arêtes between V-shaped couloirs. */
function crestas(x: number, z: number): number {
  // A little warped, so the ridges wander.
  const wx = x + (ruido(x * 0.012, z * 0.012, 5) - 0.5) * 40;
  const wz = z + (ruido(x * 0.012 + 7, z * 0.012, 6) - 0.5) * 40;
  let f = 0.022, amp = 1, sum = 0, norm = 0, prev = 1;
  for (let o = 0; o < 4; o++) {
    const n = 1 - Math.abs(2 * ruido(wx * f, wz * f, 11 + o) - 1);
    const r = n * n * (0.5 + 0.5 * prev);
    sum += r * amp;
    norm += amp;
    prev = r;
    f *= 2.1;
    amp *= 0.5;
  }
  return sum / norm;
}
const smooth = (a: number, b: number, t: number): number => {
  const k = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return k * k * (3 - 2 * k);
};
/** Smooth maximum (k m of blend). */
const smax = (a: number, b: number, k: number): number => {
  const h = Math.max(0, Math.min(1, 0.5 + (0.5 * (a - b)) / k));
  return b + (a - b) * h + k * h * (1 - h);
};

// --- Where it may be -----------------------------------------------------------------------------------------------

/** How far (m) the nearest cap's shore is (by its lobes; < 0 inside one). */
function aTierra(x: number, z: number): number {
  let d = Infinity;
  LOBES.forEach((l, i) => {
    if (l.r > 0) d = Math.min(d, Math.hypot(x - l.x, z - l.z) - lobeRadius(l, i, x, z));
  });
  return d;
}

/**
 * The inner shore along each half degree from the sea's centre, the nearest within ±2,5° (as the marine ones read it,
 * viajes.ts `orillaEn`: they swim `ORILLA_M` m in from it, up to 24 m the whales); undefined over a channel.
 */
/** The inner shore along the ray at `deg` (as site.ts `orillas`, to the metre; coarse first, then back metre by metre). */
function dentroRayo(deg: number): number | undefined {
  const c = Math.cos((deg * Math.PI) / 180), s = Math.sin((deg * Math.PI) / 180);
  for (let d = 0; d <= ANILLO_ANACONDA.r + 3; d += 4) {
    if (!onLand(SEA.x + c * d, SEA.z + s * d)) continue;
    let e = d;
    while (e > 0 && onLand(SEA.x + c * (e - 1), SEA.z + s * (e - 1))) e--;
    return e <= ANILLO_ANACONDA.r ? e : undefined;
  }
  return undefined;
}
const orillaCruda = new Map<number, number | undefined>();
const orillaCerca = new Map<number, number | undefined>();
function dentroEn(deg: number): number | undefined {
  const k = ((Math.round(deg * 2) % 720) + 720) % 720;
  if (!orillaCerca.has(k)) {
    let r: number | undefined;
    for (let d = -5; d <= 5; d++) {
      const j = (k + d + 720) % 720;
      if (!orillaCruda.has(j)) orillaCruda.set(j, dentroRayo(j / 2));
      const q = orillaCruda.get(j);
      if (q !== undefined) r = r === undefined ? q : Math.min(r, q);
    }
    orillaCerca.set(k, r);
  }
  return orillaCerca.get(k);
}

/**
 * What already floats or swims in the middle sea, which it keeps off: the glacier front's bergy bits and growlers, the
 * icebergs, and the marine families' homes by the shores (their range and half a body: a whale is 30 m long at ×2, D175).
 */
let flotantes: { x: number; z: number; r: number }[] | null = null;
function aFlotante(x: number, z: number): number {
  flotantes ??= [
    ...landscape()
      .filter((q) => q.sea)
      .map((q) => ({ x: q.x, z: q.z, r: q.model === "growler" ? 3 : q.model === "bergy-bit" ? 6 : 30 })),
    ...NESTS.filter((n) => n.marine).map((n) => ({ x: n.x, z: n.z, r: n.radius + 20 })),
    ...BELUGAS.map((b) => ({ ...junto(b.deg, b.off), r: 20 })),
  ].filter((f) => f.x > -320 && f.x < 180 && f.z > -260 && f.z < 310);
  let d = Infinity;
  for (const f of flotantes) d = Math.min(d, Math.hypot(x - f.x, z - f.z) - f.r);
  return d;
}

/** How far inside the free water it may take (x, z) is (m; ≤ 0: it may not), its coast wobbling a little. */
export function espacio(x: number, z: number): number {
  const M = MACIZO.margen;
  const wob = (ruido(x * 0.06, z * 0.06, 3) - 0.5) * 10;
  const dg = Math.hypot(x - GLOBE.x, z - GLOBE.z);
  const rumbo = Math.atan2(z - GLOBE.z, x - GLOBE.x);
  const off = Math.abs(Math.atan2(Math.sin(rumbo - MACIZO.oeste), Math.cos(rumbo - MACIZO.oeste)));
  // The cheap bounds first (the polynya, its side of the sphere, the leads): most of the sea is out by them.
  const barato = Math.min(dg - POLINIA - M.polinia, (MACIZO.abre - off) * dg, aCanal(x, z, MACIZO.cierra) - M.canal);
  if (barato + wob <= 0) return barato + wob;
  const rr = Math.hypot(x - SEA.x, z - SEA.z);
  const dentro = dentroEn((Math.atan2(z - SEA.z, x - SEA.x) * 180) / Math.PI);
  const radial = dentro === undefined ? Infinity : dentro - rr - M.radial;
  return Math.min(barato, aTierra(x, z) - M.orilla, radial, aFlotante(x, z) - M.flota) + wob;
}

/** The sphere's underside over (x, z), less 20 m: the most a peak may stand there (world y over the sea). */
export function techo(x: number, z: number): number {
  const d = Math.hypot(x - GLOBE.x, z - GLOBE.z);
  if (d >= ESFERA.r) return Infinity;
  return GLOBE_FOOT_Y + ESFERA.r - Math.sqrt(ESFERA.r * ESFERA.r - d * d) - 20;
}

// --- Its height ----------------------------------------------------------------------------------------------------

/**
 * Each peak as it fits: no higher than `pendiente` times the room round its centre and no wider than that room, so its
 * flanks come down before the coast (a peak with little room stands lower and narrower; its shape is still its own).
 */
let picos: { x: number; z: number; h: number; r: number; c: number; s: number; el: number }[] | null = null;
function picosQueCaben(): NonNullable<typeof picos> {
  if (picos) return picos;
  picos = MACIZO.picos.map((p) => {
    const e = Math.max(1, espacio(p.x, p.z));
    return { x: p.x, z: p.z, h: Math.min(p.h, MACIZO.pendiente * e), r: Math.min(p.r, e / 1.05), c: Math.cos(p.ang), s: Math.sin(p.ang), el: p.el };
  });
  return picos;
}

/** The rock's relief before the coast (m): each peak a ridged massif, joined smoothly. */
function relieve(x: number, z: number): number {
  let h = 0;
  const cr = crestas(x, z);
  for (const p of picosQueCaben()) {
    const dx = x - p.x, dz = z - p.z;
    const u = (dx * p.c + dz * p.s) / p.el;
    const v = -dx * p.s + dz * p.c;
    const d = Math.hypot(u, v) / p.r;
    if (d > 2.2) continue;
    const g = Math.exp(-d * d * 1.6);
    h = smax(h, p.h * g * (0.5 + 0.5 * cr) + p.h * 0.2 * g * g, 10);
  }
  return h;
}

/** Where the glacier is across (0 off it … 1 its middle) and along (0 its cirque … 1 its front). */
function enLengua(x: number, z: number): { m: number; t: number; s: number } {
  const G = MACIZO.glaciar;
  const dx = G.b.x - G.a.x, dz = G.b.z - G.a.z;
  const L2 = dx * dx + dz * dz;
  const t = ((x - G.a.x) * dx + (z - G.a.z) * dz) / L2;
  const tc = Math.max(0, Math.min(1, t));
  const s = Math.hypot(x - G.a.x - dx * tc, z - G.a.z - dz * tc);
  const w = G.ancho * (0.85 + 0.3 * tc) * (1 + (ruido(t * 6, 0, 41) - 0.5) * 0.3);
  const m = t < -0.25 || t > 1.4 ? 0 : (1 - smooth(0.55 * w, w, s)) * (t < 0 ? 1 + t * 4 : 1);
  return { m: Math.max(0, m), t, s: s / w };
}

/** The raw surface (m over the sea) and whether it is the glacier's ice, or undefined at sea. */
function superficie(x: number, z: number): { h: number; hielo: boolean } | undefined {
  const e = espacio(x, z);
  if (e <= 0) return undefined;
  const L = MACIZO.llano;
  // The strandflat: a low bench of rock and snow, a few metres over the sea; the mountains rise from it inland.
  const llano = L.alto + (ruido(x * 0.08, z * 0.08, 21) - 0.5) * 2;
  let h = llano + Math.max(0, relieve(x, z) - llano) * smooth(2, L.ancho, e);
  // The layers: ledges every `capa.alto` m (flat-lying beds), stronger on the heights.
  const C = MACIZO.capa;
  const k = h / C.alto + (ruido(x * 0.02, z * 0.02, 31) - 0.5) * 0.8;
  const escalon = (Math.floor(k) + smooth(0.62, 1, k - Math.floor(k))) * C.alto;
  h += (escalon - h) * C.peso * smooth(15, 50, h);
  // The glacier fills its valley: its surface in an S from the cirque down the icefall to the front.
  const g = enLengua(x, z);
  let hielo = false;
  if (g.m > 0) {
    const G = MACIZO.glaciar;
    const t = Math.max(0, Math.min(1, g.t));
    const s = t * t * (3 - 2 * t);
    const ice = G.altoA - (G.altoA - G.alto) * s + 2.5 * (1 - g.s * g.s);
    const valle = h * (1 - g.m) + ice * g.m;
    h = g.m > 0.5 ? valle : Math.max(valle, Math.min(h, ice + 6));
    hielo = g.m > 0.5 && t < 1.2;
  }
  // Under the sphere: never within 20 m of it.
  const top = techo(x, z);
  if (h > top - 15) h = Math.min(top, top - 15 + (h - (top - 15)) * 0.3);
  return { h: Math.max(h, 0.6), hielo };
}

// --- Its grid ------------------------------------------------------------------------------------------------------

export interface Rejilla {
  readonly x0: number;
  readonly z0: number;
  readonly nx: number;
  readonly nz: number;
  readonly paso: number;
  /** Heights at the nodes (m over the sea; NaN at sea). */
  readonly h: Float32Array;
  /** 1 where the node is the glacier's ice. */
  readonly hielo: Uint8Array;
}

let rejilla: Rejilla | null = null;

/** Its grid over its bounds (worked out once, ~40 000 nodes). */
export function rejillaMacizo(): Rejilla {
  if (rejilla) return rejilla;
  const P = MACIZO.paso;
  // Its bounds: the west of the middle sea, the reach of the caps' inner shores.
  const x0 = -260, x1 = 120, z0 = -200, z1 = 250;
  const nx = Math.ceil((x1 - x0) / P) + 1, nz = Math.ceil((z1 - z0) / P) + 1;
  const h = new Float32Array(nx * nz);
  const hielo = new Uint8Array(nx * nz);
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < nx; i++) {
      const q = superficie(x0 + i * P, z0 + j * P);
      h[j * nx + i] = q ? q.h : NaN;
      hielo[j * nx + i] = q?.hielo ? 1 : 0;
    }
  rejilla = { x0, z0, nx, nz, paso: P, h, hielo };
  return rejilla;
}

/** The bounds of its land (m), with a cell to spare. */
export function limitesMacizo(): { x0: number; x1: number; z0: number; z1: number } {
  const R = rejillaMacizo();
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (let j = 0; j < R.nz; j++)
    for (let i = 0; i < R.nx; i++) {
      if (Number.isNaN(R.h[j * R.nx + i]!)) continue;
      const x = R.x0 + i * R.paso, z = R.z0 + j * R.paso;
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
      z0 = Math.min(z0, z);
      z1 = Math.max(z1, z);
    }
  return { x0: x0 - R.paso, x1: x1 + R.paso, z0: z0 - R.paso, z1: z1 + R.paso };
}

/**
 * Its surface height at (x, z) (m over the water, the water at 0), or undefined where it is not (the sea): on the
 * grid's two triangles per cell (split along the cell's i+j diagonal, as the drawing), so one walks on what one sees.
 */
export function alturaMacizo(x: number, z: number): number | undefined {
  const R = rejillaMacizo();
  const fx = (x - R.x0) / R.paso, fz = (z - R.z0) / R.paso;
  const i = Math.floor(fx), j = Math.floor(fz);
  if (i < 0 || j < 0 || i >= R.nx - 1 || j >= R.nz - 1) return undefined;
  const u = fx - i, v = fz - j;
  const H = (a: number, b: number) => R.h[(j + b) * R.nx + i + a]!;
  const h00 = H(0, 0), h10 = H(1, 0), h01 = H(0, 1), h11 = H(1, 1);
  if ([h00, h10, h01, h11].some(Number.isNaN)) {
    // The coast's cells: land only at the nearest node, and only if it is land.
    const n = H(Math.round(u), Math.round(v));
    return Number.isNaN(n) ? undefined : n;
  }
  return u + v <= 1 ? h00 + (h10 - h00) * u + (h01 - h00) * v : h11 + (h01 - h11) * (1 - u) + (h10 - h11) * (1 - v);
}

/** Whether (x, z) is on the glacier's ice (not the rock). */
export function esGlaciar(x: number, z: number): boolean {
  const R = rejillaMacizo();
  const i = Math.round((x - R.x0) / R.paso), j = Math.round((z - R.z0) / R.paso);
  if (i < 0 || j < 0 || i >= R.nx || j >= R.nz) return false;
  return R.hielo[j * R.nx + i] === 1;
}

/** Its slope at (x, z) (rise over run), by a 1 m difference. */
export function pendienteMacizo(x: number, z: number): number {
  const h = alturaMacizo(x, z);
  if (h === undefined) return 0;
  const hx = alturaMacizo(x + 1, z) ?? h - 1;
  const hz = alturaMacizo(x, z + 1) ?? h - 1;
  return Math.hypot(hx - h, hz - h);
}

/** Walkable: gentle enough (≤ 30°, like the walk's slopes), and above the water. */
export const andableMacizo = (x: number, z: number): boolean => (alturaMacizo(x, z) ?? -1) > 0.3 && pendienteMacizo(x, z) <= Math.tan((30 * Math.PI) / 180);

/** Whether a disc of radius r at (x, z) touches it (with 2 m to spare): what floats keeps off. */
export function tocaMacizo(x: number, z: number, r: number): boolean {
  const B = limitesMacizo();
  if (x + r < B.x0 || x - r > B.x1 || z + r < B.z0 || z - r > B.z1) return false;
  if (alturaMacizo(x, z) !== undefined) return true;
  const R = r + 2;
  for (let k = 0; k < 16; k++) {
    const a = (k * Math.PI) / 8;
    for (const f of [0.5, 1]) if (alturaMacizo(x + Math.cos(a) * R * f, z + Math.sin(a) * R * f) !== undefined) return true;
  }
  return false;
}

/**
 * Its body as boxes for the walk (it is a ground, and a ground does not stop one swimming or walking into its cliffs):
 * columns from its foot under the sea up to the last whole band of `banda` m below the ground there (so she stands on
 * its ledges, over the box, and bumps into its faces and its front), merged along x where they reach the same band.
 * Each column stands under the lowest of its cell's corners.
 */
export function solidosMacizo(paso = 6, banda = 6): { x0: number; x1: number; z0: number; z1: number; y0: number; y1: number }[] {
  const out: { x0: number; x1: number; z0: number; z1: number; y0: number; y1: number }[] = [];
  const B = limitesMacizo();
  const tope = (x: number, z: number): number | undefined => {
    let h = Infinity;
    for (const [a, b] of [[0, 0], [paso, 0], [0, paso], [paso, paso], [paso / 2, paso / 2]] as const) {
      const q = alturaMacizo(x + a, z + b);
      if (q === undefined) return undefined;
      h = Math.min(h, q);
    }
    if (h < banda) return undefined;
    return Math.floor(h / banda) * banda - banda / 2;
  };
  for (let z = B.z0; z < B.z1; z += paso) {
    let run: { x: number; y1: number } | undefined;
    for (let x = B.x0; x <= B.x1 + paso; x += paso) {
      const y1 = x <= B.x1 ? tope(x, z) : undefined;
      if (run && run.y1 !== y1) {
        out.push({ x0: run.x, x1: x, z0: z, z1: z + paso, y0: -MACIZO.hondo, y1: run.y1 });
        run = undefined;
      }
      if (!run && y1 !== undefined) run = { x, y1 };
    }
  }
  return out;
}

/** Its ground for the walk (aerial-sanctuary/domain/walk.ts `Ground`), with the water at `agua` (world y) and its area. */
export function sueloMacizo(agua: number, area: string): Ground {
  const B = limitesMacizo();
  return {
    id: "macizo",
    ...B,
    heightAt: (x, z) => {
      const h = alturaMacizo(x, z);
      return h === undefined || h < 0.3 ? undefined : h + agua;
    },
    walkable: andableMacizo,
    areaAt: () => area,
  };
}

/** Where one arrives from the Map: the walkable spot of its strandflat nearest the glacier's front (looking at it and the peaks). */
export function entradaMacizo(): { x: number; z: number } {
  const R = rejillaMacizo();
  const f = MACIZO.glaciar.b;
  let best: { x: number; z: number } = { x: MACIZO.x, z: MACIZO.z }, d = Infinity;
  for (let j = 0; j < R.nz; j++)
    for (let i = 0; i < R.nx; i++) {
      const x = R.x0 + i * R.paso, z = R.z0 + j * R.paso;
      const e = Math.hypot(x - f.x + 30, z - f.z);
      if (e < d && !esGlaciar(x, z) && andableMacizo(x, z) && [[2, 0], [-2, 0], [0, 2], [0, -2]].every(([a, b]) => andableMacizo(x + a!, z + b!))) {
        d = e;
        best = { x, z };
      }
    }
  return best;
}
