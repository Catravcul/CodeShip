/**
 * EL MACROCOSMOS: EL EJÉRCITO Y SUS EDIFICIOS (Berón 2026-12-17 21:03; diseño en docs/design/macrocosmos.md).
 * «En el macrocosmos será como warcraft, se vuelve un juego en que se debe construir un ejército y derrumbar al
 * contrincante… en modo juego… con hechizos dejan al contrincante sin energía de forma amigable y les destruyen las
 * edificaciones». La forma del género (recursos, tope de sustento con manutención, niveles que se desbloquean con el
 * edificio principal y los avances, tope de héroes) es la de los juegos de estrategia en tiempo real; los nombres, los
 * números y las criaturas son nuestros. Todo en datos: cambiar un nivel, un coste o un edificio es tocar una línea.
 */

/** The three resources: energía (the plants and the sun; spells and buildings), materiales (wood, stone), sustento (food: the army's cap). */
export type Recurso = "energia" | "materiales" | "sustento";
export interface Coste {
  readonly energia: number;
  readonly materiales: number;
  /** Sustento it takes from the cap while it lives (its upkeep). */
  readonly sustento: number;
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
  /** How many a side may have at once (undefined: only the sustento cap limits them). */
  readonly tope?: number;
}

export const NIVELES: readonly NivelGuerrero[] = [
  { nivel: 1, nombre: "Fauna en forma humana", quienes: "los animales de la fauna del santuario, con forma humana", edificio: "acogida", grado: 1, avance: 0, coste: { energia: 60, materiales: 0, sustento: 1 }, energia: 100, reposoS: 20 },
  { nivel: 2, nombre: "Maestros", quienes: "los maestros de cada santuario (las especies explotadas y sus maestros)", edificio: "escuela", grado: 2, avance: 1, coste: { energia: 140, materiales: 40, sustento: 3 }, energia: 260, reposoS: 35 },
  { nivel: 3, nombre: "Emblemas", quienes: "los emblemas nacidos de su esfera (el cerdo, la abeja, el cangrejo herradura…), en forma animal", edificio: "vivero", grado: 3, avance: 2, coste: { energia: 280, materiales: 120, sustento: 5 }, energia: 600, reposoS: 60 },
  { nivel: 4, nombre: "Guardianes y barreras", quienes: "el guardián (criatura dracónica o dinosaurio; más adelante, un gigante elemental del tema del santuario) y su barrera natural o artificial", edificio: "nucleo", grado: 3, avance: 3, coste: { energia: 600, materiales: 400, sustento: 8 }, energia: 1500, reposoS: 120, tope: 1 },
  { nivel: 5, nombre: "Héroes", quienes: "personajes de apariencia compleja, no gigantes (el primero, el Wendigo de 3 m)", edificio: "salon", grado: 1, avance: 0, coste: { energia: 425, materiales: 100, sustento: 5 }, energia: 900, reposoS: 90, tope: 3 },
];

/** The heroes: the first one costs only its sustento; the 2nd needs the main building at tier 2, the 3rd at tier 3. */
export const HEROES = {
  primeroGratis: true,
  gradoPorHeroe: [1, 2, 3] as readonly Grado[],
  lista: [{ id: "wendigo", nombre: "El Wendigo", santuario: 1, altoM: 3, especie: "wendigo" }],
} as const;

/** The sustento cap and its upkeep: above each step, energy income is cut (an army too big costs the economy). */
export const SUSTENTO = {
  tope: 120,
  tramos: [
    { hasta: 60, ingreso: 1 },
    { hasta: 90, ingreso: 0.7 },
    { hasta: 120, ingreso: 0.45 },
  ],
} as const;

export type Papel = "principal" | "recurso" | "tropa" | "avance" | "apoyo" | "defensa";
export interface Edificio {
  readonly id: string;
  readonly nombre: string;
  readonly papel: Papel;
  /** What it gives (per minute) or what it does. */
  readonly da: string;
  readonly produce?: Partial<Record<Recurso, number>>;
  /** Sustento cap it adds. */
  readonly sustento?: number;
  readonly coste: Omit<Coste, "sustento">;
  /** Its strength (what spells must spend to absorb it; at 0 a black hole takes it and it must be rebuilt). */
  readonly solidez: number;
  /** The Sanctuary 8 room it comes from (the self-sufficient building, built in another thread). */
  readonly sala?: string;
}

export const EDIFICIOS: readonly Edificio[] = [
  { id: "principal", nombre: "Edificio del santuario", papel: "principal", da: "Grados 1 → 2 → 3 (desbloquea niveles y héroes); recibe la energía", coste: { energia: 400, materiales: 200 }, solidez: 3000, sustento: 12, sala: "el edificio entero (exterior)" },
  { id: "campos", nombre: "Campos de cosecha", papel: "recurso", da: "Sustento para el ejército", sustento: 12, coste: { energia: 80, materiales: 40 }, solidez: 500, sala: "campos para cosechar" },
  { id: "invernadero", nombre: "Huerto solar", papel: "recurso", da: "Energía", produce: { energia: 60 }, coste: { energia: 120, materiales: 60 }, solidez: 600 },
  { id: "taller", nombre: "Taller", papel: "recurso", da: "Materiales (madera, piedra) y reparaciones", produce: { materiales: 30 }, coste: { energia: 100, materiales: 0 }, solidez: 700 },
  { id: "acogida", nombre: "Acogida de animales", papel: "tropa", da: "Nivel 1: la fauna en forma humana (un ala de perros, otra de gatos)", coste: { energia: 160, materiales: 80 }, solidez: 900, sala: "acogida de animales: perros y gatos" },
  { id: "escuela", nombre: "Escuela de maestros", papel: "tropa", da: "Nivel 2: los maestros", coste: { energia: 220, materiales: 140 }, solidez: 1100 },
  { id: "vivero", nombre: "Vivero de esferas", papel: "tropa", da: "Nivel 3: los emblemas nacen de su esfera", coste: { energia: 320, materiales: 220 }, solidez: 1300 },
  { id: "nucleo", nombre: "Núcleo del guardián", papel: "defensa", da: "Nivel 4: el guardián y la barrera del santuario", coste: { energia: 600, materiales: 400 }, solidez: 2500 },
  { id: "salon", nombre: "Salón del grimorio", papel: "tropa", da: "Nivel 5: los héroes; ahí descansan y vuelven tras rendirse", coste: { energia: 180, materiales: 100 }, solidez: 1200, sala: "residencia (un aposento por residente)" },
  { id: "biblioteca", nombre: "Sala de avances", papel: "avance", da: "Avances 1 → 2 → 3 (investigación)", coste: { energia: 200, materiales: 120 }, solidez: 800 },
  { id: "hospital", nombre: "Hospital", papel: "apoyo", da: "Los rendidos descansan la mitad de tiempo", coste: { energia: 160, materiales: 80 }, solidez: 800, sala: "hospital" },
  { id: "gimnasio", nombre: "Gimnasio", papel: "apoyo", da: "Mejora de fuerza: +energía de las tropas", coste: { energia: 140, materiales: 80 }, solidez: 700, sala: "gimnasio" },
  { id: "yoga", nombre: "Sala de yoga", papel: "apoyo", da: "Mejora de hechizos: los soplos amistosos gastan más energía", coste: { energia: 140, materiales: 60 }, solidez: 700, sala: "yoga" },
];

export const nivel = (n: Nivel): NivelGuerrero => NIVELES.find((v) => v.nivel === n)!;
export const edificio = (id: string): Edificio | undefined => EDIFICIOS.find((e) => e.id === id);
