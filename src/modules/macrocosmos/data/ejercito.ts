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
 * energía (sun first: spells, recruiting, building), alimentos (food) and conocimiento (research). Water is a SECONDARY
 * system (AGUA below), not a currency. The population cap is a separate count raised by the Residencias (SAB-004), like
 * the farms of the genre; citizens are never consumable resources.
 */
export const RECURSOS = ["biomasa", "materiaTecnica", "energia", "alimentos", "conocimiento"] as const;
export type Recurso = (typeof RECURSOS)[number];
export type Recursos = Readonly<Record<Recurso, number>>;
/** A price: any of the five resources (missing = 0). */
export type Precio = Readonly<Partial<Record<Recurso, number>>>;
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
  /** The building that trains them (EDIFICIOS id). */
  readonly edificio: string;
  /** The main building's tier and the research tier they need. */
  readonly grado: Grado;
  readonly avance: 0 | 1 | 2 | 3;
  readonly coste: Coste;
  /** Their energy (what a friendly spell spends; at 0 they give up) and how long they rest before coming back (s). */
  readonly energia: number;
  readonly reposoS: number;
  /** How many a side may have at once (undefined: only the population cap limits them). */
  readonly tope?: number;
}

export const NIVELES: readonly NivelGuerrero[] = [
  { nivel: 1, nombre: "Fauna en forma humana", quienes: "los animales de la fauna del santuario, con forma humana", edificio: "acogida", grado: 1, avance: 0, coste: { energia: 60, alimentos: 20, poblacion: 1 }, energia: 100, reposoS: 20 },
  { nivel: 2, nombre: "Maestros", quienes: "los maestros de cada santuario (las especies explotadas y sus maestros)", edificio: "escuela", grado: 2, avance: 1, coste: { energia: 140, alimentos: 40, conocimiento: 40, poblacion: 3 }, energia: 260, reposoS: 35 },
  { nivel: 3, nombre: "Emblemas", quienes: "los emblemas nacidos de su esfera (el cerdo, la abeja, el cangrejo herradura…), en forma animal", edificio: "vivero", grado: 3, avance: 2, coste: { energia: 280, biomasa: 120, conocimiento: 80, poblacion: 5 }, energia: 600, reposoS: 60 },
  { nivel: 4, nombre: "Guardianes y barreras", quienes: "el guardián (criatura dracónica o dinosaurio; más adelante, un gigante elemental del tema del santuario) y su barrera natural o artificial", edificio: "nucleo", grado: 3, avance: 3, coste: { energia: 600, materiaTecnica: 400, conocimiento: 160, poblacion: 8 }, energia: 1500, reposoS: 120, tope: 1 },
  { nivel: 5, nombre: "Héroes", quienes: "personajes de apariencia compleja, no gigantes (el primero, el Wendigo de 3 m)", edificio: "salon", grado: 1, avance: 0, coste: { energia: 425, materiaTecnica: 100, conocimiento: 60, poblacion: 5 }, energia: 900, reposoS: 90, tope: 3 },
];

/** The heroes: the first one costs only its population; the 2nd needs the main building at tier 2, the 3rd at tier 3. */
export const HEROES = {
  primeroGratis: true,
  gradoPorHeroe: [1, 2, 3] as readonly Grado[],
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
  readonly produce?: Precio;
  /** Population cap it adds (the Residencias, like the genre's farms). */
  readonly poblacion?: number;
  /** Water per minute it supplies (+) or needs (−): the secondary system. */
  readonly agua?: number;
  readonly coste: Precio;
  /** Its strength (what spells must spend to absorb it; at 0 a black hole takes it and it must be rebuilt). */
  readonly solidez: number;
  /** The Sanctuary 8 room it comes from (the self-sufficient building, built in another thread). */
  readonly sala?: string;
  /** Its Sabana catalogue code, where one plays this role (Sabana master §05). */
  readonly sab?: string;
}

export const EDIFICIOS: readonly Edificio[] = [
  { id: "principal", nombre: "Edificio del santuario", papel: "principal", da: "Grados 1 → 2 → 3 (desbloquea niveles y héroes); recibe los recursos; su población inicial y algo de agua (lluvia y rocío)", coste: { energia: 400, materiaTecnica: 200 }, solidez: 3000, poblacion: 12, agua: 20, sala: "el edificio entero (exterior)", sab: "SAB-003" },
  { id: "residencias", nombre: "Residencias", papel: "recurso", da: "Población: sube el tope del ejército (como las granjas)", poblacion: 12, coste: { energia: 80, biomasa: 60 }, solidez: 500, agua: -6, sala: "residencia", sab: "SAB-004" },
  { id: "campos", nombre: "Campos de cosecha", papel: "recurso", da: "Alimentos y biomasa", produce: { alimentos: 40, biomasa: 20 }, coste: { energia: 80, biomasa: 20 }, solidez: 500, agua: -12, sala: "campos para cosechar", sab: "SAB-007" },
  { id: "invernadero", nombre: "Huerto solar", papel: "recurso", da: "Energía", produce: { energia: 60 }, coste: { energia: 120, materiaTecnica: 60 }, solidez: 600, agua: -2, sab: "SAB-011" },
  { id: "taller", nombre: "Taller", papel: "recurso", da: "Materia técnica (metales, cerámicas, componentes) y reparaciones", produce: { materiaTecnica: 30 }, coste: { energia: 100, biomasa: 40 }, solidez: 700, agua: -4, sab: "SAB-009" },
  { id: "depuradora", nombre: "Gestión hídrica", papel: "recurso", da: "Agua (sistema secundario): capta lluvia y humedad, depura y recircula", coste: { energia: 120, materiaTecnica: 80 }, solidez: 700, agua: 40, sab: "SAB-012" },
  { id: "acogida", nombre: "Acogida de animales", papel: "tropa", da: "Nivel 1: la fauna en forma humana (un ala de perros, otra de gatos)", coste: { energia: 160, biomasa: 80 }, solidez: 900, agua: -4, sala: "acogida de animales: perros y gatos" },
  { id: "escuela", nombre: "Escuela de maestros", papel: "tropa", da: "Nivel 2: los maestros", coste: { energia: 220, biomasa: 80, materiaTecnica: 60 }, solidez: 1100, agua: -2 },
  { id: "vivero", nombre: "Vivero de esferas", papel: "tropa", da: "Nivel 3: los emblemas nacen de su esfera", coste: { energia: 320, biomasa: 120, materiaTecnica: 100 }, solidez: 1300, agua: -4 },
  { id: "nucleo", nombre: "Núcleo del guardián", papel: "defensa", da: "Nivel 4: el guardián y la barrera del santuario", coste: { energia: 600, materiaTecnica: 400 }, solidez: 2500 },
  { id: "salon", nombre: "Salón del grimorio", papel: "tropa", da: "Nivel 5: los héroes; ahí descansan y vuelven tras rendirse", coste: { energia: 180, biomasa: 40, materiaTecnica: 60 }, solidez: 1200, sala: "residencia (un aposento por residente)" },
  { id: "biblioteca", nombre: "Sala de avances", papel: "avance", da: "Conocimiento y avances 1 → 2 → 3 (investigación)", produce: { conocimiento: 20 }, coste: { energia: 200, materiaTecnica: 120 }, solidez: 800, agua: -1, sab: "SAB-002" },
  { id: "hospital", nombre: "Hospital", papel: "apoyo", da: "Los rendidos descansan la mitad de tiempo", coste: { energia: 160, materiaTecnica: 80 }, solidez: 800, agua: -3, sala: "hospital", sab: "SAB-017" },
  { id: "gimnasio", nombre: "Gimnasio", papel: "apoyo", da: "Mejora del cuerpo: +energía de las tropas", coste: { energia: 140, biomasa: 40, materiaTecnica: 40 }, solidez: 700, agua: -2, sala: "gimnasio", sab: "SAB-001" },
  { id: "yoga", nombre: "Sala de yoga", papel: "apoyo", da: "Mejora de hechizos: los soplos amistosos gastan más energía", coste: { energia: 140, biomasa: 60 }, solidez: 700, agua: -1, sala: "yoga" },
];

/** What each research tier costs (conocimiento is the research resource). */
export const AVANCES: readonly Precio[] = [
  { conocimiento: 100, energia: 100 },
  { conocimiento: 250, energia: 200 },
  { conocimiento: 500, energia: 400, materiaTecnica: 150 },
];

export const nivel = (n: Nivel): NivelGuerrero => NIVELES.find((v) => v.nivel === n)!;
export const edificio = (id: string): Edificio | undefined => EDIFICIOS.find((e) => e.id === id);
