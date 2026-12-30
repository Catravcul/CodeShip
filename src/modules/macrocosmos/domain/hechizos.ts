import type { Nivel, Profesion, Recurso } from "../data/ejercito";
import { FORMA_LIBERADA, HECHIZOS_DE_HEROE, HECHIZOS_DE_JEFE, type EfectoHechizo } from "../data/hechizos";
import { OFICIOS } from "../data/partida";
import { santuarioGuerra } from "../data/santuarios-guerra";

/**
 * The war's spells (data/hechizos.ts; docs/design/macrocosmos.md §4.2): who is born with which, and what a spell leaves on
 * those it reaches. Pure: the match (partida.ts `lanzar`) says where it lands and on whom.
 */

/** The spells a role gives at that level of role, beside whatever else one knows: the adept's, its sanctuary's sphere. */
export function hechizosDeRol(santuario: string, rol: Profesion, n: number): readonly string[] {
  const s = santuarioGuerra(santuario);
  return s && rol === "adepto" && n >= OFICIOS.adepto.esfera ? [`esfera-${s.esfera}`] : [];
}

/** Those a hero of that sanctuary knows at that level: one more with each, from the second. */
export const hechizosDeHeroe = (santuario: string, n: Nivel): readonly string[] => (HECHIZOS_DE_HEROE[santuario] ?? []).slice(0, n - 1);

/** Those a Wendigo of that sanctuary knows at that level: its five, one with each from the second to the sixth. */
export const hechizosDeJefe = (santuario: string, jefe: number, n: Nivel): readonly string[] =>
  (HECHIZOS_DE_JEFE[santuarioGuerra(santuario)?.jefes?.[jefe]?.modelo ?? ""] ?? []).slice(0, n - 1);

/** Why a spell cannot be cast now: not its own, resting, silenced, still cooling, too far, or a resource short. */
export type MotivoHechizo = "no" | "descansa" | "calla" | "enfria" | "lejos" | Recurso;

/** What spells have left on someone, each until that second of the match. */
export interface Hechizado {
  /** It walks at this share of its pace (0: held where it stands). */
  frenada?: { readonly hasta: number; readonly paso: number };
  /** It can neither strike nor cast. */
  callada?: number;
  /** It feels only this share of what hits it. */
  abrigo?: { readonly hasta: number; readonly siente: number };
  /** Its blows and spells spend this many times more. */
  furia?: { readonly hasta: number; readonly fuerza: number };
  /**
   * A final boss in its freed form (its passive spell, `FORMA_LIBERADA`): its powers doubled, until the fight is over
   * and its energy is whole again.
   */
  liberado?: boolean;
}

export const pasoDe = (u: Hechizado, t: number): number => (u.frenada && t < u.frenada.hasta ? u.frenada.paso : 1);
export const callada = (u: Hechizado, t: number): boolean => t < (u.callada ?? 0);
export const sienteDe = (u: Hechizado, t: number): number => (u.abrigo && t < u.abrigo.hasta ? u.abrigo.siente : 1);
export const furiaDe = (u: Hechizado, t: number): number => (u.furia && t < u.furia.hasta ? u.furia.fuerza : 1) * (u.liberado ? FORMA_LIBERADA.poder : 1);

/** What a spell leaves on a rival it reaches: slowed and silenced (of two that hold it, the harder; of two as hard, the longer). */
export function embruja(u: Hechizado, ef: EfectoHechizo, t: number): void {
  if (ef.frena) {
    const ya = u.frenada && t < u.frenada.hasta ? u.frenada : undefined;
    if (!ya || ef.frena.paso < ya.paso || (ef.frena.paso === ya.paso && t + ef.frena.s > ya.hasta)) u.frenada = { hasta: t + ef.frena.s, paso: ef.frena.paso };
  }
  if (ef.calla) u.callada = Math.max(u.callada ?? 0, t + ef.calla);
}

/** What it leaves on one of its own: sheltered (of two shelters, the stronger; of two as strong, the longer). */
export function abriga(u: Hechizado, ef: EfectoHechizo, t: number): void {
  if (!ef.abriga) return;
  const { s, siente } = ef.abriga;
  const ya = u.abrigo && t < u.abrigo.hasta ? u.abrigo : undefined;
  if (!ya || siente < ya.siente || (siente === ya.siente && t + s > ya.hasta)) u.abrigo = { hasta: t + s, siente };
}

/** Nothing of it is left on who gives up and goes home. */
export function limpia(u: Hechizado): void {
  u.frenada = undefined;
  u.callada = undefined;
  u.abrigo = undefined;
  u.furia = undefined;
  u.liberado = undefined;
}
