/**
 * CUÁNDO SE LIBERA UN JEFE FINAL (Berón 2026-12-27: «Solo se liberan cuando el enemigo es de su nivel o cuando su energía
 * está por debajo de la mitad y entra o está en combate, la liberación le restaura la energía y le multiplica sus poderes
 * x2, todos los hechizos los puede hacer de forma humana»). Pure and shared by every sanctuary's bosses. How one form
 * gives way to the other on the screen is forma.ts; here, only when, and what it gives.
 *
 * So no spell needs the freed form: flying with the grimorio, guarding someone or anything else is done as a man or a
 * woman. That the rule is for every final boss and not only the pole's is our reading.
 */
export const NIVEL_JEFE = 5;
/** Under this share of its energy, entering a fight frees it. */
export const MEDIA_ENERGIA = 0.5;
/** Freed, its powers are worth this many times more. */
export const PODER_LIBERADO = 2;

/** What it faces now. */
export interface Lance {
  /** Whether it is fighting (it «entra o está en combate»). */
  readonly enCombate: boolean;
  /** The level of its enemy, if it has one before it. */
  readonly nivelEnemigo?: number;
}

export interface EstadoJefe {
  /** 0 spent … 1 whole. */
  readonly energia: number;
  readonly liberado: boolean;
}

export const DESCANSADO: EstadoJefe = { energia: 1, liberado: false };

/** Whether what it faces frees it: an enemy of its level (or above), or a fight with less than half its energy left. */
export function debeLiberarse(e: EstadoJefe, l: Lance, nivel = NIVEL_JEFE): boolean {
  const suIgual = l.nivelEnemigo !== undefined && l.nivelEnemigo >= nivel;
  return suIgual || (l.enCombate && e.energia < MEDIA_ENERGIA);
}

/**
 * Its state after looking at what it faces: freeing itself gives it all its energy back, once; freed, it stays so while
 * the fight lasts or its equal is before it, and then it is a man or a woman again (forma.ts keeps the freed body a
 * while longer, until the calm lasts).
 */
export function pasoLiberacion(e: EstadoJefe, l: Lance, nivel = NIVEL_JEFE): EstadoJefe {
  if (!e.liberado) return debeLiberarse(e, l, nivel) ? { energia: 1, liberado: true } : e;
  const sigue = l.enCombate || (l.nivelEnemigo !== undefined && l.nivelEnemigo >= nivel);
  return sigue ? e : { ...e, liberado: false };
}

/** What one of its powers is worth now. */
export const poder = (e: EstadoJefe, base: number): number => base * (e.liberado ? PODER_LIBERADO : 1);

/** Its state after spending some of its energy. */
export const gastar = (e: EstadoJefe, cuanto: number): EstadoJefe => ({ ...e, energia: Math.max(0, e.energia - cuanto) });
