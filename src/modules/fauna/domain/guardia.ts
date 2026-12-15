/**
 * THE GUARD OF EVERY PROTECTOR (D166, T124; docs/design/emblemas-y-protectores.md). Berón, 2026-12-15: «todos los
 * protectores hacen guardia»: each goes round what it guards (the anaconda the caps, the kraken the whole ship, the
 * Ichthyotitan the basin, the dragon the propellers, the Quetzalcoatlus the island's columns). Every protector of
 * «Personajes», those to come too, has its guard registered (fauna/application/guardias.ts), and the one test
 * (guardias.test.ts) asks of each that over one cycle it moves for real, comes near all it guards and goes through
 * nothing. Pure: each guard brings its body (balls, at any time), what it guards and what it must not go through.
 */
export interface Bola {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly r: number;
}
export interface CosaGuardada {
  readonly id: string;
  readonly c: { readonly x: number; readonly y: number; readonly z: number };
  /** Its radius (m; 0, a point). */
  readonly r: number;
}
export interface Guardia {
  /** Its row's id in «Personajes» (application/personajes.ts of its sanctuary). */
  readonly protector: string;
  /** What it guards, in words. */
  readonly donde: string;
  /** One whole cycle of its guard (s). */
  readonly cicloS: number;
  /** Its body at time t (s): balls that cover it. */
  readonly cuerpo: (t: number) => readonly Bola[];
  /** What it guards. */
  readonly guarda: readonly CosaGuardada[];
  /** How near (m, skin to skin) its body comes to each of them at least once a cycle. */
  readonly cerca: number;
  /** What a ball of its body would go through (its id), or undefined if it is clear. */
  readonly choca: (b: Bola) => string | undefined;
}

/** How near a protector must come to what it guards, at most (nuestro): its own length (they are all ~3,6 km, D134). */
export const CERCA_MAXIMA = 3600;
/** How far it must go in a cycle, at least (nuestro: about a third of its length; a guard that stays put is none). */
export const MUEVE_MINIMO = 1000;

export interface RevisionGuardia {
  /** How far it goes in a cycle (the widest span of where its first ball is, m). */
  readonly recorre: number;
  /** Its body's own length (the widest span of its balls at the start, m). */
  readonly largo: number;
  /** The nearest it comes to each thing it guards (skin to skin, m). */
  readonly cercania: readonly { readonly id: string; readonly d: number }[];
  /** What it went through and when. */
  readonly choques: readonly { readonly que: string; readonly t: number }[];
}

const dist = (a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }): number => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
const abarca = (ps: readonly { x: number; y: number; z: number }[]): number => {
  let m = 0;
  for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) m = Math.max(m, dist(ps[i]!, ps[j]!));
  return m;
};

/** Its guard over one cycle, sampled `n` times. */
export function revisaGuardia(g: Guardia, n = 240): RevisionGuardia {
  const middles: { x: number; y: number; z: number }[] = [];
  const cerca = new Map<string, number>(g.guarda.map((c) => [c.id, Infinity]));
  const choques: { que: string; t: number }[] = [];
  let largo = 0;
  for (let i = 0; i < n; i++) {
    const t = (g.cicloS * i) / n;
    const B = g.cuerpo(t);
    if (!B.length) continue;
    if (i === 0) largo = abarca(B.filter((_, k) => k % Math.max(1, Math.floor(B.length / 60)) === 0));
    middles.push(B[0]!);
    for (const b of B) {
      const que = g.choca(b);
      if (que && choques.length < 20) choques.push({ que, t });
      for (const c of g.guarda) cerca.set(c.id, Math.min(cerca.get(c.id)!, dist(b, c.c) - b.r - c.r));
    }
  }
  return { recorre: abarca(middles), largo, cercania: [...cerca].map(([id, d]) => ({ id, d })), choques };
}
