/**
 * The giant octopus as a member of the sanctuary (Berón 2026-11-29: «este pulpo será un miembro del santuario y tendrá
 * su ciclo de vida de pulpo pero tendrá inteligencia humana… el pulpo es un bebé al que se le enseñará como a un bebé
 * humano, a hablar, a dibujar, y se le dará un entrenamiento especial para sus capacidades; cuando el pulpo aprenda todo
 * pasará a tener su propia jornada, sus tareas van de hacer guardias, alimentar a los depredadores marinos, revisar y
 * reparar los edificios-árbol»). Pure: its age and stage of life, what it has learnt, and where its day takes it.
 *
 * Its life, real (Octopus vulgaris): ~2 months as a planktonic paralarva, mature at ~10–12 months, 12–18 months in all;
 * the female dies after brooding her eggs (Mangold 1983, in Boyle, Cephalopod Life Cycles I; Iglesias et al. 2007,
 * Aquaculture 266). Here a day of the sanctuary is a day of its life. Its size: born at its full span (domain/pulpo.ts),
 * it grows a third more by adulthood (ficción; in reality it grows ~500× from the hatchling).
 */
export interface PulpoMiembro {
  /** Its number (the first born is 1). */
  readonly n: number;
  /** When it was born: sanctuary day + hour / 24. */
  readonly nacido: number;
  /** The lessons it has learnt (data/pulpo-lecciones.ts ids). */
  readonly lecciones: readonly string[];
}

export interface EtapaPulpo {
  readonly desde: number;
  readonly label: string;
}

/** Its stages by age in days (Mangold 1983; Iglesias et al. 2007; the old age: Anderson et al. 2002, J. Molluscan Stud.). */
export const ETAPAS: readonly EtapaPulpo[] = [
  { desde: 0, label: "Bebé (como una paralarva: los primeros dos meses)" },
  { desde: 60, label: "Joven (asentado en el fondo)" },
  { desde: 300, label: "Adulto (maduro hacia el año)" },
  { desde: 450, label: "Mayor (la senescencia: come menos, la piel se aclara)" },
];
/** Days it lives (~18 months, the long end: a member, it does not breed and die). */
export const VIDA_DIAS = 540;

export const edad = (p: PulpoMiembro, ahora: number): number => Math.max(0, ahora - p.nacido);
export function etapa(p: PulpoMiembro, ahora: number): EtapaPulpo {
  const d = edad(p, ahora);
  let e = ETAPAS[0]!;
  for (const q of ETAPAS) if (q.desde <= d) e = q;
  return e;
}
/** Its size, as a share of its span at birth: 1 newborn … 4/3 adult. */
export const tamano = (p: PulpoMiembro, ahora: number): number => 1 + Math.min(1, edad(p, ahora) / ETAPAS[2]!.desde) / 3;
export const vivo = (p: PulpoMiembro, ahora: number): boolean => edad(p, ahora) < VIDA_DIAS;

/** The next lesson to teach it, in order (undefined: it has learnt all). */
export function siguienteLeccion<T extends { readonly id: string }>(p: PulpoMiembro, lecciones: readonly T[]): T | undefined {
  return lecciones.find((l) => !p.lecciones.includes(l.id));
}
/** A lesson learnt: only the next one counts. */
export function aprender<T extends { readonly id: string }>(p: PulpoMiembro, lecciones: readonly T[], id: string): PulpoMiembro {
  return siguienteLeccion(p, lecciones)?.id === id ? { ...p, lecciones: [...p.lecciones, id] } : p;
}
export const sabeTodo = (p: PulpoMiembro, lecciones: readonly { readonly id: string }[]): boolean => lecciones.every((l) => p.lecciones.includes(l.id));

export type TareaPulpo = "dormir" | "aprender" | "guardia" | "alimentar" | "comer" | "revisar";
export interface TramoPulpo {
  readonly desde: number;
  readonly que: TareaPulpo;
  readonly label: string;
}

/** While it learns, a baby's day: sleep, lessons and play, sleep (supuesto). */
export const DIA_BEBE: readonly TramoPulpo[] = [
  { desde: 0, que: "dormir", label: "Duerme en su guarida, bajo el globo" },
  { desde: 8, que: "aprender", label: "Aprende y juega junto al globo" },
  { desde: 20, que: "dormir", label: "Duerme en su guarida, bajo el globo" },
];
/** Once it knows all, its own jornada (Berón 2026-11-29; the hours: supuesto). */
export const JORNADA_PULPO: readonly TramoPulpo[] = [
  { desde: 0, que: "dormir", label: "Duerme en su guarida, bajo el globo" },
  { desde: 6, que: "guardia", label: "Hace guardia: recorre el mar entre los casquetes" },
  { desde: 9, que: "alimentar", label: "Da de comer a los depredadores del mar (orcas y focas)" },
  { desde: 11, que: "comer", label: "Come y descansa" },
  { desde: 13, que: "revisar", label: "Revisa y repara los edificios-árbol" },
  { desde: 17, que: "guardia", label: "Hace guardia" },
  { desde: 20, que: "dormir", label: "Duerme en su guarida" },
];

/** What it does at an hour (its jornada once it knows all; a baby's day before). */
export function tramoPulpo(p: PulpoMiembro, lecciones: readonly { readonly id: string }[], hour: number): TramoPulpo {
  const day = sabeTodo(p, lecciones) ? JORNADA_PULPO : DIA_BEBE;
  const h = ((hour % 24) + 24) % 24;
  let t = day[0]!;
  for (const q of day) if (q.desde <= h) t = q;
  return t;
}

/** While it checks the tree-buildings, which one at this hour: the four hours shared out among them. */
export function arbolDeTurno(hour: number, n: number, tramo = JORNADA_PULPO.find((t) => t.que === "revisar")!, hasta = 17): number {
  const k = (hour - tramo.desde) / (hasta - tramo.desde);
  return Math.max(0, Math.min(n - 1, Math.floor(k * n)));
}
