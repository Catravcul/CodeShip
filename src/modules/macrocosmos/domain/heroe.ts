import type { Grado, Nivel, Precio, Recurso } from "../data/ejercito";
import { HEROE, NEVAEH, actividad } from "../data/heroes";

/** A training asked for, and the building it is done in. */
export interface Formacion {
  /** That building (or Nevaeh, by her `id`). */
  readonly edificio: number;
  readonly actividad: string;
  /** What it cost, given back if it is not finished. */
  readonly pagado: Precio;
  /** The outsider hired to give it (data/externos.ts), paid with it; none, one of the side's own, or Nevaeh. */
  readonly externo?: string;
}

/** What everyone of a side has lived (partida.ts `UnidadGuerra.heroe`, `.secundario`, `.miembro`): all of them grow (data/heroes.ts). */
export interface Heroe {
  /** Its human's id (`HUMANOS_HEROE`), or one the player made (`HEROE_PROPIO`); a Wendigo's, its model; anyone else's, none. */
  readonly id: string;
  /** What it makes of an experience (`HEROE.ritmo`). */
  readonly ritmo: number;
  experiencia: number;
  /** The training it has done since its last level: with a level more, all of it may be done again. */
  formadas: string[];
  /** How many animals of each species it has beaten, and how many of the rivals' of each level (`persona-<level>`). */
  readonly duelos: Map<string, number>;
  /** The training it goes on with, one after another, whenever it is free (Berón 2026-12-27); told to do anything else, it is forgotten. */
  cola: Formacion[];
  /** Inside a building, training: not on the field. */
  dentro?: Formacion & { falta: number; readonly total: number; /** Who gives it: one of its side (its id), Nevaeh or the outsider (theirs); while one of its own is on the way, it waits. */ maestro: number | string };
}

/** The last level there is, everyone's. */
export const TOPE = HEROE.niveles.length as Nivel;
/** The last one the duels teach, with the animals or with the rivals: from there, only a training by someone of the last level or without limit. */
export const TOPE_DUELOS = (TOPE - 1) as Nivel;
export const nuevoHeroe = (id: string, ritmo = 1, desde: Nivel = 1): Heroe => ({ id, ritmo, experiencia: HEROE.niveles[desde - 1]!, formadas: [], duelos: new Map(), cola: [] });

/** The level that experience is worth, for one who reaches that one at most. */
export function nivelHeroe(experiencia: number, tope: Nivel = TOPE): Nivel {
  let n = 1;
  HEROE.niveles.forEach((pide, i) => {
    if (experiencia >= pide) n = i + 1;
  });
  return Math.min(n, tope) as Nivel;
}

/** What it still lacks for its next level: how far along it is (0–1), and how much that is; none at the top. */
export function siguienteNivel(experiencia: number): { readonly k: number; readonly falta: number } | undefined {
  const n = nivelHeroe(experiencia);
  const pide: number | undefined = (HEROE.niveles as readonly number[])[n];
  if (pide === undefined) return undefined;
  const de = HEROE.niveles[n - 1]!;
  return { k: (experiencia - de) / (pide - de), falta: pide - experiencia };
}

/** The experience one is left with after that training: Nevaeh's lessons count whole for everyone. */
export function trasFormarse(experiencia: number, que: string, ritmo: number): number {
  const a = actividad(que);
  if (!a) return experiencia;
  return experiencia + a.da * (a.edificio === NEVAEH.id ? 1 : ritmo);
}

/** What beating an animal, or one of the rival's, of that energy gives one who has beaten so many of its species, or of its level. */
export const experienciaDuelo = (energia: number, veces: number): number =>
  Math.round((HEROE.duelo.base + energia * HEROE.duelo.porEnergia) * (veces ? HEROE.duelo.repetido : 1));

/** The experience one is left with after a duel worth that: a level more at once and no further, however great whoever it beat (an abomination), and never past the last level but one. */
export function trasDuelo(experiencia: number, da: number, ritmo: number): number {
  const marcas: readonly number[] = HEROE.niveles;
  const tope = Math.min((marcas[nivelHeroe(experiencia) + 1] ?? Infinity) - 1, marcas[TOPE_DUELOS - 1]!);
  return Math.max(experiencia, Math.min(experiencia + da * ritmo, tope));
}

/** How one will be once done with those trainings: its level, and those it will have done at it (with a level more, all may be done again). */
export function alAcabar(h: Heroe, pide: readonly { readonly actividad: string }[]): { readonly nivel: Nivel; readonly hechas: readonly string[] } {
  let { experiencia } = h;
  let hechas = [...h.formadas];
  for (const { actividad: que } of pide) {
    const antes = nivelHeroe(experiencia);
    experiencia = trasFormarse(experiencia, que, h.ritmo);
    hechas = nivelHeroe(experiencia) > antes ? [] : [...hechas, que];
  }
  return { nivel: nivelHeroe(experiencia), hechas };
}

export type MotivoFormacion = "edificio" | "hecha" | "grado" | "ocupado" | "tope" | "escondida" | Recurso;
/** Whether it may do that training in a finished building of that kind (or with Nevaeh, `NEVAEH.id`), once done with what it has asked for (`luego`, `alAcabar`). */
export function puedeFormarse(h: Heroe, id: string, tipo: string, grado: Grado, luego = alAcabar(h, [])): { readonly ok: true } | { readonly ok: false; readonly motivo: MotivoFormacion } {
  const a = actividad(id);
  if (!a || a.edificio !== tipo) return { ok: false, motivo: "edificio" };
  if (luego.nivel >= TOPE) return { ok: false, motivo: "tope" };
  if (luego.hechas.includes(id)) return { ok: false, motivo: h.formadas.includes(id) ? "hecha" : "ocupado" };
  if (grado < (a.grado ?? 1)) return { ok: false, motivo: "grado" };
  return { ok: true };
}
