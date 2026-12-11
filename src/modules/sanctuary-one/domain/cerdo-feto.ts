/**
 * D104 (Berón 2026-12-11 18:19: «la animación debe mostrar el feto y las demás etapas (no se ven)»): the pig's FETUS
 * with its own proportions each day, and the gestation replayed in the birth's cinematic.
 *
 * Why it was not seen (T84): the birth's cinematic began at the birth (k = 1), when the piglet was already whole; the
 * stages before it happened over the setting's minutes, with no one looking, and the camera of the cinematic stood
 * 400 m away (the size of the sac), where an 8 m embryo is a dot. And the «fetus» was the grown pig shrunk: no big head,
 * no limb buds, legs stretched.
 *
 * Its shape (supuesto from real embryology: Patten 1948, «Embryology of the Pig», 3rd ed.; Marrable 1971, «The
 * Embryonic Pig: a Chronological Account»; Evans y Sack 1973, Anat. Histol. Embryol. 2: 11): limb buds from day ~17–18,
 * an embryo curled in a C with a head of almost half its length on day 21 (~1 cm), paddles and digits by day 25–30, the
 * snout's disc and the ears' pinnae by day 30–45, the hooves by day ~50, the hairs (bristles) from day ~75–90, the
 * teats by day ~35–60; less curled as it grows. The numbers between those days: ours (marked supuesto).
 *
 * Pure: the morphology library's pig skeleton (fauna/data/morfologia/cerdo.ts) reshaped (`remodelar`, as the octopus
 * grows) and its curled pose.
 */
import type { Hueso, V3 } from "@modules/fauna/data/morfologia/tipos";
import type { Pose } from "@modules/fauna/data/morfologia/gestos";
import { cerdoAt, GESTACION_DIAS, RECIEN_NACIDO_M, SACO, STAGES, type CerdoLook } from "./cerdo";

/** Each feature's size as a share of the newborn's (1 at term). */
export interface FetoForma {
  /** The head's size against the body (≈1,9 on day 21 … 1). */
  readonly cabeza: number;
  /** The limbs' length (buds … whole). */
  readonly patas: number;
  readonly pezunas: number;
  readonly orejas: number;
  /** The snout's length and its disc. */
  readonly hocico: number;
  readonly ojos: number;
  readonly cerdas: number;
  readonly mamas: number;
  readonly cola: number;
  /** How curled in a C (1 the embryo … ~0,45 at term). */
  readonly flexion: number;
}

const lin = (d: number, d0: number, d1: number, a: number, b: number): number => a + (b - a) * Math.min(1, Math.max(0, (d - d0) / (d1 - d0)));

export function fetoForma(dia: number): FetoForma {
  return {
    cabeza: lin(dia, 21, GESTACION_DIAS, 1.9, 1),
    patas: lin(dia, 18, 40, 0.2, 1),
    pezunas: lin(dia, 40, 52, 0, 1),
    orejas: lin(dia, 28, 50, 0.2, 1),
    hocico: lin(dia, 25, 48, 0.35, 1),
    ojos: lin(dia, 21, 35, 0.5, 1),
    cerdas: lin(dia, 75, 100, 0, 1),
    mamas: lin(dia, 35, 60, 0, 1),
    cola: lin(dia, 18, 30, 0.7, 1),
    flexion: lin(dia, 25, GESTACION_DIAS, 1, 0.45),
  };
}

/** A block never scales to 0 (three.js cannot invert it): what is not there yet is this small. */
const MIN = 0.02;
const por = (v: V3, f: number): V3 => (f === 1 ? v : [v[0] * f, v[1] * f, v[2] * f]);
const porV = (v: V3, f: V3): V3 => (f[0] === 1 && f[1] === 1 && f[2] === 1 ? v : [v[0] * f[0], v[1] * f[1], v[2] * f[2]]);

/** The pig's skeleton reshaped to its fetus of that form (at term, the same one). */
export function esqueletoFeto(esq: readonly Hueso[], f: FetoForma): readonly Hueso[] {
  const byId = new Map(esq.map((h) => [h.id, h]));
  const bajo = (h: Hueso, rol: (r: string) => boolean): boolean => {
    for (let p = h.padre ? byId.get(h.padre) : undefined; p; p = p.padre ? byId.get(p.padre) : undefined) if (rol(p.rol)) return true;
    return false;
  };
  const esPata = (r: string) => r === "escapula" || r === "femur-v";
  return esq.map((h) => {
    let en = h.en;
    let centro = h.centro;
    let tam = h.tam;
    // The head: the skull and everything on it, bigger (its pieces stay on it).
    if (h.rol === "craneo") tam = por(tam, f.cabeza);
    else if (bajo(h, (r) => r === "craneo")) (en = por(en, f.cabeza)), (centro = por(centro, f.cabeza)), (tam = por(tam, f.cabeza));
    // The limbs: buds that lengthen (the shoulder and hip stay where they join the body).
    if (esPata(h.rol)) (centro = por(centro, f.patas)), (tam = por(tam, f.patas));
    else if (bajo(h, esPata)) (en = por(en, f.patas)), (centro = por(centro, f.patas)), (tam = por(tam, f.patas));
    // The features that come later.
    const id = h.id;
    const aparece = h.rol === "pezuna" || id.startsWith("espolon") ? f.pezunas
      : h.rol === "oreja" ? f.orejas
      : id === "disco" || id.startsWith("narina") ? f.hocico
      : h.rol === "ojo" || h.rol === "pupila" ? f.ojos
      : id === "cerdas" ? f.cerdas
      : id.startsWith("mama") ? f.mamas
      : 1;
    if (aparece !== 1) tam = por(tam, Math.max(MIN, aparece));
    if (id === "hocico") tam = porV(tam, [1, 1, f.hocico]);
    if (h.rol === "cola") (en = por(en, f.cola)), (tam = por(tam, f.cola));
    return en === h.en && centro === h.centro && tam === h.tam ? h : { ...h, en, centro, tam };
  });
}

/** Curled in its sac: head on its chest, rump tucked, forelimbs folded back, hind limbs forward. */
export function poseFeto(f: FetoForma): Pose {
  const c = f.flexion;
  const giro: Record<string, V3> = {
    cuello: [1.2 * c, 0, 0],
    craneo: [0.6 * c, 0, 0],
    "columna-1": [-0.7 * c, 0, 0],
    pelvis: [-0.6 * c, 0, 0],
    "cola-0": [0.6 * c, 0, 0],
  };
  // Elbow and wrist bent (forearm up to the face, hoof back), hip and knee bent (knee to the belly, hoof forward).
  for (const s of ["izq", "der"]) {
    giro[`humero-${s}`] = [0.4, 0, 0];
    giro[`radio-cubito-${s}`] = [-1.6, 0, 0];
    giro[`mano-${s}`] = [1.4, 0, 0];
    giro[`femur-v-${s}`] = [-1.1, 0, 0];
    giro[`tibia-v-${s}`] = [1.3, 0, 0];
    giro[`pie-${s}`] = [-0.6, 0, 0];
  }
  return { giro, escala: {}, cuerpo: { y: 0, pitch: 0, roll: 0 } };
}

/** The cinematic of its birth first replays the gestation: this long on each prenatal stage (s). */
export const SEGUNDOS_POR_ESTADIO = 3;
const PRENATALES = STAGES.filter((s) => s.at < 1);
export const REPASO_S = PRENATALES.length * SEGUNDOS_POR_ESTADIO;

/** The gestation clock `k` shown `s` seconds into the replay: each stage its share, lingering on it (smoothstep). */
export function kRepaso(s: number): number {
  if (s <= 0) return 0;
  if (s >= REPASO_S) return 1;
  const i = Math.floor(s / SEGUNDOS_POR_ESTADIO);
  const x = s / SEGUNDOS_POR_ESTADIO - i;
  const a = PRENATALES[i]!.at;
  const b = PRENATALES[i + 1]?.at ?? 1;
  return a + (b - a) * x * x * (3 - 2 * x);
}

/** What the narrator says of each stage as it is seen («Día 35: Feto…»). */
export function lineasRepaso(): readonly { readonly texto: string; readonly en: number }[] {
  return PRENATALES.map((st, i) => ({ texto: `Día ${st.dia}: ${st.label}`, en: i * SEGUNDOS_POR_ESTADIO + 0.2 }));
}

/** How big what is to be seen is (m; the cinematic's `radioM`): the conceptus or the fetus, never less than 2 m. */
export function radioVista(p: CerdoLook): number {
  const cuerpo = p.largo * RECIEN_NACIDO_M;
  // The conceptus is drawn with a radius of blasto × the sac's width (s1-cerdo.ts): its whole length, twice that.
  const blasto = 2 * p.blasto * SACO.ancho * Math.max(1, p.hilo * 0.5);
  return Math.max(2, 0.6 * Math.max(cuerpo, blasto));
}

/** The look shown `s` seconds into the replay. */
export const vistaRepaso = (s: number): CerdoLook => cerdoAt(kRepaso(s));
