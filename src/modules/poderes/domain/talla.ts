import { LARGO_PROTECTOR, TOLERANCIA_PROTECTOR } from "@modules/fauna/domain/protector";

/**
 * HOW BIG A GUARDIAN IS, AND HOW MUCH OF ITS ENERGY IS SEEN (Berón 2026-12-30: «si es colosal su energía no se muestra
 * porque tiene el cuerpo que la oculta en su interior, pero para casos en que […] deba adoptar una forma más pequeña la
 * energía comenzaría a volverse visible, todos los guardianes tienen el mismo tamaño, pero dependiendo de dónde se
 * encuentren pueden reducir su tamaño a conveniencia»). Pure.
 */
/** The colossal size of every guardian, from head to tail (m). */
export const COLOSAL = LARGO_PROTECTOR;
/** How many times smaller than colossal it is when all its energy is out (nuestro: about what the oasis's shrinks to fit its cavern). */
export const PLENA = 16;

/** Within the guardians' tolerance it is still colossal (the kraken is a little shorter). */
const DESDE = COLOSAL * (1 - TOLERANCIA_PROTECTOR);
/** How much of its energy its body no longer hides, `largo` m long: 0 colossal … 1 at `PLENA` times smaller or less. Each halving counts the same. */
export const energiaVisible = (largo: number): number => Math.min(1, Math.max(0, Math.log(DESDE / largo) / Math.log((PLENA * DESDE) / COLOSAL)));

const sube = (a: number, b: number, x: number): number => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
/** In what order it comes out: first its aura, then what it throws (bolts or rings), last the ghosts of its zone. */
export const capasDe = (energia: number): { readonly aura: number; readonly emite: number; readonly fantasmas: number } => ({
  aura: sube(0, 0.5, energia),
  emite: sube(0.25, 0.75, energia),
  fantasmas: sube(0.5, 1, energia),
});

/** Its length on the way from one size to another, after `dt` s: it takes `duraS` from colossal to `PLENA` times smaller. */
export function cambiaTalla(largo: number, hacia: number, dt: number, duraS = 3): number {
  const falta = Math.log(hacia / largo);
  const paso = (Math.log(PLENA) / duraS) * dt;
  return Math.abs(falta) <= paso ? hacia : largo * Math.exp(Math.sign(falta) * paso);
}
