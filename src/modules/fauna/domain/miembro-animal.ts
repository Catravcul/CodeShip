/**
 * A GIANT ANIMAL AS A MEMBER OF A SANCTUARY (Berón 2026-11-29 for the octopus, 2026-12-07 for the bee: «la abeja gigante
 * debe seguir la lógica del pulpo… que luego sea miembro del santuario, entrenado para realizar tareas adecuadas a su
 * tamaño»). What they share, pure: born out of its globe or cell on a day of the sanctuary, it has an age and the stages
 * of its own species' life (a day of the sanctuary is a day of its life), a size, a life span; it learns lessons in
 * order like a human baby (speech, drawing, its own training) and, once it knows all, has its own jornada of tasks.
 * Each species brings its stages, lessons and day (sanctuary-one/domain/pulpo-miembro.ts, aerial-sanctuary/domain/
 * abeja-miembro.ts).
 */
export interface MiembroAnimal {
  /** Its number (the first born is 1). */
  readonly n: number;
  /** When it was born: sanctuary day + hour / 24. */
  readonly nacido: number;
  /** The lessons it has learnt (ids, in order). */
  readonly lecciones: readonly string[];
}

/** A stage of its life, from an age in days. */
export interface EtapaVida {
  readonly desde: number;
  readonly label: string;
}

/** A stretch of its day, from an hour (0–24): what it does there. */
export interface Tramo<Q extends string> {
  readonly desde: number;
  readonly que: Q;
  readonly label: string;
}

type ConId = { readonly id: string };

export const edad = (m: MiembroAnimal, ahora: number): number => Math.max(0, ahora - m.nacido);

/** The last item whose `desde` is at or under `x` (the first if none). */
function ultimoDesde<T extends { readonly desde: number }>(xs: readonly T[], x: number): T {
  let e = xs[0]!;
  for (const q of xs) if (q.desde <= x) e = q;
  return e;
}

export const etapaEn = <E extends EtapaVida>(etapas: readonly E[], m: MiembroAnimal, ahora: number): E => ultimoDesde(etapas, edad(m, ahora));
/** Its size as a share of its size at birth: it grows by `crece` (a share) until `adultoDias`, then stays. */
export const tamanoEn = (m: MiembroAnimal, ahora: number, adultoDias: number, crece: number): number => 1 + Math.min(1, edad(m, ahora) / adultoDias) * crece;
export const vivoEn = (m: MiembroAnimal, ahora: number, vidaDias: number): boolean => edad(m, ahora) < vidaDias;

/** The next lesson to teach it, in order (undefined: it has learnt all). */
export function siguienteLeccion<T extends ConId>(m: MiembroAnimal, lecciones: readonly T[]): T | undefined {
  return lecciones.find((l) => !m.lecciones.includes(l.id));
}
/** A lesson learnt: only the next one counts. */
export function aprender<M extends MiembroAnimal, T extends ConId>(m: M, lecciones: readonly T[], id: string): M {
  return siguienteLeccion(m, lecciones)?.id === id ? { ...m, lecciones: [...m.lecciones, id] } : m;
}
export const sabeTodo = (m: MiembroAnimal, lecciones: readonly ConId[]): boolean => lecciones.every((l) => m.lecciones.includes(l.id));

/** What a day says at an hour (any hour: it wraps round 24). */
export const tramoEn = <Q extends string>(dia: readonly Tramo<Q>[], hour: number): Tramo<Q> => ultimoDesde(dia, ((hour % 24) + 24) % 24);

/** What it does at an hour: its own jornada once it knows all its lessons, a baby's day before. */
export function tramoMiembro<Q extends string>(m: MiembroAnimal, lecciones: readonly ConId[], bebe: readonly Tramo<Q>[], jornada: readonly Tramo<Q>[], hour: number): Tramo<Q> {
  return tramoEn(sabeTodo(m, lecciones) ? jornada : bebe, hour);
}

/** The hours from `desde` to `hasta` shared out in turns among `n` places: whose turn it is at `hour` (0 … n − 1). */
export function turnoEn(hour: number, desde: number, hasta: number, n: number): number {
  const k = (hour - desde) / (hasta - desde);
  return Math.max(0, Math.min(n - 1, Math.floor(k * n)));
}
