import { isRecord } from "@core/snapshot";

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
  /** Her needs (crew/domain/crew-member.ts `snapshot`). */
  readonly member?: unknown;
  /** The general settings, as stored (`codeship.ajustes`). */
  readonly settings?: { readonly ajustes?: string };
  /** The initiation's steps done (data/iniciacion.ts); absent in games saved before it: initiated. */
  readonly iniciacion?: readonly string[];
  /** The octopus egg's clock and the giant octopuses born of it (domain/pulpo-miembro.ts). */
  readonly pulpoK?: number;
  readonly pulpos?: readonly { readonly n: number; readonly nacido: number; readonly lecciones: readonly string[] }[];
}

const num = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

/** Why a level-1 state cannot be resumed, or undefined when it can. */
export function checkTerrestreState(s: unknown): string | undefined {
  if (!isRecord(s)) return "sin estado";
  if (!num(s.day) || s.day < 0 || !num(s.hour) || s.hour < 0 || s.hour >= 24) return "sin día ni hora";
  const a = s.at;
  if (!isRecord(a) || !num(a.x) || !num(a.y) || !num(a.z) || typeof a.area !== "string") return "sin el sitio de Doménica";
  if (s.member !== undefined && !isRecord(s.member)) return "necesidades ilegibles";
  if (s.settings !== undefined && !isRecord(s.settings)) return "ajustes ilegibles";
  if (s.iniciacion !== undefined && (!Array.isArray(s.iniciacion) || s.iniciacion.some((x) => typeof x !== "string"))) return "iniciación ilegible";
  if (s.pulpoK !== undefined && !num(s.pulpoK)) return "huevo de pulpo ilegible";
  if (s.pulpos !== undefined && (!Array.isArray(s.pulpos) || s.pulpos.some((p) => !isRecord(p) || !num(p.n) || !num(p.nacido) || !Array.isArray(p.lecciones)))) return "pulpos ilegibles";
  return undefined;
}
