import type { Grande, Nivel } from "./ejercito";

/**
 * THE SPELLS OF THE MAP'S BEINGS (Berón 2026-12-30 15:34: «los seres del mapa que ya empiezan con nivel alto es porque son
 * los especiales y tendrían sus hechizos especiales, en los grupos de animales el de mayor nivel puede hacer subir a sus
 * compañeros de menor nivel… sería una habilidad pasiva que les sube exp a sus compañeros cada segundo, pues los entrena»;
 * docs/design/macrocosmos.md §7.8). The spells are those of the war (data/hechizos.ts), measured in their caster's blow.
 * As many as those of the sanctuaries as strong as them: a chimera, one, like an insignia; an abomination, three, like a
 * Wendigo. Which ones, and every number, ours.
 */
export const HECHIZOS_DE_FAUNA: Readonly<Record<string, Readonly<Record<Grande, readonly string[]>>>> = {
  sabana: { quimera: ["temblor-raices"], abominacion: ["cadenas-espinas", "savia", "corteza"] },
  "polo-dragon": { quimera: ["aullido"], abominacion: ["ventisca", "astas-hielo", "manto-escarcha"] },
  reino: { quimera: ["aletazo"], abominacion: ["mar-nubes", "polen", "corteza"] },
  karakorum: { quimera: ["aletazo"], abominacion: ["mar-nubes", "lluvia-huesos", "manto-plumas"] },
  fondo: { quimera: ["corriente"], abominacion: ["tinta", "peso-abismo", "manto-escarcha"] },
  "earth-medium": { quimera: ["cornada"], abominacion: ["temblor-raices", "polen", "corteza"] },
  selva: { quimera: ["zarpazo-jaguar"], abominacion: ["cadenas-espinas", "savia", "coraza-yacare"] },
  oasis: { quimera: ["aletazo"], abominacion: ["lirios-brasa", "polen", "arbol-agua"] },
};

/** The passive spell of whoever has the highest level of a group: at peace, it teaches those below it, up to its own level. */
export const ENTRENA = {
  nombre: "Entrena a los suyos",
  icono: "🎓",
  da: "Pasivo. En paz, los de su grupo con menos nivel ganan experiencia cada segundo, hasta llegar al suyo",
  /** Experience a second (the levels ask for the same as the people's: data/heroes.ts `HEROE.niveles`): the second in five minutes of peace, the third in twelve, the fifth in thirty-five. Slower since a level is worth as much as the people's (Berón 2027-01-01). */
  porS: 0.3,
  /** Beaten in a duel, it learns this share of what it gives whoever beat it. */
  pierde: 0.25,
} as const;

/** The last level of each kind of the map's beings (Berón 2026-12-31 14:03: «todos los individuos del mapa pueden subir de nivel y ganar xp a menos que estén ya en su nivel máximo»). Which, ours: two above the one a chimera and an abomination are born with, and the abomination's birth level for an animal. */
export const TOPE_FAUNA: Readonly<Record<Grande | "animal", Nivel>> = { animal: 5, quimera: 5, abominacion: 7 };

/** The same on a map where they are born so many levels higher; never over the people's last. */
export const topeFauna = (que: Grande | "animal", mas: number): Nivel => Math.min(8, TOPE_FAUNA[que] + mas) as Nivel;

/** Their spells spend this share of what the same one would in a person's hands of as strong a blow: it is a friendly duel, and they fall on the whole troop at once. */
export const FUERZA_HECHIZO_FAUNA = 0.5;
