import type { Grande, Nivel } from "./ejercito";
import { ROL } from "./roles";


/**
 * NEVAEH'S SIDE, NOBODY'S (Berón 2026-12-31: «un jugador neutral que sería nevaeh y en su grupo tiene a los demás personajes
 * del mundo abierto que no se están jugando, ella crea sus unidades quimera, abominaciones y titanes, y cuando nacen van a
 * sus puestos del mapa, de modo que el mismo mapa debe ir cambiando»; docs/design/macrocosmos.md §7.17). As if there were a
 * sanctuary that is not on the map: whoever is born there comes in by the edge of the field. The numbers are ours.
 */
export const NACEN = {
  /** Each land's chimeras, one after another, the easiest group's first: the first one, and between two (s of the match). */
  quimera: { primeraS: 120, cadaS: 50 },
  /** Its abomination, with the chimeras that serve it. */
  abominacion: { primeraS: 300, cadaS: 0 },
  /** Each land's, so long after the one before it; and those born together, one behind another (s). */
  porTierraS: 2,
  trasS: 3,
  /** How fast they walk to their post (m/s), and how far along their way from it they come in at least, at most (m). */
  andaMs: 6,
  desdeM: [70, 190],
} as const;

/**
 * THE TITANS (Berón 2026-12-31: «el titán es nivel 10 y cuando aparece es un retador de los santuarios existentes, se genera un
 * titán por santuario y cada titán debe ir a retar a su santuario asignado, igualmente gastan energía y pueden ser derrotados y
 * luego reaparecen al descansar»). What they look like, and their names: data/titanes.ts. They strike everything, the cores too
 * (Berón 2027-01-01: «los titanes atacan a todo de modo que pueden hacer perder al jugador»).
 */
export const TITAN = {
  nivel: 10,
  /** Level 8 has 60 000, and each level from the sixth on about twice the one before; ours holds back to twice that. */
  energia: 120_000,
  /** The first assault (s of the match), and how long it rests far away before the next, if it was here as long as it can: all come back together. */
  primeroS: 600,
  descansaS: 240,
  /** Alone, just by being here, it is spent in so long (s): no assault lasts for ever. */
  duraS: 170,
  /** Beaten, and not only spent, once they have taken from it this share of its energy. */
  merito: 1 / 3,
  /** It comes down from the sky this far from the main building, towards the middle of the field (m), in so long (s), and walks. */
  lejosM: 150,
  bajaS: 4,
  andaMs: 6,
  /** Its blow: every so often (s), on whoever it reaches (m, from its middle) and, a share of it, on everyone and every building round where it falls (the impact spell it is born with, data/natales.ts). */
  golpeS: 3,
  alcanceM: 11,
  fuerza: 600,
  salpica: 0.6,
  /** What its protection spends each second on whoever is round it (data/natales.ts): as much of its own blow as anyone's is of theirs. */
  desgasteS: 72,
  /** What a blow takes from a building. */
  contraEdificio: 85,
  /** The share of that felt by the other buildings round there: less than people, for it reaches half a base at once. */
  salpicaEdificio: 0.2,
  /** It takes on whoever of its sanctuary is this near before going on to the buildings (m). */
  vistaM: 22,
  /** How far its body reaches, for those who strike it up close (m) */
  cuerpoM: 5,
} as const;
/** Whom Nevaeh makes: who goes with a group of the map's animals, and the titans. */
export type Ser = Grande | "titan";
export type NivelNeutral = Nivel | 10 | 11 | 12;
/** How many times a titan's usual energy and blows one has that is born that many levels higher, on a harder map: a quarter more with each (ours). */
export const TITAN_CRECE = 1.25;
export const vecesTitan = (nivel: number): number => TITAN_CRECE ** Math.max(0, nivel - TITAN.nivel);

/** Those who come with the titans, in packs (domain/packs.ts). Who, and after how many of its assaults, Berón's; the numbers, ours. */
export const PACK = {
  desde: { animal: 1, quimera: 2, abominacion: 3 },
  /** They set out so long before their titan comes down (s), at this pace (m/s). */
  antesS: 30,
  andaMs: 6,
  /** Whom they see to go for (m), and what a building feels of their blows. */
  vistaM: 16,
  contraEdificio: 0.1,
  /** How often they mark the way they came, to go home by (m). */
  rastroM: 6,
} as const;

/**
 * FEEDING WHOEVER WAS BEATEN (Berón 2026-12-31: «los residentes de los santuarios van hacia ellas las retan y luego las
 * alimentan para que se recuperen en su propio hábitat»): the duel over, those who fought it go from one to another of the
 * ones lying down. Fed, it is up soon; else it takes `DUELO_FAUNA.descansaS` by itself.
 */
export const ALIMENTA = {
  /** Beside each one (s), how near (m), and how soon it is up after it (s). */
  s: 2.5,
  cercaM: 3,
  descansaS: 15,
  /** What its whole energy asks for, in food: one for each so much of it, and no more than so much. */
  porEnergia: 40,
  maximo: 60,
} as const;
export const comidaDe = (energia: number): number => Math.min(ALIMENTA.maximo, Math.ceil(energia / ALIMENTA.porEnergia));

/**
 * The roles of the neutral groups (Berón 2026-12-31: «entre los grupos de unidades neutras también hay rotación de roles»):
 * the people's, shared out and changed the same way, each working day while at peace. What each gives in a duel, ours, less than a person's.
 */
export const ROL_NEUTRAL = {
  jornadaS: ROL.jornadaS,
  guerrero: { fuerza: 0.1, aguanta: 0.1 },
  /** Its blow reaches this much further (m). */
  adepto: { alcanceM: 5 },
  /** Those of its group strike this much harder while it is up. */
  estratega: { fuerza: 0.08 },
  /** The most hurt of its group gets back this share of its energy a second. */
  medico: { parteS: 0.01 },
  explorador: { paso: 0.35 },
} as const;

export const NOMBRE_SER: Readonly<Record<Ser, string>> = { quimera: "Quimera", abominacion: "Abominación", titan: "Titán" };
