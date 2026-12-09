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
 * wide as the grown octopus' head (T40; T39 measured it against his mantle), ~780 times the real one: 3,6 km long and
 * 160 m thick. T40 (Berón 2026-12-09, D28: «la anaconda no debe mirar para arriba sino al frente, se podría poner como
 * una serpiente que baila… la regla es que no están al mismo tiempo… quizás debe dormir con la cabeza reposada sobre
 * algo»; D30: «el cuerpo de la anaconda se debe mantener sumergido, con solo centímetros sobre el agua, de modo que deja
 * ver su cuerpo y pasar sobre él o montarlo»): one tenant in the globe at a time (`puedeEntrar`), her head level in it
 * (`asomarse`), asleep at night with her head on the island's shore (`aOrilla`), and her body under the water but for
 * the top of her back (`LOMO`), which is a floor one walks and rides on (`lomoPisos`, `llevar`).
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
 * The scene's scale (ficción, D26: «su cabeza tan grande como la del pulpo o más»): her head `mas` times as wide as the
 * grown octopus' head `cabezaAncho` (m). (T27 scaled her against the globe's nozzle; T39 against his mantle, 20 % wider
 * than his head: 4,5 km long and 202 m thick, too thick for her ring.)
 */
export const escalaAnaconda = (cabezaAncho: number, mas = 1): number => (mas * cabezaAncho) / (CABEZA_ANCHO * grosorRel(ADULTA.largo) * ADULTA.largo);

/**
 * How much of her back stands out of the water (m): «solo centímetros» (D30). A real anaconda lies with only her eyes,
 * nostrils and a strip of her back out (Murphy 1997, in Sahibdeen 2011); here 20 cm, as the edge of an ice floe, so one
 * steps onto her from the water or the shore. Ficción: the height is ours (not scaled with her: she would be a wall).
 */
export const LOMO = 0.2;

/** How wide she is at `d` m under the top of her back, her radius `r` (a round body), m. */
export const anchoA = (r: number, d: number): number => (d <= 0 ? 0 : 2 * Math.sqrt(Math.max(0, r * r - (r - Math.min(d, 2 * r)) ** 2)));

/** How much of her, from the snout, goes through a hole `hueco` m wide (where she gets as thick as it), m. */
export function asomaHasta(hueco: number, escala: number): number {
  const t = tamanoAnaconda(escala);
  if (t.grosor < hueco) return t.largo;
  let u = 0;
  while (u < 1 && grosorEn(u + 0.001) * t.grosor <= hueco) u += 0.001;
  return u * t.largo;
}

// ——— Who has the globe (D27, D28) ———

/**
 * Where a green anaconda rests (real): «usually found near the water's edge or submerged in the water» (Rivas 2001); «sometimes
 * lay in shallow waters or bask in the sun near trees» (Pope 1969); she «can wait in the water and extend its snout above
 * the surface» (Murphy 1997); all in Sahibdeen 2011. Most active at dusk (ADW: «most active in the early evening»).
 */
export const REPOSO = {
  fuente: "Sahibdeen 2011, UWI, The Online Guide to the Animals of Trinidad and Tobago: Eunectes murinus (citando a Rivas 2001, Pope 1969 y Murphy 1997); ADW",
} as const;

/**
 * Her day (supuesto on what anacondas do, `REPOSO`): asleep at night with her head on the island's shore and her body in
 * the water; by day her head in the globe, level, while it is free; at dusk she swims round the island and the caps.
 */
export type TareaAnaconda = "nadar" | "globo" | "dormir";
export interface TramoAnaconda {
  readonly desde: number;
  readonly que: TareaAnaconda;
  readonly label: string;
}
export const JORNADA_ANACONDA: readonly TramoAnaconda[] = [
  { desde: 0, que: "dormir", label: "Duerme con la cabeza apoyada en la orilla de la isla y el cuerpo en el agua" },
  { desde: 6, que: "globo", label: "Con la cabeza en el globo, al frente, meciéndose; el cuerpo quieto bajo el agua, un puente entre casquetes" },
  { desde: 18, que: "nadar", label: "Nada alrededor de la isla y los casquetes al atardecer, cuando más activa está" },
  { desde: 21, que: "dormir", label: "Duerme con la cabeza apoyada en la orilla de la isla y el cuerpo en el agua" },
];
/** When the octopus takes the globe she swims round instead. */
export const NADA_POR_EL_PULPO: TramoAnaconda = { desde: 0, que: "nadar", label: "Ha dejado el globo al pulpo, que duerme en él: nada alrededor de los casquetes" };
/** When an octopus egg is in the globe (or its newborn leaving it) she waits outside. */
export const NADA_POR_EL_HUEVO: TramoAnaconda = { desde: 0, que: "nadar", label: "Hay un huevo de pulpo en el globo: espera fuera, nadando, a que nazca y salga la cría" };

/** Who is in the globe (or on their way in or out): her head, a sleeping octopus (or one coming to sleep), the egg. */
export interface EnGlobo {
  readonly anaconda: boolean;
  readonly pulpo: boolean;
  readonly huevo: boolean;
}
/**
 * The globe's rule (D28: «la regla es que no están al mismo tiempo, uno debe salir para que entre el otro»): one tenant
 * at a time. Each goes in only when the others are out; the octopus' egg too (a new one waits until the globe is free:
 * domain/pulpo.ts `advance`). Ours: at 560 m the sphere holds the curled octopus (~370 m) or the egg (~300 m with its
 * stalk) or her head, not two of them.
 */
export function puedeEntrar(quien: keyof EnGlobo, e: EnGlobo): boolean {
  return (Object.keys(e) as (keyof EnGlobo)[]).every((k) => k === quien || !e[k]);
}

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
 * Her task now: her day's, unless an octopus is in the globe, or going to sleep and near it (then she leaves the globe to
 * him, D27), or an octopus egg is in it (`huevo`, D28): then she swims round and puts her head back once it is free.
 */
export function tramoAnaconda(hour: number, pulpos: readonly PulpoCerca[] = [], huevo = false): TramoAnaconda {
  const t = enJornada(hour);
  if (t.que !== "globo") return t;
  if (pulpos.some((p) => p.dentro || (p.aDormir && p.distancia < CERCA_GLOBO))) return NADA_POR_EL_PULPO;
  if (huevo) return NADA_POR_EL_HUEVO;
  return t;
}
export const usoGlobo = (hour: number, pulpos: readonly PulpoCerca[] = [], huevo = false): TareaAnaconda => tramoAnaconda(hour, pulpos, huevo).que;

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
 * Putting her head into the globe from the ring at angle `a`: in along the ring's radius at the surface (height `y`) to
 * `adentro` m from the ring's centre (T40: down a channel between the caps, `CANALES`; by default straight on), then
 * towards the nozzle, curving up under it (a quarter turn of radius `curva`, about her girth), and up its axis to `alto`.
 * She comes out backing down the same way (snakes back out of holes; her body follows the same path), so her body never
 * has to pass itself in the nozzle. Points every `paso` m.
 */
export function entrada(a: number, ring: { x: number; z: number; r: number }, g: { x: number; z: number }, y: number, alto: number, paso: number, curva = 24, adentro?: number): P3[] {
  const r0 = enAnillo(a, ring, y);
  const pts: P3[] = [r0];
  const from = adentro === undefined ? r0 : enAnillo(a, { ...ring, r: adentro }, y);
  if (adentro !== undefined) pts.push(from);
  const ux = g.x - from.x;
  const uz = g.z - from.z;
  const n = Math.hypot(ux, uz) || 1;
  const c = Math.min(curva, Math.max(4, (alto - y) / 2), n * 0.8);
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

/**
 * Her head into the globe, level, like a dancing snake (T40, D28: «no debe mirar para arriba sino al frente, se podría
 * poner como una serpiente que baila»): from the ring at angle `a` (down a channel to `adentro`) to the nozzle and up its axis (`entrada`), her neck
 * raised in an S (it bows back, then bends forward) and her head level at `alto` (the sphere's centre), `cabeza` m of
 * it straight ahead, the way she came. The points are the line of the top of her back, every `paso` m.
 */
export function asomarse(a: number, ring: { x: number; z: number; r: number }, g: { x: number; z: number }, y: number, alto: number, cabeza: number, paso: number, adentro?: number): P3[] {
  const r0 = adentro === undefined ? enAnillo(a, ring, y) : enAnillo(a, { ...ring, r: adentro }, y);
  const n = Math.hypot(g.x - r0.x, g.z - r0.z) || 1;
  const ux = (g.x - r0.x) / n;
  const uz = (g.z - r0.z) / n;
  // The forward bend (a quarter turn of radius `rb`) and, under it, the S's backward bow (`atras` m deep).
  // (Wider than her neck is thick, so her body bends without pinching.)
  const rb = cabeza * 0.9;
  const atras = rb * 0.35;
  const hBend = alto - rb;
  const hBow = Math.max(y + 2 * rb, hBend - 3 * rb);
  const up = entrada(a, ring, g, y, hBow, paso, 24, adentro);
  const pts: P3[] = [...up];
  const at = (f: number, h: number): P3 => ({ x: g.x + ux * f, y: h, z: g.z + uz * f });
  // The bow: back and up to the bend (a half sine, so it leaves and joins the axis smoothly).
  for (let k = 1; k <= 24; k++) {
    const t = k / 24;
    pts.push(at(-atras * Math.sin(Math.PI * t), hBow + (hBend - hBow) * t));
  }
  // The forward bend to level, then the head straight ahead.
  for (let k = 1; k <= 16; k++) {
    const th = (Math.PI / 2) * (k / 16);
    pts.push(at(rb * (1 - Math.cos(th)), hBend + rb * Math.sin(th)));
  }
  pts.push(at(rb + cabeza + paso, alto));
  return remuestrea(pts, paso);
}

/**
 * Asleep at night with her head on the island's shore (T40, D28: «¿sobre un iceberg? ¿o sobre la isla?»; real: `REPOSO`):
 * from the ring at angle `a` straight in towards the ring's centre until the first land (`enTierra`), where her chin
 * climbs onto the shore and her head lies level on it: the top of her back `suelo + alto` (the land's top and her head's
 * height), `cabeza` m of it on the land. The line of the top of her back, every `paso` m.
 */
export function aOrilla(a: number, ring: { x: number; z: number; r: number }, enTierra: (x: number, z: number) => boolean, y: number, suelo: number, alto: number, cabeza: number, paso: number): P3[] {
  const r0 = enAnillo(a, ring, y);
  const ux = -Math.cos(a);
  const uz = -Math.sin(a);
  let d = 0;
  while (d < ring.r && !enTierra(r0.x + ux * d, r0.z + uz * d)) d += 1;
  const at = (f: number, h: number): P3 => ({ x: r0.x + ux * f, y: h, z: r0.z + uz * f });
  const top = suelo + alto;
  // Up onto the shore over half a head (a smooth step), then level.
  const sube = cabeza * 0.5;
  const pts: P3[] = [r0, at(Math.max(0, d - sube), y)];
  for (let k = 1; k <= 16; k++) {
    const t = k / 16;
    pts.push(at(d - sube + sube * t, y + (top - y) * (t * t * (3 - 2 * t))));
  }
  pts.push(at(d + cabeza + paso, top));
  return remuestrea(pts, paso);
}

/** A point of her back with its way along her (m from her snout). */
export interface PuntoLomo extends P3 {
  readonly s: number;
}

/**
 * Her back as floor (D30: «pasar sobre él o montarlo»): along the line of the top of her back (points about 2 m apart,
 * each with how far it is from her snout), wherever it is at the surface (`agua + lomo`), a square tile as wide as what
 * of her stands out of the water (her radius at that point: `radio(s)`), every other point. Floors of the walk (area
 * "anaconda"), m.
 */
export function lomoPisos(lomo: readonly PuntoLomo[], radio: (s: number) => number, agua: number, lomoM: number): { id: string; area: string; x0: number; x1: number; z0: number; z1: number; y: number }[] {
  const out: { id: string; area: string; x0: number; x1: number; z0: number; z1: number; y: number }[] = [];
  for (let i = 0; i < lomo.length; i += 2) {
    const p = lomo[i]!;
    if (Math.abs(p.y - (agua + lomoM)) > 0.05) continue;
    const h = anchoA(radio(p.s), lomoM) / 2;
    if (h < 0.5) continue;
    out.push({ id: `anaconda-lomo-${i}`, area: "anaconda", x0: p.x - h, x1: p.x + h, z0: p.z - h, z1: p.z + h, y: p.y });
  }
  return out;
}

/**
 * Riding her (D30): how far she carried what stands at (x, z) on her back from one frame to the next: the move of the
 * nearest point of her back (the same point of her body, `antes[i]` → `despues[i]`), if it is within `medio` m; else none.
 */
export function llevar(p: { x: number; z: number }, antes: readonly P3[], despues: readonly P3[], medio: number): { x: number; z: number } {
  let best = -1;
  let bd = medio * medio;
  for (let i = 0; i < antes.length && i < despues.length; i++) {
    const d = (antes[i]!.x - p.x) ** 2 + (antes[i]!.z - p.z) ** 2;
    if (d <= bd) {
      bd = d;
      best = i;
    }
  }
  if (best < 0) return { x: 0, z: 0 };
  return { x: despues[best]!.x - antes[best]!.x, z: despues[best]!.z - antes[best]!.z };
}
