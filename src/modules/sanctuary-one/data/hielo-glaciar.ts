import { LOBES, TOWERS, isGlacier, onLand } from "./site";
import { DERIVA, VARADO, bergAt, bergHalf } from "./iceberg";
import { DRIFT } from "./paisaje";

/**
 * THE ICE AS IT LOOKS (Berón 2026-12-17: «parece que el glacial no es realista, estoy buscando fotos y son muy
 * diferentes, puedes recrearlas?», with five photos of the Arctic: weathered and arched icebergs in calm water, sea ice
 * with turquoise melt ponds, glacier-blue angular bergs with brash ice round them, a fjord with dark tabular mountains
 * and sharp snowy peaks). docs/design/santuario1.md «El hielo como se ve».
 *
 * Here the data: the glacier icebergs that float in the open sea outside the trees (their shapes and sizes, the real
 * classes), the brash and growlers round them, and the mountains round the fjord. Where and how many: ours,
 * deterministic. The drawing is adapters/three/s1-hielo.ts.
 */

/** The real classes the icebergs follow. */
export const ICE_FACTS = {
  /**
   * Size classes by height out of the water and length, m (Environment and Climate Change Canada, «Iceberg shapes,
   * sizes and colours», after the International Ice Patrol and MANICE).
   */
  sizes: {
    growler: { h: [0, 1], l: [0, 5] },
    bergyBit: { h: [1, 5], l: [5, 15] },
    small: { h: [5, 15], l: [15, 60] },
    medium: { h: [16, 45], l: [61, 120] },
  },
  /** Height out of the water to draft (below it), by shape (the same source). */
  draft: { tabular: 5, domed: 4, pinnacle: 2, wedge: 5, drydock: 1, blocky: 5 },
  colors: {
    /** White: snow and bubbly glacier ice reflect every colour (ECCC; NOAA Ocean Service, «Why are some icebergs blue?»). */
    nieve: 0xf3f8fb,
    /** The washed walls, pale glacier blue. */
    pared: 0xc6ecf5,
    /** Bubble-free ice in flutes, crevasses and refrozen meltwater: deeper blue. */
    surco: 0x63bcdc,
    /** The waterline notch the waves cut, wet and darker. */
    ola: 0x4a9fc4,
    /** Ice under the water, seen through it: turquoise (the light the ice sends up through the water). */
    sumergido: 0x3fbfc8,
    /** The open water of the fjord, dark navy, and calm water over pale ice nearby. */
    mar: 0x153f58,
    /** Dark sedimentary rock of Svalbard's plateau mountains, and its snow. */
    roca: 0x2f2d2b,
    rocaNieve: 0xe9eef2,
  },
  source:
    "Environment and Climate Change Canada, «Iceberg shapes, sizes and colours» (clases growler, bergy bit, pequeño, mediano; formas tabular, cúpula, pináculo, cuña, dique seco y bloque, con su relación altura : calado): https://www.canada.ca/en/environment-climate-change/services/ice-forecasts-observations/latest-conditions/educational-resources/icebergs/shapes-sizes-colours.html; " +
    "NOAA Ocean Service, «Why are some icebergs blue?»; Wikipedia, «Iceberg» (formas, muescas y arcos que labra el oleaje: https://en.wikipedia.org/wiki/Iceberg); " +
    "WMO Sea-Ice Nomenclature (WMO-No. 259): brash, growler, bergy bit",
} as const;

export type BergShape = "pinaculo" | "dique" | "cuna" | "bloque" | "cupula" | "tabular";

/** One glacier iceberg in the open sea. */
export interface GlacierBerg {
  readonly id: string;
  readonly shape: BergShape;
  readonly x: number;
  readonly z: number;
  readonly rot: number;
  /** Height out of the water and length, m (the size classes). */
  readonly height: number;
  readonly length: number;
  /** Across, m. */
  readonly width: number;
  readonly seed: number;
}

/** The shapes in turns and their height and length (ours, inside the classes: small and medium bergs). */
const PLAN: readonly { shape: BergShape; h: number; l: number; w: number }[] = [
  { shape: "bloque", h: 18, l: 64, w: 44 },
  { shape: "dique", h: 22, l: 70, w: 34 },
  { shape: "pinaculo", h: 34, l: 62, w: 40 },
  { shape: "cuna", h: 24, l: 66, w: 38 },
  { shape: "cupula", h: 12, l: 42, w: 34 },
  { shape: "dique", h: 14, l: 48, w: 26 },
  { shape: "bloque", h: 26, l: 72, w: 50 },
  { shape: "pinaculo", h: 15, l: 40, w: 30 },
  { shape: "tabular", h: 9, l: 56, w: 40 },
  { shape: "cuna", h: 13, l: 44, w: 28 },
  { shape: "bloque", h: 10, l: 34, w: 26 },
  { shape: "pinaculo", h: 42, l: 90, w: 56 },
  { shape: "dique", h: 30, l: 84, w: 40 },
  { shape: "cupula", h: 15, l: 52, w: 40 },
];

function rng(seed: number): (a: number, b: number) => number {
  let s = seed >>> 0;
  return (a, b) => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return a + ((s >>> 8) / 0x1000000) * (b - a);
  };
}

/** The open sea they float in: from beyond the trees' bases to well inside the calm of the piteraq (1 400 m), m. */
export const MAR_ABIERTO = { r0: 540, r1: 1150 } as const;

const segDist = (px: number, pz: number, a: { x: number; z: number }, b: { x: number; z: number }) => {
  const dx = b.x - a.x, dz = b.z - a.z;
  const t = Math.max(0, Math.min(1, ((px - a.x) * dx + (pz - a.z) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(px - (a.x + t * dx), pz - (a.z + t * dz));
};

/**
 * The glacier icebergs (deterministic): on a ring of bearings, each out in the open sea where it is clear of every
 * trunk (60 m), cap or shore (40 m), the two ice islands and the drifting one's path (60 m), and each other (40 m).
 */
export const ICEBERGS_GLACIARES: readonly GlacierBerg[] = (() => {
  const R = rng(7717);
  const out: GlacierBerg[] = [];
  const islas = [bergAt(VARADO, 225)];
  PLAN.forEach((p, i) => {
    const half = Math.hypot(p.l, p.w) / 2;
    for (let k = 0; k < 60; k++) {
      const a = ((i * 360) / PLAN.length + k * 7 + R(-6, 6)) * (Math.PI / 180);
      const r = R(MAR_ABIERTO.r0 + half, MAR_ABIERTO.r1 - half);
      const x = r * Math.cos(a), z = r * Math.sin(a);
      if (TOWERS.some((t) => Math.hypot(x - t.x, z - t.z) < half + 60)) continue;
      if (LOBES.some((l) => l.r > 0 && Math.hypot(x - l.x, z - l.z) < l.r + half + 40) || onLand(x, z)) continue;
      if (islas.some((q) => Math.hypot(x - q.x, z - q.z) < bergHalf(VARADO) + half + 60)) continue;
      if (segDist(x, z, DRIFT.a, DRIFT.b) < bergHalf(DERIVA) + half + 60) continue;
      if (out.some((q) => Math.hypot(x - q.x, z - q.z) < Math.hypot(q.length, q.width) / 2 + half + 40)) continue;
      out.push({ id: `iceberg-glaciar-${i + 1}`, shape: p.shape, x: Math.round(x), z: Math.round(z), rot: R(0, Math.PI * 2), height: p.h, length: p.l, width: p.w, seed: 101 + i * 17 });
      return;
    }
  });
  return out;
})();

/** Its draft below the water, m: by its shape (ECCC), down to the sanctuary's sea bottom (40 m; simplification). */
export const calado = (b: GlacierBerg): number => Math.min(40, b.height * ICE_FACTS.draft[b.shape === "dique" ? "drydock" : b.shape === "pinaculo" ? "pinnacle" : b.shape === "cuna" ? "wedge" : b.shape === "cupula" ? "domed" : b.shape === "tabular" ? "tabular" : "blocky"]);

/**
 * What stops her swimming through one: a box round its core (70 % of its plan), from the bottom to its top. Simplification:
 * one box (she climbs on none; it is reached flying).
 */
export function solidoBerg(b: GlacierBerg): { x0: number; x1: number; z0: number; z1: number; y0: number; y1: number } {
  const c = Math.abs(Math.cos(b.rot)), s = Math.abs(Math.sin(b.rot));
  const hx = 0.35 * (b.length * c + b.width * s), hz = 0.35 * (b.length * s + b.width * c);
  return { x0: b.x - hx, x1: b.x + hx, z0: b.z - hz, z1: b.z + hz, y0: -40, y1: b.height * 0.8 };
}

/** A piece of brash, a growler or a bergy bit in the water (the WMO's names; sizes from the classes). */
export interface Pedazo {
  readonly x: number;
  readonly z: number;
  /** Plan size and height out of the water, m. */
  readonly l: number;
  readonly h: number;
  readonly rot: number;
}

/**
 * What a berg sheds as it melts and calves, round it in the water: a skirt of brash (< 2 m), growlers (< 1 m out, < 5 m
 * long) and a couple of bergy bits (1–5 m out), thicker downwind (ours: how many and where).
 */
export function pedazosDe(b: GlacierBerg): Pedazo[] {
  const R = rng(b.seed * 31 + 5);
  const out: Pedazo[] = [];
  const r0 = Math.hypot(b.length, b.width) / 2;
  const n = Math.round(18 + b.length * 0.35);
  for (let i = 0; i < n; i++) {
    const a = R(0, Math.PI * 2);
    const r = r0 * R(0.75, 1.9);
    const k = R(0, 1);
    const [l, h] = i < 2 || k < 0.06 ? [R(6, 12), R(1.2, 3)] : k < 0.4 ? [R(2, 4.5), R(0.3, 0.9)] : [R(0.5, 1.8), R(0.1, 0.35)];
    out.push({ x: b.x + Math.cos(a) * r, z: b.z + Math.sin(a) * r, l, h, rot: R(0, 6.28) });
  }
  return out;
}

/** The bearing (x = cos, z = sin) the glacier comes from: its lobes' middle, seen from the sanctuary's centre, rad. */
export const RUMBO_GLACIAR: number = (() => {
  const g = LOBES.filter((l) => l.r > 0 && isGlacier(l));
  const x = g.reduce((s, l) => s + l.x, 0) / g.length, z = g.reduce((s, l) => s + l.z, 0) / g.length;
  return Math.atan2(z, x);
})();

/**
 * The mountains round the fjord, far (cheap: one ring of faceted ridges). Svalbard's: plateau mountains of flat-lying
 * dark sedimentary rock with snow on each ledge, and the sharp peaks that gave Spitsbergen («pointed mountains») its
 * name (Norwegian Polar Institute, «Geology of Svalbard»; Wikipedia, «Spitsbergen»); and, where the glacier comes from,
 * the ice field between them that feeds it. Heights: ours, a few hundred metres seen from a few kilometres (real ones
 * stand 500–1 700 m, ~10–20 km away).
 */
export const MONTES = {
  /** Their foot and their ridge from the centre, m (beyond the piteraq's push, which turns her back before ~2 200 m). */
  r0: 2900,
  r1: 3500,
  /** Plateau and peak heights, m. */
  meseta: [160, 300] as const,
  pico: [300, 560] as const,
  /** The ice field's half width round `RUMBO_GLACIAR`, rad. */
  campoHielo: 0.32,
  source: "Norwegian Polar Institute, «Geology of Svalbard» (capas sedimentarias horizontales: montes de cima plana con repisas): https://www.npolar.no/en/themes/geology-svalbard/; Wikipedia, «Spitsbergen» (Barentsz, 1596: «montañas puntiagudas»): https://en.wikipedia.org/wiki/Spitsbergen",
} as const;
