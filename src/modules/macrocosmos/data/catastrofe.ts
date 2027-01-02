/**
 * THE GUARDIAN THAT IS A NATURAL CATASTROPHE (docs/design/catastrofe-guardian.md): the second guardian of the law of the
 * sanctuaries, with one spell of its own, the change of shape. Berón 2026-12-27: «en forma gigante puede causar mas daño
 * directo, pero en modo catastrofe cubre mas area de daño aunque baje menos energía». The numbers are ours.
 */
export type Forma = "gigante" | "catastrofe";
export const FORMAS: readonly Forma[] = ["gigante", "catastrofe"];

export interface NumerosForma {
  /** Its blow, in times what someone of its level strikes with. */
  readonly fuerza: number;
  /** How far round where it strikes the blow is felt (m). */
  readonly radioM: number;
  /** Where that is: whom it strikes (a fist: those beside feel a share, `COMBATE.salpica`), or itself (the storm: everyone feels the same). */
  readonly centro: "blanco" | "propio";
  /** From how far it strikes (m, from the edge of a building). The storm, farther than those who throw from afar (14 m): at the edge of its base it answers them. */
  readonly alcanceM: number;
  /** How fast it goes, in times its level's pace. */
  readonly paso: number;
  /** Whether it goes over mountains and woods. */
  readonly vuela: boolean;
}

export const FORMA: Readonly<Record<Forma, NumerosForma>> = {
  gigante: { fuerza: 1.6, radioM: 7, centro: "blanco", alcanceM: 7, paso: 0.9, vuela: false },
  catastrofe: { fuerza: 0.45, radioM: 20, centro: "propio", alcanceM: 18, paso: 1.2, vuela: true },
};

/** The spell: how long the change takes (it neither walks nor strikes meanwhile) and until the next one (s, from its start). */
export const CAMBIO = { duraS: 1.6, recargaS: 10 } as const;

/**
 * It does not leave its main base, in either shape: it is what closes the edges of its sanctuary (Berón 2026-12-27: «a
 * diferencia de los dragones y demás unidades los catastrofe no pueden salir de la base principal»). How far from its middle
 * it goes (m): the ground its side builds on (data/partida.ts `casaM`), within the clearing (`MAPA.claroBaseM`).
 */
export const BASE_CATASTROFE = { radioM: 68 } as const;

/**
 * At home it is the strongest defence its sanctuary has (Berón 2026-12-27: «en rts son la defensa mas poderosa de cada
 * santuario»): so many times the energy and the blow of its level, in both shapes. With them, as a giant it holds off alone any one of
 * those recruited, a freed final boss too, and gives way to several at once; the storm, weaker on each, is for when many come. As it never leaves its base, it attacks nobody. Ours.
 */
export const DEFENSA_CATASTROFE = { energia: 4, fuerza: 2.5 } as const;

/** What a fog does to who walks inside it: every `vueltaS`, a whole circle where it stands, and for `claroS` of it, the right way. */
export interface Extravio {
  readonly vueltaS: number;
  readonly claroS: number;
  /** What trying to get out spends (share of its whole energy each second it walks). */
  readonly cansaS: number;
}

export interface CatastrofeDef {
  readonly escenario: string;
  /** What closes the map of its open world (protecciones/data/protecciones.ts, its id): the same one. */
  readonly limite: string;
  readonly nombre: string;
  /** Its giant (public/modelos/guerra/<modelo>.glb.gz) and how it is drawn (adapters/three/catastrofe-guerra.ts `ASPECTO`). */
  readonly modelo: string;
  /** What each of its shapes is, in a few words. */
  readonly es: Readonly<Record<Forma, string>>;
  readonly extravio?: Extravio;
}

/** The catastrophe of each sanctuary, those not in the wars yet too: the same one that closes the edges of its scene (protecciones/data). */
export const CATASTROFES = [
  {
    escenario: "sabana", limite: "sab-map", nombre: "La tormenta de polvo", modelo: "gigante-sabana",
    es: { gigante: "Un coloso del granito de los kopjes, con una acacia en el hombro.", catastrofe: "Una columna de polvo que gira, con piedras y rayos dentro." },
  },
  {
    escenario: "polo-dragon", limite: "polo", nombre: "La ventisca", modelo: "gigante-polo",
    es: { gigante: "Un coloso de hielo de glaciar, con barba de carámbanos.", catastrofe: "Un muro de nieve que el viento lleva a ras de suelo: dentro no se ve nada." },
  },
  {
    escenario: "reino", limite: "reino", nombre: "La tormenta eléctrica", modelo: "gigante-aire",
    es: { gigante: "Un coloso de nube de tormenta, con el rayo por dentro.", catastrofe: "Una nube que gira bajo su yunque y lanza rayos al suelo." },
  },
  {
    escenario: "fondo", limite: "fondo", nombre: "Las corrientes que chocan", modelo: "gigante-agua",
    es: { gigante: "Un tritón colosal, con su tridente y su caracola.", catastrofe: "Corrientes de agua clara y turbia que llegan de todos lados y chocan en el centro." },
  },
  {
    // Real: the ground of those caves does shake (Ston–Slano, 1996-09-05, Mw 6.0, some 10 km from Vjetrenica:
    // https://en.wikipedia.org/wiki/1996_Ston%E2%80%93Slano_earthquake), and in a cave it breaks its slender stalactites and
    // brings rocks down (Becker et al. 2006, https://doi.org/10.1007/s10950-006-9017-z).
    escenario: "oasis", limite: "oasis", nombre: "El terremoto", modelo: "gigante-oasis",
    es: { gigante: "Un coloso de roca de cueva, con una geoda abierta en el pecho y estalagmitas en la espalda.", catastrofe: "El suelo se abre en grietas que brillan, salta en ondas y caen estalactitas del techo." },
  },
  {
    // Real: with no sun to go by, whoever crosses a forest ends up walking in circles; blindfolded, often of less than 20 m
    // across (Souman et al. 2009, https://doi.org/10.1016/j.cub.2009.07.053). How long and how tiring, ours.
    escenario: "selva", limite: "selva", nombre: "La niebla que da vueltas", modelo: "gigante-selva",
    es: { gigante: "Un titiritero de hojas: mueve con lianas a sus muñecos.", catastrofe: "Una niebla que hace andar en círculos, con espejismos que engañan. Salir de ella agota." },
    extravio: { vueltaS: 8, claroS: 2, cansaS: 0.02 },
  },
  {
    // Berón's folder of earth medio: a bank of thick fog that the small commanders of Earth and Air raise together (protecciones/data, `EARTH_MEDIUM_P`). Its giant, the Amazon's, whose place it takes.
    escenario: "earth-medium", limite: "earth-medium", nombre: "El muro de niebla", modelo: "gigante-selva",
    es: { gigante: "Un titiritero de hojas: mueve con lianas a sus muñecos.", catastrofe: "Un banco de niebla densa que levantan los comandantes pequeños de la Tierra y del Aire: dentro no se ve a dos pasos." },
  },
] as const satisfies readonly CatastrofeDef[];
/** The one of that sanctuary (its name is in the list, or it is a mistake). */
export const catastrofeDe = (escenario: (typeof CATASTROFES)[number]["escenario"]): CatastrofeDef => CATASTROFES.find((c) => c.escenario === escenario)!;
export const extravioDe = (escenario: string): Extravio | undefined => (CATASTROFES as readonly CatastrofeDef[]).find((c) => c.escenario === escenario)?.extravio;
