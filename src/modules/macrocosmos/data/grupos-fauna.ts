import { abominacion } from "./abominaciones";
import { nivel, type Grande, type Nivel } from "./ejercito";
import { QUIMERA, quimera } from "./quimeras";
import type { FaunaHabitat } from "./santuarios-guerra";

/**
 * THE GROUPS OF ANIMALS AND HOW HARD THEY ARE (Berón 2026-12-30: «deben atacar también juntos, el marcado de dificultad se
 * coloca en base al grupo y no a cada individuo y solo se ve en el mapa»; docs/design/macrocosmos.md §7.8). Three kinds:
 * only animals, with a chimera, and one per land with an abomination. The numbers are ours.
 */

/** An abomination, of level 5: as much energy as a final boss. `ancho`: how wide it stands, for its reach and its room, in times how tall one of its level is (it goes upright). `quimeras`: those of its land that serve it, by its side (Berón 2026-12-30: «deberían tener sus subordinados quimera»; how many, ours). Who each one is: data/abominaciones.ts. */
export const ABOMINACION = { nivel: 5, energia: nivel(5).energia, ancho: 0.8, quimeras: 2 } as const;
export const idAbominacion = (escenario: string): string => `abominacion-${escenario}`;

/** From this much energy between all its grown animals, a group is a level harder than the easiest of its kind: those alone, and those with a chimera. */
export const GRUPO_FUERTE = { solos: 1000, quimera: 1400 } as const;

/** The energy of a group's grown animals together when they come to the field, all at the level they are born with (the first, on an easy map), without who goes with them. */
export const energiaManada = (f: FaunaHabitat, nace: Nivel = 1): number => (f.n - (f.crias ?? 0)) * nivel(nace).energia;

/** How hard a group is, 1 to `NIVELES_FAUNA`: only animals, 1 or 2; with a chimera, 3 or 4; with an abomination, 5. `energia`: its grown animals' together, which grows as they are trained. */
export function nivelGrupo(f: Pick<FaunaHabitat, "con">, energia: number): number {
  if (f.con === "abominacion") return ABOMINACION.nivel;
  const [facil, fuerte] = f.con === "quimera" ? [QUIMERA.nivel, GRUPO_FUERTE.quimera] : [1, GRUPO_FUERTE.solos];
  return facil + (energia >= fuerte ? 1 : 0);
}

/** Whether a side has beaten a chimera, or an abomination, of whatever land (`vencidos`: the species it has beaten). */
export const haVencido = (vencidos: readonly string[], cual: Grande): boolean => vencidos.some((id) => (cual === "quimera" ? quimera(id) : abominacion(id)));
