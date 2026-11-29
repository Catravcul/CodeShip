/**
 * Doménica's initiation in sanctuary 1 (Berón 2026-11-29: «en cold-sanctuary existe una iniciación donde los nuevos son
 * diagnosticados y capacitados… ahora mismo solo son animaciones, pero debería pasar al modelo del microcosmos de
 * Platón… por medio de retos se realizarían las animaciones… parte de la iniciación son viajes al microcosmos»). Pure:
 * which step she is on and whether she is initiated. The steps are in data/iniciacion.ts.
 */
export interface PasoIniciacion {
  readonly id: string;
}

/** The step she is on: the first not done in order (undefined: initiated). */
export function pasoActual<T extends PasoIniciacion>(pasos: readonly T[], hechos: ReadonlySet<string>): T | undefined {
  return pasos.find((p) => !hechos.has(p.id));
}

/** A step done: only the current one counts (they go in order). */
export function hacer<T extends PasoIniciacion>(pasos: readonly T[], hechos: ReadonlySet<string>, id: string): ReadonlySet<string> {
  return pasoActual(pasos, hechos)?.id === id ? new Set([...hechos, id]) : hechos;
}

export const iniciada = (pasos: readonly PasoIniciacion[], hechos: ReadonlySet<string>): boolean => !pasoActual(pasos, hechos);

/** «Iniciación 3 de 8» for the HUD. */
export function lineaIniciacion(pasos: readonly PasoIniciacion[], hechos: ReadonlySet<string>): string {
  const cur = pasoActual(pasos, hechos);
  return cur ? `Iniciación ${pasos.indexOf(cur) + 1} de ${pasos.length}` : "Iniciada";
}
