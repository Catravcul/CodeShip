/**
 * THE ANACONDA OF SANCTUARY 1 (T27, Berón 2026-12-08, D5: «nadará alrededor de la isla y los casquetes con la parte de
 * arriba fuera del agua, como un puente que va de un casquete a otro»; T39, Berón 2026-12-09, D26: «la anaconda la
 * haremos preexistente al pulpo, no tiene nacimiento, e imagino que su cabeza debería ser tan grande como la del pulpo
 * o más»; D27: «la anaconda subirá su cabeza hacia el centro del globo cuando el pulpo no está, el pulpo solo irá para
 * dormir, entonces la anaconda viéndolo cerca sale del globo para que entre el pulpo»). Pure: her size, who has the
 * globe at each moment, and the way she swims round the caps and puts her head into the globe.
 *
 * Real (green anaconda, Eunectes murinus): females ~4,6 m on average and up to 5,21 m verified (97,5 kg) (Wikipedia;
 * ADW). Eyes and nostrils on top of the head, to breathe and watch with the body under water; olive green with black
 * blotches, yellowish belly, an orange stripe and a black one behind each eye (fauna/data/morfologia/anaconda.ts, whose
 * proportions she keeps: girth ~4,5 % of her length, her head half as wide as her girth). Mostly aquatic; they hunt
 * mainly at night (ADW).
 *
 * Ficción (Berón): she was there before the octopus, grown up (no egg and no birth since T39), and her size: her head as
 * wide as the grown octopus' mantle or a little more (`escalaAnaconda`), ~1 000 times the real one.
 */
import { CABEZA_ANCHO, cabezaRel, grosorEn, grosorRel } from "@modules/fauna/data/morfologia/anaconda";

export const ADW = "Animal Diversity Web, Eunectes murinus, https://animaldiversity.org/accounts/Eunectes_murinus/";
export const WIKI = "Wikipedia, Green anaconda, https://en.wikipedia.org/wiki/Green_anaconda";

/** Her real size (m, kg). */
export const ADULTA = { largo: 4.6, record: 5.21, masa: 97.5, fuente: `${WIKI} (hembras ~4,6 m de media; la más larga verificada, 5,21 m y 97,5 kg); ${ADW}` } as const;

/** Her proportions: the morphology library's (thickness and head by her real length, the diameter along her body). */
export { CABEZA_ANCHO, cabezaRel, grosorEn, grosorRel };

export interface TamanoAnaconda {
  /** Length, thickest diameter, the head's length and width, m (in the scene). */
  readonly largo: number;
  readonly grosor: number;
  readonly cabezaLargo: number;
  readonly cabezaAncho: number;
  /** Her real length (m). */
  readonly real: number;
}

/** Her size, grown up (4,6 m real), times the scene's scale `escala`. */
export function tamanoAnaconda(escala: number): TamanoAnaconda {
  const real = ADULTA.largo;
  const largo = real * escala;
  const grosor = grosorRel(real) * largo;
  return { largo, grosor, cabezaLargo: cabezaRel(real) * largo, cabezaAncho: CABEZA_ANCHO * grosor, real };
}

/**
 * The scene's scale (ficción, D26: «su cabeza tan grande como la del pulpo o más… ¿no te la pedí a escala contra el
 * pulpo?»): her head `mas` times as wide as the grown octopus' mantle `mantoAncho` (m). (T27 scaled her against the
 * globe's nozzle: her head was a fifth of his.)
 */
export const escalaAnaconda = (mantoAncho: number, mas = 1.05): number => (mas * mantoAncho) / (CABEZA_ANCHO * grosorRel(ADULTA.largo) * ADULTA.largo);

/** How much of her, from the snout, goes through a hole `hueco` m wide (where she gets as thick as it), m. */
export function asomaHasta(hueco: number, escala: number): number {
  const t = tamanoAnaconda(escala);
  if (t.grosor < hueco) return t.largo;
  let u = 0;
  while (u < 1 && grosorEn(u + 0.001) * t.grosor <= hueco) u += 0.001;
  return u * t.largo;
}

// ——— Who has the globe (D27) ———

export type TareaAnaconda = "nadar" | "globo";
export interface TramoAnaconda {
  readonly desde: number;
  readonly que: TareaAnaconda;
  readonly label: string;
}
/**
 * Her day (supuesto on what anacondas do: they spend most of their time in the water and hunt mainly at night, ADW): at
 * night she swims round the island and the caps with her back out of the water; the rest of the day her head rests in
 * the middle of the globe and her body lies still round the caps, the bridge between them.
 */
export const JORNADA_ANACONDA: readonly TramoAnaconda[] = [
  { desde: 0, que: "nadar", label: "Nada alrededor de la isla y los casquetes, con el lomo fuera del agua" },
  { desde: 6, que: "globo", label: "Con la cabeza en el centro del globo y el cuerpo quieto alrededor: un puente entre casquetes" },
];
/** When the octopus takes the globe she swims round instead. */
export const NADA_POR_EL_PULPO: TramoAnaconda = { desde: 0, que: "nadar", label: "Ha dejado el globo al pulpo, que duerme en él: nada alrededor de los casquetes" };

/**
 * An octopus as she sees it: whether it is going to sleep (the only reason it goes to the globe), whether it is in the
 * globe (or on its way up or down it), and how far it is from the globe's axis, m.
 */
export interface PulpoCerca {
  readonly aDormir: boolean;
  readonly dentro?: boolean;
  readonly distancia: number;
}
/** How near she sees it coming (m): about a fast octopus' minute away, so her head is out before it gets there. */
export const CERCA_GLOBO = 1200;

const enJornada = (hour: number): TramoAnaconda => {
  const h = ((hour % 24) + 24) % 24;
  let t = JORNADA_ANACONDA[0]!;
  for (const q of JORNADA_ANACONDA) if (q.desde <= h) t = q;
  return t;
};

/**
 * Her task now: her day's, unless an octopus is in the globe, or going to sleep and near it: then she leaves the globe to
 * him (and puts her head back in once he is out).
 */
export function tramoAnaconda(hour: number, pulpos: readonly PulpoCerca[] = []): TramoAnaconda {
  const t = enJornada(hour);
  if (t.que === "globo" && pulpos.some((p) => p.dentro || (p.aDormir && p.distancia < CERCA_GLOBO))) return NADA_POR_EL_PULPO;
  return t;
}
export const usoGlobo = (hour: number, pulpos: readonly PulpoCerca[] = []): TareaAnaconda => tramoAnaconda(hour, pulpos).que;

// ——— Her way ———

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
 * Putting her head into the globe from the ring at angle `a`: in a straight line at the surface (height `y`) towards
 * the nozzle, curving up under it (a quarter turn of radius `curva`, about her girth), and up its axis to `alto`. She
 * comes out backing down the same way (snakes back out of holes; her body follows the same path), so her body never
 * has to pass itself in the nozzle. Points every `paso` m.
 */
export function entrada(a: number, ring: { x: number; z: number; r: number }, g: { x: number; z: number }, y: number, alto: number, paso: number, curva = 24): P3[] {
  const r0 = enAnillo(a, ring, y);
  const ux = g.x - r0.x;
  const uz = g.z - r0.z;
  const n = Math.hypot(ux, uz) || 1;
  const c = Math.min(curva, Math.max(4, (alto - y) / 2), n * 0.8);
  const pts: P3[] = [r0];
  for (let k = 0; k <= 12; k++) {
    const t = (Math.PI / 2) * (k / 12);
    const back = c * (1 - Math.sin(t));
    pts.push({ x: g.x - (ux / n) * back, y: y + c * (1 - Math.cos(t)), z: g.z - (uz / n) * back });
  }
  pts.push({ x: g.x, y: alto, z: g.z });
  return remuestrea(pts, paso);
}

/** Her ring ahead of angle a (she swims anticlockwise seen from above: +x towards +z), `largo` m of it, every `paso` m. */
export function anilloDesde(a: number, ring: { x: number; z: number; r: number }, y: number, largo: number, paso: number): P3[] {
  const n = Math.max(1, Math.ceil(largo / paso));
  return Array.from({ length: n + 1 }, (_, i) => enAnillo(a + (i * paso) / ring.r, ring, y));
}
