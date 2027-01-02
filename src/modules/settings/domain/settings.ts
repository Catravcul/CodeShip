/**
 * The player's general settings (docs/design/habitaculo.md §Ajustes): opened only from a yoga mat,
 * where Doménica sits in lotus. Pure rules: defaults, the first-input guess for keyboard help,
 * and a tolerant parser for what was stored.
 */
import { DEFAULT_PRESENTATION, INTERIOR_SCALES, INTERIOR_SPACINGS, type InteriorScale, type InteriorSpacing } from "@core/presentation";
import { DETALLES_MUNDO, type DetalleMundo } from "./detalle";

/** Challenge screens as a full panel or floating over the scene like the cockpit HUD. */
export type ChallengeView = "panel" | "hud";
/** Cockpit camera the lander starts in when the pilot sits down. */
export type StartCamera = "cabina" | "exterior" | "ventral" | "trasera";
/** How the task list's «Ir» takes her there: the whole real way, or straight there (docs/design/viaje-a-una-tarea.md). */
export type TaskTravel = "viaje" | "teletransporte";
/**
 * Which vehicle's tasks the list shows (Berón, 2026-11-17): «auto» follows where she is; or the
 * Starship (nodriza), the station, the lander (módulo) or every task (docs/design/viaje-a-una-tarea.md §Ajustes de tareas).
 */
export type TaskVehicle = "auto" | "nodriza" | "estacion" | "modulo" | "todos" | "entrenamiento" | "lanzadera" | "parque" | "muelle" | "plataforma" | "glaciar" | "bioma";
/** How she is seen walking about rooms and modules: through her eyes or from behind/outside. */
export type WalkView = "primera" | "tercera";
/**
 * The trees' wooden grid in sanctuary 1 (Berón 2026-11-22: «más columnas de madera… como una rejilla… por setting para
 * irlo ajustando fácilmente»): a post and a beam every 4, 8 or 16 m, or only the corners and the levels. On the next load.
 */
export type WoodGrid = "4" | "8" | "16" | "no";
export const WOOD_GRIDS: readonly WoodGrid[] = ["4", "8", "16", "no"];
/** The grid's spacing in metres (0: none). */
export const woodGridMetres = (g: WoodGrid): number => (g === "no" ? 0 : Number(g));
/**
 * How many animals live in sanctuary 1 per person (Berón 2026-11-22: «me parece que existe una regla de que existan 3
 * por cada persona, ¿es una settings? ¿se podría incrementar a 4?»): Cold Sanctuary's 3, or more. On the next load.
 */
export type AnimalsPerPerson = "3" | "4" | "5" | "6";
export const ANIMALS_PER_PERSON: readonly AnimalsPerPerson[] = ["3", "4", "5", "6"];
/**
 * How many giant insects live inside sanctuary 3's pyramid per person (Berón 2026-12-07: «vamos a disminuir los insectos
 * gigantes… debe estar implementado como una setting… vamos a reducirlo a 1, pues parece que va lento»): 1 by default
 * (one of each species), up to 6. Sanctuary 1's animals keep their own setting. On the next load.
 */
export type InsectsPerPerson = "1" | "2" | "3" | "4" | "5" | "6";
export const INSECTS_PER_PERSON: readonly InsectsPerPerson[] = ["1", "2", "3", "4", "5", "6"];
/** How long sanctuary 1's octopus egg takes to hatch, minutes (Berón 2026-11-24: «unas 2 horas»; 1–10 to watch it). */
export type PulpoMinutes = "1" | "3" | "10" | "120";
export const PULPO_MINUTES: readonly PulpoMinutes[] = ["1", "3", "10", "120"];
/** How long sanctuary 3's honeybee in its pupa (the hollow pyramid's middle) takes from egg to adult, minutes (its sibling: the same choices). */
export type AbejaMinutes = PulpoMinutes;
export const ABEJA_MINUTES: readonly AbejaMinutes[] = PULPO_MINUTES;
/** How long sanctuary 1's giant pig takes from the embryo to birth in its nest (T63, D67; the same choices). */
export type CerdoMinutes = PulpoMinutes;
export const CERDO_MINUTES: readonly CerdoMinutes[] = PULPO_MINUTES;
/** What the first input of a session was. */
export type FirstInput = "tecla" | "toque" | "raton";

export interface GameSettings {
  /** Names of the Sun, planets and asteroids over the cockpit view. */
  readonly names: boolean;
  /** Keyboard hints («K desacopla», the controls card). */
  readonly keyboardHelp: boolean;
  /** The player set keyboard help on purpose: the first-input guess no longer applies. */
  readonly keyboardHelpChosen: boolean;
  /** The first input of the session has been seen (the guess is made once). */
  readonly firstInputSeen: boolean;
  readonly challengeView: ChallengeView;
  readonly camera: StartCamera;
  /** View on foot in rooms (bridge, cabin, ring, station). First person by default (Berón, 2026-11-14); the eye icon toggles it for the visit. */
  readonly walkView: WalkView;
  /** Synthesised alarms (ram warning, impacts). */
  readonly sound: boolean;
  /** «Ir a una tarea»: travel the real route (default) or teleport. */
  readonly taskTravel: TaskTravel;
  /** Task list's vehicle filter, in the list's own settings (the gear). «auto» by default: where she is. */
  readonly taskVehicle: TaskVehicle;
  /** Presentation layer (src/core/presentation.ts): interiors drawn 1:1 or 1,5×. Applies on the next load. */
  readonly interiorScale: InteriorScale;
  /** Presentation layer: interactables where the data put them, or spread to 2 m. Applies on the next load. */
  readonly spacing: InteriorSpacing;
  /** Sanctuary 1's wooden grid in the trees. Applies on the next load. */
  readonly woodGrid: WoodGrid;
  readonly animalsPerPerson: AnimalsPerPerson;
  readonly insectsPerPerson: InsectsPerPerson;
  readonly pulpoMinutes: PulpoMinutes;
  readonly abejaMinutes: AbejaMinutes;
  readonly cerdoMinutes: CerdoMinutes;
  /**
   * D35 (Berón 2026-12-09: «actívame el grimorio magnate… lo puedes crear como un ajuste de la página portada»): su
   * grimorio tiene todos los hechizos que existen, en todos los santuarios y en el espacio (magia/domain/grimorio.ts).
   * Al momento; una partida cargada no lo cambia (es de la portada).
   */
  readonly grimorioMagnate: boolean;
  /**
   * H4 (Berón 2026-12-15: «al igual que tenemos la opción de grimorio magnate agrega la de fondo iluminado, así lo
   * podremos ver y validar fácilmente»): el fondo marino del 2 se ve con luz plena, sin la oscuridad real. De la portada.
   */
  readonly fondoIluminado: boolean;
  /**
   * Berón 2026-12-17 («misiones-libres en modo "on" no existe orden y se puede probar/resolver cualquiera»): las misiones
   * de historia (la iniciación del glaciar, las historias del microcosmos) se hacen en cualquier orden: todos sus puntos
   * luminosos a la vez. De la portada, como el grimorio magnate.
   */
  readonly misionesLibres: boolean;
  /**
   * Berón 2026-12-27 («agrega una setting para realizar la separación o no») y 2027-01-02 («dos modelos de mundo abierto: el
   * que no renderiza interiores y el que sí lo hace»): los interiores de los edificios se dibujan siempre (sí), o no (no): en la
   * sabana, cada uno en una escena aparte, tras su puerta; en el polo del dragón y el Terreno Polar, solo los del edificio en el que
   * está. En las nubes son siempre escenas aparte. Al momento; de la portada, como el grimorio magnate.
   */
  readonly interioresUnidos: boolean;
  /**
   * Berón 2027-01-02 («colocar [las sombras] como una setting general y así puedo desactivar las sombras en todos los objetos del
   * mapa»): las sombras pintadas del mundo abierto (ninguna escena las calcula en tiempo real): las de los árboles y las nubes en
   * la sabana, las del relieve y las islas en las nubes y earth medio. Al volver a cargar; de la portada.
   */
  readonly sombras: boolean;
  /** Cuánta gente entera y cuánta planta con detalle se dibujan a la vez (detalle.ts). Al volver a cargar; de la portada. */
  readonly detalleMundo: DetalleMundo;
}

export const CHALLENGE_VIEWS: readonly ChallengeView[] = ["panel", "hud"];
export const START_CAMERAS: readonly StartCamera[] = ["cabina", "exterior", "ventral", "trasera"];
export const TASK_TRAVELS: readonly TaskTravel[] = ["viaje", "teletransporte"];
/** The choices of the space game (sanctuary 6). */
export const TASK_VEHICLES: readonly TaskVehicle[] = ["auto", "nodriza", "estacion", "modulo", "todos"];
/** The choices in sanctuary 3: its islands. */
export const ISLAND_TASK_VEHICLES: readonly TaskVehicle[] = ["auto", "entrenamiento", "lanzadera", "parque", "muelle", "plataforma", "glaciar", "bioma", "todos"];
export const WALK_VIEWS: readonly WalkView[] = ["primera", "tercera"];

export const DEFAULT_SETTINGS: GameSettings = {
  names: true,
  keyboardHelp: true,
  keyboardHelpChosen: false,
  firstInputSeen: false,
  challengeView: "panel",
  camera: "cabina",
  walkView: "primera",
  sound: true,
  taskTravel: "viaje",
  taskVehicle: "auto",
  interiorScale: DEFAULT_PRESENTATION.interiorScale,
  spacing: DEFAULT_PRESENTATION.spacing,
  woodGrid: "4",
  animalsPerPerson: "5",
  insectsPerPerson: "1",
  pulpoMinutes: "3",
  abejaMinutes: "3",
  cerdoMinutes: "3",
  grimorioMagnate: false,
  fondoIluminado: false,
  misionesLibres: false,
  interioresUnidos: true,
  sombras: true,
  detalleMundo: "normal",
};

/**
 * Whether keyboard hints start on: yes on a device without touch, no on a touch device; the first
 * input of the session overrides the guess (a key or a mouse click means a keyboard is at hand).
 */
export function initialKeyboardHelp(env: { touchCapable: boolean; firstInput?: FirstInput }): boolean {
  if (env.firstInput) return env.firstInput !== "toque";
  return !env.touchCapable;
}

/** The first input of the session: sets keyboard help unless the player chose it. Later inputs change nothing. */
export function noteFirstInput(s: GameSettings, input: FirstInput): GameSettings {
  if (s.firstInputSeen) return s;
  return { ...s, firstInputSeen: true, keyboardHelp: s.keyboardHelpChosen ? s.keyboardHelp : initialKeyboardHelp({ touchCapable: true, firstInput: input }) };
}

/** A player's change. Setting keyboard help marks it as chosen. */
export function changeSetting<K extends keyof GameSettings>(s: GameSettings, key: K, value: GameSettings[K]): GameSettings {
  return { ...s, [key]: value, ...(key === "keyboardHelp" ? { keyboardHelpChosen: true } : {}) };
}

export function serializeSettings(s: GameSettings): string {
  const { firstInputSeen: _seen, ...kept } = s;
  return JSON.stringify(kept);
}

const bool = (v: unknown, d: boolean) => (typeof v === "boolean" ? v : d);
const oneOf = <T extends string>(v: unknown, list: readonly T[], d: T): T => (list.includes(v as T) ? (v as T) : d);

/**
 * Settings from storage (JSON or nothing). Unknown or malformed values fall back to the defaults.
 * `legacyChallengeView` is the older «codeship.retos-ui» preference ("compacta" | "panel").
 */
export function parseSettings(raw: string | null, env: { touchCapable: boolean; legacyChallengeView?: string | null }): GameSettings {
  let o: Record<string, unknown> | null = null;
  try {
    const v = raw ? JSON.parse(raw) : null;
    if (v && typeof v === "object") o = v as Record<string, unknown>;
  } catch {
    o = null;
  }
  const legacy = env.legacyChallengeView === "compacta" ? "hud" : "panel";
  const chosen = o ? bool(o.keyboardHelpChosen, false) : false;
  return {
    names: bool(o?.names, DEFAULT_SETTINGS.names),
    keyboardHelp: chosen ? bool(o?.keyboardHelp, true) : initialKeyboardHelp({ touchCapable: env.touchCapable }),
    keyboardHelpChosen: chosen,
    // A stored choice is final; without one the first input of this session still decides.
    firstInputSeen: chosen,
    challengeView: o ? oneOf(o.challengeView, CHALLENGE_VIEWS, legacy) : legacy,
    camera: oneOf(o?.camera, START_CAMERAS, DEFAULT_SETTINGS.camera),
    walkView: oneOf(o?.walkView, WALK_VIEWS, DEFAULT_SETTINGS.walkView),
    sound: bool(o?.sound, DEFAULT_SETTINGS.sound),
    taskTravel: oneOf(o?.taskTravel, TASK_TRAVELS, DEFAULT_SETTINGS.taskTravel),
    taskVehicle: oneOf(o?.taskVehicle, [...TASK_VEHICLES, ...ISLAND_TASK_VEHICLES], DEFAULT_SETTINGS.taskVehicle),
    interiorScale: oneOf(o?.interiorScale, INTERIOR_SCALES, DEFAULT_SETTINGS.interiorScale),
    spacing: oneOf(o?.spacing, INTERIOR_SPACINGS, DEFAULT_SETTINGS.spacing),
    woodGrid: oneOf(o?.woodGrid, WOOD_GRIDS, DEFAULT_SETTINGS.woodGrid),
    animalsPerPerson: oneOf(o?.animalsPerPerson, ANIMALS_PER_PERSON, DEFAULT_SETTINGS.animalsPerPerson),
    insectsPerPerson: oneOf(o?.insectsPerPerson, INSECTS_PER_PERSON, DEFAULT_SETTINGS.insectsPerPerson),
    pulpoMinutes: oneOf(o?.pulpoMinutes, PULPO_MINUTES, DEFAULT_SETTINGS.pulpoMinutes),
    abejaMinutes: oneOf(o?.abejaMinutes, ABEJA_MINUTES, DEFAULT_SETTINGS.abejaMinutes),
    cerdoMinutes: oneOf(o?.cerdoMinutes, CERDO_MINUTES, DEFAULT_SETTINGS.cerdoMinutes),
    grimorioMagnate: bool(o?.grimorioMagnate, DEFAULT_SETTINGS.grimorioMagnate),
    fondoIluminado: bool(o?.fondoIluminado, DEFAULT_SETTINGS.fondoIluminado),
    misionesLibres: bool(o?.misionesLibres, DEFAULT_SETTINGS.misionesLibres),
    interioresUnidos: bool(o?.interioresUnidos, DEFAULT_SETTINGS.interioresUnidos),
    sombras: bool(o?.sombras, DEFAULT_SETTINGS.sombras),
    detalleMundo: oneOf(o?.detalleMundo, DETALLES_MUNDO, DEFAULT_SETTINGS.detalleMundo),
  };
}
