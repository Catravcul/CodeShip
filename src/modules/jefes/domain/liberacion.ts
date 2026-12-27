/**
 * CUÁNDO SE LIBERA UN JEFE FINAL. Es un **hechizo pasivo** (Berón 2026-12-27 12:11: «los wendigos deberían tener el
 * hechizo pasivo de convertirse en su forma liberada… ahora se cambiaría para que solo lo hagan cuando baje del límite
 * quitando la regla de si su enemigo era igual o más poderoso»): nobody casts it, it happens when its energy falls under
 * the limit. What it gives is still his first rule (2026-12-27): «la liberación le restaura la energía y le multiplica
 * sus poderes x2, todos los hechizos los puede hacer de forma humana». Pure and shared by every sanctuary's bosses. How
 * one form gives way to the other on the screen is forma.ts; here, only when, and what it gives.
 *
 * So no spell needs the freed form: flying with the grimorio, guarding someone or anything else is done as a man or a
 * woman. That the rule is for every final boss and not only the pole's is our reading; so is that, back in its human
 * form, it has to rest over the limit before it can free itself again (or it would never run out of energy).
 */
/** Under this share of its energy it frees itself. */
export const MEDIA_ENERGIA = 0.5;
/** Freed, its powers are worth this many times more. */
export const PODER_LIBERADO = 2;

/** What it faces now. */
export interface Lance {
  /** Whether it is fighting: freed, it stays so while the fight lasts. */
  readonly enCombate: boolean;
}

export interface EstadoJefe {
  /** 0 spent … 1 whole. */
  readonly energia: number;
  readonly liberado: boolean;
  /** Freed once and back as a man or a woman: not again until its energy is over the limit. */
  readonly gastada?: boolean;
}

export const DESCANSADO: EstadoJefe = { energia: 1, liberado: false };

/** Whether it frees itself now: its energy under the limit, and its freeing not spent. */
export function debeLiberarse(e: EstadoJefe): boolean {
  return !e.liberado && !e.gastada && e.energia < MEDIA_ENERGIA;
}

/**
 * Its state after looking at what it faces: freeing itself gives it all its energy back, once; freed, it stays so while
 * the fight lasts, and then it is a man or a woman again (forma.ts keeps the freed body a while longer, until the calm
 * lasts), who has to rest over the limit before the next time.
 */
export function pasoLiberacion(e: EstadoJefe, l: Lance): EstadoJefe {
  if (e.liberado) return l.enCombate ? e : { ...e, liberado: false, gastada: e.energia < MEDIA_ENERGIA };
  if (e.gastada && e.energia >= MEDIA_ENERGIA) return { ...e, gastada: false };
  return debeLiberarse(e) ? { energia: 1, liberado: true } : e;
}

/** What one of its powers is worth now. */
export const poder = (e: EstadoJefe, base: number): number => base * (e.liberado ? PODER_LIBERADO : 1);

/** Its state after spending some of its energy, or getting some back. */
export const gastar = (e: EstadoJefe, cuanto: number): EstadoJefe => ({ ...e, energia: Math.max(0, e.energia - cuanto) });
export const recobrar = (e: EstadoJefe, cuanto: number): EstadoJefe => ({ ...e, energia: Math.min(1, e.energia + cuanto) });
