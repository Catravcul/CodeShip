import { CREW_TUNING } from "../domain/crew-member";

/**
 * The player's needs as the HUD corner shows them (Berón 2026-11-28: «una ui para ver al jugador y sus stats de
 * hambre, compañía y fuerza física»; docs/design/hud.md). Read from `CrewMember` (crew/domain/crew-member.ts), the
 * same needs the challenges' rewards move (sanctuary-one/application/challenges.ts `applyReward`).
 */
export interface NeedsSource {
  readonly satiety: number;
  readonly loneliness: number;
  readonly fitness: number;
  /** Her injuries (medical/domain/health.ts: K4, an animal's blow): a «Salud» line appears while she has one. */
  readonly health?: { readonly burden: number };
}

export type NeedId = "hambre" | "compania" | "fuerza" | "salud";

export interface NeedLine {
  readonly id: NeedId;
  readonly label: string;
  /** 0–100, rounded. */
  readonly pct: number;
  /** Time to do something about it (the HUD colours it). */
  readonly low: boolean;
  /** What it means when low, in a few words. */
  readonly note: string;
}

/** Company and strength are low below this share (hunger has its own threshold, CREW_TUNING.hungryBelow). */
const LOW = 1 / 3;
const pct = (v: number) => Math.round(Math.min(1, Math.max(0, v)) * 100);

export function needsReadout(c: NeedsSource): NeedLine[] {
  const b = c.health?.burden ?? 0;
  const salud: NeedLine[] = b > 0 ? [{ id: "salud", label: "Salud", pct: pct(1 - b), low: true, note: "herida: cúrala en el hospital" }] : [];
  return [
    ...salud,
    { id: "hambre", label: "Saciedad", pct: pct(c.satiety), low: c.satiety < CREW_TUNING.hungryBelow, note: "tiene hambre" },
    { id: "compania", label: "Compañía", pct: pct(1 - c.loneliness), low: 1 - c.loneliness < LOW, note: "se siente sola" },
    { id: "fuerza", label: "Fuerza física", pct: pct(c.fitness), low: c.fitness < LOW, note: "débil" },
  ];
}

/** A key that changes only in 5 % steps (or when a need turns low): the HUD redraws only then. */
export function needsKey(c: NeedsSource): string {
  return needsReadout(c)
    .map((n) => `${Math.round(n.pct / 5)}${n.low ? "!" : ""}`)
    .join(",");
}
