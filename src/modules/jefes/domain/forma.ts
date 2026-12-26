/**
 * LAS DOS FORMAS DE UN JEFE FINAL (Berón 2026-12-26: «la forma humana es como se vería en el santuario en tiempos de paz,
 * la forma liberada es más poderosa y solo la usa cuando es necesario»). Pure and shared by every sanctuary's bosses: who
 * decides that it is needed is the scene; here, how one form gives way to the other and when peace comes back.
 */
export type FormaJefe = "humana" | "liberada";

export interface EstadoForma {
  /** 0 the human form, 1 the freed one; between, the change is under way. */
  readonly mezcla: number;
  /** Seconds since it was last needed. */
  readonly calma: number;
}

/** How long the change takes, and how long the calm must last before the human form comes back, s. */
export const CAMBIO_S = 2.4;
export const CALMA_S = 8;

export const EN_PAZ: EstadoForma = { mezcla: 0, calma: CALMA_S };

/**
 * One step of dt seconds; `necesaria`: whether the freed form is needed now. `calmaS`: how long the calm must last before
 * the human form comes back (0: at once, for one who frees it for a flight and not against a threat).
 */
export function pasoForma(e: EstadoForma, dt: number, necesaria: boolean, calmaS = CALMA_S): EstadoForma {
  const calma = necesaria ? 0 : Math.min(CALMA_S, e.calma + dt);
  const libre = necesaria || calma < calmaS;
  const paso = dt / CAMBIO_S;
  return { mezcla: libre ? Math.min(1, e.mezcla + paso) : Math.max(0, e.mezcla - paso), calma };
}

export const formaDe = (e: EstadoForma): FormaJefe => (e.mezcla >= 0.5 ? "liberada" : "humana");

/** The change eased, for what is drawn: slow at both ends. */
export const suave = (k: number): number => k * k * (3 - 2 * k);

/** Its height (m) in the middle of the change. */
export const altoEn = (e: EstadoForma, alto: Readonly<Record<FormaJefe, number>>): number => alto.humana + (alto.liberada - alto.humana) * suave(e.mezcla);
