import { EDIFICIOS, HEROES, NIVELES, SUSTENTO, edificio, nivel, type Grado, type Nivel } from "../data/ejercito";

/**
 * Pure rules of the macrocosmos' army (data/ejercito.ts, docs/design/macrocosmos.md): upkeep, what may be recruited and
 * why not, the friendly war (energy spent, never harm: at 0 one gives up and rests) and the rebuilding after it.
 */

export interface Bando {
  readonly energia: number;
  readonly materiales: number;
  readonly grado: Grado;
  readonly avance: 0 | 1 | 2 | 3;
  /** Buildings standing (ids; repeated ids are repeated buildings). */
  readonly edificios: readonly string[];
  /** Warriors alive, by level (heroes alive or resting count too). */
  readonly tropas: Readonly<Partial<Record<Nivel, number>>>;
}

/** Sustento the side has (its cap, by its buildings, never past the hard cap) and what its army uses. */
export function sustento(b: Bando): { readonly tope: number; readonly usado: number } {
  const tope = Math.min(SUSTENTO.tope, b.edificios.reduce((s, id) => s + (edificio(id)?.sustento ?? 0), 0));
  const usado = NIVELES.reduce((s, v) => s + (b.tropas[v.nivel] ?? 0) * v.coste.sustento, 0);
  return { tope, usado };
}

/** The share of energy income it keeps at this sustento used (upkeep). */
export function manutencion(usado: number): number {
  for (const t of SUSTENTO.tramos) if (usado <= t.hasta) return t.ingreso;
  return SUSTENTO.tramos[SUSTENTO.tramos.length - 1]!.ingreso;
}

export type Motivo = "edificio" | "grado" | "avance" | "tope" | "sustento" | "energia" | "materiales";

/** Whether the side may recruit one of level n now, and if not, the first reason why. */
export function puedeReclutar(b: Bando, n: Nivel): { readonly ok: true } | { readonly ok: false; readonly motivo: Motivo } {
  const v = nivel(n);
  if (!b.edificios.includes(v.edificio)) return { ok: false, motivo: "edificio" };
  const tiene = b.tropas[n] ?? 0;
  const grado = n === 5 ? HEROES.gradoPorHeroe[tiene] ?? 4 : v.grado;
  if (v.tope !== undefined && tiene >= v.tope) return { ok: false, motivo: "tope" };
  if (b.grado < grado) return { ok: false, motivo: "grado" };
  if (b.avance < v.avance) return { ok: false, motivo: "avance" };
  const s = sustento(b);
  if (s.usado + v.coste.sustento > s.tope) return { ok: false, motivo: "sustento" };
  const c = coste(b, n);
  if (b.energia < c.energia) return { ok: false, motivo: "energia" };
  if (b.materiales < c.materiales) return { ok: false, motivo: "materiales" };
  return { ok: true };
}

/** What one of level n costs this side now: the first hero costs only its sustento. */
export function coste(b: Bando, n: Nivel): { readonly energia: number; readonly materiales: number } {
  const v = nivel(n);
  if (n === 5 && HEROES.primeroGratis && (b.tropas[5] ?? 0) === 0) return { energia: 0, materiales: 0 };
  return { energia: v.coste.energia, materiales: v.coste.materiales };
}

/** One friendly spell on a warrior: it spends energy (never more than it has); at 0 it gives up, laughing, and rests. */
export function soplo(e: { readonly energia: number }, fuerza: number): { readonly energia: number; readonly rendido: boolean } {
  const energia = Math.max(0, e.energia - Math.max(0, fuerza));
  return { energia, rendido: energia === 0 };
}

/** How long a warrior of level n rests after giving up (s): half with a hospital. */
export function reposo(b: Bando, n: Nivel): number {
  return nivel(n).reposoS * (b.edificios.includes("hospital") ? 0.5 : 1);
}

/** Spells on a building: its strength goes down; at 0 it shines and a black hole absorbs it (it must be rebuilt). */
export function desgaste(solidez: number, fuerza: number): { readonly solidez: number; readonly absorbido: boolean } {
  const s = Math.max(0, solidez - Math.max(0, fuerza));
  return { solidez: s, absorbido: s === 0 };
}

/** After a war: every absorbed building becomes a rebuilding mission, at its cost, the main building first. */
export function reconstruccion(absorbidos: readonly string[]): readonly { readonly id: string; readonly energia: number; readonly materiales: number }[] {
  const orden = (id: string) => (id === "principal" ? 0 : 1 + EDIFICIOS.findIndex((e) => e.id === id));
  return [...absorbidos].sort((a, b) => orden(a) - orden(b)).map((id) => ({ id, ...edificio(id)!.coste }));
}
