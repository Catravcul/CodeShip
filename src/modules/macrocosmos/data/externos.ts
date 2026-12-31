import type { Precio } from "./ejercito";
import { HUMANOS_HEROE, NEVAEH } from "./heroes";

/**
 * THE OUTSIDERS: the people of the open world nobody plays (Berón 2026-12-31 14:03: «las formaciones son dadas por un
 * instructor de nivel superior, si nadie en el santuario es de nivel superior a los demás para formarles pueden contratar
 * a un externo, los externos serán los del mundo abierto… empezarían en dicho nivel, solo la magnate y Leo empiezan en
 * nivel infinito y pueden formar a todos en el mundo hasta su nivel máximo»; docs/design/macrocosmos.md §7.3.4). They are
 * neutral and keep on growing. Each one's level is the one the story mode gives them; where it only gives the sanctuary, ours.
 */
export interface PersonaExterna {
  readonly id: string;
  readonly nombre: string;
  /** The level it starts at: 1 to 8, or no limit. */
  readonly nivel: number;
  readonly fuente: string;
}

const PRIMEROS = "santuario 1, nivel 1 (docs/cold-sanctuary/sistemas/progresion-santuarios.md §5)";
/** Those the story mode gives another level. */
const ESCRITOS: Readonly<Record<string, readonly [number, string]>> = {
  linduarda: [4, "«hechicera de nivel 4» (docs/cold-sanctuary/sistemas/progresion-santuarios.md §5)"],
  irosene: [2, "«las únicas del Nivel 2 con hechizos de Nivel 4», por confirmar (docs/cold-sanctuary/personajes/irosene.md)"],
  lizmibet: [2, "«las únicas del Nivel 2 con hechizos de Nivel 4», por confirmar (docs/cold-sanctuary/personajes/lizmibet.md)"],
  domenica: [1, "propuesta nuestra: el modo historia no le da nivel"],
};
const INFINITO = "Berón 2026-12-31 14:03: «solo la magnate y Leo empiezan en nivel infinito»";

/** Everyone of the open world, whoever is played too. Leo has no figure in the game yet (docs/cold-sanctuary/personajes/leo.md). */
export const EXTERNOS: readonly PersonaExterna[] = [
  ...HUMANOS_HEROE.map(({ id, nombre }) => ({ id, nombre, nivel: ESCRITOS[id]?.[0] ?? 1, fuente: ESCRITOS[id]?.[1] ?? PRIMEROS })),
  { id: "leo", nombre: "Leo", nivel: Infinity, fuente: INFINITO },
  { id: NEVAEH.id, nombre: "Nevaeh", nivel: Infinity, fuente: INFINITO },
];
/** Those nobody plays in a match (`jugados`: its heroes' ids). */
export const externos = (jugados: readonly string[]): readonly PersonaExterna[] => EXTERNOS.filter((e) => !jugados.includes(e.id));

/** The numbers are ours. */
export const INSTRUCTOR = {
  /** Hiring an outsider for a training costs this share of its price besides; someone without limit, this many times it. */
  externo: 0.5,
  infinito: 2,
  /** Whoever gives a training learns this share of what its pupil does, as from a duel: up to the seventh level. */
  aprende: 0.25,
  /** The outsiders train with Nevaeh all the while: experience a second. */
  porS: 0.25,
} as const;

/** What hiring someone of that level for a training of that price costs. */
export function precioExterno(p: Precio, nivel: number): Precio {
  const k = nivel === Infinity ? INSTRUCTOR.infinito : INSTRUCTOR.externo;
  return { energia: Math.ceil((p.energia ?? 0) * k), alimentos: Math.ceil((p.alimentos ?? 0) * k) };
}
