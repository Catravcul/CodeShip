/**
 * LA FORMACIÓN (T78; Berón 2026-12-11, D102: «quizás nos falta una modal de formación que muestre los hechizos como un
 * árbol siendo que imagino que algunos hechizos dependen de otros y se van desbloqueando siguiendo las ramas, entonces
 * allí se puede ver los que tenemos agregados y al hacerles clic vemos su descripción»). Puro: el árbol de los hechizos
 * y sus opciones (cada nodo cuelga de su requisito), en qué punto está ella con cada uno y dónde va cada nodo en la
 * TABLA (inspirada en la tabla periódica, D99: columnas = familias, filas = nivel). Los nodos y sus requisitos, nuestros
 * (ficción), salen de `data/formacion.ts`; la ventana, en la interfaz. Docs: grimorio.md §La formación.
 */

/** Un nodo tal como lo da el catálogo (sin su nivel, que sale de su rama). */
export interface NodoBase {
  /** Único: el hechizo («talla»), su opción («rastrear:eco») o un grupo («cambio-de-forma:agua»). */
  readonly id: string;
  /** Su nombre entero («Eco de orca»). */
  readonly nombre: string;
  /** Lo que dice su casilla (≤ 10 letras: «Eco»). */
  readonly corto: string;
  /** Su familia (la columna: Estado, Mundo, Cuerpo, Elementos; los catálogos del grimorio). */
  readonly familia: string;
  /** Su requisito: el nodo del que cuelga (sin él, una raíz). */
  readonly padre?: string;
  /** Lo que hace, claro. */
  readonly que: string;
  /** Lo que dice de su alcance o su efecto en dos palabras («personas · 40 m»), si algo. */
  readonly nota?: string;
  /** Quién lo enseña, en palabras («la morsa, poderosa del santuario 1, al quedar vinculada en su duelo»). */
  readonly ensena?: string;
  /** La clave con que el grimorio dice si lo tiene (`Grimorio.conoce`): «talla», «rastrear:eco». */
  readonly clave: string;
  /** De dónde sale (lo que su especie hace de verdad), si algo. */
  readonly origen?: string;
  /** Por qué cuelga de su padre (la rama, en palabras nuestras). */
  readonly porque?: string;
}

export interface NodoFormacion extends NodoBase {
  /** 1 una raíz; cada paso de su rama, uno más (la fila de la tabla). */
  readonly nivel: number;
  /** Su símbolo de dos letras, como un elemento de la tabla periódica («Ta», «Vo»). */
  readonly simbolo: string;
}

/** Dónde está ella con un nodo: lo tiene, lo tiene al alcance (tiene su requisito o es una raíz) o le falta su rama. */
export type EstadoNodo = "tienes" | "al-alcance" | "lejos";

const sinTildes = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "");

/**
 * Los símbolos de dos letras, como los de los elementos: la primera letra en mayúscula y otra de su nombre en
 * minúscula, sin repetir (la segunda letra, o la siguiente que no esté usada).
 */
export function simbolos(nombres: readonly string[]): string[] {
  const usados = new Set<string>();
  return nombres.map((n) => {
    const letras = sinTildes(n).replace(/[^A-Za-z]/g, "");
    const a = (letras[0] ?? "X").toUpperCase();
    for (let i = 1; i < letras.length; i++) {
      const s = a + letras[i]!.toLowerCase();
      if (!usados.has(s)) {
        usados.add(s);
        return s;
      }
    }
    // Todas las de su nombre usadas: otra letra cualquiera (como los elementos de nombre latino), y solo al final un número.
    for (const l of "abcdefghijklmnopqrstuvwxyz") {
      const s = a + l;
      if (!usados.has(s)) {
        usados.add(s);
        return s;
      }
    }
    for (let k = 0; ; k++) {
      const s = `${a}${k}`;
      if (!usados.has(s)) {
        usados.add(s);
        return s;
      }
    }
  });
}

/** El árbol: cada nodo con su nivel (por su rama) y su símbolo. Falla si un padre no existe o hay un ciclo. */
export function arbolDeFormacion(base: readonly NodoBase[]): NodoFormacion[] {
  const por = new Map(base.map((n) => [n.id, n]));
  if (por.size !== base.length) throw new Error("formación: hay ids repetidos");
  const nivel = new Map<string, number>();
  const de = (id: string, camino: readonly string[]): number => {
    const ya = nivel.get(id);
    if (ya) return ya;
    if (camino.includes(id)) throw new Error(`formación: ciclo en ${[...camino, id].join(" → ")}`);
    const n = por.get(id);
    if (!n) throw new Error(`formación: ${camino[camino.length - 1]} cuelga de ${id}, que no existe`);
    const v = n.padre ? de(n.padre, [...camino, id]) + 1 : 1;
    nivel.set(id, v);
    return v;
  };
  const sims = simbolos(base.map((n) => n.corto));
  return base.map((n, i) => ({ ...n, nivel: de(n.id, []), simbolo: sims[i]! }));
}

/** Dónde está ella con un nodo (`conoce`, el grimorio: `Grimorio.conoce`). */
export function estadoDe(n: NodoFormacion, todos: readonly NodoFormacion[], conoce: (clave: string) => boolean): EstadoNodo {
  if (conoce(n.clave)) return "tienes";
  if (!n.padre) return "al-alcance";
  const p = todos.find((x) => x.id === n.padre);
  return p && conoce(p.clave) ? "al-alcance" : "lejos";
}

/** Su rama: los nodos de la raíz hasta él (él incluido). */
export function rama(id: string, todos: readonly NodoFormacion[]): NodoFormacion[] {
  const out: NodoFormacion[] = [];
  let n = todos.find((x) => x.id === id);
  while (n) {
    out.unshift(n);
    n = n.padre ? todos.find((x) => x.id === n!.padre) : undefined;
  }
  return out;
}

/** Los que cuelgan de él (lo que abre). */
export const hijos = (id: string, todos: readonly NodoFormacion[]): NodoFormacion[] => todos.filter((x) => x.padre === id);

/** Una casilla de la tabla: su columna (0…) y su fila (0 = nivel 1). */
export interface Casilla {
  readonly id: string;
  readonly col: number;
  readonly fila: number;
}

/**
 * LA TABLA (D99: «la idea original era que el grimorio muestre la estructura de la tabla periódica»): cada familia es un
 * bloque de columnas, en el orden de `familias`; cada nivel, una fila. En un bloque, los nodos de un nivel van uno al
 * lado del otro en el orden de sus ramas (primero en profundidad: un hijo cae bajo su padre o a su derecha), y el bloque
 * es tan ancho como su nivel más lleno. Nunca dos nodos en la misma casilla.
 */
export function tablaDeFormacion(todos: readonly NodoFormacion[], familias: readonly string[]): { readonly casillas: readonly Casilla[]; readonly bloques: readonly { readonly familia: string; readonly col: number; readonly ancho: number }[]; readonly cols: number; readonly filas: number } {
  // Primero en profundidad desde las raíces, en el orden del catálogo.
  const orden: NodoFormacion[] = [];
  const visita = (n: NodoFormacion) => {
    orden.push(n);
    for (const h of hijos(n.id, todos)) visita(h);
  };
  for (const r of todos.filter((n) => !n.padre)) visita(r);
  const casillas: Casilla[] = [];
  const bloques: { familia: string; col: number; ancho: number }[] = [];
  let col0 = 0;
  for (const f of familias) {
    const deF = orden.filter((n) => n.familia === f);
    const enFila = new Map<number, number>();
    const padreCol = new Map<string, number>();
    for (const n of deF) {
      const fila = n.nivel - 1;
      const libre = enFila.get(fila) ?? 0;
      // Bajo su padre si esa casilla está libre (y su padre es de la familia); si no, la siguiente libre.
      const bajo = n.padre !== undefined ? padreCol.get(n.padre) : undefined;
      const c = Math.max(libre, bajo ?? 0);
      enFila.set(fila, c + 1);
      padreCol.set(n.id, c);
      casillas.push({ id: n.id, col: col0 + c, fila });
    }
    const ancho = Math.max(1, ...enFila.values());
    bloques.push({ familia: f, col: col0, ancho });
    col0 += ancho;
  }
  const filas = Math.max(1, ...todos.map((n) => n.nivel));
  return { casillas, bloques, cols: col0, filas };
}
