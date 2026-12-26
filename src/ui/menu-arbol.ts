/**
 * EL MENÚ ÁRBOL (T66, D69; Berón 2026-12-11: «la idea sería utilizar los menú árbol… que se muestra al user opciones y
 * cada opción oculta las demás y muestra sus subopciones… y un botón para volver»). Docs: docs/design/menu-arbol.md.
 *
 * Pure: a tree of options and the path the player took (`ruta`, the ids from the root). At each level the row shows
 * either the root's options, or «Volver» + the chosen option (lit) + its children; whatever the chosen node holds (a
 * catalogue's spells, a spell's choices) goes in the fixed slots below. Used by the grimorio (ui/spell-pad.ts); every new
 * menu with levels must use it, never its own copy.
 */
export interface NodoArbol {
  readonly id: string;
  readonly hijos?: readonly NodoArbol[];
}

/** The node at the end of `ruta`, or undefined at the root (or when the path no longer exists). */
export function nodoEn<T extends NodoArbol>(raiz: readonly T[], ruta: readonly string[]): T | undefined {
  let nivel: readonly NodoArbol[] = raiz;
  let n: NodoArbol | undefined;
  for (const id of ruta) {
    n = nivel.find((x) => x.id === id);
    if (!n) return undefined;
    nivel = n.hijos ?? [];
  }
  return n as T | undefined;
}

/** The longest start of `ruta` that still exists (a catalogue that went away takes the player up, not to nowhere). */
export function rutaValida(raiz: readonly NodoArbol[], ruta: readonly string[]): string[] {
  const out: string[] = [];
  let nivel: readonly NodoArbol[] = raiz;
  for (const id of ruta) {
    const n = nivel.find((x) => x.id === id);
    if (!n) break;
    out.push(id);
    nivel = n.hijos ?? [];
  }
  return out;
}

/** What the row shows: at the root, its options; inside, «Volver», the chosen node (lit) and its children. */
export function filaArbol<T extends NodoArbol>(raiz: readonly T[], ruta: readonly string[]): { readonly volver: boolean; readonly actual: T | undefined; readonly opciones: readonly T[] } {
  if (!ruta.length) return { volver: false, actual: undefined, opciones: raiz };
  const actual = nodoEn(raiz, ruta);
  return { volver: true, actual, opciones: ((actual?.hijos ?? []) as readonly T[]) };
}

/** Going in: one level down. */
export const entrar = (ruta: readonly string[], id: string): string[] => [...ruta, id];
/** «Volver»: one level up (at the root, stays). */
export const volver = (ruta: readonly string[]): string[] => ruta.slice(0, -1);
