/**
 * D127 (T100; Berón 2026-12-12: «las etapas de nacimiento del cerdo no me convencen, ¿existe documentación real de las
 * fases celulares hasta el nacimiento del cerdo?»): the pig's REAL first weeks, with their real day and size (metres of
 * a real pig; the scene multiplies them by ESCALA_EMBLEMA). docs/design/cerdo-gigante.md, «Las fases reales».
 *
 * Sources (each value below says which):
 * - van der Weijden et al. 2021, BMC Genomics 22: 139 (in vivo pig embryos): 4 cells at day 2, compaction at 8–16
 *   cells in the oviduct, the morula by day 4, the blastocyst by day 5, it hatches from the zona pellucida on day 7 and
 *   grows until day 10.
 * - Ross, Ashworth, Hurst, Malayer y Geisert 2003, Reprod. Biol. Endocrinol. 1: 23; Geisert et al. 1982, Biol. Reprod.
 *   27: 925: on days 11–12 the ~10 mm sphere becomes ovoid, tubular (15–40 mm) and a filament of more than 150 mm in
 *   2–3 hours; it goes on to be about a metre long (Geisert 1982).
 * - UNSW Embryology, «Pig Development» (Hill): it attaches on days 13–14, implanted on 15–20; the Carnegie stages in pig
 *   days: 9 = 14 (first somites), 10 = 15, 11 = 16, 12 = 17 (forelimb bud), 13 = 18 (hindlimb bud), 16 = 21.5 (hand
 *   plate), 23 = 32.5 (end of the embryo period); the somite counts of each stage, Carnegie's.
 * - Keibel 1897 (in Lowrey 1911, UNSW «Prenatal growth of the pig»): embryos of 22 days, 11,7–14 mm.
 * - The zygote's size: a pig oocyte is ~120 µm across, ~150 µm with its zona (supuesto, rounded from oocyte diameters of
 *   domestic mammals, Griffin et al. 2006, Theriogenology 66: 1187).
 * Between those anchors: ours (supuesto), straight lines.
 */

/** From `a` (day d0) to `b` (day d1), straight; flat outside. */
export const lin = (d: number, d0: number, d1: number, a: number, b: number): number => (d >= d1 ? b : d <= d0 ? a : a + ((b - a) * (d - d0)) / (d1 - d0));

/** Through a list of [day, value] anchors, straight between them. */
export function tramos(d: number, pts: readonly (readonly [number, number])[]): number {
  if (d <= pts[0]![0]) return pts[0]![1];
  for (let i = 1; i < pts.length; i++) if (d <= pts[i]![0]) return lin(d, pts[i - 1]![0], pts[i]![0], pts[i - 1]![1], pts[i]![1]);
  return pts[pts.length - 1]![1];
}

/** The real conceptus before it has a body (sizes in m of a real pig). */
export interface Concepto {
  /** Its cells, while they are counted (1 the zygote, 2, 4, 8, 16–32 the morula); 0 from the blastocyst on. */
  readonly celulas: number;
  /** Its length and width (m real): a ball while equal; ovoid, tube, then a thread a millimetre thick. */
  readonly largo: number;
  readonly ancho: number;
  /** Still inside its zona pellucida (1) … hatched (0, day 7). */
  readonly zona: number;
  /** The blastocyst's cavity (0 a solid morula … 1). */
  readonly cavidad: number;
  /** How much of it is seen (1 … 0 once implanted: ficción, its chorion becomes the sac of the globe). */
  readonly visible: number;
}

/** Day 0 the zygote … the hatched blastocyst grows to 10 mm by day 11 (van der Weijden 2021; Ross 2003). */
export const ZIGOTO_M = 0.00015;
/** The elongation (Ross et al. 2003): 10 mm ball at 11,25 → ovoid → tubular 30 mm → filament 150 mm, 2,6 h in all. */
export const ALARGA = { desde: 11.25, tubo: 11.3, hilo: 11.36 } as const;
/** The filament at its longest (m; Geisert 1982: «up to a metre»), by day 16; 1 mm thick (supuesto). */
export const HILO_MAX_M = 1;
export const HILO_GROSOR_M = 0.001;

export function conceptoAt(dia: number): Concepto {
  const celulas = dia < 1 ? 1 : dia < 2 ? 2 : dia < 3 ? 4 : dia < 4 ? 8 : dia < 4.5 ? 16 : dia < 5 ? 32 : 0;
  // Its width: the same inside the zona; hatched, it grows to ~10 mm (days 7–11); stretched, it thins to a thread.
  const ancho = dia < ALARGA.desde
    ? tramos(dia, [[0, ZIGOTO_M], [5, ZIGOTO_M], [6.5, 0.0002], [7.5, 0.0005], [9, 0.002], [11, 0.01]])
    : tramos(dia, [[ALARGA.desde, 0.01], [ALARGA.tubo, 0.003], [ALARGA.hilo, HILO_GROSOR_M]]);
  const largo = dia < ALARGA.desde ? ancho : tramos(dia, [[ALARGA.desde, 0.01], [ALARGA.tubo, 0.03], [ALARGA.hilo, 0.15], [16, HILO_MAX_M]]);
  return {
    celulas,
    largo,
    ancho,
    zona: lin(dia, 6.5, 7.5, 1, 0),
    cavidad: lin(dia, 4.6, 5.2, 0, 1),
    visible: lin(dia, 16, 20, 1, 0),
  };
}

/** Where each cell of an `n`-cell embryo sits (inside a ball of radius 1) and how big (radius): equal volume shared. */
export function blastomeros(n: number): readonly { readonly en: readonly [number, number, number]; readonly r: number }[] {
  if (n <= 0) return [];
  const r = 0.75 / Math.cbrt(n);
  if (n === 1) return [{ en: [0, 0, 0], r }];
  // The first cleavages: 2 side by side, 4 in a cross (pig 4-cell embryos are often flat-crossed), 8 a cube; then a
  // packed ball (a golden spiral on a sphere, the morula's outer cells).
  const fijo: Record<number, readonly (readonly [number, number, number])[]> = {
    2: [[-1, 0, 0], [1, 0, 0]],
    4: [[-1, 0, 0], [1, 0, 0], [0, 0.9, 0.5], [0, -0.9, 0.5]],
    8: [-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) => [x * 0.58, y * 0.58, z * 0.58] as const))),
  };
  const lado = 1 - r;
  const pts = fijo[n]?.map((p) => {
    const l = Math.hypot(...p) || 1;
    return [(p[0] / l) * lado, (p[1] / l) * lado, (p[2] / l) * lado] as const;
  }) ?? Array.from({ length: n }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / n;
    const rr = Math.sqrt(1 - y * y);
    const a = i * Math.PI * (3 - Math.sqrt(5));
    return [Math.cos(a) * rr * lado, y * lado, Math.sin(a) * rr * lado] as const;
  });
  return pts.map((en) => ({ en, r }));
}

/** The early embryo, before it looks like a pig (days 13,5–22): its parts as shares (0 none … 1 whole). */
export interface EmbrionForma {
  /** A flat disc (1, day 13,5–14) … a rounded body (0). */
  readonly plano: number;
  /** Straight (0) … curled in a C (1). */
  readonly flexion: number;
  readonly somitas: number;
  /** The head's share of its length. */
  readonly cabeza: number;
  readonly corazon: number;
  /** The pharyngeal arches under the head (0–3). */
  readonly arcos: number;
  readonly brazos: number;
  readonly piernas: number;
  readonly ojo: number;
  readonly cola: number;
}

export function embrionForma(dia: number): EmbrionForma {
  return {
    plano: lin(dia, 13.5, 15.5, 1, 0),
    flexion: tramos(dia, [[14, 0], [16, 0.3], [18, 0.85], [21, 1]]),
    // Carnegie's somite counts at UNSW's pig days: stage 9 (day 14) 1–3, 10 (15) 4–12, 11 (16) 13–20, 12 (17) 21–29,
    // 13 (18) 30+; then ~44 by the hand plate (supuesto).
    somitas: Math.round(tramos(dia, [[13.8, 0], [14, 2], [15, 8], [16, 17], [17, 25], [18, 32], [21.5, 44]])),
    cabeza: tramos(dia, [[14, 0.25], [16, 0.35], [18, 0.42], [22, 0.45]]),
    corazon: lin(dia, 15, 16.5, 0, 1),
    arcos: tramos(dia, [[16, 0], [19, 3]]),
    brazos: lin(dia, 17, 21.5, 0, 1),
    piernas: lin(dia, 18, 22, 0, 1),
    ojo: lin(dia, 18, 21, 0, 1),
    cola: lin(dia, 17, 20, 0.3, 1),
  };
}

/** Its centre line (unit length, from the tail s = 0 to the head s = 1), in the y–z plane: straight, then a C. */
export function lineaEmbrion(flexion: number, s: number): readonly [number, number] {
  const th = Math.max(1e-4, flexion * 1.55 * Math.PI);
  const R = 1 / th;
  const a = th * (s - 0.5);
  // Its back (the convex side) up: the head and tail bend down and towards each other.
  return [R * Math.cos(a) - R, R * Math.sin(a)];
}
