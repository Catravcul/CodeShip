/**
 * THE POWER OF A GUARDIAN, SEEN (Berón 2026-12-30: «su resultado final debe demostrar su poder, por ejemplo emisiones de
 * energía, que podrían ir desde ser simples auras y rayos […] a fantasmas sin liberar como las formas humanas de los
 * wendigos, pero sus fantasmas no irían de animales si no de el ambiente»). Pure: what there is, and where each ghost
 * floats. Measures are parts of the guardian's own length, so the same power fits one of 220 m and one of 3,6 km.
 */
export const ELEMENTOS = [
  "tornado", "acacia", "kopje", "volcan", "laguna", "iceberg", "montana", "aurora", "parhelio", "remolino", "agujero-negro",
  "arbol", "ola", "chimeneas", "corriente", "nube", "arcoiris", "rio", "cascada", "estalactitas", "cristales",
] as const;
export type Elemento = (typeof ELEMENTOS)[number];
export const NOMBRE_ELEMENTO: Readonly<Record<Elemento, string>> = {
  tornado: "un tornado", acacia: "una acacia", kopje: "un kopje de piedras", volcan: "un volcán", laguna: "una laguna", iceberg: "un iceberg",
  montana: "una montaña", aurora: "una aurora", parhelio: "un halo de sol", remolino: "un remolino", "agujero-negro": "un agujero negro",
  arbol: "un árbol gigante", ola: "una ola", chimeneas: "unas chimeneas hidrotermales", corriente: "una corriente", nube: "una nube",
  arcoiris: "un arcoíris", rio: "un río", cascada: "una cascada", estalactitas: "unas estalactitas", cristales: "unos cristales",
};

export interface PoderGuardian {
  /** Its light: the lines and the inside. */
  readonly luz: { readonly borde: number; readonly dentro: number };
  /** Lightning that jumps from its body: bolts at once (0: none). */
  readonly rayos: number;
  /** Rings of energy that run along its body: how many at once (0: none). */
  readonly ondas: number;
  /** How thick its body is for the aura to clear it, a part of its length. */
  readonly grueso: number;
  /** The ghosts of what is around it in its sanctuary, never animals. */
  readonly fantasmas: readonly Elemento[];
}

export interface P3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}
/** Where a ghost floats: how far down the body (0 the head … 1 the tail), how far to its left and up, and its size. */
export interface PuestoFantasma {
  readonly u: number;
  readonly lado: number;
  readonly alto: number;
  readonly talla: number;
}
/** Five places that leave the head, its face and the insignias that fly by it free, and none under it: there may be ground there. */
export const PUESTOS_FANTASMA: readonly PuestoFantasma[] = [
  { u: 0.5, lado: 0.03, alto: 0.1, talla: 0.31 },
  { u: 0.66, lado: 0.36, alto: -0.02, talla: 0.27 },
  { u: 0.72, lado: -0.36, alto: -0.02, talla: 0.27 },
  { u: 1, lado: 0, alto: 0.06, talla: 0.25 },
  { u: 0.3, lado: -0.52, alto: -0.02, talla: 0.25 },
];

/** The point at `u` (0…1) of the smooth line through `e` (Catmull-Rom). */
export function enEspina(e: readonly P3[], u: number): P3 {
  const n = e.length - 1;
  const s = Math.min(Math.max(u, 0), 1) * n;
  const i = Math.min(Math.floor(s), n - 1);
  const f = s - i;
  const p = (k: number): P3 => e[Math.min(Math.max(k, 0), n)]!;
  const [a, b, c, d] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
  const q = (k: "x" | "y" | "z"): number => 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f);
  return { x: q("x"), y: q("y"), z: q("z") };
}

/** Where the ghost `i` is at t (s) along the body `e` of a guardian `largo` long: upright, swaying about its place, its x along the body.
 * `cabe`: how much of its size and height there is room for (under a vault, less than 1). */
export function dondeFantasma(p: PuestoFantasma, i: number, t: number, e: readonly P3[], largo: number, cabe = 1): P3 & { readonly giro: number; readonly talla: number } {
  const c = enEspina(e, p.u);
  const a = enEspina(e, p.u - 0.06);
  const b = enEspina(e, p.u + 0.06);
  // Towards the head, on the level.
  const d = Math.hypot(a.x - b.x, a.z - b.z) || 1;
  const [hx, hz] = [(a.x - b.x) / d, (a.z - b.z) / d];
  const lado = largo * (p.lado + 0.012 * Math.sin(t * 0.23 + i * 2.4));
  return {
    x: c.x + hz * lado,
    y: c.y + largo * cabe * (p.alto + 0.01 * Math.sin(t * 0.31 + i * 1.7)),
    z: c.z - hx * lado,
    giro: Math.atan2(-hz, hx) + 0.12 * Math.sin(t * 0.17 + i),
    talla: largo * cabe * p.talla,
  };
}
