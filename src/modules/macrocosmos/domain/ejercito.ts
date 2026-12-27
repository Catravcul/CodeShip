import { AGUA, COMBATE, EDIFICIOS, GASTABLES, HEROES, NIVELES, POBLACION, PROFESIONES, RECURSOS, edificio, nivel, type Grado, type Nivel, type Precio, type Profesion, type Recurso, type Recursos } from "../data/ejercito";

/**
 * Pure rules of the macrocosmos' army (data/ejercito.ts, docs/design/macrocosmos.md): the five resources and water,
 * the population cap and its upkeep, what may be recruited and why not, the friendly war (energy spent, never harm: at 0
 * one gives up and rests) and the rebuilding after it.
 */

export interface Bando {
  readonly recursos: Recursos;
  readonly grado: Grado;
  /** Buildings standing (ids; repeated ids are repeated buildings). */
  readonly edificios: readonly string[];
  /** Warriors alive, by level (heroes alive or resting count too). */
  readonly tropas: Readonly<Partial<Record<Nivel, number>>>;
}

/** Population the side has (its cap, by its buildings — the Residencias raise it — never past the hard cap) and what its army uses. */
export function poblacion(b: Bando): { readonly tope: number; readonly usado: number } {
  const tope = Math.min(POBLACION.tope, b.edificios.reduce((s, id) => s + (edificio(id)?.poblacion ?? 0), 0));
  const usado = NIVELES.reduce((s, v) => s + (b.tropas[v.nivel] ?? 0) * v.coste.poblacion, 0);
  return { tope, usado };
}

/** The share of resource income it keeps at this population used (upkeep). */
export function manutencion(usado: number): number {
  for (const t of POBLACION.tramos) if (usado <= t.hasta) return t.ingreso;
  return POBLACION.tramos[POBLACION.tramos.length - 1]!.ingreso;
}

/** Water, the secondary system: what the buildings supply (and `traida`, what comes from outside them) and need, and the share every producer yields (1 = enough). */
export function agua(edificios: readonly string[], traida = 0): { readonly oferta: number; readonly demanda: number; readonly cubre: number } {
  let oferta = traida;
  let demanda = 0;
  for (const id of edificios) {
    const a = edificio(id)?.agua ?? 0;
    if (a > 0) oferta += a;
    else demanda -= a;
  }
  const cubre = demanda === 0 ? 1 : Math.max(AGUA.minimo, Math.min(1, oferta / demanda));
  return { oferta, demanda, cubre };
}

/** What the side earns per minute: its producers, times the water they get, times the upkeep of its army. */
export function ingreso(b: Bando, traida = 0): Recursos {
  const factor = agua(b.edificios, traida).cubre * manutencion(poblacion(b).usado);
  const r: Record<Recurso, number> = { biomasa: 0, materiaTecnica: 0, energia: 0, alimentos: 0, conocimiento: 0 };
  for (const id of b.edificios) {
    const p = edificio(id)?.produce;
    if (p) for (const k of RECURSOS) r[k] += (p[k] ?? 0) * factor;
  }
  return r;
}

/** The first resource the side lacks for this price, if any. */
export function falta(r: Recursos, p: Precio): Recurso | undefined {
  return GASTABLES.find((k) => r[k] < (p[k] ?? 0));
}

export type Motivo = "edificio" | "grado" | "tope" | "poblacion" | Recurso;

/** The conocimiento gathered that unlocks level n, for a side with this many of them (each final boss asks for more). */
export function saberNivel(n: Nivel, tiene = 0): number {
  return n === 5 ? HEROES.conocimientoPorHeroe[tiene] ?? 0 : nivel(n).conocimiento;
}

/** The marks of conocimiento in order, with what each one unlocks (buildings' ids and levels). */
export const MARCAS: readonly { readonly saber: number; readonly edificios: readonly string[]; readonly niveles: readonly Nivel[] }[] = [
  ...new Set([...EDIFICIOS.map((e) => e.conocimiento ?? 0), ...NIVELES.map((v) => v.conocimiento)]),
]
  .filter((k) => k > 0)
  .sort((a, b) => a - b)
  .map((saber) => ({ saber, edificios: EDIFICIOS.filter((e) => e.conocimiento === saber).map((e) => e.id), niveles: NIVELES.filter((v) => v.conocimiento === saber).map((v) => v.nivel) }));

/** Whether the side may recruit one of level n now, and if not, the first reason why. */
export function puedeReclutar(b: Bando, n: Nivel): { readonly ok: true } | { readonly ok: false; readonly motivo: Motivo } {
  const v = nivel(n);
  if (!b.edificios.includes(v.edificio)) return { ok: false, motivo: "edificio" };
  const tiene = b.tropas[n] ?? 0;
  const grado = n === 5 ? HEROES.gradoPorHeroe[tiene] ?? 4 : v.grado;
  if (v.tope !== undefined && tiene >= v.tope) return { ok: false, motivo: "tope" };
  if (b.grado < grado) return { ok: false, motivo: "grado" };
  if (b.recursos.conocimiento < saberNivel(n, tiene)) return { ok: false, motivo: "conocimiento" };
  const s = poblacion(b);
  if (s.usado + v.coste.poblacion > s.tope) return { ok: false, motivo: "poblacion" };
  const k = falta(b.recursos, coste(b, n));
  return k ? { ok: false, motivo: k } : { ok: true };
}

/** What one of level n costs this side now (resources only): the first hero costs only its population. */
export function coste(b: Bando, n: Nivel): Precio {
  const { poblacion: _p, ...precio } = nivel(n).coste;
  if (n === 5 && HEROES.primeroGratis && (b.tropas[5] ?? 0) === 0) return {};
  return precio;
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
export function reconstruccion(absorbidos: readonly string[]): readonly { readonly id: string; readonly coste: Precio }[] {
  const orden = (id: string) => (id === "principal" ? 0 : 1 + EDIFICIOS.findIndex((e) => e.id === id));
  return [...absorbidos].sort((a, b) => orden(a) - orden(b)).map((id) => ({ id, coste: edificio(id)!.coste }));
}

/** A unit: its level, its profession and, if it moved away from its profession's default, its own inclination (body share 0–1). */
export interface Unidad {
  readonly nivel: Nivel;
  readonly profesion: Profesion;
  readonly cuerpo?: number;
}

/** The unit's inclination: its own, else its profession's (always within 0–1). */
export function inclinacion(u: Unidad): { readonly cuerpo: number; readonly invocacion: number } {
  const c = Math.min(1, Math.max(0, u.cuerpo ?? PROFESIONES.find((p) => p.id === u.profesion)!.cuerpo));
  return { cuerpo: c, invocacion: 1 - c };
}

/**
 * How hard the unit strikes with each inclination (energy it spends on a rival per blow, for `soplo`): its level's
 * energy × its share × the side's training building for that side (gym: body, yoga: invocation), and its reach.
 */
export function ataque(b: Bando, u: Unidad, modo: "cuerpo" | "invocacion"): { readonly fuerza: number; readonly alcanceM: number } {
  const m = COMBATE.mejora[modo];
  const mejora = b.edificios.includes(m.edificio) ? m.factor : 1;
  return { fuerza: (nivel(u.nivel).energia / 10) * inclinacion(u)[modo] * mejora, alcanceM: COMBATE.alcanceM[modo] };
}

/** Moving a unit towards one side with experience (heroes and masters): its body share shifts by d, within 0–1. */
export function inclinar(u: Unidad, d: number): Unidad {
  return { ...u, cuerpo: Math.min(1, Math.max(0, inclinacion(u).cuerpo + d)) };
}
