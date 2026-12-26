import { parpadoEn } from "@modules/cinematicas/domain/dialogo";

/**
 * O14 · LA EXPRESIÓN DE GUARDIANES Y EMBLEMAS (Berón 2026-12-16 21:07: «no he visto que guardián baile, no parecía
 * divertirse… darle más expresión a las caras de los guardianes y emblemas para poder reconocer lo que sienten… quizás
 * con un tipo de sonrisa»; sus modelos: el delfín y el perro, «criatura vivaracha que felizmente corre… da vueltas…
 * la postura cuando estiran las patas delanteras acercando el pecho al suelo»). Pura y común a todos: cada emoción da
 * los parámetros de su cara (comisuras, boca, ojos que sonríen, parpadeo) y las señales del cuerpo que juega (la cola,
 * la reverencia de juego, la vuelta). El dibujo, uno solo para todos: `adapters/three/cara-expresiva.ts`.
 * La personalidad de cada especie (el gato ronronea y se frota…), fase 2 (pendientes O15).
 */

export type Emocion = "calma" | "alegria" | "juego";
export const EMOCIONES: readonly Emocion[] = ["calma", "alegria", "juego"];

export interface CaraParams {
  /** The mouth corners: −1 down, 0 level, 1 a full smile. */
  readonly comisura: number;
  /** How open the mouth is (0 shut, 1 wide). */
  readonly boca: number;
  /** The smiling eyes: the lower lid (the cheek) raised, 0–1. */
  readonly ojoSonrisa: number;
  /** The brow (where there is one): −1 down, 1 up. */
  readonly ceja: number;
  /** How quick its blinks come (1: the portraits', retrato.ts). */
  readonly parpadeo: number;
}

export interface CuerpoJuego {
  /** Tail wag: beats a second over its swim, its amplitude (share of its swim's), and to which side (+: right). */
  readonly cola: { readonly hz: number; readonly amp: number; readonly sesgo: number };
  /** The play bow: one every `cadaS` s (0: none), lasting `duraS`, `hondo` its depth (0–1). */
  readonly reverencia: { readonly cadaS: number; readonly duraS: number; readonly hondo: number };
  /** A spin (the dog's turn round itself, a roll in water or air): one every `cadaS` s (0: none), in `duraS`. */
  readonly vuelta: { readonly cadaS: number; readonly duraS: number };
}

export interface Expresion {
  readonly cara: CaraParams;
  readonly cuerpo: CuerpoJuego;
}

/** Each emotion's face and body (nuestro: the numbers; the signals they draw, real: `FUENTES_EXPRESION`). */
export const EXPRESIONES: Readonly<Record<Emocion, Expresion>> = {
  calma: {
    cara: { comisura: 0.15, boca: 0, ojoSonrisa: 0.1, ceja: 0, parpadeo: 0.6 },
    cuerpo: { cola: { hz: 0.15, amp: 0.2, sesgo: 0 }, reverencia: { cadaS: 0, duraS: 0, hondo: 0 }, vuelta: { cadaS: 0, duraS: 0 } },
  },
  alegria: {
    cara: { comisura: 0.85, boca: 0.2, ojoSonrisa: 0.6, ceja: 0.3, parpadeo: 1 },
    cuerpo: { cola: { hz: 0.5, amp: 0.6, sesgo: 0.25 }, reverencia: { cadaS: 0, duraS: 0, hondo: 0 }, vuelta: { cadaS: 0, duraS: 0 } },
  },
  juego: {
    cara: { comisura: 1, boca: 0.45, ojoSonrisa: 0.75, ceja: 0.5, parpadeo: 1.2 },
    cuerpo: { cola: { hz: 0.8, amp: 1, sesgo: 0.3 }, reverencia: { cadaS: 30, duraS: 6, hondo: 1 }, vuelta: { cadaS: 30, duraS: 8 } },
  },
};

export interface FuenteExpresion {
  readonly que: string;
  readonly reality: "real" | "nuestro";
  readonly fuente: string;
}

export const FUENTES_EXPRESION: readonly FuenteExpresion[] = [
  { que: "la «sonrisa» del delfín: la línea de su boca sube hacia atrás por su anatomía, no por lo que siente; aquí la usamos como su cara feliz", reality: "real", fuente: "Wikipedia, https://en.wikipedia.org/wiki/Common_bottlenose_dolphin (la boca curvada, fija); Kuczaj y Eskelinen 2014, «Why do dolphins play?», Animal Behavior and Cognition 1(2): 113–127" },
  { que: "la reverencia de juego del perro (las patas de delante estiradas, el pecho al suelo, la grupa alta): invita a jugar y se repite durante el juego", reality: "real", fuente: "Bekoff 1977, «Social communication in canids: evidence for the evolution of a stereotyped mammalian display», Science 197: 1097–1099; Bekoff 1995, «Play signals as punctuation», Behaviour 132: 419–429" },
  { que: "la cara de juego: la boca abierta y relajada", reality: "real", fuente: "van Hooff 1972, «A comparative approach to the phylogeny of laughter and smiling», en Hinde (ed.) Non-verbal Communication; Fox 1970, «A comparative study of the development of facial expressions in canids», Behaviour 36: 49–73" },
  { que: "contento, el perro menea la cola más hacia la derecha", reality: "real", fuente: "Quaranta, Siniscalchi y Vallortigara 2007, «Asymmetric tail-wagging responses by dogs to different emotive stimuli», Current Biology 17: R199–R201" },
  { que: "la sonrisa que llega a los ojos: las mejillas suben y los entornan (la de Duchenne)", reality: "real", fuente: "Ekman, Davidson y Friesen 1990, «The Duchenne smile», J. Pers. Soc. Psychol. 58: 342–353; en perros, DogFACS (Waller et al. 2013, PLoS ONE 8: e82686)" },
  { que: "las carreras locas del perro contento, corriendo y dando vueltas (FRAPs, «zoomies»)", reality: "real", fuente: "Wikipedia, https://en.wikipedia.org/wiki/Zoomies" },
  { que: "los números de cada emoción (cuánto sube la comisura, cada cuánto la reverencia y la vuelta), la exageración de los gigantes y que un ictiosaurio o un pez sonría", reality: "nuestro", fuente: "nuestro (O14): para que se lea de lejos lo que sienten" },
];

/** A face at a moment: its parameters plus the blink (0 open, 1 shut). */
export interface CaraViva {
  readonly comisura: number;
  readonly boca: number;
  readonly ojoSonrisa: number;
  readonly ceja: number;
  readonly parpado: number;
}

/**
 * Its face at `t` s: its emotion's, blinking now and then (the portraits' blink, cinematicas/domain/dialogo.ts, at its own
 * pace; `semilla` so a pair does not blink together) and, at play, panting a little with its mouth open.
 */
export function caraEn(e: Emocion, t: number, semilla = 0): CaraViva {
  const c = EXPRESIONES[e].cara;
  const jadeo = c.boca > 0 ? c.boca * (0.8 + 0.2 * Math.sin(2 * Math.PI * 0.9 * t + semilla)) : 0;
  const p = parpadoEn(Math.max(0, t * c.parpadeo + semilla * 2.3), "sorpresa");
  // Smiling eyes are half shut already: a blink starts from there.
  return { comisura: c.comisura, boca: jadeo, ojoSonrisa: c.ojoSonrisa, ceja: c.ceja, parpado: Math.max(p, 0.2 * c.ojoSonrisa) };
}

/** From face `a` to face `b` (k 0–1). */
export function mezclaCara(a: CaraViva, b: CaraViva, k: number): CaraViva {
  const q = Math.max(0, Math.min(1, k));
  const m = (x: number, y: number) => x + (y - x) * q;
  return { comisura: m(a.comisura, b.comisura), boca: m(a.boca, b.boca), ojoSonrisa: m(a.ojoSonrisa, b.ojoSonrisa), ceja: m(a.ceja, b.ceja), parpado: m(a.parpado, b.parpado) };
}

const suave = (k: number): number => {
  const q = Math.max(0, Math.min(1, k));
  return q * q * (3 - 2 * q);
};

/** Its body at play at `t` s: the extra wag (−1..1 plus its bias), the play bow (0–1, down and back up) and a spin's progress (0–1; 0 when not spinning). */
export function juegoEn(e: Emocion, t: number, semilla = 0): { readonly cola: number; readonly reverencia: number; readonly vuelta: number } {
  const C = EXPRESIONES[e].cuerpo;
  const cola = C.cola.amp * (Math.sin(2 * Math.PI * C.cola.hz * t + semilla) + C.cola.sesgo);
  let reverencia = 0;
  if (C.reverencia.cadaS > 0) {
    const u = (((t + semilla) % C.reverencia.cadaS) + C.reverencia.cadaS) % C.reverencia.cadaS;
    // Down quickly, held (the challenging, innocent pose), and up: then the dash.
    if (u < C.reverencia.duraS) reverencia = C.reverencia.hondo * Math.min(suave(u / (0.2 * C.reverencia.duraS)), suave((C.reverencia.duraS - u) / (0.2 * C.reverencia.duraS)));
  }
  let vuelta = 0;
  if (C.vuelta.cadaS > 0) {
    // Half a period after the bow: bow, dash, spin, back to the bow.
    const u = (((t + semilla + C.vuelta.cadaS / 2) % C.vuelta.cadaS) + C.vuelta.cadaS) % C.vuelta.cadaS;
    if (u < C.vuelta.duraS) vuelta = suave(u / C.vuelta.duraS);
  }
  return { cola, reverencia, vuelta };
}

/** A guardian on its round plays (with its emblem at play in its wake); resting, it is calm. */
export const emocionDeRonda = (fase: "ronda" | "descanso"): Emocion => (fase === "ronda" ? "juego" : "calma");

/**
 * How much its face is drawn bigger than its own (nuestro): ×1 up to 10 m; a giant of kilometres, seen from hundreds of
 * metres, ×2,5 (a wider smile line, rounder smiling eyes), never more than ×3.
 */
export const exageraCara = (largoM: number): number => Math.min(3, Math.max(1, 1 + 0.5 * Math.log10(Math.max(1, largoM / 10))));

// ── Where its face is, from its skeleton (the library's bones: ojo-*, mandibula, mandibula-*) ────────────────────────

export type P3 = readonly [number, number, number];

/** The bones it needs (fauna/data/morfologia's `Hueso`, by shape). */
export interface HuesoCara {
  readonly id: string;
  readonly padre: string | null;
  readonly en: P3;
  readonly centro: P3;
  readonly tam: P3;
}

export interface OjoCara {
  readonly hueso: string;
  readonly lado: -1 | 1;
  /** Its semi-axes in its bone's frame (L). */
  readonly r: P3;
}

/** A line of its mouth: from `desde` to its corner `hasta` (in its bone's frame, L), the corner going up when it smiles. */
export interface LadoBoca {
  readonly desde: P3;
  readonly hasta: P3;
  /** Which way is out of its skin there (unit, the bone's frame): its side for a jaw, forward for a face. */
  readonly fuera: P3;
}

export interface AnclasCara {
  readonly ojos: readonly OjoCara[];
  readonly boca?: { readonly hueso: string; readonly lados: readonly LadoBoca[] };
}

/**
 * Its eyes and its mouth from its bones: every `ojo-*` (its side, half its block); the mouth, along the top of its lower
 * jaw (`mandibula`) on each side from the tip back to the corner (a long snout: the dolphin's smile); or, with two
 * mandibles (`mandibula-izq/der`, an insect), across its face from the middle to each. None: no mouth (the horseshoe
 * crab's is under it).
 */
export function anclasCara(esq: readonly HuesoCara[]): AnclasCara {
  const ojos: OjoCara[] = esq
    .filter((h) => /^ojo-(izq|der)$/.test(h.id))
    .map((h) => ({ hueso: h.id, lado: (h.en[0] < 0 || h.id.endsWith("izq") ? -1 : 1) as -1 | 1, r: [h.tam[0] / 2, h.tam[1] / 2, h.tam[2] / 2] as P3 }));
  const m = esq.find((h) => h.id === "mandibula");
  if (m) {
    const [cx, cy, cz] = m.centro;
    const [tx, ty, tz] = m.tam;
    const lados = ([-1, 1] as const).map((s) => ({ desde: [cx + (s * tx) / 2, cy + ty / 2, cz + tz / 2] as P3, hasta: [cx + (s * tx) / 2, cy + ty / 2, cz - tz / 2] as P3, fuera: [s, 0, 0] as P3 }));
    return { ojos, boca: { hueso: m.id, lados } };
  }
  const mi = esq.find((h) => h.id === "mandibula-izq");
  const md = esq.find((h) => h.id === "mandibula-der");
  if (mi && md && mi.padre && mi.padre === md.padre) {
    const medio: P3 = [(mi.en[0] + md.en[0]) / 2, (mi.en[1] + md.en[1]) / 2, (mi.en[2] + md.en[2]) / 2];
    return { ojos, boca: { hueso: mi.padre, lados: [mi, md].map((h) => ({ desde: medio, hasta: h.en, fuera: [0, 0, 1] as P3 })) } };
  }
  return { ojos };
}
