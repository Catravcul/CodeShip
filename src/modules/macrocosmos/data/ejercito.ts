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

export type Nivel = 1 | 2 | 3 | 4 | 5;
/** The main building's tiers (the sanctuary's hall: today Sanctuary 8's building is its model). */
export type Grado = 1 | 2 | 3;

export interface NivelGuerrero {
  readonly nivel: Nivel;
  readonly nombre: string;
  /** Who they are in the sanctuary (Berón's list). */
  readonly quienes: string;
  /**
   * Their power, in times «the most powerful normal animal that exists or ever existed» (Berón 2026-12-26 01:37: «los
   * niveles de ejército van por el poder»). Lore, not the match's numbers: 0 = a normal human. Sexdecillion in the
   * Spanish (long) scale: 10^96 (in the short scale it would be 10^51).
   */
  readonly poder: number;
  /** The building that trains them (EDIFICIOS id). */
  readonly edificio: string;
  /** The main building's tier and the conocimiento gathered that they need. */
  readonly grado: Grado;
  readonly conocimiento: number;
  readonly coste: Coste;
  /** Their energy (what a friendly spell spends; at 0 they give up) and how long they rest before coming back (s). */
  readonly energia: number;
  readonly reposoS: number;
  /** How many a side may have at once (undefined: only the population cap limits them). */
  readonly tope?: number;
}

export const NIVELES: readonly NivelGuerrero[] = [
  { nivel: 1, nombre: "Recién iniciados", quienes: "humanos normales que han llegado al santuario", poder: 0, edificio: "residencias", grado: 1, conocimiento: 0, coste: { energia: 60, alimentos: 20, poblacion: 1 }, energia: 100, reposoS: 20 },
  { nivel: 2, nombre: "Maestros", quienes: "humanos capaces de enfrentarse al animal normal más poderoso que exista o haya existido, y los animales (o microorganismos) que han aprendido la transformación, en humano y en otros animales, con ese mismo poder: los maestros de cada santuario", poder: 1, edificio: "escuela", grado: 2, conocimiento: 250, coste: { energia: 140, alimentos: 40, poblacion: 3 }, energia: 260, reposoS: 35 },
  { nivel: 3, nombre: "Insignias", quienes: "los emblemas nacidos de su esfera (el cerdo, la abeja, el cangrejo herradura…), en forma animal", poder: 1e3, edificio: "vivero", grado: 3, conocimiento: 700, coste: { energia: 280, biomasa: 120, poblacion: 5 }, energia: 600, reposoS: 60 },
  { nivel: 4, nombre: "Guardianes", quienes: "el dragón (o criatura dracónica) y la catástrofe natural que cubre los límites del mapa", poder: 1e6, edificio: "nucleo", grado: 3, conocimiento: 1300, coste: { energia: 600, materiaTecnica: 400, poblacion: 8 }, energia: 1500, reposoS: 120, tope: 1 },
  { nivel: 5, nombre: "Jefes finales", quienes: "la criatura final de cada santuario, como el Wendigo, la criatura fantástica de terror humanoide del santuario de hielo (3 m)", poder: 1e96, edificio: "salon", grado: 1, conocimiento: 0, coste: { energia: 425, materiaTecnica: 100, poblacion: 5 }, energia: 3000, reposoS: 90, tope: 3 },
];

/** Beyond the levels: characters whose power is infinite (Berón 2026-12-26 01:37: «la magnate y quizás algún otro personaje»). */
export const SIN_NIVEL: readonly { readonly id: string; readonly nombre: string; readonly poder: number }[] = [
  { id: "nevaeh", nombre: "Nevaeh, la Magnate", poder: Number.POSITIVE_INFINITY },
];

/** The final bosses (level 5, called heroes before 2026-12-26): the first one costs only its population; the 2nd needs the main building at tier 2, the 3rd at tier 3. */
export const HEROES = {
  primeroGratis: true,
  gradoPorHeroe: [1, 2, 3] as readonly Grado[],
  conocimientoPorHeroe: [0, 300, 900] as readonly number[],
  lista: [{ id: "wendigo", nombre: "El Wendigo", santuario: 1, altoM: 3, especie: "wendigo" }],
} as const;

/** The population cap and its upkeep: above each step, resource income is cut (an army too big costs the economy). */
export const POBLACION = {
  tope: 120,
  tramos: [
    { hasta: 60, ingreso: 1 },
    { hasta: 90, ingreso: 0.7 },
    { hasta: 120, ingreso: 0.45 },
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
  /** Its strength (what spells must spend to absorb it; at 0 a black hole takes it and it must be rebuilt). */
  readonly solidez: number;
  /** The Sanctuary 8 room it comes from (the self-sufficient building, built in another thread). */
  readonly sala?: string;
  /** Its Sabana catalogue code, where one plays this role (Sabana master §05). */
  readonly sab?: string;
}

export const EDIFICIOS: readonly Edificio[] = [
  { id: "principal", nombre: "Edificio del santuario", papel: "principal", da: "Grados 1 → 2 → 3 (desbloquea niveles y héroes); recibe los recursos; su población inicial y algo de agua (lluvia y rocío)", coste: { energia: 400, materiaTecnica: 200 }, solidez: 3000, poblacion: 12, agua: 20, sala: "el edificio entero (exterior)", sab: "SAB-003" },
  { id: "residencias", nombre: "Residencias", papel: "tropa", da: "Población: sube el tope del ejército (como las granjas) y acoge a los recién iniciados (nivel 1)", poblacion: 12, coste: { energia: 80, biomasa: 60 }, solidez: 500, agua: -6, sala: "residencia", sab: "SAB-004" },
  { id: "campos", nombre: "Campos de cosecha", papel: "recurso", da: "Alimentos y biomasa", produce: { alimentos: 40, biomasa: 20 }, coste: { energia: 80, biomasa: 20 }, solidez: 500, agua: -12, sala: "campos para cosechar", sab: "SAB-007" },
  { id: "invernadero", nombre: "Huerto solar", papel: "recurso", da: "Energía", produce: { energia: 60 }, coste: { energia: 120, materiaTecnica: 60 }, solidez: 600, agua: -2, sab: "SAB-011" },
  { id: "taller", nombre: "Taller", papel: "recurso", da: "Materia técnica (metales, cerámicas, componentes) y reparaciones", produce: { materiaTecnica: 30 }, coste: { energia: 100, biomasa: 40 }, solidez: 700, agua: -4, sab: "SAB-009" },
  { id: "depuradora", nombre: "Gestión hídrica", papel: "recurso", da: "Agua (sistema secundario): capta lluvia y humedad, depura y recircula", coste: { energia: 120, materiaTecnica: 80 }, solidez: 700, agua: 40, sab: "SAB-012" },
  { id: "acogida", nombre: "Acogida de animales", papel: "apoyo", da: "Cuida a los animales (un ala de perros, otra de gatos); los que aprenden la transformación pasan a la Escuela de maestros (nivel 2)", coste: { energia: 160, biomasa: 80 }, solidez: 900, agua: -4, sala: "acogida de animales: perros y gatos" },
  { id: "escuela", nombre: "Escuela de maestros", papel: "tropa", conocimiento: 150, da: "Nivel 2: los maestros", coste: { energia: 220, biomasa: 80, materiaTecnica: 60 }, solidez: 1100, agua: -2 },
  { id: "vivero", nombre: "Vivero de esferas", papel: "tropa", conocimiento: 500, da: "Nivel 3: las insignias (emblemas) nacen de su esfera", coste: { energia: 320, biomasa: 120, materiaTecnica: 100 }, solidez: 1300, agua: -4 },
  { id: "nucleo", nombre: "Núcleo del guardián", papel: "defensa", conocimiento: 1000, da: "Nivel 4: el dragón y la catástrofe natural de los límites", coste: { energia: 600, materiaTecnica: 400 }, solidez: 2500 },
  { id: "salon", nombre: "Salón del grimorio", papel: "tropa", da: "Nivel 5: los jefes finales; ahí descansan y vuelven tras rendirse", coste: { energia: 180, biomasa: 40, materiaTecnica: 60 }, solidez: 1200, sala: "residencia (un aposento por residente)" },
  { id: "biblioteca", nombre: "Sala de avances", papel: "avance", da: "Conocimiento: no se gasta; al juntar más se desbloquean edificios y niveles", produce: { conocimiento: 20 }, coste: { energia: 200, materiaTecnica: 120 }, solidez: 800, agua: -1, sab: "SAB-002" },
  { id: "hospital", nombre: "Hospital", papel: "apoyo", conocimiento: 150, da: "Los rendidos descansan la mitad de tiempo", coste: { energia: 160, materiaTecnica: 80 }, solidez: 800, agua: -3, sala: "hospital", sab: "SAB-017" },
  { id: "gimnasio", nombre: "Gimnasio", papel: "apoyo", conocimiento: 80, da: "Mejora del cuerpo: los golpes del cuerpo gastan más energía (COMBATE)", coste: { energia: 140, biomasa: 40, materiaTecnica: 40 }, solidez: 700, agua: -2, sala: "gimnasio", sab: "SAB-001" },
  { id: "yoga", nombre: "Sala de yoga", papel: "apoyo", conocimiento: 80, da: "Mejora de las invocaciones: campos, proyectiles e invocaciones gastan más energía (COMBATE)", coste: { energia: 140, biomasa: 60 }, solidez: 700, agua: -1, sala: "yoga" },
];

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
  { id: "constructor", nombre: "Constructor", hace: "Construye, repara y reconstruye edificios", cuerpo: 0.5 },
  { id: "agricultor", nombre: "Agricultor", hace: "Cultiva y cosecha: más alimentos y biomasa", cuerpo: 0.4 },
  { id: "cientifico", nombre: "Científico", hace: "Investiga: más conocimiento", cuerpo: 0.2 },
  { id: "ingeniero", nombre: "Ingeniero", hace: "Fabrica y mantiene máquinas: más materia técnica", cuerpo: 0.3 },
  { id: "guerrero", nombre: "Guerrero", hace: "Combate en primera línea", cuerpo: 0.8 },
  { id: "estratega", nombre: "Estratega", hace: "Coordina: mejora a las tropas cercanas", cuerpo: 0.4 },
  { id: "medico", nombre: "Médico", hace: "Cura: los rendidos de alrededor descansan menos", cuerpo: 0.3 },
  { id: "explorador", nombre: "Explorador", hace: "Descubre el mapa y los recursos", cuerpo: 0.6 },
  { id: "piloto", nombre: "Piloto", hace: "Lleva vehículos y transporta tropas", cuerpo: 0.5 },
  { id: "simbiosis", nombre: "Especialista en simbiosis", hace: "Coopera con organismos simbióticos y BIO-001: mejora la producción y el agua", cuerpo: 0.3 },
] as const;
export type Profesion = (typeof PROFESIONES)[number]["id"];

/** How each inclination fights (our numbers): the body strikes up close, invocation reaches far. */
export const COMBATE = {
  /** Reach of each inclination (m). */
  alcanceM: { cuerpo: 2, invocacion: 14 },
  /** The training buildings: the gym strengthens the body, yoga the invocations. */
  mejora: { cuerpo: { edificio: "gimnasio", factor: 1.15 }, invocacion: { edificio: "yoga", factor: 1.15 } },
} as const;
