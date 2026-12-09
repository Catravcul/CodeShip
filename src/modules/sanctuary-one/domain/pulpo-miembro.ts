/**
 * The giant octopus as a member of the sanctuary (Berón 2026-11-29: «este pulpo será un miembro del santuario y tendrá
 * su ciclo de vida de pulpo pero tendrá inteligencia humana… el pulpo es un bebé al que se le enseñará como a un bebé
 * humano, a hablar, a dibujar, y se le dará un entrenamiento especial para sus capacidades; cuando el pulpo aprenda todo
 * pasará a tener su propia jornada, sus tareas van de hacer guardias, alimentar a los depredadores marinos, revisar y
 * reparar los edificios-árbol»). Pure: its age and stage of life, what it has learnt, and where its day takes it.
 *
 * Its life, real (Octopus vulgaris): ~2 months as a planktonic paralarva, mature at ~10–12 months, 12–18 months in all;
 * the female dies after brooding her eggs (Mangold 1983, in Boyle, Cephalopod Life Cycles I; Iglesias et al. 2007,
 * Aquaculture 266). Here a day of the sanctuary is a day of its life. Its size and shape: those of a real octopus of its age
 * (fauna/data/morfologia/pulpo.ts `proporciones`, T12): born with short arms, its arms grow fast and its mantle a little.
 */
import { aprender, edad, etapaEn, sabeTodo, siguienteLeccion, tramoMiembro, turnoEn, vivoEn, type EtapaVida, type MiembroAnimal, type Tramo } from "@modules/fauna/domain/miembro-animal";

/** Its number, birth and lessons: what every member animal has (fauna/domain/miembro-animal.ts). */
export type PulpoMiembro = MiembroAnimal;
export type EtapaPulpo = EtapaVida;
export { aprender, edad, sabeTodo, siguienteLeccion };

/** Its stages by age in days (Mangold 1983; Iglesias et al. 2007; the old age: Anderson et al. 2002, J. Molluscan Stud.). */
export const ETAPAS: readonly EtapaPulpo[] = [
  { desde: 0, label: "Bebé (como una paralarva: los primeros dos meses)" },
  { desde: 60, label: "Joven (asentado en el fondo)" },
  { desde: 300, label: "Adulto (maduro hacia el año)" },
  { desde: 450, label: "Mayor (la senescencia: come menos, la piel se aclara)" },
];
/** Days it lives (~18 months, the long end: a member, it does not breed and die). */
export const VIDA_DIAS = 540;

export const etapa = (p: PulpoMiembro, ahora: number): EtapaPulpo => etapaEn(ETAPAS, p, ahora);
export const vivo = (p: PulpoMiembro, ahora: number): boolean => vivoEn(p, ahora, VIDA_DIAS);

export type TareaPulpo = "dormir" | "aprender" | "guardia" | "alimentar" | "comer" | "revisar";
export type TramoPulpo = Tramo<TareaPulpo>;

/** While it learns, a baby's day: sleep, lessons and play, sleep (supuesto). */
export const DIA_BEBE: readonly TramoPulpo[] = [
  { desde: 0, que: "dormir", label: "Duerme en el globo, enroscado" },
  { desde: 8, que: "aprender", label: "Aprende y juega junto al globo" },
  { desde: 20, que: "dormir", label: "Duerme en el globo, enroscado" },
];
/** Once it knows all, its own jornada (Berón 2026-11-29; the hours: supuesto). */
export const JORNADA_PULPO: readonly TramoPulpo[] = [
  { desde: 0, que: "dormir", label: "Duerme en el globo, enroscado" },
  { desde: 6, que: "guardia", label: "Hace guardia: recorre el mar entre los casquetes" },
  { desde: 9, que: "alimentar", label: "Da de comer a los depredadores del mar (orcas y focas)" },
  { desde: 11, que: "comer", label: "Come y descansa" },
  { desde: 13, que: "revisar", label: "Revisa y repara los edificios-árbol" },
  { desde: 17, que: "guardia", label: "Hace guardia" },
  { desde: 20, que: "dormir", label: "Duerme en el globo, enroscado" },
];

/** What it does at an hour (its jornada once it knows all; a baby's day before). */
export const tramoPulpo = (p: PulpoMiembro, lecciones: readonly { readonly id: string }[], hour: number): TramoPulpo => tramoMiembro(p, lecciones, DIA_BEBE, JORNADA_PULPO, hour);

/** While it checks the tree-buildings, which one at this hour: the four hours shared out among them. */
export const arbolDeTurno = (hour: number, n: number, tramo = JORNADA_PULPO.find((t) => t.que === "revisar")!, hasta = 17): number => turnoEn(hour, tramo.desde, hasta, n);

/**
 * The globe, for its comings and goings (T27, D5: «el pulpo duerme en el globo y entra y sale de él»; T39, D25: «el
 * chiste de pedir el ancho era que el pulpo pudiera subir y bajar sin problema al globo… ahora el pulpo tiene partes
 * fuera del agua cuando baja al mar»): its axis on the plan, how far out its body reaches, and the point deep under
 * the nozzle where it turns (`abajo`, its height, m: `hondo`).
 */
export interface GloboPaso {
  readonly x: number;
  readonly z: number;
  readonly r: number;
  readonly abajo: number;
}
export interface Punto {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

/** In the globe: above the sea and within its body's reach of the axis (the trees' trunks stand farther out). */
export const enGlobo = (p: Punto, g: Pick<GloboPaso, "x" | "z" | "r">): boolean => p.y > 2 && Math.hypot(p.x - g.x, p.z - g.z) < g.r;

/**
 * Its body upright (mantle up), from swimming by jet to asleep and back, in mantle lengths of its age from its mouth:
 * bands of height (`desde`…`hasta`) and the farthest any part of it gets from its axis there (`r`). Measured on the
 * morphology library's figure (fauna/data/morfologia/pulpo.ts) in every step of `enroscarse` from «chorro» to
 * `dormidoEnAgua` (each 0,05), with ~0,03 to spare; adapters/three/s1-pulpo.test.ts checks it against the figure. By jet
 * its arms hang straight under it (a column 0,48 wide, 3 down); it rolls them up from the tips while they hang (wider
 * low down), then gathers the coils under it: asleep (T40) it is a ball 2,1 mantles high (−0,78 … 1,33) and 1,4 wide.
 */
export const ENVOLTURA: readonly { readonly desde: number; readonly hasta: number; readonly r: number }[] = [
  { desde: -3.02, hasta: -2.1, r: 0.51 },
  { desde: -2.1, hasta: -1.6, r: 0.54 },
  { desde: -1.6, hasta: -1.3, r: 0.64 },
  { desde: -1.3, hasta: -1.2, r: 0.65 },
  { desde: -1.2, hasta: -1.1, r: 0.67 },
  { desde: -1.1, hasta: -1.0, r: 0.71 },
  { desde: -1.0, hasta: -0.8, r: 0.76 },
  { desde: -0.8, hasta: -0.5, r: 0.82 },
  { desde: -0.5, hasta: -0.3, r: 0.85 },
  { desde: -0.3, hasta: -0.1, r: 0.8 },
  { desde: -0.1, hasta: 0.1, r: 0.68 },
  { desde: 0.1, hasta: 0.4, r: 0.35 },
  { desde: 0.4, hasta: 0.6, r: 0.4 },
  { desde: 0.6, hasta: 1.0, r: 0.46 },
  { desde: 1.0, hasta: 1.2, r: 0.44 },
  { desde: 1.2, hasta: 1.3, r: 0.4 },
  { desde: 1.3, hasta: 1.4, r: 0.29 },
];
/** Asleep (T40, `dormidoEnAgua`): its height from its mouth (lowest coil … mantle top) and its widest, in mantle lengths. */
export const DORMIDO_BOLA = { desde: -0.78, hasta: 1.33, r: 0.71 } as const;
/** By jet, along its axis: the mantle ahead of its mouth, the arms behind, and its girth (radius), in mantle lengths. */
export const ENVOLTURA_CHORRO = { delante: 1.4, detras: 3.02, r: 0.5 } as const;

/**
 * How deep under the surface `agua` it turns on its way in or out (m): there, whichever way it points, its mantle (and
 * its girth) stays under the water, and its arms are always behind and below (`inclinacion`).
 */
export const hondo = (ml: number, agua: number): number => agua - (ENVOLTURA_CHORRO.delante + ENVOLTURA_CHORRO.r + 0.1) * ml;

/**
 * Its pitch for a way (dx, dy, dz): 0 upright … π/2 level, mantle first. Going mostly up or down it stays upright (it
 * rises by jet mantle first and sinks arms first, gathered), so it never turns over in the globe's column; going along
 * it leans mantle first, but never head down: its arms, behind, never rise above its mouth. Only one already head down
 * (`actual` > π/2: the newborn diving out of the nozzle, mantle first, its short arms up the nozzle's column) goes on
 * straight down so, and turns over deep under it.
 */
export function inclinacion(dx: number, dy: number, dz: number, actual = 0): number {
  const d = Math.hypot(dx, dy, dz);
  if (d < 1e-9) return actual;
  if (Math.abs(dy) / d >= 0.6) return dy < 0 && actual > Math.PI / 2 ? Math.PI : 0;
  return Math.min(Math.PI / 2, Math.acos(dy / d));
}

/**
 * Its way from one point to another (the points to swim to, in order; the last is `hasta`): into or out of the globe
 * only up or down its axis, straight, from deep under the nozzle (`g.abajo`), so its arms hang in the column and it
 * turns where nothing of it reaches the surface; otherwise straight there.
 */
export function rutaGlobo(desde: Punto, hasta: Punto, g: GloboPaso): Punto[] {
  const a = enGlobo(desde, g);
  const b = enGlobo(hasta, g);
  if (a === b) return [hasta];
  // Already under the nozzle on its axis (at the bottom or on its way up): straight up.
  if (b && Math.hypot(desde.x - g.x, desde.z - g.z) < 3 && desde.y <= 2) return [hasta];
  return [{ x: g.x, y: g.abajo, z: g.z }, hasta];
}

/** Where to swim now along `ruta`: its next point, unless that is up in the globe and the globe is not free (D27: it waits deep under the nozzle while the anaconda takes her head out). */
export function meta(ruta: readonly Punto[], g: GloboPaso, libre: boolean): Punto | undefined {
  const p = ruta[0];
  if (!p || libre || !enGlobo(p, g)) return p;
  return { x: g.x, y: g.abajo, z: g.z };
}
