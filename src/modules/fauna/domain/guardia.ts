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
  /** D172: the line it swims or flies at time t (its middle, or its head), whose wake its apprentice follows; else its first ball. */
  readonly linea?: (t: number) => { readonly x: number; readonly y: number; readonly z: number };
  /**
   * K2: its own wake, if it has one (the kraken's, by its round: domain/kraken.ts aprendizDelKraken, the same in the
   * scene): the body of its young of `largo` × `ancho` m at time t of its cycle. Without it, `enEstela`.
   */
  readonly estela?: (largo: number, ancho: number) => (t: number) => readonly Bola[];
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

/**
 * K2 (Berón 2026-12-15 16:55: «los emblemas pueden seguir a los protectores desde que nacen… que los protectores les
 * hagan de madre apenas nacen, les reciban y sean su primer contacto»; before, D172/J3, only in its free time): EVERY
 * EMBLEM GOES WITH ITS PROTECTOR FROM ITS BIRTH. Its protector comes to its womb as it is born (`recibe`: it is the first
 * it meets) and then takes it along on its guard, in its wake, as it grows from its newborn size to its adult one; its
 * human form, where it has one, keeps its jornada. One pair per area (fauna/application/guardias.ts `PAREJAS`); the
 * common test asks it of every emblem of «Personajes», those to come too, whoever its protector.
 */
export interface Aprendiz {
  /** Its row's id in «Personajes» (the emblem in its animal form). */
  readonly emblema: string;
  /** Its protector's row id. */
  readonly protector: string;
  /** Its body's length (m): from its newborn size to its adult one. */
  readonly largo: number;
  /** Its body at time t of its protector's guard cycle (s): balls that cover it. */
  readonly cuerpo: (t: number) => readonly Bola[];
}

/**
 * How far from its protector it may be, skin to skin, at most (nuestro: «junto a él», under half its length of ~3,6 km,
 * D134; the Ichthyotitan, going round its small basin, bends its body, so its apprentice keeps ~1,3 km behind).
 */
export const JUNTO_MAXIMO = 1500;
/** How near it may come to its protector, skin to skin, at least (nuestro: it never touches it). */
export const MARGEN_APRENDIZ = 30;
/** K2: how near its protector must come to its womb's way out, skin to skin, to receive it at its birth (nuestro: «junto a él»). */
export const RECIBE_MAXIMO = JUNTO_MAXIMO;

type P = { x: number; y: number; z: number };
/**
 * K2: WHERE ITS PROTECTOR RECEIVES IT. The moment `t` of its guard's cycle when its body comes nearest to the womb's way
 * out `vientre` (sampled `n` times), and how near (skin to skin, m): there it waits for the newborn, its first contact.
 */
export function recibe(g: Guardia, vientre: P, n = 480): { readonly t: number; readonly d: number } {
  let best = { t: 0, d: Infinity };
  for (let i = 0; i < n; i++) {
    const t = (g.cicloS * i) / n;
    for (const b of g.cuerpo(t)) {
      const d = dist(b, vientre) - b.r;
      if (d < best.d) best = { t, d };
    }
  }
  return best;
}

/** The point at arc `a` (m, wrapping) of a closed sampled way with its cumulative lengths. */
function enArco(ps: readonly P[], acc: readonly number[], a: number): { p: P; dir: P } {
  const total = acc[acc.length - 1]!;
  const s = ((a % total) + total) % total;
  let lo = 0;
  let hi = acc.length - 1;
  while (hi - lo > 1) {
    const m = (lo + hi) >> 1;
    if (acc[m]! <= s) lo = m;
    else hi = m;
  }
  const A = ps[lo]!;
  const B = ps[hi]!;
  const l = acc[hi]! - acc[lo]!;
  const f = l > 0 ? (s - acc[lo]!) / l : 0;
  const d = Math.hypot(B.x - A.x, B.y - A.y, B.z - A.z) || 1;
  return { p: { x: A.x + (B.x - A.x) * f, y: A.y + (B.y - A.y) * f, z: A.z + (B.z - A.z) * f }, dir: { x: (B.x - A.x) / d, y: (B.y - A.y) / d, z: (B.z - A.z) / d } };
}

/**
 * IN ITS WAKE: an apprentice of `largo` × `ancho` m that follows its protector's line (`g.linea`, else its first ball) a
 * fixed distance behind along it (measured along the way, so it keeps its place whatever the protector's speed): behind
 * the hindmost of its body (along the line) by `MARGEN_APRENDIZ` and its own half length, and at least so far that all
 * of it keeps `MARGEN_APRENDIZ` from the protector's balls over a whole cycle (sampled). If something stands in the way
 * of its width there (it is wider than the protector), it goes a little to one side, level, the least that clears it.
 * Its body: `bolas` balls along its length, as wide as it. The line is sampled from a cycle before (it need not close).
 * K2: `atras` m farther back still (several young in a row, as the 1's pigs: each behind the one before).
 */
export function enEstela(g: Guardia, largo: number, ancho: number, n = 720, bolas = 3, atras = 0): { readonly detras: number; readonly lado: number; readonly cuerpo: (t: number) => Bola[] } {
  const lin = g.linea ?? ((t: number) => g.cuerpo(t)[0]!);
  const T = g.cicloS;
  // From −T to T: `n` samples a cycle.
  const ps: P[] = [];
  for (let i = -n; i <= n; i++) {
    const q = lin((T * i) / n);
    ps.push({ x: q.x, y: q.y, z: q.z });
  }
  const acc = [0];
  for (let i = 1; i < ps.length; i++) acc.push(acc[i - 1]! + dist(ps[i]!, ps[i - 1]!));
  const arcoEn = (t: number): number => {
    const u = (((((t / T) % 1) + 1) % 1) + 1) * n;
    const i = Math.min(2 * n - 1, Math.floor(u));
    return acc[i]! + (acc[i + 1]! - acc[i]!) * (u - i);
  };
  const r = ancho / 2;
  const cuerpoCon = (D: number, lado: number) => (t: number): Bola[] => {
    const a = arcoEn(t) - D;
    const out: Bola[] = [];
    for (let k = 0; k < bolas; k++) {
      // From its head (towards the protector) back.
      const off = bolas > 1 ? (largo / 2 - r) * (1 - (2 * k) / (bolas - 1)) : 0;
      const { p, dir } = enArco(ps, acc, a + off);
      // Its side: level, square to where it goes.
      const h = Math.hypot(dir.x, dir.z) || 1;
      out.push({ x: p.x - (dir.z / h) * lado, y: p.y, z: p.z + (dir.x / h) * lado, r });
    }
    return out;
  };
  const m = 120;
  let D = largo / 2;
  for (let i = 0; i < m; i++) {
    const t = (T * i) / m;
    const P0 = g.cuerpo(t);
    // Behind the hindmost of its body along the line (of what lies in its way behind: K2, a protector curled round, as
    // the anaconda on her ring, has its head «behind» its tail far to one side, which is not in its way).
    const { p, dir } = enArco(ps, acc, arcoEn(t));
    const cola = Math.max(
      0,
      ...P0.map((q) => {
        const v = { x: q.x - p.x, y: q.y - p.y, z: q.z - p.z };
        const a = v.x * dir.x + v.y * dir.y + v.z * dir.z;
        const lado = Math.hypot(v.x - a * dir.x, v.y - a * dir.y, v.z - a * dir.z);
        return lado <= q.r + r + MARGEN_APRENDIZ ? -a + q.r : 0;
      }),
    );
    D = Math.max(D, cola + MARGEN_APRENDIZ + largo / 2);
    const libre = (d: number) => cuerpoCon(d, 0)(t).every((b) => P0.every((q) => dist(b, q) - b.r - q.r >= MARGEN_APRENDIZ));
    while (!libre(D) && D < acc[acc.length - 1]! / 4) D += 10;
  }
  // To one side if it must (the least that keeps it clear of everything all the cycle).
  const limpio = (lado: number): boolean => {
    const c = cuerpoCon(D, lado);
    for (let i = 0; i < 240; i++) {
      const t = (T * i) / 240;
      const P0 = g.cuerpo(t);
      for (const b of c(t)) if (g.choca(b) || P0.some((q) => dist(b, q) - b.r - q.r < MARGEN_APRENDIZ)) return false;
    }
    return true;
  };
  // (`atras`: those before it in a row, K2: it goes that much farther back, and is checked clear there, below.)
  D += atras;
  let lado = 0;
  // If no side clears it, further back again (up to a quarter of the way), and the sides there.
  busca: for (let atrasMas = 0; atrasMas <= 10; atrasMas++) {
    if (limpio(0)) break;
    for (let k = 1; k <= 20; k++) {
      if (limpio(k * 25)) { lado = k * 25; break busca; }
      if (limpio(-k * 25)) { lado = -k * 25; break busca; }
    }
    if (D + 50 > acc[acc.length - 1]! / 4) break;
    D += 50;
  }
  // Revisión O11: a line that does not repeat each cycle (a round whose lap is not its cycle, as the dragon's) is walked
  // back from `t` itself, so after the first cycle it still goes behind its protector (before, it went back to the
  // first cycle's line, kilometres from it). One that repeats keeps the sampled cycle (cheaper: the anaconda's ring).
  const repite = [0, T / 3, (2 * T) / 3].every((t) => dist(lin(t), lin(t + T)) < 1);
  return { detras: D, lado, cuerpo: repite ? cuerpoCon(D, lado) : estelaViva(lin, T / n, 2 * n, largo, r, bolas, D, lado) };
}

/**
 * The apprentice's body at any `t`, the protector's line walked back from `t` in steps of `dt` s (at most `pasos`):
 * its balls `D` m behind along it (the first, towards the protector, half its length nearer), `lado` m to one side.
 */
function estelaViva(lin: (t: number) => P, dt: number, pasos: number, largo: number, r: number, bolas: number, D: number, lado: number): (t: number) => Bola[] {
  return (t) => {
    const lejos = D + largo / 2;
    const loc: P[] = [lin(t)];
    const acc = [0];
    for (let i = 1; i <= pasos && acc[i - 1]! < lejos; i++) {
      const q = lin(t - dt * i);
      acc.push(acc[i - 1]! + dist(q, loc[i - 1]!));
      loc.push(q);
    }
    const out: Bola[] = [];
    for (let k = 0; k < bolas; k++) {
      const off = bolas > 1 ? (largo / 2 - r) * (1 - (2 * k) / (bolas - 1)) : 0;
      const s = Math.min(Math.max(0, D - off), acc[acc.length - 1]!);
      let j = 0;
      while (j < acc.length - 2 && acc[j + 1]! < s) j++;
      const A = loc[j]!;
      const B = loc[Math.min(j + 1, loc.length - 1)]!;
      const l = acc[Math.min(j + 1, acc.length - 1)]! - acc[j]!;
      const f = l > 0 ? (s - acc[j]!) / l : 0;
      const p = { x: A.x + (B.x - A.x) * f, y: A.y + (B.y - A.y) * f, z: A.z + (B.z - A.z) * f };
      // Where it goes: from the older point to the newer.
      const dx = A.x - B.x;
      const dz = A.z - B.z;
      const h = Math.hypot(dx, dz) || 1;
      out.push({ x: p.x - (dz / h) * lado, y: p.y, z: p.z + (dx / h) * lado, r });
    }
    return out;
  };
}

export interface RevisionAprendiz {
  /** How far it goes in a cycle (the widest span of where its first ball is, m). */
  readonly recorre: number;
  /** The nearest and the farthest it is from its protector over the cycle (skin to skin, m). */
  readonly cerca: number;
  readonly lejos: number;
  /** What it went through (the protector's things, or the protector itself) and when. */
  readonly choques: readonly { readonly que: string; readonly t: number }[];
}
/** Its round with its protector over one guard cycle, sampled `n` times (from second `desde`: a later cycle). */
export function revisaAprendiz(g: Guardia, a: Aprendiz, n = 240, desde = 0): RevisionAprendiz {
  const middles: P[] = [];
  const choques: { que: string; t: number }[] = [];
  let cerca = Infinity;
  let lejos = 0;
  for (let i = 0; i < n; i++) {
    const t = desde + (g.cicloS * i) / n;
    const A = a.cuerpo(t);
    const B = g.cuerpo(t);
    if (!A.length || !B.length) continue;
    middles.push(A[0]!);
    let d = Infinity;
    for (const b of A) {
      const que = g.choca(b);
      if (que && choques.length < 20) choques.push({ que, t });
      for (const q of B) d = Math.min(d, dist(b, q) - b.r - q.r);
    }
    if (d < MARGEN_APRENDIZ - 1e-6 && choques.length < 20) choques.push({ que: `su protector (${g.protector})`, t });
    cerca = Math.min(cerca, d);
    lejos = Math.max(lejos, d);
  }
  return { recorre: abarca(middles), cerca, lejos, choques };
}
