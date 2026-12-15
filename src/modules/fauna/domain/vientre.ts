/**
 * THE WOMBS (D145, T111; Berón 2026-12-14: «el agujero negro, el globo de agua y la esfera del reinonube serían como
 * vientres que pueden desarrollar mamíferos o incluso huevos, pero en cuanto nace el animal debe salir de allí, se supone
 * que las fases embrionarias se crean a escala»). Each sanctuary's emblem grows in its womb — the water globe of the 1
 * (the pig), the black hole of the 2 (the horseshoe crab), the sphere of the kingdom of the 3 (the bee) — and ONE rule
 * holds for all of them, now and for every emblem to come (docs/design/emblemas-y-protectores.md «Los vientres»):
 *
 * 1. A phase is in the womb only if it is PRENATAL: what in nature still lives inside its egg, its mother or its sealed
 *    brood cell (the embryo, the egg, the bee's larva and pupa in their cell).
 * 2. Once BORN (the birth, the hatching of a free larva, the adult's emergence from its cell: each emblem says which, with
 *    its reason) it is never in the womb again: it is leaving it or outside.
 * 3. While leaving it does not grow: it grows only outside (the crab moults outside; the piglet, the bee, outside).
 * 4. It is born: there is at least one prenatal phase and one born, and the prenatal ones come first.
 *
 * Its size at every phase is the emblems' common scale (fauna/domain/emblema.ts, D128): that is checked in emblema.test.ts.
 * Pure: an emblem declares its womb and how it is at a moment of its clock (`en`), and `faltasVientre` checks it.
 */

/** Where the emblem is at a moment: in its womb, leaving it, outside it (born), or none (the womb empty). */
export type LugarVientre = "vientre" | "saliendo" | "fuera" | "ninguno";

export interface MomentoVientre {
  /** Before it is born (an embryo, an egg; a bee's larva or pupa in its sealed cell). */
  readonly prenatal: boolean;
  readonly lugar: LugarVientre;
  /** Its length in the scene, m (0 with none). */
  readonly largo: number;
}

export interface VientreEmblema {
  readonly santuario: number;
  /** The emblem (as in the docs' table) and its womb. */
  readonly emblema: string;
  readonly vientre: string;
  /** What being born is for it, and why (its sources). */
  readonly nacer: string;
  /** Its clock runs from 0 to `fin` (a whole cycle). */
  readonly fin: number;
  /** How it is at clock `k`. */
  readonly en: (k: number) => MomentoVientre;
}

/** What breaks the rule, sampling its clock at `pasos` moments (empty: it holds). */
export function faltasVientre(v: VientreEmblema, pasos = 4000): string[] {
  const faltas: string[] = [];
  let nacido = false;
  let prenatales = 0;
  let nacidos = 0;
  let antes: MomentoVientre | undefined;
  for (let i = 0; i < pasos; i++) {
    const k = (i / pasos) * v.fin;
    const m = v.en(k);
    if (m.lugar === "ninguno") {
      // The womb empty: the next is a new one (another egg, another sac).
      nacido = false;
      antes = m;
      continue;
    }
    if (m.prenatal) {
      prenatales++;
      if (nacido) faltas.push(`${v.emblema}: vuelve a ser prenatal en k=${k.toFixed(4)} sin vaciarse el vientre`);
      if (m.lugar !== "vientre") faltas.push(`${v.emblema}: prenatal fuera del vientre (${m.lugar}) en k=${k.toFixed(4)}`);
    } else {
      nacidos++;
      nacido = true;
      if (m.lugar === "vientre") faltas.push(`${v.emblema}: ya nacido y aún en el vientre en k=${k.toFixed(4)}`);
      if (m.lugar === "saliendo" && antes && !antes.prenatal && antes.lugar !== "ninguno" && m.largo > antes.largo + 1e-9) faltas.push(`${v.emblema}: crece mientras sale del vientre en k=${k.toFixed(4)}`);
    }
    antes = m;
  }
  if (!prenatales) faltas.push(`${v.emblema}: ninguna fase prenatal en su vientre`);
  if (!nacidos) faltas.push(`${v.emblema}: no llega a nacer`);
  return [...new Set(faltas)].slice(0, 12);
}

/**
 * T128: A WOMB'S CLOCK IN ITS SCENE. The womb's clock `k` (days) runs in stretches at their own pace (`diasPorS`: days per
 * real second) — the long egg briskly, the hatching slowly so it is seen, the growth outside briskly — and loops when
 * the last stretch ends. Pure.
 */
export interface TramoReloj {
  /** Up to which `k` (days) this pace holds. */
  readonly hasta: number;
  readonly diasPorS: number;
}

/** The seconds a whole cycle takes. */
export function duracionCiclo(tramos: readonly TramoReloj[]): number {
  let k0 = 0;
  let s = 0;
  for (const t of tramos) {
    s += (t.hasta - k0) / t.diasPorS;
    k0 = t.hasta;
  }
  return s;
}

/** The womb's clock `k` at second `t` of its scene (looping; 0 before the start). */
export function kDeReloj(tramos: readonly TramoReloj[], t: number): number {
  const ciclo = duracionCiclo(tramos);
  if (!(t > 0) || !(ciclo > 0)) return 0;
  let r = t % ciclo;
  let k0 = 0;
  for (const tr of tramos) {
    const dur = (tr.hasta - k0) / tr.diasPorS;
    if (r < dur) return k0 + r * tr.diasPorS;
    r -= dur;
    k0 = tr.hasta;
  }
  return k0;
}

/** A phase the scene shows, from `desde` to `hasta` (days of its womb's clock). */
export interface FaseRango {
  readonly id: string;
  readonly desde: number;
  readonly hasta: number;
}

/** The phase at `k` and how far into it (0–1); past the last, the last. */
export function faseEn<F extends FaseRango>(fases: readonly F[], k: number): { readonly fase: F; readonly u: number } {
  const fase = fases.find((f) => k < f.hasta) ?? fases[fases.length - 1]!;
  return { fase, u: Math.max(0, Math.min(1, (k - fase.desde) / (fase.hasta - fase.desde))) };
}

/** What is wrong with a list of phases over a cycle of `fin` days: gaps, overlaps, not from 0 to `fin` (empty: fine). */
export function faltasFases(fases: readonly FaseRango[], fin: number): string[] {
  const faltas: string[] = [];
  let k = 0;
  for (const f of fases) {
    if (Math.abs(f.desde - k) > 1e-9) faltas.push(`${f.id}: empieza en ${f.desde}, no en ${k}`);
    if (!(f.hasta > f.desde)) faltas.push(`${f.id}: vacía`);
    k = f.hasta;
  }
  if (Math.abs(k - fin) > 1e-9) faltas.push(`acaban en ${k}, no en ${fin}`);
  return faltas;
}
