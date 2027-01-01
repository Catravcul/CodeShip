/**
 * THE PASSIVE SPELLS ONE IS BORN WITH (Berón 2027-01-01: «actualmente todos pueden subir a nivel 8 de modo que esas
 * facultades se pasarán a ser hechizos pasivos, los que empiezan en nivel3 podrían tener el de daño de área por impacto,
 * los que empiezan en nivel4… con más radio, los que empiezan en nivel5 tendrían también la protección que daña a los
 * enemigos que le rodeen aunque no les ataque… la diferencia entre versiones será del doble, de modo que la versión más
 * débil da área para afectar a 2 humanos del mismo nivel juntos, la siguiente 4, la siguiente 8… de momento pondremos
 * límite en 16, las unidades toman la más poderosa si su nivel de nacimiento es igual o superior a la base o si es un
 * héroe (recuerda que los wendigos son héroes)»; docs/design/macrocosmos.md §4.1). They go by the level one is BORN with:
 * growing makes one's people bigger, and the area with them, but gives no new spell.
 */
export const NATALES = {
  /** Every blow of its lands on all the rivals round where it falls. */
  impacto: { id: "onda-impacto", nombre: "Onda de impacto", icono: "💥", color: 0xffc070, desde: 3 },
  /** It spends the rivals round it without striking, on top of whatever else they feel. */
  proteccion: { id: "proteccion", nombre: "Protección", icono: "🔆", color: 0xff8f5a, desde: 5 },
} as const;
export type Natal = keyof typeof NATALES;

/** For how many people of its own level side by side its area has room: the weakest version's, twice as many with each level of birth, and the most there is for now, which is also every hero's. */
export const HUMANOS = { base: 2, tope: 16 } as const;
/** How far round a person of level 1 stands on the field (m): the disc of ground each of those takes, grown with their level (ours). */
export const HUELLA_M = 1.7;
/** What the protection spends each second on a rival, as a share of its own whole energy (ours). */
export const PROTECCION_S = 0.006;
