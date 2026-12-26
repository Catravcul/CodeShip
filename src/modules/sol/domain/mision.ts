/**
 * LA PRIMERA MISIÓN DE CODESHIP (D168, T126; docs/design/santuario8-sol.md §9, docs/design/misiones.md): Doménica, una
 * ofanim, baja de la fotosfera al centro del Sol, encuentra allí un pozo que parece el universo, entra y aparece en la
 * Tierra convertida en humana. Puro: las etapas en orden, cuándo se cumple cada una (por lugar, por profundidad, al entrar
 * en el pozo, al llegar), cuándo puede bajar al interior y hasta dónde, y cuándo puede entrar en el pozo. Las etapas con
 * sus textos y números están en data/mision.ts; el dibujo y el mando, en src/santuario-sol.ts.
 */

/** Cómo se cumple una etapa. */
export type CondicionEtapa =
  /** Llegar al punto de descenso (en la umbra de la mancha grande). */
  | { readonly tipo: "lugar" }
  /** Bajar hasta esa profundidad, km bajo la fotosfera. */
  | { readonly tipo: "profundidad"; readonly hastaKm: number }
  /** Entrar en el pozo del centro. */
  | { readonly tipo: "pozo" }
  /** Aparecer en la Tierra (al acabar la cinemática de la transformación). */
  | { readonly tipo: "tierra" };

export interface EtapaMision {
  readonly id: string;
  readonly condicion: CondicionEtapa;
}

/** Lo que lleva hecho: la etapa en curso (= cuántas van) y lo más hondo que ha llegado. */
export interface EstadoMision {
  readonly etapa: number;
  readonly profMaxKm: number;
}

export const misionNueva = (): EstadoMision => ({ etapa: 0, profMaxKm: 0 });

/** Lo que pasa ahora en la escena. */
export interface Observacion {
  /** Está sobre el punto de descenso. */
  readonly enDescenso?: boolean;
  /** Profundidad bajo la fotosfera, km (0 en la superficie). */
  readonly profKm?: number;
  /** Ha entrado en el pozo. */
  readonly enPozo?: boolean;
  /** Ha aparecido en la Tierra. */
  readonly enTierra?: boolean;
}

/** ¿Cumple la etapa `c` lo observado (con lo más hondo que ya llegó)? */
function cumple(c: CondicionEtapa, o: Observacion, profMaxKm: number): boolean {
  switch (c.tipo) {
    case "lugar":
      return !!o.enDescenso;
    case "profundidad":
      return Math.max(profMaxKm, o.profKm ?? 0) >= c.hastaKm;
    case "pozo":
      return !!o.enPozo;
    case "tierra":
      return !!o.enTierra;
  }
}

/**
 * Avanza la misión con lo observado: en orden, una etapa tras otra (si de una vez cumple varias, como bajar de golpe
 * dos capas, avanzan todas). Una etapa posterior no cuenta antes de su turno, salvo la profundidad, que se recuerda.
 */
export function avanzar(e: EstadoMision, o: Observacion, etapas: readonly EtapaMision[]): EstadoMision {
  const profMaxKm = Math.max(e.profMaxKm, e.etapa >= 1 ? (o.profKm ?? 0) : 0);
  let etapa = e.etapa;
  while (etapa < etapas.length && cumple(etapas[etapa]!.condicion, o, profMaxKm)) etapa++;
  return etapa === e.etapa && profMaxKm === e.profMaxKm ? e : { etapa, profMaxKm };
}

/** ¿Hecha entera? */
export const hecha = (e: EstadoMision, etapas: readonly EtapaMision[]): boolean => e.etapa >= etapas.length;

/** La etapa en curso (ninguna si está hecha). */
export const etapaActual = <T extends EtapaMision>(e: EstadoMision, etapas: readonly T[]): T | undefined => etapas[e.etapa];

/** El índice de la primera etapa de un tipo. */
const indice = (etapas: readonly EtapaMision[], tipo: CondicionEtapa["tipo"]) => etapas.findIndex((q) => q.condicion.tipo === tipo);

/** Puede bajar al interior una vez llegó al punto de descenso (antes, la fotosfera no se abre: es su «suelo»). */
export const puedeBajar = (e: EstadoMision, etapas: readonly EtapaMision[]): boolean => e.etapa > indice(etapas, "lugar");

/** La escala vertical del descenso: metros de la escena ↔ km reales bajo la fotosfera. */
export interface EscalaDescenso {
  /** Lo que mide en la escena el radio entero del Sol (de la fotosfera al centro), m. */
  readonly totalM: number;
  /** El radio real del Sol, km. */
  readonly radioKm: number;
}

/** Km bajo la fotosfera a `m` metros de escena de profundidad (de 0 al centro). */
export const profundidadKm = (m: number, s: EscalaDescenso): number => (Math.max(0, Math.min(s.totalM, m)) * s.radioKm) / s.totalM;
/** Lo inverso: metros de escena para `km` bajo la fotosfera. */
export const profundidadM = (km: number, s: EscalaDescenso): number => (Math.max(0, Math.min(s.radioKm, km)) * s.totalM) / s.radioKm;

/** El pozo del centro: dónde está su boca (en la planta del interior) y su radio, m de escena. */
export interface Pozo {
  readonly x: number;
  readonly z: number;
  readonly radioM: number;
}

/** Su cuerpo, para que no atraviese la boca del pozo: queda flotando este tanto por encima hasta que puede entrar. */
export const HOLGURA_POZO_M = 2;

/**
 * Lo más hondo que puede bajar, m de escena: el centro, menos su holgura sobre la boca del pozo; nada antes de poder bajar.
 * (El pozo está en el centro mismo del Sol: no se pasa de ahí.)
 */
export function profMaximaM(e: EstadoMision, etapas: readonly EtapaMision[], s: EscalaDescenso): number {
  return puedeBajar(e, etapas) ? s.totalM - HOLGURA_POZO_M : 0;
}

/**
 * ¿Entra en el pozo? Solo en su turno (cuando ya bajó al centro: la etapa en curso es la del pozo), sobre su boca y
 * tocándola (a su holgura de ella o menos).
 */
export function entraEnPozo(e: EstadoMision, etapas: readonly EtapaMision[], p: { readonly x: number; readonly z: number; readonly profM: number }, pozo: Pozo, s: EscalaDescenso): boolean {
  if (etapaActual(e, etapas)?.condicion.tipo !== "pozo") return false;
  return Math.hypot(p.x - pozo.x, p.z - pozo.z) <= pozo.radioM && p.profM >= s.totalM - HOLGURA_POZO_M - 0.5;
}

/** La fracción del descenso hecha (0 en la fotosfera, 1 en el centro), para la guía. */
export const fraccionDescenso = (profKm: number, s: EscalaDescenso): number => Math.max(0, Math.min(1, profKm / s.radioKm));
