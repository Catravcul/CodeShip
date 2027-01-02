/**
 * EL MACROCOSMOS: EL EJÉRCITO Y SUS EDIFICIOS (Berón 2026-12-17 21:03; diseño en docs/design/macrocosmos.md).
 * «En el macrocosmos será como warcraft, se vuelve un juego en que se debe construir un ejército y derrumbar al
 * contrincante… en modo juego… con hechizos dejan al contrincante sin energía de forma amigable y les destruyen las
 * edificaciones». La forma del género (recursos, tope de población con manutención, niveles que se desbloquean con el
 * edificio principal y los avances, tope de héroes). Recursos: los cinco del maestro de la Sabana (§07) es la de los juegos de estrategia en tiempo real; los nombres, los
 * números y las criaturas son nuestros. Todo en datos: cambiar un nivel, un coste o un edificio es tocar una línea.
 */

/**
 * The five resources of the Sabana master V4.8 §07 (Berón 2026-12-25 23:14: «sí, nuestro sistema era más antiguo»;
 * replaces energía/materiales/sustento): biomasa (plants, fibres, resins), materia técnica (metals, ceramics, components),
 * energía (sun first: spells, recruiting, building), alimentos (food) and conocimiento (research: it only adds up and
 * unlocks, never spent; Berón 2026-12-26: «debe servir para desbloquear unidades y edificios pero no debe gastarse»). Water is a SECONDARY
 * system (AGUA below), not a currency. The population cap is a separate count raised by the Residencias (SAB-004), like
 * the farms of the genre; citizens are never consumable resources.
 */
export const RECURSOS = ["biomasa", "materiaTecnica", "energia", "alimentos", "conocimiento"] as const;
export type Recurso = (typeof RECURSOS)[number];
export type Recursos = Readonly<Record<Recurso, number>>;
/** What is spent: every resource but conocimiento. */
export type Gastable = Exclude<Recurso, "conocimiento">;
export const GASTABLES = RECURSOS.filter((k): k is Gastable => k !== "conocimiento");
/** A price: any of the resources that are spent (missing = 0). */
export type Precio = Readonly<Partial<Record<Gastable, number>>>;
/** What something gives: any of the five. */
export type Produccion = Readonly<Partial<Record<Recurso, number>>>;
export interface Coste extends Precio {
  /** Population it takes from the cap while it lives (its upkeep). */
  readonly poblacion: number;
}

export type Nivel = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
/** The main building's tiers (the sanctuary's hall: today Sanctuary 8's building is its model). */
export type Grado = 1 | 2 | 3;

/** Who may go with a group of the map's animals, far harder than them (data/grupos-fauna.ts). */
export type Grande = "quimera" | "abominacion";

export interface NivelGuerrero {
  readonly nivel: Nivel;
  readonly nombre: string;
  /** Who they are in the sanctuary (Berón's list). */
  readonly quienes: string;
  /**
   * Their power, in times «the most powerful normal animal that exists or ever existed», as a power of ten (Berón
   * 2026-12-26 01:37: «los niveles de ejército van por el poder»). Lore, not the match's numbers; none: a normal human.
   * Level 5 is a sexdecillion, in the Spanish (long) scale 10^96 (in the short one it would be 10^51); level 6 is that
   * to the eighth (Berón 2026-12-27: «nivel6 sería eso elevado a la 8va potencia»), 10^768: more than a number holds,
   * which is why the exponent is what is kept. Levels 7 and 8 (2026-12-30), the same step again, are ours.
   */
  readonly poder10?: number;
  /**
   * The building that trains them (EDIFICIOS id); at level 1, the one of each one's trade (`PROFESIONES`.edificio).
   * None from level 6 on: nobody is recruited there, one grows into it.
   */
  readonly edificio?: string;
  /** The research their building must have done first (data/investigaciones.ts id). */
  readonly investigacion?: string;
  /**
   * The advance in combat they ask for too (a training-centre research): one for the trades of the body, another for
   * those of invocation (`PROFESIONES`.cuerpo, from a half up or below it).
   */
  readonly combate?: { readonly cuerpo: string; readonly invocacion: string };
  /** How many species of the map's animals, of whatever biome, their side must have faced (`vencidos`). */
  readonly animales?: number;
  /**
   * Whom their side must have beaten on the map, once, of whatever land, besides all the rest (Berón 2026-12-30: «los insignia
   * se desbloquean derrotando a una quimera y los guardianes derrotando a una abominación, esto es adicional»).
   */
  readonly vence?: Grande;
  /** The main building's tier and the conocimiento gathered that they need. */
  readonly grado: Grado;
  readonly conocimiento: number;
  readonly coste: Coste;
  /** Their energy (what a friendly spell spends, and their own doings: `CANSA`, data/partida.ts; at 0 they give up), twice what it was since Berón 2026-12-30 17:05 («duplicar la energía de todos los niveles para que puedan durar más»), and how long they rest before coming back (s). */
  readonly energia: number;
  readonly reposoS: number;
  /** How many a side may have at once (undefined: only the population cap limits them): one of each insignia, guardian and Wendigo (domain/partida.ts `puedeUnirse`). */
  readonly tope?: number;
}

export const NIVELES: readonly NivelGuerrero[] = [
  { nivel: 1, nombre: "Recién iniciados", quienes: "humanos normales que han llegado al santuario", edificio: "principal", grado: 1, conocimiento: 0, coste: { energia: 60, alimentos: 20, poblacion: 1 }, energia: 200, reposoS: 20 },
  { nivel: 2, nombre: "Maestros", quienes: "humanos capaces de enfrentarse al animal normal más poderoso que exista o haya existido, y los animales (o microorganismos) que han aprendido la transformación, en humano y en otros animales, con ese mismo poder: los maestros de cada santuario", poder10: 0, edificio: "convivencia", investigacion: "cuidado-animales", combate: { cuerpo: "fuerza", invocacion: "yoga" }, animales: 3, grado: 2, conocimiento: 250, coste: { energia: 140, alimentos: 40, poblacion: 3 }, energia: 520, reposoS: 35 },
  { nivel: 3, nombre: "Insignias", quienes: "los emblemas nacidos de su esfera (el cerdo, la abeja, el cangrejo herradura…), en forma animal", poder10: 3, edificio: "comandante", grado: 3, conocimiento: 700, coste: { energia: 280, biomasa: 120, poblacion: 5 }, energia: 1200, reposoS: 60, tope: 6, vence: "quimera" },
  { nivel: 4, nombre: "Guardianes", quienes: "el dragón (o criatura dracónica) y la catástrofe natural que cubre los límites del mapa", poder10: 6, edificio: "comandante", grado: 3, conocimiento: 1300, coste: { energia: 600, materiaTecnica: 400, poblacion: 8 }, energia: 3000, reposoS: 120, tope: 2, vence: "abominacion" },
  { nivel: 5, nombre: "Jefes finales", quienes: "la criatura final de cada santuario, como el Wendigo, la criatura fantástica de terror humanoide del santuario de hielo (3 m), al terminar su formación: llega al santuario en el nivel 1", poder10: 96, edificio: "principal", investigacion: "grimorio", grado: 1, conocimiento: 0, coste: { energia: 200, materiaTecnica: 50, poblacion: 5 }, energia: 6000, reposoS: 90, tope: 2 },
  { nivel: 6, nombre: "Legendarios", quienes: "quien ha crecido más allá de los jefes finales, sea quien sea: residente, insignia, guardián, Wendigo o héroe", poder10: 96 * 8, grado: 1, conocimiento: 0, coste: { poblacion: 5 }, energia: 18000, reposoS: 120 },
  { nivel: 7, nombre: "Eminencias", quienes: "los que están a un paso de terminar su formación", poder10: 96 * 64, grado: 1, conocimiento: 0, coste: { poblacion: 5 }, energia: 36000, reposoS: 130 },
  { nivel: 8, nombre: "Plenos", quienes: "los que han terminado su formación: cualquiera del santuario puede llegar, y solo lo distinguen su rol y sus hechizos especiales", poder10: 96 * 512, grado: 1, conocimiento: 0, coste: { poblacion: 5 }, energia: 60000, reposoS: 140 },
];

/** Beyond the levels: characters whose power is infinite (Berón 2026-12-26 01:37: «la magnate y quizás algún otro personaje»). */
export const SIN_NIVEL: readonly { readonly id: string; readonly nombre: string; readonly poder: number }[] = [
  { id: "nevaeh", nombre: "Nevaeh, la Magnate", poder: Number.POSITIVE_INFINITY },
];

/** The final bosses (called heroes before 2026-12-26, and secondary heroes since 2026-12-30: they arrive at level 1 and grow to 6, data/heroes.ts `HEROE.secundario`; what is asked for here is their arrival, so it is paid once and is that of a beginner with a future): the first one costs only its population; the 2nd needs the main building at tier 2. Only one of each (Berón 2026-12-27 22:44), and a sanctuary has two. */
export const HEROES = {
  primeroGratis: true,
  gradoPorHeroe: [1, 2] as readonly Grado[],
  lista: [{ id: "wendigo", nombre: "El Wendigo", santuario: 1, altoM: 3, especie: "wendigo" }],
} as const;

/**
 * The population cap is the MAP's, shared out among the sanctuaries that play on it (Berón 2027-01-01: «el límite de comida
 * debe ser 100 en partidas de 8 con mapa de 8, el límite de unidades es por mapa y se distribuye»): so many for each place
 * the map has (`limiteDe`). Its upkeep: above each share of one's cap, resource income is cut (an army too big costs the economy).
 */
export const POBLACION = {
  porPlaza: 100,
  tramos: [
    { hasta: 0.5, ingreso: 1 },
    { hasta: 0.75, ingreso: 0.7 },
    { hasta: 1, ingreso: 0.45 },
  ],
} as const;

/**
 * Water, the secondary system (Sabana §07, §13): buildings use it, Gestión hídrica (SAB-012) and BIO-001's extensions
 * supply it. It is not spent like a resource: when supply falls short of demand, every producer yields that share.
 * Drinking water and water for the fauna stay apart (the fauna's is never counted here).
 */
export const AGUA = {
  /** Lowest share kept with no water at all (rain and dew still reach the plants). */
  minimo: 0.25,
} as const;

export type Papel = "principal" | "recurso" | "tropa" | "avance" | "apoyo" | "defensa";
export interface Edificio {
  readonly id: string;
  readonly nombre: string;
  readonly papel: Papel;
  /** What it gives (per minute) or what it does. */
  readonly da: string;
  readonly produce?: Produccion;
  /** Population cap it adds (the Residencias, like the genre's farms). */
  readonly poblacion?: number;
  /** Water per minute it supplies (+) or needs (−): the secondary system. */
  readonly agua?: number;
  readonly coste: Precio;
  /** The conocimiento gathered that unlocks it (missing: none). */
  readonly conocimiento?: number;
  /**
   * A colossal commander, the sanctuary's second core (Berón 2026-12-28 04:53: «los comandantes-colosales no se crean,
   * deben ser como el segundo núcleo del santuario, ya es preexistente igual que el edificio maestro y perderlo es fin
   * del juego»): it stands from the start, nobody builds it, and losing it ends the match as losing the main building
   * does. Which ones a sanctuary has: data/santuarios-guerra.ts `colosalesDe`.
   */
  readonly nucleo?: true;
  /** Its strength (what spells must spend to absorb it; at 0 a black hole takes it and it must be rebuilt). */
  readonly solidez: number;
  /** The Sanctuary 8 room it comes from (the self-sufficient building, built in another thread). */
  readonly sala?: string;
  /** Its Sabana catalogue code, where one plays this role (Sabana master §05). */
  readonly sab?: string;
}

/**
 * Berón 2026-12-27: only the buildings with a plate stand on the field. The rooms inside each one are not built: they are
 * its researches (data/investigaciones.ts). So the yoga room and the martial arts are researches of the training centre;
 * the animal shelter, one of the living-together centre, where the masters are born; the insignias and the guardian come
 * from the colossal Commander of Water; and the final bosses, from the main building. The commander's price is what
 * mending it is reckoned from (and rebuilding it after a war): in a match nobody builds it (`nucleo`).
 */
export const EDIFICIOS: readonly Edificio[] = [
  { id: "principal", nombre: "Edificio maestro", papel: "principal", da: "Grados 1 → 2 → 3; recibe los recursos; de él salen los residentes y aquí se aprende antes el rol de explorador; su población inicial y algo de agua (lluvia y rocío)", coste: { energia: 400, materiaTecnica: 200 }, solidez: 3000, poblacion: 12, agua: 20, sala: "el edificio entero (exterior)", sab: "SAB-003" },
  { id: "residencias", nombre: "Residencias", papel: "tropa", da: "Población y turistas: sube el tope del ejército (como las granjas) y, con su plaza de fiestas, juegos, tiendas, parque, piscina y ferias, trae más visitas a todo el santuario. No da unidades", poblacion: 12, coste: { energia: 80, biomasa: 60 }, solidez: 500, agua: -6, sala: "residencia", sab: "SAB-004" },
  { id: "campos", nombre: "Centro de alimentación", papel: "recurso", da: "Alimentos y biomasa. No da unidades", produce: { alimentos: 40, biomasa: 20 }, coste: { energia: 80, biomasa: 20 }, solidez: 500, agua: -12, sala: "cocinas, conservas y huertos", sab: "SAB-006" },
  { id: "invernadero", nombre: "Huerto solar", papel: "recurso", da: "Energía", produce: { energia: 60 }, coste: { energia: 120, materiaTecnica: 60 }, solidez: 600, agua: -2, sab: "SAB-011" },
  { id: "taller", nombre: "Taller", papel: "recurso", da: "Materia técnica (metales, cerámicas, componentes)", produce: { materiaTecnica: 30 }, coste: { energia: 100, biomasa: 40 }, solidez: 700, agua: -4, sab: "SAB-009" },
  { id: "depuradora", nombre: "Gestión hídrica", papel: "recurso", da: "Agua (sistema secundario): capta lluvia y humedad, depura y recircula", coste: { energia: 120, materiaTecnica: 80 }, solidez: 700, agua: 40, sab: "SAB-012" },
  { id: "gimnasio", nombre: "Centro de entrenamiento", papel: "tropa", da: "Aquí se aprende antes el rol de guerrero; sus salas (gimnasio, yoga y artes marciales) son mejoras de combate que se compran", coste: { energia: 140, biomasa: 40, materiaTecnica: 40 }, solidez: 700, agua: -2, sala: "gimnasio, yoga y artes marciales", sab: "SAB-001" },
  { id: "biblioteca", nombre: "Centro de ciencias", papel: "avance", da: "Conocimiento: se compra por paquetes de investigación y no se gasta; al juntar más se desbloquean edificios y niveles. Aquí se aprende antes el rol de adepto (hechicero a distancia)", coste: { energia: 200, materiaTecnica: 120 }, solidez: 800, agua: -1, sala: "observatorio, biblioteca y laboratorios", sab: "SAB-002" },
  { id: "convivencia", nombre: "Centro de convivencia", papel: "apoyo", da: "El hogar de la simbiosis: acoge a seres de todas las especies, con habitaciones para su forma animal o humana, y salas para estudiar, entrenar y competir juntos. Aquí se aprende antes el rol de estratega y, con el refugio de animales, nacen los maestros (nivel 2). En su último paso es el nuevo maestro del santuario", poblacion: 6, coste: { energia: 160, biomasa: 80 }, solidez: 900, agua: -4, sala: "anfiteatro, refugio de animales y talleres", sab: "SAB-005" },
  { id: "hospital", nombre: "Hospital", papel: "apoyo", conocimiento: 150, da: "Cura a toda especie, sobre todo a turistas y a los animales de tu tierra, que se levantan el doble de rápido; con alguien dentro, cada visita del santuario paga su seguro de vida. Tus rendidos descansan la mitad de tiempo y aquí se aprende antes el rol de médico", coste: { energia: 160, materiaTecnica: 80 }, solidez: 800, agua: -3, sala: "hospital", sab: "SAB-017" },
  // Building 11 of his roster (data/turismo.ts): it stands from the start, as a core does, but it is none; lost, it may be raised again.
  { id: "terminal", nombre: "Terminal de Vuelo", papel: "apoyo", da: "La puerta del santuario, en pie desde el principio junto al Edificio maestro: en sus vuelos llegan los turistas, que el transporte de las Residencias lleva a cada edificio y la ambulancia, al Hospital. Por ella vienen también los trabajadores de fuera y lo que se compra con dinero: si cae, nada de eso llega hasta volver a levantarla, y el santuario sigue con lo suyo", coste: { energia: 160, materiaTecnica: 120 }, solidez: 800 },
  { id: "comandante", nombre: "Comandante del Agua", papel: "defensa", nucleo: true, da: "El árbol colosal: da agua, se defiende solo y de él nacen las insignias (nivel 3) y los dos guardianes (nivel 4)", coste: { energia: 600, biomasa: 200, materiaTecnica: 300 }, solidez: 2600, agua: 60, sab: "BIO-001" },
  // The other colossal of the underground sanctuary (Berón 2026-12-28: «el santuario tendrá los dos colosales»), which no other has. What it gives is worth the water its brother of Water leaves of BIO-001's (santuarios-guerra.ts `colosal.rinde`; the test looks).
  { id: "comandante-fuego", nombre: "Comandante del Fuego", papel: "defensa", nucleo: true, da: "El colosal del fuego: con el calor de la tierra da energía y se defiende solo", produce: { energia: 50 }, coste: { energia: 600, biomasa: 200, materiaTecnica: 300 }, solidez: 2600, sab: "BIO-001" },
];

/**
 * THE NEW MAIN BUILDING (Berón 2027-01-01: «es el edificio maestro 2.0, cuando llega a su máximo nivel el maestro deja de
 * ser el núcleo y el de convivencia se vuelve el nuevo maestro por estar habituado para seres de toda especie»): the
 * living-together centre, once at this step. From then on it is the core, and does all the first one did.
 */
export const NUEVO_MAESTRO = { edificio: "convivencia", paso: 3 } as const;
export const esNuevoMaestro = (e: { readonly tipo: string; readonly paso?: number }): boolean => e.tipo === NUEVO_MAESTRO.edificio && (e.paso ?? 1) >= NUEVO_MAESTRO.paso;
/** Whether that building does what one of that kind does: its own, and the new main one, also the first one's. */
export const haceDe = (e: { readonly tipo: string; readonly paso?: number }, tipo: string): boolean => e.tipo === tipo || (tipo === "principal" && esNuevoMaestro(e));
/**
 * THE NEW RACE («es el punto en que la humanidad y otras formas de vida se fusionan y forman una nueva raza»): with the new
 * main building, all its residents and masters are of it, and whoever comes later. They take their animal's form and go
 * back to the human one, and have this many times the energy and the strength. The numbers, ours.
 */
export const NUEVA_RAZA = { energia: 1.15, fuerza: 1.15 } as const;

export const nivel = (n: Nivel): NivelGuerrero => NIVELES.find((v) => v.nivel === n)!;
export const edificio = (id: string): Edificio | undefined => EDIFICIOS.find((e) => e.id === id);

/**
 * THE UNITS: level × profession × combat inclination (Berón 2026-12-25 23:19, «sí», to our proposal; docs/canon/decisiones.md).
 * The level (NIVELES) says who they are and their power; the profession (Sabana master §09) what they do in the match;
 * the inclination how they fight. Melee is sorcery too (23:12): «cuerpo» casters reshape their own organs, cells and
 * atoms and grow physically mighty; «invocación» casters raise protection fields, teleport, throw projectiles, summon.
 * Every unit mixes both: `cuerpo` is the body's share (0–1), invocation the rest.
 */
export const PROFESIONES = [
  { id: "constructor", nombre: "Constructor", hace: "Construye, repara y reconstruye edificios, en la obra: no sale al campo", cuerpo: 0.5 },
  { id: "agricultor", nombre: "Agricultor", hace: "Cultiva y cosecha, dentro del centro de alimentación", cuerpo: 0.4 },
  { id: "cientifico", nombre: "Científico", hace: "Investiga, dentro del centro de ciencias", cuerpo: 0.2 },
  { id: "ingeniero", nombre: "Ingeniero", hace: "Fabrica y mantiene máquinas, dentro del taller", cuerpo: 0.3 },
  { id: "guerrero", nombre: "Guerrero", hace: "Combate en primera línea, cuerpo a cuerpo: es más fuerte, más rápido y aguanta más que nadie", cuerpo: 0.8, edificio: "gimnasio" },
  { id: "adepto", nombre: "Adepto elemental", hace: "Hechicero a distancia: campos y proyectiles", cuerpo: 0.1, edificio: "biblioteca" },
  { id: "estratega", nombre: "Estratega", hace: "Coordina: los de alrededor atacan y se defienden mejor", cuerpo: 0.4, edificio: "convivencia" },
  { id: "medico", nombre: "Médico", hace: "Cura: devuelve energía a los de alrededor", cuerpo: 0.3, edificio: "hospital" },
  { id: "explorador", nombre: "Explorador", hace: "Descubre el mapa: anda más rápido y ve más lejos", cuerpo: 0.6, edificio: "principal" },
  { id: "piloto", nombre: "Piloto", hace: "Lleva las naves y los vehículos", cuerpo: 0.5 },
  { id: "simbiosis", nombre: "Especialista en simbiosis", hace: "Coopera con organismos simbióticos y BIO-001, dentro del Comandante del Agua", cuerpo: 0.3 },
] as const satisfies readonly { readonly id: string; readonly nombre: string; readonly hace: string; readonly cuerpo: number; readonly edificio?: string }[];
export type Profesion = (typeof PROFESIONES)[number]["id"];
/** The trades of the field: the roles anyone on it may take. */
export type Rol = Extract<(typeof PROFESIONES)[number], { readonly edificio: string }>["id"];
/**
 * The trades done on the field (Berón 2026-12-27: «solo producimos unidades de guerra porque los demás se encuentran
 * dentro de los edificios haciendo su trabajo»): the others are done inside. Since 2026-12-30 they are roles anyone takes
 * (data/roles.ts), and `edificio` is where each is learnt faster, not where its people come from.
 */
export const OFICIOS_DE_CAMPO: readonly { readonly id: Rol; readonly edificio: string }[] = PROFESIONES.flatMap((p) => ("edificio" in p ? [{ id: p.id, edificio: p.edificio }] : []));
/** The advances in combat one of that level asks for (research ids): any of them will do, since whoever comes may take any role. */
export const combateDe = (n: Nivel): readonly string[] => Object.values(nivel(n).combate ?? {});
/** The building one of that level comes out of (none for the trades done inside: they are not units). */
export function casaDe(n: Nivel, profesion: Profesion = "guerrero"): string | undefined {
  return OFICIOS_DE_CAMPO.some((o) => o.id === profesion) ? nivel(n).edificio : undefined;
}

/** How each inclination fights (our numbers): the body strikes up close, invocation reaches far. */
export const COMBATE = {
  /** The share of its level's energy a blow spends on a rival (all body, or all invocation). Half of what it was when the energy was doubled: blows are as hard as ever. */
  golpe: 0.05,
  /** Reach of each inclination (m). */
  alcanceM: { cuerpo: 3, invocacion: 14 },
  /** (How far round a blow lands, and what one spends without striking: the passive spells one is born with, data/natales.ts.) */
  /** The share of an area blow felt by those beside its target, and how often the passive one is felt (s). */
  salpica: 0.6,
  pasivoS: 0.5,
} as const;

/**
 * A building grows (Berón 2026-12-27: «los edificios podían evolucionar mejorando su arquitectura y características»; the
 * plates' E08 «ampliaciones»): each step asks for the main building's tier, costs a share of its price and gives that much
 * more of what it gives (strength, production, population, water). Our numbers. The main building grows by its tiers.
 */
export const EVOLUCION = {
  niveles: [
    { nivel: 2, nombre: "Mejorado", grado: 2 as Grado, coste: 1, s: 20 },
    { nivel: 3, nombre: "Avanzado", grado: 3 as Grado, coste: 1.6, s: 35 },
  ],
  /** What each step adds to what the building gives. */
  mas: 0.5,
} as const;
/**
 * HARDNESS (Berón 2026-12-30 17:41: «se tenga las mejoras generales y las mejoras de dureza que podrían subir a 6 y así
 * quedar más parejos con las subidas de poder de las unidades»; 2026-12-31 10:15: «Puedes incrementarle un nivel 7 de
 * dureza»): apart from its steps, a building is hardened level by level up to the seventh (people reach the eighth, which
 * stays above), and at each it withstands what the people of that level do (`aguanta`): as many of their blows
 * as it took of the first level's at the first. Each level costs a share of the building's price, takes its time and asks
 * for a tier of the main building. Our numbers.
 */
export const DUREZA = {
  tope: 7,
  niveles: [
    { nivel: 2, grado: 1 as Grado, coste: 0.6, s: 15 },
    { nivel: 3, grado: 2 as Grado, coste: 1, s: 20 },
    { nivel: 4, grado: 2 as Grado, coste: 1.6, s: 30 },
    { nivel: 5, grado: 3 as Grado, coste: 2.5, s: 40 },
    { nivel: 6, grado: 3 as Grado, coste: 4, s: 50 },
    { nivel: 7, grado: 3 as Grado, coste: 6, s: 60 },
  ],
} as const;
/** How much a building of that hardness withstands, in times the first: what the energy of that level is of the first's. */
export const aguanta = (dureza = 1): number => nivel(Math.min(DUREZA.tope, Math.max(1, dureza)) as Nivel).energia / nivel(1).energia;

/** How much a building at that step gives, in times its first one. */
export const rinde = (n = 1): number => 1 + EVOLUCION.mas * (n - 1);
