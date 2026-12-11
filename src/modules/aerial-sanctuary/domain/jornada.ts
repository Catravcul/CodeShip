import type { Shift, TaskBlock } from "./roster";

/**
 * T74 (Berón 2026-12-11: «debemos tener dos modales, una que muestra las misiones y otra que muestra la jornada
 * (tareas)»): Doménica's day in sanctuaries 2 and 3, the view «Jornada» of the missions guide. The same working day
 * as everyone's (roster.ts `dayPart`): training, three blocks of tasks (the posts that have someone on shift today, per
 * the rotation), lunch, the class of elementals over the sea (D7, 16–18) and free time. The story (her initiation, post
 * by post) is the view «Misiones». Pure.
 */
export type QueJornada = "entrenamiento" | "tareas" | "comida" | "clase" | "libre";
export interface BloqueJornada {
  readonly desde: number;
  readonly hasta: number;
  readonly que: QueJornada;
  /** The block of shifts, for a block of tasks. */
  readonly turno?: TaskBlock;
}
export const BLOQUES_JORNADA: readonly BloqueJornada[] = [
  { desde: 8, hasta: 9, que: "entrenamiento" },
  { desde: 9, hasta: 11, que: "tareas", turno: "manana" },
  { desde: 11, hasta: 12, que: "comida" },
  { desde: 12, hasta: 14, que: "tareas", turno: "mediodia" },
  { desde: 14, hasta: 15, que: "entrenamiento" },
  { desde: 15, hasta: 16, que: "tareas", turno: "manana" },
  { desde: 16, hasta: 18, que: "clase" },
  { desde: 18, hasta: 24, que: "libre" },
];

/** The posts with someone on shift in a block (ascending, no repeats). */
export function puestosDeTurno(gente: readonly { readonly shift: Shift }[], turno: TaskBlock): number[] {
  return [...new Set(gente.flatMap((p) => (p.shift[turno] ? [p.shift[turno]!] : [])))].sort((a, b) => a - b);
}

/** Where a block is at hour `h` (0–24): past, now or to come. */
export function estadoBloque(b: BloqueJornada, h: number): "done" | "now" | "next" {
  const x = ((h % 24) + 24) % 24;
  return x >= b.hasta ? "done" : x >= b.desde ? "now" : "next";
}
