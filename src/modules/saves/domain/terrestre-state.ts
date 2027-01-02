import { isRecord } from "@core/snapshot";
import { Grimorio } from "@modules/magia/domain/grimorio";

/**
 * Sanctuary 1's (level 1) saved state (docs/design/partidas.md): where she is, the day and hour of the sanctuary, and
 * her needs (Berón 2026-11-28: saciedad, compañía y fuerza física, kept as in level 6: `CrewMember.snapshot()`, read
 * back by `restore`, which keeps a new game's value for anything missing or broken). Only where she is is required.
 */
export const TERRESTRE_LEVEL = 1;

export interface TerrestreState {
  /** Days since the game began (whole) and the hour of the sanctuary's clock (0–24). */
  readonly day: number;
  readonly hour: number;
  /** Her feet, m, and the area she is in. */
  readonly at: { readonly x: number; readonly y: number; readonly z: number; readonly area: string };
  readonly yaw?: number;
  /** The escenario `at` belongs to (levels/data/escenarios.ts). Missing: the retired glacier, whose places are not the pole's. */
  readonly escenario?: string;
  /** Her needs (crew/domain/crew-member.ts `snapshot`). */
  readonly member?: unknown;
  /** The general settings, as stored (`codeship.ajustes`). */
  readonly settings?: { readonly ajustes?: string };
  /** The initiation's steps done (data/iniciacion.ts); absent in games saved before it: initiated. */
  readonly iniciacion?: readonly string[];
  /** The octopus egg's clock and the giant octopuses born of it (domain/pulpo-miembro.ts). */
  readonly pulpoK?: number;
  readonly pulpos?: readonly { readonly n: number; readonly nacido: number; readonly lecciones: readonly string[] }[];
  /** T63 (D66–D67): the octopus left for sanctuary 2 (the two above are kept for old saves); the giant pig's clock and its members (domain/cerdo-miembro.ts). */
  readonly cerdoK?: number;
  readonly cerdos?: readonly { readonly n: number; readonly nacido: number; readonly lecciones: readonly string[] }[];
  /** The anaconda (T27, sanctuary-one/domain/anaconda.ts): her egg while there is one, her day of birth once born. */
  readonly anaconda?: { readonly huevo?: { readonly k: number; readonly seg: number }; readonly nacida?: number };
  /** The powerful ones she has surpassed in the friendly duel (T22, sanctuary-one/data/poderosos.ts). Missing: none. */
  readonly poderosos?: readonly string[];
  /** Her bond with each of them (0–1; caring for them and playing). Missing: none yet. */
  readonly vinculos?: Readonly<Record<string, number>>;
  /** Her grimorio (T23, magia/domain/grimorio.ts `snapshot`): here, the spells the powerful ones taught her (T22). */
  readonly grimorio?: unknown;
}

/**
 * Sanctuary 1's most powerful challenge (sanctuary-one/data/poderosos.ts `JEFE_S1`: the orca pod, Berón 18:02):
 * surpassing it (the last of the five, in order) opens sanctuary 2. Kept here as `INSECTOS_A_SUPERAR` is in aerial-state.ts.
 */
export const JEFE_TERRESTRE = "orcas";

/** The levels a level-1 game opens: sanctuary 2 once the orca pod is surpassed. */
export function terrestreOpens(s: unknown): number[] {
  return isRecord(s) && Array.isArray(s.poderosos) && s.poderosos.includes(JEFE_TERRESTRE) ? [2] : [];
}

const num = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

/** Why a level-1 state cannot be resumed, or undefined when it can. */
export function checkTerrestreState(s: unknown): string | undefined {
  if (!isRecord(s)) return "sin estado";
  if (!num(s.day) || s.day < 0 || !num(s.hour) || s.hour < 0 || s.hour >= 24) return "sin día ni hora";
  const a = s.at;
  if (!isRecord(a) || !num(a.x) || !num(a.y) || !num(a.z) || typeof a.area !== "string") return "sin el sitio de Doménica";
  if (s.escenario !== undefined && typeof s.escenario !== "string") return "escenario ilegible";
  if (s.member !== undefined && !isRecord(s.member)) return "necesidades ilegibles";
  if (s.settings !== undefined && !isRecord(s.settings)) return "ajustes ilegibles";
  if (s.iniciacion !== undefined && (!Array.isArray(s.iniciacion) || s.iniciacion.some((x) => typeof x !== "string"))) return "iniciación ilegible";
  if (s.pulpoK !== undefined && !num(s.pulpoK)) return "huevo de pulpo ilegible";
  if (s.cerdoK !== undefined && !num(s.cerdoK)) return "embrión de cerdo ilegible";
  if (s.cerdos !== undefined && (!Array.isArray(s.cerdos) || s.cerdos.some((p) => !isRecord(p) || !num(p.n) || !num(p.nacido) || !Array.isArray(p.lecciones)))) return "cerdos ilegibles";
  if (s.pulpos !== undefined && (!Array.isArray(s.pulpos) || s.pulpos.some((p) => !isRecord(p) || !num(p.n) || !num(p.nacido) || !Array.isArray(p.lecciones)))) return "pulpos ilegibles";
  if (s.anaconda !== undefined && (!isRecord(s.anaconda) || (s.anaconda.nacida !== undefined && !num(s.anaconda.nacida)) || (s.anaconda.huevo !== undefined && (!isRecord(s.anaconda.huevo) || !num(s.anaconda.huevo.k) || !num(s.anaconda.huevo.seg))))) return "anaconda ilegible";
  if (s.poderosos !== undefined && (!Array.isArray(s.poderosos) || s.poderosos.some((x) => typeof x !== "string"))) return "poderosos ilegibles";
  if (s.vinculos !== undefined && (!isRecord(s.vinculos) || Object.values(s.vinculos).some((v) => !num(v)))) return "vínculos ilegibles";
  if (s.grimorio !== undefined && !Grimorio.legible(s.grimorio)) return "grimorio ilegible";
  return undefined;
}
