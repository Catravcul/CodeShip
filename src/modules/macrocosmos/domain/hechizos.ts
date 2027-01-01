import type { Nivel, Profesion, Recurso } from "../data/ejercito";
import { APRENDE, TRANSFORMACION, FORMA_LIBERADA, HECHIZOS_DE_GUARDIAN, HECHIZOS_DE_HEROE, HECHIZOS_DE_JEFE, HECHIZO_DE_INSIGNIA, type EfectoHechizo } from "../data/hechizos";
import { OFICIOS } from "../data/partida";
import { guardianesDe, santuarioGuerra } from "../data/santuarios-guerra";

/**
 * The war's spells (data/hechizos.ts; docs/design/macrocosmos.md §4.2): who is born with which, and what a spell leaves on
 * those it reaches. Pure: the match (partida.ts `lanzar`) says where it lands and on whom.
 */

/** The spells a role gives at that level of role, beside whatever else one knows: the adept's, its sanctuary's sphere. */
export function hechizosDeRol(santuario: string, rol: Profesion, n: number): readonly string[] {
  const s = santuarioGuerra(santuario);
  return s && rol === "adepto" && n >= OFICIOS.adepto.esfera ? [`esfera-${s.esfera}`] : [];
}

/** What everyone of a line of the army knows, whatever their level and role: the masters, to turn into their animal and back. */
export const hechizosDeLinea = (quien: Nivel | "heroe"): readonly string[] => (quien === 2 ? [TRANSFORMACION] : []);

/** What sets someone apart from the rest (data/hechizos.ts `APRENDE`), that the hero, or whoever joined as that line of the army, knows at that level: none for the residents. */
export function especialesDe(santuario: string, quien: Nivel | "heroe", jefe: number, n: Nivel): readonly string[] {
  const s = santuarioGuerra(santuario);
  const sabe = (suyos: readonly string[] | undefined, niveles: readonly number[]) => (suyos ?? []).filter((_, i) => n >= (niveles[i] ?? Infinity));
  if (quien === "heroe") return sabe(HECHIZOS_DE_HEROE[santuario], APRENDE.heroe);
  if (quien === 3) return sabe([HECHIZO_DE_INSIGNIA[s?.insignias[jefe]?.especie ?? ""] ?? []].flat(), APRENDE.insignia);
  if (quien === 4) return sabe(HECHIZOS_DE_GUARDIAN[(s && guardianesDe(s)[jefe])?.modelo ?? ""], APRENDE.guardian);
  if (quien === 5) return sabe(HECHIZOS_DE_JEFE[s?.jefes?.[jefe]?.modelo ?? ""], APRENDE.jefe);
  return [];
}

/** Why a spell cannot be cast now: not its own, resting, worn out, silenced, still cooling, too far, or a resource short. */
export type MotivoHechizo = "no" | "descansa" | "cansada" | "calla" | "enfria" | "lejos" | Recurso;

/** What spells have left on someone, each until that second of the match. */
export interface Hechizado {
  /** It walks at this share of its pace (0: held where it stands). */
  frenada?: { readonly hasta: number; readonly paso: number };
  /** It can neither strike nor cast. */
  callada?: number;
  /** It feels only this share of what hits it. */
  abrigo?: { readonly hasta: number; readonly siente: number };
  /** Somebody of its own beside it cheers it on: it walks and spends this many times as much. */
  animada?: readonly { readonly hasta: number; readonly paso: number; readonly fuerza: number }[];
  /** Its blows and spells spend this many times more. */
  furia?: { readonly hasta: number; readonly fuerza: number };
  /**
   * A final boss in its freed form (its passive spell, `FORMA_LIBERADA`): its powers doubled, until the fight is over
   * and its energy is whole again.
   */
  liberado?: boolean;
}

export const pasoDe = (u: Hechizado, t: number): number => (u.frenada && t < u.frenada.hasta ? u.frenada.paso : 1) * animo(u, t, "paso");
export const callada = (u: Hechizado, t: number): boolean => t < (u.callada ?? 0);
export const sienteDe = (u: Hechizado, t: number): number => (u.abrigo && t < u.abrigo.hasta ? u.abrigo.siente : 1);
export const furiaDe = (u: Hechizado, t: number): number => (u.furia && t < u.furia.hasta ? u.furia.fuerza : 1) * animo(u, t, "fuerza") * (u.liberado ? FORMA_LIBERADA.poder : 1);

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

/** Cheered on: of several at once, the best of each, and no more (they do not add up); each ends at its own time. */
export function anima(u: Hechizado, ef: EfectoHechizo, t: number): void {
  if (!ef.anima) return;
  const { s, paso = 1, fuerza = 1 } = ef.anima;
  u.animada = [...(u.animada ?? []).filter((a) => t < a.hasta && !(a.paso === paso && a.fuerza === fuerza)), { hasta: t + s, paso, fuerza }];
}
/** How much of that it has now. */
const animo = (u: Hechizado, t: number, que: "paso" | "fuerza"): number => (u.animada ?? []).reduce((n, a) => (t < a.hasta ? Math.max(n, a[que]) : n), 1);

/** Nothing of it is left on who gives up and goes home. */
export function limpia(u: Hechizado): void {
  u.frenada = undefined;
  u.callada = undefined;
  u.abrigo = undefined;
  u.furia = undefined;
  u.animada = undefined;
  u.liberado = undefined;
}
