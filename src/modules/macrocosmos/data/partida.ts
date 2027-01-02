import type { Grado, Nivel, Papel, Precio, Recursos, Rol } from "./ejercito";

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
    /** And its colossal commander (or commanders), on its own plot behind the main one (domain/partida.ts `solaresColosales`). */
    edificios: ["principal", "residencias", "invernadero", "campos", "taller", "terminal"],
    /** Its first people: three warriors and who goes to see what is out there (and its hero). */
    gente: ["guerrero", "guerrero", "guerrero", "explorador"] as readonly Rol[],
  },
  /**
   * A building goes up only by the hands of those sent to it (Berón 2026-12-30 17:05: «todos pueden construir y reparar, ya
   * no se harán automáticamente»): the first hand gives this much strength per second, and each of the others half as much
   * again, up to `manos` hands.
   */
  obraSolidezS: 100,
  manos: 12,
  /** The hands anyone is worth at each level (Berón: «mientras mayor nivel más rápido puede reparar o construir»), from the first. */
  ayuda: [1, 1.5, 2, 2.5, 3, 4, 5, 6],
  /** How near a building's edge its helpers must stand (m). */
  ayudaM: 8,
  /** What the first hand gives back per second to a worn building left in peace, its side paying its share of what it cost; the others hurry it as they do a work. */
  reparaS: 20,
  /** Recruits waiting in one building's queue at most. */
  cola: 5,
  /** Time each level takes to join (s). */
  reclutaS: { 1: 5, 2: 12, 3: 22, 4: 45, 5: 20 } as Readonly<Partial<Record<Nivel, number>>>,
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
  /** What defends itself: its spell (energy per blow) and its reach from its edge (m). Twice as hard since everyone has twice the energy, or the first visit would end the match. */
  defensas: { principal: { fuerza: 68, alcanceM: 28.5 }, comandante: { fuerza: 140, alcanceM: 31 }, "comandante-fuego": { fuerza: 140, alcanceM: 31 } } as Readonly<Record<string, { readonly fuerza: number; readonly alcanceM: number }>>,
  /** Within this of its main building one is at home. */
  casaM: 68,
  /**
   * The tester's tricks, from the pause (Berón 2026-12-27: «para poderlo probar todo con facilidad»): what «unlimited
   * resources» keeps of each spendable one, and how many times faster works, researches, tiers and recruits go.
   */
  trampas: { recursos: 9999, prisa: 40 },
} as const;

/**
 * WHAT ONE'S OWN DOINGS SPEND (Berón 2026-12-30 17:05: «todas las acciones restan energía a las unidades, de modo que lanzar
 * un ataque les resta energía pero también al rival»): shares of one's whole energy. Walking, resting and training spend
 * nothing. Nobody gives up of tiredness: down to `suelo` one is worn out (`UnidadGuerra.cansada`), and neither strikes,
 * casts, heals nor builds until back to `vuelve`. Our numbers, looked at machine against machine.
 */
export const CANSA = {
  /** Each blow, each spell. */
  golpe: 0.01,
  hechizo: 0.04,
  /** Each second at work on a building going up, on one being mended, and healing others. */
  obraS: 0.02,
  reparaS: 0.012,
  curaS: 0.005,
  suelo: 0.05,
  vuelve: 0.3,
} as const;

/**
 * What each role does in a match (Sabana master §09, `PROFESIONES`.hace), in numbers, at its first level: what it adds
 * (shares) grows with the level of role (domain/roles.ts, data/roles.ts `ROL`).
 */
export const OFICIOS = {
  /** The strategist's troops nearby strike that much harder, and feel each blow that much less. */
  estratega: { radioM: 16, fuerza: 0.15, defensa: 0.12 },
  /** The medic's get so much energy back per second and that share of their whole one, and rest that much less (never under `reposoMinimo`). */
  medico: { radioM: 14, energiaS: 4, parteS: 0.01, reposo: 0.4, reposoMinimo: 0.3 },
  explorador: { paso: 0.4, vista: 0.6 },
  /** The warrior's own body: it feels each blow that much less, strikes that much harder and goes that much faster. */
  guerrero: { aguanta: 0.2, fuerza: 0.2, paso: 0.1 },
  /** The adept strikes from afar (its trade's `cuerpo`): the level of role at which it casts its sanctuary's sphere, and what each level adds to its blows. */
  adepto: { esfera: 2, golpe: 0.05 },
} as const;

/** The footprint's radius of a building on the field (m), and the plots around the main one: rings of [how many, how far]. */
export const RADIO: Readonly<Record<Papel, number>> = { principal: 10.5, recurso: 7.2, tropa: 7.2, avance: 7.2, apoyo: 7.2, defensa: 10.5 };
export const ANILLOS = [[6, 35], [11, 64]] as const;
/** The way left between two neighbouring buildings of a base, at least (m): the broadest who walks passes (guerra-medidas.test.ts). */
export const PASO_ENTRE_M = 11;

/**
 * How big every sanctuary's buildings are drawn (m), whatever its plates' (Berón 2026-12-27: «lo ideal es que no exista
 * tanta diferencia notoria entre edificios ni el área que ocupan»): as tall as `altoM` while they fit in `anchoM` seen
 * from above, always in their own proportions. `mayor`: the main building and the colossal commander. A model too low for
 * its width is raised on its trunks (tools/blender/rts_edificios.py `ELEVA`); `margen`: how far from `altoM` one may
 * be, and `delgado`, how narrow for its `anchoM` (guerra-medidas.test.ts measures them all). Three quarters of what they
 * were since Berón 2026-12-30 («los edificios supongo que los tendríamos que hacer más pequeños y separados para que
 * puedan pasar las unidades»), all alike.
 */
export const MEDIDAS = { comun: { anchoM: 14.25, altoM: 15 }, mayor: { anchoM: 21, altoM: 19.5 }, margen: 0.1, delgado: 0.7 } as const;
export const medidaDe = (p: Papel): { readonly anchoM: number; readonly altoM: number } => (p === "principal" || p === "defensa" ? MEDIDAS.mayor : MEDIDAS.comun);

/**
 * HOW TALL ONE OF EACH LEVEL STANDS (m), from the first to the titans' tenth (and to the twelfth, those of the hardest maps), whoever they are: a person, a master, a Wendigo,
 * a beast of the map (Berón 2027-01-01: life and the rest are one and the same for all of a level, «y por eso también lo son
 * los tamaños, la única excepción en tamaño vigente es de los dragones y catástrofes que son gigantes»). By hand and not to
 * scale (Berón 2026-12-30: «es ideal que las unidades resalten más, puedes ver en Warcraft 3 la comparación de tamaño»):
 * the first, over a third of a building; the titans, a little over a main building.
 */
const ALTO_NIVEL = [5.6, 8.6, 10.2, 11.8, 14, 15.6, 17.2, 18.8, 20.4, 22, 23.6, 25.2] as const;
export const altoDe = (n: number): number => ALTO_NIVEL[Math.min(ALTO_NIVEL.length, Math.max(1, n)) - 1]!;
/** How many times taller a freed form stands than a person of its level: a Wendigo's, and an abomination. */
export const LIBERADA = 1.25;
/**
 * Each kind's own size (m) at the level it is born with. An insignia, that goes on all fours, fits in a box a little longer
 * than tall, like the animals; the guardians are the giants, and a final boss as a person is made a little over a master.
 */
export const TALLA_UNIDAD = { gente: altoDe(1), maestro: altoDe(2), insigniaAncho: 13.5, insigniaAlto: 10.5, guardianAncho: 31, jefe: altoDe(5), jefeHumano: 8.8 } as const;
/** How long an animal of that level is on the field (m), at most: in the insignias' proportion to how tall one of its level stands, which it does not go over either. */
export const LARGO_POR_ALTO = TALLA_UNIDAD.insigniaAncho / TALLA_UNIDAD.insigniaAlto;
export const largoDe = (n: number): number => altoDe(n) * LARGO_POR_ALTO;
/** How far apart those on foot keep (m): a base, and more with each level; and from a building's edge. */
export const AIRE = { base: 1.75, nivel: 0.47, muro: 1.3 } as const;
/** The buildings one may have more than one of. */
export const REPETIBLES: ReadonlySet<string> = new Set(["residencias", "campos", "invernadero", "taller", "depuradora"]);
/** The tier each building asks for (the troops' own, `NIVELES`); the rest, the first. */
export const GRADO_EDIFICIO: Readonly<Record<string, Grado>> = { hospital: 2 };

/** How the rival thinks (domain/rival.ts): what it raises, in order, and when it comes. */
export const RIVAL = {
  piensaS: 1.5,
  /**
   * What it does, in order: a building's id (as many as times it is named), `inv:` a research (data/investigaciones.ts),
   * `amp:` one more step for a building of that kind and `grado:` that tier of its main building (its colossal commander
   * stands from the start, but its insignias and guardians ask for the third). What it cannot pay yet it saves for; a research under way
   * does not stop the next thing.
   */
  plan: [
    "gimnasio", "inv:grimorio", "invernadero", "depuradora", "biblioteca", "inv:fundamentos", "residencias", "invernadero", "inv:canalizacion", "convivencia",
    "inv:nucleo-explosivo", "inv:fuerza", "campos", "inv:trayectoria", "residencias", "hospital", "inv:concentracion",
    "amp:invernadero", "inv:yoga", "taller", "inv:blindaje", "inv:maestria", "residencias", "grado:3", "inv:tecnicas", "inv:sinergia",
    "inv:observacion", "residencias", "inv:doctrina", "invernadero", "inv:resistencia", "campos", "amp:gimnasio", "inv:coordinacion", "residencias",
    "inv:ampliacion-residencial", "amp:residencias", "inv:recuperacion-mental", "amp:comandante", "inv:recuperacion", "inv:conservacion", "inv:nutricion",
    "inv:agilidad", "residencias", "invernadero", "amp:invernadero",
    "inv:diagnostico", "inv:maternidad", "inv:quirofanos", "inv:medicina", "inv:morgue", "amp:hospital", "amp:hospital",
  ],
  /** It hardens a building (domain/rival.ts `endurece`) only with this many times its price at hand: never instead of what its plan is saving for. */
  duroCon: 3,
  /** Level 1 people it takes on at most (on a map for more than play, as many times more as its limit is): the rest of its population is for the higher levels. */
  iniciados: 20,
  /** The share of its limit its masters and beginners take between them at most, for the same reason. */
  maestros: 0.5,
  /** Once its plan is done, with this share of its population used it makes room for more, up to its limit. */
  lleno: 0.8,
  /** While it saves it still keeps this many fighters, one more every so many seconds, up to so many (past them it saves, or it would spend everything on people and never grow). */
  gente: [4, 45, 16],
  /** The first visit (s), the wait between visits (s), and the energy its troop gathers before going; it grows each time. */
  primeraS: 190,
  cadaS: 80,
  /** A wave waits this long at most for the last ones to gather (s). */
  reuneS: 45,
  tropa: 1400,
  crece: 1.3,
  /** The key places it settles: the first one (s), one more every so many seconds, at most; and who holds one meanwhile. */
  puntos: { primeroS: 100, cadaS: 170, maximo: 4, guardia: 2 },
  /** It goes for the animals of its own land (duelos-fauna.ts) from then on (s), at least so many at a time and one for each so much energy of the group they go for (with a chimera or an abomination, so many times its energy between them, of those within `cercaM` of home; with `casi` of that gathered, its waves wait for the rest at most so many of their turns), once they are all this near it (m), until it has beaten so many species; and a chimera or an abomination, once it has beaten `antes`. */
  caza: { desdeS: 60, van: 3, refuerzo: 4, porCada: 180, primera: 1.7, sobra: 1.3, aguarda: 3, casi: 0.7, cercaM: 120, juntosM: 45, especies: 5, antes: 3 },
  /** The level its hero and its Wendigos go with the waves from: until then they train, hunt and lend a hand. */
  heroe: { sale: 4 },
  /** It pays an outsider for a post it has nobody for only with this many hours' wages at hand. */
  horasExternos: 20,
  /** How many of its people with nothing better to do it wants at each building going up or worn. */
  obreros: 2,
  /** How many of its other people train at a time, those with nothing better to do; and how much of each resource a training leaves for the rest. */
  forman: 4,
  /** For a pupil of this level or more the outsider is hired only with this many times the price at hand: what it has goes first to the sanctuary. */
  leoDesde: 3,
  sobraLeo: 2,
  /** Its heroes go up to Nevaeh from this near (m); those of the last level the duels teach, from anywhere. */
  nevaehM: 100,
  guarda: 60,
  /** Trades it takes on at level 1, in turn (more warriors than anything). */
  oficios: ["guerrero", "adepto", "guerrero", "guerrero", "adepto", "guerrero", "medico", "guerrero", "estratega"] as readonly Rol[],
} as const;
