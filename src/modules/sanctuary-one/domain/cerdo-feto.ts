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
import { ESCALA_EMBLEMA } from "@modules/fauna/domain/emblema";
import { HILO_MAX_M } from "./cerdo-concepto";

/** The radius of the ball the thread winds into, as a share of the sac's width (ours). */
export const HILO_BOLA = 0.36;

/** Each feature's size as a share of the GROWN pig's (the morphology library's; the newborn's are `NEONATO`). */
export interface FetoForma {
  /** The head's size against the body (≈2,2 on day 22 … 1,3 the newborn … 1 grown). */
  readonly cabeza: number;
  /** The limbs' length (buds … whole) and thickness. */
  readonly patas: number;
  readonly grosorPatas: number;
  /** The trunk's width and depth (a newborn is slimmer than a grown pig). */
  readonly troncoAncho: number;
  readonly troncoAlto: number;
  readonly pezunas: number;
  readonly orejas: number;
  /** The snout's length, and its disc (big on a newborn's short snout). */
  readonly hocico: number;
  readonly disco: number;
  readonly ojos: number;
  /** Eyelids closed over the eyes (1) … open (0). */
  readonly parpados: number;
  readonly cerdas: number;
  readonly mamas: number;
  readonly cola: number;
  /** The tail's curl (a newborn's tail hangs straight). */
  readonly rizo: number;
  /** How curled in a C (1 the embryo … ~0,45 at term; 0 standing). */
  readonly flexion: number;
}

/**
 * A NEWBORN PIGLET'S proportions against a grown pig's (D127: «su forma al nacer no parece la de un bebé ni de un
 * recién nacido»): ~1,4 kg and ~28 cm (UNSW: 900–1600 g; Wikipedia, Domestic pig: 1,1–1,5 kg), a big head for its body
 * with a short snout and big eyes, open at birth; long thin legs (it stands and walks to the teat within minutes:
 * Wikipedia, Pig; Penn State «Raising pigs: farrowing»); a slim trunk, small upright ears, fine sparse hair, small teats,
 * a straight tail and the umbilical cord. The numbers: ours (supuesto), from photos of newborn Large White piglets
 * against grown sows.
 */
export const NEONATO: FetoForma = {
  cabeza: 1.3, patas: 1.12, grosorPatas: 0.78, troncoAncho: 0.84, troncoAlto: 0.92, pezunas: 1, orejas: 0.6, hocico: 0.72, disco: 0.85,
  ojos: 1.4, parpados: 0, cerdas: 0.3, mamas: 0.5, cola: 0.85, rizo: 0.15, flexion: 0.45,
};
/** The grown pig: the library's skeleton as it is. */
export const ADULTA: FetoForma = {
  cabeza: 1, patas: 1, grosorPatas: 1, troncoAncho: 1, troncoAlto: 1, pezunas: 1, orejas: 1, hocico: 1, disco: 1, ojos: 1, parpados: 0, cerdas: 1, mamas: 1, cola: 1, rizo: 1, flexion: 0,
};

const lin = (d: number, d0: number, d1: number, a: number, b: number): number => (d >= d1 ? b : d <= d0 ? a : a + ((b - a) * (d - d0)) / (d1 - d0));

/**
 * The fetus's form from day 22 (the early embryo before it: cerdo-concepto.ts `embrionForma`) to birth (`NEONATO`). Its
 * features in their real order (supuesto, with Patten 1948, Marrable 1971 and UNSW): paddles of limbs on day 22,
 * digits by ~30, the snout and the ears' pinnae from ~25–30, eyelids that close (~day 35–40) and open again before birth
 * (~95–105: it is born with its eyes open), hooves 38–52, teats 35–60, fine hair from ~75.
 */
export function fetoForma(dia: number): FetoForma {
  const N = NEONATO;
  return {
    cabeza: dia <= 40 ? lin(dia, 22, 40, 2.2, 1.8) : dia <= 70 ? lin(dia, 40, 70, 1.8, 1.5) : lin(dia, 70, GESTACION_DIAS, 1.5, N.cabeza),
    patas: dia <= 32 ? lin(dia, 22, 32, 0.3, 0.75) : lin(dia, 32, 50, 0.75, N.patas),
    grosorPatas: lin(dia, 22, 45, 1.25, N.grosorPatas),
    troncoAncho: lin(dia, 22, 60, 1.1, N.troncoAncho),
    troncoAlto: lin(dia, 22, 60, 1.1, N.troncoAlto),
    pezunas: lin(dia, 38, 52, 0, N.pezunas),
    orejas: lin(dia, 28, 50, 0.2, N.orejas),
    hocico: lin(dia, 25, 48, 0.35, N.hocico),
    disco: lin(dia, 25, 48, 0.35, N.disco),
    ojos: lin(dia, 22, 35, 0.6, N.ojos),
    parpados: dia < 70 ? lin(dia, 35, 40, 0, 1) : lin(dia, 95, 105, 1, 0),
    cerdas: lin(dia, 75, 100, 0, N.cerdas),
    mamas: lin(dia, 35, 60, 0, N.mamas),
    cola: lin(dia, 22, 30, 0.7, N.cola),
    rizo: lin(dia, 22, 30, 0, N.rizo),
    flexion: lin(dia, 25, GESTACION_DIAS, 1, N.flexion),
  };
}

/** Born, it grows from the newborn's proportions to the grown pig's (`t` 0 newborn … 1 grown); standing. */
export function formaCria(t: number): FetoForma {
  const x = Math.min(1, Math.max(0, t));
  const out = {} as Record<keyof FetoForma, number>;
  for (const key of Object.keys(ADULTA) as (keyof FetoForma)[]) out[key] = NEONATO[key] + (ADULTA[key] - NEONATO[key]) * x;
  out.flexion = 0;
  return out;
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
  const tronco = (r: string) => r === "columna" || r === "pelvis" || r === "cuello";
  const g = f.grosorPatas;
  return esq.map((h) => {
    let en = h.en;
    let centro = h.centro;
    let tam = h.tam;
    // The trunk: slimmer and shallower (what hangs on it moves with its sides); the body stands as high as its legs.
    if (tronco(h.rol)) tam = porV(tam, [f.troncoAncho, f.troncoAlto, 1]);
    if (h.padre && tronco(byId.get(h.padre)?.rol ?? "") && !tronco(h.rol)) en = porV(en, [f.troncoAncho, f.troncoAlto, 1]);
    if (!h.padre) en = porV(en, [1, f.patas, 1]);
    // The head: the skull and everything on it, bigger (its pieces stay on it).
    if (h.rol === "craneo") tam = por(tam, f.cabeza);
    else if (bajo(h, (r) => r === "craneo")) (en = por(en, f.cabeza)), (centro = por(centro, f.cabeza)), (tam = por(tam, f.cabeza));
    // The limbs: buds that lengthen (the shoulder and hip stay where they join the body), thick or thin.
    if (esPata(h.rol)) (centro = por(centro, f.patas)), (tam = porV(tam, [f.patas * g, f.patas, f.patas * g]));
    else if (bajo(h, esPata)) (en = por(en, f.patas)), (centro = por(centro, f.patas)), (tam = porV(tam, [f.patas * g, f.patas, f.patas * g]));
    // The features that come later.
    const id = h.id;
    const aparece = h.rol === "pezuna" || id.startsWith("espolon") ? f.pezunas
      : h.rol === "oreja" ? f.orejas
      : id === "disco" || id.startsWith("narina") ? f.disco
      : h.rol === "ojo" || h.rol === "pupila" ? f.ojos
      : id === "cerdas" ? f.cerdas
      : id.startsWith("mama") ? f.mamas
      : id === "rizo" ? f.rizo
      : 1;
    if (aparece !== 1) tam = por(tam, Math.max(MIN, aparece));
    // The eyelids grow over the eye while they are closed.
    if (h.rol === "parpado" && f.parpados > 0) (tam = porV(tam, [1 + 0.5 * f.parpados, 1 + 3 * f.parpados, 1])), (centro = [centro[0], centro[1] - 0.006 * f.parpados, centro[2]]);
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
export const SEGUNDOS_POR_ESTADIO = 2.5;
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

/** How big what is to be seen is (m; the cinematic's `radioM`): the conceptus (from a zygote of 12 cm here) or the body. */
export function radioVista(p: CerdoLook): number {
  const cuerpo = p.largo * RECIEN_NACIDO_M;
  const c = p.concepto;
  // Until it has a body; the thread winds in a ball inside the sac (`rutaHilo`): never wider than that ball.
  const concepto = p.fase === "celulas" || p.fase === "blastocisto" || p.fase === "hilo" ? Math.min(c.largo * ESCALA_EMBLEMA, HILO_BOLA * SACO.ancho * 1.2) : 0;
  return Math.max(0.06, 0.6 * Math.max(cuerpo, concepto));
}

/** The look shown `s` seconds into the replay. */
export const vistaRepaso = (s: number): CerdoLook => cerdoAt(kRepaso(s));

/**
 * The thread's path (days 11–20; m from the sac's middle, `n` + 1 points): its whole real metre (`HILO_MAX_M`, at the
 * emblem scale) wound into a ball of `HILO_BOLA` of the sac's width, as it lies folded in the womb (Geisert 1982). It grows
 * from its middle both ways (the embryonic disc stays in the middle): the drawing shows the stretch of today's length round
 * the middle. A spiral from pole to pole with small folds; its turns found so its length is the real one (ours).
 */
export function rutaHilo(n = 600): readonly (readonly [number, number, number])[] {
  const R = HILO_BOLA * SACO.ancho;
  const quiere = HILO_MAX_M * ESCALA_EMBLEMA;
  const ruta = (vueltas: number) => Array.from({ length: n + 1 }, (_, i) => {
    const u = i / n;
    const phi = 0.15 + (Math.PI - 0.3) * u;
    const th = 2 * Math.PI * vueltas * u;
    const r = R * (0.92 + 0.08 * Math.sin(2 * Math.PI * 17 * u));
    return [r * Math.sin(phi) * Math.cos(th), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(th)] as const;
  });
  const largo = (p: readonly (readonly [number, number, number])[]) => p.slice(1).reduce((t, q, i) => t + Math.hypot(q[0] - p[i]![0], q[1] - p[i]![1], q[2] - p[i]![2]), 0);
  let lo = 0, hi = 20;
  for (let it = 0; it < 40; it++) {
    const mid = (lo + hi) / 2;
    if (largo(ruta(mid)) < quiere) lo = mid;
    else hi = mid;
  }
  return ruta((lo + hi) / 2);
}
