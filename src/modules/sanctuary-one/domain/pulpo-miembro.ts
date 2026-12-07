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
import { aprender, edad, etapaEn, sabeTodo, siguienteLeccion, tamanoEn, tramoMiembro, turnoEn, vivoEn, type EtapaVida, type MiembroAnimal, type Tramo } from "@modules/fauna/domain/miembro-animal";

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
/** Its size, as a share of its span at birth: 1 newborn … 4/3 adult. */
export const tamano = (p: PulpoMiembro, ahora: number): number => tamanoEn(p, ahora, ETAPAS[2]!.desde, 1 / 3);
export const vivo = (p: PulpoMiembro, ahora: number): boolean => vivoEn(p, ahora, VIDA_DIAS);

export type TareaPulpo = "dormir" | "aprender" | "guardia" | "alimentar" | "comer" | "revisar";
export type TramoPulpo = Tramo<TareaPulpo>;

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
export const tramoPulpo = (p: PulpoMiembro, lecciones: readonly { readonly id: string }[], hour: number): TramoPulpo => tramoMiembro(p, lecciones, DIA_BEBE, JORNADA_PULPO, hour);

/** While it checks the tree-buildings, which one at this hour: the four hours shared out among them. */
export const arbolDeTurno = (hour: number, n: number, tramo = JORNADA_PULPO.find((t) => t.que === "revisar")!, hasta = 17): number => turnoEn(hour, tramo.desde, hasta, n);
