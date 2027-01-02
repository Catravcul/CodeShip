import { isRecord } from "@core/snapshot";
import { Grimorio } from "@modules/magia/domain/grimorio";

/**
 * The aerial sanctuary's (level 3) saved state (docs/design/partidas.md, docs/design/santuario3-escena.md): where
 * she is and how she looks, the days played and the settings. Only where she is is required; the rest, missing or
 * broken, keeps a new game's value. A game saved mid-flight or mid-lift is kept where the flight or the ride began.
 */
export const AERIAL_LEVEL = 3;
/**
 * The Santuario Marino (level 2, D61, T61): the ship full of water, the same scene as the 3 (src/nivel-escena.ts), so
 * the same state (`at.island` "entrenamiento": the ship is inside the training island's mountain).
 */
export const MARINO_LEVEL = 2;

export const AERIAL_ISLANDS = ["entrenamiento", "lanzadera", "parque", "muelle", "plataforma", "glaciar", "bioma"] as const;
export type AerialIsland = (typeof AERIAL_ISLANDS)[number];

export interface AerialState {
  /** Days since the game began (fractional; a day is 24 real minutes). */
  readonly boardDays: number;
  /** Her feet, m (the sanctuary's frame at the scale it was saved in), and the island she is on. */
  readonly at: { readonly x: number; readonly y: number; readonly z: number; readonly island: AerialIsland };
  /** Where she looks, radians. */
  readonly yaw?: number;
  /** The interior scale the game was saved at (her place is scaled back if it changed). */
  readonly k?: number;
  /** The general settings, as stored (`codeship.ajustes`). */
  readonly settings?: { readonly ajustes?: string };
  /** The training posts whose challenge she has passed (docs/design/santuario3-iniciacion.md §4). */
  readonly posts?: readonly number[];
  /** Her needs (crew/domain/crew-member.ts `snapshot`, as in level 6; Berón 2026-11-28). Missing: a new game's. */
  readonly member?: unknown;
  /**
   * The bee's cell clock and the giant bees born of it (domain/abeja-miembro.ts), as sanctuary 1 keeps its octopuses.
   * `lecciones`: only in saves from before D34 (T44: she is born knowing all; it is read and dropped).
   */
  readonly abejaK?: number;
  readonly abejas?: readonly { readonly n: number; readonly nacido: number; readonly lecciones?: readonly string[] }[];
  /** The giant insects she has surpassed (passed each one's exam at its post; T21). Missing: none yet. */
  readonly insectos?: readonly string[];
  /** Her grimorio (T23, magia/domain/grimorio.ts `snapshot`): the spells she knows and her magic energy. Missing: a new one. */
  readonly grimorio?: unknown;
  /** D110 (T88): the zone of the 3 she is in, the kingdom of the clouds or the island (src/nivel-escena.ts). Missing: by her place. */
  readonly zona?: "reino" | "isla";
  /**
   * D119 (T95): the permit to take sanctuary 3's rocket, given in the 2 once the cuartel's ten posts are passed
   * (permiso-cohete.ts). Missing: not yet (or derived from `posts`).
   */
  readonly permisoCohete?: boolean;
}

/**
 * How many giant insects she must surpass to leave sanctuary 3 for sanctuary 4: its most powerful creatures, the
 * 17 giant insects (aerial-sanctuary/data/encargados.ts; the colossal octopus and bee do not count). Berón 14:57.
 */
export const INSECTOS_A_SUPERAR = 17;

/** The levels a level-3 game opens: sanctuary 4 once every giant insect is surpassed. */
export function aerialOpens(s: unknown): number[] {
  if (!isRecord(s) || !Array.isArray(s.insectos)) return [];
  return new Set(s.insectos.filter((x) => typeof x === "string")).size >= INSECTOS_A_SUPERAR ? [4] : [];
}

const num = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

/** Why a level-3 state cannot be resumed, or undefined when it can. */
export function checkAerialState(s: unknown): string | undefined {
  if (!isRecord(s)) return "sin estado";
  if (!num(s.boardDays) || s.boardDays < 0) return "sin día";
  const a = s.at;
  if (!isRecord(a) || !num(a.x) || !num(a.y) || !num(a.z) || !AERIAL_ISLANDS.includes(a.island as AerialIsland)) return "sin el sitio de Doménica";
  if (s.settings !== undefined && !isRecord(s.settings)) return "ajustes ilegibles";
  if (s.posts !== undefined && !(Array.isArray(s.posts) && s.posts.every((n) => Number.isInteger(n) && n >= 1 && n <= 13))) return "puestos ilegibles";
  if (s.member !== undefined && !isRecord(s.member)) return "necesidades ilegibles";
  if (s.abejaK !== undefined && !num(s.abejaK)) return "celda de la abeja ilegible";
  if (s.abejas !== undefined && (!Array.isArray(s.abejas) || s.abejas.some((a) => !isRecord(a) || !num(a.n) || !num(a.nacido) || (a.lecciones !== undefined && (!Array.isArray(a.lecciones) || a.lecciones.some((x) => typeof x !== "string")))))) return "abejas ilegibles";
  if (s.insectos !== undefined && !(Array.isArray(s.insectos) && s.insectos.every((x) => typeof x === "string"))) return "insectos superados ilegibles";
  if (s.grimorio !== undefined && !Grimorio.legible(s.grimorio)) return "grimorio ilegible";
  if (s.zona !== undefined && s.zona !== "reino" && s.zona !== "isla") return "zona ilegible";
  if (s.permisoCohete !== undefined && typeof s.permisoCohete !== "boolean") return "permiso ilegible";
  return undefined;
}

/** The island's name in the saved games list. */
export const ISLAND_NAME: Readonly<Record<AerialIsland, string>> = {
  entrenamiento: "Isla de entrenamiento",
  lanzadera: "Lanzadera",
  parque: "Parque energético",
  muelle: "Muelle aéreo",
  plataforma: "Plataforma de tripulación",
  glaciar: "Glaciar",
  bioma: "Isla de las alturas",
};
