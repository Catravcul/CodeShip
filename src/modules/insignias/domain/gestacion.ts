import type { Fuente } from "../../fauna/data/morfologia/tipos";

/**
 * HOW AN INSIGNIA GROWS BEFORE IT IS BORN (Berón 2026-12-27: «deben seguir las etapas prenatales y ser transparentes las
 * protecciones para poder ver el proceso»): its real stages, from the fertilized cell to its birth, and what to draw at
 * any moment. The lake of the colossal (another module) draws it; the data is data/gestaciones.ts. Pure.
 */

/** What its young grows in: always drawn see-through. */
export type Envoltura = "amnios" | "huevo" | "capsula" | "celda" | "marsupio";

/** How it looks at one moment, each from 0 to 1 except the head (its length over the whole body's). */
export interface AspectoPrenatal {
  /** Its length over the newborn's. */
  readonly largo: number;
  /** How big its yolk sac is beside it. */
  readonly vitelo: number;
  /** How curled it is: 0 straight, 1 a closed C. */
  readonly curvatura: number;
  /** Its head's length over its body's. */
  readonly cabeza: number;
  /** Its limbs or fins: 0 none, 1 as born. */
  readonly miembros: number;
  readonly pigmento: number;
  /** How like the newborn it is: 0 a formless embryo, 1 it. */
  readonly parecido: number;
}

export interface EtapaPrenatal {
  /** In mammals the first three are always `cigoto`, `segmentacion` and `blastocisto`. */
  readonly id: string;
  readonly nombre: string;
  /** When it starts: 0 conceived, 1 born. */
  readonly desde: number;
  /** What happens in it, for the person who looks. */
  readonly que: string;
  readonly fuente: Fuente;
  /** How it looks as the stage starts; it goes from there to the next one's (the last, to the newborn). */
  readonly aspecto: AspectoPrenatal;
}

export interface Gestacion {
  readonly envoltura: Envoltura;
  readonly dias: number;
  readonly diasFuente: Fuente;
  /** The newborn's length, m (nose to rump or to tail as its figure's `largo`). */
  readonly naceM: number;
  readonly naceFuente: Fuente;
  readonly etapas: readonly EtapaPrenatal[];
}

export const NACIDO: AspectoPrenatal = { largo: 1, vitelo: 0, curvatura: 0.15, cabeza: 0.28, miembros: 1, pigmento: 1, parecido: 1 };

export interface GestacionAhora extends AspectoPrenatal {
  readonly etapa: EtapaPrenatal;
  /** How far into its stage, 0–1. */
  readonly progreso: number;
  /** The real day it is on. */
  readonly dia: number;
  /** Its real length now, m. */
  readonly largoM: number;
}

const mezcla = (a: number, b: number, k: number): number => a + (b - a) * k;

/** Its stage and its looks at `u` (0 conceived, 1 born; out of that, the nearest end). */
export function gestacionEn(g: Gestacion, u: number): GestacionAhora {
  const k = Math.min(1, Math.max(0, Number.isFinite(u) ? u : 0));
  let i = 0;
  while (i < g.etapas.length - 1 && g.etapas[i + 1]!.desde <= k) i++;
  const etapa = g.etapas[i]!;
  const hasta = g.etapas[i + 1]?.desde ?? 1;
  const progreso = hasta > etapa.desde ? (k - etapa.desde) / (hasta - etapa.desde) : 1;
  const a = etapa.aspecto;
  const b = g.etapas[i + 1]?.aspecto ?? NACIDO;
  // It grows by ratios, not by sums (from a cell to a calf there are four orders of magnitude).
  const largo = a.largo * (b.largo / a.largo) ** progreso;
  return {
    etapa,
    progreso,
    dia: g.dias * k,
    largo,
    largoM: largo * g.naceM,
    vitelo: mezcla(a.vitelo, b.vitelo, progreso),
    curvatura: mezcla(a.curvatura, b.curvatura, progreso),
    cabeza: mezcla(a.cabeza, b.cabeza, progreso),
    miembros: mezcla(a.miembros, b.miembros, progreso),
    pigmento: mezcla(a.pigmento, b.pigmento, progreso),
    parecido: mezcla(a.parecido, b.parecido, progreso),
  };
}
