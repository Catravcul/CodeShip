import type { Grado, Nivel, Papel, Precio, Produccion, Profesion, Recursos } from "./ejercito";

/**
 * LOS NÚMEROS DE UNA PARTIDA (docs/design/macrocosmos.md §7): lo que `ejercito.ts` (el canon: costes, niveles, edificios)
 * no dice y una guerra jugable necesita. Todos son nuestros, de equilibrio, y se comprueban jugando IA contra IA
 * (domain/partida.test.ts). Distancias en metros de la partida: los edificios van a escala de maqueta.
 */
export const PARTIDA = {
  /** Resources come this much faster than the canon's «per minute» (a match lasts 10–20 min). */
  ritmo: 5,
  /** The simulation's step (s). */
  pasoS: 0.1,
  inicio: {
    recursos: { biomasa: 220, materiaTecnica: 260, energia: 420, alimentos: 200, conocimiento: 0 } as Recursos,
    edificios: ["principal", "residencias", "invernadero", "campos", "taller"],
    /** Its first people: two builders, three warriors and who goes to see what is out there. */
    gente: ["constructor", "constructor", "guerrero", "guerrero", "guerrero", "explorador"] as readonly Profesion[],
  },
  /** A building goes up at this much strength per second; each builder beside it adds half again (up to `manos`). */
  obraSolidezS: 50,
  manos: 4,
  /** What a builder gives back per second to a worn building. */
  reparaS: 9,
  /** Recruits waiting in one building's queue at most. */
  cola: 5,
  /** Time each level takes to join (s). */
  reclutaS: { 1: 5, 2: 12, 3: 22, 4: 45, 5: 40 } as Readonly<Record<Nivel, number>>,
  /** The main building's next tier: what it costs and how long it takes (its price per tier was not in the canon). */
  grados: { 2: { coste: { energia: 300, biomasa: 120, materiaTecnica: 160 }, s: 25 }, 3: { coste: { energia: 600, biomasa: 240, materiaTecnica: 360 }, s: 40 } } as Readonly<Record<2 | 3, { readonly coste: Precio; readonly s: number }>>,
  /** Between one spell and the next (s), and the share of a spell a building feels. */
  golpeS: 1.2,
  contraEdificio: 0.5,
  /** How far one sees a rival (m) and walks (m/s). */
  vistaM: 24,
  andaMs: 7,
  /** Out of a fight for this long, one recovers this share of their energy per second. */
  calmaS: 6,
  recuperaS: 0.03,
  /** One tires of a long war: every so many minutes the rests last as long again (or two full sides would never end). */
  cansancioMin: 7,
  /** What defends itself: its spell (energy per blow) and its reach from its edge (m). */
  defensas: { principal: { fuerza: 34, alcanceM: 24 }, nucleo: { fuerza: 70, alcanceM: 26 } } as Readonly<Record<string, { readonly fuerza: number; readonly alcanceM: number }>>,
  /** Within this of its main building one is at home: the trades add to what the side produces there. */
  casaM: 66,
} as const;

/** What each trade does in a match besides fighting (Sabana master §09, `PROFESIONES`.hace), in numbers. */
export const OFICIOS = {
  /** Share a worker at home adds to a resource, and how many count. */
  produce: { agricultor: { alimentos: 0.05, biomasa: 0.05 }, cientifico: { conocimiento: 0.08 }, ingeniero: { materiaTecnica: 0.06 }, simbiosis: { biomasa: 0.03, alimentos: 0.03, energia: 0.03, materiaTecnica: 0.03, conocimiento: 0.03 } } as Readonly<Partial<Record<Profesion, Produccion>>>,
  cuentan: 10,
  /** The strategist's troops nearby strike this much harder; the pilot's go faster; the medic's give energy back. */
  estratega: { radioM: 16, fuerza: 1.15 },
  piloto: { radioM: 14, paso: 1.3 },
  medico: { radioM: 14, energiaS: 6, reposo: 0.6 },
  explorador: { paso: 1.4, vista: 1.6 },
} as const;

/** The footprint's radius of a building on the field (m), and the plots around the main one: rings of [how many, how far]. */
export const RADIO: Readonly<Record<Papel, number>> = { principal: 17, recurso: 9, tropa: 9.5, avance: 9.5, apoyo: 9, defensa: 11 };
export const ANILLOS = [[6, 34], [11, 58]] as const;

/** The buildings one may have more than one of. */
export const REPETIBLES: ReadonlySet<string> = new Set(["residencias", "campos", "invernadero", "taller", "depuradora"]);
/** The tier each building asks for (the troops' own, `NIVELES`); the rest, the first. */
export const GRADO_EDIFICIO: Readonly<Record<string, Grado>> = { escuela: 2, hospital: 2, vivero: 3, nucleo: 3 };

/** How the rival thinks (domain/rival.ts): what it raises, in order, and when it comes. */
export const RIVAL = {
  piensaS: 1.5,
  plan: ["residencias", "biblioteca", "invernadero", "invernadero", "escuela", "residencias", "gimnasio", "depuradora", "vivero", "residencias", "nucleo", "salon", "hospital", "invernadero", "residencias", "campos", "taller", "invernadero", "campos", "residencias"],
  /** Level 1 people it takes on at most: the rest of its population is for the higher levels. */
  iniciados: 20,
  /** Workers at most (the rest fight). */
  obreros: 9,
  /** While it saves it still keeps this many fighters, one more every so many seconds. */
  gente: [4, 45],
  /** The first visit (s), the wait between visits (s), and the energy its troop gathers before going; it grows each time. */
  primeraS: 190,
  cadaS: 80,
  /** A wave waits this long at most for the last ones to gather (s). */
  reuneS: 45,
  tropa: 700,
  crece: 1.3,
  /** The key places it settles: the first one (s), one more every so many seconds, at most; and who holds one meanwhile. */
  puntos: { primeroS: 100, cadaS: 170, maximo: 4, guardia: 2 },
  /** Trades it takes on at level 1, in turn (more warriors than anything). */
  oficios: ["guerrero", "cientifico", "guerrero", "agricultor", "guerrero", "constructor", "guerrero", "ingeniero", "medico", "guerrero"] as readonly Profesion[],
} as const;
