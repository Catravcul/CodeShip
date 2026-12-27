import { NOMBRE_MAX, normaliza, type Personaje, type Receta } from "./receta";

/**
 * THE PEOPLE THE PLAYER HAS MADE (docs/design/creador-personajes.md): a short list, kept as text. Pure: where the text
 * lives is ui/personajes-store.ts.
 */
export const PERSONAJES_MAX = 6;
/** What a character of the player's own is called wherever a person's model can be named (the hero's selector). */
export const PROPIO = "propio:";

export interface PersonajeGuardado extends Personaje {
  /** Their face, as a small picture (a `data:` address); none if it could not be taken. */
  readonly cara?: string;
}

const CARA = /^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/=]+$/;
const nombreDe = (v: unknown): string => (typeof v === "string" ? v.trim().slice(0, NOMBRE_MAX) : "") || "Sin nombre";

/** The kept list; what is broken in it is left out, and never the rest. */
export function leePersonajes(texto: string | null): readonly PersonajeGuardado[] {
  let x: unknown;
  try {
    x = JSON.parse(texto ?? "[]");
  } catch {
    return [];
  }
  if (!Array.isArray(x)) return [];
  const out: PersonajeGuardado[] = [];
  for (const p of x as unknown[]) {
    if (typeof p !== "object" || !p) continue;
    const { id, nombre, receta, cara } = p as Record<string, unknown>;
    if (typeof id !== "string" || !/^[a-z0-9]+$/.test(id) || out.some((o) => o.id === id)) continue;
    out.push({ id, nombre: nombreDe(nombre), receta: normaliza(receta), ...(typeof cara === "string" && CARA.test(cara) ? { cara } : {}) });
  }
  return out.slice(0, PERSONAJES_MAX);
}

/** The list with this one in it: in its place if it was there, at the end if it is new; the same list when there is no room. */
export function conPersonaje(lista: readonly PersonajeGuardado[], p: PersonajeGuardado): readonly PersonajeGuardado[] {
  const suyo = { ...p, nombre: nombreDe(p.nombre) };
  if (lista.some((x) => x.id === p.id)) return lista.map((x) => (x.id === p.id ? suyo : x));
  return lista.length < PERSONAJES_MAX ? [...lista, suyo] : lista;
}

/** An id no one in the list has. */
export function idLibre(lista: readonly Personaje[]): string {
  let n = 1;
  while (lista.some((p) => p.id === `p${n}`)) n++;
  return `p${n}`;
}

/** The recipe behind `propio:<id>`; nothing for any other name. */
export function recetaPropia(lista: readonly Personaje[], modelo: string): Receta | undefined {
  return modelo.startsWith(PROPIO) ? lista.find((p) => p.id === modelo.slice(PROPIO.length))?.receta : undefined;
}
