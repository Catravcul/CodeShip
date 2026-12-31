/**
 * EL DUELO AMISTOSO CON LOS ANIMALES DEL SANTUARIO (Berón 2026-12-27: «para desbloquearlos sería necesario enfrentar a los
 * animales del santuario»; «también debe enfrentarse a los animales del santuario, todo eso le da experiencia»;
 * docs/design/macrocosmos.md §7.2). Nadie se hace daño: el animal gasta su energía jugando, se tumba a descansar y vuelve
 * con los suyos. Solo responde a quien lo reta, y las crías no juegan. Los números son nuestros, de equilibrio.
 */
export const DUELO_FAUNA = {
  /** Its energy: the least, and how much more the longest one has (m: the elephant, the longest of today's). */
  energia: { minima: 60, porTalla: 420, largoM: 6.5 },
  /** Its blow is this share of its energy, every so many seconds. */
  golpe: 0.05,
  golpeS: 1.5,
  /** How far it reaches: this and half its length on the field (m), how fast it goes at whoever challenges it (m/s) and how far from its place. */
  alcanceM: 3,
  correMs: 5,
  sueltaM: 22,
  /** Left alone this long, it forgets the duel; and it is whole again after so many seconds lying down, if nobody feeds it (data/neutrales.ts `ALIMENTA`). */
  olvidaS: 8,
  descansaS: 150,
} as const;

/** The energy of an adult of that length (a chimera's: `QUIMERA.energia`, data/quimeras.ts). */
export const energiaAnimal = (largoM: number): number =>
  Math.round(DUELO_FAUNA.energia.minima + DUELO_FAUNA.energia.porTalla * Math.min(1, largoM / DUELO_FAUNA.energia.largoM));
