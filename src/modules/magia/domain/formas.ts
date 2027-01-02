/**
 * EL CAMBIO DE FORMA (T54; Berón 2026-12-10, D49: «es un cambio a cualquier forma, no solo la humana; al hacerle clic
 * debería servir como un selector, mostrando las formas posibles»). Un hechizo de estado (grimorio.ts `alternar`): su
 * valor es la forma tomada; volver a la natural lo cancela. Puro: qué formas puede tomar quien lo lanza y qué pasa al
 * elegir una. Las formas del juego están en `data/formas.ts`; lo que conserva cada una de quien la toma, en
 * fauna/data/morfologia/rasgos-forma.ts. FICCIÓN.
 */

/** T78 (D99): «animal», cualquier otra especie de la librería de morfología (vertebrados, el pulpo, la fauna del 2…). */
export type ClaseForma = "humana" | "insecto" | "animal";

/** Una forma que se puede tomar: la humana o la de una especie (su id en la librería de morfología). */
export interface Forma {
  readonly id: string;
  readonly nombre: string;
  readonly clase: ClaseForma;
  /** T78: su grupo en el selector (data/formas.ts `GRUPOS_FORMA`); la humana, ninguno. */
  readonly grupo?: string;
}

/** La forma humana (la natural de los humanos; la que toman los maestros para entrar en los pisos, D7). */
export const HUMANA = "humana";

/**
 * Las formas que puede tomar quien tiene la forma natural `natural`: la suya primero (volver a ella cancela el hechizo),
 * luego las del catálogo en su orden. Si la suya no está en el catálogo, va primero igualmente (como insecto).
 */
export function formasPosibles(natural: string, todas: readonly Forma[], nombreNatural?: string): Forma[] {
  const suya = todas.find((f) => f.id === natural) ?? { id: natural, nombre: nombreNatural ?? natural, clase: natural === HUMANA ? ("humana" as const) : ("insecto" as const) };
  return [suya, ...todas.filter((f) => f.id !== natural)];
}

/** Una opción del selector (para la ventana de formas y para el mando, T55). */
export interface OpcionForma extends Forma {
  /** Su forma natural (elegirla cancela el hechizo). */
  readonly natural: boolean;
  /** La que tiene ahora. */
  readonly actual: boolean;
  /** Lo que dice el botón (la natural: «vuelves a tu forma» si ahora tiene otra). */
  readonly etiqueta: string;
}

/** Las opciones del selector: las posibles, marcando la natural y la de ahora (`actual`: el valor del hechizo, o ninguno). */
export function opcionesDeForma(natural: string, actual: string | undefined, todas: readonly Forma[], nombreNatural?: string): OpcionForma[] {
  const ahora = actual ?? natural;
  return formasPosibles(natural, todas, nombreNatural).map((f) => {
    const esNatural = f.id === natural;
    const esActual = f.id === ahora;
    const etiqueta = esNatural ? (esActual ? `${f.nombre} (tu forma)` : `${f.nombre}: vuelves a tu forma`) : esActual ? `${f.nombre} (ahora)` : f.nombre;
    return { ...f, natural: esNatural, actual: esActual, etiqueta };
  });
}

/** Lo que pasa al elegir `elegida`: cancelar el hechizo (volver a la natural), tomar otra forma, o nada (ya la tiene). */
export function alElegirForma(natural: string, actual: string | undefined, elegida: string): "cancelar" | "tomar" | "nada" {
  const ahora = actual ?? natural;
  if (elegida === ahora) return "nada";
  return elegida === natural ? "cancelar" : "tomar";
}

/**
 * T85 (D109: «Doménica no es la única hechicera humana, los demás humanos también deben tener sus formas
 * transformadas»): la forma propia de cada hechicera (de entre `opciones`), siempre la misma para ella (de su id) y
 * repartida entre todas. Con ella vuelan sus viajes (adapters/three/s3-trainers.ts). FICCIÓN.
 */
export function formaPropia(id: string, opciones: readonly string[]): string | undefined {
  if (!opciones.length) return undefined;
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  return opciones[(h >>> 0) % opciones.length];
}
