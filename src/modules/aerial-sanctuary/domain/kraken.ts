import { escalaAnaconda, tamanoAnaconda, type TamanoAnaconda } from "@modules/sanctuary-one/domain/anaconda";
import { ML_ADULTO } from "@modules/sanctuary-one/domain/pulpo";
import { DIAS, proporciones } from "@modules/fauna/data/morfologia/pulpo";

/**
 * THE PROTECTOR OF SANCTUARY 2: THE KRAKEN, A GIANT OCTOPUS OF HUGE HEAD (D150, D151, T115; before, D133–D134, T103;
 * docs/design/emblemas-y-protectores.md). Berón, 2026-12-14: «el kraken debe comportarse como un pulpo, tener muchos
 * tentáculos y una cabeza gigante porque resaltará sobre todo por su enorme intelecto… para fase 2 se explotaría la
 * posibilidad de colocarle placas encima que harían de armadura» (his picture: a colossal grey-blue octopus with glowing
 * amber eyes and many long curling arms, by a submarine; docs/design/referencias/kraken-pulpo.webp).
 *
 * FICCIÓN, built on the real octopus (Octopus vulgaris, the same data as the maestro's, fauna/data/morfologia/pulpo.ts):
 * - its HEAD (the mantle) is twice a real octopus' for its arms (real: arms ~3 mantle lengths, Jereb et al. 2016; the
 *   kraken's, 1,5): its intellect. The real octopus has ~500 million neurons, two thirds of them in its arms, and a
 *   central brain wrapped round its oesophagus like a doughnut (Hochner 2012); it learns by watching another (Fiorito and
 *   Scotto 1992) and uses tools (it carries coconut shells to hide in, Finn et al. 2009);
 * - FOURTEEN ARMS (ours: «muchos tentáculos»; the maestro octopus has eight), long, with suckers, that crawl, explore with
 *   their tips and curl;
 * - grey-blue rough skin that changes colour and texture (Hanlon 2007), amber eyes that glow.
 * The legend stays as its story (Pontoppidan 1755: the sea monster of the Norwegian fishermen, «LEYENDA_KRAKEN»).
 *
 * Its size (D134, kept): as long as the anaconda of the 1 as she is in the game (3 569 m, 161 m thick): mantle, head and
 * arm, her length; an arm at its root, her thickness.
 *
 * Where it lives (ours, T115): clinging to the upper dome of the ship of the 2 (3 075 m, ×3 since D146) like an octopus on
 * the roof of its den, its arms spread over the wall, its head and mantle bulging inwards, its eyes on the ship's middle
 * and the black hole; never on the axis (the crab's way to the top hatch) nor near the hatch, and all of it above the
 * planets' plane (the floors' bubbles, the Sun and the planets, the gates). Its guard: while a horseshoe crab grows in the
 * black hole it lies still and watches; while the crab swims out it keeps still and lets it by (up the axis); with the
 * cradle empty, by day it crawls slowly round the dome (round the hatch, by its arms and with pulses of its siphon's jet)
 * and by night it lies in wait, dark and still. Pure.
 */
export const FUENTES_KRAKEN = {
  pontoppidan: "Pontoppidan, E. 1755, The Natural History of Norway, Londres: A. Linde, parte II, cap. VIII («Of certain Sea-Monsters», el kraken), https://archive.org/details/naturalhistoryNc1Pont",
  britannica: "Encyclopaedia Britannica, 2.ª ed. 1778, «Kraken» (resume a Pontoppidan: el lomo de milla y media, los brazos como mástiles, las 20–30 brazas, el remolino, los peces), https://jimclifford.ca/early_encyclopedia_britannica/articles/1778/eb_2nd_1778_008554.html",
  wiki: "Wikipedia, Kraken, https://en.wikipedia.org/wiki/Kraken (Pontoppidan 1753; la hafgufa del Konungs skuggsjá, c. 1250; Linneo, Microcosmus, 1735; Tennyson, «The Kraken», 1830)",
  hochner: "Hochner, B. 2012, An embodied view of octopus neurobiology, Current Biology 22: R887–R892, https://doi.org/10.1016/j.cub.2012.09.001",
  cerebro: "Wikipedia, Octopus (Nervous system and senses: ~500 millones de neuronas, dos tercios en los brazos; el cerebro central rodea el esófago), https://en.wikipedia.org/wiki/Octopus",
  fiorito: "Fiorito, G. y Scotto, P. 1992, Observational learning in Octopus vulgaris, Science 256: 545–547, https://doi.org/10.1126/science.256.5056.545",
  finn: "Finn, J. K., Tregenza, T. y Norman, M. D. 2009, Defensive tool use in a coconut-carrying octopus, Current Biology 19: R1069–R1070, https://doi.org/10.1016/j.cub.2009.10.052",
  hanlon: "Hanlon, R. 2007, Cephalopod dynamic camouflage, Current Biology 17: R400–R404, https://doi.org/10.1016/j.cub.2007.03.034",
  mather: "Mather, J. A. 1994, «Home» choice and modification by juvenile Octopus vulgaris: specialized intelligence and tool use?, Journal of Zoology 233: 359–368, https://doi.org/10.1111/j.1469-7998.1994.tb05270.x",
  wells: "Wells, M. J. 1978, Octopus: Physiology and Behaviour of an Advanced Invertebrate, Londres: Chapman & Hall (reptar con los brazos y el chorro del sifón)",
  medeiros: "Medeiros, S. L. de S. et al. 2021, Cyclic alternation of quiet and active sleep states in the octopus, iScience 24: 102223, https://doi.org/10.1016/j.isci.2021.102223",
  fao: "Jereb, Roper, Norman y Finn 2016, FAO Cephalopods of the World 3 (Octopus vulgaris: brazos de ~3 largos de manto)",
} as const;

/** The legend (ficción, cited): what Pontoppidan wrote of it; now its story, not its shape. */
export const LEYENDA_KRAKEN = {
  brazos: "sus brazos salen del agua como cuernos que engordan al subir, tan altos y gruesos como los mástiles de un barco mediano; si cogieran al mayor navío de guerra lo hundirían",
  bajio: "donde está, los pescadores sondan 20–30 brazas en lugar de 80–100: el fondo ha subido; los peces se juntan encima",
  remolino: "al hundirse despacio levanta un oleaje y un remolino que tragan lo que hay alrededor",
  come: "unos meses come sin parar y otros vacía; esa agua espesa atrae a los peces, y entonces abre los brazos y se los traga",
  source: `${FUENTES_KRAKEN.pontoppidan}; ${FUENTES_KRAKEN.britannica}`,
  label: "ficcion",
} as const;

/** The real octopus' mind (real, cited): what its giant head stands for. */
export const MENTE_PULPO = {
  neuronas: 500e6,
  enBrazos: 2 / 3,
  cerebro: "el cerebro central, en forma de rosquilla, rodea el esófago",
  aprende: "aprende mirando a otro pulpo (Fiorito y Scotto 1992)",
  herramientas: "lleva cáscaras de coco para esconderse en ellas (Finn et al. 2009)",
  source: `${FUENTES_KRAKEN.hochner}; ${FUENTES_KRAKEN.cerebro}; ${FUENTES_KRAKEN.fiorito}; ${FUENTES_KRAKEN.finn}`,
  label: "real",
} as const;

/** The anaconda of the 1 as she is in the game (s1-anaconda.ts: her head as wide as the grown octopus'): the reference. */
export const ANACONDA_JUEGO: TamanoAnaconda = tamanoAnaconda(escalaAnaconda(proporciones(DIAS.adulto).cabeza * ML_ADULTO));

/** How many arms (ficción, ours: «muchos tentáculos», more than the maestro octopus' eight). */
export const BRAZOS_KRAKEN = 14;
/** The real octopus' arms, in mantle lengths (pulpo.ts, Jereb et al. 2016: ~3). */
export const BRAZO_PULPO_REAL = proporciones(DIAS.adulto).brazo;
/** Its head (mantle) for its arms, against the real octopus' (ficción, ours: twice, its intellect). */
export const CABEZA_KRAKEN = 2;
/** Its proportions in mantle lengths (ML; ours, from the real octopus: mantle 0,6 ML wide, head 0,5 — the kraken's, rounder). */
export const PROPORCION_KRAKEN = {
  brazo: BRAZO_PULPO_REAL / CABEZA_KRAKEN,
  manto: { ancho: 0.8, hondo: 0.6 },
  cabeza: { largo: 0.3, ancho: 0.62, hondo: 0.48 },
  /** Its eyes' diameter (real adult: 0,12 ML, pulpo.ts). */
  ojo: proporciones(DIAS.adulto).ojo,
} as const;
/** Pieces of each arm and how much it thins to the tip (ours). */
export const PIEZAS_BRAZO = 32;
export const AFILA_BRAZO = 0.86;

export interface TallaKraken {
  readonly manto: { readonly largo: number; readonly ancho: number; readonly hondo: number };
  readonly cabeza: { readonly largo: number; readonly ancho: number; readonly hondo: number };
  readonly brazo: { readonly largo: number; readonly grosor: number };
  readonly ojo: number;
  readonly total: number;
}

/** THE RULE (D134, T115): mantle, head and arm, the reference's length; an arm at its root, its thickness. */
export function tallaKraken(ref: { readonly largo: number; readonly grosor: number } = ANACONDA_JUEGO): TallaKraken {
  const P = PROPORCION_KRAKEN;
  const ml = ref.largo / (1 + P.cabeza.largo + P.brazo);
  return {
    manto: { largo: ml, ancho: P.manto.ancho * ml, hondo: P.manto.hondo * ml },
    cabeza: { largo: P.cabeza.largo * ml, ancho: P.cabeza.ancho * ml, hondo: P.cabeza.hondo * ml },
    brazo: { largo: P.brazo * ml, grosor: ref.grosor },
    ojo: P.ojo * ml,
    total: ref.largo,
  };
}
export const TALLA_KRAKEN = tallaKraken();

/** Its scale: metres per L (its body's unit, the mantle length, as the octopus'). */
export const escalaKraken = (t: TallaKraken = TALLA_KRAKEN): number => t.manto.largo;

/** Its shape in L (the morphology library builds it from this: fauna/data/morfologia/santuario2-protector.ts). */
export const FORMA_KRAKEN = {
  manto: PROPORCION_KRAKEN.manto,
  cabeza: PROPORCION_KRAKEN.cabeza,
  brazo: PROPORCION_KRAKEN.brazo,
  grosor: TALLA_KRAKEN.brazo.grosor / TALLA_KRAKEN.manto.largo,
  ojo: PROPORCION_KRAKEN.ojo,
} as const;

/** Piece i's thickness, in L (thinning to the tip). */
export const grosorPieza = (i: number): number => FORMA_KRAKEN.grosor * (1 - (AFILA_BRAZO * i) / (PIEZAS_BRAZO - 1));

export interface P3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}
export interface Esfera extends P3 {
  readonly r: number;
}
/** An ellipsoid: its middle, its three axes (unit) and its half sizes along them. */
export interface Elipsoide {
  readonly c: P3;
  readonly ejes: readonly [P3, P3, P3];
  readonly semi: readonly [number, number, number];
}

/**
 * ITS PLACE IN THE SHIP (ours, T115): the middle of its arms' crown on the dome `polarBoca`° from the top pole, `pared` m
 * off the wall; its head over the crown and its mantle on, towards the pole; nothing of it under `suelo` m over the
 * sphere's middle (the planets' plane and their orbits reach ~750 m over it) nor nearer the axis than `eje` m.
 */
export const NAVE_KRAKEN = { polarBoca: 40, pared: 30, suelo: 900, eje: 250 } as const;
/** Its arms' crown: the ring of their roots, in L (ours) and the arc (°) left free over the head and mantle. */
export const CORONA = { raiz: 0.17, libre: 70 } as const;

/** Its heights in a sphere of radius `r`, m over its middle: its mantle's middle and its arms' crown. */
export const alturasKraken = (r: number, T: TallaKraken = TALLA_KRAKEN): { readonly mantoY: number; readonly bocaY: number } => {
  const pc = (NAVE_KRAKEN.polarBoca * Math.PI) / 180;
  const pm = pc - posManto(T) / r;
  return { mantoY: (r - NAVE_KRAKEN.pared - T.manto.hondo / 2) * Math.cos(pm), bocaY: (r - NAVE_KRAKEN.pared) * Math.cos(pc) };
};
/** How far, along the wall, its mantle's middle is from its crown (m): the head, then the mantle (overlapping 15 %). */
const posManto = (T: TallaKraken): number => 0.85 * (T.cabeza.largo / 2 + T.manto.largo / 2);

/** Each arm's angle on the wall (rad, from the pole's way, towards its east), all round but over its head (ours). */
export const anguloBrazo = (k: number): number => {
  const l = (CORONA.libre * Math.PI) / 180;
  return l + ((2 * Math.PI - 2 * l) * k) / (BRAZOS_KRAKEN - 1);
};

/**
 * How it moves (ours, from the octopus' own way, Wells 1978; Hochner 2012): each arm bends away from the low wall, waves
 * a little (a wave down it), explores with its tip (a slow sweep of its own) and curls it. `vivo` 0–1: how much it moves
 * (0, still).
 */
export const MUEVE_KRAKEN = { ola: 0.22, olaM: 760, olaS: 14, explora: 0.28, exploraS: 90, rizo: 1.35 * Math.PI, rizoDesde: 0.66, alza: 0.9 } as const;

export interface KrakenEnNave {
  /** Its crown's middle, and its heading (the azimuth where it clings, from +x towards +z, as data/esfera.ts). */
  readonly boca: P3;
  readonly yaw: number;
  readonly manto: Elipsoide;
  readonly cabeza: Elipsoide;
  /** Its eyes' middles and radius (they look at the ship's middle). */
  readonly ojos: readonly [P3, P3];
  readonly ojoR: number;
  /** Each arm's joints, root first and tip last (PIEZAS_BRAZO + 1 points, one piece apart). */
  readonly brazos: readonly (readonly P3[])[];
  /** Each piece's thickness, m. */
  readonly grosor: readonly number[];
  /** The wall's outward normal at each joint (its suckers face it: it clings). */
  readonly fuera: readonly (readonly P3[])[];
}

const add = (a: P3, b: P3, k = 1): P3 => ({ x: a.x + b.x * k, y: a.y + b.y * k, z: a.z + b.z * k });
const sc = (a: P3, k: number): P3 => ({ x: a.x * k, y: a.y * k, z: a.z * k });
const norm = (a: P3): P3 => sc(a, 1 / (Math.hypot(a.x, a.y, a.z) || 1));

/** The frame on the sphere at polar angle `p` and azimuth `a`: outward, towards the pole and east (round +y). */
function marco(p: number, a: number): { fuera: P3; norte: P3; este: P3 } {
  return {
    fuera: { x: Math.sin(p) * Math.cos(a), y: Math.cos(p), z: Math.sin(p) * Math.sin(a) },
    norte: { x: -Math.cos(p) * Math.cos(a), y: Math.sin(p), z: -Math.cos(p) * Math.sin(a) },
    este: { x: -Math.sin(a), y: 0, z: Math.cos(a) },
  };
}

/** A point on the wall (u m east, v m north of the crown's foot along the wall, as a map), `h` m in from it. */
function enPared(E: Esfera, yaw: number, u: number, v: number, h: number): { p: P3; fuera: P3 } {
  const pc = (NAVE_KRAKEN.polarBoca * Math.PI) / 180;
  const M = marco(pc, yaw);
  const d = Math.hypot(u, v);
  const a = d / E.r;
  const t = d > 0 ? norm(add(sc(M.este, u), M.norte, v)) : M.norte;
  const f = add(sc(M.fuera, Math.cos(a)), t, Math.sin(a));
  return { p: add(E, f, E.r - h), fuera: f };
}

/** Where it clings in the sphere E at azimuth `yaw`, at time `t` (s), moving `vivo` (0–1): its body and its arms. */
export function krakenEnNave(E: Esfera, yaw: number, t = 0, vivo = 1, T: TallaKraken = TALLA_KRAKEN): KrakenEnNave {
  const pc = (NAVE_KRAKEN.polarBoca * Math.PI) / 180;
  const pa = NAVE_KRAKEN.pared;
  const boca = enPared(E, yaw, 0, 0, pa + T.brazo.grosor / 2).p;
  const cuerpo = (v: number, s: { ancho: number; hondo: number; largo: number }): Elipsoide => {
    const p = pc - v / E.r;
    const M = marco(p, yaw);
    return { c: add(E, M.fuera, E.r - pa - s.hondo / 2), ejes: [M.este, M.norte, sc(M.fuera, -1)], semi: [s.ancho / 2, s.largo / 2, s.hondo / 2] };
  };
  const cabeza = cuerpo(0, T.cabeza);
  const manto = cuerpo(posManto(T), T.manto);
  // Its eyes: on the head's sides, a little to the front (inwards) and up (ours: they look at the ship's middle).
  const [ex, ey, ez] = cabeza.ejes;
  const ojos = ([-1, 1] as const).map((s) => add(add(add(cabeza.c, ex, s * cabeza.semi[0] * 0.62), ey, cabeza.semi[1] * 0.3), ez, cabeza.semi[2] * 0.72)) as unknown as [P3, P3];
  const L = T.brazo.largo;
  const rad = (s: number): number => (T.brazo.grosor / 2) * (1 - AFILA_BRAZO * Math.min(1, s / L));
  const l = L / PIEZAS_BRAZO;
  const Mv = MUEVE_KRAKEN;
  const brazos: P3[][] = [];
  const fuera: P3[][] = [];
  for (let k = 0; k < BRAZOS_KRAKEN; k++) {
    const al = anguloBrazo(k);
    // Bend away from the low wall, to its side (east or west), more the further south it starts.
    const lado = Math.sin(al) >= 0 ? 1 : -1;
    const destino = lado > 0 ? Math.PI / 2 : (3 * Math.PI) / 2;
    const dobla = 0.95 * (destino - al);
    const rizo = (k % 2 ? 1 : -1) * Mv.rizo;
    const N = 200;
    const ds = L / N;
    let u = Math.sin(al) * CORONA.raiz * T.manto.largo;
    let v = Math.cos(al) * CORONA.raiz * T.manto.largo;
    const linea: P3[] = [];
    const normales: P3[] = [];
    const explora = vivo * Mv.explora * Math.sin((2 * Math.PI * t) / Mv.exploraS + 1.7 * k);
    for (let j = 0; j <= N; j++) {
      const s = j * ds;
      const x = s / L;
      const enRizo = Math.max(0, (x - Mv.rizoDesde) / (1 - Mv.rizoDesde));
      const ola = vivo * Mv.ola * x * Math.sin((2 * Math.PI * s) / Mv.olaM - (2 * Math.PI * t) / Mv.olaS + 1.3 * k);
      const psi = al + dobla * x + explora * x * x + rizo * enRizo * enRizo + ola;
      // Its tip rises off the wall as it curls (ours: «explora»).
      const h = pa + rad(s) + Mv.alza * T.brazo.grosor * enRizo * enRizo;
      const w = enPared(E, yaw, u, v, h);
      linea.push(w.p);
      normales.push(w.fuera);
      u += Math.sin(psi) * ds;
      v += Math.cos(psi) * ds;
    }
    const cadena = caminar(linea, l, PIEZAS_BRAZO);
    brazos.push(cadena);
    fuera.push(cadena.map((p) => norm({ x: p.x - E.x, y: p.y - E.y, z: p.z - E.z })));
  }
  const grosor = Array.from({ length: PIEZAS_BRAZO }, (_, i) => grosorPieza(i) * escalaKraken(T));
  return { boca, yaw, manto, cabeza, ojos, ojoR: T.ojo / 2, brazos, grosor, fuera };
}

/** `n` pieces of length `l` from the polyline's first point, each ending on the polyline (a chain laid along it). */
export function caminar(linea: readonly P3[], l: number, n: number): P3[] {
  const out: P3[] = [linea[0]!];
  let J = linea[0]!;
  let i = 1;
  while (out.length <= n) {
    // The first vertex at l or more from J; the point between it and the one before at exactly l.
    while (i < linea.length && Math.hypot(linea[i]!.x - J.x, linea[i]!.y - J.y, linea[i]!.z - J.z) < l) i++;
    if (i >= linea.length) {
      const a = linea[linea.length - 2]!;
      const b = linea[linea.length - 1]!;
      const d = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z) || 1;
      J = { x: J.x + ((b.x - a.x) / d) * l, y: J.y + ((b.y - a.y) / d) * l, z: J.z + ((b.z - a.z) / d) * l };
      out.push(J);
      continue;
    }
    const a = linea[i - 1]!;
    const b = linea[i]!;
    // |a + t(b − a) − J| = l, t in [0, 1].
    const d = { x: b.x - a.x, y: b.y - a.y, z: b.z - a.z };
    const w = { x: a.x - J.x, y: a.y - J.y, z: a.z - J.z };
    const A = d.x * d.x + d.y * d.y + d.z * d.z;
    const Bq = 2 * (d.x * w.x + d.y * w.y + d.z * w.z);
    const C = w.x * w.x + w.y * w.y + w.z * w.z - l * l;
    const t = A > 0 ? Math.max(0, Math.min(1, (-Bq + Math.sqrt(Math.max(0, Bq * Bq - 4 * A * C))) / (2 * A))) : 1;
    J = { x: a.x + d.x * t, y: a.y + d.y * t, z: a.z + d.z * t };
    out.push(J);
  }
  return out;
}

const segDist = (p: P3, a: P3, b: P3): number => {
  const d = { x: b.x - a.x, y: b.y - a.y, z: b.z - a.z };
  const L2 = d.x * d.x + d.y * d.y + d.z * d.z;
  const t = L2 > 0 ? Math.max(0, Math.min(1, ((p.x - a.x) * d.x + (p.y - a.y) * d.y + (p.z - a.z) * d.z) / L2)) : 0;
  return Math.hypot(p.x - a.x - d.x * t, p.y - a.y - d.y * t, p.z - a.z - d.z * t);
};
const dot = (a: P3, b: P3): number => a.x * b.x + a.y * b.y + a.z * b.z;

/** How far a point is from an ellipsoid (m; under 0, inside): along the ray from its middle (a slight overestimate off its axes). */
export function distanciaElipsoide(p: P3, e: Elipsoide): number {
  const d = { x: p.x - e.c.x, y: p.y - e.c.y, z: p.z - e.c.z };
  const l = e.ejes.map((a) => dot(d, a));
  const k = Math.hypot(l[0]! / e.semi[0], l[1]! / e.semi[1], l[2]! / e.semi[2]);
  const r = Math.hypot(l[0]!, l[1]!, l[2]!);
  return k > 0 ? r * (1 - 1 / k) : -Math.min(...e.semi);
}

/** How far a point is from its body (m; under 0, inside it): its arms' pieces (minus their half thickness), head and mantle. */
export function distanciaAlKraken(p: P3, K: KrakenEnNave): number {
  let best = Math.min(distanciaElipsoide(p, K.manto), distanciaElipsoide(p, K.cabeza));
  for (const b of K.brazos) for (let i = 0; i + 1 < b.length; i++) best = Math.min(best, segDist(p, b[i]!, b[i + 1]!) - K.grosor[i]! / 2);
  return best;
}

/**
 * THE CRAB'S WAY OUT past it (ours, T115): straight up the axis from the cradle `desde` to the hatch `hasta` (the kraken
 * clings to the dome away from the axis and lets it by). Checked in kraken.test.ts and emblema-s2.test.ts.
 */
export function salidaCangrejo(E: Esfera, _yaw: number, desde: P3, hasta: P3): P3[] {
  return [desde, { x: E.x, y: desde.y, z: E.z }, { x: E.x, y: hasta.y, z: E.z }, hasta];
}

export type TareaKraken = "guarda" | "deja-pasar" | "ronda" | "acecha";
export interface TramoKraken {
  readonly que: TareaKraken;
  readonly label: string;
  /** How much its arms move (0–1). */
  readonly vivo: number;
}
/** Its hours (ours): by day it crawls round the dome, by night it lies in wait (the octopus' quiet sleep, Medeiros et al. 2021). */
export const NOCHE_KRAKEN = { desde: 20, hasta: 6 } as const;

/** What it does at `hour`, with a horseshoe crab growing in the black hole (`cuna`) or swimming out (`sale`). */
export function tramoKraken(hour: number, cuna: boolean, sale = false): TramoKraken {
  if (sale) return { que: "deja-pasar", vivo: 0.2, label: "Deja pasar al cangrejo herradura que sale: agarrado a la cúpula, quieto y pálido, lo sigue con los ojos mientras sube por el eje hasta la compuerta de arriba" };
  if (cuna) return { que: "guarda", vivo: 0.35, label: "Guarda la cuna del emblema: agarrado a la cúpula como un pulpo en el techo de su guarida, con sus ojos ámbar en el agujero negro donde se gesta un cangrejo herradura; las puntas de sus brazos tantean la pared" };
  const h = ((hour % 24) + 24) % 24;
  if (h >= NOCHE_KRAKEN.desde || h < NOCHE_KRAKEN.hasta) return { que: "acecha", vivo: 0.12, label: "De noche, al acecho: quieto, oscuro y con la piel erizada en papilas, como la roca de la cúpula (el camuflaje del pulpo)" };
  return { que: "ronda", vivo: 1, label: "Ronda la compuerta de arriba: repta por la cúpula con sus catorce brazos, que exploran la pared con las puntas, y a ratos se impulsa con un chorro del sifón" };
}

/** How fast it crawls round the dome by day (ours: its crown at ~4 m/s, with a jet of its siphon every 30 s, up to ~16 m/s). */
export const VEL_KRAKEN = 4;
export const CHORRO_KRAKEN = { cadaS: 30, dura: 0.2, vel: 16 } as const;
/** Its speed at time t (s): crawling, and a jet now and then. */
export const velKraken = (t: number): number => {
  const f = (((t % CHORRO_KRAKEN.cadaS) + CHORRO_KRAKEN.cadaS) % CHORRO_KRAKEN.cadaS) / CHORRO_KRAKEN.cadaS;
  return f < CHORRO_KRAKEN.dura ? VEL_KRAKEN + (CHORRO_KRAKEN.vel - VEL_KRAKEN) * Math.sin((Math.PI * f) / CHORRO_KRAKEN.dura) : VEL_KRAKEN;
};
/** Whether its siphon jets at time t. */
export const chorroKraken = (t: number): boolean => velKraken(t) > VEL_KRAKEN + 1e-9;
/** Its turn round the axis in dt at time t (rad). */
export const giroKraken = (dt: number, E: Esfera, t = 0): number =>
  (velKraken(t) * dt) / ((E.r - NAVE_KRAKEN.pared) * Math.sin((NAVE_KRAKEN.polarBoca * Math.PI) / 180));

/**
 * PHASE 2 (D151, prepared, OFF): armour plates over its head and mantle (Berón: «placas encima que harían de armadura»).
 * Ours: rows of overlapping plates on the mantle's outer face, like scales laid from the head back. While `activa` is
 * false nothing is drawn; the plates are worked out and checked (kraken.test.ts) so turning it on is one switch.
 */
export const ARMADURA_KRAKEN = { activa: false, filas: 5, porFila: 7, grosor: 18, cubre: 0.8 } as const;
export interface Placa {
  readonly c: P3;
  /** Its outward normal (from the body). */
  readonly n: P3;
  /** Its half sizes, m: across, along, thick. */
  readonly semi: readonly [number, number, number];
}
/** The plates of its armour (phase 2) on its mantle, laid over its outer half. */
export function placasArmadura(K: KrakenEnNave, A: { readonly filas: number; readonly porFila: number; readonly grosor: number; readonly cubre: number } = ARMADURA_KRAKEN): Placa[] {
  const e = K.manto;
  const out: Placa[] = [];
  for (let f = 0; f < A.filas; f++) {
    // Rows from the head end to the tip (the mantle's own −y to +y), over its inner face (its +z: towards the ship's middle).
    const b = -A.cubre + (2 * A.cubre * (f + 0.5)) / A.filas;
    for (let i = 0; i < A.porFila; i++) {
      const a = (-0.4 + (0.8 * (i + 0.5)) / A.porFila) * Math.PI;
      const cb = Math.sqrt(Math.max(0, 1 - b * b));
      const l = [Math.sin(a) * cb, b, Math.cos(a) * cb];
      const pos = add(add(add(e.c, e.ejes[0], l[0]! * e.semi[0]), e.ejes[1], l[1]! * e.semi[1]), e.ejes[2], l[2]! * e.semi[2]);
      const n = norm(add(add(sc(e.ejes[0], l[0]! / e.semi[0]), e.ejes[1], l[1]! / e.semi[1]), e.ejes[2], l[2]! / e.semi[2]));
      const ancho = (Math.PI * 0.8 * e.semi[0] * cb) / A.porFila;
      const largo = (2 * A.cubre * e.semi[1]) / A.filas;
      out.push({ c: pos, n, semi: [ancho * 0.6, largo * 0.65, A.grosor / 2] });
    }
  }
  return out;
}

/**
 * T120 (D158): ITS BODY IS SOLID FOR THE OTHERS. Berón saw the deep-sea fauna and the swimming maestros go through it.
 * - `bolasKraken`: balls that cover all of it (each arm, two pieces a ball; its head and mantle, a ball as wide as their
 *   longest half), for whoever keeps out of balls (the fauna, application/fauna-abisal.ts `aire`). Conservative.
 * - `esquivaKraken`: a way (the maestros' and her flights, as polylines) bent so that it never comes within `margen` m
 *   of it: a stretch that would cross it goes down under it (all of it is over its lowest point, `bajoKraken`), across
 *   and up again; from among its arms, out towards the ship's middle first. Nuestro. Checked in kraken.test.ts.
 */
export interface BolaKraken {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly r: number;
}
export function bolasKraken(K: KrakenEnNave, margen = 0): BolaKraken[] {
  const out: BolaKraken[] = [];
  for (const e of [K.manto, K.cabeza]) out.push({ ...e.c, r: Math.max(...e.semi) + margen });
  for (const b of K.brazos)
    for (let i = 0; i + 1 < b.length; i += 2) {
      const a = b[i]!;
      const c = b[Math.min(b.length - 1, i + 2)]!;
      const m = { x: (a.x + c.x) / 2, y: (a.y + c.y) / 2, z: (a.z + c.z) / 2 };
      out.push({ ...m, r: Math.hypot(c.x - a.x, c.y - a.y, c.z - a.z) / 2 + K.grosor[i]! / 2 + margen });
    }
  return out;
}

const BAJO = new WeakMap<KrakenEnNave, number>();
/** The height (y) under which nothing of it is: its lowest point, less its thickness. */
export function bajoKraken(K: KrakenEnNave): number {
  let y = BAJO.get(K);
  if (y === undefined) {
    y = Infinity;
    for (const b of bolasKraken(K)) y = Math.min(y, b.y - b.r);
    BAJO.set(K, y);
  }
  return y;
}

/** Does the segment a→b come within `margen` m of it? (Sampled every ~`margen` / 2 m, at least every 10 m.) */
export function cruzaKraken(a: P3, b: P3, K: KrakenEnNave, margen: number): boolean {
  // All of it under it: free.
  const bajo = bajoKraken(K) - margen;
  if (a.y < bajo && b.y < bajo) return false;
  const L = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
  const n = Math.max(1, Math.ceil(L / Math.max(10, margen / 2)));
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const p = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t };
    if (distanciaAlKraken(p, K) < margen) return true;
  }
  return false;
}

/** Margin kept from it by the ways (m; ours: a little over an arm's thickness at its root). */
export const MARGEN_KRAKEN = 60;

/** A way out of its reach from `p` (inside the sphere E): straight down under it or, from among its arms, out first. */
function bajoDe(p: P3, E: Esfera, K: KrakenEnNave, y: number, margen: number): P3[] {
  if (p.y <= y) return [p];
  const abajo = { x: p.x, y, z: p.z };
  if (!cruzaKraken(p, abajo, K, margen)) return [p, abajo];
  // Out first: towards the ship's middle, or across and down (the first free, shortest first), then down.
  const dentro = (q: P3): boolean => Math.hypot(q.x - E.x, q.y - E.y, q.z - E.z) < E.r - margen;
  const mid = norm({ x: E.x - p.x, y: E.y - p.y, z: E.z - p.z });
  const dirs: P3[] = [mid];
  for (let k = 0; k < 12; k++) for (const dy of [0, -0.6]) dirs.push(norm({ x: Math.cos((k * Math.PI) / 6), y: dy, z: Math.sin((k * Math.PI) / 6) }));
  for (const d of [150, 300, 600, 1000, 1500])
    for (const u of dirs) {
      const q = add(p, u, d);
      if (!dentro(q) || cruzaKraken(p, q, K, margen)) continue;
      if (q.y <= y) return [p, q];
      const qb = { x: q.x, y, z: q.z };
      if (!cruzaKraken(q, qb, K, margen)) return [p, q, qb];
    }
  return [p, abajo];
}

/** The way `pts` bent round it (see above): the same ends, no stretch within `margen` m of it. */
export function esquivaKraken<T extends P3>(pts: readonly T[], E: Esfera, K: KrakenEnNave, margen: number = MARGEN_KRAKEN): P3[] {
  if (pts.length < 2) return [...pts];
  const y = bajoKraken(K) - margen;
  const out: P3[] = [pts[0]!];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1]!;
    const b = pts[i]!;
    if (!cruzaKraken(a, b, K, margen)) {
      out.push(b);
      continue;
    }
    const ida = bajoDe(a, E, K, y, margen);
    const vuelta = bajoDe(b, E, K, y, margen).reverse();
    out.push(...ida.slice(1), ...vuelta);
  }
  return out;
}

/**
 * D1 (pendientes.md: «el vuelo libre con joystick atraviesa al kraken»): a point inside one of its covering balls
 * (`bolasKraken`) is pushed out along that ball's radius, `margen` m beyond its skin; a point outside them all, as it was.
 */
export function fueraDeBolas<T extends { readonly x: number; readonly y: number; readonly z: number }>(p: T, bolas: readonly BolaKraken[], margen = 1): T {
  let q = p;
  for (const b of bolas) {
    const dx = q.x - b.x;
    const dy = q.y - b.y;
    const dz = q.z - b.z;
    const d = Math.hypot(dx, dy, dz);
    const R = b.r + margen;
    if (d >= R) continue;
    const k = d > 1e-6 ? R / d : 0;
    q = d > 1e-6 ? { ...q, x: b.x + dx * k, y: b.y + dy * k, z: b.z + dz * k } : { ...q, y: b.y + R };
  }
  return q;
}
