import type { Grado, Nivel } from "../data/ejercito";
import { HEROE, actividad } from "../data/heroes";

/** A training asked for, and the building it is done in. */
export interface Formacion {
  readonly edificio: number;
  readonly actividad: string;
}

/** What a unit that is a hero carries besides (partida.ts `UnidadGuerra.heroe`): who it is and what it has lived (data/heroes.ts). */
export interface Heroe {
  /** Its human's id (`HUMANOS_HEROE`), or one the player made (`HEROE_PROPIO`). */
  readonly id: string;
  experiencia: number;
  /** The training it has done, and how many animals of each species it has beaten. */
  readonly formadas: string[];
  readonly duelos: Map<string, number>;
  /** Inside a building, training: not on the field. */
  /** The training it goes on with, one after another, whenever it is free (Berón 2026-12-27); told to do anything else, it is forgotten. */
  cola: Formacion[];
  dentro?: { readonly edificio: number; readonly actividad: string; falta: number; readonly total: number };
}

export const nuevoHeroe = (id: string): Heroe => ({ id, experiencia: 0, formadas: [], duelos: new Map(), cola: [] });

/** The level that experience is worth. */
export function nivelHeroe(experiencia: number): Nivel {
  let n = 1;
  HEROE.niveles.forEach((pide, i) => {
    if (experiencia >= pide) n = i + 1;
  });
  return n as Nivel;
}

/** What it still lacks for its next level: how far along it is (0–1), and how much that is; none at the top. */
export function siguienteNivel(experiencia: number): { readonly k: number; readonly falta: number } | undefined {
  const n = nivelHeroe(experiencia);
  const pide: number | undefined = (HEROE.niveles as readonly number[])[n];
  if (pide === undefined) return undefined;
  const de = HEROE.niveles[n - 1]!;
  return { k: (experiencia - de) / (pide - de), falta: pide - experiencia };
}

/** What beating an animal of that energy gives one who has beaten so many of its species. */
export const experienciaDuelo = (energia: number, veces: number): number =>
  Math.round((HEROE.duelo.base + energia * HEROE.duelo.porEnergia) * (veces ? HEROE.duelo.repetido : 1));

export type MotivoFormacion = "edificio" | "hecha" | "grado" | "ocupado";
/** Whether it may do that training now in a finished building of that kind. */
export function puedeFormarse(h: Heroe, id: string, tipo: string, grado: Grado): { readonly ok: true } | { readonly ok: false; readonly motivo: MotivoFormacion } {
  const a = actividad(id);
  if (!a || a.edificio !== tipo) return { ok: false, motivo: "edificio" };
  if (h.formadas.includes(id)) return { ok: false, motivo: "hecha" };
  if (h.dentro?.actividad === id || h.cola.some((c) => c.actividad === id)) return { ok: false, motivo: "ocupado" };
  if (grado < (a.grado ?? 1)) return { ok: false, motivo: "grado" };
  return { ok: true };
}
