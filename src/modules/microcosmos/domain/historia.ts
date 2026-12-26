/**
 * A microcosm's story, step by step (Cold Sanctuary's MicroStory, docs/microcosmos-musk-historia.md, with CodeShip's
 * pattern: each mission is solved by a challenge). A step is done by going to its place, and if it has a challenge, by
 * solving it there; a failed challenge leaves the step open to try again. Pure: the scene only reports what happened.
 */

export interface PasoHistoria {
  readonly id: string;
  /** What to do, in one line (shown as the current mission). */
  readonly text: string;
  /** The place (layout id) where it happens. */
  readonly at: string;
  /** The challenge solved there (a procedure id), if the step has one. */
  readonly reto?: string;
  /** Who is there for it (a person id of the roster), if anyone. */
  readonly with?: string;
  /** Its picture in the missions window and on the step's card (the story told in pictures, Berón 2026-11-24). */
  readonly icon?: string;
}

export interface EstadoHistoria {
  /** The step now (steps.length when the story is over); with free missions, the first not done. */
  readonly step: number;
  /** She is at the current step's place. */
  readonly there: boolean;
  /**
   * «Misiones libres» (Berón 2026-12-17: «no existe orden y se puede probar/resolver cualquiera»): the steps done in any
   * order, and the one whose place she is at (its challenge open to her).
   */
  readonly hechos?: readonly number[];
  readonly aqui?: number;
}

export const START: EstadoHistoria = { step: 0, there: false };

export type Suceso = { readonly kind: "llega"; readonly at: string } | { readonly kind: "sale"; readonly at: string } | { readonly kind: "reto"; readonly id: string; readonly ok: boolean };

/** The steps not done, any of which can be done with free missions. */
export const abiertos = (steps: readonly PasoHistoria[], s: EstadoHistoria): number[] => steps.map((_, i) => i).filter((i) => (s.hechos ? !s.hechos.includes(i) : i >= s.step));

/** With free missions: done `i`; `step` is the first not done. */
function hecho(steps: readonly PasoHistoria[], s: EstadoHistoria, i: number): EstadoHistoria {
  const hechos = [...new Set([...(s.hechos ?? steps.map((_, k) => k).filter((k) => k < s.step)), i])].sort((a, b) => a - b);
  let step = 0;
  while (hechos.includes(step)) step++;
  return { step, there: false, hechos };
}

/** The state after something happened; `libre`: any step not done, by its place (free missions). */
export function avanzar(steps: readonly PasoHistoria[], s: EstadoHistoria, e: Suceso, libre = false): EstadoHistoria {
  if (libre) {
    const open = abiertos(steps, s);
    if (e.kind === "llega") {
      const i = open.find((k) => steps[k]!.at === e.at);
      if (i === undefined) return s;
      return steps[i]!.reto ? { ...s, there: true, aqui: i } : hecho(steps, s, i);
    }
    if (e.kind === "sale") return s.aqui !== undefined && steps[s.aqui]?.at === e.at ? { ...s, there: false, aqui: undefined } : s;
    const i = s.aqui;
    if (i === undefined || !s.there || !e.ok || steps[i]?.reto !== e.id) return s;
    return hecho(steps, s, i);
  }
  const cur = steps[s.step];
  if (!cur) return s;
  if (e.kind === "llega") {
    if (e.at !== cur.at) return s;
    // A step with no challenge is done by being there.
    return cur.reto ? { ...s, there: true } : { step: s.step + 1, there: false };
  }
  if (e.kind === "sale") return e.at === cur.at ? { ...s, there: false } : s;
  if (!cur.reto || e.id !== cur.reto || !s.there || !e.ok) return s;
  return { step: s.step + 1, there: false };
}

/** The story is over. */
export const acabada = (steps: readonly PasoHistoria[], s: EstadoHistoria) => s.step >= steps.length && abiertos(steps, s).length === 0;

/** «Paso 3 de 8: …» for the mission line. */
export function linea(steps: readonly PasoHistoria[], s: EstadoHistoria): string {
  const cur = steps[s.step];
  return cur ? `Paso ${s.step + 1} de ${steps.length}: ${cur.text}` : "Historia completa: el día en la Academia ha terminado";
}
