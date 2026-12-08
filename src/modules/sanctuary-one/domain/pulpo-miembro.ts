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
 * The globe, for its comings and goings (T27, Berón 2026-12-08, D5: «el pulpo duerme en el globo y entra y sale de
 * él»): its axis on the plan, the top of its nozzle and how far out its body reaches, m.
 */
export interface GloboPaso {
  readonly x: number;
  readonly z: number;
  readonly neckTop: number;
  readonly r: number;
}
export interface Punto {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

/** In the globe: above the sea and within its body's reach of the axis (the trees' trunks stand farther out). */
export const enGlobo = (p: Punto, g: GloboPaso): boolean => p.y > 2 && Math.hypot(p.x - g.x, p.z - g.z) < g.r;

/**
 * Its way from one point to another: into or out of the globe it goes through the nozzle (the only way: an octopus
 * squeezes through any hole wider than its beak), down in the sea under it (at `bajo`, m) and up its axis, or the
 * reverse; otherwise straight there. The points to swim to, in order (the last is `hasta`).
 */
export function rutaGlobo(desde: Punto, hasta: Punto, g: GloboPaso, bajo: number): Punto[] {
  const a = enGlobo(desde, g);
  const b = enGlobo(hasta, g);
  const mar = { x: g.x, y: bajo, z: g.z };
  const boca = { x: g.x, y: g.neckTop, z: g.z };
  if (!a && b) return [mar, boca, hasta];
  if (a && !b) return [boca, mar, hasta];
  return [hasta];
}
