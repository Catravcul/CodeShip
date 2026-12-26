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
 * the top of her back (`LOMO`), which is a floor one walks and rides on (`lomoPisos`, `llevar`). T47 (Berón 2026-12-10,
 * D37: «parece que se mordiera la cola… que nade alrededor de los edificios-árbol»): her way round the trees, with room
 * between her tail and her head (`cabeHolgada`), in and out of it along clear radii without corners (`holguraRadio`,
 * `radioLibre`, `giroDentro`), her neck rearing without folds (`asomarse`: `eje`, `doblez`) and her real pattern (`DIBUJO`).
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

/**
 * Her pattern (T47, D37: her body must read as a body, not «una línea»): real, Reptiles of Ecuador: «the dorsal
 * coloration consists of 36–45 dark brown or black blotches» and «a lateral row of light-centered ocelli on a deep
 * olive background color»; a yellowish belly (ADW). Here 40 blotches along her back, in two alternate rows either side of
 * her spine, and between them the ocelli down each flank; ours: their shapes, as fractions of the gap between blotches.
 */
export const DIBUJO = {
  manchas: 40,
  fuente: "Arteaga et al., Reptiles of Ecuador: Eunectes murinus, https://www.reptilesofecuador.com/eunectes_murinus.html (36–45 manchas dorsales negras o pardo oscuro; una fila lateral de ocelos de centro claro sobre verde oliva); ADW (vientre amarillento)",
} as const;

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
 * the water; by day her guard round the caps and the tree-buildings (D166), most active at dusk. K2 (Berón 2026-12-15
 * 16:55: «esto cambia el comportamiento de la anaconda que ya no metería la cabeza en el globo de agua, si no que
 * seguiría con sus guardas y recibimiento del emblema»): no more her head in the globe by day (D28, T40: «globo», kept
 * for her way but out of her day); when the pig is about to be born she goes to receive it (`recibe`): in by the channel
 * to the foot of the globe's nozzle, in the water, and waits there for the piglet that comes down it, its first contact;
 * then it goes in her wake on her guard (fauna/application/guardias.ts PAREJAS).
 */
export type TareaAnaconda = "nadar" | "globo" | "dormir" | "recibe";
export interface TramoAnaconda {
  readonly desde: number;
  readonly que: TareaAnaconda;
  readonly label: string;
}
export const JORNADA_ANACONDA: readonly TramoAnaconda[] = [
  { desde: 0, que: "dormir", label: "Duerme con la cabeza apoyada en la orilla del glaciar y el cuerpo en el agua" },
  { desde: 6, que: "nadar", label: "Hace su guardia: nada alrededor de los casquetes y los edificios-árbol, con los cerdos que van con ella en su estela" },
  { desde: 18, que: "nadar", label: "Hace su guardia alrededor del glaciar y los casquetes al atardecer, cuando más activa está" },
  { desde: 21, que: "dormir", label: "Duerme con la cabeza apoyada en la orilla del glaciar y el cuerpo en el agua" },
];
/** When the octopus takes the globe she swims round instead. */
export const NADA_POR_EL_PULPO: TramoAnaconda = { desde: 0, que: "nadar", label: "Ha dejado el globo al pulpo, que duerme en él: nada alrededor de los casquetes" };
/** When a young one grows in the globe (since D80 the pig's sac; before, the octopus egg) or its newborn leaves it, she waits outside. */
export const NADA_POR_EL_HUEVO: TramoAnaconda = { desde: 0, que: "nadar", label: "Hay una bolsa con un embrión de cerdo en el globo: espera fuera, nadando, a que nazca y salga el lechón" };

/** K2: going to receive the newborn pig under the floating sphere (K9; the foot of the globe's nozzle until then), day or night. */
export const RECIBE_LECHON: TramoAnaconda = { desde: 0, que: "recibe", label: "Va a recibir al cerdo que está a punto de nacer: entra por el canal y lo espera bajo el agua, bajo la esfera; cuando caiga al mar lo ayudará a nadar y a salir a la superficie jugando; será lo primero que vea, y luego irá con ella en su guardia" };
/**
 * How long before the birth she sets off to receive it (s; nuestro): a lap of her ring at `NADA_ANACONDA` (~5 min) and
 * her way in by the channel (~1,5 min), so she is there wherever she was.
 */
export const RECIBE_ANTES_S = 420;
/** Whether she goes to receive it: `quedaS` s before its birth (undefined: no sac), or while the piglet comes out (`saliendo`). */
export const vaARecibir = (quedaS: number | undefined, saliendo: boolean): boolean => saliendo || (quedaS !== undefined && quedaS <= RECIBE_ANTES_S);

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
export function tramoAnaconda(hour: number, pulpos: readonly PulpoCerca[] = [], huevo = false, parto = false): TramoAnaconda {
  if (parto) return RECIBE_LECHON;
  const t = enJornada(hour);
  if (t.que !== "globo") return t;
  if (pulpos.some((p) => p.dentro || (p.aDormir && p.distancia < CERCA_GLOBO))) return NADA_POR_EL_PULPO;
  if (huevo) return NADA_POR_EL_HUEVO;
  return t;
}
export const usoGlobo = (hour: number, pulpos: readonly PulpoCerca[] = [], huevo = false, parto = false): TareaAnaconda => tramoAnaconda(hour, pulpos, huevo, parto).que;

// ——— Her way ———

export interface P3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

/** A point of her ring at angle a (rad), at height y. */
/** How fast she swims, m/s (ficción: her size; a lap of her way round the trees in under five minutes). */
export const NADA_ANACONDA = 20;
export const enAnillo = (a: number, ring: { x: number; z: number; r: number }, y: number): P3 => ({ x: ring.x + Math.cos(a) * ring.r, y, z: ring.z + Math.sin(a) * ring.r });

// ——— Round the tree-buildings (T47) ———

/**
 * T47 (Berón 2026-12-10, D37: «parece que se mordiera la cola; quizás es muy larga, entonces se puede plantear que nade
 * alrededor de los edificios-árbol para que tenga más espacio»): how much of her circle stays free between her tail and
 * her head, at least (ours: a third of it, so from anywhere one sees a gap, never a closed ring).
 */
export const HOLGURA_COLA = 0.3;
/** Whether she, `largo` m long, fits on a circle of radius `r` with `HOLGURA_COLA` of it free. */
export const cabeHolgada = (largo: number, r: number): boolean => largo <= (1 - HOLGURA_COLA) * 2 * Math.PI * r;

/** Something in her way under the water, as a circle (its reach plus her half-width at its depth), m. */
export interface Obstaculo {
  readonly x: number;
  readonly z: number;
  readonly r: number;
}

/**
 * How clear the stretch of her ring's radius at angle `a` is, from `desde` m from the ring's centre out to the ring:
 * the least distance from that stretch to the edge of each obstacle (negative: she would go through it), m.
 */
export function holguraRadio(a: number, ring: { x: number; z: number; r: number }, desde: number, obs: readonly Obstaculo[]): number {
  const ux = Math.cos(a);
  const uz = Math.sin(a);
  let m = Infinity;
  for (const o of obs) {
    const dx = o.x - ring.x;
    const dz = o.z - ring.z;
    const along = Math.max(desde, Math.min(ring.r, dx * ux + dz * uz));
    m = Math.min(m, Math.hypot(dx - ux * along, dz - uz * along) - o.r);
  }
  return m;
}

/** The angle nearest to `meta` (rad) whose radius is clear by `margen` m (`holguraRadio`); none if there is none. */
export function radioLibre(meta: number, ring: { x: number; z: number; r: number }, desde: number, obs: readonly Obstaculo[], margen: number): number | undefined {
  const paso = Math.PI / 720;
  for (let k = 0; k <= 720; k++)
    for (const s of k === 0 ? [1] : [1, -1]) {
      const a = meta + s * k * paso;
      if (holguraRadio(a, ring, desde, obs) >= margen) return a;
    }
  return undefined;
}

/**
 * Leaving her circle for one of its radii without a corner (T47: she turned in at a right angle, and her body, 160 m
 * thick, folded over itself there): how far before the radius (rad) she starts turning in, on a turn of radius `rho`
 * that touches her circle (radius `r`) and the radius.
 */
export const giroDentro = (r: number, rho: number): number => Math.asin(Math.min(1, rho / Math.max(rho + 1e-9, r - rho)));

/**
 * That turn (she swims anticlockwise, so it turns her left, in): from her circle at `a − giroDentro` to the radius at
 * angle `a`, heading in along it, a point about every metre. With `rho` 0, her circle's point at `a`.
 */
function giroAlRadio(a: number, ring: { x: number; z: number; r: number }, y: number, rho: number): P3[] {
  if (rho <= 0) return [enAnillo(a, ring, y)];
  const d = giroDentro(ring.r, rho);
  const c = { x: ring.x + Math.cos(a - d) * (ring.r - rho), z: ring.z + Math.sin(a - d) * (ring.r - rho) };
  // From the circle's point (straight out from c, at angle a − d) round to the radius (at angle a + π/2 from c).
  const ini = a - d;
  const fin = a + Math.PI / 2;
  const n = Math.max(2, Math.ceil((fin - ini) * rho));
  return Array.from({ length: n + 1 }, (_, k) => {
    const t = ini + ((fin - ini) * k) / n;
    return { x: c.x + Math.cos(t) * rho, y, z: c.z + Math.sin(t) * rho };
  });
}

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
export function entrada(a: number, ring: { x: number; z: number; r: number }, g: { x: number; z: number }, y: number, alto: number, paso: number, curva = 24, adentro?: number, giro = 0): P3[] {
  const pts: P3[] = giroAlRadio(a, ring, y, giro);
  const r0 = pts[pts.length - 1]!;
  const from = adentro === undefined ? r0 : enAnillo(a, { ...ring, r: adentro }, y);
  const ux = g.x - from.x;
  const uz = g.z - from.z;
  const n = Math.hypot(ux, uz) || 1;
  const c = Math.min(curva, Math.max(4, alto - y), n * 0.8);
  if (adentro !== undefined) {
    // Where the channel's radius turns for the nozzle (the globe is not quite at the ring's centre): round, with her
    // turn's radius if there is room for it (T47: a corner there folded her body too).
    const d1x = from.x - r0.x;
    const d1z = from.z - r0.z;
    const l1 = Math.hypot(d1x, d1z);
    const giroEsq = (Math.acos(Math.max(-1, Math.min(1, l1 > 1e-9 ? (d1x * ux + d1z * uz) / (l1 * n) : 1))));
    if (giro > 0 && giroEsq > 1e-3 && l1 > 1e-9) {
      const tg = Math.min(giro * Math.tan(giroEsq / 2), 0.9 * Math.min(l1, n - c));
      const rho = tg / Math.tan(giroEsq / 2);
      const p0 = { x: from.x - (d1x / l1) * tg, z: from.z - (d1z / l1) * tg };
      // The arc's centre: rho to the side she turns to, square to the way in.
      const lado = Math.sign(d1x * uz - d1z * ux) || 1;
      const cx = p0.x - (d1z / l1) * rho * lado;
      const cz = p0.z + (d1x / l1) * rho * lado;
      const t0 = Math.atan2(p0.z - cz, p0.x - cx);
      const m = Math.max(2, Math.ceil(giroEsq * rho));
      pts.push({ x: p0.x, y, z: p0.z });
      for (let k = 1; k <= m; k++) {
        const t = t0 + lado * giroEsq * (k / m);
        pts.push({ x: cx + Math.cos(t) * rho, y, z: cz + Math.sin(t) * rho });
      }
    } else pts.push(from);
  }
  // (A point every metre or so: a coarser polyline has corners that turn her body's rings by fits and starts.)
  const nc = Math.max(12, Math.ceil(c * 1.6));
  for (let k = 0; k <= nc; k++) {
    const t = (Math.PI / 2) * (k / nc);
    const back = c * (1 - Math.sin(t));
    pts.push({ x: g.x - (ux / n) * back, y: y + c * (1 - Math.cos(t)), z: g.z - (uz / n) * back });
  }
  pts.push({ x: g.x, y: alto, z: g.z });
  return remuestrea(pts, paso);
}

/**
 * O10 (Berón 2026-12-16 17:37: «los guardianes… muy amigables y juguetonas… sus guardias deberían ser como bailes, donde
 * se mueven por el área… llenas de vivacidad»; 19:18: «el baile es mientras se mueven por el mapa rodeando al santuario,
 * no es un baile estático»): HER DANCE AS SHE SWIMS HER RING. Real: a swimming snake goes by lateral undulation, its
 * body sliding along an S it draws in the water (Wikipedia, Undulatory locomotion; anacondas swim this way). Ours, her
 * play: her S wide and slow, `ondas` waves a lap, out to `lado` m from her ring and never in (inside are the trees and
 * the icebergs), and `alzaVeces` times a lap she raises her head `alza` head-lengths out of the water, level (D28: she
 * never looks up), her neck rising over `cuello` head-lengths behind it, for `alzaDura` of the while.
 */
export const BAILE_ANACONDA = {
  ondas: 5,
  lado: 180,
  alza: 1,
  alzaVeces: 4,
  alzaDura: 0.35,
  cuello: 4,
  fuente: "Wikipedia, Undulatory locomotion (ondulación lateral de las serpientes al nadar), https://en.wikipedia.org/wiki/Undulatory_locomotion; su baile, nuestro",
} as const;

/** O10: how far out of her ring her way waves (m) at `w` m round it (from angle 0), her ring of radius `r`. */
export const ondulaAnaconda = (w: number, r: number): number => (BAILE_ANACONDA.lado * (1 - Math.cos((BAILE_ANACONDA.ondas * w) / r))) / 2;

/** O10: how high she has raised her head (m) at `s` m behind her snout, her snout at `w` m round her ring of radius `r` (her head `cabeza` m long). */
export function alzaAnaconda(w: number, s: number, r: number, cabeza: number): number {
  const B = BAILE_ANACONDA;
  const vuelta = 2 * Math.PI * r;
  const k = ((((w * B.alzaVeces) / vuelta) % 1) + 1) % 1 / B.alzaDura;
  if (k >= 1) return 0;
  const cuanto = Math.sin(Math.PI * k) ** 2;
  if (s <= cabeza) return B.alza * cabeza * cuanto;
  const u = (s - cabeza) / ((B.cuello - 1) * cabeza);
  if (u >= 1) return 0;
  return B.alza * cabeza * cuanto * (1 - u * u * (3 - 2 * u));
}

/**
 * O10: how much longer her waving way is than her ring of radius `r` (its S, and out of it): her body, as long as
 * ever, takes up that much less of her ring.
 */
export function estiraAnaconda(r: number): number {
  const n = 2000;
  let l = 0;
  let q = { x: r + ondulaAnaconda(0, r), z: 0 };
  for (let i = 1; i <= n; i++) {
    const a = (2 * Math.PI * i) / n;
    const d = r + ondulaAnaconda(a * r, r);
    const p = { x: Math.cos(a) * d, z: Math.sin(a) * d };
    l += Math.hypot(p.x - q.x, p.z - q.z);
    q = p;
  }
  return l / (2 * Math.PI * r);
}

/**
 * O10: her body on her ring dancing (as `anilloDesde`, tail first, her snout at angle `a`, a point every `paso` m of her
 * ring): her way's S (her body as long as ever: `estiraAnaconda`) and her head raised (her head `cabeza` m long).
 */
export function anilloBailando(a: number, ring: { x: number; z: number; r: number }, y: number, largo: number, paso: number, cabeza: number): P3[] {
  const k = estiraAnaconda(ring.r);
  const P = anilloDesde(a - largo / k / ring.r, ring, y, largo / k, paso);
  const n = P.length - 1;
  return P.map((p, i) => {
    const ai = a - largo / k / ring.r + (i * paso) / ring.r;
    const d = ondulaAnaconda(ai * ring.r, ring.r);
    return { x: p.x + Math.cos(ai) * d, y: p.y + alzaAnaconda(a * ring.r, Math.max(0, (n - i) * paso * k), ring.r, cabeza), z: p.z + Math.sin(ai) * d };
  });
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
 * it straight ahead, the way she came. The points are the line of the top of her back, every `paso` m. `curva`: the radius
 * of the turn up under the nozzle; `giro`: the radius of her turn in from her circle (`giroAlRadio`); `eje`: how far
 * behind the nozzle's axis the line of her back rises (T47: her body is under her back, so where she rears up her back
 * faces the way she came and her body is in front of it: with `eje` about her half-thickness, her body rises on the axis);
 * `doblez`: the least radius of her neck's bends (the S and the bend to level): her body's far side is twice her
 * half-thickness inside them, so they must be wider than her thickness or her body folds there.
 */
export function asomarse(a: number, ring: { x: number; z: number; r: number }, g: { x: number; z: number }, y: number, alto: number, cabeza: number, paso: number, adentro?: number, curva = 24, giro = 0, eje = 0, doblez = 0): P3[] {
  const r0 = adentro === undefined ? enAnillo(a, ring, y) : enAnillo(a, { ...ring, r: adentro }, y);
  const n0 = Math.hypot(g.x - r0.x, g.z - r0.z) || 1;
  const ux = (g.x - r0.x) / n0;
  const uz = (g.z - r0.z) / n0;
  // Her back rises `eje` m behind the nozzle's axis (the way she came), so that her body, under it, rises on the axis.
  const e = { x: g.x - ux * eje, z: g.z - uz * eje };
  // The forward bend (a quarter turn of radius `rb`) and, under it, the S's backward bow (`atras` m deep).
  // (Wider than her neck is thick, so her body bends without pinching.)
  const rb = Math.max(cabeza * 0.9, doblez);
  const hBend = alto - rb;
  // The bow starts right over the turn up from the water (T47: it started 2 `rb` up, which in the 560 m sphere left it
  // ~100 m to bow 31 m back in, a curve of ~30 m radius where her neck is ~50 m thick: it folded).
  const hBow = Math.max(y + curva + 2, hBend - 3 * rb);
  // As deep as a curve no tighter than the forward bend allows: (1 − cos) shape, its sharpest at its ends, H²/(2π²·depth).
  const atras = Math.min(cabeza * 0.9 * 0.35, (hBend - hBow) ** 2 / (2 * Math.PI ** 2 * rb));
  const up = entrada(a, ring, e, y, hBow, paso, curva, adentro, giro);
  const pts: P3[] = [...up];
  const at = (f: number, h: number): P3 => ({ x: e.x + ux * f, y: h, z: e.z + uz * f });
  // The bow: back and up to the bend, leaving and joining the axis along it (no corner).
  const nb = Math.max(32, Math.ceil(hBend - hBow));
  for (let k = 1; k <= nb; k++) {
    const t = k / nb;
    pts.push(at((-atras * (1 - Math.cos(2 * Math.PI * t))) / 2, hBow + (hBend - hBow) * t));
  }
  // The forward bend to level, then the head straight ahead.
  const nf = Math.max(16, Math.ceil(rb * 1.6));
  for (let k = 1; k <= nf; k++) {
    const th = (Math.PI / 2) * (k / nf);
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
export function aOrilla(a: number, ring: { x: number; z: number; r: number }, enTierra: (x: number, z: number) => boolean, y: number, suelo: number, alto: number, cabeza: number, paso: number, giro = 0): P3[] {
  const r0 = enAnillo(a, ring, y);
  const ux = -Math.cos(a);
  const uz = -Math.sin(a);
  let d = 0;
  while (d < ring.r && !enTierra(r0.x + ux * d, r0.z + uz * d)) d += 1;
  const at = (f: number, h: number): P3 => ({ x: r0.x + ux * f, y: h, z: r0.z + uz * f });
  const top = suelo + alto;
  // Up onto the shore over half a head (a smooth step), then level.
  const sube = cabeza * 0.5;
  // (In from her circle by her turn, `giro`, first.)
  const vuelta = giroAlRadio(a, ring, y, giro);
  const ya = ring.r - Math.hypot(vuelta[vuelta.length - 1]!.x - ring.x, vuelta[vuelta.length - 1]!.z - ring.z);
  const pts: P3[] = [...vuelta, at(Math.max(ya, d - sube), y)];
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

/**
 * Her cobra dance in the globe (D83, Berón 2026-12-11: «la serpiente cuando sube la cabeza por el globo debería bailar como
 * una cobra… aquí bailaría por sí misma»). Real: a charmed cobra rears its front third and sways from side to side,
 * following the charmer's pipe (it is deaf to the tune; Wikipedia, Snake charming,
 * https://en.wikipedia.org/wiki/Snake_charming). Ours: with no pipe she leads the sway herself, slow for her size, her
 * raised neck swinging like a whip (the swing starts at her head and runs down it) and her head tracing a figure of
 * eight: across `lado` head-lengths, a bob of `alza` and a lean forward of `avance` at twice the beat. `periodo`, s;
 * `llegada`, s to start dancing once her head is up.
 */
export const BAILE_COBRA = { periodo: 7, lado: 0.8, alza: 0.1, avance: 0.1, llegada: 3, fuente: "Wikipedia, Snake charming (balanceo de la cobra), https://en.wikipedia.org/wiki/Snake_charming; el baile propio, nuestro" } as const;

/**
 * Her back's offset dancing (D83) at `s` m behind her snout, at time `t` s: `alto` how far up her raised neck that point
 * is (0 at the nozzle, 1 at her head's level), `cabeza` her head's length, m, `ganas` 0..1 how far into the dance she is
 * (it grows over `llegada` once her head is up). `lado` across the way she came, `frente` along it, `arriba` up, m.
 */
export function bailaCobra(t: number, s: number, alto: number, cabeza: number, ganas: number): { lado: number; arriba: number; frente: number } {
  const a = Math.max(0, Math.min(1, alto));
  const k = a * a * Math.max(0, Math.min(1, ganas)) * cabeza;
  const w = (2 * Math.PI) / BAILE_COBRA.periodo;
  // The swing runs down her neck: a quarter beat later every 20 head-lengths behind her snout.
  const fase = w * t - (s / (20 * cabeza)) * (Math.PI / 2);
  return { lado: k * BAILE_COBRA.lado * Math.sin(fase), arriba: k * BAILE_COBRA.alza * Math.sin(2 * fase), frente: k * BAILE_COBRA.avance * Math.sin(2 * fase) };
}

/**
 * Her back as the newborn pig's way down (Berón 2026-12-16 13:31: «la anaconda se colocaría bajo el globo para que el
 * cerdo se pose sobre ella y así pueda bajar»): from the highest point of her back under the sphere (within `radio` of
 * its axis `eje`; of those, the nearest the axis), towards
 * her tail, down to the water's level `aguaY` (where she lies in the sea). Empty if she is not there.
 */
export function bajadaPorElLomo(lomo: readonly PuntoLomo[], eje: { readonly x: number; readonly z: number }, aguaY: number, radio = Infinity): P3[] {
  if (lomo.length === 0) return [];
  // Where it lands: the highest of her back under the sphere (within `radio` of its axis), the nearest the axis of those.
  const d = (p: P3): number => Math.hypot(p.x - eje.x, p.z - eje.z);
  let i0 = -1;
  for (let i = 0; i < lomo.length; i++) {
    const p = lomo[i]!;
    if (d(p) > radio) continue;
    const q = lomo[i0];
    if (!q || p.y > q.y + 0.5 || (Math.abs(p.y - q.y) <= 0.5 && d(p) < d(q))) i0 = i;
  }
  if (i0 < 0) return [];
  const out: P3[] = [];
  for (let i = i0; i < lomo.length; i++) {
    const p = lomo[i]!;
    out.push({ x: p.x, y: Math.max(aguaY, p.y), z: p.z });
    if (p.y <= aguaY) break;
  }
  return out;
}

/** The point at fraction `u` (0..1) of a way's length. */
export function enLaBajada(camino: readonly P3[], u: number): P3 {
  if (camino.length === 0) return { x: 0, y: 0, z: 0 };
  const largos = camino.slice(1).map((p, i) => Math.hypot(p.x - camino[i]!.x, p.y - camino[i]!.y, p.z - camino[i]!.z));
  let resta = Math.max(0, Math.min(1, u)) * largos.reduce((a, b) => a + b, 0);
  for (let i = 0; i < largos.length; i++) {
    const l = largos[i]!;
    if (resta <= l || i === largos.length - 1) {
      const k = l > 0 ? Math.min(1, resta / l) : 1;
      const a = camino[i]!;
      const b = camino[i + 1]!;
      return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, z: a.z + (b.z - a.z) * k };
    }
    resta -= l;
  }
  return { ...camino[camino.length - 1]! };
}
