import type { Nivel, Precio } from "./ejercito";
import { HEROE } from "./heroes";

/**
 * THE OUTSIDER who may be hired to teach when nobody of a sanctuary can (Berón 2026-12-31 14:03: «si nadie en el santuario es
 * de nivel superior a los demás para formarles pueden contratar a un externo… solo la magnate y Leo empiezan en nivel
 * infinito y pueden formar a todos en el mundo hasta su nivel máximo»; docs/design/macrocosmos.md §7.3.4). Since 2027-01-01
 * the other characters are residents (domain/residentes.ts), and of those outside only Nevaeh is on the map: Leo teaches
 * without being seen. He has no figure in the game yet (docs/cold-sanctuary/personajes/leo.md).
 */
export const EXTERNO = { id: "leo", nombre: "Leo", nivel: Infinity } as const;

/** The numbers are ours. */
export const INSTRUCTOR = {
  /** Hiring the outsider for a training costs this share of its price besides; for the last level, this many times it (Nevaeh teaches it for nothing more). */
  externo: 0.5,
  ultimo: 2,
  /** Whoever of the side gives a training learns this share of what its pupil does, as from a duel: up to the seventh level. */
  aprende: 0.25,
} as const;

/** What hiring him for a training of that price costs, for a pupil of that level. */
export function precioExterno(p: Precio, alumno: Nivel): Precio {
  const k = alumno >= HEROE.niveles.length - 1 ? INSTRUCTOR.ultimo : INSTRUCTOR.externo;
  return { energia: Math.ceil((p.energia ?? 0) * k), alimentos: Math.ceil((p.alimentos ?? 0) * k) };
}
