/**
 * THE ANACONDA OF SANCTUARY 1 (T27, Berón 2026-12-08, D5: «el pulpo duerme en el globo y entra y sale de él. Cuando el
 * pulpo sale, cae un huevo del cielo que se queda dentro del globo: el siguiente animal colosal es una anaconda; al
 * crecer a escala solo podrá meter la cabeza en el globo; nadará alrededor de la isla y los casquetes con la parte de
 * arriba fuera del agua, como un puente que va de un casquete a otro»). Pure: the egg's fall and development, her size
 * at each age, her day, and the way she swims round the caps and peeks into the globe.
 *
 * Real (green anaconda, Eunectes murinus): born ~68–80 cm and ~200 g (ADW; Wikipedia), females ~4,6 m on average and
 * up to 5,21 m verified (97,5 kg), mature at 3–4 years, gestation ~7 months, ovoviviparous: the young are born alive,
 * each in a thin membrane it breaks (ADW: «eggs develop inside the mother and hatch inside her or just after laying»).
 * Eyes and nostrils on top of the head, to breathe and watch with the body under water; olive green with black blotches,
 * yellowish belly, an orange stripe and a black one behind each eye (fauna/data/morfologia/anaconda.ts).
 *
 * Ficción (Berón): the egg that falls from the sky into the globe, and her size, ~200 times the real one, so that grown
 * up she is thicker than the globe's nozzle (only her head gets in) and half as long as her way round the caps.
 */
import { ramp, stageIn, type EmbryoStage } from "@modules/fauna/domain/globe-embryo";
import { CABEZA_ANCHO, cabezaRel, grosorEn, grosorRel } from "@modules/fauna/data/morfologia/anaconda";

export const ADW = "Animal Diversity Web, Eunectes murinus, https://animaldiversity.org/accounts/Eunectes_murinus/";
export const WIKI = "Wikipedia, Green anaconda, https://en.wikipedia.org/wiki/Green_anaconda";

/** Real sizes (m, kg). */
export const NEONATO = { largo: 0.72, masa: 0.2, fuente: `${ADW} (68 cm y 200 g de media); ${WIKI} (70–80 cm)` } as const;
export const ADULTA = { largo: 4.6, record: 5.21, masa: 97.5, madura: 3.5, fuente: `${WIKI} (hembras ~4,6 m de media; la más larga verificada, 5,21 m y 97,5 kg); ${ADW} (madura a los 3–4 años)` } as const;
/** Gestation, months (ADW ~7; Wikipedia 6–7). */
export const GESTACION_MESES = 7;

/**
 * Her growth (supuesto: a von Bertalanffy curve through the real ends, 0,72 m at birth and ~5 m asymptote, so that she
 * is ~3,5 m when mature at 3–4 years and ~4,6 m at 9–10): length (m, real) at an age in years.
 */
const L_INF = 5.0;
const K_VB = 0.32;
export const largoReal = (anios: number): number => L_INF - (L_INF - NEONATO.largo) * Math.exp(-K_VB * Math.max(0, anios));

/** A day of the sanctuary is a month of her life (ficción: an anaconda takes years to grow; the octopus, one day a day). */
export const MESES_POR_DIA = 1;
export const anios = (dias: number): number => (dias * MESES_POR_DIA) / 12;
/** Her age in days of the sanctuary, from her day of birth to now (days). */
export const edadDe = (nacida: number, ahora: number): number => Math.max(0, ahora - nacida);

/** Her proportions: the morphology library's (thickness and head by her real length, the diameter along her body). */
export { CABEZA_ANCHO, cabezaRel, grosorEn, grosorRel };

export interface TamanoAnaconda {
  /** Length, thickest diameter, the head's length and width, m (in the scene). */
  readonly largo: number;
  readonly grosor: number;
  readonly cabezaLargo: number;
  readonly cabezaAncho: number;
  /** Her real length (m) and age (years). */
  readonly real: number;
  readonly anios: number;
}

/** Her size at `dias` after birth, times the scene's scale `escala`. */
export function tamanoAnaconda(dias: number, escala: number): TamanoAnaconda {
  const a = anios(dias);
  const real = largoReal(a);
  const largo = real * escala;
  const grosor = grosorRel(real) * largo;
  return { largo, grosor, cabezaLargo: cabezaRel(real) * largo, cabezaAncho: CABEZA_ANCHO * grosor, real, anios: a };
}

/**
 * The scene's scale (ficción, Berón: «al crecer a escala solo podrá meter la cabeza en el globo»): grown up (4,6 m
 * real), her body is 1,15 times as thick as the globe's nozzle `neck` (m), so her head and neck get in and her body not.
 */
export const escalaAnaconda = (neck: number): number => (1.15 * neck) / (grosorRel(ADULTA.largo) * ADULTA.largo);

/** Whether all of her goes through the nozzle (young), m. */
export const cabeEntera = (dias: number, neck: number, escala: number): boolean => tamanoAnaconda(dias, escala).grosor < neck;

/** How much of her, from the snout, goes through the nozzle (where she gets as thick as it), m. */
export function asomaHasta(dias: number, neck: number, escala: number): number {
  const t = tamanoAnaconda(dias, escala);
  if (t.grosor < neck) return t.largo;
  let u = 0;
  while (u < 1 && grosorEn(u + 0.001) * t.grosor <= neck) u += 0.001;
  return u * t.largo;
}

// ——— The egg (ficción) ———

/**
 * The egg, in neonate lengths: the neonate coiled in three and a half turns, one over the other, inside (supuesto: as
 * thick as she is, her coil is ~0,12 of her length across and ~0,13 high); a soft, see-through shell like the membrane
 * she is born in.
 */
export const HUEVO_ANACONDA = {
  largo: 0.17,
  ancho: 0.13,
  fuente: `ficción (Berón 2026-12-08): la anaconda real es ovovivípara, pare crías vivas, cada una en una membrana fina que rompe al nacer (${ADW})`,
} as const;

/** The fall (ficción): from this high over the globe's top, in free fall; then the water slows it (τ s) until it floats. */
export const CAIDA = {
  alto: 400,
  tau: 3,
  /** Seconds from its release until it floats still (within half a metre of its resting height). */
  quieto: (top: number, reposo: number): number => Math.sqrt((2 * 400) / 9.81) + 3 * Math.log(Math.max(1, (top - reposo) / 0.5)),
} as const;

/** The egg's height `seg` seconds after its release, falling from the sky into the globe and settling at `reposo`, m. */
export function alturaHuevo(seg: number, top: number, reposo: number): number {
  const tf = Math.sqrt((2 * CAIDA.alto) / 9.81);
  if (seg <= tf) return top + CAIDA.alto - 0.5 * 9.81 * seg * seg;
  return reposo + (top - reposo) * Math.exp(-(seg - tf) / CAIDA.tau);
}

/** Its development (0 settled … 1 born), the ~7 months of the real gestation in the setting's minutes. */
export const ETAPAS_HUEVO: readonly EmbryoStage[] = [
  { at: 0, label: "Cae del cielo un huevo y se queda en el globo: dentro, una anaconda" },
  { at: 0.15, label: "El embrión, enroscado, crece en su membrana" },
  { at: 0.55, label: "Se le ven ya las manchas negras sobre el verde oliva" },
  { at: 0.9, label: "A punto de nacer: ocupa todo el huevo" },
  { at: 1, label: "Nace: rompe la membrana y sale nadando, la cabeza primero" },
];
export const etapaHuevo = (k: number): EmbryoStage => stageIn(ETAPAS_HUEVO, k);

/** After birth, the empty membrane fades for this share of the development. */
export const SALIDA = 0.06;

export interface AnacondaHuevoLook {
  /** The coiled embryo's length, in neonate lengths. */
  readonly crece: number;
  /** Her colours: 0 pale … 1 olive with black blotches. */
  readonly color: number;
  /** The membrane: 1 whole … 0 gone. */
  readonly membrana: number;
  /** Getting out (0 … 1): uncoils and swims off, head first. */
  readonly sale: number;
}

export function anacondaHuevo(k: number): AnacondaHuevoLook {
  return {
    crece: ramp(k, 0, 1, 0.3, 1),
    color: ramp(k, 0.3, 0.7, 0, 1),
    membrana: 1 - ramp(k, 1, 1 + SALIDA * 0.8, 0, 1),
    sale: ramp(k, 1, 1 + SALIDA, 0, 1),
  };
}

/** Her state, saved with the game: the egg while there is one, and her day of birth once born. */
export interface AnacondaEstado {
  readonly huevo?: { readonly k: number; readonly seg: number };
  readonly nacida?: number;
}

/** The octopus leaves the globe: an egg falls, unless one is there already or she is born. */
export const soltarHuevo = (e: AnacondaEstado): AnacondaEstado => (e.huevo || e.nacida !== undefined ? e : { ...e, huevo: { k: 0, seg: 0 } });

/** The clock: the fall in real seconds, then the development over `minutes`; at birth, her day (`ahora`, days). */
export function avanzar(e: AnacondaEstado, dt: number, minutes: number, ahora: number, top: number, reposo: number): AnacondaEstado {
  if (!e.huevo) return e;
  const quieto = CAIDA.quieto(top, reposo);
  const seg = e.huevo.seg + dt;
  const sobra = Math.max(0, seg - Math.max(quieto, e.huevo.seg));
  const k = e.huevo.k + sobra / (Math.max(1e-6, minutes) * 60);
  const nacida = e.nacida ?? (k >= 1 ? ahora : undefined);
  if (k >= 1 + SALIDA) return { nacida: nacida! };
  return { huevo: { k, seg }, ...(nacida !== undefined ? { nacida } : {}) };
}

// ——— Her day and her way ———

export type TareaAnaconda = "nadar" | "sol" | "asomarse";
export interface TramoAnaconda {
  readonly desde: number;
  readonly que: TareaAnaconda;
  readonly label: string;
}
/**
 * Her day (supuesto on what anacondas do: they spend most of their time in the water, ambush at night and bask by day,
 * ADW): she swims round the caps, basks still with her back out of the water (the bridge), and peeks into the globe.
 */
export const JORNADA_ANACONDA: readonly TramoAnaconda[] = [
  { desde: 0, que: "nadar", label: "Nada alrededor de la isla y los casquetes" },
  { desde: 6, que: "sol", label: "Toma el sol quieta, con el lomo fuera del agua: un puente entre casquetes" },
  { desde: 10, que: "nadar", label: "Nada alrededor de la isla y los casquetes" },
  { desde: 12, que: "asomarse", label: "Se asoma al globo por su boquilla" },
  { desde: 14, que: "nadar", label: "Nada alrededor de la isla y los casquetes" },
];
export const tramoAnaconda = (hour: number): TramoAnaconda => {
  const h = ((hour % 24) + 24) % 24;
  let t = JORNADA_ANACONDA[0]!;
  for (const q of JORNADA_ANACONDA) if (q.desde <= h) t = q;
  return t;
};

export interface P3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

/** A point of her ring at angle a (rad), at height y. */
export const enAnillo = (a: number, ring: { x: number; z: number; r: number }, y: number): P3 => ({ x: ring.x + Math.cos(a) * ring.r, y, z: ring.z + Math.sin(a) * ring.r });

/** Points every `paso` m along a polyline (the first and the last kept). */
function remuestrea(pts: readonly P3[], paso: number): P3[] {
  const out: P3[] = [pts[0]!];
  let rest = paso;
  for (let i = 1; i < pts.length; i++) {
    let a = pts[i - 1]!;
    const b = pts[i]!;
    let d = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
    while (d >= rest) {
      const t = rest / d;
      a = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t };
      out.push(a);
      d -= rest;
      rest = paso;
    }
    rest -= d;
  }
  const last = pts[pts.length - 1]!;
  const end = out[out.length - 1]!;
  if (Math.hypot(last.x - end.x, last.y - end.y, last.z - end.z) > 1e-6) out.push(last);
  return out;
}

/**
 * Peeking into the globe from the ring at angle `a`: in a straight line at the surface (height `y`) towards the
 * nozzle, curving up under it, and up its axis to `alto`. She comes out backing down the same way (snakes back out of
 * holes; her body follows the same path), so her body never has to pass itself in the nozzle. Points every `paso` m.
 */
export function entrada(a: number, ring: { x: number; z: number; r: number }, g: { x: number; z: number }, y: number, alto: number, paso: number): P3[] {
  const r0 = enAnillo(a, ring, y);
  const ux = g.x - r0.x;
  const uz = g.z - r0.z;
  const n = Math.hypot(ux, uz) || 1;
  // A quarter turn of radius `curva` from the surface to the axis, going up.
  const curva = Math.min(24, Math.max(4, (alto - y) / 2));
  const pts: P3[] = [r0];
  for (let k = 0; k <= 8; k++) {
    const t = (Math.PI / 2) * (k / 8);
    const back = curva * (1 - Math.sin(t));
    pts.push({ x: g.x - (ux / n) * back, y: y + curva * (1 - Math.cos(t)), z: g.z - (uz / n) * back });
  }
  pts.push({ x: g.x, y: alto, z: g.z });
  return remuestrea(pts, paso);
}

/** Leaving the globe after birth: from her egg down the nozzle's axis to the surface, then out to the ring at angle a. */
export function salida(huevo: P3, a: number, ring: { x: number; z: number; r: number }, y: number, paso: number): P3[] {
  return remuestrea([huevo, { x: huevo.x, y, z: huevo.z }, enAnillo(a, ring, y)], paso);
}

/** Her ring ahead of angle a (she swims anticlockwise seen from above: +x towards +z), `largo` m of it, every `paso` m. */
export function anilloDesde(a: number, ring: { x: number; z: number; r: number }, y: number, largo: number, paso: number): P3[] {
  const n = Math.max(1, Math.ceil(largo / paso));
  return Array.from({ length: n + 1 }, (_, i) => enAnillo(a + (i * paso) / ring.r, ring, y));
}
