import type { Ground } from "@modules/aerial-sanctuary/domain/walk";

/**
 * EL MACIZO DEL CENTRO (Berón 2026-12-17 11:25: «se puede proceder a poner en el centro las estructuras de las imágenes
 * como las montañas… primero se recrea el polo»): the photos' mountain, in the middle of the sanctuary's sea instead of
 * only far away round the fjord. A Svalbard plateau mountain: flat-lying sedimentary layers make flat tops and a slope
 * in steps, a cliff band of rock between ledges where the snow lies (Norwegian Polar Institute, «Geology of Svalbard»;
 * the photo of the polar bear on the pack ice); out of it, towards the sphere, a glacier comes down in an icefall and
 * ends in the sea in a calving front of blue ice (the photo of the fjord; Cuffey and Paterson 2010, «The Physics of
 * Glaciers»: seracs where the ice breaks over a steep bed).
 *
 * Where: the free water north-west of the sphere, between the north caps, the west forest caps, the coast and the
 * polynya (the widest circle that touches none of them: ~93 m). Its size and heights are ours (real ones stand
 * 500–1 000 m): it has to fit there, under the sphere (which floats 160 m up). Walkable: its ledges and its top; its
 * cliffs and the icefall are not (one flies up, with the grimorio, as to the sphere).
 */
export const MACIZO = {
  x: -130,
  z: 120,
  /** Its foot at the waterline (m from its centre; ±`irregular` by bearing). */
  pie: 86,
  irregular: 0.07,
  /** Its steps outward from the top: [radius where the cliff starts, its top height, its foot height, radius where the cliff ends]. */
  escalones: [
    { r0: 36, r1: 42, alto: 96, bajo: 72 },
    { r0: 52, r1: 58, alto: 72, bajo: 48 },
    { r0: 66, r1: 72, alto: 48, bajo: 24 },
    { r0: 80, r1: 86, alto: 24, bajo: 0 },
  ],
  /** How much its ledges lean outwards (rise per m inward), so meltwater runs off: ~3°. */
  repisa: 0.05,
  /** How deep its foot goes under the sea (m): to the bottom, 40 m. */
  hondo: 40,
  /** The glacier: its bearing (rad, x = cos, z = sin) towards the sphere, its half width (rad), its front's reach (m) and height over the sea (m). */
  glaciar: { rumbo: Math.atan2(44 - 120, 53 + 130), media: 0.32, frente: 95, alto: 14 },
  source:
    "Norwegian Polar Institute, «Geology of Svalbard» (capas sedimentarias horizontales: montes de cima plana con repisas): https://www.npolar.no/en/themes/geology-svalbard/; Cuffey y Paterson 2010, «The Physics of Glaciers», 4.ª ed. (seracs y frente de desprendimiento). Su sitio, su tamaño y sus alturas: nuestro",
} as const;

const TAU = Math.PI * 2;
function hash(i: number, s: number): number {
  const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return v - Math.floor(v);
}
/** A smooth periodic noise round the bearing, -1..1. */
function ruidoAngular(a: number, s: number, n = 9): number {
  const t = (((a % TAU) + TAU) % TAU) / TAU * n;
  const i = Math.floor(t);
  const f = t - i;
  const k = f * f * (3 - 2 * f);
  return (hash(i % n, s) * (1 - k) + hash((i + 1) % n, s) * k) * 2 - 1;
}

/** Its outline's scale at bearing a (its foot and steps are this × their radii). */
export const escalaEn = (a: number): number => 1 + MACIZO.irregular * (0.7 * ruidoAngular(a, 1, 7) + 0.3 * ruidoAngular(a, 2, 17));

/** How far along the glacier (0 out of it … 1 its middle) bearing a is. */
export function enGlaciar(a: number): number {
  const G = MACIZO.glaciar;
  const d = Math.abs(Math.atan2(Math.sin(a - G.rumbo), Math.cos(a - G.rumbo)));
  return d >= G.media ? 0 : 0.5 + 0.5 * Math.cos((Math.PI * d) / G.media);
}

/**
 * The rock's height at distance r (m, already divided by the bearing's scale) and bearing a from its centre: each step
 * its own wobble (ledges widen and pinch out round the mountain, as the layers crop out), the lowest of its cliffs
 * where they meet; the ledges lean a little outwards.
 */
function roca(r: number, a: number): number {
  const E = MACIZO.escalones;
  let h = E[0]!.alto + Math.max(0, E[0]!.r0 - r) * MACIZO.repisa * 0.3;
  E.forEach((e, i) => {
    const k = 1 + 0.13 * ruidoAngular(a, 10 + i, 7 + 2 * i);
    const r0 = e.r0 * k;
    const r1 = Math.max(r0 + 3, e.r1 * k);
    let c: number;
    // (Inside its cliff it does not bound the height: the steps above do.)
    if (r <= r0) c = Infinity;
    else if (r >= r1) c = e.bajo - (r - r1) * MACIZO.repisa;
    else {
      // The cliff: a sheer band at the top, its scree at the foot.
      const f = (r - r0) / (r1 - r0);
      c = e.alto - (e.alto - e.bajo) * (f < 0.6 ? Math.pow(f / 0.6, 1.4) * 0.8 : 0.8 + 0.2 * Math.sqrt((f - 0.6) / 0.4));
    }
    h = Math.min(h, c);
  });
  return r <= MACIZO.pie ? Math.max(h, 0) : -MACIZO.hondo;
}

/**
 * The glacier's surface at distance r (m, divided by the scale) from the centre: from the plateau's edge (its top) down
 * to its front's height at `frente`, steeper in the middle (the icefall); past the front, the sea.
 */
function hielo(r: number): number | undefined {
  const G = MACIZO.glaciar;
  const E = MACIZO.escalones;
  const r0 = E[0]!.r0 - 6;
  if (r <= r0) return undefined;
  if (r > G.frente) return undefined;
  const f = (r - r0) / (G.frente - r0);
  // An S: gentle under the plateau, steep in the icefall, gentle again on the tongue.
  const s = f * f * (3 - 2 * f);
  return E[0]!.alto - (E[0]!.alto - G.alto) * s;
}

/** Its surface height at (x, z) (m over the water, the water at 0), or undefined where it is not (the sea). */
export function alturaMacizo(x: number, z: number): number | undefined {
  const dx = x - MACIZO.x;
  const dz = z - MACIZO.z;
  const a = Math.atan2(dz, dx);
  const k = escalaEn(a);
  const r = Math.hypot(dx, dz) / k;
  const g = enGlaciar(a);
  const h = r <= MACIZO.pie ? roca(r, a) : undefined;
  const ice = g > 0 ? hielo(r) : undefined;
  if (ice === undefined) return h;
  // The glacier fills its valley (its middle over the rock, its sides blending into it).
  const base = h ?? 0;
  const lleno = ice * Math.min(1, g * 1.6) + base * (1 - Math.min(1, g * 1.6));
  return Math.max(base, lleno);
}

/** Whether (x, z) is on the glacier's ice (not the rock). */
export function esGlaciar(x: number, z: number): boolean {
  const a = Math.atan2(z - MACIZO.z, x - MACIZO.x);
  const g = enGlaciar(a);
  if (g < 0.35) return false;
  const r = Math.hypot(x - MACIZO.x, z - MACIZO.z) / escalaEn(a);
  return r > MACIZO.escalones[0]!.r0 - 6 && r <= MACIZO.glaciar.frente;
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

/** Its reach on the plan (its foot or the glacier's front, at the widest), m. */
export const ALCANCE_MACIZO = Math.max(MACIZO.pie, MACIZO.glaciar.frente) * (1 + MACIZO.irregular);

/**
 * Its body as boxes for the walk (it is a ground, and a ground does not stop one swimming or walking into its cliffs):
 * columns from its foot under the sea up to the last whole band of `banda` m below the ground there (so she stands on
 * its ledges, over the box, and bumps into its cliffs and its front), merged along x where they reach the same band.
 */
export function solidosMacizo(paso = 4, banda = 6): { x0: number; x1: number; z0: number; z1: number; y0: number; y1: number }[] {
  const out: { x0: number; x1: number; z0: number; z1: number; y0: number; y1: number }[] = [];
  const R = ALCANCE_MACIZO;
  const tope = (x: number, z: number): number | undefined => {
    const h = alturaMacizo(x, z);
    if (h === undefined || h < banda) return undefined;
    return Math.floor(h / banda) * banda - banda / 2;
  };
  for (let z = MACIZO.z - R; z < MACIZO.z + R; z += paso) {
    let run: { x: number; y1: number } | undefined;
    for (let x = MACIZO.x - R; x <= MACIZO.x + R + paso; x += paso) {
      const y1 = x <= MACIZO.x + R ? tope(x + paso / 2, z + paso / 2) : undefined;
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
  return {
    id: "macizo",
    x0: MACIZO.x - ALCANCE_MACIZO,
    x1: MACIZO.x + ALCANCE_MACIZO,
    z0: MACIZO.z - ALCANCE_MACIZO,
    z1: MACIZO.z + ALCANCE_MACIZO,
    heightAt: (x, z) => {
      const h = alturaMacizo(x, z);
      return h === undefined || h < 0.3 ? undefined : h + agua;
    },
    walkable: andableMacizo,
    areaAt: () => area,
  };
}
