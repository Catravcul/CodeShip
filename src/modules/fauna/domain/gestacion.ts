/**
 * LA GESTACIÓN DE UNA INSIGNIA EN EL LAGO DEL COMANDANTE DEL AGUA (Berón 2026-12-27: «los insignia y guardianes nacen del
 * colosal de modo que saldrán de las aguas que el colosal produce… deben seguir las etapas prenatales y ser transparentes
 * las protecciones para poder ver el proceso»). Una especie dice aquí sus etapas reales, con sus días, sus tallas y sus
 * fuentes; el lago (adapters/three/lago-comandante.ts) las dibuja en su esfera de agua, bajo el núcleo.
 *
 * Solo lo prenatal: al nacer sale del agua (la regla de los vientres, vientre.ts). Puro.
 */

/** What the womb draws: the early forms are alike in every mammal; from the embryo on, it is the species' own figure. */
export type FormaPrenatal = "cigoto" | "segmentacion" | "blastocisto" | "embrion" | "feto";
export const FORMAS_PRENATALES: readonly FormaPrenatal[] = ["cigoto", "segmentacion", "blastocisto", "embrion", "feto"];

export interface EtapaPrenatal {
  readonly forma: FormaPrenatal;
  /** Its name for the player («Embrión: brotan las patas»). */
  readonly nombre: string;
  /** From and to which day of the gestation. */
  readonly desde: number;
  readonly hasta: number;
  /** Its real length when the stage ends, m. */
  readonly largoM: number;
  readonly fuente: string;
  readonly etiqueta: "real" | "supuesto";
}

export interface Gestacion {
  /** The species' id in the morphology library (its figure is the fetus's and the newborn's). */
  readonly especie: string;
  readonly nombre: string;
  /** The whole gestation, days, and the newborn's real length, m. */
  readonly dias: number;
  readonly naceM: number;
  readonly etapas: readonly EtapaPrenatal[];
}

/** A moment of a gestation: its stage, how far into it (0–1), the day and its real length then. */
export interface MomentoGestacion {
  readonly etapa: EtapaPrenatal;
  readonly u: number;
  readonly dia: number;
  readonly largoM: number;
}

/** The fertilised egg's size, m (a mammal's: ~0,1–0,15 mm). */
export const CIGOTO_M = 0.00013;

/** How a gestation is at `k` (0 the fertilisation … 1 the birth). Its length grows evenly in proportion within a stage. */
export function gestacionEn(g: Gestacion, k: number): MomentoGestacion {
  const dia = Math.max(0, Math.min(1, k)) * g.dias;
  const i = Math.max(0, g.etapas.findIndex((e) => dia < e.hasta));
  const n = dia >= g.dias ? g.etapas.length - 1 : i;
  const etapa = g.etapas[n]!;
  const u = Math.max(0, Math.min(1, (dia - etapa.desde) / (etapa.hasta - etapa.desde)));
  const antes = n ? g.etapas[n - 1]!.largoM : CIGOTO_M;
  return { etapa, u, dia, largoM: antes * (etapa.largoM / antes) ** u };
}

/** What is wrong with a gestation (empty: fine): its stages cover every day, in the forms' order, and only grow. */
export function faltasGestacion(g: Gestacion): string[] {
  const faltas: string[] = [];
  let dia = 0;
  let largo = 0;
  let forma = 0;
  for (const e of g.etapas) {
    if (Math.abs(e.desde - dia) > 1e-9) faltas.push(`${g.especie}: «${e.nombre}» empieza el día ${e.desde}, no el ${dia}`);
    if (!(e.hasta > e.desde)) faltas.push(`${g.especie}: «${e.nombre}» no dura nada`);
    if (e.largoM < largo) faltas.push(`${g.especie}: «${e.nombre}» encoge`);
    const f = FORMAS_PRENATALES.indexOf(e.forma);
    if (f < forma) faltas.push(`${g.especie}: «${e.nombre}» vuelve a una forma anterior`);
    if (!e.fuente) faltas.push(`${g.especie}: «${e.nombre}» sin fuente`);
    dia = e.hasta;
    largo = e.largoM;
    forma = Math.max(forma, f);
  }
  if (Math.abs(dia - g.dias) > 1e-9) faltas.push(`${g.especie}: sus etapas acaban el día ${dia}, no el ${g.dias}`);
  for (const f of FORMAS_PRENATALES) if (!g.etapas.some((e) => e.forma === f)) faltas.push(`${g.especie}: le falta la forma «${f}»`);
  if (Math.abs(largo - g.naceM) > g.naceM * 0.02) faltas.push(`${g.especie}: nace de ${g.naceM} m y su última etapa acaba en ${largo} m`);
  return faltas;
}
